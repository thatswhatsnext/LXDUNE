// Frame height on phones (contracts section 7, gate 3 in the UNE sandpit): in Moodle the SCORM frame is about
// 680 px tall and the one-column town about 2,300 px, so a swipe on the town did not scroll the Moodle page.
// scorm-host.html is shaped like Moodle 4.5: a fixed 60 px header, #scormpage, wrappers, a 680 px frame.
// Runs in the 390-light project (Chromium) and 390-webkit; the wide checks resize the same page to 1240 pixels.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const LAUNCH = 'generate/town-sync/package/launch.js (town-moodle)';
const CSS = 'moodle-blocks/town/town.css (town-interface)';
const launcher = readFileSync(new URL('generate/town-sync/package/launch.js', root), 'utf8').replace("'__FILES__'", "'../../../'");
const HEADER = 60; // nav.navbar.fixed-top in scorm-host.html
const FRAME = 680; // the frame's own height in scorm-host.html
const SLACK = 4; // px

// 390-webkit is the phone in WebKit, the engine of every iPhone browser.
test.beforeEach(({}, info) => { test.skip(!['390-light', '390-webkit'].includes(info.project.name), 'runs once per engine'); });

async function open(page, width, query = '') {
  await page.setViewportSize({ width, height: 780 });
  await page.route('**/generate/town-sync/package/launch.js', r => r.fulfill({ contentType: 'text/javascript', body: launcher }));
  await page.goto(`test/town/browser/scorm-host.html${query}`);
  await expect(page.frameLocator('iframe').locator('[data-place="arc"]').first(), `${LAUNCH}: the town did not load in the frame`).toBeVisible();
}

/** Heights of the frame and each parent up to #scormpage, their inline min-heights, and the town's height. */
const measure = page => page.evaluate(() => {
  const frame = document.querySelector('iframe');
  const chain = [];
  for (let el = frame; el; el = el.parentElement) {
    chain.push({ name: el.id ? `#${el.id}` : el.tagName.toLowerCase(), height: el.getBoundingClientRect().height, minHeight: el.style.minHeight });
    if (el.id === 'scormpage') break;
  }
  const doc = frame.contentDocument;
  const town = doc.getElementById('town');
  return {
    chain,
    town: town.getBoundingClientRect().height,
    innerOverflow: doc.documentElement.scrollHeight - doc.documentElement.clientHeight,
    frameTop: town.style.getPropertyValue('--tw-frame-top') || getComputedStyle(town).getPropertyValue('--tw-frame-top').trim(),
  };
});

const grown = m => m.chain.every(c => c.height >= m.town - SLACK);
const cleared = m => m.chain.every(c => c.minHeight === '') && Math.abs(m.chain[0].height - FRAME) <= 1;

async function expectGrown(page, label) {
  await expect.poll(async () => grown(await measure(page)), { message: `${LAUNCH}: ${label}: the frame and its parents up to #scormpage are not as tall as the town` }).toBe(true);
  const m = await measure(page);
  expect(m.town, `${LAUNCH}: ${label}: the town is no taller than the frame, so this check proves nothing`).toBeGreaterThan(FRAME + 100);
  expect(m.innerOverflow, `${LAUNCH}: ${label}: the town still scrolls inside the frame, so a swipe on it does not move the Moodle page`).toBeLessThanOrEqual(SLACK);
  return m;
}

async function expectCleared(page, label) {
  await expect.poll(async () => cleared(await measure(page)), { message: `${LAUNCH}: ${label}: min-height is left on the frame or its parents, or the frame is not its own ${FRAME} px` }).toBe(true);
}

test(`${LAUNCH}: at 390 px the frame grows to the town, and the Moodle page scrolls to the town's end`, async ({ page }) => {
  await open(page, 390);
  const m = await expectGrown(page, '390 px');
  for (const c of m.chain) expect(c.height, `${LAUNCH}: ${c.name} is shorter than the town`).toBeGreaterThanOrEqual(m.town - SLACK);

  const townBottom = () => page.evaluate(() => {
    const f = document.querySelector('iframe');
    return f.getBoundingClientRect().top + f.contentDocument.getElementById('town').getBoundingClientRect().bottom;
  });
  // A swipe on the town: the wheel over the frame must reach the Moodle page, since the frame has nothing to scroll.
  await page.mouse.move(195, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY), { message: `${LAUNCH}: scrolling over the town does not move the Moodle page` }).toBeGreaterThan(300);
  // And the Moodle page reaches the bottom of the town.
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const vh = await page.evaluate(() => innerHeight);
  expect(await townBottom(), `${LAUNCH}: the Moodle page cannot scroll to the bottom of the town`).toBeLessThanOrEqual(vh + SLACK);
});

const TOWN_JS = 'moodle-blocks/town/town.js (town-interface)';
// The window scrolls Moodle's page, or #page does (contracts section 7: reveal scrolls whichever box does).
for (const [scroller, query] of [['window', ''], ['#page', '?scroll=page']]) for (const motion of ['no-preference', 'reduce']) {
  test(`${LAUNCH}, ${TOWN_JS} and ${CSS}: at 390 px, ${scroller} scrolling, motion ${motion}, choosing Week 5 lands its place ${HEADER + 8} px down, clear of Moodle's header`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await open(page, 390, query);
    if (query) expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'scorm-host.html: with ?scroll=page the window can still scroll').toBe(true);
    await expectGrown(page, '390 px');
    expect((await measure(page)).frameTop, `${LAUNCH}: --tw-frame-top on #town is not the header's ${HEADER} px`).toBe(`${HEADER}px`);
    const frame = page.frameLocator('iframe');
    await frame.locator('[data-place="hal"]').first().click(); // Week 5, the Model Hall, on the map
    const margin = await frame.locator('.tw-panel').first().evaluate(el => getComputedStyle(el).scrollMarginTop);
    expect(margin, `${CSS}: .tw-panel scroll-margin-top is not --tw-frame-top + 8px`).toBe(`${HEADER + 8}px`);
    const panelTop = () => page.evaluate(() => {
      const f = document.querySelector('iframe');
      const panel = [...f.contentDocument.querySelectorAll('.tw-panel')].find(p => p.getClientRects().length);
      return panel ? f.getBoundingClientRect().top + panel.getBoundingClientRect().top : null;
    });
    // Waits out a smooth scroll.
    const settled = async () => { const a = await panelTop(); await page.waitForTimeout(200); return a !== null && a === await panelTop(); };
    await expect.poll(settled, { message: `${LAUNCH} / ${TOWN_JS}: the page never stops scrolling after choosing Week 5` }).toBe(true);
    const top = await panelTop();
    // Without reveal (contracts sections 6 and 7) the town scrolls before the frame has grown, or Chromium ignores the
    // scroll-margin across the frame, and the place ends under the header or below the screen.
    expect(top, `${LAUNCH} / ${TOWN_JS}: the Week 5 place is hidden under Moodle's ${HEADER} px header`).toBeGreaterThanOrEqual(HEADER);
    expect(Math.abs(top - (HEADER + 8)), `${LAUNCH} / ${TOWN_JS}: the Week 5 place's top is at ${top} px on screen, not ${HEADER + 8} px (reveal)`).toBeLessThanOrEqual(SLACK);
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

test(`${LAUNCH}: at 1240 px the min-heights are cleared and the frame is its own ${FRAME} px`, async ({ page }) => {
  await open(page, 1240);
  await page.waitForTimeout(300); // give a ResizeObserver its chance to set anything wrongly
  await expectCleared(page, '1240 px');
});

test(`${LAUNCH}: resizing from 390 to 1240 px clears the heights, and back to 390 sets them again`, async ({ page }) => {
  await open(page, 390);
  await expectGrown(page, 'at 390 px');
  await page.setViewportSize({ width: 1240, height: 900 });
  await expectCleared(page, 'after resizing to 1240 px');
  await page.setViewportSize({ width: 390, height: 780 });
  await expectGrown(page, 'after resizing back to 390 px');
});

test(`${LAUNCH} and ${CSS}: at 390 px the height settles, with no feedback loop between frame and town`, async ({ page }) => {
  await open(page, 390);
  await expectGrown(page, '390 px');
  const first = await measure(page);
  await page.waitForTimeout(500);
  const second = await measure(page);
  expect(second.town, `${CSS}: the town's height keeps changing, so it sizes itself from the frame (vh, dvh or %)`).toBe(first.town);
  expect(second.chain, `${LAUNCH}: the frame's height keeps changing`).toEqual(first.chain);
});

// reveal (contracts section 6): mountTown with a stub, in reveal-host.html, outside Moodle's frame.
async function chooseWeek5(page, url) {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  const hal = page.locator('[data-place="hal"]').first();
  await hal.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await hal.click();
  await page.waitForTimeout(600); // lets any smooth scroll run
  return before;
}

for (const motion of ['no-preference', 'reduce']) {
  test(`${TOWN_JS}: at 390 px, motion ${motion}, choosing a week calls reveal once with the place panel, smooth ${motion !== 'reduce'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const before = await chooseWeek5(page, 'test/town/browser/reveal-host.html');
    expect(await page.evaluate(() => reveals), `${TOWN_JS}: reveal was not called once with the place panel and smooth ${motion !== 'reduce'}`)
      .toEqual([{ panel: true, smooth: motion !== 'reduce' }]);
    expect(await page.evaluate(() => scrollY), `${TOWN_JS}: with reveal given, the town still scrolled the page itself`).toBe(before);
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
  });
}

// WIDE in town.js and launch.js is (min-width: 940px), matched inside the frame, so the frame's own width is what counts.
async function openFrameWidth(page, width) {
  await open(page, width + 16); // #page has 8 px padding each side
  for (let i = 0; i < 3; i++) { // a scrollbar on Moodle's page can take width once the frame grows
    const inner = await page.evaluate(() => document.querySelector('iframe').contentWindow.innerWidth);
    if (inner === width) return;
    await page.setViewportSize({ width: page.viewportSize().width + width - inner, height: 780 });
    await page.waitForTimeout(200);
  }
  throw new Error(`scorm-host.html: the frame cannot be made ${width} px wide`);
}

test(`${LAUNCH}: with the frame 939 px wide the frame grows to the town`, async ({ page }) => {
  await openFrameWidth(page, 939);
  await expectGrown(page, 'frame 939 px wide');
});

test(`${LAUNCH}: with the frame 940 px wide the frame stays its own ${FRAME} px`, async ({ page }) => {
  await openFrameWidth(page, 940);
  await page.waitForTimeout(300);
  await expectCleared(page, 'frame 940 px wide');
});
