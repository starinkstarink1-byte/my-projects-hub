// Project Hub UI foundation. This shell intentionally shows no live agent activity
// until a real provider/runtime connection emits authenticated workspace events.
(function () {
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
  fileButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      fileButtons.forEach(function (item) { item.classList.remove("selected"); });
      button.classList.add("selected");
      const name = button.getAttribute("data-file");
      const summary = fileSummaries[name];
      if (!summary) return;
      tab.firstChild.textContent = name + " ";
      heading.textContent = summary[0];
      specTitle.textContent = summary[1];
      specText.textContent = summary[2];
    });
  });

  // Future realtime adapter contract. A server connection will call this with
  // events produced by real editor/provider activity; this shell does not fake them.
  window.ProjectHub = window.ProjectHub || {};
  window.ProjectHub.handleRealtimeEvent = function (event) {
    if (!event || typeof event.type !== "string" || !event.projectId || !event.occurredAt) {
      throw new TypeError("Invalid Project Hub realtime event");
    }
    window.dispatchEvent(new CustomEvent("projecthub:realtime-event", { detail: event }));
  };
})();