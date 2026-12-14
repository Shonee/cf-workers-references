---
schema_version: 1
id: "ln"
title: "ln"
summary: "软链接与硬链接创建、CLI 挂载到 PATH（如 /usr/local/bin）、覆盖更新目录软链、原子切换与安全删除速查。"
category: "commands"
version: "GNU coreutils / macOS BSD ln"
lang: "zh-CN"
tags: ["Shell", "Symlink", "软链接", "PATH", "运维"]
aliases: ["ln", "ln -sf", "ln -sfn", "symlink", "软链接", "硬链接", "readlink", "unlink"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-14"
last_verified_at: "2026-12-14"
sources:
  - { id: "gnu-ln", url: "https://www.gnu.org/software/coreutils/manual/html_node/ln-invocation.html", label: "GNU Coreutils ln 手册" }
  - { id: "ss64-mac-ln", url: "https://ss64.com/mac/ln.html", label: "SS64 macOS ln 手册" }
  - { id: "tldr-ln", url: "https://github.com/tldr-pages/tldr/blob/main/pages/common/ln.md", label: "tldr-pages ln 速查" }
  - { id: "gnu-mv", url: "https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html", label: "GNU Coreutils mv 手册" }
---

# ln

## 软链接与硬链接原理及高频参数

### 软链接（符号链接）与硬链接本质对比
<!--ref:card {"id":"symlink-vs-hardlink","kind":"comparison","priority":98,"width":"normal","source_ids":["gnu-ln","ss64-mac-ln"]} -->

```mermaid
flowchart LR
  S["软链接 ln -s"] -->|保存路径文本| P["源文件路径字符串"]
  P -->|按路径解析| F[目标文件或目录]
  H[硬链接 ln] -->|共享同一 Inode| I[磁盘真实数据块]
```

| 特性 | 软链接（`ln -s`） | 硬链接（默认无 `-s`） |
| --- | --- | --- |
| 底层本质 | 独立小文件，仅记录目标路径字符串 | 同一 Inode 的另一个目录入口 |
| 跨文件系统 / 分区 | **支持**（甚至指向任意路径） | 不支持（`Invalid cross-device link`） |
| 链接目录 | **支持** | 不支持（避免目录树成环） |
| 删除源文件后 | 变成悬空死链，打开报错 | 其他硬链接仍可正常读写（直到链接数为 0） |
| 查看方式 | `ls -l` 显示 `a -> b` | `ls -li` 看到相同 Inode 号且链接计数大于 1 |

### 高频参数与 GNU / macOS 差异速查表
<!--ref:card {"id":"options","kind":"parameters","priority":100,"width":"wide","source_ids":["gnu-ln","ss64-mac-ln"]} -->

| 参数 | 含义 | GNU (Linux) | macOS (BSD) |
| --- | --- | --- | --- |
| `-s` | 创建符号链接（软链接）；不加则创建硬链接 | 支持 | 支持 |
| `-f` | 若目标路径已存在，先解除旧链接/删除旧文件再重建 | 支持 | 支持 |
| `-n` | 目标若是**目录的软链接**，不穿透进入，直接替换该软链 | 支持 | 支持（等同 `-h`） |
| `-h` | 同 `-n`（BSD 习惯写法，更新目录软链必配 `-sfn` 或 `-sfh`） | 支持 | 支持 |
| `-i` | 目标已存在时先交互询问确认覆盖 | 支持 | 支持 |
| `-v` | 打印创建的每个链接信息 | 支持 | 支持 |
| `-r` | 自动计算**相对路径**软链接（常配 `-sr`） | 支持 | 不支持（可用 `gln -sr`） |
| `-T` | 严格将目标视为链接名（不放入同名目录） | 支持 | 不支持 |
| `-w` / `-F` | `-w` 警告源路径不存在；`-F` 允许覆盖空目录 | 不支持 | 支持 |

## 挂载 CLI 到 PATH 与路径写法

### 挂载下载的可执行文件到 `PATH`（`ln -sf ... /usr/local/bin/...`）
<!--ref:card {"id":"link-to-path","kind":"steps","priority":98,"width":"wide","source_ids":["tldr-ln","ss64-mac-ln"]} -->

以将下载的 `lpaas` 二进制挂载成全局命令 `lpaas` 为例，只需记住固定顺序：**`ln -sf <真实源文件路径> <目标命令链接>`**。

```sh
# 1) 赋予可执行权限，并移除 macOS 浏览器下载自带的隔离标记
chmod +x "$HOME/Downloads/lpaas"
xattr -d com.apple.quarantine "$HOME/Downloads/lpaas" 2>/dev/null || true

# 2) 准备 PATH 目录并创建软链接（目录属 root 时需加 sudo）
sudo mkdir -p /usr/local/bin
sudo ln -sf "$HOME/Downloads/lpaas" /usr/local/bin/lpaas

# 3) 验证 PATH、软链指向与版本是否生效
ls -l /usr/local/bin/lpaas
which lpaas && lpaas --version
```

- **权限与无 `sudo` 方案**：若无管理员权限，或 Apple Silicon Mac 上 `/usr/local/bin` 不在默认 `PATH`，可挂载到 `mkdir -p "$HOME/.local/bin"` 并将其加入 `~/.zshrc` 的 `PATH`，或使用 `/opt/homebrew/bin`。
- **防误删建议**：下载目录容易在清理磁盘时被顺手清空导致命令变死链，长期工具建议先移入 `"$HOME/.local/share/bin/"` 或 `/usr/local/opt/` 再执行 `ln -sf`。
- **原地升级**：日后替换新版 `lpaas` 时只需直接覆盖原文件，或再次运行同一条 `ln -sf` 即可无缝切换。

### 绝对路径 vs 相对路径软链的常见误区
<!--ref:card {"id":"relative-vs-absolute","kind":"note","priority":94,"width":"wide","source_ids":["gnu-ln","ss64-mac-ln"]} -->

软链接里的**相对路径永远相对于“链接文件自身所在的目录”解析，而不是执行 `ln` 时的当前工作目录 `$PWD`**。

```sh
# 错误示例：在项目根目录执行，dist/app.conf 实际会去找 dist/src/app.conf（断链）
ln -sf src/app.conf dist/app.conf

# 正确写法 1：直接使用绝对路径（挂载系统工具推荐）
ln -sf "$PWD/src/app.conf" "$PWD/dist/app.conf"

# 正确写法 2：Linux (GNU ln -sr) 自动按链接位置计算相对路径
ln -srf src/app.conf dist/app.conf

# 正确写法 3：macOS / POSIX 跨平台相对路径写法（先 cd 到链接所在目录再建）
(cd dist && ln -sf ../src/app.conf app.conf)
```

- **适用取舍**：全局 `PATH` 命令、系统服务配置优先用**绝对路径**；Git 仓库内部或 Dotfiles（如把 `~/.zshrc` 链到 `~/dotfiles/.zshrc`）需要随目录整体搬迁时适合用**相对路径**。

## 目录软链更新、原子切换与检查清理

### 覆盖已有目录软链为什么必须加 `-n`（`ln -sfn`）
<!--ref:card {"id":"update-dir-symlink","kind":"example","priority":96,"width":"normal","source_ids":["gnu-ln","ss64-mac-ln"]} -->

当 `current` 已经是一个**指向旧目录的软链接**时，直接运行 `ln -sf releases/v2 current` 会解引用进入旧目录，反而创建出 `releases/v1/v2 -> releases/v2` 的嵌套死循环。

```sh
# 安全切换目录软链接（-n 禁用穿透目录软链，注意目标末尾不要加 /）
ln -sfn /srv/app/releases/v2 /srv/app/current

# 验证已直接覆盖为 v2（而非变成 current/v2）
readlink /srv/app/current
```

- 目标名称后面**严禁多加 `/`**（不要写 `/srv/app/current/`），否则多数实现仍会视作向目录内部写入。

### 零停机发布时的真正原子替换（`mv -Tf` / `mv -hf`）
<!--ref:card {"id":"atomic-swap","kind":"example","priority":92,"width":"wide","source_ids":["gnu-ln","gnu-mv","ss64-mac-ln"]} -->

`ln -sfn` 内部仍是「先 `unlink` 再 `symlink`」，极高并发下存在微秒级找不到链接的空窗期；线上发版应先建临时软链再用 `mv` 一次 `rename(2)` 原子切换：

```sh
# 1) 在同一父目录生成临时新软链
ln -s /srv/app/releases/v2 /srv/app/.current.tmp

# 2) Linux (GNU mv)：用 -T 把目标严格当作软链本身覆盖
mv -Tf /srv/app/.current.tmp /srv/app/current

# 3) macOS (BSD mv)：用 -h 不跟随目录软链直接原子替换
mv -hf /srv/app/.current.tmp /srv/app/current
```

### 检查指向、查找死链与安全删除
<!--ref:card {"id":"inspect-and-remove","kind":"command","priority":94,"width":"full","source_ids":["tldr-ln","gnu-ln","ss64-mac-ln"]} -->

| 需求 | 推荐命令 | 说明与安全注意 |
| --- | --- | --- |
| 查看软链直接指向目标 | `readlink /usr/local/bin/lpaas` | 输出一层目标路径（也可用 `ls -l`） |
| 递归解析最终真实文件 | `readlink -f /usr/local/bin/lpaas` | 支持 Linux 与 macOS 12.3+（等同 `realpath`） |
| 查找目录下的所有死链 | `find -L /usr/local/bin -maxdepth 1 -type l` | `-L` 跟随无效时仍保留 `-type l` 即为悬空链接 |
| 安全取消链接（推荐） | `unlink /usr/local/bin/lpaas` | 只删单个链接项，不接目录、不跟尾部斜杠风险 |
| 用 `rm` 删除目录软链 | `rm /srv/app/current` | **严禁写 `rm -rf current/`（带尾部 `/` 会清空源目录内容）** |

## 排错与参考资料

### 常见报错与排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["gnu-ln","ss64-mac-ln"]} -->

| 现象 / 报错 | 常见根因 | 修复方法 |
| --- | --- | --- |
| `which lpaas` 找不到，或 `ls -l` 正常但执行报 `No such file or directory` | 软链写成了相对路径（相对链接目录解析错误），或下载原文件被删/移走 | 删除重连并使用绝对路径 `"$HOME/..."`，或先放到固定目录再建链 |
| `Permission denied` 无法写入 `/usr/local/bin` | `/usr/local/bin` 目录通常属主为 `root` 或未提前创建 | `sudo mkdir -p /usr/local/bin && sudo ln -sf ...`，或改用 `$HOME/.local/bin` |
| macOS 运行软链 CLI 报错无权限或被 Gatekeeper 拦截 | 新下载文件缺少 `+x` 权限或带有 `com.apple.quarantine` 扩展属性 | 执行 `chmod +x <源文件>` 与 `xattr -d com.apple.quarantine <源文件>` |
| 重复运行 `ln -sf new current` 却在旧目录里多出一层软链 | `current` 已经是目录软链，缺少 `-n` / `-h` 参数发生穿透 | 清理嵌套链后改用 `ln -sfn <new> <current>`（结尾不带 `/`） |
| `Too many levels of symbolic links` | `a -> a` 自身循环或两个软链互相指向 | `ls -l` 检查指向后 `unlink` 断环，改指向真实绝对路径 |
| 创建硬链接报 `Invalid cross-device link` 或 `Is a directory` | 源与目标跨分区/挂载点，或尝试给目录建立硬链接 | 跨分区或链接目录必须加 `-s` 改为符号链接 |

### 官网与权威参考资料
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["gnu-ln","ss64-mac-ln","tldr-ln","gnu-mv"]} -->

- [GNU Coreutils `ln` 官方手册](https://www.gnu.org/software/coreutils/manual/html_node/ln-invocation.html)：涵盖硬/软链接语义、`-n`/`-r`/`-T` 与备份控制选项。
- [SS64 macOS `ln` 手册](https://ss64.com/mac/ln.html)：BSD / macOS 环境下 `-h`、`-F`、`-w` 与 `link` 调用方式详解。
- [tldr-pages 开源 `ln` 速查](https://github.com/tldr-pages/tldr/blob/main/pages/common/ln.md)：常见软硬链接创建与覆盖范例。
- [GNU Coreutils `mv` 官方手册](https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html)：配合 `mv -T` 实现零停机目录软链原子替换的依据说明。
