// Links: moodle-blocks/town/links.js (town-moodle, stage 3), against contracts section 8.
// Expected to fail until links.js exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, loadContent, readJson, index } from './helpers.js';

const L = 'links.js (town-moodle)';
const { townLinks } = await load('moodle-blocks/town/links.js', 'town-moodle', 'stage 3');
const content = loadContent();
const unit = readJson('config/units/EDSE358.json');
const { placeIds, byId } = index(content);
const KINDS = { readings: 'UI-LINK-1', lecture: 'UI-LINK-2', forum: 'UI-LINK-3', liveHub: 'UI-LINK-4' };
const strings = o => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : []);

test(`${L}: every link is an https address taken from the place's own weeks, never built or guessed`, () => {
  const links = townLinks(unit, content);
  assert.ok(Object.keys(links).every(id => placeIds.includes(id)), 'links for an unknown place');
  let n = 0;
  for (const [id, list] of Object.entries(links)) {
    const allowed = new Set(byId[id].weekKeys.flatMap(k => strings(unit.weeks[k])));
    for (const l of list) {
      n++;
      assert.deepEqual(Object.keys(l).sort(), ['kind', 'label', 'url']);
      assert.ok(l.kind in KINDS, `${id}: unknown kind ${l.kind}`);
      assert.equal(l.label, content.interface[KINDS[l.kind]], `${id} ${l.kind}: label is not the ${KINDS[l.kind]} line`);
      assert.match(l.url, /^https:\/\/[^/]+\.[^/]+/, `${id} ${l.kind}: ${l.url}`);
      assert.ok(allowed.has(l.url), `${id} ${l.kind}: ${l.url} is not in weeks ${byId[id].weekKeys}`);
    }
  }
  assert.ok(n >= 3 * 8, `only ${n} links for eight teaching weeks`);
});

test(`${L}: the known faulty Week 4 Live Hub and Week 8 lecture are left out`, () => {
  const links = townLinks(unit, content);
  const all = Object.values(links).flat().map(l => l.url);
  assert.ok(!all.includes(unit.weeks['4'].links.liveHub), 'Week 4 Live Hub is shown');
  assert.ok(!all.includes(unit.weeks['8'].links.lecture), 'Week 8 lecture is shown');
  assert.ok(!(links.wrk ?? []).some(l => l.kind === 'liveHub'));
  assert.ok(!(links.lan ?? []).some(l => l.kind === 'lecture'));
  assert.ok((links.lan ?? []).some(l => l.kind === 'forum'), 'the Lantern lost its good links too');
});

test(`${L}: a missing or non-https address is left out, never shown as broken`, () => {
  const u = structuredClone(unit);
  u.weeks['1'].links.forum = 'http://mylearn.une.edu.au/mod/forum/view.php?id=1';
  u.weeks['1'].links.lecture = null;
  delete u.weeks['2'].links;
  const links = townLinks(u, content);
  assert.ok(!(links.arc ?? []).some(l => l.kind === 'forum' || l.kind === 'lecture'));
  assert.deepEqual(links.fld ?? [], []);
});
