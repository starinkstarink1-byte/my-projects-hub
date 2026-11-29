# Project Hub — Architecture

## Design approach

Build around event-driven collaboration. The editor, orchestrator, provider adapters, and UI publish and consume typed events. The UI is a projection of real system state, not an animation pretending to be a live session.

## Logical components

1. **Web client:** desktop-first project shell, Live Workspace, editor decorations for agent cursors/selections, agent rail, activity timeline, task queue, approvals, memory browser, realtime subscriptions.
2. **Application API:** authentication, project membership, project/file/task/memory/approval/provider/skill APIs, and permission checks.
3. **Orchestrator:** durable task queue, scheduler, worker leases, dependency resolution, handoffs, bounded retries, cancellation, approval gates, and budget/quota checks.
4. **Agent runtime:** provider-neutral interface to plan, act, report, and hand off; adapters for configured cloud APIs and optional local models; persisted run state.
5. **Realtime gateway:** WebSocket or equivalent transport for presence, cursor/selection updates, document operations, and task events.
6. **Persistence:** relational database for users, projects, agents, tasks, approvals, settings, memory metadata, and event log; object storage for files and generated assets.
7. **MCP server:** scoped resources/tools for compatible external clients, per-client identity, least-privilege permissions, audit log, and revocable credentials.

## Suggested MVP stack (confirm after inspecting existing repository conventions)

- TypeScript.
- React + Vite for the desktop web client.
- Node.js API with a typed service layer.
- PostgreSQL for durable state; SQLite may support local development initially.
- WebSocket transport for live events.
- Monaco or CodeMirror editor, selected after a short prototype.
- Vitest and Playwright for automated tests.

Do not add every infrastructure dependency at once. Start with a local/demo mode and provider interface; connect real providers after the event model and permissions are sound.

## Cursor identity and event flow

Each agent has a stable identity, display name, and color. Cursor events contain project, document, agent, anchor, head, and timestamp. They are ephemeral and expire when the agent is offline. Actual document operations are durable and separately attributable to the agent.

## Security boundaries

- Never expose provider API keys to the browser.
- Store secrets server-side using encrypted secret storage.
- Treat agent output, retrieved documents, and skills as untrusted input.
- Require allowlists for tools and paths.
- Require approval for publishing, ad spend, destructive operations, and external communication.
- Audit actor, action, target, timestamp, and approval for sensitive operations.