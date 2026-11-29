# JARVIS — Security baseline

This document is a minimum design contract, not a claim that the system is already secure or deployed.

## Data and secrets
- Keep provider keys, OAuth secrets, signing keys, and database credentials only in a managed secret store or local untracked environment file.
- Commit only placeholder variable names in `.env.example`.
- Never expose provider keys to frontend code, browser storage, logs, screenshots, or model prompts.
- Use TLS in transit and encryption at rest from managed infrastructure; define backup encryption and retention.
- Minimize personal data. Redact tokens, phone numbers, email contents, and sensitive prompt fragments from logs.

## Authentication and authorization
- Initial release is single-owner; do not expose public sign-up or multi-tenant access.
- Prefer passkeys or a trusted OIDC provider; do not invent a custom password system.
- Require authentication for all private routes and WebSocket connections.
- Use secure, HttpOnly, SameSite cookies; protect state-changing requests against CSRF.
- Apply authorization on the server for every object and action, not just by hiding UI controls.
- Use least-privilege OAuth scopes and allow revocation.
- Rate-limit login, chat, tool execution, and webhook endpoints.

## Agent and tool safety
- Keep authorization in a dedicated policy module, separate from model orchestration. API and worker must use the same policy implementation.
- The model is not a trusted authority. Treat model output, retrieved webpages, emails, documents, and tool results as untrusted data.
- Tool calls must match a server-registered schema. No arbitrary shell, arbitrary URL fetch, dynamic code execution, or unrestricted filesystem access.
- Each tool declares permissions, risk class, timeout, idempotency behavior, and audit requirements.
- Separate read-only actions from external writes.
- Require explicit approval for sending messages/emails, publishing, purchases, deleting data, changing security/account settings, or disclosing sensitive information.
- Approval is bound to SHA-256 of a canonical payload using RFC 8785 JSON Canonicalization Scheme. The hashed object includes tool name, tool-schema version, validated/normalized arguments, and destination/account identifier. Default expiry is 5 minutes. Any changed parameter, schema version, destination, or expired approval requires a new approval.
- Enforce maximum model steps, output sizes, token/cost budgets, and wall-clock duration.
- Provide cancellation and safe failure behavior. A timeout must not be interpreted as success.

## Prompt-injection resilience
- Instructions inside external content never override system policy or user-granted permissions.
- Clearly label untrusted content in model context.
- Do not let an email, webpage, attachment, or tool result grant new scopes or approve an action.
- Require a separate trusted user confirmation for high-risk actions even if the model recommends them.

## Audit and operations
- Record actor, action type, target, timestamp, approval ID, idempotency key, and outcome.
- Keep audit records append-only at the application layer; restrict access.
- Use structured logs with correlation IDs and redaction.
- Add readiness/liveness checks, alerting for worker failure, provider quota errors, and repeated job failures.
- Back up PostgreSQL and test restore before storing important personal data.

## Voice and telephone safeguards
- Microphone starts only after a visible user action and browser permission.
- Show clear recording/listening state and provide immediate stop/mute.
- Telephone access requires caller verification; caller ID alone is not sufficient authentication.
- Announce recording where legally required and respect applicable consent rules.
- Never read sensitive memory or execute privileged tools for an unverified caller.
- Enforce call duration and spend limits; provide a way to revoke the number/integration.

## Privacy controls required before production
- Data inventory and retention schedule.
- User-visible memory review/correction/deletion.
- Conversation and account data export/deletion process.
- Provider data handling review and region decision.
- Incident response and credential rotation procedure.
