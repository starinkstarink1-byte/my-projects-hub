# JARVIS — Handoff

## Current milestone
M1 — Runnable application and first Cloudflare deployment (in progress).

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
- Dedicated foundation branch created from `main`; M1 implementation branch is based on the foundation branch.
- Foundation documents authored and prior Claude architecture review incorporated.
- Added a real React + Vite + strict TypeScript desktop application with the spherical blue orb; light rays are clipped inside the sphere.
- Added a Fastify local API with validated chat payloads, Groq/Gemini provider routing, bounded timeouts and provider failover.
- Added a Cloudflare Worker entrypoint to serve the built React assets and expose private chat/health routes.
- Added a separate worker process skeleton and pnpm workspace with Wrangler deployment config.
- Created Groq and Google Gemini API keys; entered both into Cloudflare's encrypted deployment variables, along with a separate JARVIS access token. Secret values were not added to Git or the chat.
- Connected Cloudflare Workers & Pages to GitHub with access restricted to `my-projects-hub` only.

## Validation completed
- Claude's first review found six documentation blockers; all six corrections were committed.
- Claude's final read-only re-review passed all six points.
- ChatGPT lead review completed: architecture boundaries, security policy, scope, roadmap, and repository paths are consistent.
- Documentation paths and cross-links checked against files on this branch.
- No application code, secrets, paid services, or phone numbers were added.

## Current deployment state
- Cloudflare Worker project wizard is configured for repository `my-projects-hub`, root path `projects/jarvis`, and the React web build + Wrangler deploy commands.
- Encrypted deployment variables are entered in the Cloudflare create flow. Initial deployment has not yet been triggered/verified.
- The static HTML prototype and its old Node runtime have been removed from the active branch; the React + Vite app is now the only dashboard implementation.
- No PostgreSQL database or persistent memory is provisioned yet. No public email, phone, purchase, deletion, or other external-action tools are enabled.
- The JARVIS access token is separate from provider keys; the React app stores it only in the current tab's sessionStorage when entered.

## Validation / next actions
- Fix and re-run the strict TypeScript CI failure before deploying; the initial failure was the optional provider-key type in `apps/api/src/providers.ts`.
- Verify the latest CI run for the exact head commit, including API tests and React build.
- Complete Cloudflare deployment and verify the live Worker health endpoint and protected chat.
- Add PostgreSQL + Drizz­le schema/migrations and persistent conversation/task/memory storage.
- Ask Claude for an independent code/security review after its credits reset; do not claim that review has happened yet.
- Keep all pull requests in draft; do not merge automatically.

- CI workflow is configured; verify the run on the current branch before calling the tests green.
- Run the server locally and confirm the dashboard API indicator and chat behavior.
- Add persistent PostgreSQL storage and stronger owner authentication before any public deployment.
- Claude is currently quota-limited until 2026-11-29 01:10 local time; request a read-only review after it resets.
- Keep all pull requests in draft; do not merge automatically.
