import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const TOPIC = 'dsh-ustc-campus-plugin';
const EXCLUDED = new Set(['twinjades/dsh-ustc-campus', 'twinjades/dsh-ustc-campus-plugins']);

const registry = JSON.parse(readFileSync(join(ROOT, 'registry.json'), 'utf8'));
for (const entry of [...(registry.verified ?? []), ...(registry.community ?? [])]) {
  if (entry?.repo) EXCLUDED.add(entry.repo.toLowerCase());
}

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'dsh-ustc-campus-plugins-indexer'
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const searchRes = await fetch(
  `https://api.github.com/search/repositories?q=${encodeURIComponent(`topic:${TOPIC}`)}&sort=updated&per_page=50`,
  { headers }
);
if (!searchRes.ok) {
  throw new Error(`GitHub search failed: HTTP ${searchRes.status}`);
}
const searchData = await searchRes.json();
const plugins = [];

for (const repo of searchData.items ?? []) {
  const fullName = repo?.full_name;
  if (!fullName || EXCLUDED.has(fullName.toLowerCase()) || repo.archived || repo.private) continue;
  let pkg = null;
  try {
    const rawRes = await fetch(`https://raw.githubusercontent.com/${fullName}/${repo.default_branch || 'main'}/package.json`, { headers });
    if (rawRes.ok) pkg = await rawRes.json();
  } catch {
    /* package.json optional for discovery */
  }
  plugins.push({
    id: typeof pkg?.name === 'string' && /^[a-z0-9][a-z0-9-]{1,47}$/.test(pkg.name) ? pkg.name : repo.name.toLowerCase(),
    name: repo.name,
    summary: pkg?.description || repo.description || '',
    repo: fullName,
    repoUrl: repo.html_url,
    installUrl: repo.html_url,
    author: repo.owner?.login ?? '',
    stars: repo.stargazers_count ?? 0,
    version: typeof pkg?.version === 'string' ? pkg.version : undefined
  });
}

writeFileSync(join(ROOT, 'tagged.json'), `${JSON.stringify({
  version: 1,
  generated: new Date().toISOString(),
  plugins
}, null, 2)}\n`, 'utf8');
console.log(`Indexed ${plugins.length} topic-discovered plugin(s).`);
