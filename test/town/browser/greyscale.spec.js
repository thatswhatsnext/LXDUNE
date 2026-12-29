// Every place's empty, started and finished states told apart without colour, at phone width (contracts section 5).
// art.js (town-graphics) with the colours in town.css (town-interface), drawn 336 px wide as on a 360 px phone.
//
// What is compared: two maps that differ in one place's state, one storey or one repair, and nothing else. No learners.
// Only that place's hexagon is measured, leaving out every part a name label covers, because a student cannot see it.
// A started place also gets different ground, which it shares with every other started place, so both maps are given
// the same ground: the building itself has to show the difference.
//
// The measure: each pixel becomes relative luminance (WCAG), averaged with its 8 neighbours so that thin lines and
// smoothed edges count only for what they darken, then lightness (CIE L*, 0 black to 100 white). The result is the area,
// in square CSS pixels, whose lightness differs by 20 or more.
// Why 20: about 10 is the least that shows when two flat greys sit side by side, and about 30 is WCAG's 3:1 for
// graphics. A student compares from memory, or with another building, so 10 is too little.
// Why 59 px²: the area of the ring in each name label (radius 6 map units, 8.7 px across at this width), the smallest
// mark the map already relies on to show a state.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { hexagon, pattern, parts, viewWith } from '../art-source.js';
import { drawTown } from '../../../moodle-blocks/town/art.js';

const LIGHTNESS = 20, AREA = 59;
const W = 336, H = 464, K = W / 464;
const root = new URL('../../../', import.meta.url);
const content = JSON.parse(readFileSync(new URL('config/town/EDSE358.json', root), 'utf8'));
const css = readFileSync(new URL('moodle-blocks/town/town.css', root), 'utf8');
const PAIRS = [['empty', 'started'], ['started', 'finished'], ['empty', 'finished']];
const FLOORS = [0, 1, 2, 3, 4], REPAIRS = ['feedback', 'structure', 'light', 'door'];
const allRepairs = Object.fromEntries(REPAIRS.map(k => [k, true]));
const PLACES = content.places.map(p => p.id).filter(id => id !== 'hal' && id !== 'tes');

test.beforeEach(() => { test.skip(!/^360-(light|dark)$/.test(test.info().project.name), 'phone width only'); });

/** The map with every started place's ground swapped for the empty one. Model Hall and Testing House keep theirs. */
function draw(view, id) {
  const svg = drawTown(content, { ...view, learners: [] });
  if (id === 'hal' || id === 'tes') return svg;
  const state = view.places.find(p => p.id === id).state;
  const swapped = svg.match(pattern('town'))?.length ?? 0;
  expect(swapped, 'art.js (town-graphics): the approved ground (tiles/town.svg) is not where it belongs, so it cannot be held the same; see art.test.js')
    .toBe(state === 'empty' ? 2 : 3);
  return svg.replace(pattern('town'), () => parts.mist);
}

/** A picture of a map as base64 PNG. `colours` replaces --town-* values on the element around the map. */
async function picture(page, svg, colours = '') {
  await page.setContent(`<style>${css} body{margin:0} [data-place]{visibility:hidden}</style>` +
    `<div class="tw" style="width:${W}px;padding:0;border-radius:0;${colours}">${svg}</div>`);
  return (await page.screenshot({ clip: { x: 0, y: 0, width: W, height: H } })).toString('base64');
}

/** How much of a place's visible hexagon differs between two pictures, in px²: { grey, colour, visible, labels }. */
const compare = (page, id, a, b) => page.evaluate(async ({ a, b, corners, W, H, LIGHTNESS }) => {
  const canvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); };
  const read = async png => {
    const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
    const c = canvas(); c.drawImage(img, 0, 0); return c.getImageData(0, 0, W, H).data;
  };
  const linear = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const luminance = d => Float64Array.from({ length: W * H }, (_, i) => 0.2126 * linear(d[4 * i]) + 0.7152 * linear(d[4 * i + 1]) + 0.0722 * linear(d[4 * i + 2]));
  const lightness = y => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);
  const around = (y, i) => lightness([-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1].reduce((s, o) => s + y[i + o], 0) / 9);
  const mask = canvas();
  corners.forEach(([x, y], i) => mask[i ? 'lineTo' : 'moveTo'](x, y));
  mask.fill();
  const labels = [...document.querySelectorAll('[data-place] rect')].map(r => r.getBoundingClientRect());
  for (const r of labels) mask.clearRect(r.x, r.y, r.width, r.height);
  const inside = mask.getImageData(0, 0, W, H).data;
  const [pa, pb] = [await read(a), await read(b)], [ya, yb] = [luminance(pa), luminance(pb)];
  const out = { grey: 0, colour: 0, visible: 0, labels: labels.length };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (inside[4 * i + 3] < 128) continue;
    out.visible++;
    if (Math.abs(around(ya, i) - around(yb, i)) >= LIGHTNESS) out.grey++;
    if ([0, 1, 2].some(c => Math.abs(pa[4 * i + c] - pb[4 * i + c]) >= 40)) out.colour++;
  }
  return out;
}, { a, b, corners: hexagon(id).map(([x, y]) => [x * K, (y - 18) * K]), W, H, LIGHTNESS });

/** Measures each [name, place, view, view] and fails with every pair below AREA. TOWN_MEASURES=1 prints them all. */
async function check(page, cases) {
  const weak = [], scheme = test.info().project.name.slice(4);
  for (const [name, id, a, b] of cases) {
    const m = await compare(page, id, await picture(page, draw(a, id)), await picture(page, draw(b, id)));
    expect(m.labels, 'art.js (town-graphics): the name labels were not found, so what they cover is unknown').toBe(content.places.length);
    if (process.env.TOWN_MEASURES) console.log(`greyscale ${scheme}: ${name}: ${m.grey} px²`);
    if (m.grey < AREA) weak.push(`${name}: ${m.grey} px²`);
  }
  expect(weak, `art.js (town-graphics), ${scheme}: too alike without colour (${AREA} px² needed)`).toEqual([]);
}
const statePairs = (id, label = id, rest = {}) => PAIRS.map(([a, b]) =>
  [`${label} ${a} and ${b}`, id, viewWith({ ...rest, states: { [id]: a } }), viewWith({ ...rest, states: { [id]: b } })]);

test('art.js (town-graphics): eight places look empty, started and finished without colour', async ({ page }) => {
  await check(page, PLACES.flatMap(id => statePairs(id)));
});

test('art.js (town-graphics): Model Hall looks empty, started and finished without colour, with no storeys or all five', async ({ page }) => {
  await check(page, [...statePairs('hal', 'hal, no storeys,'), ...statePairs('hal', 'hal, five storeys,', { written: FLOORS })]);
});

test('art.js (town-graphics): Testing House looks empty, started and finished without colour, with no repairs or all four', async ({ page }) => {
  await check(page, [...statePairs('tes', 'tes, no repairs,'), ...statePairs('tes', 'tes, all repairs,', { repairs: allRepairs })]);
});

test('art.js (town-graphics): each Model Hall storey looks written or unwritten without colour', async ({ page }) => {
  await check(page, FLOORS.flatMap(n => [
    [`hal storey ${n + 1} written, no others`, 'hal', viewWith(), viewWith({ written: [n] })],
    [`hal storey ${n + 1} written, the others too`, 'hal', viewWith({ written: FLOORS.filter(x => x !== n) }), viewWith({ written: FLOORS })],
  ]));
});

test('art.js (town-graphics): each Testing House repair looks broken or mended without colour', async ({ page }) => {
  await check(page, REPAIRS.flatMap(k => [
    [`tes ${k} mended, no others`, 'tes', viewWith(), viewWith({ repairs: { [k]: true } })],
    [`tes ${k} mended, the others too`, 'tes', viewWith({ repairs: { ...allRepairs, [k]: false } }), viewWith({ repairs: allRepairs })],
  ]));
});

test('greyscale.spec.js (town-testing): states that differ only in hue fail this check', async ({ page }) => {
  // One finished building in three palettes: the real one, and two with red, green and blue rotated and the
  // luminance put back. On a colour screen the three are plainly different.
  for (const id of ['arc', 'tes']) {
    const svg = draw(viewWith({ states: { [id]: 'finished' }, repairs: allRepairs }), id);
    await picture(page, svg);
    const palettes = await page.evaluate(names => {
      const el = document.querySelector('.tw'), probe = el.appendChild(document.createElement('i'));
      const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const srgb = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
      const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      const colours = names.map(([name, fallback]) => {
        probe.style.color = ''; probe.style.color = `var(${name}, ${fallback})`;
        return [name, getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(v => lin(Number(v)))];
      });
      probe.remove();
      return [0, 1, 2].map(turn => colours.map(([name, c]) => {
        const r = c.map((_, i) => c[(i + turn) % 3]), y = lum(c), z = lum(r);
        const same = z > y ? r.map(v => v * y / z) : r.map(v => v + (1 - v) * (z < 1 ? (y - z) / (1 - z) : 0));
        return `${name}:rgb(${same.map(srgb).join(' ')})`;
      }).join(';'));
    }, [...new Map([...svg.matchAll(/var\((--town-[\w-]+),((?:light-dark\([^)]*\)|[^)])*)\)/g)].map(m => [m[1], m[2]]))]);
    const shots = [];
    for (const p of palettes) shots.push(await picture(page, svg, p));
    for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) {
      const m = await compare(page, id, shots[i], shots[j]);
      if (process.env.TOWN_MEASURES) console.log(`hue only: ${id}: ${m.colour} px² differ in colour, ${m.grey} px² in lightness`);
      expect(m.colour, `${id}: the two palettes should look different in colour`).toBeGreaterThan(5 * AREA);
      expect(m.grey, `${id}: a difference only in hue passed the greyscale check`).toBeLessThan(AREA);
    }
  }
});
