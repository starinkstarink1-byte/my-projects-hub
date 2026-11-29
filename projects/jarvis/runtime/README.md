# JARVIS — server runtime (M1)

This is the first server-side vertical slice. It serves the existing desktop prototype and exposes a small JSON API. It is intentionally dependency-free (Node.js 20+), so it can be run on a local machine or a compatible cloud Node host.

## Run locally

\`\`\`bash
node projects/jarvis/runtime/server.mjs
\`\`\`

Open http://127.0.0.1:8787. The health endpoint is http://127.0.0.1:8787/api/health.

## Configure a model provider

The API accepts any OpenAI-compatible chat-completions endpoint. Configure these variables in the hosting provider's secret/environment settings (never in the browser or Git):

- \`JARVIS_MODEL_BASE_URL\` — full chat-completions URL.
- \`JARVIS_MODEL_API_KEY\` — provider secret.
- \`JARVIS_MODEL_NAME\` — model identifier.
- \`JARVIS_ACCESS_TOKEN\` — random secret of at least 32 characters when binding publicly.
- \`JARVIS_HOST\` — defaults to \`127.0.0.1\`; use \`0.0.0.0\` only behind HTTPS and with the access token configured.
- \`PORT\` or \`JARVIS_PORT\` — defaults to 8787.

Example provider configuration (Groq-compatible API):

\`\`\`text
JARVIS_MODEL_BASE_URL=https://api.groq.com/openai/v1/chat/completions
JARVIS_MODEL_NAME=your-selected-model-id
JARVIS_MODEL_API_KEY=set-this-in-your-host-secret-manager
\`\`\`

The server keeps the provider key on the server and sends it only to the configured model endpoint. The browser never receives it. Do not commit actual values.

## API

- \`GET /api/health\` — reports runtime status and whether a provider is configured; never returns secret values.
- \`POST /api/chat\` — accepts 1–20 user/assistant messages. If \`JARVIS_ACCESS_TOKEN\` is configured, it requires \`Authorization: Bearer <token>\`. Calls the configured OpenAI-compatible provider with a 30-second timeout.
- The chat route returns a clear 503 response until a provider is configured. It does not fake an AI answer.

## Tests

\`\`\`bash
node --test projects/jarvis/runtime/tests/server.test.mjs
node projects/jarvis/prototype/tests/smoke.mjs
\`\`\`

## Deployment status

No cloud service has been provisioned by this change. Before public deployment, add HTTPS, a secret manager, a persistent database, owner authentication, rate limiting, monitoring, and backups. This first runtime is a foundation, not yet a production-ready public assistant. Keep it private until those controls exist.
