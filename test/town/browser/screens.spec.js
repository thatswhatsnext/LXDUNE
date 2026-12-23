// The screens as a student meets them: moodle-blocks/town/town.js and town.css, through test/town.html
// (town-interface, stage 3). Contracts section 6. Runs at every width in light and dark.
// Expected to fail until test/town.html exists.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const content = JSON.parse(readFileSync(new URL('config/town/EDSE358.json', root), 'utf8'));
const ui = content.interface;
const MARKER = 'QUOKKAMARKER7731';
const PAGE = 'test/town.html';
const placeById = Object.fromEntries(content.places.map(p => [p.id, p]));
const fresh = async page => {
  const res = await page.goto(PAGE);
  if (!res?.ok()) throw new Error(`${PAGE} (town-interface) did not load (${res?.status()}); expected in stage 3`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
};
const tab = (page, name) => page.getByRole('tab', { name, exact: true });
const openPlace = async (page, id) => { await page.locator(`[data-place="${id}"]`).first().click(); };

test.beforeEach(async ({ page }) => { await fresh(page); });

test('test/town.html (town-interface): the first screen says where progress and writing are kept', async ({ page }) => {
  for (const id of ['UI-SAVE-1', 'UI-SAVE-2', 'UI-SAVE-3']) await expect(page.getByText(ui[id], { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: ui['UI-TITLE'] })).toBeVisible();
});

test('town.css (town-interface): nothing scrolls sideways', async ({ page }) => {
  for (const view of [ui['UI-TAB-1'], ui['UI-TAB-2'], ui['UI-TAB-3']]) {
    await tab(page, view).click();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, `${view} is wider than the screen`).toBeLessThanOrEqual(0);
  }
});

test('art.js (town-graphics): every place is a target at least 44 by 44 pixels', async ({ page }) => {
  for (const p of content.places) {
    const box = await page.locator(`[data-place="${p.id}"]`).first().boundingBox();
    expect(box, `${p.id} is not on the map`).not.toBeNull();
    expect(Math.min(box.width, box.height), `${p.id} target is ${box.width}×${box.height}`).toBeGreaterThanOrEqual(44);
  }
});

test('town.js (town-interface): every place and tab can be reached and used by keyboard, and focus stays put', async ({ page }) => {
  const reached = new Set();
  for (let i = 0; i < 120 && reached.size < content.places.length; i++) {
    await page.keyboard.press('Tab');
    const id = await page.evaluate(() => document.activeElement?.closest('[data-place]')?.getAttribute('data-place'));
    if (id) reached.add(id);
  }
  expect([...reached].sort()).toEqual(content.places.map(p => p.id).sort());
  await page.locator('[data-place="que"]').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(placeById.que.ask.text)).toBeVisible();
  const hours = page.getByRole('button', { name: ui['UI-HRS-2'].replace('{n}', '1') });
  await openPlace(page, 'wrk');
  await hours.focus();
  await page.keyboard.press('Enter');
  expect(await hours.evaluate(el => el === document.activeElement), 'focus left the control just used').toBe(true);
  await tab(page, ui['UI-TAB-2']).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(content.pages.drafts.text)).toBeVisible();
});

test('town.js (town-interface): responses are announced', async ({ page }) => {
  await openPlace(page, 'arc');
  const choice = placeById.arc.choices[0];
  await page.getByRole('button', { name: choice.label }).click();
  await expect(page.locator('[aria-live], [role="status"], [role="alert"]').filter({ hasText: choice.response })).toHaveCount(1);
});

test('town.js (town-interface): typed text is escaped, kept after reloading, and sent nowhere', async ({ page }) => {
  const sent = [];
  page.on('request', r => sent.push(`${r.url()} ${r.postData() ?? ''}`));
  await openPlace(page, 'arc');
  const piece = placeById.arc.pieces[0];
  const words = `<img src=x id=pwned onerror="window.pwned=1"> ${MARKER}`;
  await page.getByLabel(piece.label).fill(words);
  await page.getByLabel(piece.label).blur();
  expect(await page.locator('#pwned').count()).toBe(0);
  await page.reload();
  await openPlace(page, 'arc');
  await expect(page.getByLabel(piece.label)).toHaveValue(words);
  await tab(page, ui['UI-TAB-2']).click();
  await expect(page.getByText(MARKER, { exact: false }).first()).toBeVisible();
  expect(await page.evaluate(() => window.pwned)).toBeUndefined();
  expect(page.url()).not.toContain(MARKER);
  for (const r of sent) expect(r, 'typed text left the browser').not.toContain(MARKER);
});

test('town.js (town-interface): a save that cannot be read opens empty and shows UI-REC-1; a good one does not', async ({ page }) => {
  await expect(page.getByText(ui['UI-REC-1'])).toHaveCount(0);
  await openPlace(page, 'arc');
  const piece = placeById.arc.pieces[0];
  await page.getByLabel(piece.label).fill('Saved before');
  await page.getByLabel(piece.label).blur();
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(page.getByText(ui['UI-REC-1'])).toHaveCount(0);
  const damaged = await page.evaluate(() => {
    const keys = Object.keys(localStorage).filter(k => localStorage.getItem(k).includes('Saved before'));
    for (const k of keys) localStorage.setItem(k, '{"v":1,"progress":DAMAGED');
    return keys.length;
  });
  expect(damaged, 'the piece was not saved in this browser').toBeGreaterThan(0);
  await page.reload();
  await expect(page.getByText(ui['UI-REC-1'])).toBeVisible();
  await openPlace(page, 'arc');
  await expect(page.getByLabel(piece.label)).toHaveValue('');
  const kept = await page.evaluate(() => Object.values(localStorage).some(v => v.includes('DAMAGED')));
  expect(kept, 'the damaged save was not kept').toBe(true);
});

test('town.js (town-interface): the Workshop second piece has no optional note', async ({ page }) => {
  await openPlace(page, 'wrk');
  const optional = await page.getByText(/optional/i).count();
  const reading = await page.getByText(ui['UI-SRC-1']).count();
  expect(optional, 'something besides the reading field says optional').toBe(reading);
});

test('town.css (town-interface): motion stops when the student asks for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fresh(page);
  await openPlace(page, 'hal');
  await page.waitForTimeout(300);
  const moving = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
  expect(moving, 'animations still running with reduced motion').toBe(0);
});

test('town.js (town-interface): no page errors while visiting every place and view', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  for (const p of content.places) await openPlace(page, p.id);
  for (const name of [ui['UI-TAB-2'], ui['UI-TAB-3'], ui['UI-TAB-1']]) await tab(page, name).click();
  expect(errors).toEqual([]);
});

const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

/** Records every text put into a live region (polite or assertive, status, alert or log) in window.announced. */
const recordAnnouncements = page => page.addInitScript(() => {
  window.announced = [];
  const live = el => el?.closest?.('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]');
  new MutationObserver(records => {
    for (const r of records) {
      const target = r.type === 'characterData' ? r.target.parentElement : r.target;
      const added = r.type === 'characterData' ? r.target.data : [...r.addedNodes].map(n => n.textContent).join('');
      // Text put into a live region, or a live region or alert added already holding its text.
      if (added.trim() && (live(target) || [...r.addedNodes].some(n => n.nodeType === 1 && live(n) === n))) window.announced.push(added.trim());
    }
  }).observe(document, { subtree: true, childList: true, characterData: true });
});

test('town.js (town-interface): a damaged save announces UI-REC-1 once, and not again after further clicks', async ({ page }) => {
  await openPlace(page, 'arc');
  const piece = placeById.arc.pieces[0];
  await page.getByLabel(piece.label).fill('Saved before');
  await page.getByLabel(piece.label).blur();
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (localStorage.getItem(k).includes('Saved before')) localStorage.setItem(k, '{"v":1,"progress":DAMAGED');
  });
  await recordAnnouncements(page);
  await page.reload();
  await expect(page.getByText(ui['UI-REC-1']).filter({ visible: true }).first()).toBeVisible();
  const count = () => page.evaluate(t => window.announced.filter(x => x.includes(t)).length, ui['UI-REC-1']);
  await expect.poll(count, { message: 'UI-REC-1 was not announced' }).toBe(1);
  for (const id of ['fld', 'wrk', 'arc']) await openPlace(page, id);
  for (const c of placeById.arc.choices) await page.getByRole('button', { name: c.label, exact: true }).click();
  for (const name of [ui['UI-TAB-2'], ui['UI-TAB-3'], ui['UI-TAB-1']]) await tab(page, name).click();
  expect(await count(), 'UI-REC-1 was announced again after further clicks').toBe(1);
});

test('town.js (town-interface): each week strip button names its week, its place and its state', async ({ page }) => {
  const states = { empty: ui['UI-STATE-1'], started: ui['UI-STATE-2'], finished: ui['UI-STATE-3'] };
  const strip = p => page.getByRole('button', { name: ui[`UI-STRIP-${p.id.toUpperCase()}`] })
    .filter({ hasText: fill(ui[p.week.includes('–') ? 'UI-WEEK-2' : 'UI-WEEK-1'], { n: p.week }) }).first();
  const expectState = (p, state) => expect(strip(p), `${p.id} strip button`).toHaveAccessibleName(new RegExp(`\\b${states[state]}\\b`));
  for (const p of content.places) await expectState(p, 'empty');
  const [one, two] = placeById.wrk.pieces;
  await openPlace(page, 'wrk');
  await page.getByLabel(one.label).fill('One of two');
  await page.getByLabel(one.label).blur();
  await expectState(placeById.wrk, 'started');
  await page.getByLabel(two.label).fill('Two of two');
  await page.getByLabel(two.label).blur();
  await expectState(placeById.wrk, 'finished');
});

test('town.js (town-interface): Left and Right arrow keys move between the tabs, wrapping at the ends', async ({ page }) => {
  const names = [ui['UI-TAB-1'], ui['UI-TAB-2'], ui['UI-TAB-3']];
  const focused = () => page.evaluate(() => (document.activeElement?.getAttribute('role') === 'tab' ? document.activeElement.textContent.trim() : null));
  await tab(page, names[0]).focus();
  for (const want of [names[1], names[2], names[0]]) { await page.keyboard.press('ArrowRight'); expect(await focused(), 'ArrowRight').toBe(want); }
  for (const want of [names[2], names[1], names[0]]) { await page.keyboard.press('ArrowLeft'); expect(await focused(), 'ArrowLeft').toBe(want); }
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByText(content.pages.drafts.text)).toBeVisible();
});
