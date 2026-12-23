// Saving status on screen and for screen readers: moodle-blocks/town/town.js (town-interface) with
// store.js (town-moodle), against contracts section 7. Runs once, at phone width, in the mock Moodle page.
// Saving and saved are shown but never announced; offline and paused are announced once when they start.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const content = JSON.parse(readFileSync(new URL('../../../config/town/EDSE358.json', import.meta.url), 'utf8'));
const ui = content.interface;
const [a, b] = content.places[0].choices;

test('town.js (town-interface): saving and saved are never announced; offline and paused are announced once each', async ({ page, context }) => {
  test.skip(test.info().project.name !== '360-light', 'runs once');
  await page.clock.install();
  await page.goto('test/town/browser/moodle.html');
  await page.locator('[data-place="arc"]').first().click();
  let flip = 0;
  const change = async () => { await page.getByRole('button', { name: (flip++ % 2 ? a : b).label, exact: true }).click(); };
  const announced = text => page.evaluate(t => window.announced.filter(x => x.includes(t)).length, text);
  const last = () => page.evaluate(() => window.statuses.at(-1));

  for (let i = 0; i < 3; i++) { await change(); await page.clock.runFor(10_000); }
  expect(await last()).toBe('saved');
  await expect(page.getByText(ui['UI-STAT-2']).filter({ visible: true }).first()).toBeVisible();

  await context.setOffline(true);
  for (let i = 0; i < 3; i++) { await change(); await page.clock.runFor(60_000); }
  expect(await last()).toBe('offline');
  await expect(page.getByText(ui['UI-STAT-3']).filter({ visible: true }).first()).toBeVisible();
  expect(await announced(ui['UI-STAT-3']), 'offline should be announced once').toBe(1);
  await context.setOffline(false);
  await page.clock.runFor(120_000);
  expect(await last()).toBe('saved');

  await page.evaluate(() => { window.moodle.refuse = true; });
  await change();
  await page.clock.runFor(15 * 60_000);
  await expect(page.getByText(ui['UI-STAT-4']).filter({ visible: true }).first()).toBeVisible();
  const paused = await announced(ui['UI-STAT-4']);
  await page.evaluate(() => { window.moodle.refuse = false; });
  await page.clock.runFor(15 * 60_000);
  expect(await last()).toBe('saved');

  expect(await announced(ui['UI-STAT-1']), 'saving was announced').toBe(0);
  expect(await announced(ui['UI-STAT-2']), 'saved was announced').toBe(0);
  const statuses = await page.evaluate(() => window.statuses.join(' '));
  expect(paused, `paused should be announced once over 15 minutes of refused saves; store statuses were: ${statuses}`).toBe(1);
});
