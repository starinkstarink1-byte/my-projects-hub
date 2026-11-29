# Project Hub — UI Foundation

This directory contains the first desktop-first Live Workspace interface shell.

## Current scope

- Premium dark workspace layout with project navigation, file rail, editor area, agent presence, task queue, memory status, and activity stream.
- File-rail interactions switch the visible document summary.
- Agent identities are shown as **not connected** until real provider/runtime connections exist.
- No moving cursors, fake activity, fabricated tasks, or pretend realtime connection.

## Run locally

Open index.html in a modern browser. The current UI foundation is dependency-free and can be served by any static file server.

## Not implemented yet

- GitHub repository sync inside the app.
- Authentication and project permissions.
- Realtime gateway and durable event store.
- Live editor cursor integration.
- Agent provider adapters and worker orchestration.
- Database-backed project memory and task queue.

These are explicit next milestones, not features to imply are already working.
