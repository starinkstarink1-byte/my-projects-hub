# JARVIS — Personal Intelligence

JARVIS is a private, English-only personal assistant with a minimalist, liquid-glass orb interface and hands-free browser voice, Groq/Gemini model routing, PostgreSQL-backed conversations and memory, and a school planner.

## Current application

- **Live Cloudflare Worker:** https://jarvis-personal.starinkstarink1.workers.dev/
- **Production branch:** `jarvis/m1-cloud-runtime`
- **Frontend:** React + Vite + TypeScript.
- **Runtime:** Cloudflare Worker with authenticated API routes.
- **Models:** Groq is the default; Google Gemini 3.7 Flash is tried first for research requests with Google Search grounding. If grounding fails or returns no verifiable source links, JARVIS labels the answer as not web-grounded. Provider keys remain encrypted Cloudflare secrets.
- **Database:** Neon PostgreSQL via Drizzle.
- **Voice:** hands-free browser conversation loop using English-US speech recognition and speech synthesis; microphone permission is requested only after the user starts a session. The orb animates for listening, thinking, and speaking.
- **Research:** research-intent requests route to Gemini with Google Search grounding; grounded source URLs are shown as clickable links, and ungrounded fallback is labelled.
- **School organizer:** homework, exams, quizzes, projects, subjects, due dates, and school memories.
- **Authentication:** owner token is exchanged once for a signed, Secure, HttpOnly, SameSite=Lax session cookie with a server-validated 30-day expiry; the raw token is not stored in localStorage or sessionStorage.
- **Memory:** PostgreSQL is the source of truth; an authenticated full JSON export of conversations, messages, tasks, and memory records is provided. Chat and memory content are not persisted in browser storage.

## Run locally

From this directory:

```bash
pnpm install
pnpm dev:web
```

The web app expects the API routes from the Cloudflare Worker. See [DEPLOYMENT.md](./DEPLOYMENT.md) for the hosted environment and [ARCHITECTURE.md](./ARCHITECTURE.md) for security boundaries.

## Talk to JARVIS

Open the live site in Chrome, connect your private workspace, and press the orb microphone control. JARVIS listens, responds aloud, then returns to listening until you stop the session. The interface is designed around one animated orb rather than chat bubbles; a small text composer remains as a fallback. Voice uses free browser speech APIs where supported.

## School setup

Add class names and timetable details as memories using the **School / classes** category. Add each homework, exam, quiz, or project in the school planner with its subject and due date. JARVIS uses these saved records when asked about classes or upcoming work. It must not invent missing school data.

## Memory and browser data

PostgreSQL stores conversations, tasks, and memory on the server. The browser stores only a conversation pointer and voice shortcut; it does not write chat or memory content to localStorage. Clearing browser cookies/site data signs you out and may erase the conversation pointer, but it does **not** delete PostgreSQL records. Download **Memory extract** regularly for an independent copy. Never store provider API keys in localStorage, cookies, or frontend code.

## Current limitations

- Voice uses browser speech APIs, not a dedicated low-latency realtime audio model. Browser support and microphone permissions vary.
- Skill chips start guided workflows in chat; unrestricted autonomous computer control is not enabled.
- The future PC companion must use explicit permissions, visible activity, and approval for external/destructive actions.
- Real telephone/PSTN calls are not enabled. A phone number and telephony service are normally paid; this project does not activate paid services or incur charges.


## Interface and cost policy

The web client uses local CSS and system fonts only (no paid UI kit, paid font service, or required third-party visual asset). The orb is rendered with CSS gradients, clipped light ribbons, animated filaments, and a liquid-glass shell. The settings drawer shows provider readiness but never exposes API secret values. Groq and Gemini free-tier quotas may be used; if a provider requires billing or exceeds its free quota, JARVIS should report the limit rather than silently incur a charge.
