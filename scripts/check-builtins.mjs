const normalize = value => value.trim().replace(/\s+/g, ' ');
const entriesKey = entries => [...new Set(entries.map(normalize))].sort().join(' / ');

function fail(file, line, id, expected, actual) {
  throw new Error(`${file}:${line} [${id ?? '-'}] 期待 ${expected}，实际 ${actual || '缺失'}`);
}

function indexRelease(release) {
  const file = 'builtin/released.json';
  if (typeof release?.version !== 'string' || !release.version.trim() ||
      !Array.isArray(release.modules) || !release.modules.length) {
    fail(file, 1, null, '版本和非空模块清单', JSON.stringify(release));
  }
  const modules = new Map();
  for (const [index, item] of release.modules.entries()) {
    const line = index + 4; // released.json keeps one module per line after the header.
    const id = item?.id;
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(id) ||
        typeof item.name !== 'string' || !item.name.trim() || !Array.isArray(item.entries) ||
        !item.entries.length || !item.entries.every(e => typeof e === 'string' && e.trim())) {
      fail(file, line, id, '模块 ID、名称和入口列表', JSON.stringify(item));
    }
    if (modules.has(id)) fail(file, line, id, '唯一 ID', '重复 ID');
    modules.set(id, item);
  }
  return modules;
}

// Consume escaped pairs before treating a pipe as a column boundary.
function cells(line) {
  const result = [''];
  for (let i = 1; i < line.length - 1; i++) {
    if (line[i] === '|') result.push('');
    else if (line[i] === '\\' && /[\\|]/.test(line[i + 1])) result[result.length - 1] += line[++i];
    else result[result.length - 1] += line[i];
  }
  return result.map(normalize);
}

function checkTable(file, text, heading, version, modules) {
  const lines = text.split(/\r?\n/).map(line => line.trim());
  const start = lines.findIndex(line => normalize(line) === heading);
  if (start < 0) fail(file, 1, null, heading, '缺少内置节');
  const rows = new Map();
  let header, metadata, ended = false;
  for (let i = start + 1; i < lines.length && !/^#{1,6}\s/.test(lines[i]); i++) {
    const line = lines[i];
    if (!line.startsWith('|')) {
      if (header) ended = true;
      if (!header && (/`v/.test(line) || /共\s*\d+\s*项/.test(line))) metadata = i;
      continue;
    }
    if (ended) fail(file, i + 1, null, '连续的内置模块表', line);
    const columns = cells(line);
    if (!line.endsWith('|') || columns.length !== 3) fail(file, i + 1, null, '三列表格', line);
    if (!header) {
      if (columns.join('|') !== '模块|能力摘要|对应入口') fail(file, i + 1, null, '模块 | 能力摘要 | 对应入口', line);
      header = i;
      const separator = lines[++i] ?? '';
      if (!/^\|(?:\s*:?-{3,}:?\s*\|){3}$/.test(separator)) fail(file, i + 1, null, '三列分隔行', separator);
      continue;
    }
    const [label, summary, entries] = columns;
    const match = label.match(/^(.+?)\s*<!--\s*id:([a-z0-9-]+)\s*-->$/);
    if (!match) fail(file, i + 1, null, '名称和 <!-- id:模块ID -->', label);
    const [, name, id] = match;
    if (rows.has(id)) fail(file, i + 1, id, '唯一 ID', `重复第 ${rows.get(id).line} 行`);
    const expected = modules.get(id);
    if (!expected) fail(file, i + 1, id, `v${version} 清单中的 ID`, `${id} ${name}`);
    if (name !== normalize(expected.name)) fail(file, i + 1, id, expected.name, name);
    if (entriesKey(entries.split('/')) !== entriesKey(expected.entries)) {
      fail(file, i + 1, id, `入口 ${expected.entries.join(' / ')}`, entries);
    }
    if (!summary) fail(file, i + 1, id, '能力摘要', summary);
    rows.set(id, { line: i + 1, summary });
  }
  if (!header) fail(file, start + 1, null, '内置模块表', '缺表');
  for (const id of modules.keys()) {
    if (!rows.has(id)) fail(file, start + 1, id, `${modules.size} 项，含 ${id}`, `${rows.size} 项，缺少 ${id}`);
  }
  const info = lines[metadata] ?? '';
  const line = (metadata ?? start) + 1;
  if (info.match(/`v([^`]+)`/)?.[1] !== version) fail(file, line, null, `版本 v${version}`, info);
  if (Number(info.match(/共\s*(\d+)\s*项/)?.[1]) !== modules.size) fail(file, line, null, `共 ${modules.size} 项`, info);
  return rows;
}

export function checkBuiltins(release, rootText, builtinText) {
  const modules = indexRelease(release);
  const { version } = release;
  const root = checkTable('README.md', rootText, '## 一、内置模块（Builtin）', version, modules);
  const builtin = checkTable('builtin/README.md', builtinText, '# 内置模块（Builtin）', version, modules);
  for (const [id, row] of builtin) {
    const other = root.get(id);
    if (row.summary !== other.summary) {
      fail('builtin/README.md', row.line, id, `README.md:${other.line} 摘要 ${other.summary}`, row.summary);
    }
  }
  return { version, count: root.size };
}
