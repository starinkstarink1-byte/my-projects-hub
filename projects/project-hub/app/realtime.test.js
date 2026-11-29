import test from "node:test";
import assert from "node:assert/strict";
import { LiveWorkspaceConnection } from "./realtime.js";

class FakeWebSocket extends EventTarget {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  readyState = FakeWebSocket.CONNECTING;
  constructor(url) { super(); this.url = url; FakeWebSocket.last = this; }
  open() { this.readyState = FakeWebSocket.OPEN; this.dispatchEvent(new Event("open")); }
  sendMessage(data) { this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify(data) })); }
  close(code = 1000) { this.readyState = FakeWebSocket.CLOSED; const event = new Event("close"); Object.defineProperty(event, "code", { value: code }); this.dispatchEvent(event); }
}

test("requires an explicit websocket gateway URL", () => {
  assert.throws(() => new LiveWorkspaceConnection({ url: "https://example.com", WebSocketImpl: FakeWebSocket }), /ws:\/\//);
});

test("reports connected only after the socket opens", () => {
  const connection = new LiveWorkspaceConnection({ url: "wss://gateway.example.test/events", WebSocketImpl: FakeWebSocket });
  const states = [];
  connection.addEventListener("connection-state", event => states.push(event.detail.state));
  connection.connect();
  assert.equal(connection.state, "connecting");
  FakeWebSocket.last.open();
  assert.equal(connection.state, "connected");
  assert.deepEqual(states, ["connecting", "connected"]);
  connection.close();
  assert.equal(connection.state, "offline");
});

test("forwards valid agent events and rejects malformed messages", () => {
  const connection = new LiveWorkspaceConnection({ url: "ws://localhost/events", WebSocketImpl: FakeWebSocket });
  let received = 0;
  let rejected = 0;
  connection.addEventListener("workspace-event", () => received++);
  connection.addEventListener("protocol-error", () => rejected++);
  connection.connect();
  FakeWebSocket.last.open();
  FakeWebSocket.last.sendMessage({ id: "evt-1", type: "agent.presence", projectId: "p1", occurredAt: new Date().toISOString(), actor: { agentId: "claude" }, state: "working" });
  FakeWebSocket.last.sendMessage({ type: "pretend" });
  assert.equal(received, 1);
  assert.equal(rejected, 1);
  connection.close();
});
