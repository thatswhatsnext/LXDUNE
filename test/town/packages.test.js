// The two SCORM packages in generate/town-sync/ (town-moodle), against contracts section 7.
// The sandpit must carry exactly the current repo files, so a package built before a later change fails here
// (rebuild with node generate/town-sync/build.mjs). The normal package must load the town from the live site.
// Needs the unzip command, as the build needs zip.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { root, readText } from './helpers.js';

const P = 'generate/town-sync (town-moodle)';
const LIVE = 'https://thatswhatsnext.github.io/LXDUNE/';
const zipPath = name => new URL(`generate/town-sync/${name}`, root).pathname;
const entries = name => execFileSync('unzip', ['-Z1', zipPath(name)], { encoding: 'utf8' }).split('\n').filter(Boolean);
const entry = (name, file) => execFileSync('unzip', ['-p', zipPath(name), file], { maxBuffer: 1 << 26 });
const repo = rel => readFileSync(new URL(rel, root));

/** The files the town needs at run time: what the launcher loads, and everything those modules import. */
function runtimeFiles() {
  const launcher = readText('generate/town-sync/package/launch.js');
  const start = [...launcher.matchAll(/(?:json|at)\(\s*'([^']+\.(?:js|css|json))'\s*\)/g)].map(m => m[1]);
  assert.ok(start.length >= 5, `could not read the files launch.js loads (found ${start})`);
  const seen = new Set();
  const visit = rel => {
    if (seen.has(rel)) return;
    seen.add(rel);
    if (!rel.endsWith('.js')) return;
    for (const m of readText(rel).matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)) {
      visit(new URL(m[1] ?? m[2], new URL(rel, 'file:///')).pathname.slice(1));
    }
  };
  start.forEach(visit);
  return [...seen].sort();
}

/** The zip's copy of a package template, with the build's placeholder filled in. Returns the filled value. */
function filled(zipText, template, marker) {
  const [before, after] = template.split(marker);
  assert.equal(template.split(marker).length, 2, `the template lost its ${marker} marker`);
  assert.ok(zipText.startsWith(before) && zipText.endsWith(after), 'the package copy differs from the template: rebuild the package');
  return zipText.slice(before.length, zipText.length - after.length);
}

function checkManifest(name) {
  const files = entries(name);
  const manifest = entry(name, 'imsmanifest.xml').toString();
  const listed = [...manifest.matchAll(/<file href="([^"]+)"/g)].map(m => m[1]).sort();
  assert.deepEqual(listed, files.filter(f => f !== 'imsmanifest.xml').sort(), `${name}: the manifest does not list exactly the files in the package`);
  assert.match(manifest, /<schemaversion>1\.2<\/schemaversion>/);
  assert.match(manifest, /href="index\.html"/);
}

for (const name of ['town.zip', 'town-sandpit.zip']) {
  test(`${P}: ${name} exists, and its launcher and page match the current templates`, () => {
    assert.ok(existsSync(zipPath(name)), `${name} is missing`);
    checkManifest(name);
    const title = filled(entry(name, 'index.html').toString(), readText('generate/town-sync/package/index.html'), '__TITLE__');
    const content = JSON.parse(readText('config/town/EDSE358.json'));
    assert.ok(title.includes(content.interface['UI-TITLE']), `${name}: the page title is not UI-TITLE`);
  });
}

test(`${P}: town.zip loads the town from the live site and carries nothing else`, () => {
  assert.deepEqual(entries('town.zip').sort(), ['imsmanifest.xml', 'index.html', 'launch.js']);
  const base = filled(entry('town.zip', 'launch.js').toString(), readText('generate/town-sync/package/launch.js'), "'__FILES__'");
  assert.equal(JSON.parse(base), LIVE, 'town.zip does not point at the live site');
});

test(`${P}: town-sandpit.zip carries exactly the town's current files, byte for byte`, () => {
  const base = filled(entry('town-sandpit.zip', 'launch.js').toString(), readText('generate/town-sync/package/launch.js'), "'__FILES__'");
  assert.equal(JSON.parse(base), './', 'the sandpit launcher does not load its own files');
  const carried = entries('town-sandpit.zip').filter(f => !['imsmanifest.xml', 'index.html', 'launch.js'].includes(f)).sort();
  assert.deepEqual(carried, runtimeFiles(), 'the sandpit does not carry exactly the files the town loads');
  const stale = carried.filter(f => !entry('town-sandpit.zip', f).equals(repo(f)));
  assert.deepEqual(stale, [], `the sandpit holds old copies of ${stale.join(', ')}: rebuild with node generate/town-sync/build.mjs`);
});

// Contracts section 7, "If the town's files fail to load": launch.js carries UI-LOAD-1 itself, because the
// content file may be what failed. Both zips' launch.js equal this template apart from __FILES__ (checked above).
test(`${P}: launch.js carries the failed-load text, equal to interface.UI-LOAD-1`, () => {
  const text = JSON.parse(readText('config/town/EDSE358.json')).interface?.['UI-LOAD-1'];
  assert.ok(text, 'config/town/EDSE358.json (town-content) has no interface.UI-LOAD-1');
  assert.ok(readText('generate/town-sync/package/launch.js').includes(text),
    'generate/town-sync/package/launch.js (town-moodle) does not carry interface.UI-LOAD-1 word for word');
});
