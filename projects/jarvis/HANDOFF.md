# JARVIS — Handoff

## Current state
- Active branch: `jarvis/m1-cloud-runtime`
- Draft PR: https://github.com/starinkstarink1-byte/my-projects-hub/pull/5
- PR base: `jarvis/blue-interface`; do not merge or modify `main` without owner approval.
- Live Worker URL documented by the project: https://jarvis-personal.starinkstarink1.workers.dev/
- Project scope: `projects/jarvis/` only.

## Latest UI work (2026-11-29)
- Rebuilt the dashboard as a single, minimalist live-assistant screen inspired by the two Dribbble references: deep navy/blue palette, liquid-glass surfaces, centered luminous orb, small settings control, minimal text input, no chat bubbles or dense dashboard cards.
- Recreated the orb from CSS: glossy sphere, layered energy core, moving light ribbons and filaments clipped inside the orb, subtle orbit rings outside, and different motion states for listening/thinking/speaking.
- Removed remote Google Fonts dependency; uses system fonts and local CSS only.
- Added a compact settings drawer with General, AI keys, School, and Memory sections. Provider readiness is visible, but secret values never enter the browser.
- Existing chat history remains as a plain transcript, not message bubbles.
- Added a hands-free browser voice loop: start by explicit microphone click, capture English-US speech, send to the assistant, speak the answer, then resume listening until the user stops. Text input remains available as fallback.
- School items and memories remain accessible in Settings and use existing API routes.
- Browser speech recognition and synthesis are free browser capabilities; support depends on the browser and microphone permission.

## Validation
- GitHub Actions on commit `28274266ee98e29d263bf77dd55a4b00ca679428`: install, strict TypeScript typecheck, production build, and tests all succeeded.
- Commit `776557b` failed typecheck because of SpeechSynthesis feature-detection narrowing; fixed in `2827426`, whose CI passed.
- The previous assistant test confirmed a live text request returned the expected English response. This latest UI revision has not been visually/manual tested against the live Worker.
- Browser.lol session requested by owner: `brl-v-v7-h0gxsydd81ls49zufzdb7mid31e9krl32hl69jxghit5r6iwtrdg4`. `browser_session_list` without a filter reports it active, but calls to `browser_session_list(session_id)`, `browser_snapshot(session_id)`, and `browser_tabs(session_id)` return `session_not_found`. Do not create or close another session. Live viewer link: https://browser.lol/en/viewer?id=brl-v-v7-h0gxsydd81ls49zufzdb7mid31e9krl32hl69jxghit5r6iwtrdg4
- Claude has not performed a review of this UI revision. The prior Claude review covered the earlier architecture only. Do not claim a new Claude review until the actual review is received.

## Runtime and cost policy
- Existing encrypted Cloudflare secrets are used for provider keys and owner access. Never fetch, print, or commit secret values.
- Keep Groq primary and Gemini fallback. Use free tiers only; provider quotas and rate limits apply. Never enable billing or use a paid API without explicit owner approval.
- No paid fonts, paid UI libraries, or paid visual assets are required.
- Browser voice is not a PSTN phone call. Real telephone calling requires a telephony provider and usually a paid number/minutes; it is not enabled and must remain off under the free-only constraint.
- API keys belong in Cloudflare encrypted Worker secrets, not in the browser settings, localStorage, cookies, chat, or Git.

## Latest independent validation (2026-11-29)
- Latest validated code head: `aa134df4a90116fed2fb97fcdc4637c19e33f021` (subsequent documentation-only updates do not change application code).
- Enforced English-only model instructions in the Cloudflare Worker; the React voice input and speech output remain `en-US`.
- Replaced the raw owner-token cookie with a signed HMAC session cookie. The Worker validates its 30-day expiry server-side; logout clears it, and rotating `JARVIS_ACCESS_TOKEN` invalidates existing sessions.
- Added authenticated `GET /api/export` so the JSON extract includes all PostgreSQL conversations, messages, tasks, and memory records instead of only the client-side 30-message/100-task/30-memory views.
- Research responses with no verifiable Google Search source links are now explicitly labelled not web-grounded. Groq remains the configured default; a Gemini Search quota/error fallback is labelled, and no Google billing was enabled.
- GitHub Actions passed on the validated code head: push run #234 and PR run #235; strict typecheck, production build, and tests all succeeded. The preceding application-code head also passed runs #230/#231.
- PR #5 remains open and draft, based on `jarvis/blue-interface`; it has not been merged. `main` was not changed.
- Claude's Free quota reset and the requested independent review remain unconfirmed: the existing Browser.lol session appears in the session list, but page/tab calls for that exact ID return `session_not_found`. No replacement session was created or closed.
- Cloudflare production deployment and live UI behavior remain unverified. The checked-in workflow runs typecheck/build/tests only; it does not deploy. The live Worker URL was inaccessible to the available browser/web access during this run.
- Microphone permission and audible speech still require a real Chrome manual test; the remote browser cannot provide a reliable microphone test.

## Remaining work
1. Confirm Cloudflare deployed the latest branch commit and manually inspect the live UI.
2. Test microphone permission, full listen → response → resume loop, stop behavior, and browser compatibility in Chrome.
3. Ask Claude for an independent review of the current UI/API changes when the existing browser/Claude session is accessible.
4. Add explicit error/recovery tests for voice disconnects and model quota failures.
5. Continue implementing the roadmap (safe tool execution, approval flows, durable reminders, and integrations) without activating paid services.
6. Keep PR #5 draft and do not merge automatically.
