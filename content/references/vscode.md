---
schema_version: 1
id: "vscode"
title: "VS Code 快捷键"
summary: "安装桌面编辑器，打开练习文件夹，使用命令面板、定位文件与行号，定制和排查快捷键。"
category: "workflow"
version: "VS Code 桌面版默认键位"
lang: "zh-CN"
tags: ["快捷键","编辑器"]
aliases: ["快捷键","编辑器","keyboard"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://code.visualstudio.com/docs/configure/keybindings","label":"技术手册"},{"id":"macos","url":"https://code.visualstudio.com/shortcuts/keyboard-shortcuts-macos.pdf","label":"macOS 默认键位"},{"id":"windows","url":"https://code.visualstudio.com/shortcuts/keyboard-shortcuts-windows.pdf","label":"Windows 默认键位"},{"id":"install","url":"https://code.visualstudio.com/docs/setup/setup-overview","label":"VS Code 安装与首次启动"}]
---

# VS Code 快捷键

## 安装与快捷键入门

### 用命令名称找到对应快捷键
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

编辑器把动作称为命令，同一个命令在不同系统上可以绑定不同按键。本页用桌面版默认键位。先记住动作名称：忘记组合键时，可以在命令面板按名称搜索并执行。

### 安装桌面版并打开练习目录
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

1. 从 [官方安装页](https://code.visualstudio.com/docs/setup/setup-overview) 选择系统。Windows 运行用户安装程序，macOS 将应用移到 Applications，Linux 选择对应发行版的软件包。
2. 启动 VS Code，选择 File → Open Folder，打开一个空的练习目录。
3. 在资源管理器中新建并保存 `note.txt`。左侧能看到文件名，下一组的快速打开操作即可在此练习。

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

## 自定义与故障定位

### 为一个命令更换快捷键
<!--ref:card {"id":"change-binding","kind":"steps","priority":95,"width":"normal","source_ids":["manual"]} -->

在命令面板运行 Preferences: Open Keyboard Shortcuts。按命令名找到目标，点铅笔图标，按下新组合并回车。在练习文件中试用；需要恢复时在同一条目上打开右键菜单，选择 Reset Keybinding。

### 按下组合键却执行了别的命令
<!--ref:card {"id":"diagnose-key","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["manual"]} -->

运行 Developer: Toggle Keyboard Shortcuts Troubleshooting，再把焦点放回出问题的编辑区并按一次组合键。查看输出日志中的按键和最终匹配的命令；对照快捷键列表中的 When 条件，区分编辑区焦点、扩展绑定和用户自定义绑定。再次运行该命令可停止记录。
