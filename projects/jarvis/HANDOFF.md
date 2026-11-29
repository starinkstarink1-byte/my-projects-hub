# JARVIS — Handoff

## Current milestone
M0 — Foundation.

## Repository state
- Repository: `starinkstarink1-byte/my-projects-hub`
- Working branch: `jarvis/foundation`
- Scope: `projects/jarvis/` only.
- Existing `projects/ragdoll-hoops/` is out of scope and must not be modified.

## Decisions currently proposed
- TypeScript monorepo, React + Vite, Fastify API, separate worker.
- PostgreSQL + Drizzle migrations.
- No Redis/vector DB/telephony provider until justified.
- Claude and OpenAI behind provider adapters.
- Explicit approval gate for external/destructive/costly actions.

## Work completed
- Existing hub and collaboration guide inspected.
- Dedicated foundation branch created from `main`.
- Foundation documents authored: README, architecture, roadmap, security baseline, ADR.

## Validation still required
- Review exact branch tree and file contents.
- Obtain Claude architecture review and resolve material concerns.
- Run documentation/link consistency checks.
- Open a pull request for owner review; do not merge automatically.

## Next action
Complete M0 review. Only after owner accepts the foundation should M1 implementation begin.
