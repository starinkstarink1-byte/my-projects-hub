import { validateWorkspaceEvent, transitionTask, claimNextTask, isPresenceStale, stableAgentIdentity } from "./core.js";
import { LiveWorkspaceConnection } from "./realtime.js";

// The UI intentionally shows no live activity until authenticated adapters emit real events.
(() => {
  const fileButtons = document.querySelectorAll(".file-row");
  const tab = document.querySelector(".active-tab");
  const heading = document.querySelector(".document-kicker");
  const specTitle = document.querySelector(".document-placeholder h2");
  const specText = document.querySelector(".document-placeholder > p");
  const fileSummaries = {
    "PRODUCT_SPEC.md": ["PROJECT HUB / PRODUCT SPECIFICATION", "The workspace is the product.", "The Live Workspace is the home screen — not a secondary tab. Its job is to make real collaboration visible, understandable and trustworthy."],
    "ARCHITECTURE.md": ["PROJECT HUB / SYSTEM ARCHITECTURE", "Events, not animations.", "The editor, orchestrator, provider adapters and UI publish typed events. The interface reflects real system state and never invents agent activity."],
    "LIVE_WORKSPACE_EVENTS.md": ["PROJECT HUB / EVENT CONTRACT", "Every cursor has a source.", "Presence, cursor updates, document edits and task progress are separate event types. A connected heartbeat does not prove that an agent is working."],
    "ROADMAP.md": ["PROJECT HUB / IMPLEMENTATION ROADMAP", "Build the real thing, in layers.", "The first milestone is a usable desktop workspace shell, followed by a realtime event gateway, actual agent sessions and durable project memory."],
    "AGENTS.md": ["PROJECT HUB / COLLABORATION RULES", "Agents work until the task is done.", "Agents continue through eligible queued work, but must pause for approval, report blockers, respect cancellation and never fabricate progress."]
  };
  fileButtons.forEach(button => button.addEventListener("click", () => {
    fileButtons.forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
    const summary = fileSummaries[button.dataset.file];
    if (!summary || !tab || !heading || !specTitle || !specText) return;
    tab.firstChild.textContent = button.dataset.file + " ";
    heading.textContent = summary[0];
    specTitle.textContent = summary[1];
    specText.textContent = summary[2];
  }));

  window.ProjectHub = Object.assign(window.ProjectHub || {}, {
    validateWorkspaceEvent, transitionTask, claimNextTask, isPresenceStale, stableAgentIdentity,
    handleRealtimeEvent(event) {
      validateWorkspaceEvent(event);
      window.dispatchEvent(new CustomEvent("projecthub:realtime-event", { detail: event }));
    }
  });
})();

// A gateway URL is deliberately opt-in. Without a configured gateway, agents stay offline.
const gatewayUrl = document.querySelector('meta[name="projecthub-gateway"]')?.content?.trim();
if (gatewayUrl) {
  const connection = new LiveWorkspaceConnection({ url: gatewayUrl });
  const connectionLabel = document.querySelector(".sync-state");
  const activityPanel = document.querySelector(".activity-panel");

  connection.addEventListener("connection-state", event => {
    if (connectionLabel) connectionLabel.innerHTML = `<i></i> Gateway · ${event.detail.state}`;
  });

  connection.addEventListener("workspace-event", event => {
    const item = event.detail;
    if (item.type === "agent.presence") {
      const id = item.actor.agentId.toLowerCase();
      const card = [...document.querySelectorAll(".agent-card")].find(node =>
        node.querySelector(".agent-info strong")?.textContent.toLowerCase() === id
      );
      if (card) {
        const state = card.querySelector(".agent-state");
        const dot = card.querySelector(".presence-dot");
        if (state) state.textContent = item.state;
        if (dot) dot.className = `presence-dot ${item.state === "working" || item.state === "online" ? "online" : "offline"}`;
      }
    }

    // Keep every real event. The previous implementation replaced the empty state
    // once, then kept targeting the detached node, silently dropping later events.
    if (activityPanel) {
      const placeholder = activityPanel.querySelector(".empty-activity");
      if (placeholder) placeholder.remove();

      let list = activityPanel.querySelector(".activity-events");
      if (!list) {
        list = document.createElement("div");
        list.className = "activity-events";
        list.setAttribute("aria-live", "polite");
        list.setAttribute("aria-relevant", "additions");
        activityPanel.append(list);
      }

      const row = document.createElement("div");
      row.className = "empty-activity";
      const symbol = document.createElement("span");
      symbol.className = "activity-symbol";
      symbol.textContent = "↳";
      const details = document.createElement("div");
      const title = document.createElement("strong");
      const description = document.createElement("p");
      const who = item.actor?.agentId ?? "Workspace";
      title.textContent = who + " · " + item.type.replaceAll(".", " ");
      description.textContent = new Date(item.occurredAt).toLocaleTimeString();
      details.append(title, description);
      row.append(symbol, details);
      list.prepend(row);
    }
  });

  connection.addEventListener("connection-error", event => {
    console.warn("Project Hub gateway connection issue", event.detail);
  });
  connection.connect();
  window.addEventListener("pagehide", () => connection.close(), { once: true });
  window.ProjectHub.connection = connection;
}
