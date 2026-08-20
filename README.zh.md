# dsh-approval-center

**中文** | [English](./README.md)

DeepSeek Harness (DSH) 的常驻审批中心：在聊天输入框上方挂一条紧凑的待办坞，列出**待审批的工具调用**和**智能体提问**，一键「允许一次 / 拒绝」，切后台、丢事件、刷新页面都不会丢。

## 解决什么问题

DSH 的审批提示卡片由实时事件流驱动：浏览器把标签页切到后台会节流甚至休眠连接，`approval/requested` 事件一旦错过，卡片就消失了——agent 卡住等你，你却什么都看不见。

本插件**不依赖事件**：每次渲染都从会话的 `pending` 状态重建列表（DSH 重连/replay 后 pending 依然在），所以审批始终可达。

## 功能

- ⚠️ **待审批列表** —— 工具名 + 原因 + `✓ 允许一次` / `✕ 拒绝` 按钮
- ❓ **待回答提示** —— 智能体提问也在坞里提示
- 🎨 **主题适配** —— 全部使用 DSH 主题变量（`--dsw-*`），深浅色都协调
- 📐 **原生观感** —— 与内置 TODO 队列同一个 dock 体系（`conversation.input.dock`），宽度、间距自动跟随输入框
- 🪶 **零宿主代码** —— 纯浏览器插件，host 端 no-op

## 安装

```sh
dsh plugin --profile web add dsh-approval-center
```

重启 `dsh web`（或硬刷新页面）。没有待办时面板完全隐形，不占空间。

## 工作原理

1. 注册进 `conversation.input.dock` slot（与内置 TodoDock 同款模式）
2. `useSession((s) => s.pending)` 读取 `PendingWait[]`
3. 按钮通过 `wait.respond({ ok: true, value: { sessionId, approvalId, outcome } })` 答复，`outcome` 为 `allowed-once` 或 `rejected`

## 兼容性

- dsh `0.1.0-rc.7` 及以上（依赖 `conversation.input.dock` slot 与 session `pending` 状态）

## 许可证

[MIT](./LICENSE) © LflyIce
