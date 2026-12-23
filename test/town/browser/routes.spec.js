// The four student routes (contracts section 9) through the real screens, test/town.html (town-interface),
// at phone width. Each route closes and reopens the town between sessions and ends on the Drafts page, which
// must show what the rules say for that route: the student's own text where written, and where to go for the rest.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import * as engine from '../../../moodle-blocks/town/engine.js';

const content = JSON.parse(readFileSync(new URL('../../../config/town/EDSE358.json', import.meta.url), 'utf8'));
const ui = content.interface;
const byId = Object.fromEntries(content.places.map(p => [p.id, p]));
const placeIds = content.places.map(p => p.id);
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
const HOURS = [1, 1, 2, 3, 3];
const words = id => `Route words for ${id}`;

test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== '360-light', 'routes run at phone width');
  await page.goto('test/town.html');
  await page.evaluate(() => localStorage.clear());
});

/** A student and the same student's actions in the rules, kept side by side. */
function student(page) {
  let state = engine.emptyState();
  const act = (...as) => { for (const a of as) state = engine.reduce(content, state, a); };
  const button = (name, n = 0) => page.getByRole('button', { name, exact: true }).nth(n);
  const field = async (label, text) => { const f = page.getByLabel(label, { exact: true }); await f.fill(text); await f.blur(); };
  return {
    get state() { return state; },
    act,
    async open(url = 'test/town.html') { await page.goto(url); await expect(page.locator('[data-place="arc"]').first()).toBeVisible(); },
    async reopen(url) { await page.waitForTimeout(300); await this.open(url); },
    async go(id) { await page.locator(`[data-place="${id}"]`).first().click(); act({ type: 'visit', place: id }); await expect(page.getByText(byId[id].ask.text)).toBeVisible(); },
    async next(id) {
      await button(fill(ui['UI-NAV-1'], { place: byId[id].name })).click();
      act({ type: 'visit', place: id });
      await expect(page.getByText(byId[id].ask.text)).toBeVisible();
    },
    /** Everything at the current place, as the engine route does. */
    async work(id) {
      const p = byId[id];
      if (p.choices) { await button(p.choices[0].label).click(); act({ type: 'choose', id: p.choices[0].id }); }
      if (p.floorHints) for (let i = 0; i < 5; i++) { await field(fill(ui['UI-FLO-2'], { n: i + 1 }), `Floor line ${i + 1}`); act({ type: 'floor', floor: i, text: `Floor line ${i + 1}` }); }
      if (p.hourMessages) for (const [floor, h] of HOURS.entries()) for (let k = 0; k < h; k++) {
        await button(fill(ui['UI-HRS-2'], { n: floor + 1 })).click(); act({ type: 'hours', floor, by: 1 });
      }
      if (p.walk) for (let i = 0; i < 5; i++) {
        const mark = i === 2 ? 'change' : 'works';
        await button(ui[mark === 'works' ? 'UI-WLK-4' : 'UI-WLK-5'], i).click(); act({ type: 'walk', floor: i, mark });
      }
      for (const [i, j] of (p.joins ?? []).entries()) { await button(ui[j.cracked ? 'UI-JOIN-3' : 'UI-JOIN-2'], i).click(); act({ type: 'join', id: j.id, cracked: j.cracked }); }
      for (const [i, s] of (p.sort ?? []).entries()) { await button(ui[s.opens ? 'UI-SORT-1' : 'UI-SORT-2'], i).click(); act({ type: 'sort', id: s.id, opens: s.opens }); }
      if (p.post) {
        await field(ui['UI-POST-2'], 'Year 11 Physics'); act({ type: 'post', field: 'course', text: 'Year 11 Physics' });
        await field(ui['UI-POST-3'], 'pairs'); act({ type: 'post', field: 'groups', text: 'pairs' });
      }
      await field(ui['UI-SRC-1'], `Reading at ${id}, 2020`); act({ type: 'source', place: id, text: `Reading at ${id}, 2020` });
      for (const x of p.pieces) { await field(x.label, words(x.id)); act({ type: 'write', piece: x.id, text: words(x.id) }); }
    },
    async visitAndWork(id) { await this.go(id); await this.work(id); },
  };
}

/** The Drafts page shows each item as the rules say: the text if written, otherwise where to write it. */
async function expectDrafts(page, state) {
  await page.getByRole('tab', { name: ui['UI-TAB-2'], exact: true }).click();
  await expect(page.getByText(content.pages.drafts.text)).toBeVisible();
  const expected = engine.drafts(content, state);
  const waiting = {};
  for (const task of expected) for (const part of task.parts) for (const item of part.items) {
    if (item.text) {
      for (const line of item.text.split('\n').map(l => l.trim()).filter(Boolean)) {
        await expect(page.getByText(line, { exact: false }).first(), `${task.task} ${part.part} ${item.key}`).toBeVisible();
      }
    } else {
      const hint = item.key === 'sources' ? ui['UI-DRA-5'] : fill(ui['UI-DRA-4'], { place: byId[item.place].name });
      waiting[hint] = (waiting[hint] ?? 0) + 1;
    }
  }
  for (const hint of new Set([...content.places.map(p => fill(ui['UI-DRA-4'], { place: p.name })), ui['UI-DRA-5']])) {
    await expect(page.getByText(hint, { exact: true }), `"${hint}" on the Drafts page`).toHaveCount(waiting[hint] ?? 0);
  }
  return expected;
}

const stateOnScreen = async (page, id) => (await page.locator(`[data-place="${id}"]`).first().getAttribute('aria-label')) ?? '';

test('routes (town.js, town-interface): 1. Steady: one place each week, in order, using Next', async ({ page }) => {
  const s = student(page);
  await s.open();
  await s.go('arc');
  for (const [i, id] of placeIds.entries()) {
    if (i > 0) await s.next(id);
    await s.work(id);
    if (i % 3 === 2) { await s.reopen(); await s.go(id); for (const x of byId[id].pieces) await expect(page.getByLabel(x.label, { exact: true })).toHaveValue(words(x.id)); }
  }
  const drafts = await expectDrafts(page, s.state);
  for (const t of drafts) for (const p of t.parts) for (const item of p.items) expect(item.text, `${t.task} ${item.key}`).not.toBe('');
});

test('routes (town.js, town-interface): 2. Catching up: two places, a long gap, back near AT1 with nothing lost or locked', async ({ page }) => {
  const s = student(page);
  await s.open();
  await s.visitAndWork('arc');
  await s.visitAndWork('fld');
  await s.reopen();
  for (const id of ['arc', 'fld']) expect(await stateOnScreen(page, id)).toContain(ui['UI-STATE-3']);
  await s.go('arc');
  await expect(page.getByLabel(byId.arc.pieces[0].label, { exact: true })).toHaveValue(words('ARC-P1'));
  for (const id of placeIds) await s.go(id); // every place opens
  await expectDrafts(page, s.state);
  await page.getByRole('tab', { name: ui['UI-TAB-1'], exact: true }).click();
  for (const id of ['hal', 'wrk', 'que']) await s.visitAndWork(id);
  await s.reopen();
  const drafts = await expectDrafts(page, s.state);
  for (const p of drafts.find(t => t.task === 'AT1').parts) for (const item of p.items) expect(item.text, `AT1 ${item.key}`).not.toBe('');
});

for (const task of content.drafts.map(t => t.task)) {
  test(`routes (town.js, town-interface): 3. Selective: only the places that feed ${task}`, async ({ page }) => {
    const items = content.drafts.find(t => t.task === task).parts.flatMap(p => p.items);
    const go = { floors: 'que', hours: 'wrk', sources: 'ass' };
    const placeOf = Object.fromEntries(content.places.flatMap(p => p.pieces.map(x => [x.id, p.id])));
    const feeds = placeIds.filter(id => items.some(k => (placeOf[k] ?? go[k]) === id));
    const s = student(page);
    await s.open();
    for (const id of feeds) await s.visitAndWork(id);
    await s.reopen();
    for (const id of placeIds) {
      const label = await stateOnScreen(page, id);
      expect(label, id).toContain(feeds.includes(id) ? ui['UI-STATE-3'] : ui['UI-STATE-1']);
    }
    const drafts = await expectDrafts(page, s.state);
    for (const p of drafts.find(t => t.task === task).parts) for (const item of p.items) expect(item.text, `${task} ${item.key}`).not.toBe('');
  });
}

test('routes (town.js, town-interface): 4. Assessment first: opens at the Model Hall (Week 5) and Testing House (Week 9), then works back', async ({ page }) => {
  const s = student(page);
  await s.open('test/town.html?week=5');
  await expect(page.getByText(byId.hal.ask.text)).toBeVisible();
  s.act({ type: 'visit', place: 'hal' });
  await s.work('hal');
  await s.reopen('test/town.html?week=9');
  await expect(page.getByText(byId.tes.ask.text)).toBeVisible();
  s.act({ type: 'visit', place: 'tes' });
  await s.work('tes');
  await s.reopen();
  for (const id of [...placeIds].reverse().filter(id => id !== 'hal' && id !== 'tes')) await s.visitAndWork(id);
  await s.reopen();
  for (const id of placeIds) expect(await stateOnScreen(page, id), id).toContain(ui['UI-STATE-3']);
  await expectDrafts(page, s.state);
});
