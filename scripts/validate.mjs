import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkBuiltins } from './check-builtins.mjs';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const API_RE = /^\^?\d+(?:\.\d+)?$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
const ALLOWED_TGZ_HOSTS = new Set([
  'github.com',
  'release-assets.githubusercontent.com',
  'objects.githubusercontent.com'
]);

function assertHttps(value, label) {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  const u = new URL(value);
  assert.equal(u.protocol, 'https:', `${label} must use https://`);
  assert.equal(u.username, '', `${label} must not embed credentials`);
  assert.equal(u.password, '', `${label} must not embed credentials`);
  return u;
}

function assertValidPinning(entry, tier) {
  const hasTgz = entry.tgzUrl != null;
  const hasSha = entry.sha256 != null;
  if (tier === 'verified') {
    assert.ok(typeof entry.version === 'string' && entry.version.trim() && entry.version.length <= 64, 'verified manifest requires version');
    assert.ok(hasTgz, 'verified manifest requires tgzUrl');
    assert.ok(hasSha, 'verified manifest requires sha256');
  } else if (hasTgz || hasSha) {
    assert.ok(hasTgz && hasSha, 'community manifest setting either tgzUrl or sha256 must set both');
  }
  if (entry.version != null) {
    assert.ok(typeof entry.version === 'string' && entry.version.trim() && entry.version.length <= 64, 'invalid version');
  }
  if (hasTgz) {
    const u = assertHttps(entry.tgzUrl, 'tgzUrl');
    assert.ok(ALLOWED_TGZ_HOSTS.has(u.hostname.toLowerCase()), `tgzUrl host not allowed: ${u.hostname}`);
    assert.ok(u.pathname.toLowerCase().endsWith('.tgz'), 'tgzUrl must end with .tgz');
  }
  if (hasSha) {
    assert.match(entry.sha256 ?? '', SHA256_RE, `invalid sha256 (must be 64 lowercase hex chars): ${entry.sha256}`);
  }
}

function validateManifest(entry, expectedDirId = null, expectedTier = null) {
  assert.ok(entry && typeof entry === 'object' && !Array.isArray(entry), 'manifest must be an object');
  assert.match(entry.id ?? '', ID_RE, `invalid id: ${entry.id}`);
  if (expectedDirId) assert.equal(entry.id, expectedDirId, 'manifest.id must match directory name');
  assert.ok(typeof entry.name === 'string' && entry.name.trim() && entry.name.length <= 80, 'invalid name');
  assert.ok(typeof entry.summary === 'string' && entry.summary.trim() && entry.summary.length <= 240, 'invalid summary');
  assert.ok(['verified', 'community'].includes(entry.tier), `invalid tier: ${entry.tier}`);
  if (expectedTier) assert.equal(entry.tier, expectedTier, `manifest.tier must be ${expectedTier} inside ${expectedTier}/`);
  assert.ok(typeof entry.category === 'string' && entry.category.trim() && entry.category.length <= 32, 'invalid category');
  assert.ok(typeof entry.author === 'string' && entry.author.trim() && entry.author.length <= 80, 'invalid author');
  assert.match(entry.repo ?? '', REPO_RE, `invalid repo: ${entry.repo}`);
  assertHttps(entry.repoUrl, 'repoUrl');
  assertHttps(entry.installUrl, 'installUrl');
  if (entry.readmeUrl != null) assertHttps(entry.readmeUrl, 'readmeUrl');
  assertValidPinning(entry, expectedTier ?? entry.tier);
  assert.match(entry.api ?? '', API_RE, `invalid api range: ${entry.api}`);
}

for (const requiredFile of ['README.md', 'builtin/README.md', 'builtin/released.json', 'verified/README.md', 'community/README.md', 'blocked.json']) {
  assert.equal(existsSync(join(ROOT, requiredFile)), true, `missing ${requiredFile}`);
}
assert.equal(existsSync(join(ROOT, 'plugins')), false, 'legacy plugins/ directory must not exist; use verified/ or community/');

checkBuiltins(
  JSON.parse(readFileSync(join(ROOT, 'builtin/released.json'), 'utf8')),
  readFileSync(join(ROOT, 'README.md'), 'utf8'),
  readFileSync(join(ROOT, 'builtin/README.md'), 'utf8')
);
const blockedList = JSON.parse(readFileSync(join(ROOT, 'blocked.json'), 'utf8'));
assert.ok(Array.isArray(blockedList), 'blocked.json must be an array');
const blockedIds = new Set();
for (const item of blockedList) {
  assert.ok(item && typeof item === 'object' && !Array.isArray(item), 'blocked item must be an object');
  assert.match(item.id ?? '', ID_RE, `invalid blocked id: ${item.id}`);
  assert.ok(typeof item.reason === 'string' && item.reason.trim() && item.reason.length <= 240, `invalid blocked reason for ${item.id}`);
  assert.equal(blockedIds.has(item.id), false, `duplicate id in blocked.json: ${item.id}`);
  blockedIds.add(item.id);
}

const registry = JSON.parse(readFileSync(join(ROOT, 'registry.json'), 'utf8'));
assert.equal(registry.version, 1, 'registry.version must be 1');
assert.ok(Array.isArray(registry.verified), 'registry.verified must be an array');
assert.ok(Array.isArray(registry.community), 'registry.community must be an array');
assert.deepEqual(registry.blocked ?? [], blockedList, 'registry.json blocked list must match blocked.json');

const seenIds = new Set();
const registryByTier = {
  verified: new Map(),
  community: new Map()
};

for (const tier of ['verified', 'community']) {
  for (const entry of registry[tier]) {
    validateManifest(entry, null, tier);
    assert.equal(blockedIds.has(entry.id), false, `blocked plugin ${entry.id} must not stay in registry.${tier}`);
    assert.equal(seenIds.has(entry.id), false, `duplicate id in registry: ${entry.id}`);
    seenIds.add(entry.id);
    registryByTier[tier].set(entry.id, entry);
  }
}

function validateTierDirectory(tier) {
  const tierDir = join(ROOT, tier);
  const dirs = readdirSync(tierDir, { withFileTypes: true }).filter(d => d.isDirectory());
  for (const dir of dirs) {
    const folder = join(tierDir, dir.name);
    const manifestPath = join(folder, 'manifest.json');
    const readmePath = join(folder, 'README.md');
    assert.equal(existsSync(manifestPath), true, `missing ${tier}/${dir.name}/manifest.json`);
    assert.equal(existsSync(readmePath), true, `missing ${tier}/${dir.name}/README.md`);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    validateManifest(manifest, dir.name, tier);
    assert.equal(blockedIds.has(manifest.id), false, `blocked plugin ${manifest.id} must be removed from ${tier}/`);
    assert.deepEqual(
      registryByTier[tier].get(manifest.id),
      manifest,
      `registry.json.${tier} entry for ${manifest.id} must match ${tier}/${dir.name}/manifest.json`
    );
  }
  assert.equal(dirs.length, registryByTier[tier].size, `every registry.${tier} entry must have a ${tier}/<id>/ directory`);
  return dirs;
}

const verifiedDirs = validateTierDirectory('verified');
const communityDirs = validateTierDirectory('community');

const tagged = JSON.parse(readFileSync(join(ROOT, 'tagged.json'), 'utf8'));
assert.equal(tagged.version, 1);
assert.ok(Array.isArray(tagged.plugins));

const total = verifiedDirs.length + communityDirs.length;
console.log(`Validated ${total} plugin(s) cleanly (${verifiedDirs.length} verified, ${communityDirs.length} community).`);
