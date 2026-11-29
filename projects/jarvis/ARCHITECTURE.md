# JARVIS — Architecture

## 1. Goals and constraints

Build a dependable personal assistant with a desktop-first web interface, persistent memory, useful task execution, and later voice/telephone access. The system must remain understandable and testable by a small team.

The browser is a client, not the always-on runtime. API requests, scheduled reminders, and long-running jobs execute on hosted services. A disconnected laptop must not stop server-side reminders.

## 2. Proposed stack

| Layer | Initial choice | Rationale |
|---|---|---|
| Language | TypeScript, strict mode, pnpm workspaces | Shared types and one primary runtime |
| Web | React + Vite + TanStack Query | Desktop SPA; query cache and mutations without unnecessary SSR |
| API | Node.js + Fastify | Typed HTTP routes, schema validation, WebSocket support |
| Worker | Separate Node process using shared packages | Isolates scheduled work and retries from web request lifecycle |
| Database | PostgreSQL | Durable source of truth for users, conversations, tasks, approvals, jobs, and audit |
| Data access | Drizzle ORM + SQL migrations | Explicit SQL and versioned schema evolution |
| Validation | Zod at boundaries | One schema library for runtime validation and inferred TypeScript types |
| Tests | Vitest + API integration tests; Playwright for critical UI flows | Fast feedback and end-to-end confidence |
| Observability | Structured logs, request IDs, health/readiness endpoints, error reporting | Diagnose failures without logging private prompts or secrets |

**Do not add Redis at the start.** Use PostgreSQL-backed persistence and a small durable job abstraction. Add Redis + BullMQ only when measured queue throughput, concurrency, or scheduling requirements justify another stateful service.

Do not select a hosting, auth, email, or telephony vendor until region, privacy requirements, expected usage, and budget are agreed.

## 3. Monorepo layout

```
projects/jarvis/
  apps/
    web/                 # React desktop dashboard
    api/                 # Fastify HTTP + WebSocket API
    worker/              # reminders, retries, scheduled jobs
  packages/
    contracts/           # shared request/response and event schemas
    config/              # validated environment configuration
    db/                  # schema, migrations, repositories
    agent/               # bounded orchestration loop and run state
    policy/              # isolated authorization, risk classification, approvals
    audit/               # append-only audit event contracts and writer
    models/              # Claude/OpenAI adapters and routing policy
    memory/              # explicit facts, preferences, summaries, retrieval
    tools/               # typed integrations and permission scopes
    jobs/                # durable job contracts and scheduling abstraction
    voice/               # later: streaming speech session interfaces
    observability/       # logging, metrics, tracing helpers
  decisions/             # architecture decision records (ADRs)
  .env.example           # names and safe placeholders only
  README.md
  ARCHITECTURE.md
  ROADMAP.md
  SECURITY.md
  HANDOFF.md
```

This is a target layout, not a requirement to create every package immediately. Start with the smallest runnable vertical slice and extract packages only when boundaries are real. The API and worker must call the same agent and policy packages; never duplicate tool authorization logic. Dependency direction: agent → policy; policy depends only on contracts/config and never executes tools; tools never import agent. Both API and worker use the same policy implementation. Audit writes are centralized through packages/audit.

## 4. Runtime boundaries

### Web dashboard
- Authenticated desktop interface.
- Sends user messages and renders streamed assistant events.
- Shows task/job state, approval requests, and audit history.
- Never stores provider secrets or directly calls privileged integrations.

### API
- Authentication and session validation.
- Input validation, rate limits, authorization, request IDs.
- Creates conversations and agent runs.
- Streams status and assistant output over WebSocket or Server-Sent Events.
- Writes durable state before acknowledging accepted work.

### Agent orchestrator
- Receives a user request plus a bounded context snapshot.
- Chooses a model through a provider-neutral interface.
- Can propose typed tool calls; it cannot bypass the policy engine.
- Enforces maximum steps, token/cost budgets, timeouts, and cancellation.
- Records each proposed and executed action with correlation IDs.
- Returns a result only after the relevant tool confirms its outcome.

### Policy and approval engine
Every tool declares a risk level and required scope. Read-only low-risk operations may run automatically when the user has granted that scope. External writes, messages, purchases, deletion, account/security changes, and sensitive data disclosure require a specific approval bound to the exact action payload. Approval expires and cannot be reused for a changed payload. Bind approval to SHA-256 of a canonical payload (RFC 8785 JSON Canonicalization Scheme) containing tool name, tool-schema version, normalized arguments, and destination/account identifier. Default approval lifetime is 5 minutes; expired or changed payloads require fresh approval.

### Worker
- Claims durable jobs with leases.
- Retries transient failures with bounded exponential backoff and jitter.
- Uses idempotency keys to prevent duplicate reminders or external writes.
- Records terminal failure and exposes it in the dashboard.
- Runs independently of the browser.

### Database
PostgreSQL is the authoritative store for a single-owner installation. The first release does not need tenant isolation, but every record should still be associated with the owner identity to keep authorization explicit. Use PostgreSQL for durable scheduled-job state as well; begin with a small database-backed queue/lease design and evaluate a PostgreSQL-native job library before writing custom concurrency logic. Initial entities: users, sessions, conversations, messages, tasks, projects, reminders, agent_runs, tool_calls, approval_requests, scheduled_jobs, memory_items, provider_usage, and audit_events. Add retention policies and migrations from the first schema.

## 5. Model provider abstraction

Define an internal `ModelProvider` interface for text generation, streaming, structured tool proposals, usage metadata, and cancellation. Implement separate Claude and OpenAI adapters using their supported SDKs.

The router selects a provider using explicit capability requirements, user settings, availability, latency, and cost ceilings. It must:
- expose which provider/model handled a run;
- never silently claim fallback occurred if it did not;
- retry only safe/idempotent operations;
- avoid sending unnecessary personal memory to a provider;
- enforce per-run and per-day budgets;
- surface provider outages and quota errors honestly.

Provider APIs and model identifiers change. Keep model IDs in validated server configuration, not scattered through application code.

## 6. Memory design

Start with explicit, inspectable memory rather than opaque "remember everything".
- Profile facts and preferences are typed, source-attributed, and user-editable.
- Conversation summaries are separate from durable facts.
- Every memory item has created/updated timestamps and optional expiry.
- Sensitive categories are excluded unless a future feature has a clear lawful basis and explicit consent.
- Retrieval returns only relevant, permission-appropriate items.
- User can inspect, correct, export, and delete memory.
- Do not use vector search until ordinary PostgreSQL filters/full-text search are demonstrably insufficient.

## 7. Voice and telephone (later milestone)

### Browser voice
Use a user-initiated microphone session, visible recording state, explicit permission, and a clear stop control. Keep speech recognition and speech synthesis behind interfaces so providers can change. Prefer streaming for latency, but handle disconnects and partial transcripts.

### Telephone
PSTN calling requires a telephony provider, a provisioned/verified number, webhook endpoint, media streaming, speech pipeline, caller authentication, consent/recording notices where required, and usage monitoring. This is a separate paid and compliance-sensitive milestone. Never infer that the owner's personal number is available or connected.

## 8. Identity model

The first deployment is single-owner, not a public multi-tenant SaaS. Use passkeys or a trusted OIDC provider when implementation begins; sessions use secure HttpOnly cookies, SameSite protection, CSRF defenses, and server-side authorization. Do not build account registration or organization management in the MVP. Keep ownership fields and authorization checks explicit so expansion later is possible without pretending multi-tenancy exists today.

## 9. Deployment model

Initial deployment should have independently restartable web/API and worker processes, managed PostgreSQL, encrypted secrets, backups, TLS, health checks, and error monitoring. Use a single region initially. Add a second worker replica only after job claiming and idempotency are proven.

"24/7" means hosted processes and scheduled jobs can run while the owner's PC is off; it is not a guarantee of zero downtime. Define an availability target only after choosing providers and measuring reliability.

## 10. Key request lifecycle

1. Authenticate and authorize the user.
2. Validate request and create a durable agent run.
3. Load only relevant conversation and memory context.
4. Ask the selected model for a response or typed tool proposal.
5. Validate tool schema and policy; create approval if required.
6. Execute approved tool with timeout and idempotency key.
7. Persist outcome and audit event.
8. Continue within bounded step/cost limits or return a clear partial result.
9. Stream final status to the dashboard.

## 11. Quality gates

- Unit tests for policies, routing, memory filtering, and retry/idempotency.
- Integration tests against a disposable PostgreSQL database.
- Contract tests for model adapters with mocked provider responses.
- End-to-end tests for login, chat, approval, task creation, and reminder delivery.
- Dependency and secret scanning in CI.
- No production provider calls in ordinary test suites.
