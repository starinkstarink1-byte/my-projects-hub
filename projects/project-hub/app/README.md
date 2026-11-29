# Project Hub — Live Workspace

This directory contains the desktop-first Live Workspace shell and its first tested core logic.

## Current scope

- Premium dark workspace layout with project navigation, file rail, document preview, agent presence, task queue, memory status, and activity stream.
- File-rail interactions switch the visible document summary.
- Agent identities are shown as **not connected** until real provider/runtime connections exist.
- No fake cursor movement, fabricated tasks, or pretend realtime connection.
- `core.js` validates workspace events, stable agent identity, presence expiry, task state transitions, and eligible task claiming.
- Native Node test suite covers the core contracts.

## Run locally

Requires Node.js 20 or newer.

```sh
npm test
npm run dev
npm run build
```

The dev server listens on http://127.0.0.1:4173. The production build is written to `dist/`.

## Verification

GitHub Actions workflow `.github/workflows/project-hub.yml` runs the tests and static build. The first Project Hub CI run completed successfully.

## Not implemented yet

- GitHub repository sync inside the app.
- Authentication and project permissions.
- Realtime gateway and durable event store.
- Real editor and live cursor integration.
- Agent provider adapters and worker orchestration.
- Database-backed project memory and durable task queue.

These are explicit next milestones, not features to imply are already working.