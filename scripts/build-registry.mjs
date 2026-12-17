import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

function readTier(tier) {
  const tierDir = join(ROOT, tier);
  if (!existsSync(tierDir)) return [];
  const subdirs = readdirSync(tierDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));

  const items = [];
  for (const dir of subdirs) {
    const manifestPath = join(tierDir, dir.name, 'manifest.json');
    if (!existsSync(manifestPath)) {
      throw new Error(`Missing manifest.json in ${tier}/${dir.name}/`);
    }
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    if (manifest.id !== dir.name) {
      throw new Error(`Manifest id "${manifest.id}" must match folder "${tier}/${dir.name}"`);
    }
    if (manifest.tier !== tier) {
      throw new Error(`Manifest tier "${manifest.tier}" in ${tier}/${dir.name} must equal "${tier}"`);
    }
    items.push(manifest);
  }
  return items;
}

function readBlocked() {
  const blockedPath = join(ROOT, 'blocked.json');
  if (!existsSync(blockedPath)) return [];
  const parsed = JSON.parse(readFileSync(blockedPath, 'utf8'));
  if (!Array.isArray(parsed)) {
    throw new Error('blocked.json must be a JSON array');
  }
  return parsed;
}

const registry = {
  version: 1,
  verified: readTier('verified'),
  community: readTier('community'),
  blocked: readBlocked()
};

writeFileSync(join(ROOT, 'registry.json'), `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
console.log(`Built registry.json cleanly (${registry.verified.length} verified, ${registry.community.length} community, ${registry.blocked.length} blocked).`);
