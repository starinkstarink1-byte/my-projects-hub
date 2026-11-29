import test from "node:test";
import assert from "node:assert/strict";
import { createJarvisServer } from "../server.mjs";

async function withServer(options, run) {
  const server = createJarvisServer({ logger: { warn() {}, error() {} }, ...options });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await run(\`http://127.0.0.1:\${address.port}\`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test("health reports API readiness without exposing secrets", async () => {
  await withServer({ env: {} }, async (base) => {
    const response = await fetch(base + "/api/health");
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.modelConfigured, false);
    assert.equal("apiKey" in body, false);
  });
});

test("cloud binding requires a long access token", () => {
  assert.throws(
    () => createJarvisServer({ env: { JARVIS_HOST: "0.0.0.0" } }),
    /JARVIS_ACCESS_TOKEN/
  );
});

test("chat rejects unauthenticated requests when access token is enabled", async () => {
  await withServer({ env: { JARVIS_ACCESS_TOKEN: "x".repeat(40) } }, async (base) => {
    const response = await fetch(base + "/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Salut" }] }),
    });
    assert.equal(response.status, 401);
  });
});

test("chat calls the configured OpenAI-compatible provider server-side", async () => {
  let request;
  await withServer({
    env: {
      JARVIS_MODEL_BASE_URL: "https://provider.invalid/v1/chat/completions",
      JARVIS_MODEL_API_KEY: "server-secret",
      JARVIS_MODEL_NAME: "test-model",
    },
    fetchImpl: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({
        model: "test-model",
        choices: [{ message: { content: "Bonjour. Je suis prêt." } }],
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  }, async (base) => {
    const response = await fetch(base + "/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Salut JARVIS" }] }),
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.answer, "Bonjour. Je suis prêt.");
    assert.equal(request.options.headers.authorization, "Bearer server-secret");
    assert.equal(request.options.method, "POST");
  });
});

test("chat explains when no provider has been configured", async () => {
  await withServer({ env: {} }, async (base) => {
    const response = await fetch(base + "/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Salut" }] }),
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, "model_not_configured");
  });
});
