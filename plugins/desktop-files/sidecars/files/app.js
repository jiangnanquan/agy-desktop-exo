// Antigravity Workspace Files 前端控制器
// 特性：中英双语、Otty 风格极简交互、4 级工作区自动感知（含新开空白对话兜底）、
// 双击 AGY 原生标签页打开、拖拽写入 @相对路径、行内新建/重命名、安全移到废纸篓。

(() => {
  const I18N = {
    zh: {
      tabTitle: '文件',
      searchPlaceholder: '查找文件...',
      upTitle: '返回上一级目录',
      collapseTitle: '全部折叠',
      sortTitle: (label, dir) => `排序：${label} (${dir})`,
      sortName: '文件名排序',
      sortCreated: '创建时间排序',
      sortModified: '更新时间排序',
      sortShortName: '文件名',
      sortShortCreated: '创建时间',
      sortShortModified: '更新时间',
      sortAsc: '升序',
      sortDesc: '降序',
      showHiddenTitle: '显示隐藏文件',
      hideHiddenTitle: '隐藏以点开头的文件',
      refreshTitle: '刷新目录树',
      resetRootTitle: '回到工作区根目录',
      langSwitchTitle: '切换中文 / English',
      wsActiveSection: '当前对话工作区',
      wsRecentSection: '最近项目',
      wsCustomPlaceholder: '输入本地文件夹路径...',
      wsCustomGo: '打开',
      noWorkspace: '当前尚未绑定项目目录',
      pickWorkspace: '选择最近项目',
      emptyDir: '此目录为空',
      noSearchMatches: '未找到匹配的文件',
      loading: '正在读取目录...',
      focusExit: '返回项目根',
      focusPrefix: '聚焦：',
      itemsCount: (n) => `${n} 项`,
      searchCount: (n, trunc) => (trunc ? `已显示前 ${n} 条结果` : `找到 ${n} 项`),
      hoverMention: '复制 @相对路径（粘贴进对话框引用）',
      hoverOpenDefault: '用系统默认软件打开',
      ctxOpenAgy: '在 AGY 中打开',
      ctxOpenDefault: '用默认软件打开',
      ctxMention: '引用到对话 (@相对路径)',
      ctxAttachNext: '附加到下一条消息',
      ctxNewFile: '新建文件...',
      ctxNewFolder: '新建文件夹...',
      ctxRename: '重命名...',
      ctxTrash: (win) => (win ? '移到回收站' : '移到废纸篓'),
      ctxCopyAbs: '复制绝对路径',
      ctxCopyRel: '复制相对路径',
      ctxReveal: (win) => (win ? '在资源管理器中显示' : '在访达中显示'),
      ctxTerminal: '在终端中打开目录',
      ctxFocusFolder: '以此目录为根查看',
      ctxRefresh: '刷新',
      newFilePlaceholder: '输入文件名，支持 子目录/文件名',
      newFolderPlaceholder: '输入文件夹名',
      trashTitle: (win) => (win ? '确认移到回收站？' : '确认移到废纸篓？'),
      trashDesc: (name) => `将「${name}」移到系统废纸篓（可在废纸篓中恢复）。`,
      cancel: '取消',
      confirmTrash: (win) => (win ? '移到回收站' : '移到废纸篓'),
      toastCopied: (label) => `已复制：${label}`,
      toastAttached: (name) => `已附加到下一条消息：${name}`,
      toastCreated: (name) => `已创建：${name}`,
      toastRenamed: (name) => `已重命名为：${name}`,
      toastTrashed: (name) => `已移到废纸篓：${name}`,
      toastHiddenOn: '已显示隐藏文件',
      toastHiddenOff: '已隐藏点文件',
      toastSorted: (label, dir) => `已切换：${label} (${dir})`,
      toastCollapsed: '已折叠全部目录',
      toastRefreshed: '已刷新',
      toastOpenedDefault: (name) => `已用默认软件打开：${name}`,
      toastOpenFailed: (msg) => `操作失败：${msg}`,
      errAlreadyExists: '目标名称已存在',
      errInvalidName: '名称无效或包含非法字符',
      errOutsideRoot: '路径超出当前工作区范围',
      errNotFound: '文件或目录不存在',
    },
    en: {
      tabTitle: 'Files',
      searchPlaceholder: 'Find',
      upTitle: 'Go to parent folder',
      collapseTitle: 'Collapse all folders',
      sortTitle: (label, dir) => `Sort: ${label} (${dir})`,
      sortName: 'Name',
      sortCreated: 'Created Time',
      sortModified: 'Modified Time',
      sortShortName: 'Name',
      sortShortCreated: 'Created',
      sortShortModified: 'Updated',
      sortAsc: 'Asc',
      sortDesc: 'Desc',
      showHiddenTitle: 'Show hidden files',
      hideHiddenTitle: 'Hide dotfiles',
      refreshTitle: 'Refresh tree',
      resetRootTitle: 'Back to workspace root',
      langSwitchTitle: 'Switch 中文 / English',
      wsActiveSection: 'Active Workspace',
      wsRecentSection: 'Recent Projects',
      wsCustomPlaceholder: 'Enter local folder path...',
      wsCustomGo: 'Open',
      noWorkspace: 'No active workspace folder',
      pickWorkspace: 'Choose a recent project',
      emptyDir: 'Folder is empty',
      noSearchMatches: 'No matching files found',
      loading: 'Loading...',
      focusExit: 'Back to root',
      focusPrefix: 'Focused: ',
      itemsCount: (n) => `${n} items`,
      searchCount: (n, trunc) => (trunc ? `Showing top ${n} matches` : `${n} matches`),
      hoverMention: 'Copy @relative/path for chat',
      hoverOpenDefault: 'Open with default app',
      ctxOpenAgy: 'Open in Antigravity',
      ctxOpenDefault: 'Open with Default App',
      ctxMention: 'Reference in Chat (@path)',
      ctxAttachNext: 'Attach to Next Message',
      ctxNewFile: 'New File...',
      ctxNewFolder: 'New Folder...',
      ctxRename: 'Rename...',
      ctxTrash: (win) => (win ? 'Move to Recycle Bin' : 'Move to Trash'),
      ctxCopyAbs: 'Copy Path',
      ctxCopyRel: 'Copy Relative Path',
      ctxReveal: (win) => (win ? 'Reveal in Explorer' : 'Reveal in Finder'),
      ctxTerminal: 'Open in Terminal',
      ctxFocusFolder: 'Focus Folder',
      ctxRefresh: 'Refresh',
      newFilePlaceholder: 'File name (supports sub/file.md)',
      newFolderPlaceholder: 'Folder name',
      trashTitle: (win) => (win ? 'Move to Recycle Bin?' : 'Move to Trash?'),
      trashDesc: (name) => `Move "${name}" to Trash (can be restored from Trash).`,
      cancel: 'Cancel',
      confirmTrash: (win) => (win ? 'Move to Recycle Bin' : 'Move to Trash'),
      toastCopied: (label) => `Copied: ${label}`,
      toastAttached: (name) => `Attached to next message: ${name}`,
      toastCreated: (name) => `Created: ${name}`,
      toastRenamed: (name) => `Renamed to: ${name}`,
      toastTrashed: (name) => `Moved to Trash: ${name}`,
      toastHiddenOn: 'Showing hidden files',
      toastHiddenOff: 'Hiding dotfiles',
      toastSorted: (label, dir) => `Sorted by ${label} (${dir})`,
      toastCollapsed: 'Collapsed all folders',
      toastRefreshed: 'Refreshed',
      toastOpenedDefault: (name) => `Opened externally: ${name}`,
      toastOpenFailed: (msg) => `Action failed: ${msg}`,
      errAlreadyExists: 'Target already exists',
      errInvalidName: 'Invalid name or illegal characters',
      errOutsideRoot: 'Path escapes workspace root',
      errNotFound: 'File or folder not found',
    },
  };

  const state = {
    lang: 'zh',
    platform: 'darwin',
    showHidden: false,
    sortBy: 'name',
    sortOrder: 'asc',
    // 宿主当前工作区列表（可能为多根）
    hostWorkspaces: [],
    // 最近打开过的项目（来自 conversation_summaries.db）
    recentWorkspaces: [],
    // 顶层锚定工作区根（用于“返回项目根”）
    anchorRoot: '',
    // 当前正在展示的根目录（可能因“以此目录为根查看”或“↑”而不同于 anchorRoot）
    currentRoot: '',
    currentRootName: '',
    canGoUp: false,
    parentRoot: '',
    // 展开态与缓存：relDir -> items[]
    expandedDirs: new Set(),
    dirCache: new Map(),
    // 选中条目 relPath
    selectedRelPath: '',
    // 搜索态
    searchQuery: '',
    searchItems: [],
    searchTruncated: false,
    searchTimer: null,
    // 行内编辑态：{ mode: 'create-file'|'create-folder'|'rename', parentDir, targetItem }
    inlineEdit: null,
    // 当前树渲染出的平铺行列表（供键盘导航）
    visibleItems: [],
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    wsPickerBtn: $('ws-picker-btn'),
    wsName: $('ws-name'),
    wsDropdown: $('ws-dropdown'),
    wsList: $('ws-list'),
    wsCustomInput: $('ws-custom-input'),
    wsCustomGo: $('ws-custom-go'),
    btnResetRoot: $('btn-reset-root'),
    btnLang: $('btn-lang'),
    searchInput: $('search-input'),
    searchClear: $('search-clear'),
    btnUp: $('btn-up'),
    btnCollapse: $('btn-collapse'),
    btnSort: $('btn-sort'),
    sortDropdown: $('sort-dropdown'),
    btnHidden: $('btn-hidden'),
    icoEyeOff: $('ico-eye-off'),
    icoEyeOn: $('ico-eye-on'),
    btnRefresh: $('btn-refresh'),
    focusBanner: $('focus-banner'),
    focusPath: $('focus-path'),
    focusExit: $('focus-exit'),
    treeViewport: $('tree-viewport'),
    treeRoot: $('tree-root'),
    statusLeft: $('status-left'),
    statusRight: $('status-right'),
    contextMenu: $('context-menu'),
    confirmBackdrop: $('confirm-backdrop'),
    confirmTitle: $('confirm-title'),
    confirmDesc: $('confirm-desc'),
    confirmCancel: $('confirm-cancel'),
    confirmOk: $('confirm-ok'),
    toast: $('toast'),
  };

  let toastTimer = null;
  let confirmResolver = null;

  function t(key, ...args) {
    const dict = I18N[state.lang] || I18N.zh;
    const val = dict[key] ?? I18N.en[key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  }

  function isWin() {
    return state.platform === 'win32';
  }

  function detectDefaultLang(configuredLang) {
    if (configuredLang === 'zh' || configuredLang === 'en') return configuredLang;
    const nav = String(navigator.language || '').toLowerCase();
    return nav.startsWith('zh') ? 'zh' : 'en';
  }

  function translateError(res) {
    if (!res) return 'Unknown error';
    switch (res.code) {
      case 'ALREADY_EXISTS': return t('errAlreadyExists');
      case 'INVALID_NAME': return t('errInvalidName');
      case 'PATH_OUTSIDE_ROOT': return t('errOutsideRoot');
      case 'NOT_FOUND': return t('errNotFound');
      default: return res.error || res.code || 'Unknown error';
    }
  }

  function showToast(message) {
    if (!message) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2000);
  }

  async function apiPost(endpoint, body = {}) {
    const fetcher = window.sidecar?.fetch || fetch;
    const res = await fetcher(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    return res.json();
  }

  function pathBaseName(p) {
    if (!p) return '';
    const clean = p.replace(/[\\/]+$/, '');
    const parts = clean.split(/[\\/]/);
    return parts[parts.length - 1] || clean;
  }

  function uriToDisplayPath(uri) {
    if (!uri) return '';
    if (!uri.startsWith('file://')) return uri;
    try {
      const u = new URL(uri);
      let p = decodeURIComponent(u.pathname);
      if (/^\/[A-Za-z]:/.test(p)) p = p.slice(1);
      return p;
    } catch {
      return uri.replace(/^file:\/\//, '');
    }
  }

  function applyStaticTranslations() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    el.searchInput.placeholder = t('searchPlaceholder');
    el.wsCustomInput.placeholder = t('wsCustomPlaceholder');
    el.wsCustomGo.textContent = t('wsCustomGo');
    el.btnUp.title = t('upTitle');
    el.btnCollapse.title = t('collapseTitle');
    el.btnRefresh.title = t('refreshTitle');
    el.btnResetRoot.title = t('resetRootTitle');
    el.btnLang.title = t('langSwitchTitle');
    el.btnLang.textContent = state.lang === 'zh' ? '中' : 'EN';
    el.focusExit.textContent = t('focusExit');
    updateSortButtonUi();
    updateHiddenButtonUi();
    syncTabTitle();
  }

  function sortLabel(sortBy, short = false) {
    if (sortBy === 'created') return short ? t('sortShortCreated') : t('sortCreated');
    if (sortBy === 'modified') return short ? t('sortShortModified') : t('sortModified');
    return short ? t('sortShortName') : t('sortName');
  }

  function updateSortButtonUi() {
    const isCustom = state.sortBy !== 'name' || state.sortOrder !== 'asc';
    el.btnSort.classList.toggle('active', isCustom);
    const dirLabel = state.sortOrder === 'desc' ? t('sortDesc') : t('sortAsc');
    el.btnSort.title = t('sortTitle', sortLabel(state.sortBy, true), dirLabel);
    if (!el.sortDropdown.hidden) {
      renderSortDropdown();
    }
  }

  function formatStatusRight() {
    const parts = [];
    if (state.sortBy !== 'name' || state.sortOrder !== 'asc') {
      const arrow = state.sortOrder === 'desc' ? '↓' : '↑';
      parts.push(`${sortLabel(state.sortBy, true)} ${arrow}`);
    }
    if (state.showHidden) {
      parts.push('.*');
    }
    return parts.join(' · ');
  }

  function renderSortDropdown() {
    const options = [
      { key: 'name', label: t('sortName'), defaultOrder: 'asc' },
      { key: 'created', label: t('sortCreated'), defaultOrder: 'desc' },
      { key: 'modified', label: t('sortModified'), defaultOrder: 'desc' },
    ];
    el.sortDropdown.innerHTML = '';
    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sort-option';
      const isSelected = state.sortBy === opt.key;
      if (isSelected) btn.classList.add('active');
      btn.setAttribute('role', 'menuitemradio');
      btn.setAttribute('aria-checked', String(isSelected));

      const lbl = document.createElement('span');
      lbl.textContent = opt.label;
      btn.appendChild(lbl);

      const dirTag = document.createElement('span');
      dirTag.className = 'sort-dir-tag';
      dirTag.textContent = isSelected ? (state.sortOrder === 'desc' ? '↓' : '↑') : '';
      btn.appendChild(dirTag);

      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (state.sortBy === opt.key) {
          state.sortOrder = state.sortOrder === 'desc' ? 'asc' : 'desc';
        } else {
          state.sortBy = opt.key;
          state.sortOrder = opt.defaultOrder;
        }
        toggleSortDropdown(false);
        updateSortButtonUi();
        apiPost('/api/state', { sortBy: state.sortBy, sortOrder: state.sortOrder }).catch(() => {});
        const dirText = state.sortOrder === 'desc' ? t('sortDesc') : t('sortAsc');
        showToast(t('toastSorted', sortLabel(state.sortBy, true), dirText));
        await refreshCurrentTree();
      });

      el.sortDropdown.appendChild(btn);
    }
  }

  function toggleSortDropdown(forceOpen) {
    const next = forceOpen !== undefined ? Boolean(forceOpen) : el.sortDropdown.hidden;
    if (next) {
      hideContextMenu();
      toggleWorkspaceDropdown(false);
      renderSortDropdown();
      el.sortDropdown.hidden = false;
      el.btnSort.setAttribute('aria-expanded', 'true');
    } else {
      el.sortDropdown.hidden = true;
      el.btnSort.setAttribute('aria-expanded', 'false');
    }
  }

  function updateHiddenButtonUi() {
    el.btnHidden.classList.toggle('active', state.showHidden);
    el.btnHidden.setAttribute('aria-pressed', String(state.showHidden));
    el.btnHidden.title = state.showHidden ? t('hideHiddenTitle') : t('showHiddenTitle');
    el.icoEyeOff.hidden = state.showHidden;
    el.icoEyeOn.hidden = !state.showHidden;
  }

  function syncTabTitle() {
    if (!window.sidecar?.ui?.setTabTitle) return;
    const base = t('tabTitle');
    const title = state.currentRootName ? `${base} · ${state.currentRootName}` : base;
    window.sidecar.ui.setTabTitle(title);
  }

  // --- SVG 图标生成 ---
  function chevronSvg() {
    return '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.25 10 8l-4 3.75"/></svg>';
  }

  function folderSvg(expanded) {
    if (expanded) {
      return '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1.75 4.25A1.25 1.25 0 0 1 3 3h2.6c.4 0 .78.19 1.02.5l.52.68c.24.31.62.5 1.02.5h4.34a1.25 1.25 0 0 1 1.25 1.25v.82H2.75l-.95 5.45V4.25Z"/><path d="M2.25 6.75h12l-1.1 5.5a1.25 1.25 0 0 1-1.22 1H3.15a1.1 1.1 0 0 1-1.08-1.32l.18-.93"/></svg>';
    }
    return '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1.75 4.25A1.25 1.25 0 0 1 3 3h2.6c.4 0 .78.19 1.02.5l.52.68c.24.31.62.5 1.02.5h4.6A1.25 1.25 0 0 1 14 5.93v5.82A1.25 1.25 0 0 1 12.75 13h-9.5A1.25 1.25 0 0 1 2 11.75l-.25-7.5Z"/></svg>';
  }

  function fileSvg() {
    return '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2.25h5l3 3v8.5A1 1 0 0 1 11 14.75H4a1 1 0 0 1-1-1v-10.5a1 1 0 0 1 1-1Z"/><path d="M8.75 2.5v3h3"/></svg>';
  }

  function fileExtClass(ext) {
    if (ext === '.md' || ext === '.mdx' || ext === '.txt') return 'ext-md';
    if (['.json', '.yaml', '.yml', '.toml', '.xml', '.env'].includes(ext)) return 'ext-json';
    if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico'].includes(ext)) return 'ext-img';
    if (['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.go', '.rs', '.sh', '.css', '.html', '.sql'].includes(ext)) return 'ext-code';
    return '';
  }

  // --- 剪贴板双保险 ---
  async function copyText(text, label) {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      // iframe 权限受限时走后端 OS 剪贴板兜底
    }
    if (!ok) {
      const res = await apiPost('/api/copy', { text });
      ok = Boolean(res?.ok);
    }
    if (ok) {
      showToast(t('toastCopied', label || text));
    } else {
      showToast(t('toastOpenFailed', 'Clipboard unavailable'));
    }
  }

  // --- AGY 原生标签页打开与附加消息 ---
  function openInAgyNativeTab(item) {
    if (!item || item.isDirectory) return;
    if (window.sidecar?.ui?.toggleAuxPane) {
      window.sidecar.ui.toggleAuxPane({
        tabType: 'fileView',
        uri: item.fileUri,
      });
    } else {
      openDefault(item);
    }
  }

  function attachToNextMessage(item) {
    if (!item) return;
    if (window.sidecar?.ui?.addArtifactComment) {
      window.sidecar.ui.addArtifactComment({
        uri: item.fileUri,
        pageTitle: item.relPath || item.name,
        comment: item.mention || `@${item.relPath}`,
      });
      showToast(t('toastAttached', item.name));
    } else {
      copyText(item.mention, item.mention);
    }
  }

  async function openDefault(item) {
    const res = await apiPost('/api/open-default', {
      root: state.currentRoot,
      relPath: item ? item.relPath : '',
    });
    if (res.ok) {
      showToast(t('toastOpenedDefault', item ? item.name : state.currentRootName));
    } else {
      showToast(t('toastOpenFailed', translateError(res)));
    }
  }

  async function revealInFinder(item) {
    const res = await apiPost('/api/reveal', {
      root: state.currentRoot,
      relPath: item ? item.relPath : '',
    });
    if (!res.ok) showToast(t('toastOpenFailed', translateError(res)));
  }

  async function openInTerminal(item) {
    const res = await apiPost('/api/open-terminal', {
      root: state.currentRoot,
      relPath: item ? item.relPath : '',
    });
    if (!res.ok) showToast(t('toastOpenFailed', translateError(res)));
  }

  // --- 确认弹窗 ---
  function askConfirm(title, desc, okText) {
    el.confirmTitle.textContent = title;
    el.confirmDesc.textContent = desc;
    el.confirmCancel.textContent = t('cancel');
    el.confirmOk.textContent = okText;
    el.confirmBackdrop.hidden = false;
    el.confirmOk.focus();
    return new Promise((resolve) => {
      confirmResolver = resolve;
    });
  }

  function closeConfirm(result) {
    el.confirmBackdrop.hidden = true;
    if (confirmResolver) {
      const fn = confirmResolver;
      confirmResolver = null;
      fn(result);
    }
  }

  // --- 目录树加载与刷新 ---
  async function loadDir(relDir = '') {
    const res = await apiPost('/api/tree', {
      root: state.currentRoot,
      dir: relDir,
      showHidden: state.showHidden,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
    });
    if (!res.ok) {
      return { ok: false, res };
    }
    if (relDir === '') {
      state.currentRoot = res.root;
      state.currentRootName = res.rootName;
      state.canGoUp = Boolean(res.canGoUp);
      state.parentRoot = res.parentRoot || '';
    }
    state.dirCache.set(relDir, res.items || []);
    return { ok: true, res };
  }

  async function setWorkspaceRoot(nextRoot, { updateAnchor = false, persist = true } = {}) {
    if (!nextRoot) return;
    const normalized = uriToDisplayPath(nextRoot);
    if (!normalized) return;

    const changed = normalized !== state.currentRoot;
    state.currentRoot = normalized;
    if (updateAnchor || !state.anchorRoot) {
      state.anchorRoot = normalized;
    }
    if (changed) {
      state.expandedDirs.clear();
      state.dirCache.clear();
      state.selectedRelPath = '';
      state.inlineEdit = null;
    }

    el.treeRoot.innerHTML = `<div class="empty-state">${escapeHtml(t('loading'))}</div>`;
    const { ok, res } = await loadDir('');
    if (!ok) {
      el.wsName.textContent = pathBaseName(normalized) || t('noWorkspace');
      el.treeRoot.innerHTML = `<div class="empty-state">${escapeHtml(translateError(res))}</div>`;
      return;
    }

    if (persist) {
      apiPost('/api/state', { lastRoot: state.currentRoot }).catch(() => {});
    }

    updateWorkspaceHeaderUi();
    if (state.searchQuery) {
      await runSearch(state.searchQuery);
    } else {
      renderTree();
    }
  }

  function updateWorkspaceHeaderUi() {
    el.wsName.textContent = state.currentRootName || t('noWorkspace');
    el.wsPickerBtn.title = state.currentRoot || '';
    el.btnUp.disabled = !state.canGoUp;
    const isFocusedSubdir = Boolean(state.anchorRoot && state.currentRoot && state.currentRoot !== state.anchorRoot);
    el.btnResetRoot.hidden = !isFocusedSubdir;
    el.focusBanner.hidden = !isFocusedSubdir;
    if (isFocusedSubdir) {
      el.focusPath.textContent = `${t('focusPrefix')}${state.currentRoot}`;
      el.focusPath.title = state.currentRoot;
    }
    syncTabTitle();
  }

  async function refreshCurrentTree({ showFeedback = false } = {}) {
    if (!state.currentRoot) return;
    if (state.searchQuery) {
      await runSearch(state.searchQuery);
      if (showFeedback) showToast(t('toastRefreshed'));
      return;
    }
    const expandedList = Array.from(state.expandedDirs).sort((a, b) => a.length - b.length);
    state.dirCache.clear();
    const rootLoad = await loadDir('');
    if (!rootLoad.ok) {
      renderTree();
      return;
    }
    for (const dir of expandedList) {
      const sub = await loadDir(dir);
      if (!sub.ok) state.expandedDirs.delete(dir);
    }
    updateWorkspaceHeaderUi();
    renderTree();
    if (showFeedback) showToast(t('toastRefreshed'));
  }

  async function toggleDirectory(item) {
    if (!item || !item.isDirectory) return;
    const rel = item.relPath;
    if (state.expandedDirs.has(rel)) {
      state.expandedDirs.delete(rel);
      renderTree();
      return;
    }
    state.expandedDirs.add(rel);
    if (!state.dirCache.has(rel)) {
      await loadDir(rel);
    }
    renderTree();
  }

  // --- 递归搜索 ---
  async function runSearch(rawQuery) {
    const query = String(rawQuery || '').trim();
    state.searchQuery = query;
    el.searchClear.hidden = !query;
    if (!query) {
      state.searchItems = [];
      state.searchTruncated = false;
      renderTree();
      return;
    }
    if (!state.currentRoot) return;
    const res = await apiPost('/api/search', {
      root: state.currentRoot,
      query,
      showHidden: state.showHidden,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
    });
    if (!res.ok) {
      showToast(t('toastOpenFailed', translateError(res)));
      return;
    }
    state.searchItems = res.items || [];
    state.searchTruncated = Boolean(res.truncated);
    renderSearchResults();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightName(text, query) {
    const safeText = escapeHtml(text);
    const tokens = String(query || '').trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return safeText;
    const escapedTokens = tokens.map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escapedTokens.join('|')})`, 'gi');
    return safeText.replace(re, '<span class="match-hl">$1</span>');
  }

  // --- 行内创建与重命名 ---
  async function startInlineCreate(parentDir, kind) {
    if (state.searchQuery) {
      el.searchInput.value = '';
      state.searchQuery = '';
      el.searchClear.hidden = true;
    }
    if (parentDir) {
      state.expandedDirs.add(parentDir);
      if (!state.dirCache.has(parentDir)) {
        await loadDir(parentDir);
      }
    }
    state.inlineEdit = {
      mode: kind === 'folder' ? 'create-folder' : 'create-file',
      parentDir: parentDir || '',
      targetItem: null,
    };
    renderTree();
  }

  function startInlineRename(item) {
    if (!item) return;
    state.inlineEdit = {
      mode: 'rename',
      parentDir: parentDirOf(item.relPath),
      targetItem: item,
    };
    if (state.searchQuery) renderSearchResults();
    else renderTree();
  }

  function parentDirOf(relPath) {
    const idx = String(relPath || '').lastIndexOf('/');
    return idx === -1 ? '' : relPath.slice(0, idx);
  }

  function buildInlineInputRow(depth, kind, initialValue, onCommit) {
    const row = document.createElement('div');
    row.className = 'inline-edit-row';
    row.style.paddingLeft = `${8 + depth * 14}px`;

    const spacer = document.createElement('span');
    spacer.className = 'row-chevron spacer';
    row.appendChild(spacer);

    const icon = document.createElement('span');
    icon.className = `row-icon ${kind === 'folder' ? 'is-dir' : 'is-file'}`;
    icon.innerHTML = kind === 'folder' ? folderSvg(false) : fileSvg();
    row.appendChild(icon);

    const input = document.createElement('input');
    input.className = 'inline-input';
    input.type = 'text';
    input.value = initialValue;
    input.placeholder = kind === 'folder' ? t('newFolderPlaceholder') : t('newFilePlaceholder');
    input.autocomplete = 'off';
    input.spellcheck = false;
    row.appendChild(input);

    let finished = false;
    const cancel = () => {
      if (finished) return;
      finished = true;
      state.inlineEdit = null;
      if (state.searchQuery) renderSearchResults();
      else renderTree();
    };
    const commit = async () => {
      if (finished) return;
      finished = true;
      const val = input.value.trim();
      state.inlineEdit = null;
      if (!val || val === initialValue) {
        if (state.searchQuery) renderSearchResults();
        else renderTree();
        return;
      }
      await onCommit(val);
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        commit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    });
    input.addEventListener('blur', () => {
      // 失焦时自动取消，避免误提交不完整文件名
      cancel();
    });

    requestAnimationFrame(() => {
      input.focus();
      if (initialValue) {
        const dotIdx = kind === 'file' ? initialValue.lastIndexOf('.') : -1;
        if (dotIdx > 0) {
          input.setSelectionRange(0, dotIdx);
        } else {
          input.select();
        }
      }
    });

    return row;
  }

  // --- 渲染树节点与搜索结果 ---
  function createEntryRow(item, depth, { isSearch = false } = {}) {
    if (
      state.inlineEdit?.mode === 'rename' &&
      state.inlineEdit.targetItem?.relPath === item.relPath
    ) {
      return buildInlineInputRow(
        depth,
        item.isDirectory ? 'folder' : 'file',
        item.name,
        async (newName) => {
          const res = await apiPost('/api/rename', {
            root: state.currentRoot,
            relPath: item.relPath,
            newName,
          });
          if (!res.ok) {
            showToast(t('toastOpenFailed', translateError(res)));
            if (state.searchQuery) renderSearchResults();
            else renderTree();
            return;
          }
          // 若重命名的是已展开目录，同步更新展开集合中的路径前缀
          if (item.isDirectory) {
            const oldPrefix = item.relPath;
            const newPrefix = res.entry.relPath;
            const nextExpanded = new Set();
            for (const d of state.expandedDirs) {
              if (d === oldPrefix) nextExpanded.add(newPrefix);
              else if (d.startsWith(`${oldPrefix}/`)) nextExpanded.add(`${newPrefix}${d.slice(oldPrefix.length)}`);
              else nextExpanded.add(d);
            }
            state.expandedDirs = nextExpanded;
          }
          state.selectedRelPath = res.entry.relPath;
          showToast(t('toastRenamed', res.entry.name));
          await refreshCurrentTree();
        }
      );
    }

    const row = document.createElement('div');
    row.className = 'tree-row';
    if (item.isHidden) row.classList.add('hidden-entry');
    if (state.selectedRelPath === item.relPath) row.classList.add('selected');
    row.style.paddingLeft = `${8 + depth * 14}px`;
    row.dataset.relPath = item.relPath;
    row.setAttribute('role', 'treeitem');
    row.setAttribute('aria-selected', String(state.selectedRelPath === item.relPath));
    row.title = item.relPath;
    row.draggable = true;

    const chevron = document.createElement('span');
    const isExpanded = !isSearch && item.isDirectory && state.expandedDirs.has(item.relPath);
    chevron.className = `row-chevron${item.isDirectory && !isSearch ? (isExpanded ? ' expanded' : '') : ' spacer'}`;
    if (item.isDirectory && !isSearch) {
      chevron.innerHTML = chevronSvg();
    }
    row.appendChild(chevron);

    const icon = document.createElement('span');
    icon.className = `row-icon ${item.isDirectory ? 'is-dir' : `is-file ${fileExtClass(item.ext)}`}`;
    icon.innerHTML = item.isDirectory ? folderSvg(isExpanded) : fileSvg();
    row.appendChild(icon);

    const label = document.createElement('span');
    label.className = 'row-label';
    if (isSearch) {
      label.innerHTML = highlightName(item.name, state.searchQuery);
    } else {
      label.textContent = item.name;
    }
    row.appendChild(label);

    if (isSearch) {
      const parent = parentDirOf(item.relPath);
      if (parent) {
        const sub = document.createElement('span');
        sub.className = 'row-subpath';
        sub.textContent = parent;
        row.appendChild(sub);
      }
    }

    // 悬浮快捷按钮：@ 复制相对引用 & ↗ 用默认软件打开
    const actions = document.createElement('span');
    actions.className = 'row-actions';

    const btnMention = document.createElement('button');
    btnMention.className = 'row-action-btn';
    btnMention.type = 'button';
    btnMention.textContent = '@';
    btnMention.title = t('hoverMention');
    btnMention.addEventListener('click', (e) => {
      e.stopPropagation();
      copyText(item.mention, item.mention);
    });
    actions.appendChild(btnMention);

    const btnExt = document.createElement('button');
    btnExt.className = 'row-action-btn';
    btnExt.type = 'button';
    btnExt.title = t('hoverOpenDefault');
    btnExt.innerHTML = '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.75h3.75V6.5"/><path d="M6.75 9.25 13.25 2.75"/><path d="M12 9.25v3a1 1 0 0 1-1 1H3.75a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/></svg>';
    btnExt.addEventListener('click', (e) => {
      e.stopPropagation();
      openDefault(item);
    });
    actions.appendChild(btnExt);

    row.appendChild(actions);

    // 单击：文件夹切换展开/收起，文件选中
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      hideContextMenu();
      state.selectedRelPath = item.relPath;
      if (item.isDirectory && !isSearch) {
        toggleDirectory(item);
      } else {
        updateSelectedRowClass();
      }
    });

    // 双击：文件在 AGY 原生标签页打开；搜索态目录聚焦查看
    row.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (item.isDirectory) {
        if (isSearch) {
          focusFolder(item);
        }
      } else {
        openInAgyNativeTab(item);
      }
    });

    // 右键：弹出 Otty 适配菜单
    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.selectedRelPath = item.relPath;
      updateSelectedRowClass();
      openContextMenu(e.clientX, e.clientY, item);
    });

    // 拖拽：写入 @相对路径 与 file:// URI
    row.addEventListener('dragstart', (e) => {
      row.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData('text/plain', item.mention || `@${item.relPath}`);
        e.dataTransfer.setData('text/uri-list', item.fileUri);
      }
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('dragging');
    });

    return row;
  }

  function updateSelectedRowClass() {
    const rows = el.treeRoot.querySelectorAll('.tree-row');
    for (const r of rows) {
      const sel = r.dataset.relPath === state.selectedRelPath;
      r.classList.toggle('selected', sel);
      r.setAttribute('aria-selected', String(sel));
    }
  }

  function renderTree() {
    el.treeRoot.innerHTML = '';
    state.visibleItems = [];

    if (!state.currentRoot) {
      const box = document.createElement('div');
      box.className = 'empty-state';
      box.innerHTML = `<div>${escapeHtml(t('noWorkspace'))}</div>`;
      if (state.recentWorkspaces.length > 0) {
        const btn = document.createElement('button');
        btn.className = 'empty-state-btn';
        btn.type = 'button';
        btn.textContent = t('pickWorkspace');
        btn.addEventListener('click', () => toggleWorkspaceDropdown(true));
        box.appendChild(btn);
      }
      el.treeRoot.appendChild(box);
      el.statusLeft.textContent = '';
      el.statusRight.textContent = '';
      return;
    }

    const frag = document.createDocumentFragment();

    const maybeAppendInlineCreate = (dirRel, depth) => {
      if (
        state.inlineEdit &&
        (state.inlineEdit.mode === 'create-file' || state.inlineEdit.mode === 'create-folder') &&
        state.inlineEdit.parentDir === dirRel
      ) {
        const kind = state.inlineEdit.mode === 'create-folder' ? 'folder' : 'file';
        frag.appendChild(
          buildInlineInputRow(depth, kind, '', async (name) => {
            const res = await apiPost('/api/create', {
              root: state.currentRoot,
              parentDir: dirRel,
              name,
              kind,
            });
            if (!res.ok) {
              showToast(t('toastOpenFailed', translateError(res)));
              renderTree();
              return;
            }
            if (dirRel) state.expandedDirs.add(dirRel);
            state.selectedRelPath = res.entry.relPath;
            showToast(t('toastCreated', res.entry.name));
            await refreshCurrentTree();
          })
        );
      }
    };

    const appendDirChildren = (dirRel, depth) => {
      maybeAppendInlineCreate(dirRel, depth);
      const items = state.dirCache.get(dirRel) || [];
      for (const item of items) {
        state.visibleItems.push(item);
        frag.appendChild(createEntryRow(item, depth, { isSearch: false }));
        if (item.isDirectory && state.expandedDirs.has(item.relPath)) {
          appendDirChildren(item.relPath, depth + 1);
        }
      }
    };

    appendDirChildren('', 0);

    if (frag.childNodes.length === 0) {
      el.treeRoot.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyDir'))}</div>`;
    } else {
      el.treeRoot.appendChild(frag);
    }

    const rootCount = (state.dirCache.get('') || []).length;
    el.statusLeft.textContent = t('itemsCount', rootCount);
    el.statusRight.textContent = formatStatusRight();
  }

  function renderSearchResults() {
    el.treeRoot.innerHTML = '';
    state.visibleItems = [...state.searchItems];
    if (!state.searchItems.length) {
      el.treeRoot.innerHTML = `<div class="empty-state">${escapeHtml(t('noSearchMatches'))}</div>`;
      el.statusLeft.textContent = t('searchCount', 0, false);
      el.statusRight.textContent = formatStatusRight();
      return;
    }
    const frag = document.createDocumentFragment();
    for (const item of state.searchItems) {
      frag.appendChild(createEntryRow(item, 0, { isSearch: true }));
    }
    el.treeRoot.appendChild(frag);
    el.statusLeft.textContent = t('searchCount', state.searchItems.length, state.searchTruncated);
    el.statusRight.textContent = formatStatusRight();
  }

  async function focusFolder(item) {
    if (!item || !item.isDirectory) return;
    if (state.searchQuery) {
      el.searchInput.value = '';
      state.searchQuery = '';
      el.searchClear.hidden = true;
    }
    await setWorkspaceRoot(item.fullPath, { updateAnchor: false, persist: false });
  }

  async function handleTrash(item) {
    if (!item) return;
    const confirmed = await askConfirm(
      t('trashTitle', isWin()),
      t('trashDesc', item.relPath),
      t('confirmTrash', isWin())
    );
    if (!confirmed) return;
    const res = await apiPost('/api/trash', {
      root: state.currentRoot,
      relPath: item.relPath,
    });
    if (!res.ok) {
      showToast(t('toastOpenFailed', translateError(res)));
      return;
    }
    if (state.selectedRelPath === item.relPath) state.selectedRelPath = '';
    showToast(t('toastTrashed', item.name));
    await refreshCurrentTree();
  }

  // --- 右键上下文菜单 ---
  function openContextMenu(clientX, clientY, item) {
    toggleSortDropdown(false);
    const win = isWin();
    const groups = [];

    if (item) {
      const openGroup = [];
      if (!item.isDirectory) {
        openGroup.push({ label: t('ctxOpenAgy'), primary: true, action: () => openInAgyNativeTab(item) });
      }
      openGroup.push({ label: t('ctxOpenDefault'), action: () => openDefault(item) });
      openGroup.push({ label: t('ctxMention'), action: () => copyText(item.mention, item.mention) });
      if (window.sidecar?.ui?.addArtifactComment) {
        openGroup.push({ label: t('ctxAttachNext'), action: () => attachToNextMessage(item) });
      }
      groups.push(openGroup);

      const parentForNew = item.isDirectory ? item.relPath : parentDirOf(item.relPath);
      groups.push([
        { label: t('ctxNewFile'), action: () => startInlineCreate(parentForNew, 'file') },
        { label: t('ctxNewFolder'), action: () => startInlineCreate(parentForNew, 'folder') },
        { label: t('ctxRename'), shortcut: 'F2', action: () => startInlineRename(item) },
        { label: t('ctxTrash', win), danger: true, action: () => handleTrash(item) },
      ]);

      groups.push([
        { label: t('ctxCopyAbs'), action: () => copyText(item.fullPath, item.fullPath) },
        { label: t('ctxCopyRel'), action: () => copyText(item.relPath, item.relPath) },
        { label: t('ctxReveal', win), action: () => revealInFinder(item) },
      ]);

      const navGroup = [
        { label: t('ctxTerminal'), action: () => openInTerminal(item) },
      ];
      if (item.isDirectory) {
        navGroup.push({ label: t('ctxFocusFolder'), action: () => focusFolder(item) });
      }
      navGroup.push({ label: t('ctxRefresh'), action: () => refreshCurrentTree({ showFeedback: true }) });
      groups.push(navGroup);
    } else if (state.currentRoot) {
      // 树空白区域右键：在根目录新建/打开/刷新
      groups.push([
        { label: t('ctxNewFile'), action: () => startInlineCreate('', 'file') },
        { label: t('ctxNewFolder'), action: () => startInlineCreate('', 'folder') },
      ]);
      groups.push([
        { label: t('ctxCopyAbs'), action: () => copyText(state.currentRoot, state.currentRoot) },
        { label: t('ctxReveal', win), action: () => revealInFinder(null) },
        { label: t('ctxTerminal'), action: () => openInTerminal(null) },
        { label: t('ctxRefresh'), action: () => refreshCurrentTree({ showFeedback: true }) },
      ]);
    } else {
      return;
    }

    el.contextMenu.innerHTML = '';
    groups.forEach((group, gIdx) => {
      if (gIdx > 0) {
        const sep = document.createElement('div');
        sep.className = 'ctx-sep';
        el.contextMenu.appendChild(sep);
      }
      for (const entry of group) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ctx-item';
        if (entry.primary) btn.classList.add('primary');
        if (entry.danger) btn.classList.add('danger');
        btn.setAttribute('role', 'menuitem');

        const lbl = document.createElement('span');
        lbl.textContent = entry.label;
        btn.appendChild(lbl);

        if (entry.shortcut) {
          const sc = document.createElement('span');
          sc.className = 'ctx-shortcut';
          sc.textContent = entry.shortcut;
          btn.appendChild(sc);
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideContextMenu();
          entry.action();
        });
        el.contextMenu.appendChild(btn);
      }
    });

    el.contextMenu.hidden = false;
    const rect = el.contextMenu.getBoundingClientRect();
    const maxX = Math.max(6, window.innerWidth - rect.width - 6);
    const maxY = Math.max(6, window.innerHeight - rect.height - 6);
    el.contextMenu.style.left = `${Math.min(clientX, maxX)}px`;
    el.contextMenu.style.top = `${Math.min(clientY, maxY)}px`;
  }

  function hideContextMenu() {
    el.contextMenu.hidden = true;
  }

  // --- 工作区下拉选择器 ---
  function renderWorkspaceDropdown() {
    el.wsList.innerHTML = '';
    const seen = new Set();
    const addSection = (title, list, isLive) => {
      const filtered = [];
      for (const ws of list) {
        const p = uriToDisplayPath(ws.path || ws.uri || ws);
        if (!p) continue;
        const key = isWin() || state.platform === 'darwin' ? p.toLowerCase() : p;
        if (seen.has(key)) continue;
        seen.add(key);
        filtered.push({ path: p, name: ws.name || pathBaseName(p) });
      }
      if (!filtered.length) return;
      const header = document.createElement('div');
      header.className = 'ws-section-label';
      header.textContent = title;
      el.wsList.appendChild(header);

      for (const item of filtered) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ws-item';
        if (state.currentRoot && item.path.toLowerCase() === state.currentRoot.toLowerCase()) {
          btn.classList.add('active');
        }
        btn.innerHTML = `
          <span class="ws-dot${isLive ? ' live' : ''}"></span>
          <span class="ws-item-text">
            <span class="ws-item-name">${escapeHtml(item.name)}</span>
            <span class="ws-item-path">${escapeHtml(item.path)}</span>
          </span>
        `;
        btn.addEventListener('click', () => {
          toggleWorkspaceDropdown(false);
          setWorkspaceRoot(item.path, { updateAnchor: true, persist: true });
        });
        el.wsList.appendChild(btn);
      }
    };

    addSection(t('wsActiveSection'), state.hostWorkspaces, true);
    addSection(t('wsRecentSection'), state.recentWorkspaces, false);
  }

  function toggleWorkspaceDropdown(forceOpen) {
    const next = forceOpen !== undefined ? Boolean(forceOpen) : el.wsDropdown.hidden;
    if (next) {
      hideContextMenu();
      toggleSortDropdown(false);
      renderWorkspaceDropdown();
      el.wsDropdown.hidden = false;
    } else {
      el.wsDropdown.hidden = true;
    }
  }

  // --- 四级工作区感知（兼容新开空白对话与多根项目热切） ---
  async function resolveInitialWorkspace(savedLastRoot) {
    const sidecar = window.sidecar;

    // 1. 宿主推送的当前工作区（带短超时，防空白新对话挂死）
    if (sidecar?.getWorkspaceUris) {
      try {
        const uris = await Promise.race([
          sidecar.getWorkspaceUris(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 350)),
        ]);
        if (Array.isArray(uris) && uris.length > 0) {
          state.hostWorkspaces = uris.map((u) => ({ path: uriToDisplayPath(u), uri: u }));
          return state.hostWorkspaces[0].path;
        }
      } catch {
        // 空白对话或宿主尚未推送，平滑降级到下一层
      }
    }

    // 2. 对话元数据反查
    const convId = sidecar?.conversationId || new URLSearchParams(window.location.search).get('conversationId');
    if (convId && sidecar?.agent?.getConversationMetadata) {
      try {
        const metaRes = await sidecar.agent.getConversationMetadata(convId);
        const meta = metaRes?.response?.conversationMetadata?.metadata || metaRes?.response?.conversation_metadata?.metadata;
        const uri = meta?.workspaces?.[0]?.workspaceFolderAbsoluteUri || meta?.workspaceUris?.[0];
        if (uri) {
          const p = uriToDisplayPath(uri);
          state.hostWorkspaces = [{ path: p, uri }];
          return p;
        }
      } catch {
        // 忽略元数据未就绪情况
      }
    }

    // 3. 最近活跃项目（来自 conversation_summaries.db）
    if (state.recentWorkspaces.length > 0) {
      return state.recentWorkspaces[0].path;
    }

    // 4. 上次持久化目录
    if (savedLastRoot) {
      return savedLastRoot;
    }
    return '';
  }

  // --- 全局事件绑定 ---
  function bindEvents() {
    el.wsPickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWorkspaceDropdown();
    });

    el.wsCustomGo.addEventListener('click', () => {
      const p = el.wsCustomInput.value.trim();
      if (!p) return;
      toggleWorkspaceDropdown(false);
      el.wsCustomInput.value = '';
      setWorkspaceRoot(p, { updateAnchor: true, persist: true });
    });

    el.wsCustomInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el.wsCustomGo.click();
      } else if (e.key === 'Escape') {
        toggleWorkspaceDropdown(false);
      }
    });

    el.btnResetRoot.addEventListener('click', () => {
      if (state.anchorRoot) {
        setWorkspaceRoot(state.anchorRoot, { updateAnchor: false, persist: false });
      }
    });

    el.focusExit.addEventListener('click', () => {
      if (state.anchorRoot) {
        setWorkspaceRoot(state.anchorRoot, { updateAnchor: false, persist: false });
      }
    });

    el.btnLang.addEventListener('click', async () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      applyStaticTranslations();
      if (state.searchQuery) renderSearchResults();
      else renderTree();
      apiPost('/api/state', { lang: state.lang }).catch(() => {});
    });

    el.searchInput.addEventListener('input', () => {
      clearTimeout(state.searchTimer);
      const q = el.searchInput.value;
      el.searchClear.hidden = !q;
      state.searchTimer = setTimeout(() => {
        runSearch(q);
      }, 140);
    });

    el.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        el.searchInput.value = '';
        runSearch('');
        el.treeViewport.focus();
      }
    });

    el.searchClear.addEventListener('click', () => {
      el.searchInput.value = '';
      runSearch('');
      el.searchInput.focus();
    });

    el.btnUp.addEventListener('click', () => {
      if (state.canGoUp && state.parentRoot) {
        setWorkspaceRoot(state.parentRoot, { updateAnchor: false, persist: false });
      }
    });

    el.btnCollapse.addEventListener('click', () => {
      state.expandedDirs.clear();
      if (state.searchQuery) {
        el.searchInput.value = '';
        runSearch('');
      } else {
        renderTree();
      }
      showToast(t('toastCollapsed'));
    });

    el.btnSort.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSortDropdown();
    });

    el.btnHidden.addEventListener('click', async () => {
      state.showHidden = !state.showHidden;
      updateHiddenButtonUi();
      apiPost('/api/state', { showHidden: state.showHidden }).catch(() => {});
      showToast(state.showHidden ? t('toastHiddenOn') : t('toastHiddenOff'));
      await refreshCurrentTree();
    });

    el.btnRefresh.addEventListener('click', () => {
      refreshCurrentTree({ showFeedback: true });
    });

    el.treeViewport.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY, null);
    });

    // 树键盘导航与快捷键
    el.treeViewport.addEventListener('keydown', (e) => {
      if (state.inlineEdit || !el.confirmBackdrop.hidden) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        el.searchInput.focus();
        el.searchInput.select();
        return;
      }

      const items = state.visibleItems;
      if (!items.length) return;
      const curIdx = items.findIndex((it) => it.relPath === state.selectedRelPath);
      const curItem = curIdx >= 0 ? items[curIdx] : null;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = items[Math.min(items.length - 1, curIdx + 1)];
        if (next) {
          state.selectedRelPath = next.relPath;
          updateSelectedRowClass();
          scrollSelectedIntoView();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = items[Math.max(0, curIdx <= 0 ? 0 : curIdx - 1)];
        if (prev) {
          state.selectedRelPath = prev.relPath;
          updateSelectedRowClass();
          scrollSelectedIntoView();
        }
      } else if (e.key === 'ArrowRight' && curItem?.isDirectory && !state.searchQuery) {
        e.preventDefault();
        if (!state.expandedDirs.has(curItem.relPath)) toggleDirectory(curItem);
      } else if (e.key === 'ArrowLeft' && curItem && !state.searchQuery) {
        e.preventDefault();
        if (curItem.isDirectory && state.expandedDirs.has(curItem.relPath)) {
          toggleDirectory(curItem);
        } else {
          const parent = parentDirOf(curItem.relPath);
          if (parent) {
            state.selectedRelPath = parent;
            updateSelectedRowClass();
            scrollSelectedIntoView();
          }
        }
      } else if (e.key === 'F2' && curItem) {
        e.preventDefault();
        startInlineRename(curItem);
      } else if (e.key === 'Enter' && curItem) {
        e.preventDefault();
        if (curItem.isDirectory) {
          if (state.searchQuery) focusFolder(curItem);
          else toggleDirectory(curItem);
        } else {
          openInAgyNativeTab(curItem);
        }
      }
    });

    document.addEventListener('click', (e) => {
      if (!el.contextMenu.hidden && !el.contextMenu.contains(e.target)) {
        hideContextMenu();
      }
      if (!el.wsDropdown.hidden && !el.wsDropdown.contains(e.target) && !el.wsPickerBtn.contains(e.target)) {
        toggleWorkspaceDropdown(false);
      }
      if (!el.sortDropdown.hidden && !el.sortDropdown.contains(e.target) && !el.btnSort.contains(e.target)) {
        toggleSortDropdown(false);
      }
    });

    window.addEventListener('blur', () => {
      hideContextMenu();
      toggleWorkspaceDropdown(false);
      toggleSortDropdown(false);
    });

    el.confirmCancel.addEventListener('click', () => closeConfirm(false));
    el.confirmOk.addEventListener('click', () => closeConfirm(true));
    el.confirmBackdrop.addEventListener('click', (e) => {
      if (e.target === el.confirmBackdrop) closeConfirm(false);
    });
    document.addEventListener('keydown', (e) => {
      if (!el.confirmBackdrop.hidden) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeConfirm(false);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          closeConfirm(true);
        }
      } else if (e.key === 'Escape') {
        hideContextMenu();
        toggleWorkspaceDropdown(false);
        toggleSortDropdown(false);
      }
    });
  }

  function scrollSelectedIntoView() {
    const row = el.treeRoot.querySelector('.tree-row.selected');
    if (row) row.scrollIntoView({ block: 'nearest' });
  }

  // --- 启动入口 ---
  async function init() {
    bindEvents();

    // 尽早订阅宿主工作区变化（切换项目或新对话选中项目时自动热切）
    if (window.sidecar?.onWorkspaceChange) {
      window.sidecar.onWorkspaceChange((uris) => {
        if (!Array.isArray(uris) || uris.length === 0) return;
        state.hostWorkspaces = uris.map((u) => ({ path: uriToDisplayPath(u), uri: u }));
        const primary = state.hostWorkspaces[0].path;
        if (primary && primary !== state.anchorRoot) {
          setWorkspaceRoot(primary, { updateAnchor: true, persist: true });
        }
      });
    }

    const boot = await apiPost('/api/bootstrap', {});
    if (boot?.ok) {
      state.platform = boot.platform || 'darwin';
      state.showHidden = Boolean(boot.state?.showHidden);
      state.sortBy = boot.state?.sortBy || 'name';
      state.sortOrder = boot.state?.sortOrder || (state.sortBy === 'name' ? 'asc' : 'desc');
      state.lang = detectDefaultLang(boot.state?.lang);
      state.recentWorkspaces = Array.isArray(boot.recentWorkspaces) ? boot.recentWorkspaces : [];
    } else {
      state.lang = detectDefaultLang('auto');
    }

    applyStaticTranslations();

    const initialRoot = await resolveInitialWorkspace(boot?.state?.lastRoot || '');
    if (initialRoot) {
      await setWorkspaceRoot(initialRoot, { updateAnchor: true, persist: false });
    } else {
      updateWorkspaceHeaderUi();
      renderTree();
    }
  }

  init();
})();
