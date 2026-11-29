# ADR 0001 — Foundation stack

- **Status:** Proposed; revisit after M1 prototype.
- **Date:** 2026-11-28
- **Decision owners:** Project owner; ChatGPT technical lead; Claude reviewer.

## Context

JARVIS needs a desktop web UI, authenticated API, durable background jobs, persistent personal data, provider-neutral model access, and later real-time voice. The initial team is small and needs a stack that is easy to test and operate.

## Decision

Use a pnpm TypeScript workspace and a modular monolith with two deployable processes (API and worker). Keep the first deployment single-owner. Use TypeScript across the initial system:
- React + Vite + TanStack Query for the dashboard.
- Node.js + Fastify for HTTP/WebSocket API.
- Separate Node worker process for scheduled jobs.
- PostgreSQL as the durable source of truth and initial scheduled-job store.
- Drizzle ORM with explicit SQL migrations.
- Zod for runtime validation at all external boundaries.
- Vitest for unit/integration tests and Playwright for end-to-end tests.
- Claude and OpenAI adapters behind an internal model-provider interface.
- A dedicated `packages/policy` module for authorization and approvals, isolated from the agent loop; a `packages/audit` module centralizes audit writes.

Do not introduce Redis, vector databases, microservices, Kubernetes, public multi-tenant auth, or a paid telephony provider in M1. Evaluate a PostgreSQL-native job library before implementing a custom queue. Add them only when a demonstrated requirement justifies their operational and financial cost.

## Approval binding

An approval is bound to SHA-256 of an RFC 8785 canonical JSON payload containing the tool name, tool-schema version, validated normalized arguments, and destination/account identifier. The default expiry is 5 minutes. A changed payload or expired approval must be approved again.

## Consequences

**Positive**
- Shared language and contracts across frontend/backend.
- PostgreSQL supports core relational data and initial full-text retrieval.
- Worker can restart independently of the API.
- Provider adapters limit vendor lock-in.

**Trade-offs**
- TypeScript does not eliminate runtime validation; all external inputs still need schemas.
- PostgreSQL-backed scheduling is sufficient initially but may need a dedicated queue later.
- Real-time voice and PSTN calling require additional design and provider-specific work.

## Revisit when
- Queue throughput or concurrency outgrows the database-backed job implementation.
- Voice latency requirements establish a need for specialized streaming infrastructure.
- Multi-region availability or multiple independent teams justify service decomposition.
- The owner selects budget, hosting region, and privacy constraints.


## Review notes (Claude)

Claude independently agreed with the modular monolith and recommended: a pnpm workspace; a separately testable policy/approval package; a single-owner first release using passkeys or OIDC; TanStack Query for the Vite dashboard; PostgreSQL-backed jobs with Redis deferred; and approval bound to a hash of the exact action arguments with mandatory expiry. These recommendations are reflected in the architecture and security baseline.
