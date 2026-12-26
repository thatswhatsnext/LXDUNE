// Frame height in Moodle (contracts section 7, corrected 27 December 2026 from UNE's real player page). UNE's script
// sizes the frame for 10 seconds and then stops, so a town that grew later was cut off, at every width; on iPhone and
// iPad #scorm_content scrolled instead of the page. scorm-host.html behaves like UNE's page; ?ios=1 adds Moodle's ios class.
// Runs in the 390-light project (Chromium) and 390-webkit; each check sets its own width.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const LAUNCH = 'generate/town-sync/package/launch.js (town-moodle)';
const CSS = 'moodle-blocks/town/town.css (town-interface)';
const TOWN_JS = 'moodle-blocks/town/town.js (town-interface)';
const HOST = 'test/town/browser/scorm-host.html (town-testing)';
const launcher = readFileSync(new URL('generate/town-sync/package/launch.js', root), 'utf8').replace("'__FILES__'", "'../../../'");
const HEADER = 60; // nav.navbar.fixed-top in scorm-host.html
const SLACK = 4; // px
const WIDTHS = [390, 768, 1240];
const LONG = 'hal'; // Week 5, the Model Hall: its place is about 850 px taller than the first place shown, at every width
const PROJECTS = ['390-light', '390-webkit']; // 390-webkit is the phone in WebKit, the engine of every iPhone browser

test.beforeEach(({}, info) => { test.skip(!PROJECTS.includes(info.project.name), 'runs once per engine'); });

const heightFor = width => (width < 768 ? 780 : 900);

async function open(page, width, query = '') {
  await page.setViewportSize({ width, height: heightFor(width) });
  await page.route('**/generate/town-sync/package/launch.js', r => r.fulfill({ contentType: 'text/javascript', body: launcher }));
  await page.goto(`test/town/browser/scorm-host.html${query}`);
  await expect(page.frameLocator('iframe').locator('[data-place="arc"]').first(), `${LAUNCH}: the town did not load in the frame`).toBeVisible();
}

/** The frame, #scorm_layout and #scorm_content on Moodle's page, and the town's body inside the frame. */
const measure = page => page.evaluate(() => {
  const frame = document.getElementById('scorm_object');
  const layout = document.getElementById('scorm_layout');
  const content = document.getElementById('scorm_content');
  const doc = frame.contentDocument;
  const town = doc.getElementById('town');
  return {
    frame: frame.getBoundingClientRect().height,
    layout: layout.getBoundingClientRect().height,
    layoutMin: parseFloat(layout.style.minHeight) || 0,
    body: doc.body.getBoundingClientRect().height,
    innerOverflow: doc.documentElement.scrollHeight - doc.documentElement.clientHeight,
    contentOverflow: content.scrollHeight - content.clientHeight,
    contentScrollTop: content.scrollTop,
    frameTop: town.style.getPropertyValue('--tw-frame-top') || getComputedStyle(town).getPropertyValue('--tw-frame-top').trim(),
    uneStopped: !!window.uneStopped,
  };
});

const fits = m => [m.frame, m.layout, m.layoutMin].every(h => Math.abs(h - m.body) <= SLACK);

/** The frame and #scorm_layout (height and min-height) are the town's body height, and the town does not scroll inside the frame. */
async function expectFits(page, label) {
  await expect.poll(async () => fits(await measure(page)), { message: `${LAUNCH}: ${label}: the frame and #scorm_layout (height, min-height) are not the height of the town's body` }).toBe(true);
  const m = await measure(page);
  expect(m.innerOverflow, `${LAUNCH}: ${label}: the town scrolls inside the frame, so part of it is cut off`).toBeLessThanOrEqual(SLACK);
  return m;
}

async function expectSettles(page, label) {
  const first = await measure(page);
  await page.waitForTimeout(700); // longer than one 500 ms tick of UNE's script
  const second = await measure(page);
  expect(second.body, `${CSS}: ${label}: the town's height keeps changing, so it sizes itself from the frame (vh, dvh or %)`).toBe(first.body);
  expect([second.frame, second.layout, second.layoutMin], `${LAUNCH}: ${label}: the frame's height keeps changing`).toEqual([first.frame, first.layout, first.layoutMin]);
}

/** Top of the visible place panel on the screen, or null. */
const panelTop = page => page.evaluate(() => {
  const f = document.getElementById('scorm_object');
  const panel = [...f.contentDocument.querySelectorAll('.tw-panel')].find(p => p.getClientRects().length);
  return panel ? f.getBoundingClientRect().top + panel.getBoundingClientRect().top : null;
});

/** Chooses a place on the map and waits out any smooth scroll. */
async function choose(page, place, label) {
  await page.frameLocator('iframe').locator(`[data-place="${place}"]`).first().click();
  const settled = async () => { const a = await panelTop(page); await page.waitForTimeout(200); return a !== null && a === await panelTop(page); };
  await expect.poll(settled, { message: `${LAUNCH} / ${TOWN_JS}: ${label}: the page never stops scrolling after choosing a place` }).toBe(true);
}

/** The chosen place has landed --tw-frame-top + 8 px down, clear of Moodle's header. */
async function expectLanded(page, label) {
  const top = await panelTop(page);
  // Without reveal (contracts sections 6 and 7) the town scrolls before the frame has grown, Chromium ignores the
  // scroll-margin across the frame, or #scorm_content scrolls instead of the page, and the place ends under the header.
  expect(top, `${LAUNCH} / ${TOWN_JS}: ${label}: the place is hidden under Moodle's ${HEADER} px header`).toBeGreaterThanOrEqual(HEADER);
  expect(Math.abs(top - (HEADER + 8)), `${LAUNCH} / ${TOWN_JS}: ${label}: the place's top is at ${top} px on screen, not ${HEADER + 8} px (reveal)`).toBeLessThanOrEqual(SLACK);
}

/** Scrolls Moodle's page to its end: the bottom of the town must be on screen. */
async function expectBottomReachable(page, label) {
  const below = await page.evaluate(() => {
    scrollTo(0, document.documentElement.scrollHeight);
    const f = document.getElementById('scorm_object');
    return f.getBoundingClientRect().top + f.contentDocument.body.getBoundingClientRect().bottom - innerHeight;
  });
  expect(below, `${LAUNCH}: ${label}: the bottom of the town is cut off; scrolling Moodle's page cannot reach it`).toBeLessThanOrEqual(SLACK);
}

/** A wheel over the town moves Moodle's page, not #scorm_content, and #scorm_content has nothing to scroll. */
async function expectWheelMovesPage(page, label) {
  const before = await page.evaluate(() => scrollY);
  await page.mouse.move(page.viewportSize().width / 2, 400);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY), { message: `${LAUNCH}: ${label}: scrolling over the town does not move the Moodle page` }).toBeGreaterThan(before + 100);
  const m = await measure(page);
  expect(m.contentScrollTop, `${LAUNCH}: ${label}: scrolling over the town scrolled #scorm_content, not the Moodle page`).toBe(0);
  expect(m.contentOverflow, `${LAUNCH}: ${label}: #scorm_content can still scroll (iOS overflow: scroll, and the frame's inline gap)`).toBeLessThanOrEqual(0);
}

// One page per width, with and without .ios, opened together, so the 10-second wait for UNE's script happens once per engine
// (again after a failure, which restarts the worker). Not serial, so one failure does not hide the other widths.
test.describe("after UNE's script has stopped", () => {  const pages = new Map();
  test.beforeAll(async ({ browser }, info) => {
    if (!PROJECTS.includes(info.project.name)) return;
    test.setTimeout(60000);
    await Promise.all(WIDTHS.flatMap(width => [false, true].map(async ios => {
      const context = await browser.newContext({ ...info.project.use, viewport: { width, height: heightFor(width) } });
      const page = await context.newPage();
      pages.set(`${width}${ios}`, page);
      await open(page, width, ios ? '?ios=1' : '');
    })));
    for (const page of pages.values()) await page.waitForFunction(() => window.uneStopped, null, { timeout: 20000 });
  });
  test.afterAll(async () => { for (const page of pages.values()) await page.context().close(); });

  for (const width of WIDTHS) for (const ios of [false, true]) {
    const label = `${width} px${ios ? ', iOS' : ''}, after UNE's script stopped`;
    test(`${LAUNCH}: ${label}: a longer place grows the frame, lands clear of the header, and nothing is cut off${ios ? '; a scroll moves the Moodle page' : ''}`, async () => {
      const page = pages.get(`${width}${ios}`);
      expect((await measure(page)).uneStopped, `${HOST}: UNE's script is still running`).toBe(true);
      const before = (await expectFits(page, `${label}, first place`)).body;
      await choose(page, LONG, `${label}, Week 5`);
      const m = await expectFits(page, `${label}, Week 5`);
      expect(m.body, `${HOST}: Week 5's place is not clearly taller than the first, so this check proves nothing`).toBeGreaterThan(before + 100);
      await expectLanded(page, `${label}, Week 5`);
      if (ios) await expectWheelMovesPage(page, label);
      await expectBottomReachable(page, label);
      await expectSettles(page, label);
    });
  }
});

for (const width of WIDTHS) {
  test(`${LAUNCH}: at ${width} px the town fits, and the height settles while UNE's script is still running`, async ({ page }) => {
    await open(page, width);
    const m = await expectFits(page, `${width} px`);
    expect(m.frameTop, `${LAUNCH}: --tw-frame-top on #town is not the header's ${HEADER} px`).toBe(`${HEADER}px`);
    await expectSettles(page, `${width} px, UNE's script running`);
    expect((await measure(page)).uneStopped, `${HOST}: UNE's script stopped before the check ended, so it proves nothing about it`).toBe(false);
  });
}

// The window scrolls Moodle's page, or #page does (contracts section 7: reveal scrolls whichever box does).
for (const width of WIDTHS) for (const [scroller, query] of [['window', ''], ['#page', '?scroll=page']]) for (const motion of ['no-preference', 'reduce']) {
  test(`${LAUNCH}, ${TOWN_JS} and ${CSS}: at ${width} px, ${scroller} scrolling, motion ${motion}, choosing Week 5 lands its place ${HEADER + 8} px down, clear of Moodle's header`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await open(page, width, query);
    if (query) expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), `${HOST}: with ?scroll=page the window can still scroll`).toBe(true);
    await expectFits(page, `${width} px`);
    await choose(page, 'hal', `${width} px, ${scroller} scrolling, Week 5`);
    await expectLanded(page, `${width} px, ${scroller} scrolling, Week 5`);
    const margin = await page.frameLocator('iframe').locator('.tw-panel').filter({ visible: true }).first().evaluate(el => getComputedStyle(el).scrollMarginTop);
    expect(margin, `${CSS}: .tw-panel scroll-margin-top is not --tw-frame-top + 8px`).toBe(`${HEADER + 8}px`);
  });
}

test(`${LAUNCH}: no built-in browser function is replaced, in the town's page or in Moodle's`, async ({ page }) => {
  await open(page, 390);
  await page.frameLocator('iframe').locator('[data-place="hal"]').first().click();
  const replaced = await page.evaluate(() => {
    const native = f => typeof f === 'function' && /\{\s*\[native code\]\s*\}\s*$/.test(Function.prototype.toString.call(f));
    const out = [];
    for (const [where, w] of [['Moodle page', window], ["town's page", document.querySelector('iframe').contentWindow]]) {
      const fns = {
        'Element.prototype.scrollIntoView': w.Element.prototype.scrollIntoView,
        'Element.prototype.scrollTo': w.Element.prototype.scrollTo,
        'Element.prototype.scrollBy': w.Element.prototype.scrollBy,
        'HTMLElement.prototype.focus': w.HTMLElement.prototype.focus,
        'window.scrollTo': w.scrollTo, 'window.scrollBy': w.scrollBy,
      };
      for (const [name, f] of Object.entries(fns)) if (!native(f)) out.push(`${where}: ${name}`);
    }
    return out;
  });
  expect(replaced, `${LAUNCH}: built-in functions are replaced`).toEqual([]);
});

test(`${LAUNCH}: resizing from 390 to 1240 px and back, the town fits at each width`, async ({ page }) => {
  await open(page, 390);
  await expectFits(page, 'at 390 px');
  await page.setViewportSize({ width: 1240, height: 900 });
  await expectFits(page, 'after resizing to 1240 px');
  await page.setViewportSize({ width: 390, height: 780 });
  await expectFits(page, 'after resizing back to 390 px');
});

// reveal (contracts section 6): mountTown with a stub, in reveal-host.html, outside Moodle's frame.
async function chooseWeek5(page, url, width = 390) {
  await page.setViewportSize({ width, height: heightFor(width) });
  await page.goto(url);
  const hal = page.locator('[data-place="hal"]').first();
  await hal.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await hal.click();
  await page.waitForTimeout(600); // lets any smooth scroll run
  return before;
}

for (const width of [390, 1240]) for (const motion of ['no-preference', 'reduce']) {
  test(`${TOWN_JS}: at ${width} px, motion ${motion}, choosing a week calls reveal once with the place panel, smooth ${motion !== 'reduce'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const before = await chooseWeek5(page, 'test/town/browser/reveal-host.html', width);
    expect(await page.evaluate(() => reveals), `${TOWN_JS}: at ${width} px reveal was not called once with the place panel and smooth ${motion !== 'reduce'}`)
      .toEqual([{ panel: true, smooth: motion !== 'reduce' }]);
    expect(await page.evaluate(() => scrollY), `${TOWN_JS}: at ${width} px, with reveal given, the town still scrolled the page itself`).toBe(before);
  });
}

test(`${TOWN_JS}: at 390 px, without reveal, choosing a week still scrolls its place to the top`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await chooseWeek5(page, 'test/town/browser/reveal-host.html?reveal=none');
  const top = await page.locator('.tw-panel').first().evaluate(el => el.getBoundingClientRect().top);
  expect(Math.abs(top - 8), `${TOWN_JS} / ${CSS}: without reveal, the Week 5 place's top is at ${top} px, not 8 px (scrollIntoView with scroll-margin-top)`).toBeLessThanOrEqual(SLACK);
});

// A failure inside the frame sizing (fitFrame) must not stop the town loading: the town is the lesson, the sizing a comfort.
const ui = JSON.parse(readFileSync(new URL('config/town/EDSE358.json', root), 'utf8')).interface;
for (const [missing, remove] of [['window.ResizeObserver', 'delete window.ResizeObserver'], ['Array.prototype.at', 'delete Array.prototype.at']]) {
  test(`${LAUNCH}: at 390 px, without ${missing} in the town's frame, the town still loads and a place still opens`, async ({ page }) => {
    await page.addInitScript(`if (window !== window.top) { ${remove}; }`); // the package frame only, not Moodle's page
    await open(page, 390);
    const frame = page.frameLocator('iframe');
    await expect(frame.getByText(ui['UI-STAT-5']).filter({ visible: true }), `${LAUNCH}: without ${missing} the town says it saves in this browser only`).toHaveCount(0);
    await frame.locator('[data-place="hal"]').first().click();
    await expect(frame.locator('.tw-panel').filter({ visible: true }), `${LAUNCH}: without ${missing} choosing Week 5 does not open its place`).toHaveCount(1);
    if (missing === 'window.ResizeObserver') {
      // Contracts section 7: with no ResizeObserver, fitFrame does nothing and leaves Moodle's size.
      const style = await page.evaluate(() => { const s = document.getElementById('scorm_object').style; return { display: s.display, minHeight: s.minHeight }; });
      expect(style, `${LAUNCH}: without ResizeObserver fitFrame still changed the frame (display or min-height)`).toEqual({ display: '', minHeight: '' });
    }
  });
}

// WIDE in town.js is (min-width: 940px), matched inside the frame: the town fits on both sides of it.
async function openFrameWidth(page, width) {
  await open(page, width + 16); // #page has 8 px padding each side
  for (let i = 0; i < 3; i++) { // a scrollbar on Moodle's page can take width once the frame grows
    const inner = await page.evaluate(() => document.querySelector('iframe').contentWindow.innerWidth);
    if (inner === width) return;
    await page.setViewportSize({ width: page.viewportSize().width + width - inner, height: 780 });
    await page.waitForTimeout(200);
  }
  throw new Error(`${HOST}: the frame cannot be made ${width} px wide`);
}

for (const width of [939, 940]) {
  test(`${LAUNCH}: with the frame ${width} px wide the town fits`, async ({ page }) => {
    await openFrameWidth(page, width);
    await expectFits(page, `frame ${width} px wide`);
  });
}
