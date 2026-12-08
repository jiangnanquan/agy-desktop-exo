// Antigravity Workspace Files Sidecar 后端入口（仅负责路由编排，具体文件系统逻辑下沉至 fs_ops.mjs）

import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Response, SidecarApp } from 'sidecar_sdk';
import { readFilesState, updateFilesState } from './config.mjs';
import {
  copyTextToOsClipboard,
  createEntry,
  FsOpError,
  listDirectory,
  listRecentWorkspaces,
  openDefaultApp,
  openInTerminal,
  renameEntry,
  revealInFileManager,
  searchDirectory,
  toLocalPath,
  trashEntry,
} from './fs_ops.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const app = new SidecarApp();

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

function readStatic(name, contentType) {
  return new Response(fs.readFileSync(join(HERE, name), 'utf8'), {
    contentType,
    headers: NO_CACHE_HEADERS,
  });
}

function formatError(err) {
  if (err instanceof FsOpError) {
    return { ok: false, code: err.code, error: err.message };
  }
  return { ok: false, code: 'INTERNAL_ERROR', error: String(err?.message || err) };
}

function resolveRequestedRoot(data) {
  const candidates = [data?.root, data?.workspaceUri, process.env.ANTIGRAVITY_WORKSPACE_ROOT];
  for (const raw of candidates) {
    const local = toLocalPath(raw);
    if (local && fs.existsSync(local)) {
      try {
        if (fs.statSync(local).isDirectory()) return local;
      } catch {
        // 继续尝试下一个候选路径
      }
    }
  }
  return '';
}

function buildIndexHtml() {
  const html = fs.readFileSync(join(HERE, 'index.html'), 'utf8');
  const css = fs.readFileSync(join(HERE, 'styles.css'), 'utf8');
  const js = fs.readFileSync(join(HERE, 'app.js'), 'utf8');
  return html
    .replace('<!--__INLINE_STYLES__-->', () => `<style>\n${css}\n</style>`)
    .replace('<!--__INLINE_SCRIPT__-->', () => `<script>\n${js}\n</script>`);
}

app.page('/', () => new Response(buildIndexHtml(), {
  contentType: 'text/html; charset=utf-8',
  headers: NO_CACHE_HEADERS,
}));
app.page('/app.js', () => readStatic('app.js', 'application/javascript; charset=utf-8'));
app.api('/styles.css', () => readStatic('styles.css', 'text/css; charset=utf-8'), 'GET');

app.api('/api/bootstrap', async () => {
  try {
    const state = readFilesState();
    const recentWorkspaces = await listRecentWorkspaces({ limit: 15 });
    return {
      ok: true,
      platform: process.platform,
      state,
      recentWorkspaces,
    };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/state', (data) => {
  try {
    const state = updateFilesState({
      showHidden: data?.showHidden,
      lang: data?.lang,
      sortBy: data?.sortBy,
      sortOrder: data?.sortOrder,
      lastRoot: data?.lastRoot,
    });
    return { ok: true, state };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/tree', (data) => {
  try {
    const root = resolveRequestedRoot(data);
    if (!root) {
      return { ok: false, code: 'NO_WORKSPACE', error: 'No active workspace directory' };
    }
    const result = listDirectory(root, data?.dir || '', {
      showHidden: Boolean(data?.showHidden),
      sortBy: data?.sortBy,
      sortOrder: data?.sortOrder,
    });
    return { ok: true, ...result };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/search', (data) => {
  try {
    const root = resolveRequestedRoot(data);
    if (!root) {
      return { ok: false, code: 'NO_WORKSPACE', error: 'No active workspace directory' };
    }
    const result = searchDirectory(root, data?.query || '', {
      showHidden: Boolean(data?.showHidden),
      sortBy: data?.sortBy,
      sortOrder: data?.sortOrder,
      maxResults: typeof data?.maxResults === 'number' ? data.maxResults : 150,
    });
    return { ok: true, ...result };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/create', (data) => {
  try {
    const root = resolveRequestedRoot(data);
    const entry = createEntry(root, data?.parentDir || '', data?.name || '', data?.kind);
    return { ok: true, entry };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/rename', (data) => {
  try {
    const root = resolveRequestedRoot(data);
    const entry = renameEntry(root, data?.relPath || '', data?.newName || '');
    return { ok: true, entry };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/trash', async (data) => {
  try {
    const root = resolveRequestedRoot(data);
    const result = await trashEntry(root, data?.relPath || '');
    return { ok: true, ...result };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/open-default', async (data) => {
  try {
    const root = resolveRequestedRoot(data);
    const result = await openDefaultApp(root, data?.relPath || '');
    return { ok: true, ...result };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/reveal', async (data) => {
  try {
    const root = resolveRequestedRoot(data);
    const result = await revealInFileManager(root, data?.relPath || '');
    return { ok: true, ...result };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/open-terminal', async (data) => {
  try {
    const root = resolveRequestedRoot(data);
    const result = await openInTerminal(root, data?.relPath || '');
    return { ok: true, ...result };
  } catch (err) {
    return formatError(err);
  }
});

app.api('/api/copy', async (data) => {
  try {
    await copyTextToOsClipboard(data?.text ?? '');
    return { ok: true };
  } catch (err) {
    return formatError(err);
  }
});

app.run();
