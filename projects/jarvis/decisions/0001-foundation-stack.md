# ADR 0001 — Foundation stack

- **Status:** Proposed; revisit after M1 prototype.
- **Date:** 2026-11-28
- **Decision owners:** Project owner; ChatGPT technical lead; Claude reviewer.

## Context

JARVIS needs a desktop web UI, authenticated API, durable background jobs, persistent personal data, provider-neutral model access, and later real-time voice. The initial team is small and needs a stack that is easy to test and operate.

## Decision

Use TypeScript across the initial system:
- React + Vite for the dashboard.
- Node.js + Fastify for HTTP/WebSocket API.
- Separate Node worker process for scheduled jobs.
- PostgreSQL as the durable source of truth.
- Drizzle ORM with explicit SQL migrations.
- Vitest for unit/integration tests and Playwright for end-to-end tests.
- Claude and OpenAI adapters behind an internal model-provider interface.

Do not introduce Redis, vector databases, microservices, Kubernetes, or a paid telephony provider in M1. Add them only when a demonstrated requirement justifies their operational and financial cost.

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
