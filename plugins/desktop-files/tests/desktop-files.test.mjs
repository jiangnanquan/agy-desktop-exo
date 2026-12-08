import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, beforeEach, afterEach } from 'node:test';
import vm from 'node:vm';

import { readFilesState, updateFilesState } from '../sidecars/files/config.mjs';
import {
  createEntry,
  formatMention,
  FsOpError,
  isInsideRoot,
  listDirectory,
  openDefaultApp,
  openInTerminal,
  renameEntry,
  revealInFileManager,
  searchDirectory,
  sortTreeItems,
  toLocalPath,
  trashEntry,
  validateEntryName,
} from '../sidecars/files/fs_ops.mjs';

function makeTmpDir(prefix = 'agy-desktop-files-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe('fs_ops 路径校验与格式化', () => {
  it('formatMention 正确转换反斜杠并转义空格', () => {
    assert.equal(formatMention('docs/README.md'), '@docs/README.md');
    assert.equal(formatMention('docs\\my notes\\报告 2026.md'), '@docs/my\\ notes/报告\\ 2026.md');
    assert.equal(formatMention('/leading/slash.txt'), '@leading/slash.txt');
    assert.equal(formatMention(''), '');
  });

  it('toLocalPath 正确解码含中文与空格的 file:// URI', () => {
    const tmp = makeTmpDir();
    try {
      const chineseDir = path.join(tmp, '项目 文件');
      fs.mkdirSync(chineseDir);
      const uri = `file://${encodeURI(chineseDir)}`;
      assert.equal(toLocalPath(uri), path.resolve(chineseDir));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('isInsideRoot 严格拦截目录穿越', () => {
    const base = '/tmp/ws-root';
    assert.equal(isInsideRoot(base, '/tmp/ws-root'), true);
    assert.equal(isInsideRoot(base, '/tmp/ws-root/a/b.md'), true);
    assert.equal(isInsideRoot(base, '/tmp/ws-root-evil/a.md'), false);
    assert.equal(isInsideRoot(base, '/tmp/other.md'), false);
  });

  it('validateEntryName 拦截空名、点段与非法字符', () => {
    assert.equal(validateEntryName('hello.md'), 'hello.md');
    assert.equal(validateEntryName('sub/dir/a.txt', { allowNested: true }), path.join('sub', 'dir', 'a.txt'));
    assert.throws(() => validateEntryName(''), (e) => e instanceof FsOpError && e.code === 'INVALID_NAME');
    assert.throws(() => validateEntryName('a/b.txt'), (e) => e instanceof FsOpError && e.code === 'INVALID_NAME');
    assert.throws(() => validateEntryName('../escape.txt', { allowNested: true }), (e) => e.code === 'INVALID_NAME');
    assert.throws(() => validateEntryName('bad:name.txt'), (e) => e.code === 'INVALID_NAME');
  });
});

describe('fs_ops 目录列举、隐藏文件过滤与递归搜索', () => {
  let root;

  beforeEach(() => {
    root = makeTmpDir();
    fs.mkdirSync(path.join(root, 'docs'));
    fs.mkdirSync(path.join(root, 'src', 'utils'), { recursive: true });
    fs.mkdirSync(path.join(root, '.git'));
    fs.mkdirSync(path.join(root, 'node_modules', 'pkg'), { recursive: true });
    fs.writeFileSync(path.join(root, '.env'), 'SECRET=1');
    fs.writeFileSync(path.join(root, '.DS_Store'), '');
    fs.writeFileSync(path.join(root, 'README.md'), '# hi');
    fs.writeFileSync(path.join(root, '项目 地图.md'), 'map');
    fs.writeFileSync(path.join(root, 'docs', 'guide.md'), 'guide');
    fs.writeFileSync(path.join(root, 'src', 'utils', 'helper.js'), 'export {};');
    fs.writeFileSync(path.join(root, 'node_modules', 'pkg', 'guide.md'), 'ignored');
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('默认隐藏点文件与 .DS_Store，且目录优先、中文路径编码正确', () => {
    const res = listDirectory(root, '', { showHidden: false });
    const names = res.items.map((x) => x.name);
    assert.deepEqual(names.slice(0, 3), ['docs', 'node_modules', 'src']);
    assert.equal(new Set(names.slice(3)).size, 2);
    assert.ok(names.includes('README.md'));
    assert.ok(names.includes('项目 地图.md'));
    assert.equal(names.includes('.env'), false);
    assert.equal(names.includes('.DS_Store'), false);
    const mapEntry = res.items.find((x) => x.name === '项目 地图.md');
    assert.equal(mapEntry.mention, '@项目\\ 地图.md');
    assert.ok(mapEntry.fileUri.startsWith('file://'));
    assert.ok(mapEntry.fileUri.includes('%20'));
  });

  it('开启 showHidden 时展示点文件与隐藏目录并标记 isHidden', () => {
    const res = listDirectory(root, '', { showHidden: true });
    const names = res.items.map((x) => x.name);
    assert.ok(names.includes('.git'));
    assert.ok(names.includes('.env'));
    assert.equal(res.items.find((x) => x.name === '.env').isHidden, true);
    assert.equal(res.items.find((x) => x.name === 'README.md').isHidden, false);
  });

  it('searchDirectory 支持多词递归匹配并跳过 node_modules 与 .git', () => {
    const res = searchDirectory(root, 'docs guide', { showHidden: false });
    assert.deepEqual(res.items.map((x) => x.relPath), ['docs/guide.md']);

    const hiddenOff = searchDirectory(root, 'env', { showHidden: false });
    assert.equal(hiddenOff.items.length, 0);

    const hiddenOn = searchDirectory(root, 'env', { showHidden: true });
    assert.deepEqual(hiddenOn.items.map((x) => x.relPath), ['.env']);
  });

  it('支持文件名、创建时间与更新时间排序（升序/降序且目录始终优先）', () => {
    const tOld = new Date('2025-01-01T00:00:00Z');
    const tMid = new Date('2025-06-01T00:00:00Z');
    const tNew = new Date('2026-01-01T00:00:00Z');
    fs.writeFileSync(path.join(root, 'a_old.txt'), '1');
    fs.writeFileSync(path.join(root, 'b_new.txt'), '2');
    fs.utimesSync(path.join(root, 'a_old.txt'), tOld, tOld);
    fs.utimesSync(path.join(root, 'README.md'), tMid, tMid);
    fs.utimesSync(path.join(root, '项目 地图.md'), tMid, tMid);
    fs.utimesSync(path.join(root, 'b_new.txt'), tNew, tNew);

    const byModDesc = listDirectory(root, '', { showHidden: false, sortBy: 'modified', sortOrder: 'desc' });
    const filesDesc = byModDesc.items.filter((x) => !x.isDirectory).map((x) => x.name);
    assert.equal(filesDesc[0], 'b_new.txt');
    assert.equal(filesDesc[filesDesc.length - 1], 'a_old.txt');
    assert.ok(byModDesc.items[0].isDirectory, '目录应始终排在文件之前');
    assert.ok(byModDesc.items.every((x) => typeof x.createdMs === 'number' && x.createdMs > 0));

    const byModAsc = listDirectory(root, '', { showHidden: false, sortBy: 'modified', sortOrder: 'asc' });
    const filesAsc = byModAsc.items.filter((x) => !x.isDirectory).map((x) => x.name);
    assert.equal(filesAsc[0], 'a_old.txt');
    assert.equal(filesAsc[filesAsc.length - 1], 'b_new.txt');

    const byNameDesc = listDirectory(root, '', { showHidden: false, sortBy: 'name', sortOrder: 'desc' });
    const dirsDesc = byNameDesc.items.filter((x) => x.isDirectory).map((x) => x.name);
    assert.deepEqual(dirsDesc, ['src', 'node_modules', 'docs']);

    const mockItems = [
      { name: 'dir_old', isDirectory: true, createdMs: 100, mtimeMs: 300 },
      { name: 'dir_new', isDirectory: true, createdMs: 200, mtimeMs: 100 },
      { name: 'file_old.txt', isDirectory: false, createdMs: 50, mtimeMs: 900 },
      { name: 'file_new.txt', isDirectory: false, createdMs: 500, mtimeMs: 10 },
    ];
    const createdDesc = sortTreeItems([...mockItems], { sortBy: 'created', sortOrder: 'desc' }).map((x) => x.name);
    assert.deepEqual(createdDesc, ['dir_new', 'dir_old', 'file_new.txt', 'file_old.txt']);
    const createdAsc = sortTreeItems([...mockItems], { sortBy: 'created', sortOrder: 'asc' }).map((x) => x.name);
    assert.deepEqual(createdAsc, ['dir_old', 'dir_new', 'file_old.txt', 'file_new.txt']);

    const searchByMod = searchDirectory(root, '.txt', { showHidden: false, sortBy: 'modified', sortOrder: 'desc' });
    assert.deepEqual(searchByMod.items.map((x) => x.name), ['b_new.txt', 'a_old.txt']);
  });
});

describe('fs_ops 新建、重命名与废纸篓安全操作', () => {
  let root;

  beforeEach(() => {
    root = makeTmpDir();
    fs.writeFileSync(path.join(root, 'existing.txt'), 'hello');
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('支持嵌套路径新建文件与文件夹，并拒绝同名覆盖', () => {
    const createdFile = createEntry(root, '', 'nested/dir/notes.md', 'file');
    assert.equal(createdFile.relPath, 'nested/dir/notes.md');
    assert.equal(fs.existsSync(path.join(root, 'nested/dir/notes.md')), true);

    const createdDir = createEntry(root, 'nested', 'sub-folder', 'folder');
    assert.equal(createdDir.isDirectory, true);
    assert.equal(createdDir.relPath, 'nested/sub-folder');

    assert.throws(
      () => createEntry(root, '', 'existing.txt', 'file'),
      (e) => e instanceof FsOpError && e.code === 'ALREADY_EXISTS'
    );
  });

  it('renameEntry 正常重命名、拒绝根目录与同名冲突', () => {
    const renamed = renameEntry(root, 'existing.txt', 'renamed.md');
    assert.equal(renamed.name, 'renamed.md');
    assert.equal(renamed.relPath, 'renamed.md');
    assert.equal(fs.existsSync(path.join(root, 'renamed.md')), true);
    assert.equal(fs.existsSync(path.join(root, 'existing.txt')), false);

    fs.writeFileSync(path.join(root, 'other.md'), 'x');
    assert.throws(
      () => renameEntry(root, 'renamed.md', 'other.md'),
      (e) => e instanceof FsOpError && e.code === 'ALREADY_EXISTS'
    );
    assert.throws(
      () => renameEntry(root, '', 'root-renamed'),
      (e) => e instanceof FsOpError && e.code === 'CANNOT_RENAME_ROOT'
    );
  });

  it('trashEntry 禁止删除根目录，并在 Finder 失败时安全回退至废纸篓目录且不覆盖同名项', async () => {
    await assert.rejects(
      () => trashEntry(root, ''),
      (e) => e instanceof FsOpError && e.code === 'CANNOT_TRASH_ROOT'
    );

    const fakeTrash = makeTmpDir('agy-fake-trash-');
    try {
      fs.writeFileSync(path.join(fakeTrash, 'existing.txt'), 'older-trash');
      const failingRunner = async () => {
        throw new Error('Finder permission denied');
      };
      const res = await trashEntry(root, 'existing.txt', {
        platform: 'darwin',
        runner: failingRunner,
        fallbackTrashDir: fakeTrash,
      });
      assert.equal(res.trashed, true);
      assert.equal(res.method, 'trash-dir');
      assert.equal(fs.existsSync(path.join(root, 'existing.txt')), false);
      const trashedFiles = fs.readdirSync(fakeTrash);
      assert.equal(trashedFiles.length, 2);
    } finally {
      fs.rmSync(fakeTrash, { recursive: true, force: true });
    }
  });

  it('系统打开/定位/终端命令走 execFile 参数数组且文件打开终端自动取父目录', async () => {
    const calls = [];
    const mockRunner = async (cmd, args) => {
      calls.push({ cmd, args });
      return { stdout: '', stderr: '' };
    };

    const sub = path.join(root, '中文 目录');
    fs.mkdirSync(sub);
    const f = path.join(sub, '测试 文档.md');
    fs.writeFileSync(f, 'hi');

    await openDefaultApp(root, '中文 目录/测试 文档.md', { platform: 'darwin', runner: mockRunner });
    await revealInFileManager(root, '中文 目录/测试 文档.md', { platform: 'darwin', runner: mockRunner });
    await openInTerminal(root, '中文 目录/测试 文档.md', { platform: 'darwin', runner: mockRunner });

    assert.deepEqual(calls[0], { cmd: 'open', args: [f] });
    assert.deepEqual(calls[1], { cmd: 'open', args: ['-R', f] });
    assert.deepEqual(calls[2], { cmd: 'open', args: ['-a', 'Terminal', sub] });
  });
});

describe('config.mjs 状态持久化与共享语言继承', () => {
  let tmp;

  beforeEach(() => {
    tmp = makeTmpDir('agy-files-cfg-');
  });

  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('默认继承 context-pro-config.json 的语言，且面板自身覆盖与隐藏状态可原子落盘', () => {
    const statePath = path.join(tmp, 'desktop-files-state.json');
    const contextConfigPath = path.join(tmp, 'context-pro-config.json');
    fs.writeFileSync(contextConfigPath, JSON.stringify({ lang: 'en' }), 'utf8');

    const inherited = readFilesState({ statePath, contextConfigPath });
    assert.equal(inherited.lang, 'en');
    assert.equal(inherited.showHidden, false);
    assert.equal(inherited.sortBy, 'name');
    assert.equal(inherited.sortOrder, 'asc');

    const updated = updateFilesState(
      { showHidden: true, lastRoot: '/tmp/demo', lang: 'zh', sortBy: 'modified', sortOrder: 'desc' },
      { statePath, contextConfigPath }
    );
    assert.equal(updated.lang, 'zh');
    assert.equal(updated.showHidden, true);
    assert.equal(updated.sortBy, 'modified');
    assert.equal(updated.sortOrder, 'desc');
    assert.equal(updated.lastRoot, '/tmp/demo');
  });
});

describe('前端双语字典与语法完整性检查', () => {
  it('app.js 语法合法且 I18N.zh 与 I18N.en 键值 1:1 严格对齐', () => {
    const appPath = path.resolve(import.meta.dirname, '../sidecars/files/app.js');
    const code = fs.readFileSync(appPath, 'utf8');
    // 校验语法可编译
    new vm.Script(code, { filename: 'app.js' });

    const match = code.match(/const I18N = (\{[\s\S]*?\n  \});/);
    assert.ok(match, '未能提取 I18N 字典定义');
    const i18n = vm.runInNewContext(`(${match[1]})`);
    const zhKeys = Object.keys(i18n.zh).sort();
    const enKeys = Object.keys(i18n.en).sort();
    assert.deepEqual(zhKeys, enKeys);
  });
});
