---
schema_version: 1
id: "mv"
title: "mv"
summary: "文件与目录移动、重命名、隐藏文件搬迁、覆盖策略、Argument list too long 批处理与 GNU/macOS 差异速查。"
category: "commands"
version: "GNU coreutils / macOS BSD mv"
lang: "zh-CN"
tags: ["Shell", "文件管理", "GNU", "macOS", "批处理"]
aliases: ["mv", "move", "移动文件", "重命名", "dotglob", "rename"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-14"
last_verified_at: "2026-12-14"
sources:
  - { id: "gnu-mv", url: "https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html", label: "GNU Coreutils mv 手册" }
  - { id: "ss64-mac-mv", url: "https://ss64.com/mac/mv.html", label: "SS64 macOS mv 手册" }
  - { id: "tldr-mv", url: "https://github.com/tldr-pages/tldr/blob/main/pages/common/mv.md", label: "tldr-pages mv 速查" }
  - { id: "gnu-findutils", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html", label: "GNU findutils 手册" }
---

# mv

## 核心原理与高频参数

### 同盘改链与跨盘拷贝机制
<!--ref:card {"id":"mechanism","kind":"note","priority":95,"width":"normal","source_ids":["gnu-mv","ss64-mac-mv"]} -->

`mv` 是否瞬间完成取决于源和目标是否位于同一文件系统（挂载点）：

```mermaid
flowchart LR
  A[执行 mv 源 目标] --> B{同文件系统?}
  B -->|是| C[rename 系统调用: 改目录项保留 Inode]
  B -->|否| D[跨挂载点降级: cp -pRP 拷贝数据]
  D --> E[成功后 rm 删除源文件]
```

- **同文件系统**：只修改目录项指针，大文件与大目录也是毫秒级完成，且保持硬链接与权限元数据不变。
- **跨盘 / 跨挂载点**：实际退化为复制加删除，需要目标分区有足够空间，且跨文件系统后硬链接会断开。

### 高频参数与 GNU / macOS 差异速查表
<!--ref:card {"id":"options","kind":"parameters","priority":100,"width":"wide","source_ids":["gnu-mv","ss64-mac-mv"]} -->

| 参数 | 作用 | GNU (Linux) | macOS (BSD) |
| --- | --- | --- | --- |
| `-i` | 覆盖前交互询问（输入 `y` 确认） | 支持 | 支持 |
| `-n` | 不覆盖已存在目标（静默跳过） | 支持 | 支持 |
| `-f` | 强制覆盖不询问（甚至只读目标） | 支持 | 支持 |
| `-v` | 打印每一步移动细节 | 支持 | 支持 |
| `-h` | 不跟随目录符号链接（覆盖链本身） | 不适用（用 `-T`） | 支持 |
| `-t DIR` | 先指定目标目录（配合 `xargs` / `find`） | 支持 | 不支持 |
| `-T` | 把目标严格当作文件（不进目录） | 支持 | 不支持 |
| `-u` | 仅源较新或目标缺失时才移动 | 支持 | 不支持 |
| `-b` / `--backup` | 覆盖前自动创建备份（如 `--backup=numbered`） | 支持 | 不支持 |

- macOS 如需 `-t`、`-T`、`-u`、`-b` 等 GNU 参数，可通过 `brew install coreutils` 使用 `gmv`。

## 基础移动、目录全量搬迁与覆盖控制

### 单/多文件移动、重命名与特殊文件名
<!--ref:card {"id":"basic-move","kind":"command","priority":95,"width":"normal","source_ids":["tldr-mv","ss64-mac-mv"]} -->

目标路径末尾加 `/` 可避免目录拼错或尚未创建时把文件悄悄改名为目标文件名：

```sh
# 1) 同目录或跨目录重命名
mv old-name.txt new-name.txt
mv src/app.js dist/bundle.js

# 2) 移动多个文件进已存在的目标目录（末尾带 / 更安全）
mv a.log b.log logs/

# 3) 含空格与以 - 开头的文件名（用 -- 结束选项解析）
mv "my report.pdf" ./archive/
mv -- -weird.txt weird.txt
```

### 移动目录内全部内容（含 `.env` 等隐藏文件）
<!--ref:card {"id":"move-all-hidden","kind":"example","priority":98,"width":"wide","source_ids":["gnu-mv","gnu-findutils"]} -->

默认通配符 `*` **不会匹配以 `.` 开头的隐藏文件**（如 `.env`、`.git`）；同时严禁写 `mv /src/.* /dst/`，因为 `.*` 会命中上级目录 `..`。

```sh
# 1) 仅普通文件与子目录（目标目录需提前存在）
mkdir -p /target/dir
mv /source/dir/* /target/dir/

# 2) Bash 安全包含隐藏文件（子 shell 内临时开启后恢复）
(shopt -s dotglob; mv /source/dir/* /target/dir/)

# 3) Zsh 原生包含隐藏文件（不含 . 与 ..）
mv /source/dir/*(D) /target/dir/

# 4) 跨 Shell 通用方案（find 天然包含隐藏文件且不含 . / ..）
find /source/dir -mindepth 1 -maxdepth 1 -exec sh -c 'mv "$@" "$0"' /target/dir/ {} +
```

### 覆盖策略 `-i` / `-n` / `-f` / `-u` / `--backup` 对比
<!--ref:card {"id":"overwrite-control","kind":"comparison","priority":92,"width":"full","source_ids":["gnu-mv","ss64-mac-mv"]} -->

当多个冲突策略选项同时出现在命令行时（例如别名中预设了 `mv='mv -i'`），**后写的选项会覆盖前面的选项**。

| 选项 | 目标已存在时行为 | 典型使用场景 | 适用示例 |
| --- | --- | --- | --- |
| `-i` | 提示 `overwrite ...?`，仅 `y`/`Y` 覆盖 | 手工整理目录防误删 | `mv -i draft.md docs/guide.md` |
| `-n` | 跳过且保留目标原文件（退出码仍为 `0`） | 合并备份目录、只补缺不覆盖 | `mv -n incoming/* archive/` |
| `-f` | 静默强制覆盖（覆盖预设 `-i` / `-n`） | CI 脚本或临时覆盖配置文件 | `mv -f build/config.json ./config.json` |
| `-u`（GNU） | 仅在源文件更新时间较新时覆盖 | 增量同步新产物到发布目录 | `gmv -u dist/* /var/www/static/` |
| `--backup=numbered`（GNU） | 将旧目标重命名为 `name.~1~` 后覆盖 | 替换配置或关键二进制前自动留底 | `gmv --backup=numbered new.conf /etc/app.conf` |

## 海量文件、批量重命名与跨盘迁移

### 解决 `Argument list too long` 海量文件移动
<!--ref:card {"id":"large-file-count","kind":"example","priority":95,"width":"wide","source_ids":["gnu-findutils","gnu-mv"]} -->

目录内文件数达到数万级时，`mv dir/* target/` 会在 Shell 展开阶段因命令行参数长度上限失败；改用 `find -exec ... {} +` 自动分批调用：

```sh
# Linux (GNU mv 支持 -t 参数直接前置目标目录)
find /source/dir -mindepth 1 -maxdepth 1 -exec mv -t /target/dir/ {} +

# macOS / POSIX 通用（通过 sh -c 把 {} + 全部放到目标目录之前）
find /source/dir -mindepth 1 -maxdepth 1 -exec sh -c 'mv "$@" "$0"' /target/dir/ {} +

# 仅按扩展名筛选移动（例如把零散日志归档到指定目录）
find ./logs -maxdepth 1 -type f -name '*.log' -exec sh -c 'mv -n "$@" "$0"' ./archive/ {} +
```

### 批量重命名与跨盘大目录 `rsync` 迁移
<!--ref:card {"id":"batch-rename-rsync","kind":"example","priority":90,"width":"wide","source_ids":["tldr-mv","gnu-mv"]} -->

```sh
# 1) 纯 Shell 批量改后缀（先加 echo 预演，确认后再去掉 echo）
for f in *.jpeg; do
  [ -e "$f" ] || continue
  echo mv -n -- "$f" "${f%.jpeg}.jpg"
done

# 2) 使用开源 Perl rename（macOS: brew install rename；先 -n 干跑预览）
rename -n 's/\.jpeg$/.jpg/' *.jpeg

# 3) 跨磁盘/NAS 大目录迁移：先校验传输再自动清理源文件，支持断点续传
rsync -avh --progress --remove-source-files /src/bigdir/ /Volumes/External/bigdir/
```

- 用 `rsync --remove-source-files` 迁移完成后，空目录结构仍留在 `/src/bigdir/`，确认无误再 `find /src/bigdir -type d -empty -delete`。

## 排错与参考资料

### 常见报错与行为误区排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["gnu-mv","ss64-mac-mv"]} -->

| 现象 / 报错 | 原因分析 | 解决办法 |
| --- | --- | --- |
| `Argument list too long` | `*` 通配符展开参数字节超出内核 `ARG_MAX` 限制 | 改用 `find ... -exec mv -t`（Linux）或 `find ... -exec sh -c 'mv "$@" "$0"'` |
| `Directory not empty` | 源和目标都有同名非空目录；`mv` 不会自动合并两个目录 | 合并目录改用 `rsync -a src/ dst/` 后再清理源目录 |
| `mv: illegal option -- t` | macOS 自带 BSD `mv` 不支持 `-t` / `-T` / `-u` / `--backup` | 改用 `sh -c 'mv "$@" "$0"'` 写法，或 `brew install coreutils` 后用 `gmv` |
| 源目录被嵌套移入目标同名子目录（变成 `dst/src/src`） | `dst/src` 已存在目录时再执行 `mv src dst/src` 会落入下一层 | 搬移前确认目标不存在，或仅移动内部内容 `mv src/* dst/src/` |
| `No such file or directory`（结尾带 `/` 时） | 执行 `mv file dir/` 时 `dir` 尚未创建 | 先 `mkdir -p dir` 再执行 `mv` |
| macOS 提示 `Operation not permitted` | 目录带有不可变标记（`uchg`）或缺少父目录写权限 | 检查权限，必要时用 `chflags nouchg <path>` 解锁或在终端授予完全磁盘访问权限 |

### 官网与权威参考资料
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["gnu-mv","ss64-mac-mv","tldr-mv","gnu-findutils"]} -->

- [GNU Coreutils `mv` 官方手册](https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html)：完整定义 `-t`、`-T`、`-u`、`--backup` 与退出码语义。
- [SS64 macOS `mv` 手册](https://ss64.com/mac/mv.html)：BSD / macOS 环境下 `-f`、`-i`、`-n`、`-h`、`-v` 参数说明。
- [tldr-pages 开源 `mv` 速查](https://github.com/tldr-pages/tldr/blob/main/pages/common/mv.md)：社区维护的常见移动与重命名示例集合。
- [GNU findutils 手册](https://www.gnu.org/software/findutils/manual/html_mono/find.html)：`find` 与 `-exec ... {} +` 批量分批传参官方规范。
