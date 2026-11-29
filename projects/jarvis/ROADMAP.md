# JARVIS — Roadmap and acceptance gates

Milestones are sequential. Do not start the next milestone until the current one passes its automated checks and the owner accepts the visible behavior.

## M0 — Foundation (complete)
- [x] Confirm existing My Project Hub repository and collaboration rules.
- [x] Create isolated `jarvis/foundation` branch.
- [x] Add project charter, architecture, security baseline, roadmap, ADR, and handoff.
- [x] Resolve Claude's final-review blockers and complete ChatGPT lead review.
- [x] Open draft pull requests; do not merge without owner review.

**Exit criteria:** docs agree on scope, stack, security boundaries, and deferred costs; changes are limited to `projects/jarvis/` plus the single parent project-index entry; Claude and ChatGPT reviews pass.

## M1 — Runnable application and cloud slice (in progress)
- [x] pnpm workspace, strict TypeScript defaults, CI workflows.
- [x] React + Vite desktop application and bounded spherical energy orb.
- [x] Fastify local API with validated chat input and health endpoint.
- [x] Groq + Google Gemini OpenAI-compatible provider adapters with fallback tests.
- [x] Cloudflare Worker entrypoint serving React assets and private chat/health routes.
- [x] Wrangler config, safe environment template, and worker process skeleton.
- [x] Cloudflare deployment, encrypted provider secrets, and live health/chat verification (initial hosted slice).
- [x] Neon PostgreSQL connection, initial schema migration, and repository layer (verify backups/restore separately).
- [x] Run workspace install, strict typecheck, production build, and tests in CI on UI commit `28274266ee98e29d263bf77dd55a4b00ca679428`.

**Acceptance:** clean install/build/typecheck/test; API and worker start; Cloudflare health and authenticated chat pass; database migration applies and rolls back; no secrets tracked.

## M2 — Identity and core workspace
- Single-owner authentication with secure session handling.
- Conversations, messages, projects, tasks, reminders CRUD.
- [x] Dashboard views for chat, school tasks/homework/exams, and inspectable memory.\n- [ ] Projects, reminders, activity history, and secure cookie/session identity.
- Audit events for all writes; export and deletion path designed.

**Acceptance:** owner can sign in, create/edit/complete tasks, create a reminder, refresh, and see persisted state; unauthorized requests are rejected.

## M3 — Assistant read-only chat
- Claude and OpenAI adapters behind one interface.
- [x] Provider routing configuration with Groq primary and Gemini fallback.
- [x] Gemini Google Search grounding for research-intent prompts, with source links and explicit ungrounded-fallback notice.
- [ ] Usage accounting and budget ceilings.
- Streaming assistant responses; clear provider/model metadata.
- Context builder with bounded history and inspectable memory candidates.
- No privileged tools yet.

**Acceptance:** mocked tests pass for both adapters; provider errors are visible; budgets and timeouts stop runaway runs; no secret reaches browser.

## M4 — Safe tool execution
- Typed tool registry with explicit scopes and risk levels.
- Approval inbox bound to immutable action payload and expiry.
- Idempotency, retries, cancellation, and execution audit.
- Begin with low-risk internal tools (task/project/reminder operations).

**Acceptance:** model cannot call an unregistered tool; denied/unapproved write never executes; duplicate requests do not duplicate side effects; user sees every action state.

## M5 — Durable background automation
- Worker claims and runs scheduled reminders while browser is closed.
- Retry policy, dead-letter/failed state, monitoring and alerting.
- Time-zone-aware scheduling and daylight-saving tests.

**Acceptance:** reminder fires with browser closed; restart does not lose jobs; retries do not send duplicates; timezone edge cases are tested.

## M6 — Browser voice
- User-initiated microphone session, live transcript, speech playback.
- Visible mic/recording state, stop control, disconnect recovery.
- Voice requests use the same policy and approval flow as typed requests.

**Acceptance:** no microphone access before consent; user can stop immediately; transcript and tool actions remain auditable.

## M7 — Telephone integration (not enabled; outside free-only scope unless a free provider is proven)
- Select telephony provider and budget.
- Provision a dedicated number only after owner approval.
- Verify caller identity and allowed actions.
- Streaming audio, interruption handling, consent/recording notices, usage caps.
- Emergency fallback and clear call termination.

**Acceptance:** test number only, spend caps enabled, unauthorized caller cannot access personal data, and the owner approves production number/cost before activation.

## M8 — Integrations and hardening
- Calendar/email/GitHub connectors one at a time.
- Narrow OAuth scopes and revocation UX.
- Backups/restore drill, rate limits, abuse tests, privacy export/deletion.
- Operational dashboard and documented incident procedure.

**Acceptance:** each integration passes least-privilege tests and destructive/external actions require fresh approval.

## Definition of done (every milestone)
- Acceptance criteria demonstrated.
- Tests and CI green on exact commit.
- No secrets or private user data in repository/logs.
- Docs and HANDOFF.md updated.
- Claude review and ChatGPT review recorded; disagreements resolved explicitly.
- Owner-facing summary states what changed, what was tested, what remains, and any cost/permission required.


## M9 — Desktop companion (future idea)
- Optional installable PC companion with explicit, narrow computer-control permissions.
- User-visible action preview, confirmation for destructive/external actions, audit trail, pause/stop control.
- Never allow silent background control or arbitrary command execution.
