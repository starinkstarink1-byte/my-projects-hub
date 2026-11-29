# Project Hub

Project Hub is a multi-project workspace for coordinating AI agents. Its primary experience is a persistent **Live Workspace** where a person can see real agent activity, edits, file ownership, and handoffs as they happen.

## Product priorities

1. **Live Workspace (core):** project files, one persistent identity/cursor per agent, live edits, selections, presence, activity timeline, and truthful states.
2. **Shared Project Memory:** durable requirements, decisions, architecture, technical notes, and handoffs; retrieve only relevant context.
3. **Agent Orchestration:** durable task queue, dependencies, agent-to-agent handoffs, retries, approvals, and cancellation.
4. **Master Prompt Studio:** import, structure, version, compare, and improve prompts without losing the original.
5. **MCP and Skills:** expose authorized resources/tools to compatible clients; install and manage vetted skills.
6. **Optional Agent Office:** a playful office view, secondary and removable; never the default workspace.
7. **Optional production modules:** thumbnails, Roblox ads strategy, social content, video workflows, market research, analytics, and QA.

## Non-negotiable principles

- **Real activity only:** cursors and activity indicators come from actual editor, tool, or agent events. Never simulate work.
- **One cursor per agent:** stable identity and color per agent, independent of task.
- **Persistent work, honest states:** an agent continues its assigned task until completion, explicit stop/cancel, required approval, unrecoverable error, or a reported blocker. It must not spin pointlessly after its queue is empty or pretend to work while disconnected.
- **Human control:** publishing, spending, destructive changes, external messages, and other high-impact actions require approval.
- **Provider independent:** model providers are adapters, not hard-coded product dependencies.
- **Cost transparent:** paid APIs disabled by default, with visible budgets, quotas, and usage.
- **Desktop/web first:** optimize the first release for desktop browsers.

## Start here

- [Product specification](PRODUCT_SPEC.md)
- [Architecture](ARCHITECTURE.md)
- [Live Workspace event contract](LIVE_WORKSPACE_EVENTS.md)
- [Roadmap](ROADMAP.md)
- [Agent collaboration rules](AGENTS.md)

This folder is the product source of truth. Keep decisions and implementation notes here.