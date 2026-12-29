// Pictures: moodle-blocks/town/art.js (town-graphics), against contracts section 5.
// Checked in the browser instead (test/town/browser/): target sizes in screens.spec.js, and the three states without
// colour in greyscale.spec.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, readText, fill, index } from './helpers.js';
import { content, play, fresh, view, finishedActions } from './play.js';
import { palette, windows, parts, cells, CENTRE, pattern, views, viewWith } from './art-source.js';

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

// The approved art (docs/handoffs/town/art/), brought in on 29 December 2026.
const SRC = 'docs/handoffs/town/art/';
const placeIds = places.map(p => p.id);
const all = state => Object.fromEntries(placeIds.map(id => [id, state]));
const KEYS = { walls: 'structure', roof: 'feedback', windows: 'light', door: 'door' }; // Testing House part: its repair
const shown = {
  ...views,
  'every place started': viewWith({ states: all('started') }),
  'every place finished, nothing written or mended': viewWith({ states: all('finished') }),
  'one storey written, one repair made': viewWith({ written: [2], repairs: { light: true } }),
};

/** Where a part is drawn: [{ index, at: [x, y] }], adding up the translate() of every <g> around it. */
function drawn(svg, name) {
  return [...svg.matchAll(pattern(name))].map(({ index: end }) => {
    const open = [];
    for (const [tag, attrs] of svg.slice(0, end).matchAll(/<\/?g\b([^>]*)>/g)) {
      if (tag.startsWith('</')) { open.pop(); continue; }
      const t = attrs.match(/translate\(\s*(-?[\d.]+)(?:[\s,]+(-?[\d.]+))?/);
      open.push(t ? [Number(t[1]), Number(t[2] ?? 0)] : [0, 0]);
    }
    return { index: end, at: [0, 1].map(i => open.reduce((sum, o) => sum + o[i], 0)) };
  });
}
const spots = list => list.map(([x, y]) => `${x},${y}`).sort();

/** The parts a view shows, from contracts section 5, each with the points where it belongs. */
function expectedParts(v) {
  const want = Object.fromEntries(Object.keys(parts).filter(n => !/^learner|^land$|^mist$/.test(n)).map(n => [n, []]));
  const state = Object.fromEntries(v.places.map(p => [p.id, p.state]));
  for (const { kind, id, at } of cells) {
    if (kind === 'w' || kind === 'b') want.water.push(at);
    if (kind === 'b') want.bridge.push(at);
    if (kind === 't') want.trees.push(at);
    if (kind === 'g') want.grass.push(at);
    if (!id) continue;
    if (id === 'hal' || id === 'tes' || state[id] !== 'empty') want.town.push(at);
    if (id !== 'hal' && id !== 'tes') want[`${id}-${state[id]}`].push(at);
    else { want[`${id}-base`].push(at); if (state[id] !== 'empty') want[`${id}-${state[id]}`].push(at); }
  }
  const [x, y] = CENTRE.hal;
  v.floors.forEach((f, n) => {
    want[`hal-storey${n + 1}-${f.written ? 'written' : 'unwritten'}`].push(CENTRE.hal);
    windows[n].forEach(([wx, wy], q) => want[`hal-window-${q < f.hours ? 'lit' : 'unlit'}`].push([x + wx, y + wy]));
  });
  for (const [part, key] of Object.entries(KEYS)) want[`tes-${part}-${v.repairs[key] ? 'mended' : 'broken'}`].push(CENTRE.tes);
  return want;
}

for (const [name, v] of Object.entries(shown)) {
  test(`${A}: draws the approved shapes from ${SRC} exactly, each on its own hexagon: ${name}`, () => {
    const svg = art.drawTown(content, v);
    const wrong = [];
    for (const [part, want] of Object.entries(expectedParts(v))) {
      const got = spots(drawn(svg, part).map(d => d.at));
      if (got.join(' ') !== spots(want).join(' ')) wrong.push(`${part}: expected at [${spots(want).join(' ')}], found at [${got.join(' ')}]`);
    }
    const rest = cells.filter(c => !'wb'.includes(c.kind) && !expectedParts(v).town.includes(c.at)).map(c => c.at);
    const ground = spots(['land', 'mist'].flatMap(n => drawn(svg, n).map(d => d.at)));
    if (ground.join(' ') !== spots(rest).join(' ')) wrong.push(`land and mist: expected ${rest.length} between them, found ${ground.length}`);
    for (let i = 1; i <= 24; i++) {
      const part = `learner${String(i).padStart(2, '0')}`, n = drawn(svg, part).length;
      if (n !== 1) wrong.push(`${part}: expected once, found ${n} times`);
    }
    assert.equal(wrong.length, 0, `${wrong.length} parts are missing, changed or misplaced:\n${wrong.join('\n')}`);
  });
}

test(`${A}: Model Hall and Testing House are built in the approved order, back to front`, () => {
  const order = { hal: ['base', 'storey1-written', 'storey2-written', 'storey3-written', 'storey4-written', 'storey5-written', 'finished'], tes: ['base', 'walls-mended', 'roof-mended', 'windows-mended', 'door-mended', 'finished'] };
  const svg = art.drawTown(content, views.finished);
  for (const [id, list] of Object.entries(order)) {
    const at = list.map(p => svg.search(pattern(`${id}-${p}`)));
    assert.ok(!at.includes(-1), `${id}: not drawn: ${list.filter((_, i) => at[i] === -1).join(', ')}`);
    assert.deepEqual(at, [...at].sort((a, b) => a - b), `${id}: drawn out of order`);
  }
});

test('art.test.js (town-testing): the views above show all 81 approved shapes, and a change to any of them is noticed', () => {
  const seen = new Set(Object.values(shown).flatMap(v => Object.entries(expectedParts(v)).filter(([, at]) => at.length).map(([n]) => n)));
  assert.deepEqual(Object.keys(parts).filter(n => !seen.has(n) && !/^learner|^land$|^mist$/.test(n)), []);
  assert.equal(Object.keys(parts).length, 81);
  for (const [name, text] of Object.entries(parts)) {
    assert.equal(drawn(`<g transform="translate(5 6)">${text.replace(/\s*\n\s*/g, '')}</g>`, name).length, 1, `${name} without its line breaks`);
    const nudged = text.replace(/(\d)(?=[^\d]*$)/, d => (Number(d) + 1) % 10);
    assert.notEqual(nudged, text, name);
    assert.equal(drawn(nudged, name).length, 0, `${name} with one digit changed still matches`);
    for (const other of Object.keys(parts)) if (other !== name) assert.equal(drawn(parts[other], name).length, 0, `${name} is also inside ${other}`);
  }
});

const drawings = Object.values(shown).map(v => art.drawTown(content, v));

test(`${A}: every colour class on the map has a colour`, () => {
  for (const svg of drawings) {
    const used = new Set([...svg.matchAll(/\bclass="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(c => /^[fs]-/.test(c)));
    const missing = [...used].filter(c => !new RegExp(`\\.${c}\\s*\\{[^}]*var\\(--town-${c.slice(2)}\\b`).test(svg));
    assert.deepEqual(missing, [], 'classes with no rule using their own --town-* colour');
  }
});

test('town.css (town-interface): sets every --town-* colour art.js uses, for light and dark, as approved in palette.json', () => {
  const used = [...new Set(drawings.flatMap(svg => [...svg.matchAll(/var\(\s*--town-([\w-]+)/g)].map(m => m[1])))].sort();
  assert.ok(used.length > 50, `only ${used.length} colours found in the drawings`);
  // Every declaration in order. The dark ones are inside @media (prefers-color-scheme: dark); the last one wins.
  const css = readText('moodle-blocks/town/town.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const light = {}, dark = {}, open = [];
  for (const [bit, key, value] of css.matchAll(/--town-([\w-]+)\s*:\s*([^;}]+)|[^{};]*\{|\}/g)) {
    if (bit === '}') open.pop();
    else if (!key) open.push(/prefers-color-scheme:\s*dark/.test(bit));
    else (open.includes(true) ? dark : light)[key] = value.trim().toLowerCase();
  }
  const wrong = used.flatMap(k => [['light', light], ['dark', dark]].flatMap(([scheme, set], i) =>
    (!set[k] ? [`--town-${k} is not set for ${scheme}`]
      : palette[k] && set[k] !== palette[k][i] ? [`--town-${k} is ${set[k]} for ${scheme}, approved ${palette[k][i]}`] : [])));
  assert.equal(wrong.length, 0, `${wrong.length} faults:\n${wrong.join('\n')}`);
});

test(`${A}: each example map is under 120 KB and holds only plain shapes`, () => {
  for (const [name, v] of Object.entries(views)) {
    const svg = art.drawTown(content, v), bytes = Buffer.byteLength(svg);
    assert.ok(bytes < 120_000, `${name}: ${bytes} bytes`);
    const banned = { 'an id': /\sid\s*=/i, 'an image': /<(image|img|foreignObject)\b/i, 'a gradient': /gradient/i, 'a style attribute': /\sstyle\s*=/i, 'a script': /<script\b|\son\w+\s*=|javascript:/i, 'an outside address': /\b(?:xlink:)?href\s*=|url\(|@import|(?<!xmlns(?::\w+)?=")https?:|["'(]\/\//i };
    for (const [what, re] of Object.entries(banned)) assert.doesNotMatch(svg, re, `${name}: the map contains ${what}`);
  }
});
