// Builds the town's two SCORM 1.2 packages. Run from anywhere: node generate/town-sync/build.mjs
//   town.zip          loads the town from the live site (works once the town is released to main)
//   town-sandpit.zip  carries every file inside it, so Steve can test in Moodle before release
// Needs the `zip` command, as generate/studio-sync/build.sh does.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, mkdtempSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FACTS } from '../../moodle-blocks/town/store.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const LIVE = 'https://thatswhatsnext.github.io/LXDUNE/';
const content = JSON.parse(readFileSync(join(root, 'config/town/EDSE358.json'), 'utf8'));

// store.js keeps a fixed list of facts, one Moodle entry each. It must match the content exactly.
const expected = [
  'companion', 'place', 'hours',
  ...content.places.filter(p => p.choices?.length).map(p => `choices.${p.id}`),
  ...[0, 1, 2, 3, 4].map(i => `walk.${i}`),
  ...content.places.flatMap(p => (p.joins ?? []).map(j => `joins.${j.id}`)),
  ...content.places.flatMap(p => (p.sort ?? []).map(s => `sort.${s.id}`)),
  ...content.places.flatMap(p => p.pieces.map(x => `written.${x.id}`)),
  ...[0, 1, 2, 3, 4].map(i => `floorsWritten.${i}`),
  ...content.places.map(p => `visited.${p.id}`),
];
if ([...FACTS].sort().join() !== [...expected].sort().join()) {
  throw new Error(`store.js FACTS do not match config/town/EDSE358.json.\n store: ${FACTS}\n content: ${expected}`);
}

const SANDPIT_FILES = [
  'moodle-blocks/town/engine.js', 'moodle-blocks/town/art.js', 'moodle-blocks/town/store.js',
  'moodle-blocks/town/links.js', 'moodle-blocks/town/town.js', 'moodle-blocks/town/town.css',
  'moodle-blocks/town/games.js', 'moodle-blocks/town/games.css', 'config/town/EDSE358-games.json',
  'moodle-blocks/studio-journey/illustrations.js', 'config/town/EDSE358.json', 'config/units/EDSE358.json',
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const title = content.interface['UI-TITLE'];

function manifest(id, files) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${id}" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
<metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
<organizations default="T"><organization identifier="T"><title>${esc(title)}</title><item identifier="T1" identifierref="R"><title>${esc(title)}</title></item></organization></organizations>
<resources><resource identifier="R" type="webcontent" adlcp:scormtype="sco" href="index.html">${files.map(f => `<file href="${f}"/>`).join('')}</resource></resources>
</manifest>
`;
}

function build(name, id, files, carried) {
  const dir = mkdtempSync(join(tmpdir(), 'town-package-'));
  try {
    const launch = readFileSync(join(here, 'package/launch.js'), 'utf8');
    if (!launch.includes("'__FILES__'")) throw new Error('launch.js lost its __FILES__ marker');
    writeFileSync(join(dir, 'launch.js'), launch.replace("'__FILES__'", JSON.stringify(files)));
    writeFileSync(join(dir, 'index.html'), readFileSync(join(here, 'package/index.html'), 'utf8').replace('__TITLE__', esc(title)));
    for (const f of carried) { mkdirSync(join(dir, dirname(f)), { recursive: true }); copyFileSync(join(root, f), join(dir, f)); }
    const all = ['index.html', 'launch.js', ...carried];
    writeFileSync(join(dir, 'imsmanifest.xml'), manifest(id, all));
    const out = join(here, name);
    rmSync(out, { force: true });
    execFileSync('zip', ['-q', '-X', out, 'imsmanifest.xml', ...all], { cwd: dir });
    execFileSync('unzip', ['-tq', out]);
    console.log(`Built generate/town-sync/${name}: ${all.length} files${files === LIVE ? `, loading the town from ${LIVE}` : ', every file inside'}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

execFileSync(process.execPath, ['--check', join(here, 'package/launch.js')]);
build('town.zip', 'EDSE358_TOWN', LIVE, []);
const missing = SANDPIT_FILES.filter(f => !existsSync(join(root, f)));
if (missing.length) {
  console.error(`Sandpit package not built: missing ${missing.join(', ')} (town.js and town.css belong to town-interface).`);
  process.exitCode = 1;
} else {
  build('town-sandpit.zip', 'EDSE358_TOWN_SANDPIT', './', SANDPIT_FILES);
}
