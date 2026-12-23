// Rules of the town: pure functions, no page, storage, clock or randomness.
// Contract: docs/handoffs/town/contracts.md, sections 3 and 4. No student-facing text lives here.

const COMPANIONS = ['scholar', 'scout', 'tinker'];
const FLOORS = 5;
const MAX_HOURS = 10;
const LEARNERS = 24;
const ROADS = [['arc', 'fld', 0], ['arc', 'que', 0], ['fld', 'wrk', 0], ['que', 'wrk', 0], ['que', 'hal', 0],
  ['wrk', 'hal', 1], ['hal', 'ass', 2], ['sig', 'ass', 3], ['ass', 'gat', 1], ['ass', 'lan', 2],
  ['gat', 'tes', 1], ['lan', 'tes', 2]];
const BEING_BUILT = ['hal', 'tes'];
const REPAIRS = { feedback: 'sig', structure: 'ass', door: 'gat', light: 'lan', open: 'tes' };
const DRAFT_PLACE = { floors: 'que', hours: 'wrk', sources: 'ass' };

const FACT = /^(companion|place|hours|(choices|walk|joins|sort|written)\.[^.]+|floorsWritten\.[0-4])$/;
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isInt = (x) => Number.isInteger(x) && x >= 0;
const hasText = (t) => typeof t === 'string' && t.trim() !== '';
const isFloor = (f) => Number.isInteger(f) && f >= 0 && f < FLOORS;
const clone = (x) => JSON.parse(JSON.stringify(x));
const fill = (text, vars) => String(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
const place = (content, id) => content.places.find((p) => p.id === id);
const pieceIds = (p) => (p.pieces || []).map((x) => x.id);
const ownerOf = (content, pieceId) => content.places.find((p) => pieceIds(p).includes(pieceId));

export function emptyState() {
  return {
    v: 1,
    progress: {
      companion: 'scout', place: 'arc', visited: {}, choices: {}, hours: [0, 0, 0, 0, 0], walk: {},
      joins: {}, sort: {}, written: {}, floorsWritten: [false, false, false, false, false], rev: {},
    },
    writing: { pieces: {}, floors: ['', '', '', '', ''], sources: {}, post: { course: '', groups: '' } },
  };
}

// ---- facts: one value each, with its own count in rev ------------------------------------------

function factKeys(progress) {
  const keys = ['companion', 'place', 'hours'];
  for (const group of ['choices', 'walk', 'joins', 'sort', 'written']) {
    for (const k of Object.keys(progress[group])) keys.push(`${group}.${k}`);
  }
  for (let i = 0; i < FLOORS; i++) keys.push(`floorsWritten.${i}`);
  for (const k of Object.keys(progress.rev)) keys.push(k);
  return keys.filter((k) => FACT.test(k));
}

function getFact(progress, key) {
  const dot = key.indexOf('.');
  if (dot < 0) return progress[key];
  const group = progress[key.slice(0, dot)];
  return group ? group[key.slice(dot + 1)] : undefined;
}

function setFact(progress, key, value) {
  const dot = key.indexOf('.');
  if (dot < 0) { if (value !== undefined) progress[key] = clone(value); return; }
  const group = progress[key.slice(0, dot)];
  if (!group) return;
  const k = key.slice(dot + 1);
  if (Array.isArray(group)) { if (isFloor(Number(k))) group[Number(k)] = value === true; return; }
  if (value === undefined) delete group[k]; else group[k] = value;
}

// Change a fact and add 1 to its count. undefined removes it from its object.
function change(progress, key, value) {
  setFact(progress, key, value);
  progress.rev[key] = (progress.rev[key] || 0) + 1;
}

// ---- reduce ------------------------------------------------------------------------------------

export function reduce(content, state, action) {
  if (!isObj(action) || !isObj(state) || !isObj(state.progress)) return state;
  const p = state.progress;
  const w = state.writing;
  const edit = (fn) => { const s = clone(state); fn(s.progress, s.writing); return s; };
  const toggle = (group, id, value) => edit((q) => change(q, `${group}.${id}`, p[group][id] === value ? undefined : value));

  switch (action.type) {
    case 'visit': {
      if (!place(content, action.place)) return state;
      if (p.place === action.place && p.visited[action.place] === true) return state;
      return edit((q) => {
        if (q.place !== action.place) change(q, 'place', action.place);
        q.visited[action.place] = true;
      });
    }
    case 'companion':
      if (!COMPANIONS.includes(action.who) || p.companion === action.who) return state;
      return edit((q) => change(q, 'companion', action.who));
    case 'choose': {
      const owner = content.places.find((x) => (x.choices || []).some((c) => c.id === action.id));
      if (!owner || p.choices[owner.id] === action.id) return state;
      return edit((q) => change(q, `choices.${owner.id}`, action.id));
    }
    case 'hours': {
      if (!isFloor(action.floor) || (action.by !== 1 && action.by !== -1)) return state;
      const hours = p.hours.slice();
      hours[action.floor] += action.by;
      if (hours[action.floor] < 0 || hours.reduce((a, b) => a + b, 0) > MAX_HOURS) return state;
      return edit((q) => change(q, 'hours', hours));
    }
    case 'walk':
      if (!isFloor(action.floor) || !['works', 'change'].includes(action.mark)) return state;
      return toggle('walk', action.floor, action.mark);
    case 'join':
      if (typeof action.cracked !== 'boolean' || !(place(content, 'ass')?.joins || []).some((j) => j.id === action.id)) return state;
      return toggle('joins', action.id, action.cracked);
    case 'sort':
      if (typeof action.opens !== 'boolean' || !(place(content, 'gat')?.sort || []).some((s) => s.id === action.id)) return state;
      return toggle('sort', action.id, action.opens);
    case 'write': {
      if (typeof action.text !== 'string' || !ownerOf(content, action.piece)) return state;
      // Blank text here clears only writing that was here, never a piece written on another device.
      const now = hasText(action.text) || (p.written[action.piece] === true && !hasText(w.pieces[action.piece]));
      if (w.pieces[action.piece] === action.text && (p.written[action.piece] === true) === now) return state;
      return edit((q, r) => {
        r.pieces[action.piece] = action.text;
        if ((q.written[action.piece] === true) !== now) change(q, `written.${action.piece}`, now ? true : undefined);
      });
    }
    case 'floor': {
      if (typeof action.text !== 'string' || !isFloor(action.floor)) return state;
      const now = hasText(action.text) || (p.floorsWritten[action.floor] === true && !hasText(w.floors[action.floor]));
      if (w.floors[action.floor] === action.text && p.floorsWritten[action.floor] === now) return state;
      return edit((q, r) => {
        r.floors[action.floor] = action.text;
        if (q.floorsWritten[action.floor] !== now) change(q, `floorsWritten.${action.floor}`, now);
      });
    }
    case 'source':
      if (typeof action.text !== 'string' || !place(content, action.place) || w.sources[action.place] === action.text) return state;
      return edit((q, r) => { r.sources[action.place] = action.text; });
    case 'post':
      if (typeof action.text !== 'string' || !['course', 'groups'].includes(action.field) || w.post[action.field] === action.text) return state;
      return edit((q, r) => { r.post[action.field] = action.text; });
    default:
      return state;
  }
}

// ---- view --------------------------------------------------------------------------------------

const pieceWritten = (state, id) => state.progress.written[id] === true || hasText(state.writing.pieces[id]);

function placeState(state, p) {
  const n = pieceIds(p).filter((id) => pieceWritten(state, id)).length;
  if (n === 0) return 'empty';
  return n === pieceIds(p).length ? 'finished' : 'started';
}

export function view(content, state) {
  const p = state.progress;
  const states = Object.fromEntries(content.places.map((x) => [x.id, placeState(state, x)]));
  const started = (id) => states[id] === 'started' || states[id] === 'finished';
  const startedIds = content.places.map((x) => x.id).filter(started);
  const home = startedIds.length ? startedIds : ['arc'];
  const hallAt = content.places.findIndex((x) => x.id === 'hal');

  const h = p.hours;
  const total = h.reduce((a, b) => a + b, 0);
  const hm = place(content, 'wrk').hourMessages;
  let hourMsg;
  if (total === 0) hourMsg = { id: hm.none.id };
  else if (h[4] >= 5) hourMsg = { id: hm.late.id };
  else if (total < MAX_HOURS) hourMsg = { id: hm.some.id, n: MAX_HOURS - total };
  else if (h[3] + h[4] >= h[0] + h[1]) hourMsg = { id: hm.building.id };
  else hourMsg = { id: hm.early.id };

  const changes = Object.values(p.walk).filter((m) => m === 'change').length;
  const wm = place(content, 'hal').walkMessages;

  const pieces = {};
  for (const x of content.places) {
    for (const id of pieceIds(x)) {
      pieces[id] = { where: hasText(state.writing.pieces[id]) ? 'here' : p.written[id] === true ? 'elsewhere' : 'none' };
    }
  }

  return {
    places: content.places.map((x) => ({
      id: x.id, name: x.name, week: x.week, thread: x.thread, state: states[x.id], current: p.place === x.id,
    })),
    floors: h.map((hours, i) => ({ written: p.floorsWritten[i] === true, hours })),
    repairs: Object.fromEntries(Object.entries(REPAIRS).map(([k, id]) => [k, started(id)])),
    roads: ROADS.map(([from, to, thread]) => ({
      from, to, thread, open: started(from) && (started(to) || BEING_BUILT.includes(to)),
    })),
    crossed: hallAt >= 0 && content.places.slice(hallAt).some((x) => started(x.id)),
    learners: Array.from({ length: LEARNERS }, (_, i) => home[i % home.length]),
    companion: p.companion,
    hours: { total, message: hourMsg },
    walk: { changes, message: changes ? { id: wm.some.id, n: changes } : { id: wm.none.id } },
    pieces,
  };
}

// ---- drafts and the forum notice ---------------------------------------------------------------

function draftText(content, state, key) {
  const ui = content.interface;
  const w = state.writing;
  if (key === 'floors') {
    return w.floors.map((f, i) => (hasText(f) ? fill(ui['UI-DRA-7'], { n: i + 1, floor: f }) : '')).filter(Boolean).join('\n');
  }
  if (key === 'hours') {
    const h = state.progress.hours;
    if (!h.some(Boolean)) return '';
    const list = h.map((x, i) => (x ? fill(ui['UI-DRA-9'], { n: i + 1, h: x }) : '')).filter(Boolean).join('; ');
    return fill(ui['UI-DRA-8'], { list });
  }
  if (key === 'sources') {
    return content.places.map((x) => w.sources[x.id]).filter(hasText).join('\n');
  }
  return hasText(w.pieces[key]) ? w.pieces[key] : '';
}

export function drafts(content, state) {
  return content.drafts.map((d) => ({
    task: d.task, building: d.building, line: d.line,
    parts: d.parts.map((pt) => ({
      part: pt.part, name: pt.name, marks: pt.marks,
      items: pt.items.map((key) => ({
        key,
        place: DRAFT_PLACE[key] || ownerOf(content, key)?.id || '',
        text: draftText(content, state, key),
      })),
    })),
  }));
}

export function postText(content, state) {
  const ui = content.interface;
  const { course, groups } = state.writing.post;
  const parts = [
    hasText(course) ? fill(ui['UI-POST-5'], { course: course.trim() }) : '',
    state.writing.pieces['ARC-P1'],
    state.writing.pieces['FLD-P1'],
    hasText(groups) ? fill(ui['UI-POST-6'], { groups: groups.trim() }) : '',
  ];
  return parts.filter(hasText).map((x) => x.trim()).join(' ');
}

// ---- merging Moodle progress with this browser ----------------------------------------------------

export function mergeProgress(content, moodle, local) {
  const out = clone(local);
  const q = out.progress;
  const m = isObj(moodle) ? readProgress(moodle) : null;
  if (m) {
    for (const key of new Set([...factKeys(q), ...factKeys(m)])) {
      const rm = m.rev[key] || 0;
      if (rm > (q.rev[key] || 0)) { setFact(q, key, getFact(m, key)); q.rev[key] = rm; }
    }
    for (const [id, v] of Object.entries(m.visited)) if (v === true) q.visited[id] = true;
  }
  // Writing still in this browser is never hidden by a clear on another device.
  for (const [id, text] of Object.entries(out.writing.pieces)) {
    if (hasText(text) && q.written[id] !== true && ownerOf(content, id)) change(q, `written.${id}`, true);
  }
  out.writing.floors.forEach((text, i) => {
    if (hasText(text) && q.floorsWritten[i] !== true) change(q, `floorsWritten.${i}`, true);
  });
  return out;
}

// ---- reading a save ----------------------------------------------------------------------------

// Keeps every well-formed fact from a saved progress object and drops the rest.
function readProgress(raw) {
  const p = emptyState().progress;
  if (COMPANIONS.includes(raw.companion)) p.companion = raw.companion;
  if (typeof raw.place === 'string') p.place = raw.place;
  const pick = (from, ok) => (isObj(from) ? Object.fromEntries(Object.entries(from).filter(([k, v]) => ok(v, k))) : {});
  p.visited = pick(raw.visited, (v) => v === true);
  p.choices = pick(raw.choices, (v) => typeof v === 'string');
  if (Array.isArray(raw.hours) && raw.hours.length === FLOORS && raw.hours.every(isInt)
    && raw.hours.reduce((a, b) => a + b, 0) <= MAX_HOURS) p.hours = raw.hours.slice();
  p.walk = pick(raw.walk, (v, k) => isFloor(Number(k)) && (v === 'works' || v === 'change'));
  p.joins = pick(raw.joins, (v) => typeof v === 'boolean');
  p.sort = pick(raw.sort, (v) => typeof v === 'boolean');
  p.written = pick(raw.written, (v) => v === true);
  if (Array.isArray(raw.floorsWritten)) p.floorsWritten = p.floorsWritten.map((_, i) => raw.floorsWritten[i] === true);
  p.rev = pick(raw.rev, (v, k) => isInt(v) && FACT.test(k));
  return p;
}

function readWriting(raw) {
  const w = emptyState().writing;
  if (!isObj(raw)) return w;
  const strings = (from) => (isObj(from) ? Object.fromEntries(Object.entries(from).filter(([, v]) => typeof v === 'string')) : {});
  w.pieces = strings(raw.pieces);
  if (Array.isArray(raw.floors)) w.floors = w.floors.map((_, i) => (typeof raw.floors[i] === 'string' ? raw.floors[i] : ''));
  w.sources = strings(raw.sources);
  const post = strings(raw.post);
  w.post = { course: post.course || '', groups: post.groups || '' };
  return w;
}

// raw: a saved state, or its JSON text. recovered is true when a save existed but could not be read,
// so the caller keeps the old value under another key and shows UI-REC-1.
export function upgrade(raw) {
  if (raw === null || raw === undefined || raw === '') return { state: emptyState(), recovered: false };
  let data = raw;
  if (typeof raw === 'string') {
    try { data = JSON.parse(raw); } catch { return { state: emptyState(), recovered: true }; }
  }
  if (!isObj(data) || data.v !== 1 || !isObj(data.progress)) return { state: emptyState(), recovered: true };
  return { state: { v: 1, progress: readProgress(data.progress), writing: readWriting(data.writing) }, recovered: false };
}
