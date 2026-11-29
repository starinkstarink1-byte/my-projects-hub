import { describe, expect, it } from "vitest";
import { generate, handleJarvisRequest, type Env } from "./cloudflare-worker.js";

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

  it("requires an owner access token before private API calls", async () => {
    const env = { ASSETS: assets, GROQ_API_KEY: "hidden" } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/api/chat", { method: "POST", body: "{}" }), env);
    expect(response.status).toBe(503);
  });

  it("creates a persistent HttpOnly owner session cookie", async () => {
    const env = { ASSETS: assets, JARVIS_ACCESS_TOKEN: "owner-secret" } as unknown as Env;
    const login = await handleJarvisRequest(new Request("https://jarvis.test/api/auth/session", {
      method: "POST", headers: { authorization: "Bearer owner-secret" }
    }), env);
    expect(login.status).toBe(200);
    const setCookie = login.headers.get("set-cookie") || "";
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
    expect(setCookie).toContain("SameSite=Lax");
    const cookie = setCookie.split(";")[0] ?? "";
    const session = await handleJarvisRequest(new Request("https://jarvis.test/api/auth/session", { headers: { cookie } }), env);
    expect(session.status).toBe(200);
    expect(await session.json()).toEqual({ authenticated: true });
    const logout = await handleJarvisRequest(new Request("https://jarvis.test/api/auth/session", { method: "DELETE", headers: { cookie } }), env);
    expect(logout.headers.get("set-cookie")).toContain("Max-Age=0");
  });
  it("rejects incorrect access tokens before database access", async () => {
    const env = { ASSETS: assets, JARVIS_ACCESS_TOKEN: "owner-secret" } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/api/chat", { method: "POST", headers: { authorization: "Bearer wrong" }, body: "{}" }), env);
    expect(response.status).toBe(401);
  });

  it("falls back from Groq to native Gemini after a temporary error", async () => {
    const urls: string[] = [];
    let googleAuth = "";
    const env = { GROQ_API_KEY: "g", GOOGLE_GEMINI_API_KEY: "gg", JARVIS_DEFAULT_PROVIDER: "groq" } as unknown as Env;
    const result = await generate([{ role: "user", content: "Bonjour" }], env, async (url, init) => {
      urls.push(String(url));
      if (String(url).includes("groq")) return new Response("busy", { status: 429 });
      googleAuth = new Headers(init?.headers).get("x-goog-api-key") || "";
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Bonjour de Gemini" }] } }] }), { status: 200 });
    });
    expect(result.provider).toBe("google");
    expect(result.answer).toBe("Bonjour de Gemini");
    expect(urls).toHaveLength(2);
    expect(urls[1]).toContain(":generateContent");
    expect(googleAuth).toBe("gg");
  });

  it("uses English-only instructions and saved school context", async () => {
    let sentBody: { messages?: Array<{ role: string; content: string }> } | undefined;
    const env = { GROQ_API_KEY: "g", JARVIS_DEFAULT_PROVIDER: "groq" } as unknown as Env;
    await generate([{ role: "user", content: "What homework do I have?" }], env, async (_url, init) => {
      sentBody = JSON.parse(String(init?.body)) as typeof sentBody;
      return new Response(JSON.stringify({ choices: [{ message: { content: "You have one assignment." } }] }), { status: 200 });
    }, "My school is North High", "HOMEWORK | Biology worksheet | due 2026-12-02");
    const system = sentBody?.messages?.find(message => message.role === "system")?.content || "";
    expect(system).toContain("ALWAYS reply in English");
    expect(system).toContain("Never invent a class timetable");
    expect(system).toContain("Biology worksheet");
    expect(system).toContain("2026-12-02");
  });
  it("uses Gemini Search for research and returns grounded source links", async () => {
    let requestedTools: unknown;
    const env = { GROQ_API_KEY: "g", GOOGLE_GEMINI_API_KEY: "gg", JARVIS_DEFAULT_PROVIDER: "groq" } as unknown as Env;
    const result = await generate([{ role: "user", content: "Research the latest Meta Quest statistics" }], env, async (url, init) => {
      expect(String(url)).toContain("generativelanguage.googleapis.com");
      const body = JSON.parse(String(init?.body)) as { tools?: unknown };
      requestedTools = body.tools;
      return new Response(JSON.stringify({
        candidates: [{
          content: { parts: [{ text: "Here is the latest research." }] },
          groundingMetadata: { groundingChunks: [{ web: { uri: "https://example.com/report", title: "Example report" } }] }
        }]
      }), { status: 200 });
    });
    expect(requestedTools).toEqual([{ googleSearch: {} }]);
    expect(result.provider).toBe("google");
    expect(result.answer).toContain("Example report");
    expect(result.answer).toContain("https://example.com/report");
  });
  it("labels Groq fallback when Gemini Search is unavailable", async () => {
    const env = { GROQ_API_KEY: "g", GOOGLE_GEMINI_API_KEY: "gg", JARVIS_DEFAULT_PROVIDER: "groq" } as unknown as Env;
    let calls = 0;
    const result = await generate([{ role: "user", content: "Research the latest headset statistics" }], env, async (_url, init) => {
      calls += 1;
      if (calls === 1) return new Response(JSON.stringify({ error: { message: "Search not enabled" } }), { status: 403 });
      return new Response(JSON.stringify({ choices: [{ message: { content: "Fallback summary." } }] }), { status: 200 });
    });
    expect(result.provider).toBe("groq");
    expect(result.answer).toContain("Gemini HTTP 403");
    expect(result.answer).toContain("not web-grounded");
  });
  it("serves the built web assets for application routes", async () => {
    const env = { ASSETS: { fetch: async () => new Response("react app") } } as unknown as Env;
    const response = await handleJarvisRequest(new Request("https://jarvis.test/"), env);
    expect(await response.text()).toBe("react app");
  });
});
