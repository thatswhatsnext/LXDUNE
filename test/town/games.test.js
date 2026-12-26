// The four games inside places: rules, wording and links to the places.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newGame, play, orderCheck, minutes, gameHtml } from '../../moodle-blocks/town/games.js';

const read = f => JSON.parse(readFileSync(new URL(`../../config/town/${f}`, import.meta.url), 'utf8'));
const data = read('EDSE358-games.json');
const content = read('EDSE358.json');
const run = (id, actions, from) => actions.reduce((st, a) => play(data.games[id], st, a), from ?? newGame(data.games[id]));

test('each game sits in a real place', () => {
  for (const id of Object.keys(data.games)) assert.ok(content.places.some(p => p.id === id), id);
});
test('Twenty-Four Minds: 24 ideas, hands reveal nothing, time cannot go below zero, input is never changed', () => {
  const st = newGame(data.games.hal);
  assert.equal(st.mind.length, 24);
  const before = JSON.stringify(st);
  assert.deepEqual(run('hal', ['do:hands'], st).seen, {});
  assert.equal(JSON.stringify(st), before);
  const out = run('hal', ['do:beads', 'do:compare', 'do:draw'], st);
  assert.equal(out.left, 1);
  assert.deepEqual(out.seen, {});
});
test('Twenty-Four Minds: a small group helps only when ideas have been seen', () => {
  const ok = st => st.mind.filter(x => x === 's').length;
  const start = ok(newGame(data.games.hal));
  assert.equal(ok(run('hal', ['do:small'])), start);
  assert.equal(ok(run('hal', ['do:draw', 'do:small'])), start + 8);
});
test('The Faculty: a full answer to everyone does not fit, and no choice passes 45 minutes', () => {
  const st = run('wrk', ['send:ros:1', 'send:marnie:1', 'send:tom:1', 'send:dev:1']);
  assert.equal(minutes(data.games.wrk, st.sent), 45);
  assert.equal(st.sent.dev, undefined);
});
test('Reasonable Doubt: four breaks, each found with the right name in either order', () => {
  const g = data.games.ass;
  let st = newGame(g);
  for (const [k, b] of Object.entries(g.breaks)) {
    assert.equal(k, [...k].sort().join(''));
    const wrong = Object.keys(g.kinds).find(x => x !== b.kind);
    st = run('ass', [`pick:${k[1]}`, `pick:${k[0]}`, `name:${wrong}`], st);
    assert.ok(!st.found.includes(k));
    st = run('ass', [`name:${b.kind}`], st);
  }
  assert.equal(st.found.length, 4);
  for (const k of Object.keys(g.holds)) assert.equal(k, [...k].sort().join(''));
});
test('Hold Together: a sequence can survive all three disruptions', () => {
  const place = (c, w, s) => [`card:${c}`, `put:${w}:${s}`];
  const st = run('que', ['draw', 'draw', 'draw', ...place('a', 0, 0), ...place('b', 0, 1), ...place('c', 1, 0), ...place('d', 1, 1), ...place('f', 2, 0), ...place('e', 3, 0)]);
  assert.ok(orderCheck(data.games.que, st).holds);
  const early = run('que', [...place('d', 0, 0)]);
  assert.deepEqual(orderCheck(data.games.que, early).missing, { d: ['the key idea'] });
});
test('student text is escaped', () => {
  const html = gameHtml(data, 'wrk', newGame(data.games.wrk), { dest: '<img src=x>' });
  assert.ok(!html.includes('<img'));
});
