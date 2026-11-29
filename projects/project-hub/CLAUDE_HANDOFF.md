# Claude Handoff — Project Hub

Repository: https://github.com/starinkstarink1-byte/my-projects-hub  
Base branch: `feat/project-hub-foundation`  
Product source of truth: `projects/project-hub/`

## Mission
Build a premium desktop-first web application for managing projects and coordinating AI agents. The primary screen is the Live Workspace: real files, real edits, real task progress, one persistent cursor identity per connected agent. This is not a portfolio or decorative dashboard.

## Non-negotiable behavior
- Exactly one stable cursor identity per agent, not per task.
- Cursor positions/selections must come from actual editor events. Work outside the editor appears as real activity events, never fake cursor movement.
- Agents continue through their assigned task and eligible queued tasks. They wait/stop only for completion with no eligible work, explicit user stop/pause/cancel, required approval, quota/budget limit, unrecoverable error, or blocker.
- No fake activity, pretend connections, infinite retries, or unverified claims.
- Publishing, spending, destructive changes, and external messages require user approval.
- Paid APIs disabled until user explicitly configures and approves them.
- Desktop/web first; no mobile priority.
- Never merge to main without explicit user approval.

## Confirmed current state
- Product spec, architecture, event contract, roadmap, and agent protocol are present in this folder.
- `app/` contains a dependency-free static HTML/CSS/JS Live Workspace shell.
- The shell has navigation, project file rail, document preview, agent presence, task queue, memory status, and activity stream.
- It correctly shows ChatGPT and Claude as not connected. No realtime gateway, provider runtime, database, or live editor is implemented yet.
- No root package.json, Vite config, or test setup was found on this branch.
- The branch is isolated and must remain unmerged pending tests and desktop browser validation.

## First implementation assignment
Create an isolated branch from `feat/project-hub-foundation` (suggested `claude/project-hub-mvp`) to avoid concurrent edits.

1. Read all project docs before coding.
2. Add a minimal reproducible dev/build/test setup; keep dependencies lean.
3. Build a real editor/file-explorer foundation with a clear GitHub adapter boundary. Do not fake repository sync.
4. Define typed events for presence, cursor/selection, document edits, task lifecycle, handoffs, approvals, and errors.
5. Implement stable agent identities and honest states: offline, idle, working, blocked, awaiting approval, completed. Heartbeats are not work events.
6. Implement a durable task queue abstraction with bounded retries, cancellation, approval gates, and safe handoffs. Workers should continue to eligible tasks instead of stopping after one intermediate step.
7. Test event validation, cursor attribution, stale presence, queue transitions, cancellation, approval gates, and retry limits.
8. Document exact setup commands and test/build results.

## Acceptance criteria
- Clean checkout can install, run, build, and test using documented commands.
- No fabricated cursor movement/activity; offline agents are visibly offline.
- Cursor identity remains stable per agent and position derives from real editor selections.
- Queue resumes eligible work and stops at approval/cancel/quota/blocker boundaries.
- No secrets in source or Git history.
- Handoff includes branch, commit SHA, changed files, exact test commands/results, browser verification, and remaining risks.

## Coordination
ChatGPT handles product architecture, integration planning, review, and verification. Avoid editing the same files concurrently; coordinate through isolated branches and handoff notes. Do not claim in-app Claude/ChatGPT collaboration until authenticated runtime adapters and realtime events actually work.

Before coding, report intended file ownership and implementation plan in the GitHub issue/PR discussion, then proceed.