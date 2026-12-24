// Saving: moodle-blocks/town/store.js (town-moodle, stage 3), against contracts sections 3, 7 and 11.
// A mock SCORM 1.2 Moodle is shared between "devices"; each device has its own browser storage.
// Expected to fail until store.js exists.
import { test, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { load, MARKER } from './helpers.js';

const S = 'store.js (town-moodle)';
const { createStore } = await load('moodle-blocks/town/store.js', 'town-moodle', 'stage 3');
const { engine, content, play, fresh, view, writeAll, floorsAll, stateOf } = await import('./play.js');
const STATUSES = ['saved', 'saving', 'offline', 'paused', 'browser-only'];

/** Browser storage for one device. */
class Storage {
  constructor() { this.map = new Map(); }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
  clear() { this.map.clear(); }
}
/** Switches the global browser storage to one device's. */
const onDevice = storage => {
  globalThis.window ??= globalThis;
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
};

/**
 * One Moodle activity record for one student, as strict as the live SCORM 1.2 player (the same rules as
 * generate/town-sync/trial.mjs). api() opens a new session: a device or a tab.
 * - A session reads only what Moodle held when it opened; it never sees another session's later commits.
 * - LMSCommit sends only values that differ from what this session last tried to send, and remembers them
 *   even when the request fails, so a retry with the same value is never sent.
 * - cmi.suspend_data is at most 4,096 characters; an objective id is 1 to 255 printable characters with no
 *   spaces; cmi.objectives.n can be set only when n is at most _count (entries are added in order).
 * - In review or browse mode (cmi.core.lesson_mode) nothing is recorded: LMSSetValue and LMSCommit fail.
 * - As Moodle 4.5 (found at gate 3): LMSFinish records "completed" when this session never moved the status
 *   from "not attempted"; a session that opens on a completed or passed attempt is in review mode; one that
 *   opens on an incomplete attempt resumes (cmi.core.entry = resume) in normal mode with its objectives.
 * A refused LMSSetValue returns 'false' and is logged in `rejected`.
 */
function mockMoodle({ lessonMode = 'normal' } = {}) {
  const data = { 'cmi.core.lesson_mode': lessonMode, 'cmi.core.lesson_status': 'not attempted' }; // what Moodle holds
  const sent = [];      // [key, value, visit] sent by a commit, whether or not the request succeeded
  const set = [];       // every LMSSetValue call, as [key, value, visit]
  const rejected = [];  // LMSSetValue calls the player refused, with the reason
  let refuse = 0;
  let visits = 0;
  return {
    data, sent, set, rejected,
    refuseNext(n) { refuse = n; },
    api() {
      const visit = ++visits;
      const status = data['cmi.core.lesson_status'];
      const session = new Map(Object.entries({
        ...data,
        'cmi.core.lesson_mode': ['completed', 'passed'].includes(status) ? 'review' : data['cmi.core.lesson_mode'],
        'cmi.core.entry': status === 'not attempted' ? 'ab-initio' : 'resume',
      }));
      const tried = new Map(session);
      const count = () => new Set([...session.keys()].map(k => k.match(/^cmi\.objectives\.(\d+)\./)?.[1]).filter(Boolean)).size;
      let error = '0';
      const readOnly = () => ['review', 'browse'].includes(session.get('cmi.core.lesson_mode'));
      const no = (k, v, why) => { rejected.push([k, v, why]); error = '405'; return 'false'; };
      let finished = false;
      const commit = () => {
        if (finished) { error = '301'; return 'false'; } // SCORM 1.2: a finished session accepts nothing more
        if (readOnly()) { error = '101'; return 'false'; }
        const ok = refuse === 0;
        if (!ok) refuse--;
        for (const [k, v] of session) if (tried.get(k) !== v) { tried.set(k, v); sent.push([k, v, visit]); if (ok) data[k] = v; }
        error = ok ? '0' : '101';
        return String(ok);
      };
      return {
        visit,
        LMSInitialize: () => 'true',
        LMSFinish() {
          if (finished || readOnly()) return 'true';
          // Moodle 4.5's player, on exit: a status never set is recorded as completed.
          if (session.get('cmi.core.lesson_status') === 'not attempted') session.set('cmi.core.lesson_status', 'completed');
          const ok = commit();
          finished = true;
          return ok;
        },
        LMSGetValue: k => (k === 'cmi.objectives._count' ? String(count()) : session.get(k) ?? ''),
        LMSSetValue(k, v) {
          v = String(v);
          set.push([k, v, visit]);
          if (finished) { error = '301'; return 'false'; }
          if (readOnly()) return no(k, v, `lesson_mode is ${session.get('cmi.core.lesson_mode')}: nothing is recorded`);
          if (k === 'cmi.suspend_data' && v.length > 4096) return no(k, v, 'suspend_data over 4,096 characters');
          const m = k.match(/^cmi\.objectives\.(\d+)\.(id|status)$/);
          if (k.startsWith('cmi.objectives.') && !m) return no(k, v, 'not a writable objective field');
          if (m && Number(m[1]) > count()) return no(k, v, 'objective added out of order');
          if (m?.[2] === 'id' && !/^[\x21-\x7e]{1,255}$/.test(v)) return no(k, v, 'objective id is not 1 to 255 printable characters without spaces');
          session.set(k, v); error = '0'; return 'true';
        },
        LMSCommit: commit,
        LMSGetLastError: () => error,
        LMSGetErrorString: () => '',
        LMSGetDiagnostic: () => '',
      };
    },
  };
}
const objectiveCount = moodle => new Set(Object.keys(moodle.data).map(k => k.match(/^cmi\.objectives\.(\d+)\./)?.[1]).filter(Boolean)).size;
const noRejects = moodle => assert.deepEqual(moodle.rejected, [], 'the player refused values the town tried to set');

/** Lets "shortly after" and any retries happen, in mocked time. */
async function wait(ms = 120_000) {
  for (let t = 0; t < ms; t += 250) {
    mock.timers.tick(250);
    await new Promise(r => setImmediate(r));
  }
}
beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
});

const ids = { courseId: '32818', userId: '4242' };
const open = async (api, storage, who = ids) => { onDevice(storage); const st = createStore({ ...who, api }); return { st, loaded: await st.load() }; };

test(`${S}: outside Moodle, saves in this browser only and opens it again`, async () => {
  const disk = new Storage();
  const first = await open(null, disk);
  assert.equal(first.loaded.origin, 'new');
  assert.equal(first.loaded.recovered, false, 'nothing saved yet is not a damaged save');
  assert.deepEqual(first.loaded.state, engine.emptyState());
  const s = play(fresh(), ...writeAll(['ARC-P1']), { type: 'choose', id: 'ARC-B' });
  await first.st.save(s);
  await wait(5000);
  assert.equal(first.st.status(), 'browser-only');
  const again = await open(null, disk);
  assert.equal(again.loaded.origin, 'browser');
  assert.equal(again.loaded.recovered, false, 'a good save was reported as damaged');
  assert.deepEqual(again.loaded.state, s);
});

test(`${S}: people who share a computer do not see each other's town`, async () => {
  const disk = new Storage();
  const a = await open(null, disk);
  await a.st.save(play(fresh(), { type: 'write', piece: 'ARC-P1', text: `${MARKER} mine` }));
  await wait(5000);
  const keys = [...disk.map.keys()];
  assert.ok(keys.length > 0, 'nothing saved in the browser');
  for (const k of keys.filter(k => disk.getItem(k).includes(MARKER))) {
    assert.ok(k.includes(ids.courseId) && k.includes(ids.userId), `storage key ${k} lacks the course and user ID`);
  }
  const b = await open(null, disk, { courseId: ids.courseId, userId: '9999' });
  assert.equal(b.loaded.origin, 'new');
  assert.ok(!JSON.stringify(b.loaded.state).includes(MARKER), 'another user sees this writing');
});

/** The lesson_status values the store set in one visit. (The player commits a value only when it differs from what Moodle holds.) */
const statusSet = (moodle, visit) => moodle.set.filter(([k, , n]) => k === 'cmi.core.lesson_status' && n === visit).map(([, v]) => v);

test(`${S}: no typed text goes to Moodle, no score is sent, and the only status is incomplete, once in each visit`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage();
  for (const round of [1, 2]) {
    const api = moodle.api();
    const { st, loaded } = await open(api, disk);
    let s = play(loaded.state, ...writeAll(['ARC-P1', 'FLD-P1', 'WRK-P2'], id => `${MARKER} ${round} ${id}`),
      ...[0, 1, 2, 3, 4].map(floor => ({ type: 'floor', floor, text: MARKER })),
      { type: 'source', place: 'arc', text: MARKER }, { type: 'post', field: 'course', text: MARKER }, { type: 'post', field: 'groups', text: MARKER });
    await st.save(s);
    await wait();
    s = play(s, { type: 'choose', id: round === 1 ? 'ARC-A' : 'ARC-B' });
    await st.save(s);
    await wait();
    assert.equal(st.status(), 'saved');
    assert.deepEqual(statusSet(moodle, api.visit), ['incomplete'], `visit ${round}: lesson_status should be set once, as incomplete (section 7)`);
    api.LMSFinish('');
  }
  assert.ok(moodle.sent.length > 0, 'nothing reached Moodle, so this test proves nothing');
  for (const [k, v] of moodle.set) {
    assert.ok(!v.includes(MARKER) && !k.includes(MARKER), `typed text sent to Moodle in ${k}`);
    assert.ok(!/^cmi\.core\.score/.test(k), `sent ${k}: the town sends no score`);
    if (k === 'cmi.core.lesson_status') assert.equal(v, 'incomplete', `sent lesson_status ${v}: incomplete is the only status the town sends`);
  }
  assert.equal(moodle.data['cmi.core.lesson_status'], 'incomplete', 'Moodle should hold incomplete after the student leaves');
  noRejects(moodle);
});

test(`${S}: a visit where the student only looks still sends incomplete, so the attempt is not closed as completed`, async () => {
  const moodle = mockMoodle();
  const api = moodle.api();
  const { st } = await open(api, new Storage());
  await wait();
  assert.deepEqual(statusSet(moodle, api.visit), ['incomplete'], 'opening the town should send incomplete even with no change (section 7)');
  assert.equal(st.status(), 'saved');
  api.LMSFinish('');
  assert.equal(moodle.data['cmi.core.lesson_status'], 'incomplete', 'Moodle 4.5 recorded the attempt as completed on exit');
  noRejects(moodle);
});

test(`${S}: when the first commits are refused, the status is set once, the attempt is not closed as completed, and the next visit still saves`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage();
  moodle.refuseNext(3);
  const api = moodle.api();
  const { st } = await open(api, disk);
  const seen = [];
  st.onStatus(x => seen.push(x));
  await wait(10 * 60_000);
  assert.deepEqual(statusSet(moodle, api.visit), ['incomplete'], 'lesson_status should be set once in the visit, when it opens, and not again on retry (section 7)');
  assert.equal(st.status(), 'saved', 'the store gave up after refused commits');
  api.LMSFinish('');
  assert.notEqual(moodle.data['cmi.core.lesson_status'], 'completed', 'after a refused status save, leaving recorded the attempt as completed');
  // Moodle's player never resends a value it already tried, so the next visit must send incomplete again.
  const api2 = moodle.api();
  assert.equal(api2.LMSGetValue('cmi.core.lesson_mode'), 'normal', 'the next visit opened in review mode');
  const two = await open(api2, disk);
  await two.st.save(play(two.loaded.state, { type: 'choose', id: 'QUE-B' }));
  await wait();
  assert.equal(moodle.data['cmi.core.lesson_status'], 'incomplete');
  assert.equal(two.st.status(), 'saved');
  const other = await open(moodle.api(), new Storage());
  assert.equal(other.loaded.state.progress.choices.que, 'QUE-B', 'the next visit did not save to Moodle');
  noRejects(moodle);
});

test(`${S}: a second visit in the same attempt resumes, keeps the first visit's progress and saves to Moodle`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage();
  const api1 = moodle.api();
  const one = await open(api1, disk);
  await one.st.save(play(one.loaded.state, { type: 'choose', id: 'ARC-A' }, { type: 'write', piece: 'ARC-P1', text: 'Visit one' }));
  await wait();
  api1.LMSFinish(''); // the student closes the activity; Moodle's player finishes the session
  const api2 = moodle.api();
  assert.equal(api2.LMSGetValue('cmi.core.lesson_mode'), 'normal', 'visit two opened in review mode, where nothing saves (gate 3)');
  assert.equal(api2.LMSGetValue('cmi.core.entry'), 'resume');
  const two = await open(api2, disk);
  const seen = [];
  two.st.onStatus(x => seen.push(x));
  assert.equal(two.loaded.state.progress.choices.arc, 'ARC-A', "visit two lost visit one's choice");
  assert.equal(two.loaded.state.writing.pieces['ARC-P1'], 'Visit one', "visit two lost visit one's writing");
  await two.st.save(play(two.loaded.state, { type: 'choose', id: 'FLD-C' }));
  await wait();
  assert.notEqual(two.st.status(), 'browser-only', 'visit two shows browser-only');
  assert.ok(!seen.includes('browser-only'), `visit two showed browser-only: ${seen.join(' ')}`);
  assert.equal(two.st.status(), 'saved');
  api2.LMSFinish('');
  const other = await open(moodle.api(), new Storage());
  assert.equal(other.loaded.state.progress.choices.arc, 'ARC-A', "visit one's choice is not in Moodle");
  assert.equal(other.loaded.state.progress.choices.fld, 'FLD-C', "visit two's change did not reach Moodle");
  noRejects(moodle);
});

test(`${S}: a change on a second device appears on the first after reopening; writing shows as elsewhere`, async () => {
  const moodle = mockMoodle();
  const laptop = new Storage(); const phone = new Storage();
  const a = await open(moodle.api(), laptop);
  await a.st.save(play(a.loaded.state, { type: 'write', piece: 'ARC-P1', text: 'On the laptop' }, { type: 'choose', id: 'ARC-A' }));
  await wait();
  const b = await open(moodle.api(), phone);
  assert.equal(b.loaded.origin, 'moodle');
  assert.equal(b.loaded.state.progress.choices.arc, 'ARC-A');
  assert.equal(view(b.loaded.state).pieces['ARC-P1'].where, 'elsewhere');
  await b.st.save(play(b.loaded.state, { type: 'choose', id: 'ARC-C' }, { type: 'write', piece: 'FLD-P1', text: 'On the phone' }));
  await wait();
  const again = await open(moodle.api(), laptop);
  assert.equal(again.loaded.state.progress.choices.arc, 'ARC-C');
  assert.equal(again.loaded.state.writing.pieces['ARC-P1'], 'On the laptop', 'writing on the laptop was lost');
  assert.equal(stateOf(again.loaded.state, 'fld'), 'finished', 'a piece written on the phone does not count on the laptop');
});

test(`${S}: an old open tab does not erase newer progress`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage(); const other = new Storage();
  const old = await open(moodle.api(), disk);
  const b = await open(moodle.api(), other);
  await b.st.save(play(b.loaded.state, { type: 'choose', id: 'SIG-A' }, { type: 'choose', id: 'SIG-B' }, { type: 'write', piece: 'SIG-P1', text: 'x' }));
  await wait();
  // The old tab, still showing the empty town, saves an unrelated change.
  await old.st.save(play(old.loaded.state, { type: 'companion', who: 'tinker' }));
  await wait();
  const fresh3 = await open(moodle.api(), new Storage());
  assert.equal(fresh3.loaded.state.progress.choices.sig, 'SIG-B', 'the old tab erased a newer choice');
  assert.equal(fresh3.loaded.state.progress.written['SIG-P1'], true, 'the old tab erased a written piece');
  assert.equal(fresh3.loaded.state.progress.companion, 'tinker');
  noRejects(moodle);
});

test(`${S}: an old tab with earlier progress, changing one fact, does not erase what another device saved since`, async () => {
  const moodle = mockMoodle();
  const laptop = new Storage(); const phone = new Storage();
  // Week 2 on the laptop; the tab stays open.
  const tab = await open(moodle.api(), laptop);
  let mine = play(tab.loaded.state, { type: 'choose', id: 'ARC-A' }, { type: 'write', piece: 'ARC-P1', text: 'Laptop piece' },
    { type: 'walk', floor: 0, mark: 'works' }, { type: 'visit', place: 'fld' });
  await tab.st.save(mine);
  await wait();
  // Weeks later on the phone: changes some of the same facts and adds new ones.
  const ph = await open(moodle.api(), phone);
  await ph.st.save(play(ph.loaded.state, { type: 'choose', id: 'ARC-C' }, { type: 'walk', floor: 0, mark: 'works' },
    { type: 'join', id: 'ASS-J2', cracked: true }, { type: 'write', piece: 'ASS-P1', text: 'Phone piece' }, { type: 'visit', place: 'ass' }));
  await wait();
  // The old laptop tab, never reopened, changes one fact.
  mine = play(mine, { type: 'choose', id: 'FLD-B' });
  await tab.st.save(mine);
  await wait();
  for (const [where, storage] of [['a new device', new Storage()], ['the laptop, reopened', laptop]]) {
    const p = (await open(moodle.api(), storage)).loaded.state.progress;
    assert.equal(p.choices.fld, 'FLD-B', `${where}: the old tab's change was lost`);
    assert.equal(p.choices.arc, 'ARC-C', `${where}: the old tab put back an older choice`);
    assert.ok(!(0 in p.walk) && !('0' in p.walk), `${where}: the old tab put back a cleared walk mark`);
    assert.equal(p.joins['ASS-J2'], true, `${where}: the old tab erased a join answer`);
    assert.equal(p.written['ASS-P1'], true, `${where}: the old tab erased a written piece`);
    assert.equal(p.written['ARC-P1'], true, `${where}: the laptop piece is no longer counted`);
    assert.equal(p.visited.ass, true, `${where}: the old tab erased a visit`);
  }
  noRejects(moodle);
});

test(`${S}: a refused save is retried until it reaches Moodle, and the status says so`, async () => {
  const moodle = mockMoodle();
  const { st } = await open(moodle.api(), new Storage());
  const seen = [];
  st.onStatus(x => seen.push(x));
  moodle.refuseNext(3);
  await st.save(play(fresh(), { type: 'choose', id: 'LAN-B' }));
  await wait(10 * 60_000);
  for (const x of seen) assert.ok(STATUSES.includes(x), `unknown status ${x}`);
  assert.ok(seen.some(x => x !== 'saved'), 'a refused save was shown as saved');
  assert.equal(st.status(), 'saved');
  const other = await open(moodle.api(), new Storage());
  assert.equal(other.loaded.state.progress.choices.lan, 'LAN-B', 'the refused save never arrived: a retry must change the value, or the player never sends it again');
  noRejects(moodle);
});

test(`${S}: a trimester of changes does not run out of room`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage();
  let { st } = await open(moodle.api(), disk);
  let s = play(fresh(), ...writeAll(['ARC-P1', 'QUE-P1']), ...floorsAll());
  const choiceIds = content.places.flatMap(p => (p.choices ?? []).map(c => c.id));
  for (let i = 0; i < 600; i++) {
    if (i % 50 === 49) { // a new session most weeks, as students open the activity again
      await wait();
      const again = await open(moodle.api(), disk);
      ({ st } = again);
      assert.deepEqual(again.loaded.state.progress.choices, s.progress.choices, `session ${(i + 1) / 50}: choices did not survive reopening`);
      s = again.loaded.state;
    }
    s = play(s,{ type: 'choose', id: choiceIds[i % choiceIds.length] }, { type: 'walk', floor: i % 5, mark: i % 2 ? 'works' : 'change' },
      { type: 'visit', place: content.places[i % content.places.length].id });
    await st.save(s);
    if (i % 20 === 0) await wait(30_000);
  }
  await wait();
  assert.ok((moodle.data['cmi.suspend_data'] ?? '').length <= 4096, 'suspend_data is over 4,096 characters');
  for (const [k, v] of Object.entries(moodle.data)) if (/^cmi\.objectives\.\d+\.id$/.test(k)) assert.ok(v.length <= 255, `${k} is over 255 characters`);
  assert.ok(objectiveCount(moodle) <= 49, `the town wrote ${objectiveCount(moodle)} objectives; section 7 allows 49`);
  noRejects(moodle);
  const other = await open(moodle.api(), new Storage());
  assert.deepEqual(other.loaded.state.progress.choices, s.progress.choices, 'the latest choices did not arrive');
  assert.equal(other.loaded.state.progress.place, s.progress.place);
});

test(`${S}: a damaged save in this browser opens an empty town, says so, and keeps the old value under another key`, async () => {
  const disk = new Storage();
  const a = await open(null, disk);
  await a.st.save(play(fresh(), { type: 'write', piece: 'ARC-P1', text: 'Before' }));
  await wait(5000);
  const ours = [...disk.map.keys()].filter(k => k.includes(ids.userId));
  assert.ok(ours.length > 0, 'nothing saved under this user');
  for (const k of ours) disk.setItem(k, '{"v":1,"progress":DAMAGED');
  const b = await open(null, disk);
  assert.equal(b.loaded.recovered, true, 'recovered should be true so the screens show UI-REC-1');
  assert.deepEqual(b.loaded.state, engine.emptyState());
  // The student carries on; the new town must not overwrite the kept copy.
  const after = play(b.loaded.state, { type: 'write', piece: 'FLD-P1', text: 'After' });
  await b.st.save(after);
  await wait(5000);
  const kept = [...disk.map.entries()].filter(([, v]) => v.includes('DAMAGED')).map(([k]) => k);
  assert.ok(kept.length > 0, 'the damaged save was thrown away');
  const current = [...disk.map.entries()].filter(([, v]) => v.includes('After')).map(([k]) => k);
  assert.ok(current.length > 0, 'the new town was not saved');
  assert.ok(kept.every(k => !current.includes(k)), 'the old value is not under its own key');
  const c = await open(null, disk);
  assert.equal(c.loaded.recovered, false, 'the next open should read the new save, not report damage again');
  assert.equal(c.loaded.state.writing.pieces['FLD-P1'], 'After');
});

test(`${S}: a damaged browser save is reported even when Moodle has the progress`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage();
  const a = await open(moodle.api(), disk);
  await a.st.save(play(a.loaded.state, { type: 'choose', id: 'QUE-C' }));
  await wait();
  for (const k of [...disk.map.keys()].filter(k => k.includes(ids.userId))) disk.setItem(k, 'not json at all');
  const b = await open(moodle.api(), disk);
  assert.equal(b.loaded.recovered, true);
  assert.equal(b.loaded.state.progress.choices.que, 'QUE-C', 'progress from Moodle was not used');
});

test(`${S}: opening from Moodle with no browser save is not reported as damaged`, async () => {
  const moodle = mockMoodle();
  const a = await open(moodle.api(), new Storage());
  await a.st.save(play(a.loaded.state, { type: 'choose', id: 'ARC-A' }));
  await wait();
  const b = await open(moodle.api(), new Storage());
  assert.equal(b.loaded.origin, 'moodle');
  assert.equal(b.loaded.recovered, false);
});

for (const mode of ['review', 'browse']) {
  test(`${S}: when Moodle opens the activity in ${mode} mode, the town saves in the browser only and sends nothing`, async () => {
    const moodle = mockMoodle();
    // Progress saved earlier in a normal attempt.
    const first = await open(moodle.api(), new Storage());
    await first.st.save(play(first.loaded.state, { type: 'choose', id: 'ARC-B' }));
    await wait();
    moodle.data['cmi.core.lesson_mode'] = mode;
    const before = { ...moodle.data };
    const setBefore = moodle.set.length; const sentBefore = moodle.sent.length;
    const disk = new Storage();
    const { st, loaded } = await open(moodle.api(), disk);
    const seen = [];
    st.onStatus(x => seen.push(x));
    await st.save(play(loaded.state, { type: 'choose', id: 'ARC-C' }, { type: 'write', piece: 'ARC-P1', text: 'Reviewing' }));
    await wait(10 * 60_000);
    assert.equal(st.status(), 'browser-only', `${mode} mode should show browser-only`);
    assert.ok(!seen.includes('paused'), `${mode} mode reported paused: ${seen.join(' ')}`);
    assert.ok(!seen.includes('saving') && !seen.includes('saved'), `${mode} mode claimed to save to Moodle: ${seen.join(' ')}`);
    assert.deepEqual(moodle.set.slice(setBefore), [], `${mode} mode set values in Moodle`);
    assert.deepEqual(moodle.sent.slice(sentBefore), [], `${mode} mode sent values to Moodle`);
    assert.deepEqual(moodle.data, before, `${mode} mode changed what Moodle holds`);
    const again = await open(null, disk);
    assert.equal(again.loaded.state.writing.pieces['ARC-P1'], 'Reviewing', 'writing was not kept in the browser');
  });
}

test(`${S}: a visit that opens offline and ends before reconnecting leaves Moodle holding incomplete, and the next visit saves`, async () => {
  const moodle = mockMoodle();
  const disk = new Storage();
  const real = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const setOnline = onLine => Object.defineProperty(globalThis, 'navigator', { value: { onLine }, configurable: true, writable: true });
  try {
    setOnline(false);
    const api1 = moodle.api();
    const one = await open(api1, disk);
    await one.st.save(play(one.loaded.state, { type: 'choose', id: 'ARC-A' }));
    await wait();
    // The student closes the activity before the connection returns; the mock's LMSFinish commits the session.
    api1.LMSFinish('');
    assert.equal(moodle.data['cmi.core.lesson_status'], 'incomplete',
      'a visit that opened offline was recorded as completed on exit: the status must be set in the session when the visit opens (section 7)');
    setOnline(true);
    const api2 = moodle.api();
    assert.equal(api2.LMSGetValue('cmi.core.lesson_mode'), 'normal', 'the visit after an offline one opened in review mode, where nothing saves');
    const two = await open(api2, disk);
    assert.equal(two.loaded.state.progress.choices.arc, 'ARC-A', 'the choice made offline was lost');
    await two.st.save(play(two.loaded.state, { type: 'choose', id: 'FLD-C' }));
    await wait();
    assert.equal(two.st.status(), 'saved');
    api2.LMSFinish('');
    const other = await open(moodle.api(), new Storage());
    assert.equal(other.loaded.state.progress.choices.fld, 'FLD-C', 'the visit after an offline one did not save to Moodle');
    assert.equal(other.loaded.state.progress.choices.arc, 'ARC-A', 'the choice made offline never reached Moodle');
    noRejects(moodle);
  } finally {
    if (real) Object.defineProperty(globalThis, 'navigator', real); else delete globalThis.navigator;
  }
});
