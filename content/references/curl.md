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

curl 是在终端按 URL 传输数据的工具。最简单的 HTTP 调用是 `curl URL`：默认发 GET 请求，把响应正文写到标准输出。想检查网页内容用 GET；只想检查响应头时再用 HEAD。它不会执行页面里的 JavaScript。

### 安装 curl 并验证 HTTPS 支持
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install","windows"]} -->

先在终端运行版本命令。第一行是版本，`Protocols:` 应包含 `https`。

```sh
curl --version
```

- macOS 通常已有 `/usr/bin/curl`，可直接运行。
- Debian / Ubuntu 缺少命令时，运行 `sudo apt update`，再运行 `sudo apt install curl`。
- Windows 在 PowerShell 运行 `curl.exe --version`。使用完整程序名可以避开 Windows PowerShell 5.1 的同名别名；缺少程序时从 [curl 下载页](https://curl.se/download.html) 选择 Windows 版本。

### 发出第一个 GET 请求
<!--ref:card {"id":"first-get","kind":"example","priority":85,"width":"normal","source_ids":["manual"]} -->

```sh
curl -i https://example.com/
```

有网络时应看到以 `HTTP/` 开头的状态行、响应头、空行和 HTML 正文。去掉 `-i` 可只看正文。Windows PowerShell 中把命令名写成 `curl.exe`。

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

下面的示例发给公开的回显服务，只用示例数据。引号让 shell 保留空格，`--data-urlencode` 编码字段，并使 curl 使用 POST。响应 JSON 的 `form` 中应有值为 `a b` 的 `q`。

```sh
curl -sS --data-urlencode 'q=a b' https://httpbin.org/post
```

### 从文件发送 JSON 请求体
<!--ref:card {"id":"post-json","kind":"example","priority":93,"width":"normal","source_ids":["manual"]} -->

在练习目录新建 UTF-8 文件 `request.json`，写入 `{"name":"demo","count":2}`。下面的命令让 curl 按文件字节发送正文，并声明 JSON 类型。回显服务的响应中，`json.count` 应为 2。

```sh
curl -sS -H "Content-Type: application/json" --data-binary "@request.json" https://httpbin.org/post
```

### 跟随跳转并保存正文
<!--ref:card {"id":"redirect-download","kind":"command","priority":90,"width":"normal","source_ids":["manual"]} -->

在练习目录运行。大写 `-L` 跟随重定向，小写 `-o` 指定本地文件名（已有同名文件会被覆盖）。`-w` 打印的是传输信息，正文留在文件里。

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
