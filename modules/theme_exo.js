'use strict';

/**
 * Antigravity Desktop EXO — Extended Color Themes Module (25 Palettes)
 *
 * 将《终端美学》三部曲 25 套配色（浅色 11 套 + 深色 14 套）以原生双槽位种子直驱模式
 * 接入 Antigravity Desktop「设置 -> 外观 -> 浅色主题 / 深色主题」：
 * - 底层直写 ~/.gemini/config/config.json 的 customThemeSeedsLight / customThemeSeedsDark，
 *   利用官方热重载自动联动主界面、跨源 Sidecar iframe（文件树 / Context Pro / Swarm Board）、
 *   Monaco 编辑器、终端与冷启动防白闪；
 * - 完整保留全部官方原始预设，切入前自动快照原配置，切回官方时无损还原；
 * - 仅对 7 套经典 CRT 主题在深色实际渲染态叠加极薄语义精修（状态色/边框/链接），浅色态零串扰；
 * - 纯粹主题配色，零字体/字重/墨色/布局耦合，零外部依赖，支持 --lang zh|en 双语。
 */

const IPC_THEME_EXO_SIGNATURE_START = "'__ANTIGRAVITY_IPC_THEME_EXO_START__';";
const IPC_THEME_EXO_SIGNATURE_END = "'__ANTIGRAVITY_IPC_THEME_EXO_END__';";
const THEME_EXO_MARKER = 'ag-ux-theme-exo-v1';

const GROUP_META = Object.freeze({
  crt: Object.freeze({ zh: '经典 CRT', en: 'Classic CRT' }),
  paper: Object.freeze({ zh: '纸面浅色', en: 'Paper Light' }),
  modern: Object.freeze({ zh: '现代', en: 'Modern' }),
  ai: Object.freeze({ zh: 'AI 品牌', en: 'AI Brands' }),
});

/**
 * 25 套《终端美学》配色权威表（与 dsh-uxexo 锚点完全对齐）：
 * - 浅色槽 11 套：纸面浅色 (5) + 现代 (3) + AI 品牌 (3)
 * - 深色槽 14 套：经典 CRT (7) + 现代 (4) + AI 品牌 (3)
 */
const EXO_THEMES = Object.freeze([
  /* —— 第一部：经典 CRT（7 套，深色槽） —— */
  Object.freeze({
    key: 'green-phosphor',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'P1 Green Phosphor · 绿磷光',
    labelEn: 'P1 Green Phosphor',
    bg: '#020703',
    fg: '#33FF66',
    accent: '#76FF03',
    fgDim: '#1B5E20',
    error: '#FF5252',
    success: '#76FF03',
    warn: '#33FF66',
    codeFg: '#76FF03',
    noteZh: '卡带未来主义：DEC VT220 / 避难所 Pip-Boy 的 P1 绿磷光',
    noteEn: 'Cassette futurism: DEC VT220 / Pip-Boy P1 green phosphor.',
  }),
  Object.freeze({
    key: 'amber-phosphor',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'P3 Amber Phosphor · 琥珀光',
    labelEn: 'P3 Amber Phosphor',
    bg: '#070401',
    fg: '#FFB000',
    accent: '#FFD000',
    fgDim: '#B25900',
    error: '#FF5252',
    success: '#FFB000',
    warn: '#FFD000',
    codeFg: '#FFD000',
    noteZh: '80 年代大型机：590nm 琥珀光，暗光下柔和不刺眼的暖金黄',
    noteEn: '1980s mainframe 590nm amber phosphor, warm and easy on eyes.',
  }),
  Object.freeze({
    key: 'matrix-rain',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'Matrix Rain · 代码雨',
    labelEn: 'Matrix Rain',
    bg: '#030604',
    fg: '#00FF41',
    accent: '#C8FFD4',
    fgDim: '#008F11',
    error: '#FF5252',
    success: '#00FF41',
    warn: '#C8FFD4',
    codeFg: '#00FF41',
    noteZh: '1999 黑客帝国：数字雨基准绿与头部白绿高亮',
    noteEn: 'Classic digital rain green with crisp pale-mint highlights.',
  }),
  Object.freeze({
    key: 'cyberpunk-2077',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'Cyberpunk 2077 · 夜之城',
    labelEn: 'Cyberpunk 2077',
    bg: '#000000',
    fg: '#00F0FF',
    accent: '#FF006E',
    fgDim: '#00838F',
    error: '#FF006E',
    success: '#00FF9F',
    warn: '#FFE600',
    codeFg: '#00FF9F',
    noteZh: '赛博朋克 2077：电光青正文 + 霓虹粉强调 + 荧光绿状态',
    noteEn: 'Night City HUD: electric cyan ink, neon magenta accent, acid mint.',
  }),
  Object.freeze({
    key: 'radar-red',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'Radar Red · 雷达血红',
    labelEn: 'Radar Red',
    bg: '#0A0304',
    fg: '#FF1744',
    accent: '#FF1744',
    fgDim: '#45151B',
    error: '#FF1744',
    success: '#FF5252',
    warn: '#FF5252',
    codeFg: '#FF5252',
    noteZh: '冷战声纳屏：纯黑红底、猩红战术字与暗血红边框',
    noteEn: 'Tactical sonar display: dark crimson canvas and scarlet telemetry.',
  }),
  Object.freeze({
    key: 'weyland-corp',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'Weyland Corp · 维兰重工',
    labelEn: 'Weyland Corp',
    bg: '#080B0C',
    fg: '#80CBC4',
    accent: '#FFA000',
    fgDim: '#37474F',
    error: '#FF5252',
    success: '#80CBC4',
    warn: '#FFA000',
    codeFg: '#80CBC4',
    noteZh: '异形 2 工业美学：冷灰绿底、青白信息与安全橙警告',
    noteEn: 'Industrial sci-fi terminal: cool slate-teal text with safety amber.',
  }),
  Object.freeze({
    key: 'nerv-magi',
    tone: 'dark',
    group: 'crt',
    isCrt: true,
    labelZh: 'NERV MAGI · 三贤者',
    labelEn: 'NERV MAGI',
    bg: '#080503',
    fg: '#FF6D00',
    accent: '#7C4DFF',
    fgDim: '#4E342E',
    error: '#FF1744',
    success: '#FF6D00',
    warn: '#FF6D00',
    codeFg: '#FF6D00',
    noteZh: 'EVA 三贤者：电光橙赤正文与决策紫点缀',
    noteEn: 'MAGI supercomputer console: vivid orange ink with violet accents.',
  }),

  /* —— 第二部：纸面浅色（5 套，浅色槽） —— */
  Object.freeze({
    key: 'p4-white',
    tone: 'light',
    group: 'paper',
    isCrt: false,
    labelZh: 'P4 White · 纸白',
    labelEn: 'P4 White',
    bg: '#EEF3F8',
    fg: '#10161D',
    accent: '#2563EB',
    error: '#C62828',
    success: '#2E7D32',
    warn: '#B26A00',
    noteZh: 'Macintosh 128K / NeXTstation：微冷纸白底与致密油墨黑',
    noteEn: 'Crisp cool paper white with dense ink black and cobalt blue.',
  }),
  Object.freeze({
    key: 'everforest-light',
    tone: 'light',
    group: 'paper',
    isCrt: false,
    labelZh: 'Everforest Light · 绿色森林',
    labelEn: 'Everforest Light',
    bg: '#F8F5E4',
    fg: '#5C6A72',
    accent: '#8DA101',
    error: '#F85552',
    success: '#8DA101',
    warn: '#DFA000',
    noteZh: 'Sainnhe 自然主义：麦秸纸底、松石冷墨与苔藓绿高亮',
    noteEn: 'Warm straw paper canvas, slate pine ink, and moss green accent.',
  }),
  Object.freeze({
    key: 'parchment-classic',
    tone: 'light',
    group: 'paper',
    isCrt: false,
    labelZh: 'Parchment Classic · 羊皮纸',
    labelEn: 'Parchment Classic',
    bg: '#F5E9DA',
    fg: '#3B3530',
    accent: '#A63D40',
    error: '#A63D40',
    success: '#5B7065',
    warn: '#8B5A2B',
    noteZh: '中世纪手抄本：陈年羊皮卷与核桃铁胆墨水',
    noteEn: 'Aged manuscript parchment with iron-gall ink and vermilion accent.',
  }),
  Object.freeze({
    key: 'solarized-light',
    tone: 'light',
    group: 'paper',
    isCrt: false,
    labelZh: 'Solarized Light · 暖羊皮纸',
    labelEn: 'Solarized Light',
    bg: '#FDF6E3',
    fg: '#586E75',
    accent: '#268BD2',
    error: '#DC322F',
    success: '#859900',
    warn: '#B58900',
    noteZh: 'Ethan Schoonover：CIELAB 感知测算的暖羊皮纸底',
    noteEn: 'CIELAB-balanced warm cream parchment with cool slate typography.',
  }),
  Object.freeze({
    key: 'catppuccin-latte',
    tone: 'light',
    group: 'paper',
    isCrt: false,
    labelZh: 'Catppuccin Latte · 拿铁',
    labelEn: 'Catppuccin Latte',
    bg: '#EFF1F5',
    fg: '#4C4F69',
    accent: '#8839EF',
    error: '#D20F39',
    success: '#40A02B',
    warn: '#DF8E1D',
    noteZh: 'Catppuccin Latte：奶白底与马卡龙低饱和粉彩',
    noteEn: 'Soft cream-milk base with muted pastel lavender accent.',
  }),

  /* —— 第三部：现代（7 套 = 4 深 + 3 浅） —— */
  Object.freeze({
    key: 'tokyo-night',
    tone: 'dark',
    group: 'modern',
    isCrt: false,
    labelZh: 'Tokyo Night · 东京夜',
    labelEn: 'Tokyo Night',
    bg: '#1A1B26',
    fg: '#C0CAF5',
    accent: '#7AA2F7',
    error: '#F7768E',
    success: '#9ECE6A',
    warn: '#E0AF68',
    noteZh: '涩谷微雨：深蓝夜空底、冰蓝正文与电光晴蓝',
    noteEn: 'Midnight indigo backdrop with ice-blue ink and soft periwinkle.',
  }),
  Object.freeze({
    key: 'tokyo-night-day',
    tone: 'light',
    group: 'modern',
    isCrt: false,
    labelZh: 'Tokyo Night Day · 东京白昼',
    labelEn: 'Tokyo Night Day',
    bg: '#E1E2E7',
    fg: '#2F55B5',
    accent: '#2E7DE9',
    error: '#F52A65',
    success: '#587539',
    warn: '#8C6C3E',
    noteZh: 'Tokyo Night Day：晨雾冷灰纸白与深海群青墨',
    noteEn: 'Cool misty morning gray with ultramarine AA-tuned ink.',
  }),
  Object.freeze({
    key: 'kanagawa-wave',
    tone: 'dark',
    group: 'modern',
    isCrt: false,
    labelZh: 'Kanagawa Wave · 神奈川·浪',
    labelEn: 'Kanagawa Wave',
    bg: '#1F1F28',
    fg: '#DCD7BA',
    accent: '#7E9CD8',
    error: '#E46876',
    success: '#98BB6C',
    warn: '#E6C384',
    noteZh: '葛饰北斋：古法油烟墨底与浪花白',
    noteEn: 'Sumi-ink charcoal canvas paired with warm foam ivory.',
  }),
  Object.freeze({
    key: 'kanagawa-lotus',
    tone: 'light',
    group: 'modern',
    isCrt: false,
    labelZh: 'Kanagawa Lotus · 神奈川·莲',
    labelEn: 'Kanagawa Lotus',
    bg: '#F2ECBC',
    fg: '#545464',
    accent: '#E46876',
    error: '#D7474B',
    success: '#6F894E',
    warn: '#77713F',
    noteZh: 'Kanagawa Lotus：陈年古和纸底与出水荷粉',
    noteEn: 'Vintage washi paper canvas with soft lotus blossom pink.',
  }),
  Object.freeze({
    key: 'rose-pine',
    tone: 'dark',
    group: 'modern',
    isCrt: false,
    labelZh: 'Rosé Pine · 玫瑰松木',
    labelEn: 'Rosé Pine',
    bg: '#191724',
    fg: '#E0DEF4',
    accent: '#EBBCBA',
    error: '#EB6F92',
    success: '#9CCFD8',
    warn: '#F6C177',
    noteZh: 'Soho 黑胶店：松针暗紫底与晒旧干玫瑰',
    noteEn: 'Deep pine-plum base with muted dried-rose highlight.',
  }),
  Object.freeze({
    key: 'rose-pine-dawn',
    tone: 'light',
    group: 'modern',
    isCrt: false,
    labelZh: 'Rosé Pine Dawn · 玫瑰晨光',
    labelEn: 'Rosé Pine Dawn',
    bg: '#FAF4ED',
    fg: '#575279',
    accent: '#D7827E',
    error: '#B4637A',
    success: '#56949F',
    warn: '#EA9D34',
    noteZh: 'Rosé Pine Dawn：漂白亚麻暖底与梅子紫灰正文',
    noteEn: 'Warm bleached linen paper with plum-slate text and dusty rose.',
  }),
  Object.freeze({
    key: 'catppuccin-mocha',
    tone: 'dark',
    group: 'modern',
    isCrt: false,
    labelZh: 'Catppuccin Mocha · 摩卡',
    labelEn: 'Catppuccin Mocha',
    bg: '#1E1E2E',
    fg: '#CDD6F4',
    accent: '#CBA6F7',
    error: '#F38BA8',
    success: '#A6E3A1',
    warn: '#F9E2AF',
    noteZh: 'Catppuccin Mocha：深紫黑底与薰衣草淡紫',
    noteEn: 'Velvet dark espresso-slate canvas with soft mauve lavender.',
  }),

  /* —— 第三部：AI 品牌（6 套 = 3 浅 + 3 深） —— */
  Object.freeze({
    key: 'claude-light',
    tone: 'light',
    group: 'ai',
    isCrt: false,
    labelZh: 'Claude Light · 书斋浅',
    labelEn: 'Claude Light',
    bg: '#FAF6F0',
    fg: '#2C2B29',
    accent: '#D97757',
    error: '#B3261E',
    success: '#3F7A55',
    warn: '#A66A1F',
    noteZh: 'Anthropic 人文书斋：暖纸白底与陶土赤红',
    noteEn: 'Warm editorial paper canvas with terracotta clay accent.',
  }),
  Object.freeze({
    key: 'claude-dark',
    tone: 'dark',
    group: 'ai',
    isCrt: false,
    labelZh: 'Claude Dark · 书斋深',
    labelEn: 'Claude Dark',
    bg: '#1E1B18',
    fg: '#EAE5DE',
    accent: '#D97757',
    error: '#E07A5F',
    success: '#7FA98A',
    warn: '#D9A05B',
    noteZh: 'Anthropic 意式浓缩黑：暖炭底与陶土赤红',
    noteEn: 'Warm espresso charcoal backdrop with terracotta clay accent.',
  }),
  Object.freeze({
    key: 'openai-light',
    tone: 'light',
    group: 'ai',
    isCrt: false,
    labelZh: 'OpenAI Light · 涌现浅',
    labelEn: 'OpenAI Light',
    bg: '#F7F7F8',
    fg: '#202123',
    accent: '#10A37F',
    error: '#C0392B',
    success: '#10A37F',
    warn: '#B7791F',
    noteZh: '纯白实验室：极简灰底与生命薄荷青',
    noteEn: 'Clean neutral lab canvas with crisp emerald mint accent.',
  }),
  Object.freeze({
    key: 'openai-dark',
    tone: 'dark',
    group: 'ai',
    isCrt: false,
    labelZh: 'OpenAI Dark · 涌现深',
    labelEn: 'OpenAI Dark',
    bg: '#0D0D0D',
    fg: '#ECECF1',
    accent: '#10A37F',
    error: '#E06C75',
    success: '#10A37F',
    warn: '#D19A66',
    noteZh: '极简冷黑画布：薄荷涌现绿作为唯一强调',
    noteEn: 'Minimalist obsidian canvas accented with emerald mint.',
  }),
  Object.freeze({
    key: 'gemini-light',
    tone: 'light',
    group: 'ai',
    isCrt: false,
    labelZh: 'Gemini Light · 极光浅',
    labelEn: 'Gemini Light',
    bg: '#F0F4F9',
    fg: '#1F1F1F',
    accent: '#1A73E8',
    error: '#D93025',
    success: '#188038',
    warn: '#B06000',
    noteZh: '高分子云白：科技蓝点缀的 Material You 底色',
    noteEn: 'Airy cloud-blue surface with Google blue accent.',
  }),
  Object.freeze({
    key: 'gemini-dark',
    tone: 'dark',
    group: 'ai',
    isCrt: false,
    labelZh: 'Gemini Dark · 极光深',
    labelEn: 'Gemini Dark',
    bg: '#131314',
    fg: '#E3E3E3',
    accent: '#7C75FA',
    error: '#F28B82',
    success: '#81C995',
    warn: '#FDD663',
    noteZh: '深空炭黑：由科技蓝流向深空紫的极光点缀',
    noteEn: 'Deep space charcoal accented with aurora indigo.',
  }),
]);

/* ==========================================================================
   颜色数学与原生种子推导（纯函数）
   ========================================================================== */

const HEX6_RE = /^#[0-9A-Fa-f]{6}$/;

function normalizeHex(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return HEX6_RE.test(trimmed) ? trimmed.toUpperCase() : '';
}

function hexToRgb(hex) {
  const clean = normalizeHex(hex);
  if (!clean) return [0, 0, 0];
  const n = parseInt(clean.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return ('#' + clamp(r) + clamp(g) + clamp(b)).toUpperCase();
}

function mixHex(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(
    A[0] + (B[0] - A[0]) * t,
    A[1] + (B[1] - A[1]) * t,
    A[2] + (B[2] - A[2]) * t
  );
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** 强调色按钮上的反白字：高亮磷光/粉彩强调色用纯黑，深/中饱和强调色用纯白 */
function onColor(hex) {
  return relativeLuminance(hex) > 0.36 ? '#000000' : '#FFFFFF';
}

function ensureReadable(hex, backdrop, minRatio) {
  if (contrastRatio(hex, backdrop) >= minRatio) return normalizeHex(hex);
  const target = relativeLuminance(backdrop) > 0.5 ? '#000000' : '#FFFFFF';
  let cur = normalizeHex(hex);
  for (let step = 1; step <= 12; step++) {
    cur = mixHex(hex, target, step * 0.08);
    if (contrastRatio(cur, backdrop) >= minRatio) return cur;
  }
  return cur;
}

/**
 * 将《终端美学》单套配色推导为 Antigravity 原生 customThemeSeeds 对象：
 * - 不写 preset 字段（交由自定义种子引擎生效，避免误挂旧官方预设名）；
 * - 显式写入 primaryForegroundOverride（防止亮绿/亮金/淡紫按钮字发虚）；
 * - 仅 CRT 主题写入 codeForegroundOverride，非 CRT 主题不写入（覆盖时同步清除旧预设残留）。
 */
function computeNativeSeeds(theme) {
  const seeds = {
    background: normalizeHex(theme.bg),
    foregroundOverride: normalizeHex(theme.fg),
    primary: normalizeHex(theme.accent),
    primaryForegroundOverride: onColor(theme.accent),
  };
  if (theme.codeFg) {
    seeds.codeForegroundOverride = normalizeHex(theme.codeFg);
  }
  return seeds;
}

function buildThemeSeedsCatalog() {
  const out = {};
  for (const theme of EXO_THEMES) {
    out[theme.key] = {
      tone: theme.tone,
      isCrt: Boolean(theme.isCrt),
      seeds: computeNativeSeeds(theme),
    };
  }
  return out;
}

/**
 * 极薄 CRT 精修样式表（方案 C）：
 * 仅在 7 套经典 CRT 主题处于深色实际渲染态时接管边框/链接/状态色，
 * 浅色模式或切回官方预设时完全不生效、零残留。
 */
function buildCrtPolishCss() {
  const blocks = [];
  for (const theme of EXO_THEMES) {
    if (!theme.isCrt) continue;
    const border = mixHex(theme.bg, theme.fg, 0.22);
    const cardBorder = mixHex(theme.bg, theme.fg, 0.26);
    const link = ensureReadable(theme.accent, theme.bg, 4.5);
    const success = ensureReadable(theme.success, theme.bg, 4.5);
    const warn = ensureReadable(theme.warn, theme.bg, 4.5);
    const error = ensureReadable(theme.error, theme.bg, 4.5);
    blocks.push(
      `html[data-ag-ux-theme-crt="${theme.key}"][data-ag-ux-rendered-tone="dark"] {\n` +
      `  --border: ${border} !important;\n` +
      `  --card-border: ${cardBorder} !important;\n` +
      `  --link: ${link} !important;\n` +
      `  --success: ${success} !important;\n` +
      `  --warning: ${warn} !important;\n` +
      `  --error: ${error} !important;\n` +
      `}`
    );
  }
  return blocks.join('\n');
}

/* ==========================================================================
   主进程 Electron IPC 处理器（自包含，经 .toString() 注入 dist/ipcHandlers.js）
   ========================================================================== */

function __agRegisterThemeExoIpcHandlers(electronMod, themeCatalog) {
  const fsSync = require('fs');
  const pathMod = require('path');
  const osMod = require('os');

  const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
  const ALLOWED_SEED_KEYS = [
    'background',
    'foregroundOverride',
    'primary',
    'primaryForegroundOverride',
    'codeForegroundOverride',
    'preset',
  ];
  const SLOT_TO_FIELD = {
    light: 'customThemeSeedsLight',
    dark: 'customThemeSeedsDark',
  };

  let writeQueue = Promise.resolve();

  function assertMainFrame(event) {
    if (event && event.senderFrame && event.senderFrame.parent) {
      throw new Error('Unauthorized subframe Theme EXO IPC call');
    }
  }

  function resolveGeminiDir() {
    return process.env.ANTIGRAVITY_GEMINI_DIR || pathMod.join(osMod.homedir(), '.gemini');
  }

  function resolveConfigPath() {
    return pathMod.join(resolveGeminiDir(), 'config', 'config.json');
  }

  function resolveStatePath() {
    return pathMod.join(resolveGeminiDir(), 'agy-exo-theme-state.json');
  }

  function normHex(val) {
    if (typeof val !== 'string') return '';
    const s = val.trim();
    return HEX_RE.test(s) ? s.toUpperCase() : '';
  }

  function cloneSanitizedSeeds(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const out = {};
    let count = 0;
    for (let i = 0; i < ALLOWED_SEED_KEYS.length; i++) {
      const k = ALLOWED_SEED_KEYS[i];
      if (typeof raw[k] !== 'string' || !raw[k].trim()) continue;
      if (k === 'preset') {
        out.preset = raw[k].trim().slice(0, 80);
        count++;
      } else {
        const hex = normHex(raw[k]);
        if (hex) {
          out[k] = hex;
          count++;
        }
      }
    }
    return count > 0 ? out : null;
  }

  function seedsMatchEntry(liveSeeds, entry) {
    if (!liveSeeds || typeof liveSeeds !== 'object' || !entry || !entry.seeds) return false;
    const expected = entry.seeds;
    return (
      normHex(liveSeeds.background) === normHex(expected.background) &&
      normHex(liveSeeds.foregroundOverride) === normHex(expected.foregroundOverride) &&
      normHex(liveSeeds.primary) === normHex(expected.primary)
    );
  }

  function detectMatchingExoKey(liveSeeds, slot) {
    if (!liveSeeds || typeof liveSeeds !== 'object' || liveSeeds.preset) return 'off';
    const keys = Object.keys(themeCatalog);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const entry = themeCatalog[key];
      if (entry && entry.tone === slot && seedsMatchEntry(liveSeeds, entry)) {
        return key;
      }
    }
    return 'off';
  }

  function readJsonSafe(filePath, fallback) {
    try {
      if (!fsSync.existsSync(filePath)) return fallback;
      const parsed = JSON.parse(fsSync.readFileSync(filePath, 'utf8'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function atomicWriteJson(filePath, obj, defaultMode) {
    const dir = pathMod.dirname(filePath);
    fsSync.mkdirSync(dir, { recursive: true });
    let mode = defaultMode;
    try {
      if (fsSync.existsSync(filePath)) {
        mode = fsSync.statSync(filePath).mode & 0o777;
      }
    } catch (_) {}
    const tmpPath = filePath + '.exo-tmp-' + process.pid + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    try {
      const text = JSON.stringify(obj, null, 2) + '\n';
      fsSync.writeFileSync(tmpPath, text, { encoding: 'utf8', mode });
      fsSync.renameSync(tmpPath, filePath);
    } catch (err) {
      try { if (fsSync.existsSync(tmpPath)) fsSync.unlinkSync(tmpPath); } catch (_) {}
      throw err;
    }
  }

  function readExoState() {
    const raw = readJsonSafe(resolveStatePath(), {});
    const normSlot = (s) => {
      const item = raw[s] && typeof raw[s] === 'object' ? raw[s] : {};
      const activeKey = typeof item.activeKey === 'string' && (item.activeKey === 'off' || Boolean(themeCatalog[item.activeKey]))
        ? item.activeKey
        : 'off';
      const hasSnapshot = item.hasOfficialSnapshot === true;
      const officialSnapshot = hasSnapshot ? cloneSanitizedSeeds(item.officialSnapshot) : null;
      return { activeKey, hasOfficialSnapshot: hasSnapshot, officialSnapshot };
    };
    return {
      schema: 1,
      light: normSlot('light'),
      dark: normSlot('dark'),
    };
  }

  function buildPublicSlotState(slot, configObj, exoState) {
    const field = SLOT_TO_FIELD[slot];
    const us = configObj.userSettings && typeof configObj.userSettings === 'object' ? configObj.userSettings : {};
    const liveSeeds = cloneSanitizedSeeds(us[field]);
    const matchedKey = detectMatchingExoKey(liveSeeds, slot);
    const isCrt = matchedKey !== 'off' && Boolean(themeCatalog[matchedKey] && themeCatalog[matchedKey].isCrt);
    return {
      activeKey: matchedKey,
      isCrt,
      hasOfficialSnapshot: Boolean(exoState[slot] && exoState[slot].hasOfficialSnapshot),
      liveSeeds,
    };
  }

  function buildFullState() {
    const cfg = readJsonSafe(resolveConfigPath(), {});
    const exoState = readExoState();
    const themeMode = cfg.userSettings && typeof cfg.userSettings.themeMode === 'string'
      ? cfg.userSettings.themeMode
      : '';
    return {
      ok: true,
      themeMode,
      light: buildPublicSlotState('light', cfg, exoState),
      dark: buildPublicSlotState('dark', cfg, exoState),
    };
  }

  function enqueueWrite(task) {
    const next = writeQueue.then(task, task);
    writeQueue = next.catch(() => {});
    return next;
  }

  try { electronMod.ipcMain.removeHandler('ag-ux:theme-get-state'); } catch (_) {}
  electronMod.ipcMain.handle('ag-ux:theme-get-state', async (event) => {
    assertMainFrame(event);
    try {
      return buildFullState();
    } catch (err) {
      return { ok: false, error: (err && err.message) || String(err) };
    }
  });

  try { electronMod.ipcMain.removeHandler('ag-ux:theme-apply'); } catch (_) {}
  electronMod.ipcMain.handle('ag-ux:theme-apply', async (event, payload) => {
    assertMainFrame(event);
    return enqueueWrite(() => {
      try {
        const slot = payload && (payload.slot === 'light' || payload.slot === 'dark') ? payload.slot : '';
        const themeKey = payload && typeof payload.themeKey === 'string' ? payload.themeKey.trim() : '';
        if (!slot) return { ok: false, error: 'Invalid theme slot' };
        const entry = themeCatalog[themeKey];
        if (!entry || entry.tone !== slot) {
          return { ok: false, error: 'Unknown or mismatched theme key for slot: ' + themeKey };
        }

        const cfgPath = resolveConfigPath();
        const cfg = readJsonSafe(cfgPath, {});
        if (!cfg.userSettings || typeof cfg.userSettings !== 'object' || Array.isArray(cfg.userSettings)) {
          cfg.userSettings = {};
        }

        const field = SLOT_TO_FIELD[slot];
        const liveSeeds = cloneSanitizedSeeds(cfg.userSettings[field]);
        const liveMatched = detectMatchingExoKey(liveSeeds, slot);
        const exoState = readExoState();

        // 仅当当前槽位处于官方原生/用户自定义状态时刷新官方快照，避免扩展主题间切换覆盖原快照
        if (liveMatched === 'off') {
          exoState[slot] = {
            activeKey: themeKey,
            hasOfficialSnapshot: true,
            officialSnapshot: liveSeeds,
          };
        } else {
          exoState[slot].activeKey = themeKey;
        }

        const nextSeeds = cloneSanitizedSeeds(entry.seeds);
        if (!nextSeeds) {
          return { ok: false, error: 'Invalid theme seed definition' };
        }
        cfg.userSettings[field] = nextSeeds;

        atomicWriteJson(resolveStatePath(), exoState, 0o600);
        atomicWriteJson(cfgPath, cfg, 0o600);
        return buildFullState();
      } catch (err) {
        return { ok: false, error: (err && err.message) || String(err) };
      }
    });
  });

  try { electronMod.ipcMain.removeHandler('ag-ux:theme-restore-official'); } catch (_) {}
  electronMod.ipcMain.handle('ag-ux:theme-restore-official', async (event, payload) => {
    assertMainFrame(event);
    return enqueueWrite(() => {
      try {
        const slot = payload && (payload.slot === 'light' || payload.slot === 'dark') ? payload.slot : '';
        if (!slot) return { ok: false, error: 'Invalid theme slot' };

        const cfgPath = resolveConfigPath();
        const cfg = readJsonSafe(cfgPath, {});
        if (!cfg.userSettings || typeof cfg.userSettings !== 'object' || Array.isArray(cfg.userSettings)) {
          cfg.userSettings = {};
        }

        const field = SLOT_TO_FIELD[slot];
        const exoState = readExoState();
        const slotState = exoState[slot];

        if (slotState && slotState.hasOfficialSnapshot) {
          if (slotState.officialSnapshot) {
            cfg.userSettings[field] = cloneSanitizedSeeds(slotState.officialSnapshot);
          } else {
            delete cfg.userSettings[field];
          }
        } else {
          // 无历史快照时回到官方默认浅色/深色（清除自定义种子）
          delete cfg.userSettings[field];
        }

        exoState[slot] = {
          activeKey: 'off',
          hasOfficialSnapshot: false,
          officialSnapshot: null,
        };

        atomicWriteJson(resolveStatePath(), exoState, 0o600);
        atomicWriteJson(cfgPath, cfg, 0o600);
        return buildFullState();
      } catch (err) {
        return { ok: false, error: (err && err.message) || String(err) };
      }
    });
  });
}

/* ==========================================================================
   渲染层：外观设置挂载 + 深/浅渲染态同步 + CRT 极薄精修（自包含注入 preload.js）
   ========================================================================== */

function __agSetupThemeExoRenderer(ipcInvoke, config) {
  if (typeof ipcInvoke !== 'function' || !config || !Array.isArray(config.themes)) return;
  if (globalThis.__agUxThemeExoLoaded) return;
  globalThis.__agUxThemeExoLoaded = config.marker || 'ag-ux-theme-exo-v1';

  const THEMES = config.themes;
  const GROUPS = config.groups || {};
  const CRT_CSS = String(config.crtCss || '');
  const DEFAULT_EN = String(config.lang || 'zh').toLowerCase() === 'en';
  const STYLE_ID = 'ag-ux-theme-exo-style';
  const CRT_CACHE_KEY = 'ag_ux_theme_crt_cache';

  const THEME_BY_KEY = Object.create(null);
  const THEMES_BY_SLOT = { light: [], dark: [] };
  for (let i = 0; i < THEMES.length; i++) {
    const t = THEMES[i];
    THEME_BY_KEY[t.key] = t;
    if (t.tone === 'light' || t.tone === 'dark') {
      THEMES_BY_SLOT[t.tone].push(t);
    }
  }

  let latestState = {
    light: { activeKey: 'off', isCrt: false, hasOfficialSnapshot: false, liveSeeds: null },
    dark: { activeKey: 'off', isCrt: false, hasOfficialSnapshot: false, liveSeeds: null },
  };
  let busySlots = { light: false, dark: false };
  let mountRafPending = false;
  let stateSyncTimer = null;

  function parseCssColorLuminance(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const s = raw.trim();
    let r = 0;
    let g = 0;
    let b = 0;
    const hex6 = /^#([0-9a-fA-F]{6})$/.exec(s);
    if (hex6) {
      const n = parseInt(hex6[1], 16);
      r = ((n >> 16) & 255) / 255;
      g = ((n >> 8) & 255) / 255;
      b = (n & 255) / 255;
    } else {
      const rgb = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i.exec(s);
      if (rgb) {
        r = Number(rgb[1]) / 255;
        g = Number(rgb[2]) / 255;
        b = Number(rgb[3]) / 255;
      } else {
        const srgb = /^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(s);
        if (!srgb) return null;
        r = Number(srgb[1]);
        g = Number(srgb[2]);
        b = Number(srgb[3]);
      }
    }
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function detectRenderedTone() {
    const root = document.documentElement;
    if (!root) return 'light';
    try {
      const cs = window.getComputedStyle(root);
      let bg = (cs.getPropertyValue('--background') || '').trim();
      let lum = parseCssColorLuminance(bg);
      if (lum === null && document.body) {
        lum = parseCssColorLuminance(window.getComputedStyle(document.body).backgroundColor || '');
      }
      if (lum !== null) return lum < 0.35 ? 'dark' : 'light';
    } catch (_) {}
    if (root.classList && root.classList.contains('dark')) return 'dark';
    if (root.getAttribute('data-theme') === 'dark') return 'dark';
    return 'light';
  }

  function readCachedCrtKey() {
    try {
      const raw = window.localStorage.getItem(CRT_CACHE_KEY);
      return raw && THEME_BY_KEY[raw] && THEME_BY_KEY[raw].isCrt ? raw : '';
    } catch (_) {
      return '';
    }
  }

  function writeCachedCrtKey(key) {
    try {
      if (key && THEME_BY_KEY[key] && THEME_BY_KEY[key].isCrt) {
        window.localStorage.setItem(CRT_CACHE_KEY, key);
      } else {
        window.localStorage.removeItem(CRT_CACHE_KEY);
      }
    } catch (_) {}
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const host = document.head || document.documentElement;
    if (!host) return;
    const styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = [
      '.ag-ux-theme-row {',
      '  padding: 10px 12px;',
      '  width: 100%;',
      '  background: transparent;',
      '  border-top: 1px solid var(--border);',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '}',
      '.ag-ux-theme-top {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  flex-wrap: wrap;',
      '}',
      '.ag-ux-theme-left {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  min-width: 0;',
      '}',
      '.ag-ux-theme-controls {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '  justify-content: flex-end;',
      '}',
      '.ag-ux-theme-swatches {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  flex: none;',
      '}',
      '.ag-ux-theme-swatch {',
      '  width: 14px;',
      '  height: 14px;',
      '  border-radius: 4px;',
      '  border: 1px solid color-mix(in srgb, var(--foreground, #888) 24%, transparent);',
      '  box-sizing: border-box;',
      '}',
      '.ag-ux-theme-select {',
      '  appearance: none;',
      '  -webkit-appearance: none;',
      '  color-scheme: inherit;',
      '  height: 30px;',
      '  min-width: 215px;',
      '  max-width: 290px;',
      '  padding: 0 28px 0 10px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--border);',
      '  background-color: var(--secondary, var(--background));',
      '  background-image: url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M2.5 4.25L6 7.75l3.5-3.5\' fill=\'none\' stroke=\'%23888\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E");',
      '  background-repeat: no-repeat;',
      '  background-position: right 8px center;',
      '  background-size: 12px 12px;',
      '  color: var(--foreground);',
      '  font: inherit;',
      '  font-size: 12.5px;',
      '  line-height: 28px;',
      '  cursor: pointer;',
      '  outline: none;',
      '  transition: border-color 0.14s ease, background-color 0.14s ease;',
      '}',
      '.ag-ux-theme-select:hover:not(:disabled) {',
      '  border-color: var(--primary);',
      '}',
      '.ag-ux-theme-select:focus-visible {',
      '  border-color: var(--primary);',
      '  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 26%, transparent);',
      '}',
      '.ag-ux-theme-select:disabled {',
      '  opacity: 0.55;',
      '  cursor: wait;',
      '}',
      '.ag-ux-theme-reset {',
      '  height: 30px;',
      '  padding: 0 10px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--border);',
      '  background: transparent;',
      '  color: var(--muted-foreground);',
      '  font: inherit;',
      '  font-size: 12px;',
      '  cursor: pointer;',
      '  transition: color 0.12s ease, border-color 0.12s ease, background-color 0.12s ease;',
      '}',
      '.ag-ux-theme-reset:hover:not(:disabled) {',
      '  color: var(--foreground);',
      '  border-color: var(--primary);',
      '  background: color-mix(in srgb, var(--foreground) 6%, transparent);',
      '}',
      '.ag-ux-theme-reset:disabled {',
      '  opacity: 0.45;',
      '  cursor: wait;',
      '}',
      '.ag-ux-theme-note {',
      '  font-size: 12px;',
      '  line-height: 1.45;',
      '  color: var(--muted-foreground);',
      '}',
      '.ag-ux-theme-note[data-error="true"] {',
      '  color: var(--error, #ef4444);',
      '}',
      CRT_CSS,
    ].join('\n');
    host.appendChild(styleEl);
  }

  function applyDocumentAttributes(crtKeyOverride) {
    const root = document.documentElement;
    if (!root) return;
    const tone = detectRenderedTone();
    root.setAttribute('data-ag-ux-rendered-tone', tone);
    const crtKey = typeof crtKeyOverride === 'string'
      ? crtKeyOverride
      : (latestState.dark && latestState.dark.isCrt ? latestState.dark.activeKey : '');
    if (tone === 'dark' && crtKey && THEME_BY_KEY[crtKey] && THEME_BY_KEY[crtKey].isCrt) {
      root.setAttribute('data-ag-ux-theme-crt', crtKey);
    } else {
      root.removeAttribute('data-ag-ux-theme-crt');
    }
  }

  function updateRowDom(row, slot, isEn, errorText) {
    const slotState = latestState[slot] || { activeKey: 'off', isCrt: false, liveSeeds: null };
    const activeKey = slotState.activeKey || 'off';
    const activeTheme = activeKey !== 'off' ? THEME_BY_KEY[activeKey] : null;
    const isBusy = Boolean(busySlots[slot]);

    const selectEl = row.querySelector('select[data-ag-ux-theme-select]');
    if (selectEl) {
      if (selectEl.value !== activeKey) selectEl.value = activeKey;
      selectEl.disabled = isBusy;
    }

    const resetBtn = row.querySelector('button[data-ag-ux-theme-reset]');
    if (resetBtn) {
      resetBtn.hidden = activeKey === 'off';
      resetBtn.disabled = isBusy;
    }

    const swBg = row.querySelector('[data-swatch="bg"]');
    const swFg = row.querySelector('[data-swatch="fg"]');
    const swAccent = row.querySelector('[data-swatch="accent"]');
    const swatchWrap = row.querySelector('.ag-ux-theme-swatches');
    if (swatchWrap && swBg && swFg && swAccent) {
      if (activeTheme) {
        swatchWrap.style.display = 'inline-flex';
        swBg.style.background = activeTheme.bg;
        swFg.style.background = activeTheme.fg;
        swAccent.style.background = activeTheme.accent;
      } else if (slotState.liveSeeds && slotState.liveSeeds.background) {
        swatchWrap.style.display = 'inline-flex';
        swBg.style.background = slotState.liveSeeds.background;
        swFg.style.background = slotState.liveSeeds.foregroundOverride || 'var(--foreground)';
        swAccent.style.background = slotState.liveSeeds.primary || 'var(--primary)';
      } else {
        swatchWrap.style.display = 'none';
      }
    }

    const noteEl = row.querySelector('[data-ag-ux-theme-note]');
    if (noteEl) {
      if (errorText) {
        noteEl.setAttribute('data-error', 'true');
        noteEl.textContent = (isEn ? 'Failed to apply theme: ' : '应用配色失败：') + errorText;
      } else {
        noteEl.removeAttribute('data-error');
        if (activeTheme) {
          noteEl.textContent = isEn ? activeTheme.noteEn : activeTheme.noteZh;
        } else {
          noteEl.textContent = isEn
            ? 'Using official native preset or custom colors above. Pick any Terminal Aesthetics palette anytime.'
            : '当前使用上方官方原生预设或自定义配色，随时可切换《终端美学》扩展配色。';
        }
      }
    }
  }

  function syncAllMountedRows(errorBySlot) {
    const rows = document.querySelectorAll('[data-ag-ux-theme-row]');
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const slot = row.getAttribute('data-ag-ux-theme-row');
      const isEn = row.getAttribute('data-ag-ux-theme-lang') === 'en';
      if (slot === 'light' || slot === 'dark') {
        updateRowDom(row, slot, isEn, errorBySlot && errorBySlot[slot] ? errorBySlot[slot] : '');
      }
    }
  }

  async function refreshStateFromMain() {
    try {
      const res = await ipcInvoke('ag-ux:theme-get-state');
      if (res && res.ok) {
        latestState = {
          light: res.light || latestState.light,
          dark: res.dark || latestState.dark,
        };
        const crtKey = latestState.dark && latestState.dark.isCrt ? latestState.dark.activeKey : '';
        writeCachedCrtKey(crtKey);
        applyDocumentAttributes(crtKey);
        syncAllMountedRows(null);
      }
    } catch (_) {}
  }

  async function handleSlotChange(slot, nextKey) {
    if (slot !== 'light' && slot !== 'dark') return;
    busySlots[slot] = true;
    syncAllMountedRows(null);
    try {
      const res = nextKey === 'off'
        ? await ipcInvoke('ag-ux:theme-restore-official', { slot })
        : await ipcInvoke('ag-ux:theme-apply', { slot, themeKey: nextKey });
      busySlots[slot] = false;
      if (res && res.ok) {
        latestState = {
          light: res.light || latestState.light,
          dark: res.dark || latestState.dark,
        };
        const crtKey = latestState.dark && latestState.dark.isCrt ? latestState.dark.activeKey : '';
        writeCachedCrtKey(crtKey);
        applyDocumentAttributes(crtKey);
        syncAllMountedRows(null);
        // 等待官方热重载刷新 --background 后再校准一次渲染态（浅/深）
        setTimeout(() => { applyDocumentAttributes(); }, 450);
      } else {
        const errMsg = (res && res.error) || 'unknown error';
        syncAllMountedRows({ [slot]: errMsg });
      }
    } catch (err) {
      busySlots[slot] = false;
      syncAllMountedRows({ [slot]: (err && err.message) || String(err) });
    }
  }

  function buildThemeRow(slot, isEn) {
    const slotThemes = THEMES_BY_SLOT[slot] || [];
    const row = document.createElement('div');
    row.setAttribute('data-ag-ux-theme-row', slot);
    row.setAttribute('data-ag-ux-theme-lang', isEn ? 'en' : 'zh');
    row.setAttribute('data-ag-localization-skip', 'true');
    row.className = 'ag-ux-theme-row';

    const top = document.createElement('div');
    top.className = 'ag-ux-theme-top';

    const left = document.createElement('div');
    left.className = 'ag-ux-theme-left';

    const labelEl = document.createElement('span');
    labelEl.className = 'text-sm';
    labelEl.textContent = isEn ? 'Extended Themes' : '扩展配色';

    const badgeEl = document.createElement('span');
    badgeEl.className = 'text-[10px] font-semibold leading-none bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded-full select-none border border-border';
    badgeEl.textContent = isEn
      ? (slotThemes.length + (slot === 'light' ? ' Light' : ' Dark'))
      : ('终端美学 · ' + slotThemes.length + ' 套');

    left.appendChild(labelEl);
    left.appendChild(badgeEl);

    const controls = document.createElement('div');
    controls.className = 'ag-ux-theme-controls';

    const swatches = document.createElement('span');
    swatches.className = 'ag-ux-theme-swatches';
    swatches.setAttribute('aria-hidden', 'true');
    const swBg = document.createElement('span');
    swBg.className = 'ag-ux-theme-swatch';
    swBg.setAttribute('data-swatch', 'bg');
    const swFg = document.createElement('span');
    swFg.className = 'ag-ux-theme-swatch';
    swFg.setAttribute('data-swatch', 'fg');
    const swAccent = document.createElement('span');
    swAccent.className = 'ag-ux-theme-swatch';
    swAccent.setAttribute('data-swatch', 'accent');
    swatches.appendChild(swBg);
    swatches.appendChild(swFg);
    swatches.appendChild(swAccent);

    const selectEl = document.createElement('select');
    selectEl.className = 'ag-ux-theme-select';
    selectEl.setAttribute('data-ag-ux-theme-select', slot);
    selectEl.setAttribute('aria-label', isEn ? 'Extended color theme' : '扩展主题配色');

    const officialGroup = document.createElement('optgroup');
    officialGroup.label = isEn ? 'Official' : '官方';
    const officialOpt = document.createElement('option');
    officialOpt.value = 'off';
    officialOpt.textContent = isEn ? 'Official · Follow Native Preset' : 'Official · 跟随原生预设';
    officialGroup.appendChild(officialOpt);
    selectEl.appendChild(officialGroup);

    const seenGroups = Object.create(null);
    const groupOrder = [];
    for (let i = 0; i < slotThemes.length; i++) {
      const t = slotThemes[i];
      if (!seenGroups[t.group]) {
        seenGroups[t.group] = [];
        groupOrder.push(t.group);
      }
      seenGroups[t.group].push(t);
    }
    for (let g = 0; g < groupOrder.length; g++) {
      const gk = groupOrder[g];
      const optGroup = document.createElement('optgroup');
      const gm = GROUPS[gk] || { zh: gk, en: gk };
      optGroup.label = isEn ? gm.en : gm.zh;
      const items = seenGroups[gk];
      for (let j = 0; j < items.length; j++) {
        const item = items[j];
        const opt = document.createElement('option');
        opt.value = item.key;
        opt.textContent = isEn ? item.labelEn : item.labelZh;
        optGroup.appendChild(opt);
      }
      selectEl.appendChild(optGroup);
    }

    selectEl.addEventListener('change', () => {
      void handleSlotChange(slot, selectEl.value);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ag-ux-theme-reset';
    resetBtn.setAttribute('data-ag-ux-theme-reset', slot);
    resetBtn.textContent = isEn ? 'Restore' : '还原官方';
    resetBtn.addEventListener('click', () => {
      void handleSlotChange(slot, 'off');
    });

    controls.appendChild(swatches);
    controls.appendChild(selectEl);
    controls.appendChild(resetBtn);

    top.appendChild(left);
    top.appendChild(controls);

    const noteEl = document.createElement('div');
    noteEl.className = 'ag-ux-theme-note';
    noteEl.setAttribute('data-ag-ux-theme-note', slot);

    row.appendChild(top);
    row.appendChild(noteEl);
    updateRowDom(row, slot, isEn, '');
    return row;
  }

  function mountThemeSettingRows() {
    const headings = document.querySelectorAll('h2, h3, h4');
    if (!headings || !headings.length) return;
    let mountedAny = false;
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i];
      if (h.childElementCount > 0) continue;
      const title = (h.textContent || '').trim();
      let slot = '';
      if (title === '浅色主题' || title === 'Light Theme') slot = 'light';
      else if (title === '深色主题' || title === 'Dark Theme') slot = 'dark';
      if (!slot) continue;

      const sectionRoot = h.closest('.space-y-2') ||
        (h.parentElement && h.parentElement.parentElement && h.parentElement.parentElement.parentElement);
      if (!sectionRoot) continue;
      const card = sectionRoot.querySelector('.agy-card') || h.nextElementSibling;
      if (!card || card.querySelector('[data-ag-ux-theme-row="' + slot + '"]')) continue;

      const isEn = DEFAULT_EN;
      ensureStyles();
      card.appendChild(buildThemeRow(slot, isEn));
      mountedAny = true;
    }
    if (mountedAny) {
      void refreshStateFromMain();
    }
  }

  function scheduleMountRows() {
    if (mountRafPending) return;
    mountRafPending = true;
    window.requestAnimationFrame(() => {
      mountRafPending = false;
      try { mountThemeSettingRows(); } catch (_) {}
    });
  }

  function scheduleStateSync() {
    if (stateSyncTimer) clearTimeout(stateSyncTimer);
    stateSyncTimer = setTimeout(() => {
      stateSyncTimer = null;
      applyDocumentAttributes();
      void refreshStateFromMain();
    }, 260);
  }

  function boot() {
    ensureStyles();
    // 首帧按本地缓存立即同步 CRT 精修，避免冷启动闪烁，随后由 IPC 权威状态校准
    applyDocumentAttributes(readCachedCrtKey());
    void refreshStateFromMain();
    mountThemeSettingRows();

    const rootEl = document.documentElement;
    if (rootEl && typeof MutationObserver === 'function') {
      new MutationObserver(() => {
        applyDocumentAttributes();
        scheduleStateSync();
      }).observe(rootEl, {
        attributes: true,
        attributeFilter: ['style', 'class', 'data-theme'],
      });

      new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
            scheduleMountRows();
            break;
          }
        }
      }).observe(rootEl, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
}

/* ==========================================================================
   供 localization_engine.js 调用的补丁构建器
   ========================================================================== */

function buildThemeIpcBlock() {
  const catalogJson = JSON.stringify(buildThemeSeedsCatalog());
  return [
    IPC_THEME_EXO_SIGNATURE_START,
    '    try {',
    '        const _agThemeElec = typeof electron_1 !== "undefined" ? electron_1 : require("electron");',
    '        (' + __agRegisterThemeExoIpcHandlers.toString() + ')(_agThemeElec, ' + catalogJson + ');',
    '    } catch (e) {',
    '        console.error("[AG-UX Theme IPC] Register failed:", e);',
    '    }',
    '    ' + IPC_THEME_EXO_SIGNATURE_END,
  ].join('\n');
}

function buildThemeRendererSnippet(uiLang) {
  const activeLang = String(uiLang || 'zh').toLowerCase() === 'en' ? 'en' : 'zh';
  const payload = {
    marker: THEME_EXO_MARKER,
    lang: activeLang,
    groups: GROUP_META,
    themes: EXO_THEMES,
    crtCss: buildCrtPolishCss(),
  };
  return [
    '(() => {',
    '  try {',
    '    const loc = typeof globalThis !== "undefined" ? globalThis.location : null;',
    '    if (!loc) return;',
    '    const proto = typeof loc.protocol === "string" ? loc.protocol.toLowerCase() : "";',
    '    const host = typeof loc.hostname === "string" ? loc.hostname.toLowerCase() : "";',
    '    if (proto !== "http:" && proto !== "https:") return;',
    '    if (host !== "127.0.0.1" && host !== "localhost" && host !== "[::1]" && host !== "::1" && !host.endsWith(".localhost")) return;',
    '    if (globalThis.top && globalThis.self && globalThis.top !== globalThis.self) return;',
    '    const invokeFn = (typeof electron_1 !== "undefined" && electron_1 && electron_1.ipcRenderer && typeof electron_1.ipcRenderer.invoke === "function")',
    '      ? electron_1.ipcRenderer.invoke.bind(electron_1.ipcRenderer)',
    '      : null;',
    '    try { (' + __agSetupThemeExoRenderer.toString() + ')(invokeFn, ' + JSON.stringify(payload) + '); } catch (e) { try { console.error("[AG-UX Theme]", e); } catch (_) {} }',
    '  } catch (e) { try { console.error("[AG-UX Theme Init]", e); } catch (_) {} }',
    '})();',
  ].join('\n');
}

module.exports = {
  IPC_THEME_EXO_SIGNATURE_START,
  IPC_THEME_EXO_SIGNATURE_END,
  THEME_EXO_MARKER,
  GROUP_META,
  EXO_THEMES,
  normalizeHex,
  hexToRgb,
  rgbToHex,
  mixHex,
  relativeLuminance,
  contrastRatio,
  onColor,
  ensureReadable,
  computeNativeSeeds,
  buildThemeSeedsCatalog,
  buildCrtPolishCss,
  buildThemeIpcBlock,
  buildThemeRendererSnippet,
  __agRegisterThemeExoIpcHandlers,
  __agSetupThemeExoRenderer,
};
