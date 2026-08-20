# dsh-approval-center

[中文](./README.zh.md) | **English**

A persistent approval center for DeepSeek Harness (DSH): a compact dock above the chat input listing **pending tool approvals** and **agent questions**, with one-click *Allow once / Reject*. Survives background tabs, missed events, and page reloads.

## The problem it solves

DSH approval cards are driven by live events. When a browser throttles or suspends a background tab, a missed `approval/requested` event means the card simply vanishes — the agent stalls waiting for you while you see nothing.

This plugin **does not depend on events**: it rebuilds the list from the session's `pending` state on every render (pending survives DSH reconnect/replay), so approvals stay reachable.

## Features

- ⚠️ **Pending approvals** — tool name + reason, `✓ Allow once` / `✕ Reject` buttons
- ❓ **Agent questions** — flagged in the same dock
- 🎨 **Theme-aware** — built entirely on DSH theme variables (`--dsw-*`)
- 📐 **Native look** — same dock family as the built-in TODO queue (`conversation.input.dock`); width and spacing follow the composer
- 🪶 **Zero host code** — browser-only plugin, host side is a no-op

## Install

```sh
dsh plugin --profile web add dsh-approval-center
```

Restart `dsh web` (or hard-refresh the page). With nothing pending, the dock is completely invisible.

## How it works

1. Registers into the `conversation.input.dock` slot (same pattern as the built-in TodoDock)
2. Reads `PendingWait[]` via `useSession((s) => s.pending)`
3. Buttons answer via `wait.respond({ ok: true, value: { sessionId, approvalId, outcome } })` with `outcome` of `allowed-once` or `rejected`

## Compatibility

- dsh `0.1.0-rc.7` and above (requires the `conversation.input.dock` slot and session `pending` state)

## License

[MIT](./LICENSE) © LflyIce
