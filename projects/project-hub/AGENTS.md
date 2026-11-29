# Agent Collaboration Protocol

## Roles

- **ChatGPT:** product/technical architecture, task decomposition, code review, integration planning, and verification.
- **Claude:** primary implementation partner when a real Claude session/API is connected; code, tests, refactors, and implementation reports.
- **Other agents:** research, design, image generation, QA, marketing, or analytics only when the corresponding provider/tool is actually connected.

Roles are defaults, not hard-coded restrictions. Any configured agent may take a task it is qualified and authorized to perform.

## Shared work rules

1. Read this folder and relevant project memory before changing code.
2. Claim a task before editing; report files and acceptance criteria.
3. Use a separate branch or isolated worktree for conflicting code changes. Never assume two agents can safely write the same file concurrently.
4. Emit cursor events only from real editor activity. File-level work without editor coordinates is represented in the activity feed.
5. Commit focused changes with descriptive messages.
6. Run relevant tests and report exact commands/results; never claim tests passed if they were not run.
7. Hand off with summary, changed files, commit/branch, test evidence, remaining risks, and next task.
8. Do not merge to the default branch without explicit user authorization.

## Long-running work policy

An agent should keep progressing through its assigned task and then claim the next eligible queued task if configured to do so. It must not terminate a run merely because one intermediate step finished. It must honestly stop or wait when the queue is empty, approval is needed, the user pauses/cancels, credentials are unavailable, a budget/quota limit is reached, or an unrecoverable blocker occurs.

No infinite loops, fabricated progress, or hidden spending. The user always has a visible stop control and can inspect each agent's actual activity.