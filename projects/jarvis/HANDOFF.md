# JARVIS — Handoff

## Current milestone
M1 — First server/API vertical slice (in progress).

## Repository state
- Repository: `starinkstarink1-byte/my-projects-hub`
- Foundation branch: `jarvis/foundation`
- Active implementation branch: `jarvis/m1-cloud-runtime`
- Scope: `projects/jarvis/` plus the parent `projects/README.md` index entry only.
- Existing `projects/ragdoll-hoops/` is out of scope and must not be modified.

## Claude review
- Independent architecture review completed in Claude conversation “Architecture JARVIS: assistant IA personnel”.
- Agreed: modular monolith, pnpm workspace, two processes (API + worker), PostgreSQL-first, Drizzle, provider adapters, no Redis/vector DB/telephony in M1.
- Incorporated: isolated `packages/policy`, single-owner auth, TanStack Query, PostgreSQL-backed job storage, approval bound to exact action-argument hash and expiry.

## Decisions currently proposed
- pnpm TypeScript workspace, React + Vite + TanStack Query, Fastify API, separate worker.
- PostgreSQL + Drizzle migrations and initial database-backed job queue.
- No Redis/vector DB/telephony provider until justified.
- Claude and OpenAI behind provider adapters.
- Separate `packages/policy` authorization engine; explicit, expiring approval bound to exact action payload for external/destructive/costly actions. Single-owner authentication first.

## Work completed
- Existing hub and collaboration guide inspected.
- Dedicated foundation branch created from `main`.
- Foundation documents authored: README, architecture, roadmap, security baseline, ADR, handoff. Claude architecture review incorporated.

## Validation completed
- Claude's first review found six documentation blockers; all six corrections were committed.
- Claude's final read-only re-review passed all six points.
- ChatGPT lead review completed: architecture boundaries, security policy, scope, roadmap, and repository paths are consistent.
- Documentation paths and cross-links checked against files on this branch.
- No application code, secrets, paid services, or phone numbers were added.

## M1 implementation started
- Added a dependency-free Node.js HTTP runtime under `runtime/`.
- Added `/api/health` and an OpenAI-compatible `/api/chat` route with server-side provider credentials, request-size limits, 30-second timeout, and public-bind token requirement.
- Connected the existing dashboard to API health and chat; the access token is stored in sessionStorage only.
- Added Node built-in tests and a GitHub Actions workflow for runtime and browser smoke checks.
- Provider credentials are not configured; chat honestly returns a 503 until the owner adds server-side environment secrets.
- No cloud hosting or paid resources have been provisioned yet. Public deployment still needs HTTPS, persistent storage, owner authentication, rate limiting, monitoring, and backups.

## Validation / next actions
- CI workflow is configured; verify the run on the current branch before calling the tests green.
- Run the server locally and confirm the dashboard API indicator and chat behavior.
- Add persistent PostgreSQL storage and stronger owner authentication before any public deployment.
- Claude is currently quota-limited until 2026-11-29 01:10 local time; request a read-only review after it resets.
- Keep all pull requests in draft; do not merge automatically.
