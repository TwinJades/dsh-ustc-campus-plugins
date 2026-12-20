import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBuiltins } from '../scripts/check-builtins.mjs';

const release = {
  version: '1.0.0-test.2',
  modules: [
    { id: 'agenda', name: '日程 | 待办', entries: ['日程'] },
    { id: 'feed', name: '校园资讯', entries: ['资讯', '对话'] }
  ]
};
const table = [
  '', `适用版本：\`v${release.version}\` · 共 2 项`, '',
  '| 模块 | 能力摘要 | 对应入口 |', '| --- | --- | --- |',
  '| 日程 \\| 待办 <!-- id:agenda --> | 导出 A \\| B | 日程 |',
  '| 校园资讯 <!-- id:feed --> | 推荐 | 资讯 / 对话 |'
].join('\n');
const root = `## 一、内置模块（Builtin）\n${table}`;
const builtin = `# 内置模块（Builtin）\n${table}`;

test('按 ID 和入口集合比较，忽略两侧其他章节，保留转义竖线，不改输入', () => {
  const snapshot = structuredClone(release);
  const lines = builtin.split('\n');
  const reordered = lines.slice(0, -2).concat(lines.slice(-2).reverse()).join('\r\n')
    .replace('资讯 / 对话', ' 对话 /资讯  / 对话 ').replace('导出 A', '导出   A');
  const text = `## 其他\n${table}\n\n${root}\n\n## 二、作者已审核（Verified）\n${table}\n## 三、社区自荐 · 未审核（Community）\n${table}`;
  assert.deepEqual(checkBuiltins(release, text, `${reordered}\n\n## 其他\n${table}`), { version: release.version, count: 2 });
  assert.deepEqual(release, snapshot);
});

test('拒绝基准重复 ID', () => {
  const duplicate = { ...release, modules: [...release.modules, release.modules[0]] };
  assert.throws(() => checkBuiltins(duplicate, root, builtin), /builtin\/released.json:\d+ \[agenda\].*重复/);
});

for (const [label, change, location, detail] of [
  ['缺表', text => text.split('|')[0], '1 [-]', /表/],
  ['缺 ID', text => text.replace('<!-- id:feed -->', ''), '8 [-]', /id:/],
  ['缺少入口列', text => text.replace(' | 对应入口', ''), '5 [-]', /三列/],
  ['表格断行', text => text.replace('| 校园资讯', '\n| 校园资讯'), '9 [-]', /连续/],
  ['旧名称', text => text.replace('校园资讯', '旧名称'), '8 [feed]', /校园资讯.*旧名称/],
  ['错误版本', text => text.replace(release.version, '0.9.9'), '3 [-]', /1\.0\.0-test\.2.*0\.9\.9/],
  ['错误数量', text => text.replace('共 2 项', '共 3 项'), '3 [-]', /2 项.*3 项/]
]) {
  test(label, () => {
    for (const file of ['README.md', 'builtin/README.md']) {
      const args = file === 'README.md' ? [change(root), builtin] : [root, change(builtin)];
      assert.throws(() => checkBuiltins(release, ...args), error => {
        assert.ok(error.message.startsWith(`${file}:${location}`), error.message);
        assert.match(error.message, /期待.*实际/);
        assert.match(error.message, detail);
        return true;
      });
    }
  });
}

test('摘要不一致时同时给出两份文档的位置', () => {
  assert.throws(() => checkBuiltins(release, root, builtin.replace('推荐', '旧摘要')),
    /builtin\/README.md:8 \[feed\].*README.md:8.*推荐.*旧摘要/);
});
