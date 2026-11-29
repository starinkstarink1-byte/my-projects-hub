# JARVIS — Handoff

## Current milestone
M0 — Foundation.

## Repository state
- Repository: `starinkstarink1-byte/my-projects-hub`
- Working branch: `jarvis/foundation`
- Scope: `projects/jarvis/` only.
- Existing `projects/ragdoll-hoops/` is out of scope and must not be modified.

## Claude review\n- Independent architecture review completed in Claude conversation “Architecture JARVIS: assistant IA personnel”.\n- Agreed: modular monolith, pnpm workspace, two processes (API + worker), PostgreSQL-first, Drizzle, provider adapters, no Redis/vector DB/telephony in M1.\n- Incorporated: isolated `packages/policy`, single-owner auth, TanStack Query, PostgreSQL-backed job storage, approval bound to exact action-argument hash and expiry.\n\n## Decisions currently proposed
- pnpm TypeScript workspace, React + Vite + TanStack Query, Fastify API, separate worker.
- PostgreSQL + Drizzle migrations and initial database-backed job queue.
- No Redis/vector DB/telephony provider until justified.
- Claude and OpenAI behind provider adapters.
- Separate `packages/policy` authorization engine; explicit, expiring approval bound to exact action payload for external/destructive/costly actions. Single-owner authentication first.

## Work completed
- Existing hub and collaboration guide inspected.
- Dedicated foundation branch created from `main`.
- Foundation documents authored: README, architecture, roadmap, security baseline, ADR, handoff. Claude architecture review incorporated.

## Validation still required
- Review exact branch tree and file contents.
- Obtain Claude architecture review and resolve material concerns.
- Run documentation/link consistency checks.
- Open a pull request for owner review; do not merge automatically.

## Next action
Complete M0 review. Only after owner accepts the foundation should M1 implementation begin.
