// The four student routes from contracts section 9, start to finish, through the rules
// (moodle-blocks/town/engine.js, town-mechanics). Between sessions the town is saved and reopened the way
// the contract describes: progress to Moodle, the whole state to the browser, merged on opening.
// The same routes through the screens are in test/town/browser/ (stage 3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { index, MARKER } from './helpers.js';
import { engine, content, play, fresh, view, stateOf } from './play.js';

const R = 'routes (engine.js, town-mechanics)';
const { places, placeIds, byId, placeOfPiece } = index(content);

/** Everything a student does at a place, read from the content: choices, floors, hours, walk, joins, sort, a reading and the pieces. */
function doPlace(id, words = piece => `${MARKER} ${piece} by me`) {
  const p = byId[id];
  return [
    { type: 'visit', place: id },
    ...(p.choices ? [{ type: 'choose', id: p.choices[0].id }] : []),
    ...(p.floorHints ? p.floorHints.map((_, floor) => ({ type: 'floor', floor, text: `${MARKER} floor ${floor + 1}` })) : []),
    ...(p.hourMessages ? [1, 1, 2, 3, 3].flatMap((h, floor) => Array(h).fill({ type: 'hours', floor, by: 1 })) : []),
    ...(p.walk ? [0, 1, 2, 3, 4].map(floor => ({ type: 'walk', floor, mark: floor === 2 ? 'change' : 'works' })) : []),
    ...(p.joins ?? []).map(j => ({ type: 'join', id: j.id, cracked: j.cracked })),
    ...(p.sort ?? []).map(s => ({ type: 'sort', id: s.id, opens: s.opens })),
    { type: 'source', place: id, text: `${MARKER} Author, 2020` },
    ...(p.post ? [{ type: 'post', field: 'course', text: 'Year 11 Physics' }, { type: 'post', field: 'groups', text: 'pairs' }] : []),
    ...p.pieces.map(x => ({ type: 'write', piece: x.id, text: words(x.id) })),
  ];
}

/** Closes the town and opens it again later: Moodle keeps progress, the browser keeps everything. */
function reopen(state, browser = state) {
  const toMoodle = JSON.stringify(state.progress);
  assert.ok(!toMoodle.includes(MARKER), 'typed text is in what goes to Moodle');
  const local = browser ? engine.upgrade(JSON.parse(JSON.stringify(browser))) : { state: engine.emptyState(), recovered: false };
  assert.equal(local.recovered, false, 'a good save was reported as damaged');
  return engine.mergeProgress(content, JSON.parse(toMoodle), local.state);
}

const draftsOf = (s, task) => engine.drafts(content, s).find(t => t.task === task).parts.flatMap(p => p.items);
const assertNothingLost = (before, after) => {
  for (const [piece, text] of Object.entries(before.writing.pieces ?? {})) assert.equal(after.writing.pieces[piece], text, `${piece} lost`);
  for (const id of placeIds) {
    const was = stateOf(before, id);
    if (was !== 'empty') assert.equal(stateOf(after, id), was, `${id} went back from ${was}`);
  }
};

test(`${R}: 1. Steady: one place each week, in order`, () => {
  let s = fresh();
  for (const [i, id] of placeIds.entries()) {
    const before = s;
    s = reopen(play(s, ...doPlace(id)));
    assertNothingLost(before, s);
    const v = view(s);
    assert.equal(v.places.find(p => p.current).id, id);
    assert.deepEqual(v.places.map(p => p.state), placeIds.map((_, j) => (j <= i ? 'finished' : 'empty')), `after week of ${id}`);
    for (const x of byId[id].pieces) assert.equal(v.pieces[x.id].where, 'here');
  }
  const v = view(s);
  assert.equal(v.hours.message.id, 'WRK-H4');
  assert.deepEqual(v.walk.message, { id: 'HAL-M2', n: 1 });
  assert.ok(v.roads.every(r => r.open), 'every road open at the end');
  assert.ok(Object.values(v.repairs).every(Boolean));
  for (const t of content.drafts) for (const x of draftsOf(s, t.task)) assert.notEqual(x.text, '', `${t.task} ${x.key} is empty at the end`);
  const post = engine.postText(content, s);
  assert.ok(post.includes(s.writing.pieces['ARC-P1']) && post.includes(s.writing.pieces['FLD-P1']));
});

test(`${R}: 2. Catching up: stops after two places, returns near AT1, finds nothing lost or locked`, () => {
  const early = reopen(play(fresh(), ...doPlace('arc'), ...doPlace('fld')));
  // Weeks later, the same browser.
  let s = reopen(early);
  assertNothingLost(early, s);
  assert.equal(s.progress.place, 'fld', 'opens where the student left off');
  for (const id of placeIds) assert.equal(play(s, { type: 'visit', place: id }).progress.place, id, `${id} is locked`);
  const at1 = draftsOf(s, 'AT1');
  for (const x of at1) {
    if (x.key === 'ARC-P1' || x.key === 'FLD-P1') assert.equal(x.text, s.writing.pieces[x.key]);
    else assert.equal(x.text, '', `${x.key} should be waiting`);
    assert.ok(placeIds.includes(x.place), `${x.key} says where to go`);
  }
  // Goes straight to the Model Hall for AT1, then fills in the rest in any order.
  s = reopen(play(s, ...doPlace('hal'), ...doPlace('wrk'), ...doPlace('que')));
  assertNothingLost(early, s);
  for (const x of draftsOf(s, 'AT1')) assert.notEqual(x.text, '', `AT1 ${x.key} still empty after catching up`);
  for (const id of ['arc', 'fld', 'que', 'wrk', 'hal']) assert.equal(stateOf(s, id), 'finished');
});

test(`${R}: 2b. Catching up on another computer: earlier work shows as written elsewhere, and is still there at home`, () => {
  const home = reopen(play(fresh(), ...doPlace('arc'), ...doPlace('fld')));
  let library = reopen(home, null);
  assert.equal(stateOf(library, 'arc'), 'finished', 'progress followed the student');
  assert.equal(view(library).pieces['ARC-P1'].where, 'elsewhere');
  library = reopen(play(library, ...doPlace('que')));
  const back = reopen(library, home);
  assertNothingLost(home, back);
  assert.equal(stateOf(back, 'que'), 'finished');
  assert.equal(view(back).pieces['QUE-P1'].where, 'elsewhere');
  assert.equal(view(back).pieces['ARC-P1'].where, 'here');
});

for (const task of content.drafts.map(t => t.task)) {
  test(`${R}: 3. Selective: opens only the places that feed ${task}`, () => {
    const items = content.drafts.find(t => t.task === task).parts.flatMap(p => p.items);
    const go = { floors: 'que', hours: 'wrk', sources: 'ass' };
    const feeds = placeIds.filter(id => items.some(k => (placeOfPiece[k] ?? go[k]) === id));
    let s = fresh();
    for (const id of feeds) s = reopen(play(s, ...doPlace(id)));
    for (const x of draftsOf(s, task)) assert.notEqual(x.text, '', `${task} ${x.key} empty though its places were done`);
    for (const id of placeIds) assert.equal(stateOf(s, id), feeds.includes(id) ? 'finished' : 'empty', id);
    const other = content.drafts.find(t => t.task !== task);
    if (other) for (const x of draftsOf(s, other.task)) assert.ok(placeIds.includes(x.place), `${other.task} ${x.key} still says where to go`);
  });
}

test(`${R}: 4. Assessment first: starts at the Model Hall or Testing House and works back`, () => {
  for (const start of ['hal', 'tes']) {
    let s = play(fresh(), { type: 'visit', place: start });
    assert.equal(view(s).places.find(p => p.current).id, start);
    s = reopen(play(s, ...doPlace(start)));
    const v = view(s);
    assert.equal(v.crossed, true);
    assert.deepEqual(v.learners, Array(24).fill(start));
    assert.equal(stateOf(s, start), 'finished');
    for (const id of [...placeIds].reverse().filter(id => id !== start)) {
      const before = s;
      s = reopen(play(s, ...doPlace(id)));
      assertNothingLost(before, s);
    }
    assert.ok(view(s).places.every(p => p.state === 'finished'), `starting at ${start}, not every place finished`);
  }
});

test(`${R}: no route can lock or fade a place: places appear in content order with names and weeks`, () => {
  assert.deepEqual(view(fresh()).places.map(p => [p.id, p.name, p.week]), places.map(p => [p.id, p.name, p.week]));
});
