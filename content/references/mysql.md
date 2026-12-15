---
schema_version: 1
id: "mysql"
title: "MySQL"
summary: "MySQL 8.4 LTS 安装与 Docker 启动、utf8mb4 建表索引、InnoDB 事务隔离、mysqldump 备份与慢查询排错速查。"
category: "database"
version: "MySQL 8.4 LTS"
lang: "zh-CN"
tags: ["MySQL", "SQL", "数据库", "InnoDB", "运维"]
aliases: ["mysql", "mysql8", "mysqldump", "innodb", "utf8mb4", "EXPLAIN"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "mysql-84", url: "https://dev.mysql.com/doc/refman/8.4/en/", label: "MySQL 8.4 Reference Manual" }
---

# MySQL

## 安装、启动与连接管理

### Docker / Homebrew 安装与连接命令
<!--ref:card {"id":"install-connect","kind":"steps","priority":100,"width":"wide","source_ids":["mysql-84"]} -->

```sh
# 1) Docker 一键启动本地 MySQL 8.4 LTS（持久化挂载与 utf8mb4 默认字符集）
docker run -d --name mysql84 \
  -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=ChangeMe_123 \
  -v mysql84_data:/var/lib/mysql \
  mysql:8.4 --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci

# 2) macOS 仅装客户端 CLI（不启本地服务端时极省资源）或 Ubuntu 安装
brew install mysql-client

# 3) 连接终端、指定库并执行 SQL 脚本
mysql -h 127.0.0.1 -P 3306 -u root -p app_db
mysql -h 127.0.0.1 -u root -p app_db < init.sql
```

### `mysql` 客户端与 `mysqldump` 高频命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["mysql-84"]} -->

| 命令 / 交互指令 | 用途说明 | 关键注意点 |
| --- | --- | --- |
| `SHOW DATABASES;` / `SHOW TABLES;` | 列出所有库 / 当前库所有表 | 跨库切换用 `USE app_db;` |
| `SHOW CREATE TABLE orders\G` | 查看完整建表语句与索引/引擎 | `\G` 纵向展示宽字段结果极易阅读 |
| `SHOW PROCESSLIST;` | 查看当前活跃连接与阻塞 SQL | 定位 `Locked` 或慢查询占比来源 |
| `mysqldump --single-transaction --routines -u root -p db > bak.sql` | 线上无锁热备 InnoDB 数据库 | **必须加 `--single-transaction`** 避免全表读锁 |
| `CREATE USER 'app'@'%' IDENTIFIED BY '...';` | 创建业务独立低权限账号 | 随后按库赋权 `GRANT SELECT,INSERT,UPDATE,DELETE ON app_db.* TO 'app'@'%';` |

## 建表规范、数据类型与常用 SQL

### 推荐数据类型、索引与 `ON DUPLICATE KEY UPDATE`
<!--ref:card {"id":"schema-sql","kind":"example","priority":95,"width":"wide","source_ids":["mysql-84"]} -->

```sql
CREATE TABLE users (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(128)    NOT NULL,
  profile    JSON            NULL,
  status     TINYINT         NOT NULL DEFAULT 1 COMMENT '1:active, 0:disabled',
  created_at DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_email (email),
  KEY idx_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 幂等写入（冲突时原地更新；MySQL 8.0.20+ 推荐用别名 NEW 替代已弃用的 VALUES()）
INSERT INTO users (email, status) VALUES ('a@example.com', 1) AS new
ON DUPLICATE KEY UPDATE status = new.status;
```

### 高频数据类型与字符集避坑选型表
<!--ref:card {"id":"types-cheatsheet","kind":"comparison","priority":92,"width":"wide","source_ids":["mysql-84"]} -->

| 业务需求 | 推荐类型 | 禁止或常见误区 |
| --- | --- | --- |
| 字符串与 Emoji | `VARCHAR(N)` + `utf8mb4` | **禁用 MySQL 旧 `utf8`（实际是 `utf8mb3`）**，存 Emoji 会报错 |
| 金额 / 精确小数 | `DECIMAL(12, 2)` 或整型分（`BIGINT`） | 禁用 `FLOAT` / `DOUBLE` 存钱产生浮点精度误差 |
| 主键与唯一键 | 自增 `BIGINT UNSIGNED` | 大表禁用随机 UUIDv4 作聚集索引主键，会引发严重页分裂 |
| 布尔状态 | `TINYINT(1)`（`0`/`1`） | 标准 SQL `BOOLEAN` 在 MySQL 中等价于 `TINYINT(1)` |

## 事务、执行计划与性能排查

### `EXPLAIN` 关键字段与索引失效识别
<!--ref:card {"id":"explain-tuning","kind":"parameters","priority":94,"width":"wide","source_ids":["mysql-84"]} -->

```sql
EXPLAIN ANALYZE
SELECT id, email FROM users WHERE status = 1 ORDER BY created_at DESC LIMIT 20;
```

| `EXPLAIN` 列 | 理想 / 健康值 | 警惕信号 |
| --- | --- | --- |
| `type` | `const`、`eq_ref`、`ref`、`range` | 出现 `ALL`（全表扫描）或 `index`（全索引扫描） |
| `key` | 命中预期联合索引（`idx_...`） | 为 `NULL` 表示完全未走索引 |
| `Extra` | `Using index`（覆盖索引） | 出现 `Using filesort` 或 `Using temporary`（常见于排序未走索引） |

- **经典索引失效场景**：对索引列做函数/运算（`DATE(created_at) = ...`）、隐式类型转换（字符串列传数字 `WHERE phone = 138...`）、前导通配符 `LIKE '%foo'`、违反联合索引最左前缀原则。

### InnoDB 事务隔离级别与锁诊断
<!--ref:card {"id":"innodb-locks","kind":"note","priority":90,"width":"wide","source_ids":["mysql-84"]} -->

- MySQL InnoDB 默认隔离级别为 **`REPEATABLE READ`**（通过 MVCC + Next-Key Lock 避免幻读），与 PostgreSQL 默认 `READ COMMITTED` 不同。
- **DDL 隐式提交注意**：`ALTER TABLE`、`CREATE INDEX`、`TRUNCATE` 会隐式提交当前事务且无法 `ROLLBACK`（大表改表应使用 `ALGORITHM=INPLACE, LOCK=NONE` 或 `gh-ost` 工具）。
- 查看最近一次死锁现场：`SHOW ENGINE INNODB STATUS\G`（检索 `LATEST DETECTED DEADLOCK` 段）。

## 排错与官方参考资料

### 高频连接、乱码与锁等待报错排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["mysql-84"]} -->

| 现象 / 报错 | 常见原因 | 修复方法 |
| --- | --- | --- |
| `Public Key Retrieval is not allowed`（JDBC 连 MySQL 8+） | 启用 `caching_sha2_password` 且非 TLS 连接 | 连接串加 `allowPublicKeyRetrieval=true&useSSL=false`（开发）或配 TLS 证书 |
| `Incorrect string value: '\xF0\x9F...'` | 库/表/连接字符集仍是 `latin1` 或 `utf8mb3` | 全链路统一为 `utf8mb4`（服务端、表定义及 JDBC 连接参数） |
| `Lock wait timeout exceeded; try restarting transaction` | 有长事务未提交持有行锁/表锁 | 用 `SELECT * FROM performance_schema.data_lock_waits;` 与 `SHOW PROCESSLIST` 排查并 `KILL` 僵尸会话 |
| `Too many connections` | 客户端连接池上限总和超出 `max_connections`（默认 `151`） | 排查连接泄漏与未关闭事务，合理调大 `max_connections` 并控制服务连接池上限 |

### 官方文档与扩展对比
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["mysql-84"]} -->

- [MySQL 8.4 LTS Reference Manual](https://dev.mysql.com/doc/refman/8.4/en/)：官方 SQL 语法、InnoDB 事务锁模型、系统变量与 `mysqldump` 权威手册。
- **关联速查**：PostgreSQL 对比与迁移见 `/r/postgresql/`；本地嵌入式 SQL 见 `/r/sqlite/`。
