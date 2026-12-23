// Rules: moodle-blocks/town/engine.js (town-mechanics), against contracts sections 3 and 4.
// Built from the contracts and the worked views, not from the engine's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, readText, fill, index, MARKER } from './helpers.js';
import { engine, content, play, fresh, hoursTo, writeAll, floorsAll, view, stateOf, finishedActions } from './play.js';

const E = 'engine.js (town-mechanics)';
const { placeIds, pieceIds, placeOfPiece, byId } = index(content);
const ui = content.interface;

// ---- Worked views ----

test(`${E}: view of emptyState() equals views/empty.json`, () => {
  assert.deepEqual(view(fresh()), readJson('docs/handoffs/town/views/empty.json'));
});

const week4Actions = () => [
  { type: 'choose', id: 'ARC-B' }, { type: 'choose', id: 'FLD-B' }, { type: 'choose', id: 'QUE-B' },
  ...writeAll(['ARC-P1', 'FLD-P1', 'QUE-P1']), ...floorsAll(), ...hoursTo([1, 1, 2, 2, 0]),
  { type: 'visit', place: 'wrk' },
];
test(`${E}: the Week 4 sample, built by actions, equals views/week-4.json`, () => {
  assert.deepEqual(view(play(fresh(), ...week4Actions())), readJson('docs/handoffs/town/views/week-4.json'));
});

test(`${E}: the Finished sample, built by actions, equals views/finished.json`, () => {
  assert.deepEqual(view(play(fresh(), ...finishedActions())), readJson('docs/handoffs/town/views/finished.json'));
});

// ---- Purity ----

test(`${E}: never changes what it is given (frozen inputs) and uses no page, storage, clock or randomness`, () => {
  const s = play(fresh(), ...finishedActions()); // play() freezes every state and action
  for (const fn of ['view', 'drafts', 'postText']) engine[fn](content, s);
  engine.mergeProgress(content, s.progress, s);
  const src = readText('moodle-blocks/town/engine.js').replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, '$1');
  for (const word of ['document', 'window', 'localStorage', 'sessionStorage', 'Date', 'Math.random', 'fetch', 'setTimeout', 'crypto', 'navigator']) {
    assert.ok(!new RegExp(`\\b${word.replace('.', '\\.')}\\b`).test(src), `engine.js uses ${word}`);
  }
});

// ---- emptyState and the saved shape ----

test(`${E}: emptyState() is version 1, at the Archive with the scout, nothing written`, () => {
  const s = fresh();
  assert.equal(s.v, 1);
  assert.equal(s.progress.companion, 'scout');
  assert.equal(s.progress.place, 'arc');
  assert.ok(s.writing && typeof s.writing === 'object');
  assert.notEqual(engine.emptyState(), engine.emptyState(), 'each call gives a new object');
});

// ---- Unknown actions ----

test(`${E}: an unknown type, place, piece, floor or ID returns the same state object`, () => {
  const s = play(fresh(), ...week4Actions());
  const bad = [
    { type: 'explode' }, { type: 'visit', place: 'zzz' }, { type: 'companion', who: 'wizard' },
    { type: 'choose', id: 'ZZZ-A' }, { type: 'choose', id: 'ASS-J1' },
    { type: 'hours', floor: 5, by: 1 }, { type: 'hours', floor: -1, by: 1 }, { type: 'hours', floor: 0, by: 2 },
    { type: 'walk', floor: 7, mark: 'works' }, { type: 'walk', floor: 0, mark: 'maybe' },
    { type: 'join', id: 'ARC-A', cracked: true }, { type: 'join', id: 'ASS-J9', cracked: true },
    { type: 'sort', id: 'ASS-J1', opens: true }, { type: 'sort', id: 'GAT-S9', opens: true },
    { type: 'write', piece: 'XXX-P1', text: 'hello' }, { type: 'write', piece: 'ARC-1', text: 'hello' },
    { type: 'floor', floor: 5, text: 'hello' }, { type: 'floor', floor: -1, text: 'hello' },
    { type: 'source', place: 'zzz', text: 'hello' }, { type: 'post', field: 'title', text: 'hello' },
  ];
  for (const a of bad) assert.equal(engine.reduce(content, s, a), s, `${JSON.stringify(a)} changed the state`);
});

// ---- Facts and rev ----

test(`${E}: every change adds 1 to its fact's rev, including clearing; visited stays true`, () => {
  let s = play(fresh(), { type: 'visit', place: 'fld' }, { type: 'visit', place: 'arc' });
  assert.equal(s.progress.rev.place, 2);
  assert.equal(s.progress.visited.fld, true);
  s = play(s, { type: 'companion', who: 'tinker' }, { type: 'companion', who: 'scholar' });
  assert.equal(s.progress.companion, 'scholar');
  assert.equal(s.progress.rev.companion, 2);
  s = play(s, { type: 'choose', id: 'ARC-A' }, { type: 'choose', id: 'ARC-C' });
  assert.equal(s.progress.choices.arc, 'ARC-C');
  assert.equal(s.progress.rev['choices.arc'], 2);
  s = play(s, { type: 'hours', floor: 0, by: 1 }, { type: 'hours', floor: 3, by: 1 }, { type: 'hours', floor: 0, by: -1 });
  assert.deepEqual(s.progress.hours, [0, 0, 0, 1, 0]);
  assert.equal(s.progress.rev.hours, 3);
  assert.equal(s.progress.visited.fld, true);
});

test(`${E}: the same walk mark, join or sort answer again clears it, removed from its object`, () => {
  let s = play(fresh(), { type: 'walk', floor: 3, mark: 'change' }, { type: 'walk', floor: 3, mark: 'works' });
  assert.equal(s.progress.walk[3], 'works');
  s = play(s, { type: 'walk', floor: 3, mark: 'works' });
  assert.ok(!(3 in s.progress.walk) && !('3' in s.progress.walk), 'cleared walk mark is removed, not null');
  assert.equal(s.progress.rev['walk.3'], 3);
  s = play(s, { type: 'join', id: 'ASS-J1', cracked: true }, { type: 'join', id: 'ASS-J1', cracked: true });
  assert.ok(!('ASS-J1' in s.progress.joins));
  assert.equal(s.progress.rev['joins.ASS-J1'], 2);
  s = play(s, { type: 'sort', id: 'GAT-S3', opens: false }, { type: 'sort', id: 'GAT-S3', opens: true });
  assert.equal(s.progress.sort['GAT-S3'], true);
  s = play(s, { type: 'sort', id: 'GAT-S3', opens: true });
  assert.ok(!('GAT-S3' in s.progress.sort));
  assert.equal(s.progress.rev['sort.GAT-S3'], 3);
});

test(`${E}: hours stay whole, 0 or more, and total 10 or less; out of range returns the same state`, () => {
  const s0 = fresh();
  assert.equal(engine.reduce(content, s0, { type: 'hours', floor: 2, by: -1 }), s0);
  const full = play(s0, ...hoursTo([2, 2, 2, 2, 2]));
  assert.equal(view(full).hours.total, 10);
  for (let f = 0; f < 5; f++) assert.equal(engine.reduce(content, full, { type: 'hours', floor: f, by: 1 }), full);
  assert.deepEqual(play(full, { type: 'hours', floor: 4, by: -1 }).progress.hours, [2, 2, 2, 2, 1]);
});

// ---- Writing and place state ----

test(`${E}: a place is empty, started with one piece, finished with all; the Workshop needs both`, () => {
  let s = fresh();
  assert.equal(stateOf(s, 'wrk'), 'empty');
  s = play(s, { type: 'write', piece: 'WRK-P1', text: 'Resources I chose' });
  assert.equal(stateOf(s, 'wrk'), 'started');
  assert.equal(s.progress.written['WRK-P1'], true);
  assert.equal(s.writing.pieces['WRK-P1'], 'Resources I chose');
  s = play(s, { type: 'write', piece: 'WRK-P2', text: 'Hours I shared' });
  assert.equal(stateOf(s, 'wrk'), 'finished');
  s = play(s, { type: 'write', piece: 'WRK-P2', text: '' });
  assert.equal(stateOf(s, 'wrk'), 'started', 'clearing a piece returns the place to its earlier state');
  assert.ok(!s.progress.written['WRK-P2']);
  assert.equal(s.progress.rev['written.WRK-P2'], 2);
});

test(`${E}: spaces alone do not count as writing`, () => {
  const s = play(fresh(), { type: 'write', piece: 'ARC-P1', text: '   \n\t ' });
  assert.ok(!s.progress.written['ARC-P1']);
  assert.equal(stateOf(s, 'arc'), 'empty');
  const f = play(fresh(), { type: 'floor', floor: 0, text: '   ' });
  assert.ok(!f.progress.floorsWritten?.[0]);
});

test(`${E}: editing a written piece keeps its text and does not count as a change to written`, () => {
  const s = play(fresh(), { type: 'write', piece: 'ARC-P1', text: 'a' }, { type: 'write', piece: 'ARC-P1', text: 'ab' });
  assert.equal(s.writing.pieces['ARC-P1'], 'ab');
  assert.equal(s.progress.rev['written.ARC-P1'], 1);
});

test(`${E}: choices, joins, sorting, hours, walk, floors and sources never change a place's state`, () => {
  const s = play(fresh(),
    { type: 'choose', id: 'ARC-A' }, { type: 'choose', id: 'SIG-B' }, { type: 'choose', id: 'LAN-C' },
    { type: 'join', id: 'ASS-J2', cracked: true }, { type: 'sort', id: 'GAT-S1', opens: true },
    ...hoursTo([1, 1, 1, 1, 1]), { type: 'walk', floor: 0, mark: 'works' }, ...floorsAll(),
    ...placeIds.map(place => ({ type: 'source', place, text: 'Author, 2020' })),
    { type: 'post', field: 'course', text: 'Biology' });
  for (const id of placeIds) assert.equal(stateOf(s, id), 'empty', id);
  assert.equal(s.writing.sources.ass, 'Author, 2020');
  assert.equal(s.writing.post.course, 'Biology');
});

test(`${E}: floors save their text and set floorsWritten; view shows each floor once it has a line`, () => {
  let s = play(fresh(), { type: 'floor', floor: 2, text: 'Week three line' });
  assert.equal(s.writing.floors[2], 'Week three line');
  assert.deepEqual(s.progress.floorsWritten.map(Boolean), [false, false, true, false, false]);
  assert.deepEqual(view(s).floors.map(f => f.written), [false, false, true, false, false]);
  s = play(s, { type: 'floor', floor: 2, text: '' });
  assert.equal(view(s).floors[2].written, false);
  assert.equal(s.progress.rev['floorsWritten.2'], 2);
});

test(`${E}: no locks: every place can be visited and written from the first moment`, () => {
  for (const id of placeIds) {
    const s = play(fresh(), { type: 'visit', place: id }, ...writeAll(byId[id].pieces.map(x => x.id)));
    assert.equal(s.progress.place, id);
    assert.equal(stateOf(s, id), 'finished', id);
    assert.equal(view(s).places.find(p => p.current).id, id);
  }
});

// ---- Messages ----

test(`${E}: hours messages in contract order, first match wins`, () => {
  const msg = list => view(play(fresh(), ...hoursTo(list))).hours.message;
  assert.equal(msg([0, 0, 0, 0, 0]).id, 'WRK-H1');
  assert.equal(msg([0, 0, 0, 0, 5]).id, 'WRK-H2', 'last floor 5 or more comes before hours left');
  assert.equal(msg([1, 1, 1, 1, 6]).id, 'WRK-H2');
  assert.deepEqual(msg([1, 1, 1, 1, 1]), { id: 'WRK-H3', n: 5 });
  assert.deepEqual(msg([3, 3, 1, 1, 1]), { id: 'WRK-H3', n: 1 });
  assert.equal(msg([1, 1, 2, 3, 3]).id, 'WRK-H4');
  assert.equal(msg([2, 2, 2, 2, 2]).id, 'WRK-H4', 'floors 4 and 5 equal to floors 1 and 2 counts');
  assert.equal(msg([3, 3, 2, 1, 1]).id, 'WRK-H5');
  assert.equal(view(play(fresh(), ...hoursTo([1, 2, 3, 0, 0]))).hours.total, 6);
});

test(`${E}: walk message: none marked change → HAL-M1, otherwise HAL-M2 with the count`, () => {
  assert.equal(view(fresh()).walk.message.id, 'HAL-M1');
  assert.equal(view(play(fresh(), { type: 'walk', floor: 0, mark: 'works' })).walk.message.id, 'HAL-M1');
  const two = view(play(fresh(), { type: 'walk', floor: 1, mark: 'change' }, { type: 'walk', floor: 4, mark: 'change' }));
  assert.deepEqual(two.walk, { changes: 2, message: { id: 'HAL-M2', n: 2 } });
});

// ---- Roads, learners, repairs, crossed: the contract's rules over many towns ----

const ROADS = [['arc', 'fld', 0], ['arc', 'que', 0], ['fld', 'wrk', 0], ['que', 'wrk', 0], ['que', 'hal', 0], ['wrk', 'hal', 1],
  ['hal', 'ass', 2], ['sig', 'ass', 3], ['ass', 'gat', 1], ['ass', 'lan', 2], ['gat', 'tes', 1], ['lan', 'tes', 2]];
const REPAIRS = { feedback: 'sig', structure: 'ass', door: 'gat', light: 'lan', open: 'tes' };

test(`${E}: roads, learners, repairs and crossed follow the contract for every mix of started places`, () => {
  for (let mask = 0; mask < 1 << placeIds.length; mask++) {
    const started = placeIds.filter((_, i) => mask & (1 << i));
    const s = play(fresh(), ...started.map(id => ({ type: 'write', piece: byId[id].pieces[0].id, text: 'x' })));
    const v = view(s);
    const isStarted = id => started.includes(id);
    assert.deepEqual(v.roads, ROADS.map(([from, to, thread]) => ({ from, to, thread,
      open: isStarted(from) && (isStarted(to) || to === 'hal' || to === 'tes') })), `roads with ${started}`);
    const where = started.length ? started : ['arc'];
    assert.deepEqual(v.learners, Array.from({ length: 24 }, (_, i) => where[i % where.length]), `learners with ${started}`);
    assert.deepEqual(v.repairs, Object.fromEntries(Object.entries(REPAIRS).map(([k, id]) => [k, isStarted(id)])));
    assert.equal(v.crossed, placeIds.slice(placeIds.indexOf('hal')).some(isStarted), `crossed with ${started}`);
  }
});

// ---- Pieces and where they are ----

test(`${E}: pieces[].where is here, elsewhere or none`, () => {
  const other = play(fresh(), { type: 'write', piece: 'FLD-P1', text: 'On my laptop' });
  const here = play(fresh(), { type: 'write', piece: 'ARC-P1', text: 'On this phone' });
  const merged = engine.mergeProgress(content, other.progress, here);
  const w = view(merged).pieces;
  assert.equal(w['ARC-P1'].where, 'here');
  assert.equal(w['FLD-P1'].where, 'elsewhere');
  assert.equal(w['QUE-P1'].where, 'none');
  assert.equal(stateOf(merged, 'fld'), 'finished', 'a piece written on another device still counts');
  assert.deepEqual(Object.keys(w).sort(), [...pieceIds].sort());
});

// ---- mergeProgress ----

test(`${E}: mergeProgress: the higher rev wins with its count; equal goes to this browser`, () => {
  const moodle = play(fresh(), { type: 'choose', id: 'ARC-A' }, { type: 'choose', id: 'ARC-B' }, { type: 'choose', id: 'FLD-A' });
  const local = play(fresh(), { type: 'choose', id: 'ARC-C' }, { type: 'choose', id: 'FLD-C' });
  const m = engine.mergeProgress(content, moodle.progress, local);
  assert.equal(m.progress.choices.arc, 'ARC-B');
  assert.equal(m.progress.rev['choices.arc'], 2);
  assert.equal(m.progress.choices.fld, 'FLD-C', 'equal rev: the browser wins');
});

test(`${E}: mergeProgress: a clear with a higher rev wins; visited joins both sides; writing stays local`, () => {
  const moodle = play(fresh(), { type: 'walk', floor: 1, mark: 'works' }, { type: 'walk', floor: 1, mark: 'works' }, { type: 'visit', place: 'gat' });
  const local = play(fresh(), { type: 'walk', floor: 1, mark: 'change' }, { type: 'visit', place: 'que' }, { type: 'source', place: 'arc', text: 'Kind, 2019' });
  const m = engine.mergeProgress(content, moodle.progress, local);
  assert.ok(!('1' in m.progress.walk));
  assert.equal(m.progress.visited.gat, true);
  assert.equal(m.progress.visited.que, true);
  assert.deepEqual(m.writing, local.writing);
});

test(`${E}: mergeProgress: writing in this browser is never hidden by a clear on another device`, () => {
  const both = play(fresh(), { type: 'write', piece: 'QUE-P1', text: 'Draft' }, { type: 'floor', floor: 4, text: 'Last week' });
  const cleared = play(both, { type: 'write', piece: 'QUE-P1', text: '' }, { type: 'write', piece: 'QUE-P1', text: 'x' }, { type: 'write', piece: 'QUE-P1', text: '' },
    { type: 'floor', floor: 4, text: '' });
  const m = engine.mergeProgress(content, cleared.progress, both);
  assert.equal(m.progress.written['QUE-P1'], true);
  assert.equal(m.progress.rev['written.QUE-P1'], cleared.progress.rev['written.QUE-P1'] + 1);
  assert.equal(m.progress.floorsWritten[4], true);
  assert.equal(m.progress.rev['floorsWritten.4'], cleared.progress.rev['floorsWritten.4'] + 1);
  assert.equal(m.writing.pieces['QUE-P1'], 'Draft');
});

test(`${E}: mergeProgress with nothing from Moodle keeps the local town`, () => {
  const local = play(fresh(), ...week4Actions());
  const m = engine.mergeProgress(content, null, local);
  assert.deepEqual(m.progress, local.progress);
  assert.deepEqual(m.writing, local.writing);
});

// ---- upgrade ----

test(`${E}: upgrade keeps a version 1 save whole, and a damaged one opens empty and says so`, () => {
  const s = play(fresh(), ...finishedActions(), { type: 'post', field: 'groups', text: 'pairs' });
  const back = engine.upgrade(JSON.parse(JSON.stringify(s)));
  assert.equal(back.recovered, false);
  assert.deepEqual(view(back.state), view(s));
  assert.deepEqual(back.state.writing, s.writing);
  for (const raw of [{ v: 99, progress: {} }, { v: 1, progress: 'bad' }, 'garbage{', 42, [], { hello: 'world' }]) {
    const r = engine.upgrade(raw);
    assert.equal(r.recovered, true, `${JSON.stringify(raw)} should be reported as recovered`);
    assert.deepEqual(r.state, engine.emptyState());
  }
  for (const raw of [null, undefined]) assert.deepEqual(engine.upgrade(raw).state, engine.emptyState());
});

// ---- Drafts and the forum post ----

test(`${E}: drafts follow the content file, with the place to go for anything not written`, () => {
  const d = engine.drafts(content, fresh());
  assert.deepEqual(d.map(t => [t.task, t.building, t.line]), content.drafts.map(t => [t.task, t.building, t.line]));
  d.forEach((t, i) => t.parts.forEach((p, j) => {
    const want = content.drafts[i].parts[j];
    assert.deepEqual([p.part, p.name, p.marks], [want.part, want.name, want.marks]);
    assert.deepEqual(p.items.map(x => x.key), want.items);
    for (const x of p.items) {
      const go = { floors: 'que', hours: 'wrk', sources: 'ass' }[x.key] ?? placeOfPiece[x.key];
      assert.equal(x.place, go, `${x.key} should send the student to ${go}`);
      assert.equal(x.text, '', `${x.key} has nothing yet`);
    }
  }));
});

test(`${E}: drafts carry the student's own text, floors, hours and readings`, () => {
  const s = play(fresh(), ...finishedActions(), { type: 'source', place: 'gat', text: 'Bloggs, 2021' });
  const items = engine.drafts(content, s).flatMap(t => t.parts.flatMap(p => p.items));
  for (const x of items.filter(x => pieceIds.includes(x.key))) assert.equal(x.text, s.writing.pieces[x.key]);
  const floors = items.find(x => x.key === 'floors').text;
  for (let n = 1; n <= 5; n++) assert.ok(floors.includes(fill(ui['UI-DRA-7'], { n, floor: `Floor line ${n}` })), floors);
  const hours = items.find(x => x.key === 'hours').text;
  assert.ok(hours.startsWith(fill(ui['UI-DRA-8'], { list: '' })), hours);
  assert.ok(hours.includes([1, 1, 2, 3, 3].map((h, i) => fill(ui['UI-DRA-9'], { n: i + 1, h })).join('; ')), hours);
  assert.ok(items.find(x => x.key === 'sources').text.includes('Bloggs, 2021'));
});

test(`${E}: postText joins course, ARC-P1, FLD-P1 and groups with single spaces, leaving out blanks`, () => {
  assert.equal(engine.postText(content, fresh()), '');
  const s = play(fresh(), { type: 'post', field: 'course', text: 'Year 11 Biology, Module 1' },
    { type: 'write', piece: 'ARC-P1', text: 'Learners build a cell model.' }, { type: 'post', field: 'groups', text: 'pairs' });
  assert.equal(engine.postText(content, s), [fill(ui['UI-POST-5'], { course: 'Year 11 Biology, Module 1' }), 'Learners build a cell model.',
    fill(ui['UI-POST-6'], { groups: 'pairs' })].join(' '));
  const only = play(fresh(), { type: 'write', piece: 'FLD-P1', text: 'Field note.' });
  assert.equal(engine.postText(content, only), 'Field note.');
});

// ---- Typed text never reaches progress ----

test(`${E}: typed text never appears in progress, the part that goes to Moodle`, () => {
  const s = play(fresh(), ...writeAll(pieceIds, id => `${MARKER} ${id}`),
    ...[0, 1, 2, 3, 4].map(floor => ({ type: 'floor', floor, text: MARKER })),
    ...placeIds.map(place => ({ type: 'source', place, text: MARKER })),
    { type: 'post', field: 'course', text: MARKER }, { type: 'post', field: 'groups', text: MARKER });
  assert.ok(!JSON.stringify(s.progress).includes(MARKER), 'student writing leaked into progress');
  assert.ok(!JSON.stringify(engine.mergeProgress(content, s.progress, s).progress).includes(MARKER));
  assert.ok(JSON.stringify(s.writing).includes(MARKER), 'writing should still be kept in the browser part');
});
