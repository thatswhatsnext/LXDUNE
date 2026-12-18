// Checks the Learning Journey prototype data (config/learning-journey/*.json) against
// the unit config it reads activities from. Run: node scripts/validate-learning-journey.js
import { readFileSync, readdirSync } from 'node:fs';
import { buildJourney, safeUrl, pickWeek } from '../moodle-blocks/learning-journey.js';

const root = new URL('..', import.meta.url);
const read = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const DAY = 86400000;
let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.error(`  ✗ ${msg}`); } };

for (const file of readdirSync(new URL('config/learning-journey/', root)).filter(f => f.endsWith('.json'))) {
  const j = read(`config/learning-journey/${file}`);
  const unit = read(`config/units/${j.unit}.json`);
  console.log(`${file}`);

  // Weeks contiguous, weekly dates, starting on the unit's week1.
  const unitWeek1 = unit.week1?.[j.trimester];
  check(j.weeks[0].start === unitWeek1, `week 1 start ${j.weeks[0].start} ≠ unit week1 ${unitWeek1}`);
  j.weeks.forEach((w, i) => {
    check(w.week === i + 1, `week numbers not contiguous at index ${i}`);
    check(Date.parse(w.start) - Date.parse(j.weeks[0].start) === i * 7 * DAY, `week ${w.week} start ${w.start} is not week 1 + ${i} weeks`);
    check(unit.weeks[String(w.week)]?.item === `Module ${w.module}`, `week ${w.week} module ${w.module} ≠ unit config "${unit.weeks[String(w.week)]?.item}"`);
    for (const f of ['guidingQuestion', 'focus', 'applyPrompt', 'relevance']) check(w.brief?.[f], `week ${w.week} brief.${f} missing`);
  });

  // Milestone dates must match the assessment tasks in the unit config.
  for (const m of j.milestones) {
    const cfgDate = unit.assessmentTasks.find(t => t.id === m.task)?.trimesterDates?.[j.trimester]?.[m.dateField];
    check(cfgDate === m.due, `milestone ${m.id} due ${m.due} ≠ unit config ${m.task}.${m.dateField} ${cfgDate}`);
  }
  const weightTotal = j.milestones.reduce((s, m) => s + m.weight, 0);
  check(weightTotal === 100, `milestone weights total ${weightTotal}, not 100`);

  // Adapter output: every link well formed, every stage populated, Apply prompts marked suggested.
  const d = buildJourney(unit, j);
  check(d.weeks.length === j.weeks.length, 'adapter dropped weeks');
  for (const w of d.weeks) {
    for (const [stage, items] of Object.entries(w.stages)) {
      if (stage !== 'further') check(items.length > 0, `week ${w.week} stage ${stage} is empty`);
      for (const it of items) check(it.url == null || safeUrl(it.url) === it.url, `week ${w.week} ${stage} "${it.label}" has a bad url`);
    }
    check(w.stages.apply.some(it => it.kind === 'suggested'), `week ${w.week} Apply prompt not marked suggested`);
  }
  for (const issue of d.issues) console.warn(`  ! ${issue}`);
  console.log(`  milestone weeks: ${d.milestones.map(m => `${m.id}→W${m.week}`).join(', ')}`);
  if (j.unit === 'EDSE358') {
    check(d.milestones.map(m => m.week).join() === '2,5,11', 'EDSE358 deadlines should fall in Weeks 2, 5 and 11');
    check(pickWeek('current', d.weeks, Date.UTC(2026, 6, 15)) === 4, "pickWeek('current') on 15 Jul should be Week 4");
    check(pickWeek('current', d.weeks, Date.UTC(2026, 0, 1)) === 1, "pickWeek('current') before teaching should be Week 1");
    check(pickWeek('current', d.weeks, Date.UTC(2026, 10, 24)) === 8, "pickWeek('current') after teaching should be Week 8");
    check(safeUrl('https:/https://mylearn.une.edu.au/x') === null, 'safeUrl should reject a doubled scheme');
  }
}

if (failures) { console.error(`\nLearning journey: ${failures} problem(s).`); process.exit(1); }
console.log('Learning journey data OK.');
