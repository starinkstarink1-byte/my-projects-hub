# JARVIS — Handoff

## Current state
- Active branch: `jarvis/m1-cloud-runtime`
- Draft PR: https://github.com/starinkstarink1-byte/my-projects-hub/pull/5
- PR base: `jarvis/blue-interface`; do not merge or modify `main` without owner approval.
- Cloudflare Worker: https://jarvis-personal.starinkstarink1.workers.dev/
- Project scope: `projects/jarvis/` only.

## Product and UI
- English-only, desktop-first React + Vite + TypeScript interface; voice-first single-screen layout with no chat bubbles.
- The CSS orb is a glossy sphere with its animated energy core, ribbons, and filaments clipped inside `.orb-body`; orbit rings remain outside the sphere.
- Voice recognition and synthesis use the strict `en-US` locale. The UI language labels now say English (United States).
- Browser speech APIs are free but depend on Chrome support and microphone permission. A text composer remains as a fallback.
- School organizer supports homework, exams, quizzes, projects, subjects, due dates, and school memories. Missing class/school data must never be invented.

## Runtime, memory, and providers
- Cloudflare Worker serves the React assets and authenticated API. Neon PostgreSQL is the source of truth for conversations, messages, tasks, and memory.
- Authenticated `GET /api/export` returns all conversations, messages, tasks, and memory records as JSON.
- Groq remains the configured default. Research-intent requests try Gemini with Google Search grounding first; if Search returns HTTP 429 or no verifiable sources, Groq fallback is explicitly labelled not web-grounded.
- Google AI Studio Free-tier Search grounding previously returned HTTP 429. Do not enable Google billing, add a paid key, or silently incur charges.
- Cloudflare provider/database credentials stay in encrypted Worker secrets. Never fetch, print, copy, or commit secret values. The checked-in `.env.example` files contain placeholders only.

## Security changes in the latest validation
- Owner token is exchanged only at `POST /api/auth/session` for a signed HMAC session cookie with `Secure`, `HttpOnly`, `SameSite=Lax`, and a server-validated 30-day expiry.
- Private API routes accept the signed cookie only; the raw owner token is no longer a general-purpose Bearer credential. The React client relies on same-origin cookies for private requests.
- State-changing `/api/*` requests (`POST`, `PUT`, `PATCH`, `DELETE`) require an exact same-origin `Origin` header, blocking cross-origin and sibling-subdomain CSRF attempts.
- Legacy `sessionStorage` access tokens are removed before the one-time migration attempt. The current UI does not persist the raw token.
- Provider error response bodies are not logged. Health responses expose readiness booleans, not secret values.

## Validation (2026-11-29)
- Latest application-code commit: `a128671b3d27b5a37a50a104676cc922863352e4`.
- GitHub Actions push run #270 and PR run #271 both passed install, strict TypeScript typecheck, production build, and all tests.
- Added regression coverage for cookie-only private-route auth, rejection of the raw owner token on private routes, JSON export through the signed cookie, and same-site sibling-origin CSRF rejection.
- Existing tests cover signed-cookie tampering/expiry/logout, en-US voice selection, English-only school context, complete PostgreSQL export, Gemini source grounding, and HTTP 429 → Groq ungrounded fallback.
- Cloudflare Workers deployment for commit `a128671b` reported **successful** at 2026-11-29 06:49 UTC. [Deployment logs](https://dash.cloudflare.com/?to=/bf83bc7caa1f9ca6a30a887a001f3673/workers/services/view/jarvis-personal/production/builds/268a5351-5f4f-429e-b17f-542217224624).
- Live HTTP health/UI behavior could not be independently reached in this run: the web access layer reported the Worker URL inaccessible and the runtime DNS lookup failed. Treat deployment success as confirmed, but not a live functional smoke test.
- The requested Browser.lol session is `brl-v-v7-h0gxsydd81ls49zufzdb7mid31e9krl32hl69jxghit5r6iwtrdg4`. It is active and currently controlled by the person in the live view. A read-only snapshot showed the Claude tab titled **Architecture JARVIS: assistant IA personnel**, but the page itself was not opened or interacted with. Do not take over, create, or close any Browser.lol session.
- Claude's Free quota reset and the independent review are **not confirmed**. No Claude findings are claimed.
- No live Chrome microphone capture or audible playback test was performed; the remote browser cannot provide a reliable microphone test.
- PR #5 remains open and draft, based on `jarvis/blue-interface`. It has not been merged; `main` was not changed.

## Remaining work
1. When the owner hands back the existing Browser.lol session, inspect the Claude conversation and confirm whether the Free quota has reset; request an independent code/security review of the current branch head.
2. Verify the deployed Worker live health endpoint and UI in the existing browser session when it is available.
3. Run a real Chrome microphone test: permission prompt, listen → answer → speak → resume, stop/interruption, and error recovery.
4. Add focused voice reconnect/recovery tests, then continue the roadmap for safe tool execution, approvals, durable reminders, and integrations without activating paid services.
5. Keep PR #5 draft and do not merge automatically.
