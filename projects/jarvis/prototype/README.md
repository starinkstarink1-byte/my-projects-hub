# JARVIS — desktop console prototype

A desktop-first browser interface for the personal JARVIS project.

## Included in this prototype

- Animated blue energy orb with layered holographic rings.
- Assistant presence and activity indicators.
- Local text conversation with clearly disclosed offline/demo behavior.
- Browser-local conversation history and task checklist using localStorage.
- Browser speech synthesis (French voice selected when available).
- Optional speech recognition when the browser supports the Web Speech API and microphone permission is granted.
- Agent roster and system-status panel that distinguish planned services from active local features.
- Explicit stop control and local-data clearing.

## Important boundaries

This is still a **front-end prototype**, not a connected autonomous assistant. It does not call Claude, OpenAI, or any other LLM; it does not connect to personal accounts, run cloud agents, send email, access GitHub automatically, or make telephone calls. The local chat replies are deterministic demonstrations, not model-generated answers.

No provider API key is stored in this page. A real model integration must be implemented behind an authenticated server API, with secrets held server-side. External writes, messages, purchases, deletions, and sensitive disclosures must require action-specific approval enforced on the server.

Browser speech recognition support varies. A French voice may be selected for speech synthesis, but voice gender and availability depend on installed browser voices and cannot be guaranteed.

## Run

Open `index.html` in a modern browser. Some browser speech features require HTTPS or localhost and microphone permission.

## Next engineering milestones

1. Add automated static checks and a browser smoke test.
2. Implement the TypeScript workspace and secure API boundary.
3. Add single-owner authentication and PostgreSQL-backed conversations.
4. Connect Claude and OpenAI through server-side provider adapters and explicit model routing.
5. Add policy-checked tool proposals, exact-payload approvals, and append-only audit events.
6. Add durable worker jobs and reminders.
7. Add streaming browser voice; consider telephone integration only after separate provider, privacy, and budget approval.

Do not merge this prototype into `main` until validation and independent review are complete.
