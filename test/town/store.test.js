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

/** One Moodle activity record for one student. api() opens a new session (a device or tab). */
function mockMoodle() {
  const data = {};
  const sent = [];
  let refuse = 0;
  return {
    data, sent,
    refuseNext(n) { refuse = n; },
    api() {
      let pending = {};
      const count = () => new Set(Object.keys({ ...data, ...pending }).map(k => k.match(/^cmi\.objectives\.(\d+)\./)?.[1]).filter(Boolean)).size;
      return {
        LMSInitialize: () => 'true',
        LMSFinish: () => 'true',
        LMSGetValue: k => (k === 'cmi.objectives._count' ? String(count()) : (pending[k] ?? data[k] ?? '')),
        LMSSetValue: (k, v) => { sent.push([k, String(v)]); pending[k] = String(v); return 'true'; },
        LMSCommit: () => {
          if (refuse > 0) { refuse--; return 'false'; }
          Object.assign(data, pending); pending = {}; return 'true';
        },
        LMSGetLastError: () => (refuse > 0 ? '101' : '0'),
        LMSGetErrorString: () => '',
        LMSGetDiagnostic: () => '',
      };
    },
  };
}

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

test(`${S}: no typed text goes to Moodle, and no score or completion is sent`, async () => {
  const moodle = mockMoodle();
  const { st } = await open(moodle.api(), new Storage());
  const s = play(fresh(), ...writeAll(['ARC-P1', 'FLD-P1', 'WRK-P2'], id => `${MARKER} ${id}`),
    ...[0, 1, 2, 3, 4].map(floor => ({ type: 'floor', floor, text: MARKER })),
    { type: 'source', place: 'arc', text: MARKER }, { type: 'post', field: 'course', text: MARKER }, { type: 'post', field: 'groups', text: MARKER });
  await st.save(s);
  await wait();
  assert.ok(moodle.sent.length > 0, 'nothing reached Moodle, so this test proves nothing');
  for (const [k, v] of moodle.sent) {
    assert.ok(!v.includes(MARKER) && !k.includes(MARKER), `typed text sent to Moodle in ${k}`);
    assert.ok(!/^cmi\.core\.(score|lesson_status)/.test(k), `sent ${k}: the town sends no score or completion`);
  }
  assert.equal(st.status(), 'saved');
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
  assert.equal(other.loaded.state.progress.choices.lan, 'LAN-B', 'the refused save never arrived');
});

test(`${S}: a trimester of changes does not run out of room`, async () => {
  const moodle = mockMoodle();
  const { st } = await open(moodle.api(), new Storage());
  let s = play(fresh(), ...writeAll(['ARC-P1', 'QUE-P1']), ...floorsAll());
  const choiceIds = content.places.flatMap(p => (p.choices ?? []).map(c => c.id));
  for (let i = 0; i < 600; i++) {
    s = play(s, { type: 'choose', id: choiceIds[i % choiceIds.length] }, { type: 'walk', floor: i % 5, mark: i % 2 ? 'works' : 'change' },
      { type: 'visit', place: content.places[i % content.places.length].id });
    await st.save(s);
    if (i % 20 === 0) await wait(30_000);
  }
  await wait();
  assert.ok((moodle.data['cmi.suspend_data'] ?? '').length <= 4096, 'suspend_data is over 4,096 characters');
  for (const [k, v] of Object.entries(moodle.data)) if (/^cmi\.objectives\.\d+\.id$/.test(k)) assert.ok(v.length <= 255, `${k} is over 255 characters`);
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
