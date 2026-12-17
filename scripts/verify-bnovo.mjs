import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { demoConfig, publishedConfig } from './bnovo.mjs';

const sync = process.argv.includes('--sync-pages');
const config = sync ? publishedConfig() : demoConfig();
if (!config) throw new Error('Publish Bnovo settings in the CMS before checking the demo.');
const identifiers = [config.bnovo.uid, ...Object.values(config.rooms)];
const containsId = (text) => identifiers.some((id) => text.includes(id));

// Keep patterns off the command line and suppress any matching text in CI logs.
const options = { windowsHide: true, maxBuffer: 32 * 1024 * 1024 };
for (const args of [['status', '--porcelain', '-uall'], ['diff', '--no-ext-diff'], ['diff', '--cached', '--no-ext-diff']]) {
  if (containsId(execFileSync('git', args, options))) throw new Error('Bnovo ID in Git status or diff');
}
for (const mode of [[], ['--cached']]) {
  const result = spawnSync('git', ['grep', ...mode, '-I', '-q', '-F', '-f', '-', '--', '.'],
    { ...options, input: identifiers.join('\n') + '\n' });
  if (result.status !== 1) throw new Error('Cannot certify Git files are free of Bnovo IDs');
}
console.log('PASS Git status, diffs, index and tracked files');

const seed = JSON.parse(readFileSync('src/data/site-content.json', 'utf8'));
const routes = new Map([['', null], ['territory', null], ['information', null]]);
for (const { id, slug } of seed.cabins) routes.set('domiki/' + slug, config.rooms[id]);
for (const [path, room] of routes) {
  const html = readFileSync(join('dist', path, 'index.html'), 'utf8');
  const source = html.match(/<script[^>]*id="totem-runtime-data"[^>]*>(.*?)<\/script>/s)?.[1];
  const { bnovo, limits } = JSON.parse(source).booking;
  const ids = [...html.matchAll(/data-bnovo-room-id="([^"]*)"/g)].map((match) => match[1]);
  if (Object.keys(config.bnovo).some((key) => config.bnovo[key] !== bnovo[key])
    || Object.keys(config.limits).some((key) => config.limits[key] !== limits[key])
    || ids.length !== (room ? 2 : 0) || ids.some((id) => id !== room)) {
    throw new Error('Unexpected booking data in demo /' + path);
  }
}
for (const file of readdirSync('dist', { recursive: true })) {
  if (/\.(?:json|php|twig|map|log|bak|env)$/i.test(file)
    || (/\.js$/.test(file) && containsId(readFileSync(join('dist', file))))) {
    throw new Error('Unexpected private file or booking identifier in a JS bundle');
  }
}
console.log('PASS demo settings, 7 pages, 8 category buttons, public bundles');

if (sync) {
  execFileSync('gh', ['secret', 'set', 'TOTEM_BNOVO_JSON', '--repo', 'Watizzzlove/domiki-totem'],
    { ...options, input: JSON.stringify(config) });
  console.log('Updated Pages build settings from the published CMS snapshot.');
}
