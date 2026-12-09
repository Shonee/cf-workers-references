---
schema_version: 1
id: "curl"
title: "Curl"
summary: "安装与验证、HTTP 请求与下载、超时与退出码。"
category: "commands"
version: "curl 7.32+"
lang: "zh-CN"
tags: ["HTTP","请求"]
aliases: ["curl","HTTP","请求","网络"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://curl.se/docs/manpage.html","label":"技术手册"},{"id":"install","url":"https://curl.se/download.html","label":"curl 平台下载"},{"id":"windows","url":"https://learn.microsoft.com/en-us/windows/curl/","label":"Windows 中的 curl"}]
---

# Curl

## 安装与入门

### 安装 curl 并检查版本
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["install","windows"]} -->

查看版本及 `Protocols:` 中的 `https`。

```sh
curl --version
```

- macOS 系统通常自带 `/usr/bin/curl`；如需通过 Homebrew 安装更新版本：`brew install curl`（属 `keg-only` 包，需将 `export PATH="$(brew --prefix curl)/bin:$PATH"` 写入 `~/.zshrc` 后用 `which curl && curl --version` 验证）。
- Debian / Ubuntu 缺少命令时，运行 `sudo apt update`，再运行 `sudo apt install curl`。
- Windows PowerShell：`curl.exe --version` 可避开同名别名。缺少程序时选用 [Windows 下载包](https://curl.se/download.html)。

### 发出第一个 GET 请求
<!--ref:card {"id":"first-get","kind":"example","priority":94,"width":"normal","source_ids":["manual"]} -->

```sh
curl -i https://example.com/
```

`-i` 显示状态行、响应头及正文；去掉它只显示正文。PowerShell 请用 `curl.exe`。

### 用状态码验证请求
<!--ref:card {"id":"status","kind":"command","priority":93,"width":"normal","source_ids":["manual"]} -->

在 POSIX shell 中仅输出 HTTP 状态码。示例站点通常返回 `200`。

```sh
curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
```

### 一次请求会返回什么
<!--ref:card {"id":"overview","kind":"note","priority":92,"width":"normal","source_ids":["manual"]} -->

```diagram
curl                     Server
  |------ GET / ---------->|
  |<-- 200 + HTML ---------|
```

`curl URL` 输出正文，`curl -I URL` 只取响应头。

## 常用命令

### 只获取响应头
<!--ref:card {"id":"headers","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

发送 HEAD 请求，可用于查看缓存和重定向信息。

```sh
curl --head https://example.com
```

### 提交含空格的表单字段
<!--ref:card {"id":"form","kind":"example","priority":93,"width":"normal","source_ids":["manual"]} -->

公开回显服务，仅发送示例值。`--data-urlencode` 使用 POST 并编码空格；预期 `form.q` 为 `a b`。

```sh
curl -sS --data-urlencode 'q=a b' https://httpbin.org/post
```

### 从文件发送 JSON 请求体
<!--ref:card {"id":"post-json","kind":"example","priority":92,"width":"normal","source_ids":["manual"]} -->

将 `{"name":"demo","count":2}` 保存为 UTF-8 的 `request.json`。发送后检查 `json.count` 是否为 2。

```sh
curl -sS -H "Content-Type: application/json" --data-binary "@request.json" https://httpbin.org/post
```

### 跟随跳转并保存正文
<!--ref:card {"id":"redirect-download","kind":"command","priority":91,"width":"normal","source_ids":["manual"]} -->

`-L` 跟随跳转，`-o` 写入文件（会覆盖同名文件），`-w` 在终端打印最终 URL 和状态码。

```sh
curl -fLsS -o example.html -w '%{url_effective} %{http_code}\n' https://example.com/
```

## 排错

### 按退出码定位失败
<!--ref:card {"id":"diagnose","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual"]} -->

在 POSIX shell 中，请求结束后立即读取退出码。

```sh
curl -fsS --max-time 10 -o /dev/null https://example.com/
echo "$?"
```

| 退出码 | 下一步 |
| --- | --- |
| 0 | 传输完成。用 `-w '%{http_code}'` 查看 HTTP 状态码。 |
| 6 | 核对 URL 的主机名及 DNS 解析。 |
| 22 | HTTP 错误。去掉 `-f`，加 `-i` 查看响应。 |
| 28 | 请求超时。检查连接时限和总时限。 |

### 限制请求耗时
<!--ref:card {"id":"timeout","kind":"parameters","priority":94,"width":"normal","source_ids":["manual"]} -->

连接阶段最多 3 秒，整个操作最多 10 秒。

```sh
curl --connect-timeout 3 --max-time 10 https://example.com
```

### 让 HTTP 错误可检测
<!--ref:card {"id":"fail","kind":"troubleshooting","priority":93,"width":"normal","source_ids":["manual"]} -->

常见的 4xx 和 5xx 响应会使 --fail 返回非零退出码。

```sh
curl --fail --silent --show-error https://example.com
```

### 高频参数速查表
<!--ref:card {"id":"options","kind":"parameters","priority":90,"width":"wide","source_ids":["manual"]} -->

| 参数 | 作用 | 示例 |
| --- | --- | --- |
| `-X METHOD` | 指定 HTTP 方法 | `curl -X DELETE https://api.example.com/item/1` |
| `-H 'K: V'` | 添加请求头 | `curl -H 'Authorization: Bearer TOKEN' <url>` |
| `-d` / `-F` | 发送表单/JSON 或文件上传 | `curl -d '{"ok":true}' -H 'Content-Type: application/json' <url>` |
| `-I` / `-i` | 仅取响应头 / 连同响应头输出 | `curl -I https://example.com` |
| `-L` | 自动跟随 3xx 重定向 | `curl -L https://example.com` |
| `-o` / `-O` | 保存到指定文件或按远端文件名保存 | `curl -L -o out.tgz <url>` |
| `-fsS` | 失败返回非零码、静默进度、保留报错 | `curl -fsS https://example.com` |
| `--max-time` | 限制总超时秒数（常配 `--connect-timeout`） | `curl --connect-timeout 3 --max-time 10 <url>` |
| `-v` | 打印 TLS 握手、请求头与响应细节 | `curl -v https://example.com` |
