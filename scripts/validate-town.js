// Checks the town's content file against the approved wording, the interface text, the unit config and
// the schema (docs/handoffs/town/contracts.md, section 9).
//
//   node scripts/validate-town.js            content checks
//   node scripts/validate-town.js --release  also what must be true before students see it.
//                                            Expected to fail until Steve supplies T1 2027 links and dates,
//                                            working Week 4 and Week 8 links, and the HAL-W31 to W35 review.
//
// Every problem names the file that has to change and who owns it.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import Ajv from 'ajv';

export const FILES = {
  content: 'config/town/EDSE358.json',
  approved: 'docs/handoffs/town/approved-wording.json',
  interface: 'docs/handoffs/town/interface-text.md',
  schema: 'config/town/town.schema.json',
  unit: 'config/units/EDSE358.json',
};
const OWNER = {
  content: 'town-content',
  approved: 'lead',
  interface: 'lead',
  schema: 'lead',
  unit: 'lead, with links and dates from Steve',
};
const where = part => `${FILES[part]} (${OWNER[part]})`;

// Contract section 2: weekKeys by place.
const WEEK_KEYS = {
  arc: ['1'], fld: ['2'], que: ['3'], wrk: ['4'], hal: ['5'], sig: ['5'],
  ass: ['6'], gat: ['7'], lan: ['8'], tes: ['9', '10', '11'],
};
const EXPECT = { places: 10, lines: 121, pieces: 12, criteria: 14, taskMarks: 100 };
// Approval records, never shown to students. They may be copied from the approved file.
const RECORD_KEYS = ['about', 'approvedBy', 'approvedOn', 'source', 'documentRevision', 'changes'];
const ADDED_KEYS = ['unit', 'version', 'interface'];
const LINE_ID = /^[A-Z]{3}-[A-Z0-9]+$/;
const LINK = /https?:|www\.|\b[a-z0-9-]+\.(com|org|net|edu|gov|au)\b/i;
const MONTH = '(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)';
const DATE = new RegExp(`\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b\\d{1,2}/\\d{1,2}(/\\d{2,4})?\\b|\\b\\d{1,2}(st|nd|rd|th)?\\s+${MONTH}\\b|\\b${MONTH}\\s+\\d{1,2}\\b|\\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b|\\b20\\d\\d\\b`);
// Contract section 8: the known faulty links. They stay faulty until the address itself changes.
const KNOWN_FAULTY = [
  { week: '4', field: 'liveHub', url: 'https://mylearn.une.edu.au/course/section.php?id=477946#module-3517882', why: 'may belong to the T1 2026 site' },
  { week: '8', field: 'lecture', url: 'https:/https://mylearn.une.edu.au/course/section.php?id=493805#module-3538621/echo360.net.au/media/fb30dee2-fc9e-40dd-9a5a-00b268b4984b/public?autoplay=false&automute=false', why: 'is malformed' },
];
// Addresses that identify the T2 2026 Moodle site (course 32818, sections 4938xx).
const T2_2026 = /course\/view\.php\?id=32818\b|course\/section\.php\?id=4938\d\d\b/;
const LINK_FIELDS = ['lecture', 'forum', 'liveHub', 'materials'];
const NEXT = 'T1-2027';

/** Every string under o, with its path. */
function strings(o, path = '', out = []) {
  if (typeof o === 'string') out.push([path, o]);
  else if (Array.isArray(o)) o.forEach((x, i) => strings(x, `${path}[${i}]`, out));
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) strings(o[k], path ? `${path}.${k}` : k, out);
  return out;
}

/** Line IDs: every { id, ... } in the wording, outside the approval records. */
function lineIds(o, out = new Set()) {
  if (Array.isArray(o)) o.forEach(x => lineIds(x, out));
  else if (o && typeof o === 'object') {
    if (typeof o.id === 'string' && LINE_ID.test(o.id)) out.add(o.id);
    for (const [k, v] of Object.entries(o)) if (!RECORD_KEYS.includes(k) && k !== 'stillToReview') lineIds(v, out);
  }
  return out;
}

/** Paths where a and b differ. */
function diff(a, b, path = '', out = []) {
  if (Object.is(a, b)) return out;
  const kind = x => (Array.isArray(x) ? 'array' : x === null ? 'null' : typeof x);
  if (kind(a) !== kind(b) || (kind(a) !== 'object' && kind(a) !== 'array')) {
    out.push(`${path || '(top)'}: approved ${JSON.stringify(b)?.slice(0, 120)}, content has ${JSON.stringify(a)?.slice(0, 120)}`);
    return out;
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p = Array.isArray(a) ? `${path}[${k}]` : path ? `${path}.${k}` : k;
    if (!(k in a)) out.push(`${p}: missing`);
    else if (!(k in b)) out.push(`${p}: not in the approved wording`);
    else diff(a[k], b[k], p, out);
  }
  return out;
}

/** Rows of interface-text.md: { id: text }. */
export function interfaceRows(md) {
  const rows = {};
  for (const line of md.split('\n')) {
    const m = line.match(/^\|\s*(UI-[A-Z0-9-]+)\s*\|[^|]*\|\s*(.*?)\s*\|[^|]*\|\s*$/);
    if (m) rows[m[1]] = m[2];
  }
  return rows;
}

/** The town's links in the unit config, by week and field. */
function townLinks(unit) {
  const out = [];
  for (const week of new Set(Object.values(WEEK_KEYS).flat())) {
    const links = unit.weeks?.[week]?.links ?? {};
    for (const field of LINK_FIELDS) if (typeof links[field] === 'string') out.push({ week, field, url: links[field] });
  }
  return out;
}

const wellFormed = url => {
  if (!/^https:\/\/[^/]/.test(url) || /.https?:\/?\/?/i.test(url.slice(1))) return false;
  try { return new URL(url).hostname.includes('.'); } catch { return false; }
};

/**
 * Checks the town. Returns problems, each starting with the file and owner to fix it, and notes.
 * @param {{content, approved, interfaceMd, schema, unit}} input
 */
export function checkTown({ content, approved, interfaceMd, schema, unit }, { release = false } = {}) {
  const problems = [];
  const notes = [];
  const fail = (part, msg) => problems.push(`${where(part)}: ${msg}`);

  // Schema.
  const ajv = new Ajv({ allErrors: true, strict: false });
  const valid = ajv.validate(schema, content);
  if (!valid) for (const e of ajv.errors) fail('content', `schema: ${e.instancePath || '(top)'} ${e.message}`);
  if (content.unit !== 'EDSE358') fail('content', `unit is ${JSON.stringify(content.unit)}, not "EDSE358"`);

  // Wording: the content is the approved file plus unit, version, weekKeys and interface.
  const strip = c => {
    const out = structuredClone(c);
    for (const k of [...ADDED_KEYS, ...RECORD_KEYS]) delete out[k];
    for (const p of out.places ?? []) delete p.weekKeys;
    return out;
  };
  for (const d of diff(strip(content), strip(approved))) fail('content', `wording differs from ${FILES.approved}: ${d}`);
  for (const k of RECORD_KEYS) {
    if (k in content) for (const d of diff(content[k], approved[k], k)) fail('content', `approval record differs: ${d}`);
  }
  const ids = lineIds(strip(content));
  const approvedIds = lineIds(strip(approved));
  if (approvedIds.size !== EXPECT.lines || approved.lineCount !== EXPECT.lines) {
    fail('approved', `has ${approvedIds.size} line IDs and lineCount ${approved.lineCount}; ${EXPECT.lines} were approved`);
  }
  const missingIds = [...approvedIds].filter(id => !ids.has(id));
  if (missingIds.length) fail('content', `approved lines not used: ${missingIds.join(', ')}`);
  if (content.lineCount !== ids.size) fail('content', `lineCount ${content.lineCount}, but ${ids.size} lines`);
  notes.push(`lines: ${[...approvedIds].filter(id => ids.has(id)).length} of ${approvedIds.size}`);

  // Places, pieces, weekKeys.
  const places = content.places ?? [];
  if (places.length !== EXPECT.places) fail('content', `${places.length} places, expected ${EXPECT.places}`);
  const pieces = places.flatMap(p => (p.pieces ?? []).map(x => ({ ...x, place: p.id })));
  if (pieces.length !== EXPECT.pieces) fail('content', `${pieces.length} pieces, expected ${EXPECT.pieces}`);
  for (const x of pieces) if (x.required !== true) fail('content', `piece ${x.id} is not required`);
  for (const p of places) {
    const want = WEEK_KEYS[p.id];
    if (JSON.stringify(p.weekKeys) !== JSON.stringify(want)) fail('content', `${p.id}.weekKeys is ${JSON.stringify(p.weekKeys)}, expected ${JSON.stringify(want)}`);
    for (const k of p.weekKeys ?? []) if (!unit.weeks?.[k]) fail('unit', `has no week "${k}" (used by ${p.id})`);
  }
  notes.push(`places ${places.length}, pieces ${pieces.length} (${pieces.filter(x => x.required === true).length} required)`);

  // Marks: each criterion against the unit rubric, each draft part against the unit parts.
  const criteria = content.criteria ?? {};
  const tasks = Object.fromEntries((unit.assessmentTasks ?? []).map(t => [t.id, t]));
  for (const [code, c] of Object.entries(criteria)) {
    // Criteria in a part match the rubric rows in order (1D2 is the only Part D row).
    const rows = (tasks[c.task]?.rubric ?? []).filter(r => r.part === c.part);
    const row = rows[Object.keys(criteria).filter(k => criteria[k].task === c.task && criteria[k].part === c.part).sort().indexOf(code)];
    if (code[0] !== c.task?.[2] || code[1] !== c.part) fail('content', `criterion ${code} is filed under ${c.task} part ${c.part}`);
    if (!row) fail('content', `criterion ${code} has no rubric row in ${FILES.unit}`);
    else if (row.marks !== c.marks) fail('content', `criterion ${code} has ${c.marks} marks; the unit rubric gives ${row.marks} ("${row.criterion}")`);
  }
  for (const t of Object.values(tasks)) {
    for (const r of t.rubric ?? []) {
      const n = (t.rubric ?? []).filter(x => x.part === r.part).length;
      const codes = Object.entries(criteria).filter(([, c]) => c.task === t.id && c.part === r.part);
      if (codes.length !== n) { fail('content', `${t.id} part ${r.part} has ${codes.length} criteria; the unit rubric has ${n}`); break; }
    }
    const total = (t.rubric ?? []).reduce((s, r) => s + r.marks, 0);
    const ours = Object.values(criteria).filter(c => c.task === t.id).reduce((s, c) => s + c.marks, 0);
    if (total !== EXPECT.taskMarks) fail('unit', `${t.id} rubric adds to ${total}, not ${EXPECT.taskMarks}`);
    if (ours !== total) fail('content', `${t.id} criteria add to ${ours}; the unit rubric adds to ${total}`);
    notes.push(`${t.id} marks ${ours}`);
  }
  for (const d of content.drafts ?? []) for (const p of d.parts ?? []) {
    const part = tasks[d.task]?.parts?.find(x => x.id === p.part);
    if (!part) fail('content', `drafts ${d.task} part ${p.part} is not in ${FILES.unit}`);
    else if (part.marks !== p.marks) fail('content', `drafts ${d.task} part ${p.part} has ${p.marks} marks; the unit gives ${part.marks}`);
    for (const item of p.items ?? []) {
      if (LINE_ID.test(item) && !pieces.some(x => x.id === item)) fail('content', `drafts ${d.task} part ${p.part} lists ${item}, which is not a piece`);
    }
  }

  // Every criterion is fed by a piece or by floors, hours or sources.
  const fedByPiece = new Set(pieces.flatMap(x => x.criteria ?? []));
  const fedOtherwise = new Set(Object.keys(content.alsoFedBy ?? {}));
  for (const code of [...fedByPiece, ...fedOtherwise]) if (!criteria[code]) fail('content', `criterion ${code} is used but not listed in criteria`);
  const uncovered = Object.keys(criteria).filter(c => !fedByPiece.has(c) && !fedOtherwise.has(c));
  for (const c of uncovered) fail('content', `criterion ${c} is not fed by any piece, floors, hours or sources`);
  if (Object.keys(criteria).length !== EXPECT.criteria) fail('content', `${Object.keys(criteria).length} criteria, expected ${EXPECT.criteria}`);
  const onlyOther = Object.keys(criteria).filter(c => !fedByPiece.has(c) && fedOtherwise.has(c));
  notes.push(`criteria covered ${Object.keys(criteria).length - uncovered.length} of ${Object.keys(criteria).length}` +
    (onlyOther.length ? ` (${onlyOther.map(c => `${c} via ${content.alsoFedBy[c].join(', ')}`).join('; ')})` : ''));

  // Interface text: exactly the rows of interface-text.md.
  const rows = interfaceRows(interfaceMd);
  const ui = content.interface ?? {};
  for (const [id, text] of Object.entries(rows)) {
    if (!(id in ui)) fail('content', `interface.${id} is missing`);
    else if (ui[id] !== text) fail('content', `interface.${id} is ${JSON.stringify(ui[id])}; ${FILES.interface} says ${JSON.stringify(text)}`);
  }
  for (const id of Object.keys(ui)) if (!(id in rows)) fail('content', `interface.${id} is not in ${FILES.interface}`);
  notes.push(`interface ${Object.keys(ui).filter(id => id in rows).length} of ${Object.keys(rows).length}`);

  // No links and no dates in anything a student reads.
  const shown = { ...content };
  for (const k of [...RECORD_KEYS, 'stillToReview']) delete shown[k];
  for (const [path, s] of strings(shown)) {
    if (LINK.test(s)) fail('content', `${path} holds a link: ${JSON.stringify(s.slice(0, 80))}`);
    if (DATE.test(s)) fail('content', `${path} holds a date: ${JSON.stringify(s.slice(0, 80))}`);
  }

  if (release) {
    for (const r of content.stillToReview ?? []) {
      fail('content', `${r.ids.join(', ')} still need review by ${r.by} before ${r.before}. Steve records the review; never remove this to pass`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(unit.week1?.[NEXT] ?? '')) fail('unit', `week1["${NEXT}"] is not set: T1 2027 dates are not confirmed`);
    for (const [task, fields] of [['AT1', ['duePartA', 'due']], ['AT2', ['due']]]) {
      const dates = tasks[task]?.trimesterDates?.[NEXT];
      for (const f of fields) if (!/^\d{4}-\d{2}-\d{2}$/.test(dates?.[f] ?? '')) fail('unit', `${task}.trimesterDates["${NEXT}"].${f} is not set`);
    }
    if (!unit.trimesterConfig?.[NEXT]) fail('unit', `trimesterConfig["${NEXT}"] is missing: no T1 2027 site details`);
    for (const l of townLinks(unit)) {
      const known = KNOWN_FAULTY.find(k => k.week === l.week && k.field === l.field && k.url === l.url);
      if (known) fail('unit', `Week ${l.week} ${l.field} ${known.why}: ${l.url}`);
      else if (!wellFormed(l.url)) fail('unit', `Week ${l.week} ${l.field} is not a well-formed https address: ${l.url}`);
      if (T2_2026.test(l.url)) fail('unit', `Week ${l.week} ${l.field} points to the T2 2026 site: ${l.url}`);
    }
  }
  return { problems, notes };
}

function main() {
  const release = process.argv.includes('--release');
  const root = new URL('..', import.meta.url);
  const text = part => {
    const url = new URL(FILES[part], root);
    if (!existsSync(url)) return null;
    return readFileSync(url, 'utf8');
  };
  const missing = Object.keys(FILES).filter(p => text(p) === null);
  if (missing.length) {
    for (const p of missing) console.error(`  ✗ ${where(p)}: file is missing`);
    console.error(`\nTown: ${missing.length} problem(s).`);
    process.exit(1);
  }
  let input;
  try {
    input = {
      content: JSON.parse(text('content')),
      approved: JSON.parse(text('approved')),
      interfaceMd: text('interface'),
      schema: JSON.parse(text('schema')),
      unit: JSON.parse(text('unit')),
    };
  } catch (e) {
    console.error(`  ✗ could not read the town files: ${e.message}`);
    process.exit(1);
  }
  const { problems, notes } = checkTown(input, { release });
  console.log(`${FILES.content}${release ? ' (release)' : ''}`);
  for (const n of notes) console.log(`  ${n}`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  if (problems.length) {
    console.error(`\nTown${release ? ' release' : ''}: ${problems.length} problem(s).`);
    process.exit(1);
  }
  console.log(release ? 'Town ready for release.' : 'Town content OK.');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
