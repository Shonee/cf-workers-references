---
schema_version: 1
id: "vscode"
title: "VS Code 快捷键"
summary: "按操作比较 macOS 与 Windows 的默认编辑器快捷键。"
category: "workflow"
version: "VS Code 桌面版默认键位"
lang: "zh-CN"
tags: ["快捷键","编辑器"]
aliases: ["快捷键","编辑器","keyboard"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id": "manual", "url": "https://code.visualstudio.com/docs/configure/keybindings", "label": "技术手册"}, {"id": "macos", "url": "https://code.visualstudio.com/shortcuts/keyboard-shortcuts-macos.pdf", "label": "macOS 默认键位"}, {"id": "windows", "url": "https://code.visualstudio.com/shortcuts/keyboard-shortcuts-windows.pdf", "label": "Windows 默认键位"}]
---

# VS Code 快捷键

## 定位

### 打开命令面板
<!--ref:card {"id":"palette","kind":"comparison","priority":95,"width":"normal","source_ids":["macos","windows"]} -->

通过命令名称查找操作。

| 系统 | 默认快捷键 |
| --- | --- |
| macOS | ⇧⌘P |
| Windows | Ctrl+Shift+P |

### 快速打开文件
<!--ref:card {"id":"file","kind":"comparison","priority":80,"width":"normal","source_ids":["macos","windows"]} -->

按文件名检索当前工作区。

| 系统 | 默认快捷键 |
| --- | --- |
| macOS | ⌘P |
| Windows | Ctrl+P |

## 编辑与排错

### 跳转到指定行
<!--ref:card {"id":"line","kind":"comparison","priority":95,"width":"normal","source_ids":["macos","windows"]} -->

输入行号后按回车定位。

| 系统 | 默认快捷键 |
| --- | --- |
| macOS | ⌃G |
| Windows | Ctrl+G |

### 检查键位冲突
<!--ref:card {"id":"bindings","kind":"steps","priority":80,"width":"normal","source_ids":["manual"]} -->

按顺序检查当前配置。

1. 在命令面板查找 Preferences: Open Keyboard Shortcuts。
2. 启用按键记录并按下目标组合键。
3. 查看绑定来源和生效条件。
