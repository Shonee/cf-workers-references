---
schema_version: 1
id: "postgresql"
title: "PostgreSQL"
summary: "PostgreSQL 17 安装与 psql 元命令、jsonb/GIN/数组与 RETURNING、pg_dump 热备及 EXPLAIN ANALYZE 调优速查。"
category: "database"
version: "PostgreSQL 17"
lang: "zh-CN"
tags: ["PostgreSQL", "SQL", "数据库", "jsonb", "运维"]
aliases: ["postgresql", "postgres", "pgsql", "psql", "pg_dump", "pg_restore", "jsonb"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "pg17-docs", url: "https://www.postgresql.org/docs/17/index.html", label: "PostgreSQL 17 官方文档" }
---

# PostgreSQL

## 安装、连接与 `psql` 元命令

### Docker / Homebrew 安装与 `psql` 连接
<!--ref:card {"id":"install-connect","kind":"steps","priority":100,"width":"wide","source_ids":["pg17-docs"]} -->

```sh
# 1) Docker 启动 PostgreSQL 17（支持 pgvector 生态时可换 pgvector/pgvector:pg17 镜像）
docker run -d --name pg17 \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=ChangeMe_123 \
  -v pg17_data:/var/lib/postgresql/data \
  postgres:17

# 2) macOS Homebrew 安装客户端工具或完整服务端
brew install libpq && brew link --force libpq

# 3) 连接数据库或用 URI 一键连入并执行脚本
psql -h 127.0.0.1 -p 5432 -U postgres -d app_db
psql "postgresql://postgres:ChangeMe_123@127.0.0.1:5432/app_db" -f schema.sql
```

### `psql` 元命令与 `pg_dump` / `pg_restore` 速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["pg17-docs"]} -->

| 命令 | 用途说明 | 常用变体与说明 |
| --- | --- | --- |
| `\l` / `\c <db>` / `\q` | 列数据库 / 切库 / 退出 `psql` | 加 `+`（如 `\l+`）可看磁盘占用大小 |
| `\dt` / `\d <table>` / `\di` | 列当前 schema 表 / 看表结构与索引 | `\d+ <table>` 展示列注释与存储细节 |
| `\x` / `\timing` | 切换纵向宽表显示 / 开启耗时统计 | 查询宽表 JSON 列前先敲一次 `\x` |
| `pg_dump -h localhost -U postgres -Fc app_db -f app.dump` | 生成压缩自定义归档备份（支持并行恢复） | `-j 4` 目录格式并行导出；纯文本加 `-Fp` |
| `pg_restore -U postgres -d app_db -j 4 app.dump` | 恢复 `.dump` 二进制归档备份 | 空库重建前可加 `--clean --if-exists` |
| `pg_dumpall -U postgres --globals-only -f globals.sql` | 单独备份全局用户 Role 与表空间 | **`pg_dump` 只导单库，不包含全局账号** |

## 特色数据类型与高效 SQL 语法

### `jsonb` + GIN 索引、原生数组与 `uuid`
<!--ref:card {"id":"rich-types","kind":"example","priority":95,"width":"wide","source_ids":["pg17-docs"]} -->

```sql
CREATE TABLE events (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  tags       TEXT[]      NOT NULL DEFAULT '{}',
  payload    JSONB       NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- GIN 索引加速 JSONB 包含查询（@>）与数组检索（&& / @>）
CREATE INDEX idx_events_payload_gin ON events USING GIN (payload);
-- 部分索引（仅索引活跃/待处理热点数据，体积极小）
CREATE INDEX idx_events_recent ON events (created_at) WHERE payload->>'status' = 'pending';

SELECT id, payload->>'user' AS user_name
FROM events
WHERE payload @> '{"env": "prod"}' AND tags @> ARRAY['payment'];
```

### Upsert (`ON CONFLICT`)、`RETURNING` 与事务 DDL
<!--ref:card {"id":"sql-power","kind":"example","priority":94,"width":"wide","source_ids":["pg17-docs"]} -->

```sql
-- 1) 冲突更新并直接返回生成的主键和更新时间（无需再 SELECT 一次）
INSERT INTO accounts (email, plan)
VALUES ('dev@example.com', 'pro')
ON CONFLICT (email) DO UPDATE
SET plan = EXCLUDED.plan, updated_at = now()
RETURNING id, updated_at;

-- 2) 事务内安全执行 DDL（PostgreSQL 支持 DDL 回滚！）
BEGIN;
ALTER TABLE accounts ADD COLUMN quota INT NOT NULL DEFAULT 100;
-- 发现异常可随时 ROLLBACK; 恢复原表结构
COMMIT;
```

## 索引分析、连接池与 MySQL 差异

### `EXPLAIN (ANALYZE, BUFFERS)` 与表膨胀维护
<!--ref:card {"id":"tuning-mvcc","kind":"command","priority":92,"width":"wide","source_ids":["pg17-docs"]} -->

```sql
-- 实测 SQL 真实执行耗时、行数估算偏差与缓存页命中率
EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM events WHERE payload @> '{"env":"prod"}' LIMIT 20;

-- 查看正在运行的长查询并安全取消 / 强制断开
SELECT pid, now() - query_start AS duration, state, query
FROM pg_stat_activity WHERE state <> 'idle' ORDER BY duration DESC;
```

- **MVCC 与 `VACUUM`**：PG 更新/删除行会生成新版本旧元组（Dead Tuple），依赖后台 `autovacuum` 回收空间与防事务 ID 回卷；高频更新大表迁移后可跑一次 `VACUUM ANALYZE <table>;` 更新统计信息。

### PostgreSQL vs MySQL 关键习惯差异速查
<!--ref:card {"id":"pg-vs-mysql","kind":"comparison","priority":90,"width":"wide","source_ids":["pg17-docs"]} -->

| 差异点 | PostgreSQL 17 | MySQL 8.4 |
| --- | --- | --- |
| 标识符引号与大小写 | 双引号 `"`；未加引号默认转**小写** | 反引号 `` ` ``；表名视操作系统文件系统而定 |
| 默认事务隔离级别 | `READ COMMITTED` | `REPEATABLE READ` |
| 字符串比较与 `\|\|` | 默认区分大小写；`\|\|` 为标准字符串拼接 | 视排序规则常不区分大小写；`\|\|` 默认是逻辑或 |
| `INSERT ... RETURNING` | 原生支持返回插入/修改行 | 不支持 `RETURNING`（仅返回自增 ID） |
| 进程模型与连接池 | 每连接独立 OS 进程（高并发**必配 PgBouncer**） | 每连接轻量线程 |

## 排错与官方参考资料

### 高频报错、认证与权限排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["pg17-docs"]} -->

| 现象 / 报错 | 常见原因 | 修复方案 |
| --- | --- | --- |
| `FATAL: no pg_hba.conf entry for host ...` | 服务端 `pg_hba.conf` 未放行来源网段或 `postgresql.conf` 未设 `listen_addresses = '*'` | 编辑放行网段（选 `scram-sha-256`）并 `SELECT pg_reload_conf();` |
| `permission denied for schema public`（PG 15+） | PG 15 起默认收回非 Owner 对 `public` schema 的 `CREATE` 权限 | 显式 `GRANT ALL ON SCHEMA public TO app_user;` 或为应用建专用 schema |
| `sorry, too many clients already` | 进程数超出 `max_connections`（默认 `100`） | 部署 **PgBouncer（Transaction 模式）** 收敛微服务连接数 |
| 查询突然变慢且全表 `Seq Scan` | 刚导入大量数据但 `ANALYZE` 统计信息滞后 | 执行 `ANALYZE <table>;` 或检查条件隐式类型转换 |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["pg17-docs"]} -->

- [PostgreSQL 17 官方完整文档](https://www.postgresql.org/docs/17/index.html)：涵盖 SQL 语法、JSONB/GIN 索引、`psql`、`pg_dump` 与 MVCC 调优权威手册。
- **关联速查**：MySQL 8.4 对照见 `/r/mysql/`；嵌入式单机 SQL 见 `/r/sqlite/`。
