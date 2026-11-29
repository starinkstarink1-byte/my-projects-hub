# JARVIS M1 — Runnable skeleton

This milestone adds the first executable workspace while preserving the approved project architecture.

## Requirements

- Node.js 22+
- pnpm 10.22+
- PostgreSQL 16+ for the database readiness check and migrations

## Setup

1. Copy `.env.example` to `.env` in the repository root and set `DATABASE_URL`.
2. Install dependencies: `pnpm install`.
3. Apply the initial schema from `projects/jarvis/packages/db/migrations/0000_initial.sql` to a development database.
4. Start the API: `pnpm dev:api`.
5. Start the worker in another terminal: `pnpm dev:worker`.
6. Start the dashboard: `pnpm dev:web`.

The dashboard is available on Vite's local development URL (normally http://localhost:5173). The API defaults to http://127.0.0.1:8787.

## API checks

- `GET /health`: process liveness only.
- `GET /ready`: returns 200 only when PostgreSQL is configured and reachable; otherwise returns 503 with the exact database state.

## Deliberate M1 boundaries

- No login or public deployment yet.
- No model provider, API keys, chat inference, memory retrieval, or tool execution.
- Worker boots and exits cleanly but does not claim jobs; durable scheduling belongs to M5.
- The migration is a first schema baseline, not a complete production data model.
- Do not expose the API publicly until M2 authentication and deployment security are implemented.

Never commit a real `.env` file or credentials.
