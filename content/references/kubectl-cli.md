---
schema_version: 1
id: "kubectl-cli"
title: "kubectl CLI"
summary: "Kubernetes 官方命令行工具：kubeconfig 上下文切换、资源检查、Pod 日志与端口转发、配置发布与回滚速查。"
category: "cli"
version: "Kubernetes kubectl 1.28+"
lang: "zh-CN"
tags: ["Kubernetes", "K8s", "CLI", "容器", "运维"]
aliases: ["kubectl", "k8s", "kubeconfig", "kubectl logs", "kubectl exec", "kubectl port-forward"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: null
sources:
  - { id: "ref", url: "https://kubernetes.io/docs/reference/kubectl/", label: "kubectl 官方参考" }
  - { id: "cheatsheet", url: "https://kubernetes.io/docs/reference/kubectl/quick-reference/", label: "kubectl 官方速查表" }
---

# kubectl CLI

## 上下文管理与故障排查路径

### macOS（Homebrew）安装与版本验证
<!--ref:card {"id":"install","kind":"steps","priority":98,"width":"normal","source_ids":["ref"]} -->

```bash
# macOS 通过 Homebrew 安装官方 kubectl CLI
brew install kubernetes-cli

# 验证客户端版本（--client 不依赖已连接集群）
kubectl version --client
```

### 从集群切换到定位 Pod 异常
<!--ref:card {"id":"debug-flow","kind":"note","priority":95,"width":"normal","source_ids":["ref"]} -->

```mermaid
flowchart LR
  Ctx["current-context"] --> Pod["get pods"]
  Pod --> Desc["describe pod"]
  Desc --> Logs["logs --previous"]
```

- 生产环境操作前务必先确认当前 context 与 namespace，避免把配置应用到错误集群。

### 切换集群上下文与默认命名空间
<!--ref:card {"id":"context","kind":"command","priority":90,"width":"normal","source_ids":["cheatsheet"]} -->

```bash
# 查看所有上下文与当前激活项
kubectl config get-contexts
kubectl config current-context

# 切换上下文与当前默认 namespace
kubectl config use-context prod-cluster
kubectl config set-context --current --namespace=payments
```

## 日常查询、调试与发布

### 日志查看、进容器与本地端口转发
<!--ref:card {"id":"debug-cmds","kind":"command","priority":95,"width":"wide","source_ids":["cheatsheet"]} -->

```bash
# 查看 Pod 状态与所在节点/IP
kubectl get pods -A -o wide

# 查看重启前一次崩溃容器日志并实时跟踪
kubectl logs -n app deploy/api --previous --tail=100
kubectl logs -n app pod/api-xyz -c web -f

# 把集群内 Service 转发到本机 8080 端口做调试
kubectl port-forward -n app svc/api 8080:80

# 进入 Pod 交互终端
kubectl exec -it -n app pod/api-xyz -- sh
```

### 高频核心子命令速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["ref","cheatsheet"]} -->

| 命令 | 用途 | 常用参数 / 示例 |
| --- | --- | --- |
| `kubectl config use-context` | 切换 kubeconfig 集群上下文 | `kubectl config use-context <ctx>` |
| `kubectl get` | 列出资源状态 | `-n <ns>`、`-A`、`--watch`、`-o yaml` |
| `kubectl describe` | 查看资源事件（Events）与调度失败原因 | `kubectl describe pod <name>` |
| `kubectl logs` | 输出或跟踪容器标准输出日志 | `-f` 实时、`-c <container>`、`--previous` |
| `kubectl exec` | 在运行中的容器执行诊断命令 | `kubectl exec -it <pod> -- sh` |
| `kubectl port-forward` | 映射 Pod/Service 端口到本机 | `kubectl port-forward svc/web 8080:80` |
| `kubectl apply` | 以声明式 YAML 创建或更新资源 | `kubectl apply -f manifest.yaml` |
| `kubectl rollout status / undo` | 观察滚动发布进度或一键回滚 | `kubectl rollout undo deploy/api` |

## 排查

### Pod 处于 Pending 或 CrashLoopBackOff
<!--ref:card {"id":"pod-states","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["ref"]} -->

- `Pending`：先看 `kubectl describe pod <name>` 最底部 `Events`，常见为节点 CPU/内存不足、PVC 未绑定或节点亲和性不匹配。
- `CrashLoopBackOff`：重点执行 `kubectl logs <pod> --previous` 查看上一次容器退出前的真实堆栈或环境变量缺失报错。
