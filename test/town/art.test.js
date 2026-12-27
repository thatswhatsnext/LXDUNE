// Pictures: moodle-blocks/town/art.js (town-graphics), against contracts section 5.
// Sizes, contrast and the three states without colour are checked in the browser (test/town/browser/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, readText, fill, index } from './helpers.js';
import { content, play, fresh, view, finishedActions } from './play.js';

const A = 'art.js (town-graphics)';
const art = await load('moodle-blocks/town/art.js', 'town-graphics');
const ui = content.interface;
const { places } = index(content);
const samples = { empty: view(fresh()), started: view(play(fresh(), { type: 'write', piece: 'WRK-P1', text: 'x' })), finished: view(play(fresh(), ...finishedActions())) };

test(`${A}: drawTown is the same picture for the same view, and differs as the town changes`, () => {
  for (const v of Object.values(samples)) assert.equal(art.drawTown(content, v), art.drawTown(content, structuredClone(v)));
  assert.notEqual(art.drawTown(content, samples.empty), art.drawTown(content, samples.finished));
});

test(`${A}: every place is a target with data-place, its name, and a spoken name with week and state`, () => {
  const states = { empty: ui['UI-STATE-1'], started: ui['UI-STATE-2'], finished: ui['UI-STATE-3'] };
  for (const [name, v] of Object.entries(samples)) {
    const svg = art.drawTown(content, v);
    assert.match(svg, /<svg[\s>]/);
    for (const p of places) {
      assert.ok(svg.includes(`data-place="${p.id}"`), `${name}: no data-place for ${p.id}`);
      assert.ok(svg.includes(p.name), `${name}: ${p.id} has no visible name`);
      const state = v.places.find(x => x.id === p.id).state;
      const week = fill(ui[p.week.includes('–') ? 'UI-WEEK-2' : 'UI-WEEK-1'], { n: p.week });
      const spoken = fill(ui['UI-MAP-2'], { place: p.name, week, state: states[state] });
      assert.ok(svg.includes(spoken), `${name}: ${p.id} lacks the spoken name "${spoken}"`);
    }
  }
});

test(`${A}: colours come from CSS custom properties with fallbacks`, () => {
  const svg = art.drawTown(content, samples.finished);
  assert.match(svg, /var\(--[\w-]+\s*,\s*[^)]+\)/, 'no var(--name, fallback) colours');
});

test(`${A}: drawCompanion draws each companion in each mood, reusing the studio-journey characters`, () => {
  for (const who of ['scholar', 'scout', 'tinker']) for (const mood of ['rest', 'walk', 'wave', 'beckon']) {
    const svg = art.drawCompanion(who, mood);
    assert.match(svg, /<svg[\s>]/, `${who} ${mood}`);
    assert.equal(svg, art.drawCompanion(who, mood));
  }
  assert.match(readText('moodle-blocks/town/art.js'), /from\s+['"]\.\.\/studio-journey\/illustrations\.js['"]/, 'art.js does not import illustrations.js');
});

test(`${A}: the sea is drawn without an outline (stroke="none" on the f-sea rect)`, () => {
  for (const [name, v] of Object.entries(samples)) {
    const sea = art.drawTown(content, v).match(/<rect\b[^>]*\bclass="[^"]*\bf-sea\b[^"]*"[^>]*>/g) || [];
    assert.ok(sea.length, `${name}: no f-sea rect on the map`);
    for (const r of sea) assert.match(r, /\bstroke="none"/, `${name}: the sea rect gets the s-ink outline: ${r}`);
  }
});
