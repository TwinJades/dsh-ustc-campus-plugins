import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const API_RE = /^\^?\d+(?:\.\d+)?$/;

function assertHttps(value, label) {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  const u = new URL(value);
  assert.equal(u.protocol, 'https:', `${label} must use https://`);
  assert.equal(u.username, '', `${label} must not embed credentials`);
  assert.equal(u.password, '', `${label} must not embed credentials`);
}

function validateManifest(entry, expectedDirId = null) {
  assert.ok(entry && typeof entry === 'object' && !Array.isArray(entry), 'manifest must be an object');
  assert.match(entry.id ?? '', ID_RE, `invalid id: ${entry.id}`);
  if (expectedDirId) assert.equal(entry.id, expectedDirId, 'manifest.id must match directory name');
  assert.ok(typeof entry.name === 'string' && entry.name.trim() && entry.name.length <= 80, 'invalid name');
  assert.ok(typeof entry.summary === 'string' && entry.summary.trim() && entry.summary.length <= 240, 'invalid summary');
  assert.ok(['verified', 'community'].includes(entry.tier), `invalid tier: ${entry.tier}`);
  assert.ok(typeof entry.category === 'string' && entry.category.trim() && entry.category.length <= 32, 'invalid category');
  assert.ok(typeof entry.author === 'string' && entry.author.trim() && entry.author.length <= 80, 'invalid author');
  assert.match(entry.repo ?? '', REPO_RE, `invalid repo: ${entry.repo}`);
  assertHttps(entry.repoUrl, 'repoUrl');
  assertHttps(entry.installUrl, 'installUrl');
  if (entry.readmeUrl != null) assertHttps(entry.readmeUrl, 'readmeUrl');
  assert.match(entry.api ?? '', API_RE, `invalid api range: ${entry.api}`);
}

const registry = JSON.parse(readFileSync(join(ROOT, 'registry.json'), 'utf8'));
assert.equal(registry.version, 1, 'registry.version must be 1');
assert.ok(Array.isArray(registry.verified), 'registry.verified must be an array');
assert.ok(Array.isArray(registry.community), 'registry.community must be an array');

const seenIds = new Set();
const registryById = new Map();
for (const entry of registry.verified) {
  validateManifest(entry);
  assert.equal(entry.tier, 'verified');
  assert.equal(seenIds.has(entry.id), false, `duplicate id in registry: ${entry.id}`);
  seenIds.add(entry.id);
  registryById.set(entry.id, entry);
}
for (const entry of registry.community) {
  validateManifest(entry);
  assert.equal(entry.tier, 'community');
  assert.equal(seenIds.has(entry.id), false, `duplicate id in registry: ${entry.id}`);
  seenIds.add(entry.id);
  registryById.set(entry.id, entry);
}

const pluginDirs = readdirSync(join(ROOT, 'plugins'), { withFileTypes: true }).filter(d => d.isDirectory());
for (const dir of pluginDirs) {
  const folder = join(ROOT, 'plugins', dir.name);
  const manifestPath = join(folder, 'manifest.json');
  const readmePath = join(folder, 'README.md');
  assert.equal(existsSync(manifestPath), true, `missing ${dir.name}/manifest.json`);
  assert.equal(existsSync(readmePath), true, `missing ${dir.name}/README.md`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  validateManifest(manifest, dir.name);
  assert.deepEqual(registryById.get(manifest.id), manifest, `registry.json entry for ${manifest.id} must match plugins/${dir.name}/manifest.json`);
}
assert.equal(pluginDirs.length, registryById.size, 'every registry entry must have a plugins/<id>/ directory');

const tagged = JSON.parse(readFileSync(join(ROOT, 'tagged.json'), 'utf8'));
assert.equal(tagged.version, 1);
assert.ok(Array.isArray(tagged.plugins));

console.log(`Validated ${pluginDirs.length} plugin(s) cleanly.`);
