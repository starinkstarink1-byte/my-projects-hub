# JARVIS — Handoff

## Current milestone
M0 — Foundation.

## Repository state
- Repository: `starinkstarink1-byte/my-projects-hub`
- Working branch: `jarvis/foundation`
- Scope: `projects/jarvis/` only.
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

## Validation still required
- Claude's first review found six documentation blockers; corrections have been committed and the final re-review is pending.
- ChatGPT lead review is pending after Claude's re-review.
- Run documentation/link consistency checks on the corrected branch.
- Open a draft pull request for owner review; do not merge automatically.

## Next action
Obtain Claude's final re-review of the six corrected findings, complete ChatGPT lead review, then open a draft PR. Only after the owner accepts the foundation should M1 implementation begin.
