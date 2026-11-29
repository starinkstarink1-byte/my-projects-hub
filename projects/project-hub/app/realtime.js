import { validateWorkspaceEvent } from "./core.js";

const DEFAULT_RETRY = Object.freeze({ attempts: 5, baseDelayMs: 500, maxDelayMs: 8000 });

/**
 * Connects the workspace UI to an actual agent event gateway.
 * No presence or cursor activity is synthesized by this client.
 */
export class LiveWorkspaceConnection extends EventTarget {
  #socket = null;
  #retryTimer = null;
  #attempt = 0;
  #closedByUser = false;

  constructor({ url, WebSocketImpl = globalThis.WebSocket, retry = {} } = {}) {
    super();
    if (typeof url !== "string" || !/^wss?:\/\//.test(url)) {
      throw new TypeError("A ws:// or wss:// gateway URL is required");
    }
    if (typeof WebSocketImpl !== "function") throw new Error("WebSocket is unavailable in this environment");
    this.url = url;
    this.WebSocketImpl = WebSocketImpl;
    this.retry = { ...DEFAULT_RETRY, ...retry };
  }

  get state() {
    if (this.#closedByUser) return "offline";
    if (!this.#socket) return this.#attempt ? "reconnecting" : "offline";
    if (this.#socket.readyState === this.WebSocketImpl.CONNECTING) return "connecting";
    if (this.#socket.readyState === this.WebSocketImpl.OPEN) return "connected";
    return "reconnecting";
  }

  connect() {
    this.#closedByUser = false;
    this.#clearRetry();
    this.#open();
  }

  close() {
    this.#closedByUser = true;
    this.#clearRetry();
    this.#socket?.close(1000, "User disconnected");
    this.#socket = null;
    this.#emitState("offline");
  }

  #open() {
    if (this.#closedByUser) return;
    let socket;
    try {
      socket = new this.WebSocketImpl(this.url);
    } catch (error) {
      this.#scheduleRetry(error);
      return;
    }
    this.#socket = socket;
    this.#emitState("connecting");

    socket.addEventListener("open", () => {
      if (this.#socket !== socket) return;
      this.#attempt = 0;
      this.#emitState("connected");
    });
    socket.addEventListener("message", message => {
      if (this.#socket !== socket) return;
      try {
        const event = validateWorkspaceEvent(JSON.parse(message.data));
        this.dispatchEvent(new CustomEvent("workspace-event", { detail: event }));
      } catch (error) {
        this.dispatchEvent(new CustomEvent("protocol-error", { detail: error }));
      }
    });
    socket.addEventListener("error", error => {
      this.dispatchEvent(new CustomEvent("connection-error", { detail: error }));
    });
    socket.addEventListener("close", event => {
      if (this.#socket !== socket) return;
      this.#socket = null;
      if (this.#closedByUser) return;
      this.#scheduleRetry(new Error(`Gateway closed (${event.code})`));
    });
  }

  #scheduleRetry(error) {
    this.#socket = null;
    this.#emitState("reconnecting");
    this.dispatchEvent(new CustomEvent("connection-error", { detail: error }));
    if (this.#closedByUser || this.#attempt >= this.retry.attempts) {
      this.#emitState("offline");
      return;
    }
    const delay = Math.min(this.retry.baseDelayMs * (2 ** this.#attempt), this.retry.maxDelayMs);
    this.#attempt += 1;
    this.#retryTimer = setTimeout(() => {
      this.#retryTimer = null;
      this.#open();
    }, delay);
  }

  #clearRetry() {
    if (this.#retryTimer !== null) clearTimeout(this.#retryTimer);
    this.#retryTimer = null;
  }

  #emitState(state) {
    this.dispatchEvent(new CustomEvent("connection-state", { detail: { state, attempt: this.#attempt } }));
  }
}
