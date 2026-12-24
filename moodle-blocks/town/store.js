// Saving the town: this browser at once, Moodle (SCORM 1.2) shortly after. Contracts sections 3, 7 and 11.
// Way C: one fixed cmi.objectives entry per fact, id `<fact>~<count>~<value>`. Only progress facts are
// sent, and every value must be an ID, a number or yes/no: student writing cannot fit and is never sent.
// No score and never completed or passed: lesson_status `incomplete` is set once per visit, as the visit opens
// (no network needed), so Moodle 4.5 does not record the attempt completed on exit (gate 3, contracts section 7).
// Trial and lessons: generate/town-sync/README.md.
import { upgrade, mergeProgress } from './engine.js';

// Slot n in cmi.objectives always holds FACTS[n]. Never reorder: add new facts only at the end.
// generate/town-sync/build.mjs checks this list against config/town/EDSE358.json.
const PLACES = ['arc', 'fld', 'que', 'wrk', 'hal', 'sig', 'ass', 'gat', 'lan', 'tes'];
const PIECES = ['ARC-P1', 'FLD-P1', 'QUE-P1', 'WRK-P1', 'WRK-P2', 'HAL-P1', 'HAL-P2', 'SIG-P1', 'ASS-P1', 'GAT-P1', 'LAN-P1', 'TES-P1'];
const FLOORS = [0, 1, 2, 3, 4];
export const FACTS = [
  'companion', 'place', 'hours',
  ...['arc', 'fld', 'que', 'sig', 'lan'].map(p => `choices.${p}`),
  ...FLOORS.map(i => `walk.${i}`),
  ...[1, 2, 3, 4].map(i => `joins.ASS-J${i}`),
  ...[1, 2, 3, 4, 5].map(i => `sort.GAT-S${i}`),
  ...PIECES.map(id => `written.${id}`),
  ...FLOORS.map(i => `floorsWritten.${i}`),
  ...PLACES.map(id => `visited.${id}`),
];
// mergeProgress only needs to know which pieces exist.
const PIECE_CONTENT = { places: [{ id: '', pieces: PIECES.map(id => ({ id })) }] };
const SAFE = /^[A-Za-z0-9.-]{0,40}$/;
const ENTRY = /^([A-Za-z]+(?:\.[A-Za-z0-9-]+)?)~(\d{1,9})~([A-Za-z0-9.-]{0,40}?)(?:~R)?$/;
const DEBOUNCE = 1000;

const split = key => { const i = key.indexOf('.'); return i < 0 ? [key] : [key.slice(0, i), key.slice(i + 1)]; };
const get = (p, key) => { const [g, k] = split(key); return k === undefined ? p[g] : p[g]?.[k]; };
const flag = g => g === 'written' || g === 'visited' || g === 'floorsWritten';

function encode(p, key) {
  const v = get(p, key);
  if (key === 'hours') return Array.isArray(v) ? v.join('.') : '';
  if (flag(split(key)[0])) return v === true ? '1' : '';
  if (typeof v === 'boolean') return v ? '1' : '0';
  return typeof v === 'string' ? v : '';
}
const count = (p, key) => (key.startsWith('visited.') ? (p.visited?.[key.slice(8)] === true ? 1 : 0) : p.rev?.[key] || 0);
// The entry for one fact, or null if its value is not a plain ID (never send anything else).
function entry(p, key) {
  const v = encode(p, key);
  return SAFE.test(v) ? `${key}~${count(p, key)}~${v}` : null;
}
function decode(raw, key, n, v) {
  const [g, k] = split(key);
  let x;
  if (key === 'hours') x = v.split('.').map(Number);
  else if (g === 'floorsWritten') x = v === '1';
  else if (flag(g)) x = v === '1' ? true : undefined;
  else if (g === 'joins' || g === 'sort') x = v === '' ? undefined : v === '1';
  else x = v === '' ? undefined : v;
  if (k === undefined) { if (x !== undefined) raw[g] = x; } else if (x !== undefined) raw[g][k] = x;
  if (g !== 'visited' && n > 0) raw.rev[key] = n;
}

export function createStore({ courseId, userId, api }) {
  const key = `town:${courseId}:${userId}:v1`;
  const listeners = new Set();
  let status = api ? 'paused' : 'browser-only';
  let live = false, latest = null, timer = null;
  let slots = 0;            // entries this session's Moodle holds (they can only be added in order)
  const known = {};         // fact → entry Moodle holds, as far as this session knows
  let attempt = 0, failures = 0, delay = 2000, visitSent = false, readOnly = false;

  const setStatus = s => { if (s !== status) { status = s; for (const fn of listeners) fn(s); } };
  const store = s => { try { localStorage.setItem(key, JSON.stringify(s)); } catch { /* storage full or blocked: Moodle still gets progress */ } };
  const todo = () => FACTS.map((f, i) => [f, i, entry(latest.progress, f)])
    .filter(([f, i, e]) => i >= slots || (e !== null && e !== known[f]));

  // Keeps an unreadable save under its own key, so the new town never overwrites it.
  function keep(raw) {
    try {
      let i = 1;
      while (localStorage.getItem(`${key}:kept:${i}`) !== null) i++;
      localStorage.setItem(`${key}:kept:${i}`, raw);
    } catch { /* nothing more can be done */ }
  }

  function openMoodle() {
    try {
      if (String(api.LMSInitialize('')) !== 'true') return null;
      // Preview and review attempts keep nothing: read progress, but save in this browser only.
      readOnly = ['browse', 'review'].includes(api.LMSGetValue('cmi.core.lesson_mode'));
      // Set locally, so it holds even if the student is offline until they close: the next commit or LMSFinish carries it.
      // Once only: the player never re-sends a value it has already tried, so setting it again would not help.
      if (!readOnly) { api.LMSSetValue('cmi.core.lesson_status', 'incomplete'); api.LMSSetValue('cmi.core.exit', 'suspend'); }
      const n = Number(api.LMSGetValue('cmi.objectives._count'));
      if (!Number.isInteger(n) || n < 0) return null;
      const raw = upgrade(null).state.progress;
      let any = false;
      for (let i = 0; i < n; i++) {
        const m = String(api.LMSGetValue(`cmi.objectives.${i}.id`)).match(ENTRY);
        if (!m || m[1] !== FACTS[i]) continue; // a stray entry is rewritten on the next save
        decode(raw, m[1], Number(m[2]), m[3]);
        known[m[1]] = `${m[1]}~${m[2]}~${m[3]}`;
        any = true;
      }
      slots = n; live = !readOnly;
      return any ? raw : null;
    } catch { return null; }
  }

  function retry() {
    clearTimeout(timer);
    timer = setTimeout(flush, delay);
    delay = Math.min(60_000, delay * 2);
  }

  function flush() {
    clearTimeout(timer); timer = null;
    if (!live || !latest) return;
    const list = todo();
    if (!list.length && visitSent) { setStatus('saved'); return; }
    if (globalThis.navigator?.onLine === false) { setStatus('offline'); retry(); return; }
    // Paused is announced once: a retry keeps it until a save succeeds. Back online after offline is a real new attempt.
    if (status !== 'paused') setStatus('saving');
    // The player remembers values even from a failed request, so a retry must change them to be sent.
    const mark = attempt % 2 ? '~R' : '';
    const sent = {};
    let ok = true;
    try {
      for (const [f, i, e] of list) {
        if (!ok) break;
        const id = e ?? `${f}~0~`;
        ok = String(api.LMSSetValue(`cmi.objectives.${i}.id`, id + mark)) === 'true';
        if (ok) { slots = Math.max(slots, i + 1); sent[f] = id; }
      }
      ok = ok && String(api.LMSCommit('')) === 'true';
    } catch { ok = false; }
    if (!ok) {
      attempt++; failures++;
      setStatus(globalThis.navigator?.onLine === false ? 'offline' : failures >= 3 ? 'paused' : 'saving');
      retry();
      return;
    }
    visitSent = true;
    Object.assign(known, sent);
    attempt = 0; failures = 0; delay = 2000;
    if (todo().length) flush(); else setStatus('saved');
  }

  return {
    async load() {
      let raw = null;
      try { raw = localStorage.getItem(key); } catch { /* blocked: start from Moodle or empty */ }
      const { state: local, recovered } = upgrade(raw);
      if (recovered) keep(raw);
      let state = local, origin = raw !== null && !recovered ? 'browser' : 'new';
      if (api) {
        const remote = openMoodle();
        if (remote) origin = 'moodle';
        state = mergeProgress(PIECE_CONTENT, remote, local);
        latest = state;
        store(state);
        if (readOnly) setStatus('browser-only');
        if (live) {
          setStatus('saved');
          // The visit's first save, now even if nothing changed: it carries lesson_status, lays out every
          // entry before any change, and catches up anything saved here while offline.
          flush();
          const on = globalThis.addEventListener?.bind(globalThis);
          on?.('online', flush);
          on?.('visibilitychange', () => { if (globalThis.document?.visibilityState === 'hidden') flush(); });
          on?.('pagehide', () => { flush(); live = false; try { api.LMSFinish(''); } catch { /* closing anyway */ } }, { once: true });
          // Back from the back/forward cache, the Moodle session has ended: only reopening saves again.
          on?.('pageshow', e => { if (e.persisted && !live) setStatus('paused'); });
        }
      }
      return { state, origin, recovered };
    },
    save(state) {
      latest = state;
      store(state);
      if (!api || !live) return;
      if (todo().length && status !== 'offline' && status !== 'paused') setStatus('saving');
      timer ??= setTimeout(flush, DEBOUNCE);
    },
    status: () => status,
    onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
