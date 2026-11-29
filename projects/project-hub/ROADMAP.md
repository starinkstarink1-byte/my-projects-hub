# Project Hub — Roadmap

## Phase 0 — Product and repository foundation

- [x] Define product priorities and Live Workspace as the home screen.
- [x] Define one stable cursor identity per agent.
- [x] Define truthful persistent agent lifecycle and stop conditions.
- [x] Define event contract and modular architecture.
- [ ] Inspect existing repository conventions and preserve existing projects/templates.
- [ ] Select and scaffold the concrete app stack after repository inspection.

## Phase 1 — Real collaborative workspace

- [ ] Desktop-first application shell and project switcher.
- [ ] Editor with user presence and stable agent cursor decorations.
- [ ] Realtime event transport and activity timeline.
- [ ] Agent rail with honest online/working/idle/blocked states.
- [ ] Local demo agent that emits real events from actual editor operations.
- [ ] Tests proving cursor events map to actual selections and expire on disconnect.

## Phase 2 — Durable project and task system

- [ ] Project records, files, task queue, dependencies, and history.
- [ ] Shared project memory with scoped retrieval and provenance.
- [ ] Agent handoffs and bounded retry/resume behavior.
- [ ] Approval center and audit log.

## Phase 3 — Real provider integrations

- [ ] Provider-neutral runtime interface.
- [ ] Configure one free/local provider path and one optional cloud provider adapter.
- [ ] Server-side secret handling and cost/quota controls.
- [ ] Claude and ChatGPT agent identities only when authenticated execution is connected.
- [ ] No false claim of collaboration: disconnected providers are shown as unavailable.

## Phase 4 — MCP and skills

- [ ] MCP resources for project summary, files, tasks, and memory.
- [ ] MCP tools for proposing edits, creating tasks, and reporting results.
- [ ] Per-client authorization, revocation, and audit.
- [ ] Skill registry, provenance checks, permission manifests, sandboxed execution.

## Phase 5 — Optional production modules

- [ ] Roblox marketing and ads planning.
- [ ] Thumbnail and asset studio.
- [ ] Video editing workflow integrations.
- [ ] Research, competitor analysis, and analytics.
- [ ] Optional Agent Office view, removable and subordinate to Live Workspace.

## Release gates

Do not call a phase complete until tests pass and the user can verify it in a desktop browser. Do not merge unfinished work to the default branch.