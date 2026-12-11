import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const themeExo = require('../modules/theme_exo.js');

const EXPECTED_THEME_KEYS = [
  'green-phosphor', 'amber-phosphor', 'matrix-rain', 'cyberpunk-2077', 'radar-red', 'weyland-corp', 'nerv-magi',
  'p4-white', 'everforest-light', 'parchment-classic', 'solarized-light', 'catppuccin-latte',
  'tokyo-night', 'tokyo-night-day', 'kanagawa-wave', 'kanagawa-lotus', 'rose-pine', 'rose-pine-dawn', 'catppuccin-mocha',
  'claude-light', 'claude-dark', 'openai-light', 'openai-dark', 'gemini-light', 'gemini-dark',
];

// ---------------------------------------------------------------------------
// 1. 配色表完整性、双槽分布与 WCAG 对比度基线测试
// ---------------------------------------------------------------------------

test('EXO_THEMES: 精确包含 25 套《终端美学》配色（11 浅 + 14 深），锚点与双语文案完整', () => {
  assert.equal(themeExo.EXO_THEMES.length, 25);

  const keys = themeExo.EXO_THEMES.map((t) => t.key);
  assert.deepEqual(keys, EXPECTED_THEME_KEYS);
  assert.equal(new Set(keys).size, 25);

  const lights = themeExo.EXO_THEMES.filter((t) => t.tone === 'light');
  const darks = themeExo.EXO_THEMES.filter((t) => t.tone === 'dark');
  const crts = themeExo.EXO_THEMES.filter((t) => t.isCrt);

  assert.equal(lights.length, 11);
  assert.equal(darks.length, 14);
  assert.equal(crts.length, 7);
  assert.ok(crts.every((t) => t.tone === 'dark' && t.group === 'crt' && Boolean(t.codeFg)));

  for (const t of themeExo.EXO_THEMES) {
    assert.match(t.bg, /^#[0-9A-F]{6}$/, `${t.key} bg hex`);
    assert.match(t.fg, /^#[0-9A-F]{6}$/, `${t.key} fg hex`);
    assert.match(t.accent, /^#[0-9A-F]{6}$/, `${t.key} accent hex`);
    assert.ok(t.labelZh && t.labelEn && t.noteZh && t.noteEn, `${t.key} bilingual labels`);

    // 所有 25 套正文对底色均须满足 WCAG AA (>= 4.5:1)
    const ratio = themeExo.contrastRatio(t.fg, t.bg);
    assert.ok(ratio >= 4.5, `${t.key} fg/bg contrast ${ratio.toFixed(2)} < 4.5`);

    const seeds = themeExo.computeNativeSeeds(t);
    assert.equal(seeds.background, t.bg);
    assert.equal(seeds.foregroundOverride, t.fg);
    assert.equal(seeds.primary, t.accent);
    assert.ok(seeds.primaryForegroundOverride === '#000000' || seeds.primaryForegroundOverride === '#FFFFFF');
    assert.equal(seeds.preset, undefined);
    if (t.isCrt) {
      assert.equal(seeds.codeForegroundOverride, t.codeFg);
    } else {
      assert.equal(seeds.codeForegroundOverride, undefined);
    }
  }

  // 高亮磷光/粉彩强调色必须落黑字反白
  for (const brightKey of ['green-phosphor', 'amber-phosphor', 'matrix-rain', 'rose-pine', 'catppuccin-mocha', 'tokyo-night']) {
    const t = themeExo.EXO_THEMES.find((x) => x.key === brightKey);
    assert.equal(themeExo.computeNativeSeeds(t).primaryForegroundOverride, '#000000', `${brightKey} on-accent`);
  }
});

// ---------------------------------------------------------------------------
// 2. CRT 极薄精修 CSS 守卫测试（绝不污染浅色模式与非 CRT 主题）
// ---------------------------------------------------------------------------

test('buildCrtPolishCss: 仅生成 7 套 CRT 且全部双闸门锁定 dark 渲染态', () => {
  const css = themeExo.buildCrtPolishCss();
  const matches = [...css.matchAll(/html\[data-ag-ux-theme-crt="([^"]+)"\]\[data-ag-ux-rendered-tone="dark"\]/g)];
  assert.equal(matches.length, 7);
  const crtKeys = matches.map((m) => m[1]);
  assert.deepEqual(crtKeys, [
    'green-phosphor', 'amber-phosphor', 'matrix-rain',
    'cyberpunk-2077', 'radar-red', 'weyland-corp', 'nerv-magi',
  ]);
  assert.ok(!css.includes('rose-pine-dawn'));
  assert.ok(!css.includes('font-family'));
});

// ---------------------------------------------------------------------------
// 3. 序列化主进程 IPC 处理器端到端测试（真实读写临时 config.json + 官方快照还原）
// ---------------------------------------------------------------------------

test('buildThemeIpcBlock: 原生种子热写入、官方快照无损还原、旧字段清除与漂移自愈', async () => {
  const tmpGemini = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-theme-exo-ipc-'));
  const prevGeminiDir = process.env.ANTIGRAVITY_GEMINI_DIR;
  const cfgPath = path.join(tmpGemini, 'config', 'config.json');
  fs.mkdirSync(path.dirname(cfgPath), { recursive: true });

  const initialConfig = {
    plugins: { enabled: ['agy-meme', 'desktop-files'] },
    sidecars: { keep: true },
    userSettings: {
      themeMode: 'THEME_MODE_LIGHT',
      contrast: 'CONTRAST_LEVEL_STRONG',
      customThemeSeedsLight: {
        background: '#EAECF0',
        foregroundOverride: '#4C4F69',
        preset: 'Catppuccin',
        primary: '#8839EF',
      },
      customThemeSeedsDark: {
        background: '#141617',
        codeForegroundOverride: '#a9b665',
        foregroundOverride: '#d4be98',
        primary: '#e78a4e',
        primaryForegroundOverride: '#141617',
      },
      globalPermissionGrants: { allow: ['command(git diff)'] },
    },
  };
  fs.writeFileSync(cfgPath, JSON.stringify(initialConfig, null, 2) + '\n', 'utf8');

  try {
    process.env.ANTIGRAVITY_GEMINI_DIR = tmpGemini;
    const ipcBlock = themeExo.buildThemeIpcBlock();
    const handlers = new Map();
    const mockElectron = {
      ipcMain: {
        removeHandler: (ch) => handlers.delete(ch),
        handle: (ch, fn) => handlers.set(ch, fn),
      },
    };

    const wrapped = `function registerIpcHandlers() {\n    ${ipcBlock}\n}\nregisterIpcHandlers();`;
    new vm.Script(wrapped);
    vm.runInNewContext(wrapped, { electron_1: mockElectron, require, console, process });

    assert.ok(handlers.has('ag-ux:theme-get-state'));
    assert.ok(handlers.has('ag-ux:theme-apply'));
    assert.ok(handlers.has('ag-ux:theme-restore-official'));

    const mainEvent = { senderFrame: { parent: null } };
    const subEvent = { senderFrame: { parent: {} } };

    // 子框架越权调用必须被拦截
    await assert.rejects(() => handlers.get('ag-ux:theme-get-state')(subEvent), /Unauthorized subframe/);
    await assert.rejects(() => handlers.get('ag-ux:theme-apply')(subEvent, { slot: 'light', themeKey: 'rose-pine-dawn' }), /Unauthorized subframe/);

    // 初始状态：官方 Catppuccin 与 Gruvbox 均识别为 off
    const st0 = await handlers.get('ag-ux:theme-get-state')(mainEvent);
    assert.equal(st0.ok, true);
    assert.equal(st0.light.activeKey, 'off');
    assert.equal(st0.dark.activeKey, 'off');

    // 跨槽位误配必须被拒绝（深色 CRT 写入浅色槽）
    const badSlot = await handlers.get('ag-ux:theme-apply')(mainEvent, { slot: 'light', themeKey: 'green-phosphor' });
    assert.equal(badSlot.ok, false);

    // 浅色槽切换 Rosé Pine Dawn：校验种子写入、preset 清除、无关配置完整保留
    const st1 = await handlers.get('ag-ux:theme-apply')(mainEvent, { slot: 'light', themeKey: 'rose-pine-dawn' });
    assert.equal(st1.ok, true);
    assert.equal(st1.light.activeKey, 'rose-pine-dawn');
    assert.equal(st1.light.hasOfficialSnapshot, true);
    const after1 = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.deepEqual(after1.plugins, initialConfig.plugins);
    assert.deepEqual(after1.userSettings.globalPermissionGrants, initialConfig.userSettings.globalPermissionGrants);
    assert.equal(after1.userSettings.customThemeSeedsLight.background, '#FAF4ED');
    assert.equal(after1.userSettings.customThemeSeedsLight.foregroundOverride, '#575279');
    assert.equal(after1.userSettings.customThemeSeedsLight.primary, '#D7827E');
    assert.equal(after1.userSettings.customThemeSeedsLight.preset, undefined);

    // 连续在扩展主题间切换（Rosé Pine Dawn -> Parchment Classic），不得覆盖最初的 Catppuccin 官方快照
    const st2 = await handlers.get('ag-ux:theme-apply')(mainEvent, { slot: 'light', themeKey: 'parchment-classic' });
    assert.equal(st2.light.activeKey, 'parchment-classic');

    // 深色槽切换 Cyberpunk 2077（CRT）：应更新 codeForegroundOverride 为 #00FF9F 并标记 isCrt=true
    const st3 = await handlers.get('ag-ux:theme-apply')(mainEvent, { slot: 'dark', themeKey: 'cyberpunk-2077' });
    assert.equal(st3.dark.activeKey, 'cyberpunk-2077');
    assert.equal(st3.dark.isCrt, true);
    const after3 = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.equal(after3.userSettings.customThemeSeedsDark.codeForegroundOverride, '#00FF9F');

    // 深色槽再切到非 CRT（Tokyo Night）：旧 CRT / Gruvbox 的 codeForegroundOverride 必须被彻底清除
    const st4 = await handlers.get('ag-ux:theme-apply')(mainEvent, { slot: 'dark', themeKey: 'tokyo-night' });
    assert.equal(st4.dark.activeKey, 'tokyo-night');
    assert.equal(st4.dark.isCrt, false);
    const after4 = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.equal(after4.userSettings.customThemeSeedsDark.codeForegroundOverride, undefined);
    assert.equal(after4.userSettings.customThemeSeedsDark.primaryForegroundOverride, '#000000');

    // 还原浅色官方：必须无损回到最初的 Catppuccin 快照
    const st5 = await handlers.get('ag-ux:theme-restore-official')(mainEvent, { slot: 'light' });
    assert.equal(st5.light.activeKey, 'off');
    const after5 = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.deepEqual(after5.userSettings.customThemeSeedsLight, initialConfig.userSettings.customThemeSeedsLight);

    // 还原深色官方：必须无损回到最初的 Gruvbox Material 快照（含 #A9B665）
    const st6 = await handlers.get('ag-ux:theme-restore-official')(mainEvent, { slot: 'dark' });
    assert.equal(st6.dark.activeKey, 'off');
    const after6 = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.equal(after6.userSettings.customThemeSeedsDark.background, '#141617');
    assert.equal(after6.userSettings.customThemeSeedsDark.codeForegroundOverride, '#A9B665');
    assert.equal(after6.userSettings.customThemeSeedsDark.primary, '#E78A4E');

    // 漂移检测：当用户点击官方原生预设（即使色值恰与 Solarized Light 相同，但带 preset 字段），必须识别为 off
    const driftCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    driftCfg.userSettings.customThemeSeedsLight = {
      background: '#FDF6E3',
      foregroundOverride: '#586E75',
      primary: '#268BD2',
      preset: 'Solarized Light',
    };
    fs.writeFileSync(cfgPath, JSON.stringify(driftCfg, null, 2) + '\n', 'utf8');
    const stDrift = await handlers.get('ag-ux:theme-get-state')(mainEvent);
    assert.equal(stDrift.light.activeKey, 'off');

    // 空初始配置场景：原本无 customThemeSeedsLight 时，还原官方应删除该键回到默认浅色
    delete driftCfg.userSettings.customThemeSeedsLight;
    fs.writeFileSync(cfgPath, JSON.stringify(driftCfg, null, 2) + '\n', 'utf8');
    await handlers.get('ag-ux:theme-apply')(mainEvent, { slot: 'light', themeKey: 'claude-light' });
    await handlers.get('ag-ux:theme-restore-official')(mainEvent, { slot: 'light' });
    const afterDefaultRestore = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.equal(afterDefaultRestore.userSettings.customThemeSeedsLight, undefined);
  } finally {
    if (prevGeminiDir === undefined) delete process.env.ANTIGRAVITY_GEMINI_DIR;
    else process.env.ANTIGRAVITY_GEMINI_DIR = prevGeminiDir;
    fs.rmSync(tmpGemini, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 4. 序列化渲染层脚本沙箱测试（挂载外观页双槽卡片 + CRT 渲染态隔离 + 语法校验）
// ---------------------------------------------------------------------------

function createMockElement(tagName, ownerDoc) {
  const el = {
    tagName: tagName.toUpperCase(),
    id: '',
    className: '',
    textContent: '',
    value: '',
    label: '',
    type: '',
    disabled: false,
    hidden: false,
    style: {},
    attrs: new Map(),
    children: [],
    parentElement: null,
    listeners: new Map(),
    classList: {
      set: new Set(),
      contains(c) { return this.set.has(c); },
      add(c) { this.set.add(c); },
      remove(c) { this.set.delete(c); },
    },
    get childElementCount() { return this.children.length; },
    get nextElementSibling() {
      if (!this.parentElement) return null;
      const idx = this.parentElement.children.indexOf(this);
      return idx >= 0 ? (this.parentElement.children[idx + 1] || null) : null;
    },
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
      if (k === 'id') this.id = String(v);
    },
    getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; },
    removeAttribute(k) { this.attrs.delete(k); },
    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      return child;
    },
    addEventListener(ev, fn) {
      if (!this.listeners.has(ev)) this.listeners.set(ev, []);
      this.listeners.get(ev).push(fn);
    },
    dispatchEvent(ev) {
      const list = this.listeners.get(ev) || [];
      for (const fn of list) fn({ target: this });
    },
    closest(sel) {
      let cur = this;
      while (cur) {
        if (sel === '.space-y-2' && String(cur.className).includes('space-y-2')) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelector(sel) {
      return this.querySelectorAll(sel)[0] || null;
    },
    querySelectorAll(sel) {
      const out = [];
      const matches = (node) => {
        if (sel === '.agy-card') return String(node.className).includes('agy-card');
        if (sel === '.ag-ux-theme-swatches') return String(node.className).includes('ag-ux-theme-swatches');
        if (sel === 'h2, h3, h4') return node.tagName === 'H2' || node.tagName === 'H3' || node.tagName === 'H4';
        const attrEq = /^([a-z0-9]*)?\[([^=\]]+)="([^"]+)"\]$/i.exec(sel);
        if (attrEq) {
          if (attrEq[1] && node.tagName !== attrEq[1].toUpperCase()) return false;
          return node.getAttribute(attrEq[2]) === attrEq[3];
        }
        const attrOnly = /^([a-z0-9]*)?\[([^=\]]+)\]$/i.exec(sel);
        if (attrOnly) {
          if (attrOnly[1] && node.tagName !== attrOnly[1].toUpperCase()) return false;
          return node.attrs.has(attrOnly[2]);
        }
        return false;
      };
      const walk = (node) => {
        for (const ch of node.children) {
          if (matches(ch)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    },
  };
  void ownerDoc;
  return el;
}

test('buildThemeRendererSnippet: zh/en 语法编译通过，双槽下拉挂载与 CRT 深浅态隔离生效', async () => {
  const snippetZh = themeExo.buildThemeRendererSnippet('zh');
  const snippetEn = themeExo.buildThemeRendererSnippet('en');
  new vm.Script(snippetZh);
  new vm.Script(snippetEn);
  assert.ok(snippetZh.includes(themeExo.THEME_EXO_MARKER));
  assert.ok(snippetEn.includes(themeExo.THEME_EXO_MARKER));

  const doc = {
    readyState: 'complete',
    documentElement: null,
    head: null,
    body: null,
    createElement(tag) { return createMockElement(tag, doc); },
    getElementById(id) {
      const walk = (n) => {
        if (n.id === id) return n;
        for (const c of n.children) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(doc.documentElement);
    },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
    addEventListener() {},
  };
  doc.documentElement = createMockElement('html', doc);
  doc.head = createMockElement('head', doc);
  doc.body = createMockElement('body', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);

  const addSection = (headingText) => {
    const sec = doc.createElement('div');
    sec.className = 'space-y-2';
    const h3 = doc.createElement('h3');
    h3.textContent = headingText;
    const card = doc.createElement('div');
    card.className = 'agy-card';
    sec.appendChild(h3);
    sec.appendChild(card);
    doc.body.appendChild(sec);
    return card;
  };
  const lightCard = addSection('浅色主题');
  const darkCard = addSection('深色主题');

  let currentBg = '#020703';
  const ipcCalls = [];
  let serverState = {
    ok: true,
    light: { activeKey: 'off', isCrt: false, hasOfficialSnapshot: false, liveSeeds: null },
    dark: { activeKey: 'green-phosphor', isCrt: true, hasOfficialSnapshot: true, liveSeeds: { background: '#020703', foregroundOverride: '#33FF66', primary: '#76FF03' } },
  };

  const mockIpcInvoke = async (ch, payload) => {
    ipcCalls.push({ ch, payload });
    if (ch === 'ag-ux:theme-get-state') return serverState;
    if (ch === 'ag-ux:theme-apply') {
      const slot = payload.slot;
      const t = themeExo.EXO_THEMES.find((x) => x.key === payload.themeKey);
      serverState = {
        ...serverState,
        [slot]: { activeKey: t.key, isCrt: Boolean(t.isCrt), hasOfficialSnapshot: true, liveSeeds: themeExo.computeNativeSeeds(t) },
      };
      return serverState;
    }
    if (ch === 'ag-ux:theme-restore-official') {
      serverState = {
        ...serverState,
        [payload.slot]: { activeKey: 'off', isCrt: false, hasOfficialSnapshot: false, liveSeeds: null },
      };
      return serverState;
    }
    return { ok: false, error: 'unknown' };
  };

  const storageMap = new Map();
  const mockWin = {
    document: doc,
    location: { protocol: 'http:', hostname: '127.0.0.1' },
    localStorage: {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: (k) => storageMap.delete(k),
    },
    getComputedStyle: () => ({
      getPropertyValue: (prop) => (prop === '--background' ? currentBg : ''),
      backgroundColor: currentBg,
    }),
    requestAnimationFrame: (fn) => { fn(); return 1; },
  };
  mockWin.top = mockWin;
  mockWin.self = mockWin;

  const observers = [];
  class MockMutationObserver {
    constructor(cb) { this.cb = cb; observers.push(this); }
    observe() {}
  }

  const sandbox = {
    globalThis: mockWin,
    window: mockWin,
    document: doc,
    MutationObserver: MockMutationObserver,
    electron_1: { ipcRenderer: { invoke: mockIpcInvoke } },
    setTimeout,
    clearTimeout,
    console,
  };
  vm.runInNewContext(snippetZh, sandbox);
  await new Promise((r) => setTimeout(r, 20));

  // 两个槽位均成功挂载且具备防翻译污染标记
  const lightRow = lightCard.querySelector('[data-ag-ux-theme-row="light"]');
  const darkRow = darkCard.querySelector('[data-ag-ux-theme-row="dark"]');
  assert.ok(lightRow);
  assert.ok(darkRow);
  assert.equal(lightRow.getAttribute('data-ag-localization-skip'), 'true');
  assert.equal(darkRow.getAttribute('data-ag-localization-skip'), 'true');

  // 统计浅色槽与深色槽选项数（Official + 11 / Official + 14）
  const countOptions = (selectEl) => selectEl.children.reduce((acc, g) => acc + g.children.length, 0);
  const lightSelect = lightRow.querySelector('select[data-ag-ux-theme-select]');
  const darkSelect = darkRow.querySelector('select[data-ag-ux-theme-select]');
  assert.equal(countOptions(lightSelect), 12);
  assert.equal(countOptions(darkSelect), 15);
  assert.equal(darkSelect.value, 'green-phosphor');

  // 深色底色下 CRT 精修闸门处于激活态
  assert.equal(doc.documentElement.getAttribute('data-ag-ux-rendered-tone'), 'dark');
  assert.equal(doc.documentElement.getAttribute('data-ag-ux-theme-crt'), 'green-phosphor');

  // 切到浅色渲染态后，即使深色槽仍是绿磷光，CRT 精修属性也必须立即撤除（零串扰）
  currentBg = '#FAF4ED';
  observers[0].cb([]);
  assert.equal(doc.documentElement.getAttribute('data-ag-ux-rendered-tone'), 'light');
  assert.equal(doc.documentElement.getAttribute('data-ag-ux-theme-crt'), null);

  // 在浅色槽选择「玫瑰晨光」并触发还原官方
  lightSelect.value = 'rose-pine-dawn';
  lightSelect.dispatchEvent('change');
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(ipcCalls.some((c) => c.ch === 'ag-ux:theme-apply' && c.payload.slot === 'light' && c.payload.themeKey === 'rose-pine-dawn'));

  const lightResetBtn = lightRow.querySelector('button[data-ag-ux-theme-reset]');
  assert.equal(lightResetBtn.hidden, false);
  lightResetBtn.dispatchEvent('click');
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(ipcCalls.some((c) => c.ch === 'ag-ux:theme-restore-official' && c.payload.slot === 'light'));
  assert.equal(lightResetBtn.hidden, true);
});
