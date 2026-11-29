import { describe, expect, it } from "vitest";
import { handleJarvisRequest, type Env } from "./cloudflare-worker.js";

const assets = { fetch: async () => new Response("app") };

describe("Cloudflare edge runtime", () => {
  it("exposes provider readiness without secrets", async () => {
    const env = { ASSETS: assets, GROQ_API_KEY: "hidden" } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/api/health"), env);
    const body = await response.text();
    expect(response.status).toBe(200);
    expect(body).toContain('"groq":true');
    expect(body).not.toContain("hidden");
  });

  it("requires an owner access token before chat", async () => {
    const env = { ASSETS: assets, GROQ_API_KEY: "hidden" } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }) }), env);
    expect(response.status).toBe(503);
  });

  it("rejects incorrect access tokens", async () => {
    const env = { ASSETS: assets, JARVIS_ACCESS_TOKEN: "owner-secret" } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/api/chat", { method: "POST", headers: { authorization: "Bearer wrong" }, body: "{}" }), env);
    expect(response.status).toBe(401);
  });

  it("falls back from Groq to native Gemini after a temporary error", async () => {
    const urls: string[] = [];
    let googleAuth = "";
    const env = { ASSETS: assets, JARVIS_ACCESS_TOKEN: "owner-secret", GROQ_API_KEY: "g", GOOGLE_GEMINI_API_KEY: "gg" } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/api/chat", {
      method: "POST", headers: { authorization: "Bearer owner-secret", "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Bonjour" }] })
    }), env, async (url, init) => {
      urls.push(String(url));
      if (String(url).includes("groq")) return new Response("busy", { status: 429 });
      googleAuth = new Headers(init?.headers).get("x-goog-api-key") || "";
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Bonjour de Gemini" }] } }] }), { status: 200 });
    });
    expect(response.status).toBe(200);
    expect((await response.json() as { provider: string }).provider).toBe("google");
    expect(urls).toHaveLength(2);
    expect(urls[1]).toContain(":generateContent");
    expect(googleAuth).toBe("gg");
  });

  it("serves the built web assets for application routes", async () => {
    const env = { ASSETS: { fetch: async () => new Response("react app") } } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/"), env);
    expect(await response.text()).toBe("react app");
  });
});
