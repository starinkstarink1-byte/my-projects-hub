# Live Workspace — Event Contract

The UI renders only events emitted by a real editor, agent runtime, provider adapter, or orchestrator.

## Common event envelope

Every event includes:
- eventId: unique identifier.
- projectId: project scope.
- agentId: stable agent identity, or null for user/system events.
- occurredAt: UTC timestamp.
- source: editor, agent-runtime, orchestrator, provider, or user.
- correlationId: task/run identifier when applicable.

## Durable events

task.created, task.claimed, task.progress, task.handoff, task.blocked, task.approval_required, task.completed, task.cancelled, agent.connected, agent.disconnected, agent.tool_started, agent.tool_finished, document.opened, document.changed, document.saved, test.started, test.finished, artifact.created, memory.updated.

Durable events belong in the event log and can be replayed to reconstruct the activity timeline.

## Ephemeral realtime messages

- presence.heartbeat: agent is connected; does not imply active work.
- cursor.updated: actual editor anchor/head positions.
- selection.updated: actual selected range.
- typing.started / typing.stopped: emitted only from actual editor input operations.

Ephemeral messages are not proof of task progress. They expire after disconnect or heartbeat TTL.

## Agent states

- offline: no active connection.
- connecting: establishing provider/runtime session.
- working: has a claimed task and is actively executing.
- waiting_approval: paused at an approval gate.
- blocked: cannot proceed; reason shown.
- idle: connected, but no eligible task exists.
- error: execution failed; retry policy and error summary shown.
- completed: most recent task completed; may claim another queued task.

The agent rail shows one persistent identity/cursor per agent. When an agent is not in an editor, show its real tool/task activity rather than moving its cursor arbitrarily.

## Cursor correctness

- Cursor updates are document-relative and version-aware.
- Use editor-native decorations; never synthesize cursor paths.
- Resolve concurrent edits with CRDT/OT or a documented optimistic-concurrency strategy.
- Expire cursor positions on disconnect or stale heartbeat.
- Show agent name and icon alongside color for accessibility.