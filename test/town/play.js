// Drives the rules the way a student would, one action at a time. Shared by the engine and route tests.
import { load, loadContent, deepFreeze, index } from './helpers.js';

export const engine = await load('moodle-blocks/town/engine.js', 'town-mechanics');
export const content = loadContent();
const { pieceIds } = index(content);

/** Applies actions in order, freezing each state and action so any change in place throws. */
export function play(state, ...actions) {
  let s = deepFreeze(state);
  for (const a of actions) s = deepFreeze(engine.reduce(content, s, deepFreeze(a)));
  return s;
}
export const fresh = () => deepFreeze(engine.emptyState());
export const view = s => engine.view(content, s);
export const stateOf = (s, id) => view(s).places.find(p => p.id === id).state;
export const hoursTo = list => list.flatMap((h, floor) => Array.from({ length: h }, () => ({ type: 'hours', floor, by: 1 })));
export const writeAll = (ids, text = id => `My ${id} piece`) => ids.map(piece => ({ type: 'write', piece, text: text(piece) }));
export const floorsAll = () => [0, 1, 2, 3, 4].map(floor => ({ type: 'floor', floor, text: `Floor line ${floor + 1}` }));

/** The prototype's Finished sample (views/README.md). */
export const finishedActions = () => [
  ...writeAll(pieceIds), ...floorsAll(), ...hoursTo([1, 1, 2, 3, 3]),
  ...['works', 'change', 'works', 'works', 'works'].map((mark, floor) => ({ type: 'walk', floor, mark })),
  { type: 'join', id: 'ASS-J1', cracked: true }, { type: 'join', id: 'ASS-J2', cracked: false },
  { type: 'join', id: 'ASS-J3', cracked: false }, { type: 'join', id: 'ASS-J4', cracked: true },
  ...['S1', 'S2', 'S5'].map(s => ({ type: 'sort', id: `GAT-${s}`, opens: true })),
  ...['S3', 'S4'].map(s => ({ type: 'sort', id: `GAT-${s}`, opens: false })),
  { type: 'visit', place: 'tes' },
];
