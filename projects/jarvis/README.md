# JARVIS — Personal Intelligence

JARVIS is a private, English-first personal assistant with a voice-first desktop interface, Groq/Gemini model routing, PostgreSQL-backed conversations and memory, and a school planner.

## Current application

- **Live Cloudflare Worker:** https://jarvis-personal.starinkstarink1.workers.dev/
- **Production branch:** `jarvis/m1-cloud-runtime`
- **Frontend:** React + Vite + TypeScript.
- **Runtime:** Cloudflare Worker with authenticated API routes.
- **Models:** Groq first, Google Gemini 3.8 Flash fallback (both configured as encrypted Cloudflare secrets).
- **Database:** Neon PostgreSQL via Drizzle.
- **Voice:** browser speech recognition (English US) and speech synthesis; microphone permission is requested only after the user presses the mic button.
- **Research:** research-intent requests route to Gemini with Google Search grounding; grounded source URLs are shown as clickable links, and ungrounded fallback is labelled.
- **School organizer:** homework, exams, quizzes, projects, subjects, due dates, and school memories.
- **Authentication:** owner token is exchanged once for a Secure, HttpOnly, SameSite=Lax session cookie; the token is not stored in localStorage or sessionStorage.
- **Memory:** PostgreSQL is the source of truth; local browser backup and downloadable JSON memory extract are provided.

## Run locally

From this directory:

```bash
pnpm install
pnpm dev:web
```

The web app expects the API routes from the Cloudflare Worker. See [DEPLOYMENT.md](./DEPLOYMENT.md) for the hosted environment and [ARCHITECTURE.md](./ARCHITECTURE.md) for security boundaries.

## Talk to JARVIS

Open the live site in Chrome, enter the private JARVIS access token, and press the microphone button. Speech recognition is set to English (US). JARVIS can speak the answer back; use the stop control to interrupt. If the browser does not support Web Speech recognition, the text composer remains available.

## School setup

Add class names and timetable details as memories using the **School / classes** category. Add each homework, exam, quiz, or project in the school planner with its subject and due date. JARVIS uses these saved records when asked about classes or upcoming work. It must not invent missing school data.

## Memory and browser data

PostgreSQL stores conversations, tasks, and memory on the server. Clearing browser cookies/site data signs you out and may erase the browser's local backup or conversation pointer, but it does **not** delete PostgreSQL records. Download **Memory extract** regularly for an independent copy. Never store provider API keys in localStorage, cookies, or frontend code.

## Current limitations

- Voice uses browser speech APIs, not a dedicated low-latency realtime audio model.
- Skill chips start guided workflows in chat; unrestricted autonomous computer control is not enabled.
- The future PC companion must use explicit permissions, visible activity, and approval for external/destructive actions.
- Telephone calling is not enabled.
