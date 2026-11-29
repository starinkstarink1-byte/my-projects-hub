# JARVIS

> Personal AI assistant designed to help plan, remember, and execute approved tasks reliably.

**Status:** M1 implementation in progress — React desktop app, Fastify API, Cloudflare Worker deployment  
**Owner:** Repository owner  
**Technical lead:** ChatGPT  
**Architecture reviewer:** Claude  
**Source of truth:** This directory  
**Scope:** Desktop-first web application; voice and telephone are planned capabilities, not currently provisioned services.

## Product principles

1. **Useful before impressive.** Solve everyday workflows clearly; avoid decorative AI features.
2. **Honest execution.** Every action has a visible status: proposed, awaiting approval, running, succeeded, failed, or cancelled. Never claim an action happened without confirmation from the integration.
3. **Human control.** External, irreversible, costly, or privacy-sensitive actions require explicit approval.
4. **Private by default.** Minimize collected data, encrypt secrets, scope access, and provide export/deletion controls.
5. **Provider-neutral intelligence.** Claude and OpenAI are model providers behind a common interface; availability, cost, and capability are measured rather than assumed.
6. **Resilient background work.** Reminders and scheduled jobs run in cloud infrastructure, not in an open browser tab or on the owner's PC.
7. **Incremental delivery.** Each milestone must pass its acceptance checks before the next one begins.

## Initial product scope

- Desktop dashboard: assistant chat, tasks, projects, reminders, activity, approvals, settings.
- Authenticated API and persistent data store.
- Agent orchestrator with typed tools, budgets, timeouts, and approval gates.
- Provider router for Claude and OpenAI.
- Durable scheduled-job worker.
- Audit trail and operational health checks.

## Explicitly deferred

- Telephone number provisioning and PSTN calls.
- Always-listening microphone.
- Autonomous sending of email/messages, purchases, deletion, or account changes.
- Broad access to the owner's computer or arbitrary shell execution.
- Multi-user collaboration and native mobile apps.
- Guaranteed 24/7 uptime. A cloud deployment can run continuously, but real availability depends on hosting, provider uptime, monitoring, and budget.

## Initial architecture review

Claude's independent review agrees with the modular-monolith approach and recommends a separately testable `packages/policy/` package. The initial deployment is intentionally single-owner; multi-tenant authorization is out of scope until requested. See the architecture and ADR for the detailed decisions.

## Repository map

- [apps/web/README.md](./apps/web/README.md) — active React desktop application.
- [apps/api/src/server.ts](./apps/api/src/server.ts) — Fastify API for local development and tests.
- [apps/api/src/cloudflare-worker.ts](./apps/api/src/cloudflare-worker.ts) — Cloudflare edge runtime for the hosted app.
- [wrangler.jsonc](./wrangler.jsonc) — Cloudflare Worker and static asset configuration.
- [apps/worker/src/worker.ts](./apps/worker/src/worker.ts) — separate background worker process skeleton.

- [ARCHITECTURE.md](./ARCHITECTURE.md) — system boundaries and technology choices.
- [ROADMAP.md](./ROADMAP.md) — milestones and acceptance criteria.
- [SECURITY.md](./SECURITY.md) — security baseline and approval policy.
- [decisions/0001-foundation-stack.md](./decisions/0001-foundation-stack.md) — initial architecture decision record.
- [HANDOFF.md](./HANDOFF.md) — current work state for ChatGPT and Claude.

## Development rules

- Work on feature branches; do not commit directly to `main`.
- Keep changes scoped to this directory until a shared workspace is justified.
- Read the latest handoff and commit history before making changes.
- One agent owns a file at a time; the other reviews or edits separate files.
- Every implementation milestone needs automated tests and a human-visible acceptance checklist.
- Never commit API keys, tokens, phone numbers, private user data, or production database dumps.
- Do not add paid infrastructure or provision a telephone number without the owner's explicit approval.

## Current state

The active React application, Fastify local API, Cloudflare Worker entrypoint, provider routing, and private chat gate are implemented on `jarvis/m1-cloud-runtime`. Groq and Gemini keys plus the owner access token have been entered as encrypted variables in the Cloudflare deployment wizard. The first deployment and persistent PostgreSQL memory are not yet verified; do not treat the project as complete or production-ready until the remaining roadmap gates pass.
