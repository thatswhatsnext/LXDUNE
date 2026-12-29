// The approved art and the map it sits on, read from docs/handoffs/town/ and never from art.js (contracts section 5).
// Shared by art.test.js and browser/greyscale.spec.js.
import { readdirSync } from 'node:fs';
import { root, readText, readJson } from './helpers.js';

const DIR = 'docs/handoffs/town/art/';
export const palette = readJson(`${DIR}palette.json`);
export const windows = readJson(`${DIR}hall/windows.json`);

/** Every approved part by file name, for example 'arc-empty' or 'land'. The text inside its <svg>. */
export const parts = Object.fromEntries(['places', 'hall', 'testing', 'tiles', 'learners'].flatMap(dir =>
  readdirSync(new URL(DIR + dir, root)).filter(f => f.endsWith('.svg')).map(f =>
    [f.slice(0, -4), readText(`${DIR}${dir}/${f}`).trim().replace(/^<svg\b[^>]*>/, '').replace(/<\/svg>$/, '').trim()])));

// The 21 hexagons (viewBox 0 18 464 640) stay where they were before the new art.
const ROWS = ['tBt', 'LGg', 'SCt', 'wbw', 'tHg', 'QWt', 'AFg']; // capitals are places, b the bridge, w water, t trees, g grass
const PLACE = { A: 'arc', F: 'fld', Q: 'que', W: 'wrk', H: 'hal', S: 'sig', C: 'ass', G: 'gat', L: 'lan', B: 'tes' };
export const cells = ROWS.flatMap((row, r) => [...row].map((kind, c) =>
  ({ kind, id: PLACE[kind], at: [72 + c * 128 + (r % 2) * 64, 86 + r * 81] })));
export const CENTRE = Object.fromEntries(cells.filter(c => c.id).map(c => [c.id, c.at]));
/** Corners of a place's hexagon, in map units. */
export const hexagon = id => [[0, -54], [64, -27], [64, 27], [0, 54], [-64, 27], [-64, -27]].map(([x, y]) => [CENTRE[id][0] + x, CENTRE[id][1] + y]);

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Finds a part in a drawing whatever its line breaks and spaces, except that two numbers must stay two numbers. */
export const pattern = name => {
  const bits = parts[name].replace(/></g, '> <').split(/\s+/);
  return new RegExp(bits.map((b, i) => esc(b) + (i === bits.length - 1 ? '' : /[\d.]$/.test(b) && /^[\d.]/.test(bits[i + 1]) ? '\\s+' : '\\s*')).join(''), 'g');
};

export const views = Object.fromEntries(['empty', 'week-4', 'finished'].map(n => [n, readJson(`docs/handoffs/town/views/${n}.json`)]));

/** The empty example with some places in another state, some storeys written and some repairs made. Nothing else moves. */
export function viewWith({ states = {}, written = [], repairs = {} } = {}) {
  const v = structuredClone(views.empty);
  for (const p of v.places) { p.state = states[p.id] ?? 'empty'; p.current = false; }
  v.floors.forEach((f, i) => { f.written = written.includes(i); f.hours = 0; });
  for (const k of Object.keys(v.repairs)) v.repairs[k] = Boolean(repairs[k]);
  return v;
}
