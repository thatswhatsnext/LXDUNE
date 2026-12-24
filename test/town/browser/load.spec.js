// When the town's files fail to load: generate/town-sync/package/launch.js (town-moodle), against contracts
// section 7. The package page is served from the repo with launch.js pointed at the repo root, as the sandpit
// is; packages.test.js proves both zips carry this same launch.js. Runs once, at 360 pixels.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const OWNER = 'generate/town-sync/package/launch.js (town-moodle)';
const text = JSON.parse(readFileSync(new URL('config/town/EDSE358.json', root), 'utf8')).interface['UI-LOAD-1'];
const launcher = readFileSync(new URL('generate/town-sync/package/launch.js', root), 'utf8').replace("'__FILES__'", "'../../../'");
const MISSING = ['config/town/EDSE358.json', 'moodle-blocks/town/town.js'];

async function failing(page, missing) {
  await page.route('**/generate/town-sync/package/launch.js', r => r.fulfill({ contentType: 'text/javascript', body: launcher }));
  await page.route(`**/${missing}`, r => r.fulfill({ status: 404, body: 'Not found' }));
}

async function shown(frame, label) {
  expect(text, 'config/town/EDSE358.json (town-content) has no interface.UI-LOAD-1').toBeTruthy();
  await expect(frame.getByRole('alert'), `${OWNER}: ${label}: UI-LOAD-1 is not shown as an alert`).toHaveText(text);
  const over = await frame.locator('html').evaluate(h => h.scrollWidth - h.clientWidth);
  expect(over, `${OWNER}: ${label}: the message scrolls sideways at 360 pixels`).toBeLessThanOrEqual(0);
}

test.beforeEach(() => { test.skip(test.info().project.name !== '360-light', 'runs once'); });

for (const missing of MISSING) {
  test(`${OWNER}: with ${missing} missing, outside Moodle, the page says so in an alert`, async ({ page }) => {
    await failing(page, missing);
    await page.goto('generate/town-sync/package/index.html');
    await shown(page, `${missing} missing`);
  });

  test(`${OWNER}: with ${missing} missing, in Moodle, the attempt is left incomplete, not completed`, async ({ page }) => {
    await failing(page, missing);
    await page.goto('test/town/browser/scorm-host.html');
    await shown(page.frameLocator('iframe'), `${missing} missing in Moodle`);
    const status = () => page.evaluate(() => db['cmi.core.lesson_status']);
    await expect.poll(status, { message: `${OWNER}: lesson_status is not incomplete` }).toBe('incomplete');
    expect(await page.evaluate(() => db['cmi.core.exit']), `${OWNER}: exit is not suspend`).toBe('suspend');
    const kinds = await page.evaluate(() => calls.map(c => c[0]));
    expect(kinds[0], `${OWNER}: the player was not initialised first`).toBe('init');
    expect(kinds, `${OWNER}: nothing was committed`).toContain('commit');
    await page.evaluate(() => { document.querySelector('iframe').remove(); API.LMSFinish(); }); // the student leaves
    expect(await status(), `${OWNER}: the attempt was recorded completed on exit`).toBe('incomplete');
  });
}

test(`${OWNER}: in review mode, a failed load still shows the alert and sets nothing`, async ({ page }) => {
  await failing(page, MISSING[0]);
  await page.goto('test/town/browser/scorm-host.html?mode=review');
  await shown(page.frameLocator('iframe'), 'review mode');
  expect(await page.evaluate(() => calls.filter(c => c[0] === 'set')), `${OWNER}: values were set in review mode`).toEqual([]);
});
