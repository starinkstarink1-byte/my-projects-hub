# JARVIS — Handoff

## Current milestone
M1 — Cloudflare application deployed; voice-first UI and school-aware assistant improvements in progress.

## Repository state
- Repository: `starinkstarink1-byte/my-projects-hub`
- Foundation branch: `jarvis/foundation`
- Active implementation branch: `jarvis/m1-cloud-runtime`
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
- Dedicated foundation branch created from `main`; M1 implementation branch is based on the foundation branch.
- Foundation documents authored and prior Claude architecture review incorporated.
- Added a real React + Vite + strict TypeScript desktop application with the spherical blue orb; light rays are clipped inside the sphere.
- Added a Fastify local API with validated chat payloads, Groq/Gemini provider routing, bounded timeouts and provider failover.
- Added a Cloudflare Worker entrypoint to serve the built React assets and expose private chat/health routes.
- Added a separate worker process skeleton and pnpm workspace with Wrangler deployment config.
- Created Groq and Google Gemini API keys; entered both into Cloudflare's encrypted deployment variables, along with a separate JARVIS access token. Secret values were not added to Git or the chat.
- Connected Cloudflare Workers & Pages to GitHub with access restricted to `my-projects-hub` only.

## Validation completed
- Claude's first review found six documentation blockers; all six corrections were committed.
- Claude's final read-only re-review passed all six points.
- ChatGPT lead review completed: architecture boundaries, security policy, scope, roadmap, and repository paths are consistent.
- Documentation paths and cross-links checked against files on this branch.
- No application code, secrets, paid services, or phone numbers were added.

## Current deployment state
- Cloudflare Worker project wizard is configured for repository `my-projects-hub`, root path `projects/jarvis`, and the React web build + Wrangler deploy commands.
- Encrypted deployment variables are entered in the Cloudflare create flow. Initial deployment has not yet been triggered/verified.
- The static HTML prototype and its old Node runtime have been removed from the active branch; the React + Vite app is now the only dashboard implementation.
- No PostgreSQL database or persistent memory is provisioned yet. No public email, phone, purchase, deletion, or other external-action tools are enabled.
- The JARVIS access token is separate from provider keys; the React app stores it only in the current tab's sessionStorage when entered.

## Latest implementation update (2026-11-28)
- Replaced the dense French dashboard with a simpler English, voice-first workspace inspired by the supplied orb reference: dark navy, centered liquid-energy sphere, contained moving light ribbons, a large composer, mic/send controls, quick skill prompts, and compact school/memory cards.
- Added English-US browser speech recognition and speech synthesis. Voice recognition starts only after an explicit mic click; unsupported browsers keep text chat available.
- Added homework/exam/quiz/project task capture with subject and due date using the existing task API.
- Added School/Class memory category, automatic local browser backup, and downloadable JSON memory extract.
- Changed the model system instruction to English-only and supplied saved school memories plus open dated school tasks as context. The model is explicitly forbidden from inventing a timetable or due dates.
- Added Gemini Google Search grounding for research-intent prompts, with source URLs included in answers and rendered as clickable links. Research prompts prioritize Gemini; if it fails over to Groq, JARVIS explicitly labels the response as not web-grounded. A live test returned HTTP 429; Google AI Studio's pricing page confirms Search grounding is unavailable on the Free tier. Do not enable billing without owner approval.
- Verified a live text request through the deployed app: the assistant returned the exact English test phrase. Actual microphone capture remains unverified because Browser.lol denied microphone permission.
- CI typecheck, build, and tests passed on commit 26e0323, including English-only school context and mocked Gemini Search grounding. Later small API/UI commits are awaiting their own CI run.
- The live Cloudflare settings show encrypted DATABASE_URL, GROQ_API_KEY, GOOGLE_GEMINI_API_KEY, and JARVIS_ACCESS_TOKEN entries. Secret values are not read or displayed. Updated the Google model variable from deprecated gemini-3.7-flash to gemini-3.8-flash.
- Clearing browser site data can remove the local backup and sign-in token; server-side PostgreSQL memories are not erased by that action. The app now explains this and offers a JSON extract.

## Validation / next actions
- Fix and re-run the strict TypeScript CI failure before deploying; the initial failure was the optional provider-key type in `apps/api/src/providers.ts`.
- Verify the latest CI run for the exact head commit, including API tests and React build.
- Complete Cloudflare deployment and verify the live Worker health endpoint and protected chat.
- Add PostgreSQL + Drizz­le schema/migrations and persistent conversation/task/memory storage.
- Ask Claude for an independent code/security review after its quota resets; current Claude tab shows a Free plan reset at 01:10 on 2026-11-29. Do not claim a new review until it actually completes.
- Keep all pull requests in draft; do not merge automatically.

- CI workflow is configured; verify the run on the current branch before calling the tests green.
- Run the server locally and confirm the dashboard API indicator and chat behavior.
- Add persistent PostgreSQL storage and stronger owner authentication before any public deployment.
- Claude is currently quota-limited until 2026-11-29 01:10 local time; request a read-only review after it resets.
- Keep all pull requests in draft; do not merge automatically.
