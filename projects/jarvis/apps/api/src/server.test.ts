import { describe, expect, it } from "vitest";
import { buildServer } from "./server.js";

describe("JARVIS API", () => {
  it("reports provider availability without exposing secrets", async () => {
    const app = buildServer({ env: { GROQ_API_KEY: "never-return-this" } });
    const response = await app.inject({ method: "GET", url: "/api/health" });
    expect(response.statusCode).toBe(200);
    expect(response.json().providers.groq).toBe(true);
    expect(response.body).not.toContain("never-return-this");
    await app.close();
  });

  it("rejects malformed chat payloads", async () => {
    const app = buildServer({ env: {} });
    const response = await app.inject({ method: "POST", url: "/api/chat", payload: { messages: [] } });
    expect(response.statusCode).toBe(400);
    await app.close();
  });

  it("returns a truthful 503 when no model is configured", async () => {
    const app = buildServer({ env: {} });
    const response = await app.inject({ method: "POST", url: "/api/chat", payload: { messages: [{ role: "user", content: "Bonjour" }] } });
    expect(response.statusCode).toBe(503);
    expect(response.json().error).toBe("provider_not_configured");
    await app.close();
  });

  it("uses the configured Groq endpoint and keeps its key server-side", async () => {
    let seenAuthorization = "";
    const app = buildServer({
      env: { GROQ_API_KEY: "test-secret", GROQ_MODEL: "test-model" },
      fetcher: async (_url, init) => {
        seenAuthorization = new Headers(init?.headers).get("authorization") || "";
        return new Response(JSON.stringify({ model: "test-model", choices: [{ message: { content: "Bonjour, je suis JARVIS." } }] }), { status: 200 });
      }
    });
    const response = await app.inject({ method: "POST", url: "/api/chat", payload: { messages: [{ role: "user", content: "Bonjour" }] } });
    expect(response.statusCode).toBe(200);
    expect(response.json().answer).toContain("JARVIS");
    expect(response.json().provider).toBe("groq");
    expect(seenAuthorization).toBe("Bearer test-secret");
    await app.close();
  });

  it("falls back to native Google Gemini when Groq is temporarily unavailable", async () => {
    const seen: string[] = [];
    let googleAuth = "";
    const app = buildServer({
      env: { GROQ_API_KEY: "groq-secret", GOOGLE_GEMINI_API_KEY: "google-secret", JARVIS_DEFAULT_PROVIDER: "groq" },
      fetcher: async (url, init) => {
        seen.push(String(url));
        if (String(url).includes("groq")) return new Response("busy", { status: 429 });
        googleAuth = new Headers(init?.headers).get("x-goog-api-key") || "";
        return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Réponse Gemini." }] } }] }), { status: 200 });
      }
    });
    const response = await app.inject({ method: "POST", url: "/api/chat", payload: { messages: [{ role: "user", content: "Test" }] } });
    expect(response.statusCode).toBe(200);
    expect(response.json().provider).toBe("google");
    expect(seen).toHaveLength(2);
    expect(seen[1]).toContain(":generateContent");
    expect(googleAuth).toBe("google-secret");
    await app.close();
  });
});
