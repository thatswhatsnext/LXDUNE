// Shared by the town tests. Each module is loaded with the name of its owner, so a failure says who fixes it.
import { readFileSync, existsSync } from 'node:fs';
import { interfaceRows } from '../../scripts/validate-town.js';

export const root = new URL('../../', import.meta.url);
export const readText = rel => readFileSync(new URL(rel, root), 'utf8');
export const readJson = rel => JSON.parse(readText(rel));

/** Imports a town module, or throws naming the file, its owner and when it is expected. */
export async function load(rel, owner, stage) {
  const url = new URL(rel, root);
  if (!existsSync(url)) throw new Error(`${rel} (${owner}) does not exist yet${stage ? `; expected in ${stage}` : ''}`);
  return import(url.href);
}

/** The content file, or a clear failure naming its owner. */
export function loadContent() {
  const rel = 'config/town/EDSE358.json';
  if (!existsSync(new URL(rel, root))) throw new Error(`${rel} (town-content) does not exist yet`);
  return deepFreeze(readJson(rel));
}

/** What the content file should be, built from the approved files and contract section 2. For checking the checker. */
export function expectedContent() {
  const approved = readJson('docs/handoffs/town/approved-wording.json');
  const weekKeys = { arc: ['1'], fld: ['2'], que: ['3'], wrk: ['4'], hal: ['5'], sig: ['5'], ass: ['6'], gat: ['7'], lan: ['8'], tes: ['9', '10', '11'] };
  return {
    unit: 'EDSE358',
    version: 1,
    ...approved,
    places: approved.places.map(p => ({ ...p, weekKeys: weekKeys[p.id] })),
    interface: interfaceRows(readText('docs/handoffs/town/interface-text.md')),
  };
}

export function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

/** Fills {placeholders} the way the contract describes. */
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));

/** A word no real student would type. Searched for in anything that leaves the browser. */
export const MARKER = 'QUOKKAMARKER7731';

/** Content lookups by contract, not by engine code. */
export function index(content) {
  const places = content.places;
  const pieceIds = places.flatMap(p => p.pieces.map(x => x.id));
  const placeOfPiece = Object.fromEntries(places.flatMap(p => p.pieces.map(x => [x.id, p.id])));
  return { places, placeIds: places.map(p => p.id), pieceIds, placeOfPiece, byId: Object.fromEntries(places.map(p => [p.id, p])) };
}
