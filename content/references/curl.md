---
schema_version: 1
id: "curl"
title: "curl"
summary: "从安装和第一次 GET 请求开始，学习提交表单、保存下载，以及用状态码和退出码定位失败。"
category: "workflow"
version: "curl 7.32+"
lang: "zh-CN"
tags: ["HTTP","请求"]
aliases: ["HTTP","请求","网络"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://curl.se/docs/manpage.html","label":"技术手册"},{"id":"install","url":"https://curl.se/download.html","label":"curl 平台下载"},{"id":"windows","url":"https://learn.microsoft.com/en-us/windows/curl/","label":"Windows 中的 curl"}]
---

# curl

## 入门与安装

### 一次请求会返回什么
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

```diagram
curl                     Server
  |------ GET / ---------->|
  |<-- 200 + HTML ---------|
```

`curl URL` 输出正文，`curl -I URL` 只取响应头。

### 安装 curl 并验证 HTTPS 支持
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install","windows"]} -->

查看版本及 `Protocols:` 中的 `https`。

```sh
curl --version
```

- macOS 通常已有 `/usr/bin/curl`，可直接运行。
- Debian / Ubuntu 缺少命令时，运行 `sudo apt update`，再运行 `sudo apt install curl`。
- Windows PowerShell：`curl.exe --version` 可避开同名别名。缺少程序时选用 [Windows 下载包](https://curl.se/download.html)。

### 发出第一个 GET 请求
<!--ref:card {"id":"first-get","kind":"example","priority":85,"width":"normal","source_ids":["manual"]} -->

```sh
curl -i https://example.com/
```

`-i` 显示状态行、响应头及正文；去掉它只显示正文。PowerShell 请用 `curl.exe`。

## 请求与响应

### 只获取响应头
<!--ref:card {"id":"headers","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

发送 HEAD 请求，可用于查看缓存和重定向信息。

```sh
curl --head https://example.com
```

### 只输出状态码
<!--ref:card {"id":"status","kind":"command","priority":80,"width":"normal","source_ids":["manual"]} -->

丢弃正文并输出最终响应的 HTTP 状态码。示例适用于 POSIX shell。

```sh
curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
```

## 超时与排错

### 限制请求耗时
<!--ref:card {"id":"timeout","kind":"parameters","priority":95,"width":"normal","source_ids":["manual"]} -->

连接阶段最多 3 秒，整个操作最多 10 秒。

```sh
curl --connect-timeout 3 --max-time 10 https://example.com
```

### 让 HTTP 错误可检测
<!--ref:card {"id":"fail","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["manual"]} -->

常见的 4xx 和 5xx 响应会使 --fail 返回非零退出码。

```sh
curl --fail --silent --show-error https://example.com
```

## 进阶传输与故障定位

### 提交含空格的表单字段
<!--ref:card {"id":"form","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

公开回显服务，仅发送示例值。`--data-urlencode` 使用 POST 并编码空格；预期 `form.q` 为 `a b`。

```sh
curl -sS --data-urlencode 'q=a b' https://httpbin.org/post
```

### 从文件发送 JSON 请求体
<!--ref:card {"id":"post-json","kind":"example","priority":93,"width":"normal","source_ids":["manual"]} -->

将 `{"name":"demo","count":2}` 保存为 UTF-8 的 `request.json`。发送后检查 `json.count` 是否为 2。

```sh
curl -sS -H "Content-Type: application/json" --data-binary "@request.json" https://httpbin.org/post
```

### 跟随跳转并保存正文
<!--ref:card {"id":"redirect-download","kind":"command","priority":90,"width":"normal","source_ids":["manual"]} -->

`-L` 跟随跳转，`-o` 写入文件（会覆盖同名文件），`-w` 在终端打印最终 URL 和状态码。

```sh
curl -fLsS -o example.html -w '%{url_effective} %{http_code}\n' https://example.com/
```

### 区分 HTTP 错误、域名错误和超时
<!--ref:card {"id":"diagnose","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["manual"]} -->

在 POSIX shell 紧接着读取退出码。保留 `-S` 才能在静默模式看到错误信息。

```sh
curl -fsS --max-time 10 -o /dev/null https://example.com/
echo "$?"
```

| 退出码 | 下一步 |
| --- | --- |
| 0 | 传输完成；需要精确区分 200 和 3xx 时用 `-w '%{http_code}'`。 |
| 6 | 核对 URL 的主机名及 DNS 解析。 |
| 22 | 使用了 `-f` 且收到 HTTP 错误；去掉 `-f`，加 `-i` 查看实际状态和响应正文。 |
| 28 | 对照连接时限和总时限，判断服务是否在规定时间内响应。 |
