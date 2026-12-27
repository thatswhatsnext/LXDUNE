// Pictures for the town: the map and the companions (contracts section 5).
// Drawn from `view` alone, with no clock or random numbers, so the same view always gives the same SVG.
import illustrations from '../studio-journey/illustrations.js';

const INK = '#4a4338';

// Every colour is a custom property that town.css may set, with a light and dark fallback.
const PAL = {
  ink: [INK, INK],
  sea: ['#a9cdd2', '#1b4650'],
  land: ['#a9bf94', '#4f6a45'], land2: ['#bccfa8', '#5d7a52'], land3: ['#7e9a6a', '#33482d'],
  town: ['#e3d6b4', '#8f8467'], town2: ['#eee4c9', '#a3987b'], town3: ['#b7a47c', '#5f553d'],
  mist: ['#dfe3da', '#4a5b5d'], mist2: ['#e9ece4', '#566869'], mist3: ['#bcc5bb', '#34423f'],
  water: ['#7db3bb', '#2f6670'], water2: ['#90c3c9', '#3a7680'], water3: ['#5b939c', '#1f4a52'],
  wave: ['#d5ecec', '#7fb3ba'],
  tree: ['#5c7a4c', '#3f5a34'], leaf: ['#7e9a6a', '#5c7a4c'],
  wall: ['#f3e7cc', '#e2d4b2'], side: ['#d2c29b', '#b9a982'], cream: ['#e6d8b5', '#cfc09c'],
  ghost: ['#f6f4ee', '#7f8f8c'], ghost2: ['#ebe8dd', '#6f7f7c'],
  door: ['#5b4a3a', '#5b4a3a'], wood: ['#a9794a', '#a9794a'],
  teal: ['#3f6a78', '#3f6a78'], rust: ['#b5603f', '#b5603f'], moss: ['#4f7a3a', '#4f7a3a'],
  plum: ['#694488', '#694488'], gold: ['#d9a43b', '#d9a43b'], sky: ['#8fb7bd', '#8fb7bd'],
  lamp: ['#f7dc8a', '#f7dc8a'], sand: ['#d9b56a', '#d9b56a'], stone: ['#b9a98a', '#b9a98a'],
  amber: ['#c07a2c', '#c07a2c'], signal: ['#a85f18', '#e6b078'], white: ['#ffffff', '#ffffff'],
  base: ['#a99a80', '#a99a80'], floor: ['#f1dfae', '#e6d2a0'], floor2: ['#cdb274', '#bfa466'],
  unlit: ['#8c7f69', '#5f5546'], lit: ['#f0b93f', '#f0b93f'],
  ruin: ['#b9b2a6', '#9a9388'], ruin2: ['#958d80', '#7a7266'], roofold: ['#7d7468', '#6a6156'],
  dark: ['#5b564d', '#3e3a34'],
  road: ['#6f7d78', '#9aaba6'],
  t0: ['#694488', '#c9aee2'], t1: ['#2c6273', '#8cc6d6'], t2: ['#4f7a3a', '#a7cf8e'], t3: ['#b06a22', '#e6b078'],
  ring: ['#694488', '#e3cff5'],
  pill: ['#ffffff', '#1d3236'], pilltext: ['#1f2a30', '#eef3ee'],
  big: ['#694488', '#c9aee2'], bigtext: ['#ffffff', '#1c1426'],
  skin0: ['#8a5a3c', '#8a5a3c'], skin1: ['#d9a37c', '#d9a37c'], skin2: ['#f0c9a4', '#f0c9a4'],
  skin3: ['#6d4630', '#6d4630'], skin4: ['#c68b62', '#c68b62'], skin5: ['#a8714c', '#a8714c'],
  hair0: ['#2b211b', '#2b211b'], hair1: ['#5a3a26', '#5a3a26'], hair2: ['#8a5a38', '#8a5a38'], hair3: ['#c9a15a', '#c9a15a'],
};
const col = k => { const [l, d] = PAL[k]; return `var(--town-${k},${l === d ? l : `light-dark(${l},${d})`})`; };
const STYLE = Object.keys(PAL).map(k => `.tw-map .f-${k}{fill:${col(k)}}.tw-map .s-${k}{stroke:${col(k)}}`).join('');

// The prototype's hex map: rows top to bottom; capitals are places, b the bridge, w water, t trees, g grass.
const HW = 64, VR = 54, TK = 13, M = ['tBt', 'LGg', 'SCt', 'wbw', 'tHg', 'QWt', 'AFg'];
const K = { A: 'arc', F: 'fld', Q: 'que', W: 'wrk', H: 'hal', S: 'sig', C: 'ass', G: 'gat', L: 'lan', B: 'tes' };
const pos = (c, r) => [72 + c * 2 * HW + (r % 2) * HW, 86 + r * 1.5 * VR];
const AT = {};
M.forEach((row, r) => [...row].forEach((ch, c) => { if (K[ch]) AT[K[ch]] = pos(c, r); if (ch === 'b') AT.bridge = pos(c, r); }));

const R = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const fill = (t, vars) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const poly = p => 'M' + p.map(q => R(q[0]) + ' ' + R(q[1])).join('L') + 'Z';
const ell = (x, y, rx, ry) => `M${R(x - rx)} ${R(y)}a${rx} ${ry} 0 1 0 ${R(2 * rx)} 0a${rx} ${ry} 0 1 0 ${R(-2 * rx)} 0Z`;
const hex = (x, y, s) => [[x, y - VR * s], [x + HW * s, y - VR / 2 * s], [x + HW * s, y + VR / 2 * s], [x, y + VR * s], [x - HW * s, y + VR / 2 * s], [x - HW * s, y - VR / 2 * s]];

export function drawTown(content, view) {
  const ui = (content && content.interface) || {};
  const place = {};
  view.places.forEach(p => { place[p.id] = p; });
  const started = id => place[id] && place[id].state !== 'empty';
  const out = [];
  // fill: palette key or 'none'. o.s: stroke key or 'none'; o.w width; o.dash; o.op.
  const add = (d, f, o = {}) => {
    const a = [`d="${d}"`, f === 'none' ? 'fill="none"' : `class="f-${f}${o.s && o.s !== 'none' ? ' s-' + o.s : ''}"`];
    if (f === 'none') a.push(`class="s-${o.s || 'ink'}"`);
    if (o.s === 'none') a.push('stroke="none"');
    if (o.w) a.push(`stroke-width="${o.w}"`);
    if (o.dash) a.push(`stroke-dasharray="${o.dash}"`);
    if (o.op) a.push(`opacity="${o.op}"`);
    out.push(`<path ${a.join(' ')}/>`);
  };
  const box = (x, y, w, h, f = 'wall', o) => add(poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x - w / 2, y - h]]), f, o);
  const house = (x, y, w, h, wall, side, roof, g = {}) => {
    const rh = g.rh || 18, dp = 10, ex = { dash: g.dash, op: g.op };
    add(poly([[x + w / 2, y], [x + w / 2 + dp, y - 6], [x + w / 2 + dp, y - h - 6], [x + w / 2, y - h]]), side, ex);
    add(poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x - w / 2, y - h]]), wall, ex);
    add(poly([[x - w / 2 - 4, y - h], [x + w / 2 + 3, y - h], [x + 3, y - h - rh]]), roof, ex);
    add(poly([[x + w / 2 + 3, y - h], [x + w / 2 + dp + 4, y - h - 7], [x + dp + 4, y - h - rh - 6], [x + 3, y - h - rh]]), roof, ex);
    if (!g.nodoor) add(`M${x - 5} ${y}v-10a5 5 0 0 1 10 0v10Z`, 'door', { w: 1.8 });
  };
  const tree = (x, y, k) => {
    add(`M${x} ${y}v${R(-8 * k)}`, 'none', { w: 4 });
    add(ell(x, y - 18 * k, R(10 * k), R(12 * k)), 'tree');
    add(ell(x - 1.5, y - 21 * k, R(6.5 * k), R(7 * k)), 'leaf', { s: 'none' });
  };
  // Finished: a flag on the roof. Started: scaffolding against the left wall. Empty: a dashed outline.
  const flag = (x, y) => { add(`M${x} ${y}v-22`, 'none', { w: 2.6 }); add(poly([[x, y - 22], [x + 14, y - 17], [x, y - 12]]), 'gold', { w: 2 }); };
  const scaffold = (x, y) => {
    const d = `M${x - 40} ${y + 20}V${y - 18}M${x - 26} ${y + 20}V${y - 18}M${x - 43} ${y + 8}h20M${x - 43} ${y - 6}h20M${x - 40} ${y + 8}L${x - 26} ${y - 6}`;
    add(d, 'none', { w: 5.5 }); add(d, 'none', { s: 'wood', w: 2.6 });
  };

  // Ground: misty land ahead of the student clears once they cross to the Model Hall.
  out.push(`<rect x="0" y="18" width="464" height="640" class="f-sea" stroke="none"/>`);
  const T = { land: ['land', 'land2', 'land3'], town: ['town', 'town2', 'town3'], mist: ['mist', 'mist2', 'mist3'], water: ['water', 'water2', 'water3'] };
  M.forEach((row, r) => [...row].forEach((ch, c) => {
    const [x, y] = pos(c, r), h = hex(x, y, 1), id = K[ch];
    const site = id && (started(id) || id === 'tes' || id === 'hal');
    const k = ch === 'w' || ch === 'b' ? T.water : site ? T.town : 'gt'.includes(ch) && (r > 3 || view.crossed) ? T.land : T.mist;
    add(poly([h[4], h[3], h[2], [h[2][0], h[2][1] + TK], [h[3][0], h[3][1] + TK], [h[4][0], h[4][1] + TK]]), k[2]);
    add(poly(h), k[0]);
    add(poly(hex(x, y - 2, 0.85)), k[1], { s: 'none' });
    if (k === T.water) [-14, 8].forEach((q, i) => add(`M${x - 26 + i * 14} ${y + q}q6 -5 12 0t12 0`, 'none', { s: 'wave' }));
    if (id && place[id] && place[id].current) add(poly(hex(x, y - 1, 0.91)), 'none', { s: 'ring', w: 5 });
  }));

  // Roads: open roads are solid in their thread's colour; the rest are dotted.
  const line = (a, b, on, t) => {
    const d = `M${a[0]} ${a[1] + 9}L${b[0]} ${b[1] + 9}`;
    if (on) { add(d, 'none', { w: 14 }); add(d, 'none', { s: 't' + t, w: 9 }); } else add(d, 'none', { s: 'road', w: 3, dash: '2 8' });
  };
  view.roads.forEach(({ from, to, thread, open }) => {
    if (!AT[from] || !AT[to]) return;
    if (from === 'hal' && to === 'ass') { line(AT.hal, AT.bridge, open, thread); line(AT.bridge, AT.ass, open, thread); } else line(AT[from], AT[to], open, thread);
  });
  {
    const [x, y] = AT.bridge;
    add(`M${x - 30} ${y + 26}V${y - 4}Q${x} ${y - 26} ${x + 30} ${y - 4}V${y + 26}H${x + 17}V${y + 14}a17 14 0 0 0 -34 0V${y + 26}Z`, 'cream');
    add(`M${x - 36} ${y - 6}Q${x} ${y - 32} ${x + 36} ${y - 6}`, 'none', { w: 6 });
    add(`M${x - 36} ${y - 6}Q${x} ${y - 32} ${x + 36} ${y - 6}`, 'none', { s: 'town2', w: 2.5 });
  }
  M.forEach((row, r) => [...row].forEach((ch, c) => {
    const [x, y] = pos(c, r);
    if (ch === 't') { tree(x - 22, y + 4, 1); tree(x + 20, y + 2, 0.9); tree(x - 2, y + 20, 1.15); }
    if (ch === 'g') { tree(x + 16, y + 8, 0.85); add(`M${x - 20} ${y + 12}l-3 -8m3 8l1 -10m-1 10l5 -7`, 'none', { s: 'tree', w: 2.2 }); }
  }));

  // Buildings, as the prototype drew them once started. FLAG is each roof's top.
  const B = {
    arc: (x, y) => { house(x - 4, y + 14, 48, 28, 'wall', 'side', 'teal', { rh: 20 }); box(x - 26, y + 6, 8, 10, 'lamp', { w: 1.6 }); box(x + 14, y + 6, 8, 10, 'lamp', { w: 1.6 }); },
    fld: (x, y) => { house(x + 16, y + 14, 34, 20, 'wall', 'side', 'rust', { rh: 13 }); box(x - 20, y + 16, 28, 20, 'cream'); add(`M${x - 36} ${y - 4}a16 17 0 0 1 32 0Z`, 'sky'); add(`M${x - 18} ${y - 18}l12 -9`, 'none', { w: 6 }); },
    que: (x, y) => { house(x + 14, y + 12, 28, 20, 'cream', 'side', 'moss', { rh: 14 }); house(x - 18, y + 16, 38, 28, 'wall', 'side', 'moss', { rh: 20 }); },
    wrk: (x, y) => { house(x - 6, y + 16, 54, 24, 'wall', 'side', 'plum', { rh: 16 }); box(x + 17, y - 6, 10, 20, 'stone'); add(ell(x + 18, y - 32, 7, 5), 'white', { w: 2 }); },
    sig: (x, y) => { add(poly([[x - 16, y + 18], [x + 14, y + 18], [x + 9, y - 14], [x - 11, y - 14]]), 'cream'); box(x - 1, y - 14, 26, 11, 'sky'); add(poly([[x - 18, y - 25], [x + 16, y - 25], [x - 1, y - 37]]), 'amber'); add(`M${x + 22} ${y - 28}q8 8 0 16M${x + 30} ${y - 33}q13 13 0 26M${x - 24} ${y - 28}q-8 8 0 16`, 'none', { s: 'signal', w: 3 }); },
    ass: (x, y) => { box(x, y + 18, 62, 24); [-26, -9, 9, 26].forEach(q => box(x + q, y + 18, 7, 24, 'white')); add(poly([[x - 38, y - 6], [x + 38, y - 6], [x, y - 36]]), 'teal'); add(`M${x} ${y - 26}v16M${x - 10} ${y - 21}h20`, 'none', { s: 'lamp', w: 2.4 }); add(`M${x - 15} ${y - 17}h10a5 5 0 0 1 -10 0ZM${x + 5} ${y - 17}h10a5 5 0 0 1 -10 0Z`, 'lamp', { s: 'none' }); },
    gat: (x, y) => { box(x - 26, y + 14, 18, 34, 'cream'); box(x + 26, y + 14, 18, 34, 'cream'); add(`M${x - 35} ${y - 20}h70v-12h-70Z`, 'rust'); add(`M${x - 17} ${y - 20}h34v8a17 17 0 0 0 -34 0Z`, 'cream'); add(poly([[x - 17, y + 13], [x + 17, y + 13], [x + 28, y + 26], [x - 28, y + 26]]), 'sand'); },
    lan: (x, y) => { add(poly([[x - 17, y + 16], [x + 17, y + 16], [x + 10, y - 22], [x - 10, y - 22]]), 'white'); add(poly([[x - 14, y + 2], [x + 14, y + 2], [x + 12, y - 10], [x - 12, y - 10]]), 'rust'); add(`M${x - 12} ${y - 29}l-26 -8v16ZM${x + 12} ${y - 29}l26 -8v16Z`, 'lamp', { s: 'none', op: 0.85 }); box(x, y - 22, 18, 14, 'lamp'); add(poly([[x - 14, y - 36], [x + 14, y - 36], [x, y - 48]]), 'teal'); },
  };
  const FLAG = { arc: [-1, -34], fld: [19, -19], que: [-15, -32], wrk: [-3, -24], sig: [-1, -37], ass: [0, -36], gat: [0, -32], lan: [0, -48], tes: [-3, -40] };

  // Model Hall: one storey per floor, solid once its line is written; lit windows are its hours.
  const hall = (x, y) => {
    let yy = y + 26;
    add(poly([[x - 44, yy + 4], [x + 46, yy + 4], [x + 46, yy - 3], [x - 44, yy - 3]]), 'base');
    yy -= 3;
    view.floors.forEach((f, i) => {
      const h = 12.5, w = 74 - i * 4, e = f.written ? {} : { dash: '4 4', op: 0.6 };
      add(poly([[x + w / 2, yy], [x + w / 2 + 8, yy - 5], [x + w / 2 + 8, yy - h - 5], [x + w / 2, yy - h]]), f.written ? 'floor2' : 'ghost2', e);
      add(poly([[x - w / 2, yy], [x + w / 2, yy], [x + w / 2, yy - h], [x - w / 2, yy - h]]), f.written ? 'floor' : 'ghost', e);
      // shortcut: shows up to 5 hours per floor; a floor can hold 10, which the Workshop's hours message covers.
      for (let q = 0; q < 5; q++) add(`M${x - 28 + q * 13} ${yy - 2.5}v-4a3 3 0 0 1 6 0v4Z`, q < f.hours ? 'lit' : 'unlit', { w: 1.2 });
      yy -= h;
    });
    return yy;
  };
  // Testing House: an inherited building, mended by the places that feed it.
  const test = (x, y) => {
    const r = view.repairs;
    house(x - 5, y + 14, 62, 32, r.structure ? 'wall' : 'ruin', r.structure ? 'side' : 'ruin2', r.feedback ? 'teal' : 'roofold', { rh: 24, nodoor: true });
    if (!r.feedback) add(poly([[x - 4, y - 30], [x + 8, y - 26], [x + 4, y - 20], [x - 8, y - 23]]), 'dark', { w: 1.8 });
    [-28, 8].forEach(q => {
      add(poly([[x + q, y - 3], [x + q + 13, y - 3], [x + q + 13, y + 7], [x + q, y + 7]]), r.light ? 'lamp' : 'dark', { w: 1.8 });
      add(r.light ? `M${x + q + 6.5} ${y - 3}v10` : `M${x + q - 2} ${y - 4}l17 12M${x + q - 2} ${y + 8}l17 -12`, 'none', { w: 1.8 });
    });
    if (!r.structure) add(`M${x - 32} ${y - 14}l8 8l-4 6l6 8`, 'none', { w: 2.2 });
    add(`M${x - 10} ${y + 14}v-10a5 5 0 0 1 10 0v10Z`, 'door', { w: 1.8 });
    if (r.door) add(poly([[x - 12, y + 14], [x + 2, y + 14], [x + 14, y + 25], [x - 24, y + 25]]), 'sand');
    else add(`M${x - 14} ${y + 6}l18 4`, 'none', { s: 'wood', w: 3 });
  };

  ['tes', 'lan', 'gat', 'sig', 'ass', 'hal', 'que', 'wrk', 'arc', 'fld'].forEach(id => {
    if (!AT[id] || !place[id]) return;
    const [x, y] = AT[id], st = place[id].state;
    let top = FLAG[id];
    if (id === 'hal') top = [0, hall(x, y) - y];
    else if (id === 'tes') test(x, y);
    else if (st === 'empty') return house(x - 4, y + 10, 34, 20, 'ghost', 'ghost2', 'ghost', { dash: '4 5', op: 0.7, nodoor: true });
    else B[id](x, y);
    if (st === 'started') scaffold(x, y);
    if (st === 'finished') flag(x + top[0], y + top[1]);
  });

  // The 24 learners: people of different looks, heights and ways of getting about. None is marked as part of a group.
  const OFF = [[-44, 13], [-36, 20], [40, 14], [32, 21], [-26, 24], [24, 25], [47, 5], [-49, 4]];
  const TOPS = ['plum', 'teal', 'rust', 'moss', 'gold', 'sky'];
  const seen = {};
  (view.learners || []).forEach((id, i) => {
    if (!AT[id]) return;
    const k = seen[id] = (seen[id] || 0) + 1, o = OFF[(k - 1) % 8], j = Math.floor((k - 1) / 8) * 6;
    const x = AT[id][0] + o[0] + j, y = AT[id][1] + o[1] - j;
    const tall = 6 + (i * 5) % 4, skin = 'skin' + (i * 5) % 6, hair = 'hair' + (i * 7) % 4, top = TOPS[(i * 7 + 2) % 6], style = (i * 3) % 5;
    const wheel = i === 9 || i === 22;
    const hy = wheel ? y - 9 : y - tall - 6;
    if (wheel) { add(ell(x - 1, y - 3.5, 4, 4), 'none', { w: 1.6 }); add(`M${x - 5} ${y - 5}h8v-5`, 'none', { w: 1.4 }); }
    add(`M${x - 4.5} ${wheel ? y - 4 : y}v${wheel ? -1 : -tall + 4.5}a4.5 4.5 0 0 1 9 0v${wheel ? 1 : tall - 4.5}Z`, top, { w: 1.5 });
    if (style === 1) add(`M${x - 4.6} ${hy + 4}v-4.5a4.6 4.6 0 0 1 9.2 0v4.5Z`, hair, { w: 1.3 }); // long hair behind
    add(ell(x, hy, 3.8, 4), skin, { w: 1.4 });
    if (style === 0 || style === 1) add(`M${x - 3.8} ${hy - 0.5}a3.8 4 0 0 1 7.6 0q-3.8 -1.6 -7.6 0Z`, hair, { w: 1.2 });
    if (style === 2) { add(`M${x - 3.8} ${hy - 0.5}a3.8 4 0 0 1 7.6 0q-3.8 -1.6 -7.6 0Z`, hair, { w: 1.2 }); add(ell(x, hy - 5.2, 2, 1.8), hair, { w: 1.2 }); }
    if (style === 3) add(`M${x - 4.4} ${hy}a2 2 0 0 1 1.6 -3a2 2 0 0 1 2.8 -1.6a2 2 0 0 1 2.8 1.6a2 2 0 0 1 1.6 3q-4.4 -1.6 -8.8 0Z`, hair, { w: 1.2 });
  });

  // Targets: the hex is the touch area (about 80 by 70 CSS px on a 360 px phone), with a visible name.
  const state = { empty: 'UI-STATE-1', started: 'UI-STATE-2', finished: 'UI-STATE-3' };
  // Each name pill starts with a state mark: an empty ring, a half-filled ring, or a filled ring with a tick.
  const tags = view.places.filter(p => AT[p.id]).map(p => ({ p, x: AT[p.id][0], y: AT[p.id][1], w: Math.round(p.name.length * 8.6 + 44) }));
  // Names on one row must not overlap: push neighbours apart and keep them inside the map.
  [...new Set(tags.map(t => t.y))].forEach(y => {
    const row = tags.filter(t => t.y === y).sort((a, b) => a.x - b.x);
    row.forEach((t, i) => { t.x = Math.max(t.x, 4 + t.w / 2, i ? row[i - 1].x + row[i - 1].w / 2 + 4 + t.w / 2 : 0); });
    for (let i = row.length - 1; i >= 0; i--) row[i].x = Math.min(row[i].x, 460 - row[i].w / 2, i < row.length - 1 ? row[i + 1].x - row[i + 1].w / 2 - 4 - row[i].w / 2 : 460);
  });
  const labels = tags.map(({ p, x: lx, w }) => {
    const [x, y] = AT[p.id], big = p.id === 'hal' || p.id === 'tes', yy = y + 28, ix = R(lx - w / 2 + 16), iy = yy + 13.5;
    const fg = big ? 'bigtext' : 'pilltext', bg = big ? 'big' : 'pill';
    const week = fill(ui[/[–-]/.test(p.week) ? 'UI-WEEK-2' : 'UI-WEEK-1'], { n: p.week });
    const spoken = fill(ui['UI-MAP-2'], { place: p.name, week, state: ui[state[p.state]] || '' });
    const mark = p.state === 'finished'
      ? `<path d="${ell(ix, iy, 7, 7)}" class="f-${fg}" stroke="none"/><path d="M${R(ix - 3.5)} ${iy}l2.5 2.8l4.5 -5.3" fill="none" class="s-${bg}" stroke-width="2.2"/>`
      : `<path d="${ell(ix, iy, 6, 6)}" fill="none" class="s-${fg}" stroke-width="2"/>` +
        (p.state === 'started' ? `<path d="M${ix} ${iy - 6}a6 6 0 0 1 0 12Z" class="f-${fg}" stroke="none"/>` : '');
    return `<a tabindex="0" role="button" data-place="${esc(p.id)}" aria-label="${esc(spoken)}"${p.current ? ' aria-current="location"' : ''}>` +
      `<path class="ring" d="${poly(hex(x, y, 0.95))}" fill="transparent" stroke="none"/>` +
      `<rect x="${R(lx - w / 2)}" y="${yy}" width="${w}" height="27" rx="13.5" class="f-${bg}" stroke-width="1.6"/>${mark}` +
      `<text x="${R(ix + 13)}" y="${yy + 19}" font-size="17" font-weight="600" class="f-${fg}" stroke="none">${esc(p.name)}</text></a>`;
  }).join('');

  return `<svg class="tw-map" viewBox="0 18 464 640" role="group" aria-label="${esc(ui['UI-MAP-1'] || '')}" font-family="system-ui,-apple-system,'Segoe UI',sans-serif">` +
    `<style>${STYLE}</style><g class="s-ink" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${out.join('')}</g>` +
    `<g class="s-ink" stroke-linejoin="round">${labels}</g></svg>`;
}

const WHO = ['scholar', 'scout', 'tinker'], MOODS = ['rest', 'walk', 'wave', 'beckon'];
export function drawCompanion(who, mood) {
  return WHO.includes(who) && MOODS.includes(mood) ? illustrations[who + mood] : '';
}
