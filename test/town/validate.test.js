// The content check itself: it passes a correct file and catches the faults a student would notice.
// Uses a file built from the approved wording, so it runs before config/town/EDSE358.json exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTown } from '../../scripts/validate-town.js';
import { readJson, readText, expectedContent } from './helpers.js';

const base = () => ({
  content: expectedContent(),
  approved: readJson('docs/handoffs/town/approved-wording.json'),
  interfaceMd: readText('docs/handoffs/town/interface-text.md'),
  schema: readJson('config/town/town.schema.json'),
  unit: readJson('config/units/EDSE358.json'),
});
const run = (change, opts) => { const input = base(); change?.(input); return checkTown(input, opts); };
const has = (problems, text) => assert.ok(problems.some(p => p.includes(text)), `expected a problem mentioning "${text}", got:\n${problems.join('\n')}`);

test('validate-town.js (town-testing): a file matching the approved wording passes, with the expected counts', () => {
  const { problems, notes } = run();
  assert.deepEqual(problems, []);
  const all = notes.join('\n');
  for (const n of ['lines: 121 of 121', 'places 10, pieces 12 (12 required)', 'AT1 marks 100', 'AT2 marks 100', 'criteria covered 14 of 14 (2A3 via sources)']) {
    assert.ok(all.includes(n), `missing note "${n}" in:\n${all}`);
  }
  const rows = (readText('docs/handoffs/town/interface-text.md').match(/^\| UI-/gm) ?? []).length;
  assert.ok(all.includes(`interface ${rows} of ${rows}`));
});

test('validate-town.js (town-testing): every problem names the file and its owner', () => {
  const { problems } = run(i => { i.content.places[0].ask.text += ' '; i.unit.assessmentTasks[0].rubric[0].marks = 6; });
  assert.ok(problems.length >= 2);
  for (const p of problems) assert.match(p, /^\S+ \([^)]+\): /);
});

test('validate-town.js (town-testing): catches a changed character, a lost line and a lost interface label', () => {
  has(run(i => { i.content.places[3].companions.scout.text += '!'; }).problems, 'places[3].companions.scout.text');
  has(run(i => { i.content.places[4].walk[2].questions.pop(); }).problems, 'HAL-W35');
  has(run(i => { delete i.content.interface['UI-SAVE-2']; }).problems, 'interface.UI-SAVE-2 is missing');
  has(run(i => { i.content.interface['UI-STAT-1'] = 'Saving…'; }).problems, 'interface.UI-STAT-1');
  has(run(i => { i.content.interface['UI-EXTRA'] = 'Hello'; }).problems, 'interface.UI-EXTRA is not in');
});

test('validate-town.js (town-testing): catches marks that do not match the unit, and an optional piece', () => {
  has(run(i => { i.content.criteria['1D2'].marks = 5; }).problems, 'criterion 1D2 has 5 marks');
  has(run(i => { i.unit.assessmentTasks[1].rubric[2].marks = 10; }).problems, 'criterion 2A3 has 15 marks; the unit rubric gives 10');
  has(run(i => { i.content.places[3].pieces[1].required = false; }).problems, 'piece WRK-P2 is not required');
});

test('validate-town.js (town-testing): catches an uncovered criterion and wrong weekKeys', () => {
  has(run(i => { delete i.content.alsoFedBy['2A3']; }).problems, 'criterion 2A3 is not fed');
  has(run(i => { i.content.places[9].weekKeys = ['9']; }).problems, 'tes.weekKeys');
});

test('validate-town.js (town-testing): catches a link or a date in student text', () => {
  has(run(i => { i.content.interface['UI-SAVE-3'] = 'See https://example.org'; }).problems, 'holds a link');
  has(run(i => { i.content.interface['UI-SAVE-3'] = 'Due 8 March.'; }).problems, 'holds a date');
});

test('validate-town.js --release (town-testing): fails today, for each reason Steve still has to resolve', () => {
  const { problems } = run(undefined, { release: true });
  has(problems, 'HAL-W31, HAL-W32, HAL-W33, HAL-W34, HAL-W35 still need review');
  has(problems, 'week1["T1-2027"] is not set');
  has(problems, 'AT1.trimesterDates["T1-2027"].due');
  has(problems, 'Week 4 liveHub may belong to the T1 2026 site');
  has(problems, 'Week 8 lecture is malformed');
  has(problems, 'points to the T2 2026 site');
});

test('validate-town.js --release (town-testing): clearing the review list in the content alone does not pass', () => {
  has(run(i => { i.content.stillToReview = []; }, { release: true }).problems, 'stillToReview');
});
