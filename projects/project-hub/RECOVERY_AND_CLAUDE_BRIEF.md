# Project Hub recovery — source of truth and instructions for Claude

Date: 2026-11-29
Repository: https://github.com/starinkstarink1-byte/my-projects-hub
Working branch: `recovery/project-hub-restoration`
Base: `feat/project-hub-foundation`
Protected baseline: `main` (do not modify or merge into it during recovery).

## Why this branch exists
The current `main` tree contains only the repository index, Ragdoll Hoops, and templates. It does not contain `projects/project-hub/` or `projects/jarvis/`. This explains why the user sees only Basket/Ragdoll Hoops in the default branch. The Project Hub material is not wholly lost: it exists on `feat/project-hub-foundation`, and Jarvis documentation exists on `jarvis/foundation`; Jarvis implementation work also exists on dedicated Jarvis branches and draft PRs.

## Verified repository facts
- Default branch: `main`.
- `feat/project-hub-foundation` contains `projects/project-hub/` with AGENTS.md, API_INTEGRATION_MAP.md, ARCHITECTURE.md, CHATGPT_PROJECT_CONTEXT.md, CLAUDE_HANDOFF.md, LIVE_WORKSPACE_EVENTS.md, PRODUCT_SPEC.md and README.md.
- `jarvis/foundation` contains `projects/jarvis/` with ARCHITECTURE.md, HANDOFF.md, README.md, ROADMAP.md, SECURITY.md and decisions/.
- `main` currently has only `projects/ragdoll-hoops/` under projects/.
- Draft PR #9: https://github.com/starinkstarink1-byte/my-projects-hub/pull/9 — focused live activity stream fix; not a complete application and not runtime-verified.
- Draft PR #5: https://github.com/starinkstarink1-byte/my-projects-hub/pull/5 — substantial JARVIS voice-first/Cloudflare runtime work; draft, not merged. Its description claims CI/build/API checks, but microphone permissions and some manual checks remain.
- Other Jarvis branches include `jarvis/blue-interface`, `jarvis/m1-cloud-runtime`, `jarvis/m1-runtime`, `jarvis/orb-live-interface`, `jarvis/voice-first-liquid-glass`.
- Project Hub foundation and Jarvis history are separate lines of work. Do not overwrite one with the other or assume a PR is merged.

## Project Hub product intent
Build a real multi-agent workspace, not a mockup:
- real file tree and file editing with persisted changes;
- real agent identities, authenticated presence/heartbeats, and genuine cursor/selection positions;
- persistent tasks, assignments, approvals, handoffs, activity/audit history and shared memory;
- real-time updates (WebSocket or justified equivalent);
- GitHub repository/branch/commit synchronization with safe permissions;
- secure server-side provider adapters for Claude and OpenAI, with optional other providers only when explicitly configured;
- responsive web app and a usable mobile-sized preview;
- automated tests, CI, documented deployment and a working preview URL.

## Safety and collaboration rules
1. Work only on `recovery/project-hub-restoration` or additional clearly named recovery feature branches. Never commit directly to `main`.
2. Do not merge PRs automatically. Do not delete branches, files, history, or user data.
3. Do not fabricate connected agents, cursors, API responses, test results, preview URLs, or deployment status.
4. Never expose API keys in browser code, logs, commits, issues, or documentation. Use server-side secrets.
5. No billing, paid resources, paid API usage, production deployment, or destructive migration without explicit user approval.
6. Before coding, inspect the complete git history, all relevant branches and PRs, compare their file trees, and identify the best source of truth. Preserve the best work from each line.
7. Avoid duplicate/conflicting work with ChatGPT: claim files/tasks in the handoff, work in small commits, and record exact tests/results.
8. Run tests/build and report actual commands and outcomes. If a test cannot run, state why.

## Required next steps for Claude
A. Inspect this branch and all branches/PRs, especially Project Hub foundation, PR #9, Jarvis foundation, and PR #5. Determine whether Jarvis belongs in this repository index and restore its folder without losing its dedicated implementation branches.
B. Reconcile `projects/README.md` and the root README so Project Hub, Jarvis, and Ragdoll Hoops are discoverable. Keep each project in its own folder.
C. Read every Project Hub document listed above and the Jarvis architecture/roadmap/security/handoff docs before implementation.
D. Produce a recovery inventory: existing files, missing files, branch/commit provenance, PR status, CI status, deployment status, and conflicts.
E. Implement only after the inventory. Prioritize making Project Hub boot reliably and making the preview work; then real backend persistence, auth, realtime events, editor, tasks, agent integrations, approvals and audit trail.
F. Open/update a draft PR from `recovery/project-hub-restoration`, with a clear diff and test evidence. Do not merge.

## Context limitations
The user says the full specifications are in ChatGPT Project conversations titled “Idées cloud en français” and “Connexion cloud au projet”. The transcript available to this task summarizes intent and milestones but is not a complete export of those chats. Do not claim to have read inaccessible conversation contents. Ask for/export missing details only if they are essential after exhausting repository docs and project files.
