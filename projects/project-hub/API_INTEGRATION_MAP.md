# API Integration Map

This map identifies official documentation for future integrations. Opening a documentation page does not connect an account or grant permissions. Credentials must be configured by the user in a secure server-side flow.

## GitHub
Use GitHub App installation auth where practical, with least-privilege repository permissions. Never expose tokens in browser code or commit them.
- REST API: https://docs.github.com/en/rest
- Repository contents: https://docs.github.com/en/rest/repos/contents
- GitHub Apps: https://docs.github.com/en/apps/creating-github-apps
- App permissions: https://docs.github.com/en/apps/creating-github-apps/setting-up-a-github-app/choosing-permissions-for-a-github-app

## Realtime
Start with a provider-neutral event interface. Evaluate WebSocket or Server-Sent Events before selecting a managed service. Cursor/presence are ephemeral; document operations, task transitions, approvals, and audit events are durable.
- WebSocket: https://developer.mozilla.org/en-US/docs/Web/API/WebSocket
- Server-Sent Events: https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events

## Database
Use relational storage for projects, users, agent identities, tasks, approvals, provider connections, memory metadata, and durable event history. SQLite may support local development; production choice depends on deployment.
- PostgreSQL: https://www.postgresql.org/docs/

## Editor
Prototype an editor with decorations and selection support. Compare Monaco and CodeMirror before choosing. Cursor overlays must come from real editor selections.
- Monaco: https://microsoft.github.io/monaco-editor/
- CodeMirror 6: https://codemirror.net/docs/

## Provider APIs — optional and user-approved
Define a provider adapter first. Every provider requires a server-side secret, explicit user connection, quota/rate-limit handling, usage tracking, and a visible kill switch.
- OpenAI API: https://platform.openai.com/docs/
- Anthropic API: https://docs.anthropic.com/
- Google AI: https://ai.google.dev/

No provider API is connected by this document. Do not make paid API calls or create subscriptions without explicit approval.

## MCP
MCP exposes scoped tools/resources to compatible clients. It does not automatically connect every AI product or grant universal access; each client needs compatible support and explicit configuration.
- Documentation: https://modelcontextprotocol.io/docs
- Specification: https://modelcontextprotocol.io/specification/

## Security checklist
- Secrets server-side only; encrypt persisted secrets.
- Least-privilege scopes and per-project authorization.
- Explicit consent before connecting providers.
- Approval before spend, publish, delete, or send actions.
- Audit sensitive operations.
- Rate limits, bounded retries, quota/budget caps, and cancellation.
- Never store API keys in localStorage, frontend source, or Git history.