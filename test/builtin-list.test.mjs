import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkBuiltins } from '../scripts/check-builtins.mjs';
import './builtin-check.cases.mjs';

// Historical and hypothetical fixtures stay independent of the current market release.
const merged = ['materials-reviews', '也西书架与评课社区', '校务'];
function sample(split) {
  const version = split ? '1.0.0-test.10' : '1.0.0-beta.6';
  const modules = [
    ['agenda', '日程与本地待办', '日程'], ['feed', '校园资讯与推荐', '资讯'],
    ['academics', '教务与个人学业', '校务'], ['blackboard', 'Blackboard 课程作业', '日程', '校务'],
    ['youth', '青春科大第二课堂', '资讯', '校务'], ['library', '西区与高新图书馆', '校务'],
    ['transit', '校园班车时刻', '校务'],
    ...(split ? [['materials', '也西书架', '校务'], ['reviews', '评课社区', '校务']] : [merged]),
    ['campus-guides', '校园办事指南与网站导航', '校务', '对话']
  ].map(([id, name, ...entries]) => ({ id, name, entries }));
  const table = [
    '', `适用版本：\`v${version}\`，共 ${modules.length} 项`, '',
    '| 模块 | 能力摘要 | 对应入口 |', '| --- | --- | --- |',
    ...modules.map(m => `| ${m.name} <!-- id:${m.id} --> | ${m.name}简介 | ${m.entries.join(' / ')} |`)
  ].join('\n');
  return {
    'README.md': `## 一、内置模块（Builtin）\n${table}`,
    'builtin/README.md': `# 内置模块（Builtin）\n${table}`,
    'builtin/released.json': { version, modules }
  };
}

function plugin(tier) {
  const id = `sample-${tier}`;
  const repo = `tester/${id}`;
  const repoUrl = `https://github.com/${repo}`;
  return { id, name: '示例', summary: '外部插件', category: '工具', author: 'Tester',
    tier, repo, repoUrl, installUrl: repoUrl, api: '^1' };
}

function fixture(t, docs, mutate = () => {}) {
  const dir = mkdtempSync(fileURLToPath(new URL('./.tmp-builtin-list-', import.meta.url)));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const write = (file, value) => writeFileSync(join(dir, file), typeof value === 'string' ? value : JSON.stringify(value));
  for (const folder of ['scripts', 'builtin', 'verified', 'community']) mkdirSync(join(dir, folder));
  for (const script of ['validate.mjs', 'check-builtins.mjs', 'build-registry.mjs']) {
    copyFileSync(new URL(`../scripts/${script}`, import.meta.url), join(dir, 'scripts', script));
  }
  for (const [file, value] of Object.entries(docs)) write(file, value);
  const verified = { ...plugin('verified'), version: '1.0.0', sha256: 'a'.repeat(64),
    tgzUrl: 'https://github.com/tester/sample-verified/releases/download/v1.0.0/plugin.tgz' };
  const community = plugin('community');
  const blocked = [{ id: 'removed', reason: '已下架' }];
  mutate(verified, community, blocked);
  for (const entry of [verified, community]) {
    const folder = `${entry.tier}/${entry.id}`;
    mkdirSync(join(dir, folder));
    write(`${entry.tier}/README.md`, entry.tier);
    write(`${folder}/manifest.json`, entry);
    write(`${folder}/README.md`, entry.name);
  }
  write('blocked.json', blocked);
  write('registry.json', { version: 1, verified: [verified], community: [community], blocked });
  write('tagged.json', { version: 1, plugins: [] });
  return dir;
}

function run(dir, script = 'validate') {
  const result = spawnSync(process.execPath, [`scripts/${script}.mjs`], { cwd: dir, encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

for (const count of [9, 10]) {
  test(`${count} 项：构建与验证只统计外部插件，保留下架名单`, t => {
    const docs = sample(count === 10);
    const release = docs['builtin/released.json'];
    assert.deepEqual(checkBuiltins(release, docs['README.md'], docs['builtin/README.md']), { version: release.version, count });
    const dir = fixture(t, docs);
    const build = run(dir, 'build-registry');
    assert.equal(build.status, 0, build.stderr);
    const registry = JSON.parse(readFileSync(join(dir, 'registry.json'), 'utf8'));
    assert.equal(registry.version, 1);
    assert.deepEqual(registry.verified.map(m => m.id), ['sample-verified']);
    assert.deepEqual(registry.community.map(m => m.id), ['sample-community']);
    assert.deepEqual(registry.blocked, [{ id: 'removed', reason: '已下架' }]);
    const result = run(dir);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Validated 2 plugin\(s\) cleanly \(1 verified, 1 community\)\./);
  });
}

const oldRow = sample(false)['README.md'].split('\n').find(line => line.includes('id:materials-reviews'));
for (const file of ['README.md', 'builtin/README.md']) {
  for (const [label, id, change, detail] of [
    ['恢复合并行', 'materials-reviews', rows => [oldRow], /也西书架与评课社区/],
    ['旧合并名称', 'materials', ([a, b]) => [a.replace('也西书架', merged[1]), b], /也西书架与评课社区/],
    ['重复资料行', 'materials', ([a, b]) => [a, a, b], /重复/],
    ['评课入口错误', 'reviews', ([a, b]) => [a, b.replace('校务', '资讯')], /校务.*资讯/],
    ['缺评课行', 'reviews', ([a]) => [a], /缺少/],
    ['两表同时缺评课行', 'reviews', ([a]) => [a], /缺少/]
  ]) {
    if (label.startsWith('两表') && file !== 'README.md') continue;
    test(`${file}：${label}`, t => {
      const docs = sample(true);
      const lines = docs[file].split('\n');
      const index = lines.findIndex(line => line.includes('id:materials '));
      lines.splice(index, 2, ...change(lines.slice(index, index + 2)));
      docs[file] = lines.join('\n');
      if (label.startsWith('两表')) docs['builtin/README.md'] = docs['builtin/README.md'].replace(/^.*id:reviews .*\n/m, '');
      const line = lines.findLastIndex(row => row.includes(`id:${id} `)) + 1 || 1;
      const result = run(fixture(t, docs));
      assert.equal(result.status, 1, result.stderr);
      assert.ok(result.stderr.includes(`${file}:${line} [${id}]`), result.stderr);
      assert.match(result.stderr, detail);
    });
  }
}

for (const [label, mutate, error] of [
  ['community 仅有 tgzUrl', (v, c) => { c.tgzUrl = v.tgzUrl; }, /must set both/],
  ['community 仅有 sha256', (v, c) => { c.sha256 = v.sha256; }, /must set both/],
  ['verified 缺版本', v => { delete v.version; }, /requires version/],
  ['verified 缺包', v => { delete v.tgzUrl; }, /requires tgzUrl/],
  ['verified 缺锁', v => { delete v.sha256; }, /requires sha256/],
  ['下架项仍在架', (v, c, b) => { b[0].id = c.id; }, /blocked plugin sample-community/],
  ['下架原因空白', (v, c, b) => { b[0].reason = ' '; }, /invalid blocked reason/],
  ['重复下架', (v, c, b) => b.push(b[0]), /duplicate id in blocked/]
]) {
  test(label, t => {
    const result = run(fixture(t, sample(false), mutate));
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, error);
  });
}
