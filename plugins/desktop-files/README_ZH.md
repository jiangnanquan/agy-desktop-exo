# Antigravity Workspace Files (`plugins/desktop-files`)

[English](README.md) | **简体中文**

适用于 **Antigravity 2.0 桌面端** 的轻量、零外部依赖右侧辅助面板文件树插件（Otty 风格中文化适配），现已内置于 `antigravity-desktop-cn` 的 `plugins/desktop-files/` 目录，并在每次运行根目录 `./install.sh` 时自动注册挂载。

## 核心特性

- **零 CDP、零 ASAR 侵入**：纯原生 Node.js + Antigravity 内置 `sidecar_sdk`，无需 `npm install`。
- **新开空白对话也能用**：4 级工作区自动感知（`onWorkspaceChange` 实时热切 → `getWorkspaceUris` → 会话元数据反查 → 最近项目数据库与持久化根目录），顶栏支持一键下拉切换项目或输入路径。
- **Otty 风格极简交互与中英双语**：
  - 实时递归搜索（自动跳过 `.git`/`node_modules` 等噪声目录，支持多关键词匹配与高亮）
  - 顶栏快速操作：`↑` 返回上级、一键全部折叠、隐藏文件显隐开关（持久化）、刷新与 `中 / EN` 切换
  - **双击文件**：调用官方 `window.sidecar.ui.toggleAuxPane` 在 AGY 原生标签页打开
  - **拖拽到对话框 / 行内 `@` 按钮**：输出 `@相对路径`（空格自动转义），顺手直接引用
- **完整 Otty 适配右键菜单**：
  - 在 AGY 中打开 / 用默认软件打开 / 引用到对话 (`@相对路径`) / 附加到下一条消息
  - 新建文件... / 新建文件夹... / 重命名...（`F2`，自动仅选中主文件名）/ 移到废纸篓（走系统废纸篓 + 二次确认）
  - 复制绝对路径 / 复制相对路径 / 在访达中显示（`open -R`）
  - 在终端中打开目录 / 以此目录为根查看 / 刷新

## 独立挂载（无需重打汉化包）

```bash
mkdir -p ~/.gemini/config/plugins
ln -sfn /path/to/antigravity-desktop-cn/plugins/desktop-files ~/.gemini/config/plugins/desktop-files
```

## 单元测试

```bash
node --test plugins/desktop-files/tests/*.test.mjs
```
