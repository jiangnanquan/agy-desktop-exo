// 持久化配置与状态管理：同步 ~/.gemini/context-pro-config.json 的语言设定，
// 并将文件树面板自身状态（隐藏文件开关、最近根目录、语言覆盖）原子落盘至 ~/.gemini/desktop-files-state.json。

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function normalizeLangSetting(rawLang) {
  const val = String(rawLang || 'auto').trim().toLowerCase();
  if (val.startsWith('zh')) return 'zh';
  if (val.startsWith('en')) return 'en';
  return 'auto';
}

export function normalizeSortBy(rawSortBy) {
  const val = String(rawSortBy || 'name').trim().toLowerCase();
  if (val === 'created' || val === 'modified' || val === 'name') return val;
  return 'name';
}

export function normalizeSortOrder(rawSortOrder, sortBy = 'name') {
  const val = String(rawSortOrder || '').trim().toLowerCase();
  if (val === 'asc' || val === 'desc') return val;
  return sortBy === 'name' ? 'asc' : 'desc';
}

export function resolveGeminiDir(options = {}) {
  if (options && typeof options.geminiDir === 'string' && options.geminiDir.trim()) {
    return options.geminiDir.trim();
  }
  const envDir = (process.env.ANTIGRAVITY_GEMINI_DIR || '').trim();
  if (envDir) return envDir;
  return path.join(os.homedir(), '.gemini');
}

export function resolveStatePath(options = {}) {
  if (options && typeof options.statePath === 'string' && options.statePath.trim()) {
    return options.statePath.trim();
  }
  const envPath = (process.env.AGY_DESKTOP_FILES_STATE || '').trim();
  if (envPath) return envPath;
  return path.join(resolveGeminiDir(options), 'desktop-files-state.json');
}

export function resolveSharedContextConfigPath(options = {}) {
  if (options && typeof options.contextConfigPath === 'string' && options.contextConfigPath.trim()) {
    return options.contextConfigPath.trim();
  }
  const envPath = (process.env.AGY_CONTEXT_PRO_CONFIG || '').trim();
  if (envPath) return envPath;
  return path.join(resolveGeminiDir(options), 'context-pro-config.json');
}

function readJsonObject(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

function atomicWriteJson(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function readFilesState(options = {}) {
  const statePath = resolveStatePath(options);
  const raw = readJsonObject(statePath) || {};
  const shared = readJsonObject(resolveSharedContextConfigPath(options)) || {};

  // 语言优先级：面板显式设定 > context-pro-config.json 共享设定 > auto
  const ownLang = typeof raw.lang === 'string' && raw.lang.trim() ? normalizeLangSetting(raw.lang) : 'auto';
  const sharedLang = typeof shared.lang === 'string' && shared.lang.trim() ? normalizeLangSetting(shared.lang) : 'auto';
  const effectiveLang = ownLang !== 'auto' ? ownLang : sharedLang;

  const sortBy = normalizeSortBy(raw.sortBy);
  const sortOrder = normalizeSortOrder(raw.sortOrder, sortBy);

  return {
    lang: effectiveLang,
    ownLang,
    showHidden: raw.showHidden === true,
    sortBy,
    sortOrder,
    lastRoot: typeof raw.lastRoot === 'string' ? raw.lastRoot.trim() : '',
  };
}

export function updateFilesState(patch = {}, options = {}) {
  const statePath = resolveStatePath(options);
  const existing = readJsonObject(statePath) || {};
  const next = { ...existing };

  if (patch.showHidden !== undefined) {
    next.showHidden = Boolean(patch.showHidden);
  }
  if (patch.lang !== undefined) {
    next.lang = normalizeLangSetting(patch.lang);
  }
  if (patch.sortBy !== undefined) {
    next.sortBy = normalizeSortBy(patch.sortBy);
  }
  if (patch.sortOrder !== undefined) {
    next.sortOrder = normalizeSortOrder(patch.sortOrder, next.sortBy || normalizeSortBy(existing.sortBy));
  }
  if (patch.lastRoot !== undefined) {
    next.lastRoot = typeof patch.lastRoot === 'string' ? patch.lastRoot.trim() : '';
  }

  atomicWriteJson(statePath, next);
  return readFilesState(options);
}
