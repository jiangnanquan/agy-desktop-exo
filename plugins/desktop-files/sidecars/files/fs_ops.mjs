// 文件系统与操作系统动作核心模块（零第三方依赖，纯 Node.js 标准库实现）
// 所有路径修改/删除操作均执行严格根目录越界防护，所有外部命令调用均使用 execFile/spawn 杜绝命令注入。

import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { normalizeSortBy, normalizeSortOrder, resolveGeminiDir } from './config.mjs';

const execFileAsync = promisify(execFile);

const OS_NOISE_NAMES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

// 递归搜索时默认跳过的重型目录（避免在大型仓库扫描卡顿）
export const SEARCH_SKIP_DIRS = new Set([
  '.git',
  'node_modules',
  '.venv',
  'venv',
  '__pycache__',
  '.next',
  '.nuxt',
  '.turbo',
  '.cache',
  'target',
  'dist',
  'build',
  '.idea',
  '.mypy_cache',
  '.pytest_cache',
]);

export class FsOpError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'FsOpError';
    this.code = code;
  }
}

export function toLocalPath(uriOrPath) {
  if (!uriOrPath || typeof uriOrPath !== 'string') return '';
  const trimmed = uriOrPath.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('file://')) {
    try {
      return path.resolve(fileURLToPath(trimmed));
    } catch {
      return '';
    }
  }
  return path.resolve(trimmed);
}

export function toPosixRelPath(rootDir, targetPath) {
  const rel = path.relative(rootDir, targetPath);
  if (!rel || rel === '.') return '';
  return rel.split(path.sep).join('/');
}

export function formatMention(relPath) {
  const clean = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!clean) return '';
  const escaped = clean.replace(/ /g, '\\ ');
  return `@${escaped}`;
}

export function isInsideRoot(rootDir, candidatePath) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedCandidate = path.resolve(candidatePath);
  const rel = path.relative(resolvedRoot, resolvedCandidate);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

export function resolveSafeSubpath(rootDir, relPath = '') {
  const resolvedRoot = toLocalPath(rootDir);
  if (!resolvedRoot || !fs.existsSync(resolvedRoot)) {
    throw new FsOpError('ROOT_NOT_FOUND', `Workspace root does not exist: ${rootDir}`);
  }
  const cleanRel = String(relPath || '').trim();
  const fullPath = cleanRel ? path.resolve(resolvedRoot, cleanRel) : resolvedRoot;
  if (!isInsideRoot(resolvedRoot, fullPath)) {
    throw new FsOpError('PATH_OUTSIDE_ROOT', 'Target path escapes workspace root');
  }
  return { root: resolvedRoot, fullPath };
}

export function validateEntryName(rawName, { allowNested = false } = {}) {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) {
    throw new FsOpError('INVALID_NAME', 'Name cannot be empty');
  }
  if (trimmed.includes('\0')) {
    throw new FsOpError('INVALID_NAME', 'Name contains illegal NUL character');
  }

  const normalized = trimmed.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!normalized) {
    throw new FsOpError('INVALID_NAME', 'Name cannot be empty');
  }

  const segments = normalized.split('/');
  if (!allowNested && segments.length > 1) {
    throw new FsOpError('INVALID_NAME', 'Name cannot contain path separators');
  }

  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      throw new FsOpError('INVALID_NAME', `Invalid path segment: ${seg || '(empty)'}`);
    }
    if (/[<>:"|?*]/.test(seg)) {
      throw new FsOpError('INVALID_NAME', `Illegal character in name: ${seg}`);
    }
  }
  return allowNested ? segments.join(path.sep) : segments[0];
}

function buildEntryDescriptor(rootDir, fullPath, direntName, isDirectory, isSymlink) {
  let size = 0;
  let mtimeMs = 0;
  let createdMs = 0;
  try {
    const st = fs.statSync(fullPath);
    size = st.size;
    mtimeMs = st.mtimeMs || 0;
    // macOS/Windows 优先使用真实创建时间 birthtimeMs；部分 Linux 文件系统缺失时平滑回退 ctimeMs/mtimeMs
    createdMs = Number.isFinite(st.birthtimeMs) && st.birthtimeMs > 0
      ? st.birthtimeMs
      : (st.ctimeMs || mtimeMs || 0);
    if (isSymlink) {
      isDirectory = st.isDirectory();
    }
  } catch {
    // 坏软链或无权读取的条目保留基础元数据，不中断整棵树加载
  }

  const relPath = toPosixRelPath(rootDir, fullPath);
  return {
    name: direntName,
    relPath,
    fullPath,
    fileUri: pathToFileURL(fullPath).href,
    mention: formatMention(relPath),
    isDirectory,
    isSymlink,
    isHidden: direntName.startsWith('.'),
    size,
    mtimeMs,
    createdMs,
    ext: isDirectory ? '' : path.extname(direntName).toLowerCase(),
  };
}

export function sortTreeItems(items, { sortBy = 'name', sortOrder } = {}) {
  const mode = normalizeSortBy(sortBy);
  const order = normalizeSortOrder(sortOrder, mode);
  const dir = order === 'desc' ? -1 : 1;

  return items.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    if (mode === 'created') {
      const diff = (a.createdMs || 0) - (b.createdMs || 0);
      if (diff !== 0) return diff * dir;
    } else if (mode === 'modified') {
      const diff = (a.mtimeMs || 0) - (b.mtimeMs || 0);
      if (diff !== 0) return diff * dir;
    } else {
      const cmp = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      if (cmp !== 0) return cmp * dir;
    }
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });
}

export function listDirectory(rootDir, relDir = '', { showHidden = false, sortBy = 'name', sortOrder } = {}) {
  const { root, fullPath: targetDir } = resolveSafeSubpath(rootDir, relDir);
  if (!fs.existsSync(targetDir)) {
    throw new FsOpError('NOT_FOUND', `Directory not found: ${targetDir}`);
  }
  const st = fs.statSync(targetDir);
  if (!st.isDirectory()) {
    throw new FsOpError('NOT_A_DIRECTORY', `Not a directory: ${targetDir}`);
  }

  const entries = fs.readdirSync(targetDir, { withFileTypes: true });
  const items = [];
  for (const entry of entries) {
    const name = entry.name;
    if (!showHidden && (name.startsWith('.') || OS_NOISE_NAMES.has(name))) {
      continue;
    }
    const childFull = path.join(targetDir, name);
    items.push(buildEntryDescriptor(root, childFull, name, entry.isDirectory(), entry.isSymbolicLink()));
  }

  sortTreeItems(items, { sortBy, sortOrder });
  const parentRoot = path.dirname(root);
  return {
    root,
    rootName: path.basename(root) || root,
    canGoUp: parentRoot !== root,
    parentRoot,
    dir: toPosixRelPath(root, targetDir),
    items,
  };
}

function scoreMatch(nameLower, relLower, tokens) {
  let score = 0;
  const fullQuery = tokens.join(' ');
  if (nameLower === fullQuery) return 1000;
  if (nameLower.startsWith(fullQuery)) score += 400;
  else if (nameLower.includes(fullQuery)) score += 200;

  for (const tok of tokens) {
    if (nameLower.includes(tok)) score += 60;
    else if (relLower.includes(tok)) score += 20;
    else return -1;
  }
  // 路径越浅优先级越高
  const depth = relLower.split('/').length;
  return score - depth * 2;
}

export function searchDirectory(
  rootDir,
  rawQuery,
  { showHidden = false, sortBy = 'name', sortOrder, maxResults = 150, maxVisited = 15000 } = {}
) {
  const { root } = resolveSafeSubpath(rootDir, '');
  const query = String(rawQuery || '').trim();
  if (!query) {
    return { root, query: '', items: [], truncated: false };
  }

  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const queue = [root];
  const scored = [];
  let visited = 0;
  let truncated = false;

  while (queue.length > 0) {
    if (visited >= maxVisited) {
      truncated = true;
      break;
    }
    const currentDir = queue.shift();
    let entries;
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      visited += 1;
      if (visited >= maxVisited) {
        truncated = true;
        break;
      }

      const name = entry.name;
      const isHidden = name.startsWith('.');
      if (!showHidden && (isHidden || OS_NOISE_NAMES.has(name))) {
        continue;
      }

      const fullPath = path.join(currentDir, name);
      const isSymlink = entry.isSymbolicLink();
      let isDirectory = entry.isDirectory();
      if (isSymlink) {
        // 递归搜索不跟随符号链接目录，防止死循环
        isDirectory = false;
      }

      const relPath = toPosixRelPath(root, fullPath);
      const s = scoreMatch(name.toLowerCase(), relPath.toLowerCase(), tokens);
      if (s >= 0) {
        const desc = buildEntryDescriptor(root, fullPath, name, isDirectory, isSymlink);
        scored.push({ score: s, item: desc });
      }

      if (isDirectory && !SEARCH_SKIP_DIRS.has(name)) {
        queue.push(fullPath);
      }
    }
  }

  const mode = normalizeSortBy(sortBy);
  const order = normalizeSortOrder(sortOrder, mode);
  const dir = order === 'desc' ? -1 : 1;

  scored.sort((a, b) => {
    if (mode === 'created') {
      const diff = (a.item.createdMs || 0) - (b.item.createdMs || 0);
      if (diff !== 0) return diff * dir;
    } else if (mode === 'modified') {
      const diff = (a.item.mtimeMs || 0) - (b.item.mtimeMs || 0);
      if (diff !== 0) return diff * dir;
    } else if (order === 'desc') {
      const cmp = a.item.name.localeCompare(b.item.name, undefined, { numeric: true, sensitivity: 'base' });
      if (cmp !== 0) return cmp * dir;
    }
    if (b.score !== a.score) return b.score - a.score;
    if (a.item.isDirectory !== b.item.isDirectory) return a.item.isDirectory ? -1 : 1;
    return a.item.relPath.localeCompare(b.item.relPath, undefined, { numeric: true, sensitivity: 'base' });
  });

  if (scored.length > maxResults) {
    truncated = true;
  }

  return {
    root,
    query,
    items: scored.slice(0, maxResults).map((x) => x.item),
    truncated,
  };
}

export function createEntry(rootDir, parentRelDir, rawName, kind) {
  if (kind !== 'file' && kind !== 'folder') {
    throw new FsOpError('INVALID_KIND', `Unsupported entry kind: ${kind}`);
  }
  const { root, fullPath: parentDir } = resolveSafeSubpath(rootDir, parentRelDir);
  if (!fs.existsSync(parentDir) || !fs.statSync(parentDir).isDirectory()) {
    throw new FsOpError('PARENT_NOT_FOUND', `Parent directory not found: ${parentDir}`);
  }

  const safeRelName = validateEntryName(rawName, { allowNested: true });
  const targetPath = path.resolve(parentDir, safeRelName);
  if (!isInsideRoot(root, targetPath)) {
    throw new FsOpError('PATH_OUTSIDE_ROOT', 'Target path escapes workspace root');
  }
  if (fs.existsSync(targetPath)) {
    throw new FsOpError('ALREADY_EXISTS', `Target already exists: ${toPosixRelPath(root, targetPath)}`);
  }

  if (kind === 'folder') {
    fs.mkdirSync(targetPath, { recursive: true });
  } else {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, '', { flag: 'wx' });
  }

  return buildEntryDescriptor(root, targetPath, path.basename(targetPath), kind === 'folder', false);
}

export function renameEntry(rootDir, relPath, rawNewName) {
  const { root, fullPath: sourcePath } = resolveSafeSubpath(rootDir, relPath);
  if (sourcePath === root) {
    throw new FsOpError('CANNOT_RENAME_ROOT', 'Cannot rename workspace root');
  }
  if (!fs.existsSync(sourcePath)) {
    throw new FsOpError('NOT_FOUND', `Source not found: ${relPath}`);
  }

  const cleanName = validateEntryName(rawNewName, { allowNested: false });
  const targetPath = path.join(path.dirname(sourcePath), cleanName);
  if (!isInsideRoot(root, targetPath)) {
    throw new FsOpError('PATH_OUTSIDE_ROOT', 'Target path escapes workspace root');
  }

  if (sourcePath === targetPath) {
    const st = fs.lstatSync(sourcePath);
    return buildEntryDescriptor(root, sourcePath, cleanName, st.isDirectory(), st.isSymbolicLink());
  }

  const isCaseOnlyRename = sourcePath.toLowerCase() === targetPath.toLowerCase();
  if (!isCaseOnlyRename && fs.existsSync(targetPath)) {
    throw new FsOpError('ALREADY_EXISTS', `Target already exists: ${cleanName}`);
  }

  fs.renameSync(sourcePath, targetPath);
  const st = fs.lstatSync(targetPath);
  return buildEntryDescriptor(root, targetPath, cleanName, st.isDirectory(), st.isSymbolicLink());
}

function moveToFallbackTrashDir(sourcePath, trashDir) {
  fs.mkdirSync(trashDir, { recursive: true });
  const base = path.basename(sourcePath);
  const ext = path.extname(base);
  const stem = ext ? base.slice(0, -ext.length) : base;
  let candidate = path.join(trashDir, base);
  let idx = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(trashDir, `${stem}_${Date.now()}_${idx}${ext}`);
    idx += 1;
  }
  fs.renameSync(sourcePath, candidate);
  return candidate;
}

export async function trashEntry(rootDir, relPath, { platform = process.platform, runner = execFileAsync, fallbackTrashDir } = {}) {
  const { root, fullPath: targetPath } = resolveSafeSubpath(rootDir, relPath);
  if (targetPath === root || targetPath === path.parse(targetPath).root) {
    throw new FsOpError('CANNOT_TRASH_ROOT', 'Cannot move workspace root to Trash');
  }
  if (!fs.existsSync(targetPath)) {
    throw new FsOpError('NOT_FOUND', `Target not found: ${relPath}`);
  }

  if (platform === 'darwin') {
    try {
      await runner(
        'osascript',
        [
          '-e',
          'on run argv',
          '-e',
          'tell application "Finder" to delete (POSIX file (item 1 of argv) as alias)',
          '-e',
          'end run',
          '--',
          targetPath,
        ],
        { timeout: 10000 }
      );
      return { trashed: true, method: 'finder', relPath: toPosixRelPath(root, targetPath) };
    } catch {
      const trashDir = fallbackTrashDir || path.join(os.homedir(), '.Trash');
      moveToFallbackTrashDir(targetPath, trashDir);
      return { trashed: true, method: 'trash-dir', relPath: toPosixRelPath(root, targetPath) };
    }
  }

  if (platform === 'win32') {
    const psScript = `
Add-Type -AssemblyName Microsoft.VisualBasic
$p = $args[0]
if (Test-Path -LiteralPath $p -PathType Container) {
  [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($p, 'OnlyErrorDialogs', 'SendToRecycleBin')
} else {
  [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($p, 'OnlyErrorDialogs', 'SendToRecycleBin')
}
`;
    await runner('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript, targetPath], {
      timeout: 15000,
      windowsHide: true,
    });
    return { trashed: true, method: 'recycle-bin', relPath: toPosixRelPath(root, targetPath) };
  }

  try {
    await runner('gio', ['trash', targetPath], { timeout: 10000 });
    return { trashed: true, method: 'gio', relPath: toPosixRelPath(root, targetPath) };
  } catch {
    const trashDir = fallbackTrashDir || path.join(os.homedir(), '.local', 'share', 'Trash', 'files');
    moveToFallbackTrashDir(targetPath, trashDir);
    return { trashed: true, method: 'trash-dir', relPath: toPosixRelPath(root, targetPath) };
  }
}

export async function openDefaultApp(rootDir, relPath, { platform = process.platform, runner = execFileAsync } = {}) {
  const { fullPath } = resolveSafeSubpath(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new FsOpError('NOT_FOUND', `Target not found: ${relPath}`);
  }
  if (platform === 'darwin') {
    await runner('open', [fullPath], { timeout: 8000 });
  } else if (platform === 'win32') {
    await runner('cmd.exe', ['/c', 'start', '', fullPath], { timeout: 8000, windowsHide: true });
  } else {
    await runner('xdg-open', [fullPath], { timeout: 8000 });
  }
  return { opened: true, fullPath };
}

export async function revealInFileManager(rootDir, relPath, { platform = process.platform, runner = execFileAsync } = {}) {
  const { fullPath } = resolveSafeSubpath(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new FsOpError('NOT_FOUND', `Target not found: ${relPath}`);
  }
  if (platform === 'darwin') {
    await runner('open', ['-R', fullPath], { timeout: 8000 });
  } else if (platform === 'win32') {
    await runner('explorer.exe', [`/select,${fullPath}`], { timeout: 8000, windowsHide: true });
  } else {
    const targetDir = fs.statSync(fullPath).isDirectory() ? fullPath : path.dirname(fullPath);
    await runner('xdg-open', [targetDir], { timeout: 8000 });
  }
  return { revealed: true, fullPath };
}

export async function openInTerminal(rootDir, relPath, { platform = process.platform, runner = execFileAsync } = {}) {
  const { fullPath } = resolveSafeSubpath(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new FsOpError('NOT_FOUND', `Target not found: ${relPath}`);
  }
  const dirPath = fs.statSync(fullPath).isDirectory() ? fullPath : path.dirname(fullPath);
  if (platform === 'darwin') {
    await runner('open', ['-a', 'Terminal', dirPath], { timeout: 8000 });
  } else if (platform === 'win32') {
    await runner('cmd.exe', ['/c', 'start', 'cmd.exe', '/K', 'cd', '/d', dirPath], {
      timeout: 8000,
      windowsHide: true,
    });
  } else {
    await runner('x-terminal-emulator', ['--working-directory', dirPath], { timeout: 8000 });
  }
  return { opened: true, dirPath };
}

export function copyTextToOsClipboard(text, { platform = process.platform } = {}) {
  const payload = String(text ?? '');
  return new Promise((resolve, reject) => {
    let cmd;
    let args = [];
    if (platform === 'darwin') {
      cmd = 'pbcopy';
    } else if (platform === 'win32') {
      cmd = 'clip';
    } else {
      cmd = 'xclip';
      args = ['-selection', 'clipboard'];
    }
    const child = spawn(cmd, args, { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
    let stderr = '';
    child.stderr?.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('error', (err) => reject(new FsOpError('CLIPBOARD_FAILED', err.message)));
    child.on('close', (code) => {
      if (code === 0) resolve({ copied: true });
      else reject(new FsOpError('CLIPBOARD_FAILED', stderr.trim() || `${cmd} exited with ${code}`));
    });
    child.stdin.end(payload, 'utf8');
  });
}

export async function listRecentWorkspaces({ geminiDir, limit = 15 } = {}) {
  const baseDir = resolveGeminiDir({ geminiDir });
  const dbPath = path.join(baseDir, 'antigravity', 'conversation_summaries.db');
  if (!fs.existsSync(dbPath)) return [];

  let rows = [];
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      const stmt = db.prepare(`
        SELECT workspace_uris, MAX(last_modified_time) AS latest
        FROM conversation_summaries
        WHERE workspace_uris IS NOT NULL AND workspace_uris != '' AND workspace_uris != '[]'
        GROUP BY workspace_uris
        ORDER BY latest DESC
        LIMIT ?
      `);
      rows = stmt.all(limit * 3);
    } finally {
      db.close();
    }
  } catch {
    return [];
  }

  const seen = new Set();
  const workspaces = [];
  for (const row of rows) {
    let uris = [];
    try {
      const parsed = JSON.parse(row.workspace_uris);
      if (Array.isArray(parsed)) uris = parsed;
    } catch {
      continue;
    }
    for (const uri of uris) {
      const localPath = toLocalPath(uri);
      if (!localPath || !fs.existsSync(localPath)) continue;
      let canonical = localPath;
      try {
        canonical = fs.realpathSync(localPath);
      } catch {
        continue;
      }
      const dedupKey = process.platform === 'darwin' || process.platform === 'win32'
        ? canonical.toLowerCase()
        : canonical;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      try {
        if (!fs.statSync(canonical).isDirectory()) continue;
      } catch {
        continue;
      }
      workspaces.push({
        path: canonical,
        name: path.basename(canonical) || canonical,
        uri: pathToFileURL(canonical).href,
        lastModified: row.latest || '',
      });
      if (workspaces.length >= limit) return workspaces;
    }
  }
  return workspaces;
}
