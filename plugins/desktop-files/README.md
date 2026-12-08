# Antigravity Workspace Files (`plugins/desktop-files`)

**English** | [简体中文](README_ZH.md)

A lightweight, zero-dependency, Otty-inspired workspace file tree sidecar (`SIDECAR_UI_ENTRYPOINT_AUX_PANE`) for **Antigravity 2.0 Desktop**, bundled under `plugins/desktop-files/` and registered automatically whenever `./install.sh` runs.

## Highlights

- **Zero npm dependencies, zero CDP, zero ASAR patching** — powered directly by Antigravity's built-in `sidecar_sdk`.
- **Works in brand-new empty conversations** — 4-tier workspace resolution (`onWorkspaceChange` → `getWorkspaceUris` → conversation metadata → recent workspaces dropdown + persisted root).
- **Otty-style ergonomics & bilingual `zh` / `en` UI** — recursive search, hidden-file toggle, collapse all, parent navigation, double-click to open in native AGY tab, drag-and-drop `@relative/path`, inline create/rename (`F2`), OS Trash with confirmation, copy path / relative path, Reveal in Finder / Explorer, and Open in Terminal.

## Tests

```bash
node --test plugins/desktop-files/tests/*.test.mjs
```
