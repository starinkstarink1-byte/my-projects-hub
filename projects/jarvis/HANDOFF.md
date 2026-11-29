# JARVIS — Handoff

## Current milestone
M0 — Foundation.

## Repository state
- Repository: `starinkstarink1-byte/my-projects-hub`
- Working branch: `jarvis/foundation`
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

## Next action
Open a draft pull request for owner review. Do not merge automatically; M1 starts only after owner acceptance. Only after the owner accepts the foundation should M1 implementation begin.
