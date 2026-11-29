# JARVIS Cloud deployment

## Current Cloudflare target

- Worker name: jarvis-personal
- Public entry point: https://jarvis-personal.starinkstarink1.workers.dev
- Source repository: starinkstarink1-byte/my-projects-hub
- Production branch during M1: jarvis/m1-cloud-runtime
- Workspace root: projects/jarvis
- Build: pnpm install --no-frozen-lockfile && pnpm --filter @jarvis/web build
- Deploy: pnpm exec wrangler deploy
- Static assets: apps/web/dist
- Worker entrypoint: apps/api/src/cloudflare-worker.ts

The Cloudflare GitHub app is restricted to the my-projects-hub repository. The worker.dev production and preview URLs are enabled.

## Required encrypted runtime secrets

- DATABASE_URL (Neon PostgreSQL pooled connection string)
- GROQ_API_KEY
- GOOGLE_GEMINI_API_KEY
- JARVIS_ACCESS_TOKEN

The Neon connection string, provider keys, and owner access token are encrypted in Cloudflare. The initial PostgreSQL schema is applied from `apps/api/migrations/0001_initial.sql`. Never add them to this repository, CI logs, or browser bundles. The owner enters the access token once; the Worker exchanges it for a signed Secure, HttpOnly, SameSite=Lax session cookie with a server-validated 30-day expiry. The raw access token is not persisted in localStorage or sessionStorage. Rotating `JARVIS_ACCESS_TOKEN` invalidates existing sessions.

## Verification checklist

- Check the Cloudflare build for the exact head commit.
- Open `/api/health` and confirm provider readiness without exposing secrets.
- Use the authenticated `/api/export` endpoint to download all PostgreSQL conversations, messages, tasks, and memory records.
- Enter the owner access token in the app and send a short test message.
- Confirm Groq is used first and Google Gemini is available as failover.
- Check Cloudflare logs for errors without logging request bodies or secrets.

This is the first hosted vertical slice, not the finished JARVIS product. PostgreSQL-backed conversations, tasks, memory records, agent runs, and approvals are now scaffolded. Owner identity/session management, audit trail, approval execution, durable scheduled jobs, and further integrations remain on the roadmap.
