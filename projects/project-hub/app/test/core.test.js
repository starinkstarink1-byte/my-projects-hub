import test from "node:test";
import assert from "node:assert/strict";
import {
  claimNextTask, isPresenceStale, stableAgentIdentity,
  transitionTask, validateWorkspaceEvent
} from "../core.js";

const event = (overrides = {}) => ({
  id: "evt-1", type: "agent.presence", projectId: "project-1",
  occurredAt: "2026-11-29T06:00:00.000Z", actor: { agentId: "claude" }, state: "working",
  ...overrides
});

test("validates a real agent presence event", () => {
  assert.equal(validateWorkspaceEvent(event()).state, "working");
});
test("rejects unknown event types and missing actors", () => {
  assert.throws(() => validateWorkspaceEvent(event({ type: "fake.cursor" })), /Unsupported/);
  assert.throws(() => validateWorkspaceEvent(event({ actor: null })), /actor/);
});
test("cursor event requires real document selection coordinates", () => {
  const cursor = event({ type: "agent.cursor", documentId: "readme", selection: { anchor: 2, head: 8 } });
  assert.equal(validateWorkspaceEvent(cursor).selection.head, 8);
  assert.throws(() => validateWorkspaceEvent({ ...cursor, selection: { anchor: -1, head: 0 } }), /negative/);
});
test("stable agent identity is independent of task", () => {
  const first = stableAgentIdentity({ id: "claude", name: "Claude", color: "#e58a70" });
  const second = stableAgentIdentity({ id: "claude", name: "Claude", color: "#e58a70" });
  assert.deepEqual(first, second);
});
test("presence expires after the configured heartbeat timeout", () => {
  assert.equal(isPresenceStale(1000, 31001, 30000), true);
  assert.equal(isPresenceStale(1000, 2000, 30000), false);
});
test("task moves through allowed states", () => {
  const running = transitionTask({ id: "t1", state: "queued" }, "running");
  assert.equal(running.state, "running");
  assert.throws(() => transitionTask(running, "awaiting_approval"), /approvalId/);
  assert.throws(() => transitionTask(running, "blocked"), /blocker/);
  assert.equal(transitionTask(running, "awaiting_approval", { approvalId: "a1" }).state, "awaiting_approval");
});
test("completed and cancelled tasks are terminal", () => {
  assert.throws(() => transitionTask({ id: "t1", state: "completed" }, "queued"), /Invalid task transition/);
  assert.throws(() => transitionTask({ id: "t1", state: "cancelled" }, "running"), /Invalid task transition/);
});
test("queue claims highest priority eligible task for an agent", () => {
  const tasks = [
    { id: "low", state: "queued", assignee: "claude", priority: 1 },
    { id: "high", state: "queued", assignee: "claude", priority: 9 },
    { id: "blocked-dependency", state: "queued", assignee: "claude", priority: 20, dependencies: ["not-done"] },
    { id: "other-agent", state: "queued", assignee: "chatgpt", priority: 50 }
  ];
  const claimed = claimNextTask(tasks, "claude");
  assert.equal(claimed.id, "high");
  assert.equal(claimed.state, "running");
  assert.equal(claimNextTask(tasks, "gemini"), null);
});
test("queue allows any-agent tasks only when dependencies are complete", () => {
  const tasks = [
    { id: "dep", state: "completed" },
    { id: "next", state: "queued", assignee: "any", dependencies: ["dep"] }
  ];
  assert.equal(claimNextTask(tasks, "chatgpt").id, "next");
});