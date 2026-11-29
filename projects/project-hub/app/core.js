export const EVENT_TYPES = Object.freeze([
  "agent.presence", "agent.cursor", "document.changed", "task.updated",
  "task.handoff", "approval.requested", "agent.error"
]);

export const TASK_STATES = Object.freeze([
  "queued", "running", "blocked", "awaiting_approval", "completed", "failed", "cancelled"
]);

const transitions = Object.freeze({
  queued: ["running", "cancelled"],
  running: ["queued", "blocked", "awaiting_approval", "completed", "failed", "cancelled"],
  blocked: ["queued", "cancelled"],
  awaiting_approval: ["running", "cancelled"],
  failed: ["queued", "cancelled"],
  completed: [],
  cancelled: []
});

export function validateWorkspaceEvent(event) {
  if (!event || typeof event !== "object" || Array.isArray(event)) throw new TypeError("Event must be an object");
  for (const key of ["id", "type", "projectId", "occurredAt"]) {
    if (typeof event[key] !== "string" || !event[key].trim()) throw new TypeError(`Event ${key} is required`);
  }
  if (!EVENT_TYPES.includes(event.type)) throw new TypeError("Unsupported event type");
  if (Number.isNaN(Date.parse(event.occurredAt))) throw new TypeError("Event occurredAt must be an ISO-compatible date");
  if (event.type !== "agent.error" && (!event.actor || typeof event.actor.agentId !== "string" || !event.actor.agentId.trim())) {
    throw new TypeError("Agent actor is required for this event type");
  }
  if (event.type === "agent.cursor") {
    if (typeof event.documentId !== "string" || !event.selection || !Number.isInteger(event.selection.anchor) || !Number.isInteger(event.selection.head)) {
      throw new TypeError("Cursor events require documentId and integer anchor/head positions");
    }
    if (event.selection.anchor < 0 || event.selection.head < 0) throw new RangeError("Cursor positions cannot be negative");
  }
  if (event.type === "agent.presence" && !["online", "offline", "idle", "working", "blocked", "awaiting_approval"].includes(event.state)) {
    throw new TypeError("Invalid agent presence state");
  }
  return event;
}

export function transitionTask(task, nextState, details = {}) {
  if (!task || typeof task.id !== "string" || !TASK_STATES.includes(task.state)) throw new TypeError("Invalid task");
  if (!TASK_STATES.includes(nextState)) throw new TypeError("Invalid next task state");
  if (!transitions[task.state].includes(nextState)) throw new Error(`Invalid task transition: ${task.state} -> ${nextState}`);
  if (nextState === "awaiting_approval" && !details.approvalId) throw new Error("An approvalId is required before awaiting approval");
  if (nextState === "blocked" && !details.blocker) throw new Error("A blocker description is required");
  return { ...task, ...details, state: nextState, updatedAt: details.updatedAt ?? new Date().toISOString() };
}

export function claimNextTask(tasks, agentId) {
  if (!Array.isArray(tasks) || typeof agentId !== "string" || !agentId.trim()) throw new TypeError("Tasks and agentId are required");
  const completed = new Set(tasks.filter(task => task.state === "completed").map(task => task.id));
  const eligible = tasks
    .filter(task => task.state === "queued" && (task.assignee === agentId || task.assignee === "any"))
    .filter(task => (task.dependencies ?? []).every(id => completed.has(id)))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")));
  if (!eligible.length) return null;
  const task = eligible[0];
  return transitionTask(task, "running", { claimedBy: agentId });
}

export function isPresenceStale(lastSeenAt, now = Date.now(), timeoutMs = 30000) {
  const lastSeen = typeof lastSeenAt === "number" ? lastSeenAt : Date.parse(lastSeenAt);
  if (!Number.isFinite(lastSeen) || !Number.isFinite(now) || timeoutMs < 0) return true;
  return now - lastSeen > timeoutMs;
}

export function stableAgentIdentity(agent) {
  if (!agent || typeof agent.id !== "string" || !agent.id.trim()) throw new TypeError("Agent id is required");
  return Object.freeze({ id: agent.id, name: String(agent.name ?? agent.id), color: String(agent.color ?? "#9bbf77") });
}