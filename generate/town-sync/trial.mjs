// Storage trial for the town's SCORM 1.2 activity (contracts section 7). Run: node generate/town-sync/trial.mjs
// Compares three ways of saving progress against a mock Moodle that behaves like the real player:
//   - each session reads only what Moodle held when it opened (LMSGetValue never sees another tab's commits);
//   - LMSCommit sends only values that differ from what this session already tried to send, and remembers
//     them even when the request fails (the lesson in generate/studio-sync/sync.js and resilience.cjs);
//   - cmi.suspend_data is at most 4,096 characters; an objective id is 1 to 255 printable characters with no
//     spaces; cmi.objectives.n can only be set when n is at most _count (entries are added in order).
// Uses the real engine. No student writing is encoded: only the progress facts in contracts section 3.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emptyState, reduce, mergeProgress } from '../../moodle-blocks/town/engine.js';

const content = JSON.parse(readFileSync(new URL('../../config/town/EDSE358.json', import.meta.url), 'utf8'));
const MARKER = 'QUOKKAMARKER7731';
const OBJECTIVE_CAP = 900; // the ceiling the existing package set itself (sync.js); Moodle 1.2 publishes no _max

// ---- mock Moodle ---------------------------------------------------------------------------------
function moodle() {
  const db = new Map();
  const sent = [];
  let ok = true;
  return {
    db, sent,
    network(v) { ok = v; },
    open() {
      const data = new Map(db), cache = new Map(db);
      const count = () => new Set([...data.keys()].map(k => k.match(/^cmi\.objectives\.(\d+)\./)?.[1]).filter(Boolean)).size;
      return {
        LMSInitialize: () => 'true', LMSFinish: () => 'true', LMSGetLastError: () => '0',
        LMSGetValue: k => (k === 'cmi.objectives._count' ? String(count()) : data.get(k) ?? ''),
        LMSSetValue(k, v) {
          v = String(v);
          if (k === 'cmi.suspend_data' && v.length > 4096) return 'false';
          const m = k.match(/^cmi\.objectives\.(\d+)\.(id|status)$/);
          if (m) {
            if (Number(m[1]) > count()) return 'false';
            if (m[2] === 'id' && !/^[\x21-\x7e]{1,255}$/.test(v)) return 'false';
          }
          data.set(k, v); return 'true';
        },
        LMSCommit() {
          for (const [k, v] of data) if (cache.get(k) !== v) { cache.set(k, v); sent.push([k, v]); if (ok) db.set(k, v); }
          return String(ok);
        },
      };
    },
  };
}

// ---- progress as facts ---------------------------------------------------------------------------
// One entry per fact in contracts section 3, plus visited.<place> (no count: once true, stays true).
const FACTS = [
  'companion', 'place', 'hours',
  ...content.places.filter(p => p.choices?.length).map(p => `choices.${p.id}`),
  ...[0, 1, 2, 3, 4].map(i => `walk.${i}`),
  ...content.places.flatMap(p => (p.joins ?? []).map(j => `joins.${j.id}`)),
  ...content.places.flatMap(p => (p.sort ?? []).map(s => `sort.${s.id}`)),
  ...content.places.flatMap(p => p.pieces.map(x => `written.${x.id}`)),
  ...[0, 1, 2, 3, 4].map(i => `floorsWritten.${i}`),
  ...content.places.map(p => `visited.${p.id}`),
];
const get = (p, key) => { const [g, k] = key.split('.'); return k === undefined ? p[g] : p[g][k]; };
// value as printable text: '' means cleared
function enc(p, key) {
  const v = get(p, key);
  if (key === 'hours') return v.join('.');
  if (key.startsWith('floorsWritten.') || key.startsWith('written.') || key.startsWith('visited.')) return v === true ? '1' : '';
  if (typeof v === 'boolean') return v ? '1' : '0';
  return v ?? '';
}
function dec(raw, key, text) {
  const [g, k] = key.split('.');
  let v;
  if (key === 'hours') v = text.split('.').map(Number);
  else if (g === 'floorsWritten') v = text === '1';
  else if (g === 'written' || g === 'visited') v = text === '1' ? true : undefined;
  else if (g === 'joins' || g === 'sort') v = text === '' ? undefined : text === '1';
  else v = text === '' ? undefined : text;
  if (k === undefined) raw[g] = v; else if (v !== undefined) raw[g][k] = v;
}
const rev = (p, key) => (key.startsWith('visited.') ? (p.visited[key.slice(8)] ? 1 : 0) : p.rev[key] || 0);
const blankProgress = () => { const p = emptyState().progress; return { ...p, floorsWritten: [...p.floorsWritten] }; };
const ID = /^([a-zA-Z]+(?:\.[A-Za-z0-9-]+)?)~(\d+)~([\x21-\x7d]*?)(~R)?$/;
// Builds a progress object from fact entries, keeping the highest count of each.
function fromEntries(entries) {
  const best = new Map();
  for (const id of entries) {
    const m = id.match(ID);
    if (!m || !FACTS.includes(m[1])) continue;
    if (!best.has(m[1]) || Number(m[2]) >= best.get(m[1])[0]) best.set(m[1], [Number(m[2]), m[3]]);
  }
  if (!best.size) return null;
  const raw = blankProgress();
  for (const [key, [n, text]] of best) { dec(raw, key, text); if (!key.startsWith('visited.') && n) raw.rev[key] = n; }
  return raw;
}

// ---- the three ways ------------------------------------------------------------------------------
// A: the whole progress object in cmi.suspend_data, merged by rev on open.
const A = {
  name: 'A: one value in cmi.suspend_data',
  read(api) { try { const x = JSON.parse(api.LMSGetValue('cmi.suspend_data')); return x?.p ?? null; } catch { return null; } },
  dirty: (remote, state) => remote === null || FACTS.some(k => rev(state.progress, k) > rev(remote, k)),
  write(api, state, sent, attempt) {
    // t changes on a retry, so the player sends the value again after a failed request
    return api.LMSSetValue('cmi.suspend_data', JSON.stringify({ v: 1, t: attempt % 2, p: state.progress })) === 'true';
  },
  size: api => api.LMSGetValue('cmi.suspend_data').length,
};
const objectiveIds = api => Array.from({ length: Number(api.LMSGetValue('cmi.objectives._count')) }, (_, n) => api.LMSGetValue(`cmi.objectives.${n}.id`));
const idFor = (p, key, attempt) => `${key}~${rev(p, key)}~${enc(p, key)}${attempt % 2 ? '~R' : ''}`;
const changed = (p, sent) => FACTS.filter(k => rev(p, k) > (sent ? rev(sent, k) : 0) || (!sent && enc(p, k) !== ''));
// B: a new numbered objective for every change, as the existing package adds facts.
const B = {
  name: 'B: a new cmi.objectives entry per change',
  read: api => fromEntries(objectiveIds(api)),
  dirty: (remote, state) => FACTS.some(k => rev(state.progress, k) > (remote ? rev(remote, k) : 0)),
  write(api, state, sent, attempt, s) {
    s.todo = [...new Set([...(s.todo ?? []), ...changed(state.progress, sent)])];
    s.next ??= Number(api.LMSGetValue('cmi.objectives._count'));
    let n = s.next;
    for (const key of s.todo) {
      if (n >= OBJECTIVE_CAP) return false;
      if (api.LMSSetValue(`cmi.objectives.${n}.id`, idFor(state.progress, key, attempt)) !== 'true') return false;
      n++;
    }
    s.after = n;
    return true;
  },
  done(s) { s.todo = []; s.next = s.after; },
  size: api => Number(api.LMSGetValue('cmi.objectives._count')),
};
// C: one fixed objective per fact (the slot is the fact's place in FACTS), overwritten in place.
const C = {
  name: 'C: one fixed cmi.objectives entry per fact',
  read: api => fromEntries(objectiveIds(api)),
  dirty: B.dirty,
  write(api, state, sent, attempt, s) {
    s.todo = [...new Set([...(s.todo ?? []), ...changed(state.progress, sent)])];
    const have = Number(api.LMSGetValue('cmi.objectives._count'));
    const top = Math.max(-1, ...s.todo.map(k => FACTS.indexOf(k)));
    // entries go in order, so earlier slots this session has never seen are filled with their current value
    for (let n = have; n <= top; n++) if (!s.todo.includes(FACTS[n])) s.todo.push(FACTS[n]);
    s.todo.sort((x, y) => FACTS.indexOf(x) - FACTS.indexOf(y));
    for (const key of s.todo) {
      if (api.LMSSetValue(`cmi.objectives.${FACTS.indexOf(key)}.id`, idFor(state.progress, key, attempt)) !== 'true') return false;
    }
    return true;
  },
  done(s) { s.todo = []; },
  // Lays out every slot the moment a session opens a record that lacks them, before any change is made,
  // so a later save never has to fill a slot another device may since have written.
  open(api, state) {
    const have = Number(api.LMSGetValue('cmi.objectives._count'));
    if (have >= FACTS.length) return;
    for (let n = have; n < FACTS.length; n++) api.LMSSetValue(`cmi.objectives.${n}.id`, idFor(state.progress, FACTS[n], 0));
    api.LMSCommit('');
  },
  size: B.size,
};

// One device (or tab): its own browser storage, its own Moodle session.
function device(way, lms, disk = new Map()) {
  const api = lms.open();
  api.LMSInitialize('');
  const remote = way.read(api);
  const local = disk.has('town') ? JSON.parse(disk.get('town')) : emptyState();
  let state = mergeProgress(content, remote, local);
  let sent = remote, attempt = 0, pending = way.dirty(remote, state);
  const s = {};
  way.open?.(api, state);
  disk.set('town', JSON.stringify(state));
  const flush = () => {
    if (!pending) return true;
    if (!way.write(api, state, sent, attempt, s) || api.LMSCommit('') !== 'true') { attempt++; return false; }
    way.done?.(s);
    sent = state.progress; pending = false; attempt = 0; return true;
  };
  return {
    disk, api, flush,
    get state() { return state; },
    act(...actions) {
      for (const a of actions) state = reduce(content, state, a);
      disk.set('town', JSON.stringify(state)); pending = true;
    },
  };
}

// ---- the five tests ------------------------------------------------------------------------------
const tests = {
  'second device appears after reopening'(way) {
    const lms = moodle(), laptop = new Map(), phone = new Map();
    const a = device(way, lms, laptop);
    a.act({ type: 'write', piece: 'ARC-P1', text: `${MARKER} laptop` }, { type: 'choose', id: 'ARC-A' }); a.flush();
    const b = device(way, lms, phone);
    assert.equal(b.state.progress.choices.arc, 'ARC-A');
    assert.equal(b.state.progress.written['ARC-P1'], true);
    b.act({ type: 'choose', id: 'ARC-C' }, { type: 'write', piece: 'FLD-P1', text: `${MARKER} phone` }); b.flush();
    const again = device(way, lms, laptop);
    assert.equal(again.state.progress.choices.arc, 'ARC-C');
    assert.equal(again.state.progress.written['FLD-P1'], true);
    assert.ok(!lms.sent.some(([k, v]) => (k + v).includes(MARKER)), 'student writing reached Moodle');
  },
  'old open tab does not erase newer progress'(way) {
    for (const seeded of [false, true]) { // a brand-new record, and one already saved from elsewhere
      const lms = moodle();
      if (seeded) { const s = device(way, lms); s.act({ type: 'choose', id: 'ARC-A' }); s.flush(); }
      const old = device(way, lms);
      const b = device(way, lms);
      b.act({ type: 'choose', id: 'SIG-A' }, { type: 'choose', id: 'SIG-B' }, { type: 'write', piece: 'SIG-P1', text: 'x' }); b.flush();
      // the old tab, still showing what it opened with, changes a fact listed early and one listed late
      old.act({ type: 'companion', who: 'tinker' }, { type: 'sort', id: 'GAT-S1', opens: true }); old.flush();
      const third = device(way, lms);
      assert.equal(third.state.progress.choices.sig, 'SIG-B', `the old tab erased a newer choice (${seeded ? 'saved' : 'new'} record)`);
      assert.equal(third.state.progress.written['SIG-P1'], true, 'the old tab erased a written piece');
      assert.equal(third.state.progress.companion, 'tinker');
      assert.equal(third.state.progress.sort['GAT-S1'], true);
      if (seeded) assert.equal(third.state.progress.choices.arc, 'ARC-A');
    }
  },
  'offline catches up later'(way) {
    const lms = moodle(), disk = new Map();
    const a = device(way, lms, disk);
    lms.network(false);
    a.act({ type: 'choose', id: 'QUE-B' }, { type: 'walk', floor: 2, mark: 'change' });
    assert.equal(a.flush(), false);
    lms.network(true);
    device(way, lms, disk).flush(); // reopened later on the same computer
    const other = device(way, lms);
    assert.equal(other.state.progress.choices.que, 'QUE-B');
    assert.equal(other.state.progress.walk[2], 'change');
  },
  'refused save is retried'(way) {
    const lms = moodle();
    const a = device(way, lms);
    lms.network(false);
    a.act({ type: 'choose', id: 'LAN-B' });
    assert.equal(a.flush(), false); assert.equal(a.flush(), false);
    a.act({ type: 'choose', id: 'LAN-C' }); // changed again while failing
    assert.equal(a.flush(), false);
    lms.network(true);
    assert.equal(a.flush(), true);
    assert.equal(device(way, lms).state.progress.choices.lan, 'LAN-C');
  },
  'a trimester of changes does not run out of room'(way) {
    const lms = moodle();
    let a = device(way, lms);
    const choiceIds = content.places.flatMap(p => (p.choices ?? []).map(c => c.id));
    a.act(...content.places.flatMap(p => p.pieces.map(x => ({ type: 'write', piece: x.id, text: 'x' }))));
    for (let i = 0; i < 600; i++) {
      a.act({ type: 'choose', id: choiceIds[i % choiceIds.length] }, { type: 'walk', floor: i % 5, mark: i % 2 ? 'works' : 'change' },
        { type: 'visit', place: content.places[i % content.places.length].id }, { type: 'companion', who: ['scout', 'tinker'][i % 2] });
      if (i % 3 === 0) a.flush();              // about 200 saves
      if (i % 30 === 0) a = device(way, lms, a.disk); // about 20 reopenings
    }
    assert.ok(a.flush(), 'the last save was refused for want of room');
    way.used = way.size(lms.open());
    const other = device(way, lms);
    assert.deepEqual(other.state.progress.choices, a.state.progress.choices);
    assert.equal(other.state.progress.place, a.state.progress.place);
  },
};

// ---- worst case for A ----------------------------------------------------------------------------
function worstA(revCount) {
  const p = blankProgress();
  p.companion = 'scholar'; p.place = 'tes'; p.hours = [2, 2, 2, 2, 2];
  for (const pl of content.places) {
    p.visited[pl.id] = true;
    if (pl.choices?.length) p.choices[pl.id] = pl.choices.at(-1).id;
    for (const x of pl.pieces) p.written[x.id] = true;
    for (const j of pl.joins ?? []) p.joins[j.id] = false;
    for (const x of pl.sort ?? []) p.sort[x.id] = false;
  }
  for (let i = 0; i < 5; i++) { p.walk[i] = 'change'; p.floorsWritten[i] = true; }
  for (const k of FACTS) if (!k.startsWith('visited.')) p.rev[k] = revCount;
  return JSON.stringify({ v: 1, t: 1, p }).length;
}
const longestId = Math.max(...FACTS.map(k => `${k}~99999~${k === 'hours' ? '10.10.10.10.10' : 'change'}~R`.length));

// ---- run -----------------------------------------------------------------------------------------
let failed = 0;
for (const way of [A, B, C]) {
  console.log(`\n${way.name}`);
  for (const [name, t] of Object.entries(tests)) {
    try { t(way); console.log(`  PASS ${name}`); } catch (e) { failed++; console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); }
  }
  if (way.used !== undefined) console.log(`  room used after the trimester run: ${way.used}${way === A ? ' characters of 4,096' : ` entries (cap ${OBJECTIVE_CAP})`}`);
}
console.log(`\nA worst case (every fact set, longest values): rev 99 → ${worstA(99)}, rev 999 → ${worstA(999)}, rev 99999 → ${worstA(99999)} characters of 4,096`);
console.log(`C: ${FACTS.length} entries, fixed for ever; longest id at rev 99999 is ${longestId} of 255 characters`);
console.log(`\nExpected: A fails the old-tab test, B fails the old-tab and room tests, C passes all five. Failures seen: ${failed}`);
process.exitCode = failed === 3 ? 0 : 1;
