// Checks the Science Teaching Studio prototype: draft overlay completeness, schedule/deadline
// placement, and the pure logic (entry, planner, storage validation, Markdown export).
// Run: node scripts/validate-science-teaching-studio.js
import { readFileSync, readdirSync } from 'node:fs';
import { studioUnit, studioTerm, studioOptions, studioSnippet } from '../generate/studio-shell.js';
import { buildJourney } from '../moodle-blocks/learning-journey.js';
import {
  calendarEntry, nextMilestone, suggestActions, validateState, mdEscape, toMarkdown, sydneyToday, weekRange, RESPONSES,
} from '../moodle-blocks/science-teaching-studio.js';

const root = new URL('..', import.meta.url);
const read = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.error(`  ✗ ${msg}`); } };

for (const file of readdirSync(new URL('config/science-teaching-studio/', root)).filter(f => f.endsWith('.json'))) {
  const o = read(`config/science-teaching-studio/${file}`);
  const j = read(o.journeyConfig);
  const unit = read(`config/units/${o.unit}.json`);
  const d = buildJourney(unit, j);
  console.log(file);

  // Overlay: one studio per teaching week, complete episode fields, unique stable ids.
  check(o.status === 'draft-prototype' && o.reviewedBy.length === 0, 'overlay must stay marked as an unreviewed draft');
  check(o.studios.map(s => s.week).join() === d.weeks.map(w => w.week).join(), 'studios must match teaching weeks one to one');
  const ids = new Set();
  for (const s of o.studios) {
    for (const f of ['studioTitle', 'guidingQuestion', 'focus', 'takeaway', 'suggestedApplication']) check(s[f], `studio ${s.week} ${f} missing`);
    for (const key of ['readings', 'path', 'lecture', 'forum']) {
      const points = s.resourceNotes?.[key];
      check(Array.isArray(points) && points.length === 2 && points.every(p => typeof p === 'string' && p.trim()),
        `studio ${s.week} needs two short points for ${key}`);
    }
    const { explore, discuss, connect } = d.weeks.find(w => w.week === s.week).stages;
    for (const field of ['materials', 'lecture', 'slides', 'forum', 'liveHub']) {
      check([...explore, ...discuss, ...connect].filter(it => it.field === field).length === 1,
        `studio ${s.week} needs one ${field} resource`);
    }
    const zoom = connect.find(it => it.type === 'Zoom');
    check(zoom?.sessionTime && zoom.focus, `studio ${s.week} needs a Zoom time and focus`);
    const c = s.case;
    check(c && !ids.has(c.id), `studio ${s.week} case id missing or duplicated`); ids.add(c?.id);
    for (const f of ['discipline', 'title', 'scenario', 'initialQuestion', 'additionalEvidence', 'reconsiderQuestion']) check(c?.[f], `${c?.id} ${f} missing`);
    check(c.choices.length >= 3 && c.choices.length <= 4 && c.choices.every(x => x.id && x.label && x.prompt), `${c.id} needs 3–4 complete choices`);
    check(c.artefact.cards.length >= 3, `${c.id} needs evidence cards`);
    const doc = c.artefact.document;
    check(doc.rows.length && doc.rows.every(r => r.length === doc.columns.length), `${c.id} document rows must match columns`);
    check(!/feedback-writing|write feedback/i.test(JSON.stringify(s)), `studio ${s.week} must not introduce a feedback-writing task`);
  }
  check(new Set(o.studios.map(s => s.case.discipline.split(' and ')).flat()).size >= 4, 'cases should span Biology, Chemistry, Physics and EES');

  // Schedule: deadlines by date, contextual next milestone by week.
  check(d.milestones.map(m => `${m.id}:W${m.week}:${m.weight}`).join() === 'AT1A:W2:5,AT1BD:W5:55,AT2:W11:40', 'deadlines must sit at W2/W5/W11 with 5/55/40%');
  const nextIds = [1, 2, 3, 4, 5, 6, 7, 8].map(w => nextMilestone(d.milestones, w)?.id).join();
  check(nextIds === 'AT1A,AT1A,AT1BD,AT1BD,AT1BD,AT2,AT2,AT2', `next milestone by week wrong: ${nextIds}`);

  // Calendar entry (Australia/Sydney dates, no UTC drift).
  const cal = iso => calendarEntry(iso, d.weeks, d.pe, d.ap);
  check(cal('2026-06-01').week === 1 && cal('2026-06-01').period === 'before', 'before teaching → Week 1');
  check(cal('2026-07-13').week === 4 && cal('2026-07-19').week === 4 && cal('2026-07-20').week === 5, 'week boundaries');
  check(cal('2026-08-20').period === 'pe' && cal('2026-08-20').week === null, 'PE window → orientation, no module');
  check(cal('2026-09-22').period === 'intensive', 'Week 14 → intensive period');
  check(cal('2026-12-05').period === 'ended', 'after teaching → ended orientation');
  check(sydneyToday(new Date('2026-07-12T15:30:00Z')) === '2026-07-13', 'Sydney date should be a day ahead of UTC at 15:30Z');
}

// Planner: deterministic scope by time.
check(suggestActions('reasoning', '15').join() === 'r-evidence', '15 min → one action');
check(suggestActions('assessment', '30').length === 2, '30 min → two actions');
check(suggestActions('reconnect', '60').length === 3 && suggestActions('understanding', 'flexible').length === 3, '60+/flexible → three');
check(suggestActions('nope', '60').length === 0, 'unknown intention → none');

// Storage validation: malformed or foreign data is dropped, valid data kept.
const eps = ['ep01', 'ep02'];
const wks = [1, 2, 3, 4, 5, 6, 7, 8];
check(validateState(null, eps, wks).version === 1, 'null → blank');
check(Object.keys(validateState({ version: 2, episodes: { ep01: { initial: 'x' } } }, eps, wks).episodes).length === 0, 'other version → blank');
const v = validateState({
  version: 1, lastWeek: 99, lastWorkspace: 'hack', episodes: { ep01: { initial: 'a'.repeat(30000), reconsider: 'bad', revealed: 'yes' }, evil: { initial: 'x' } },
  plan: { weekId: 4, goal: 'reasoning', time: '30', actionIds: ['r-evidence', 'zzz'], selectedActionIds: ['zzz', 'r-evidence'] },
}, eps, wks);
check(v.lastWeek === null && v.lastWorkspace === null, 'bad last visit dropped');
check(v.episodes.ep01.initial.length === 20000 && v.episodes.ep01.reconsider === '' && v.episodes.ep01.revealed === false, 'episode fields sanitised');
check(!('evil' in v.episodes), 'unknown episode dropped');
check(v.plan.actionIds.join() === 'r-evidence' && v.plan.selectedActionIds.join() === 'r-evidence', 'plan ids filtered');
check(validateState({ version: 1, plan: { weekId: 4, goal: 'x', time: '30', actionIds: [] } }, eps, wks).plan === null, 'invalid plan dropped');
// Case Desk stage (iteration 2): older records without a stage open at Activate; a bad stage is dropped.
const st = validateState({ version: 1, episodes: { ep01: { initial: 'x' }, ep02: { stage: 'reconsider' } } }, eps, wks).episodes;
check(st.ep01.stage === 'activate' && st.ep01.initial === 'x', 'iteration 1 record defaults to Activate and keeps its text');
check(st.ep02.stage === 'reconsider', 'valid stage kept');
check(validateState({ version: 1, episodes: { ep01: { stage: 'grade' } } }, eps, wks).episodes.ep01.stage === 'activate', 'invalid stage dropped');
check(weekRange(Date.UTC(2026, 6, 13)) === '13–19 July', `weekRange same month: ${weekRange(Date.UTC(2026, 6, 13))}`);
check(weekRange(Date.UTC(2026, 6, 27)) === '27 July – 2 August', `weekRange across months: ${weekRange(Date.UTC(2026, 6, 27))}`);

// Markdown export: escaping, Unicode, line breaks, empty state, disclaimer.
check(mdEscape('# heading *bold* [x](y) <b>|') === '\\# heading \\*bold\\* \\[x\\](y) \\<b\\>\\|', `mdEscape inline: ${mdEscape('# heading *bold* [x](y) <b>|')}`);
check(mdEscape('a\n- b\n1. c') === 'a  \n\\- b  \n\\1. c', 'mdEscape keeps lines and escapes list starts');
const o = read('config/science-teaching-studio/EDSE358-T2-2026.json');
// Generator shells must load the same offering, even when several sections share a page.
check(o.unit === studioUnit && o.trimester === studioTerm, 'Studio shell offering must match the overlay');
const mounts = new Set();
const journey = readFileSync(new URL('moodle-blocks/studio-journey/journey.js', root), 'utf8');
check(!/SANDPIT|mod\/choice\/view|course-32946|journey:32946:/.test(journey), 'no pilot-only course or companion links');
const { default: artwork } = await import('../moodle-blocks/studio-journey/illustrations.js');
for (const key of ['0','1','2','3','4', ...['scholar','scout','tinker'].flatMap(name =>
  ['rest','walk','wave','beckon'].map(state => name + state))]) {
  check(artwork[key]?.startsWith('<svg'), `missing Journey artwork: ${key}`);
}
for (const entry of ['calendar', ...o.studios.map(s => s.week)]) {
  const opts = studioOptions(entry);
  const html = studioSnippet('https://example.org', entry);
  check(opts.companion === true && html.includes('"companion": true'), `journey companion for ${entry}`);
  check(opts.initialWeek === entry && html.includes(`"initialWeek": ${JSON.stringify(entry)}`), `shell entry ${entry}`);
  check(html.includes(`id="${opts.containerId}"`) && !mounts.has(opts.containerId), `unique mount for ${entry}`);
  check(!/forDate|storage|localhost/.test(html), 'preview settings must stay out of copied shells');
  mounts.add(opts.containerId);
}
for (const entry of [0, 9, 14, '4', null, 1.5]) {
  let rejected = false;
  try { studioOptions(entry); } catch (error) { rejected = error instanceof RangeError; }
  check(rejected, `invalid Weekly Studio entry ${entry}`);
}

const meta = { product: o.product, unit: o.unit, trimesterLabel: o.trimesterLabel };
const empty = toMarkdown({ episodes: {} }, o.studios, meta, '2026-12-05');
check(empty.includes('not an assessment submission or evidence of certified competence') && empty.includes('No reflections recorded yet'), 'empty export');
const full = toMarkdown({ episodes: { ep03: { choice: 'explain', initial: 'Ngā mihi — “équilibre” 🔬\nline two', reconsider: RESPONSES[1].id, reflection: '' } } }, o.studios, meta, '2026-12-05');
check(full.includes('Studio 03') && full.includes('🔬') && full.includes('line two') && full.includes('_Not recorded_') && !full.includes('Studio 01'), 'export content');

if (failures) { console.error(`\nScience Teaching Studio: ${failures} problem(s).`); process.exit(1); }
console.log('Science Teaching Studio data and logic OK.');
