export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  GOOGLE_GEMINI_API_KEY?: string;
  GOOGLE_GEMINI_MODEL?: string;
  JARVIS_DEFAULT_PROVIDER?: "groq" | "google";
  JARVIS_ACCESS_TOKEN?: string;
}

type Message = { role: "user" | "assistant"; content: string };
type Provider = "groq" | "google";

const json = (payload: unknown, status = 200) => new Response(JSON.stringify(payload), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer"
  }
});

function candidates(env: Env) {
  const googleFirst = env.JARVIS_DEFAULT_PROVIDER === "google";
  const groq = env.GROQ_API_KEY ? [{ provider: "groq" as const, key: env.GROQ_API_KEY, model: env.GROQ_MODEL || "openai/gpt-oss-20b" }] : [];
  const google = env.GOOGLE_GEMINI_API_KEY ? [{ provider: "google" as const, key: env.GOOGLE_GEMINI_API_KEY, model: env.GOOGLE_GEMINI_MODEL || "gemini-3.7-flash" }] : [];
  return googleFirst ? [...google, ...groq] : [...groq, ...google];
}

export async function handleJarvisRequest(request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> {
  const url = new URL(request.url);
  if (request.method === "GET" && url.pathname === "/api/health") {
    const options = candidates(env);
    return json({
      status: "ok",
      service: "jarvis-edge",
      providers: { groq: Boolean(env.GROQ_API_KEY), google: Boolean(env.GOOGLE_GEMINI_API_KEY) },
      selectedProvider: options[0]?.provider || null
    });
  }

  if (request.method === "POST" && url.pathname === "/api/chat") {
    if (!env.JARVIS_ACCESS_TOKEN) return json({ error: "access_not_configured", message: "L'accès privé JARVIS n'est pas encore configuré." }, 503);
    if (request.headers.get("authorization") !== "Bearer " + env.JARVIS_ACCESS_TOKEN) {
      return json({ error: "unauthorized", message: "Ajoutez votre clé d'accès JARVIS pour continuer." }, 401);
    }
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 32_000) return json({ error: "payload_too_large" }, 413);
    let body: { messages?: unknown };
    try { body = JSON.parse(raw) as { messages?: unknown }; }
    catch { return json({ error: "invalid_json" }, 400); }
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 20) {
      return json({ error: "invalid_messages", message: "Fournissez entre 1 et 20 messages." }, 400);
    }
    const messages: Message[] = [];
    for (const item of body.messages) {
      if (!item || typeof item !== "object") return json({ error: "invalid_message" }, 400);
      const message = item as Record<string, unknown>;
      if ((message.role !== "user" && message.role !== "assistant") || typeof message.content !== "string" || !message.content.trim() || message.content.length > 8000) {
        return json({ error: "invalid_message" }, 400);
      }
      messages.push({ role: message.role, content: message.content });
    }

    const providers = candidates(env);
    if (!providers.length) return json({ error: "provider_not_configured", message: "Aucun fournisseur IA n'est configuré côté serveur." }, 503);
    let lastStatus = 503;
    for (const provider of providers) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30_000);
      try {
        const systemInstruction = "Tu es JARVIS, un assistant personnel francophone, clair et honnête. Tu ne prétends jamais avoir exécuté une action externe sans confirmation d'un outil. Tu demandes une approbation explicite avant toute action sensible, irréversible, coûteuse ou externe.";
        const isGoogle = provider.provider === "google";
        const endpoint = isGoogle
          ? "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(provider.model) + ":generateContent"
          : "https://api.groq.com/openai/v1/chat/completions";
        const headers: Record<string, string> = { "content-type": "application/json" };
        let requestBody: string;
        if (isGoogle) {
          headers["x-goog-api-key"] = provider.key;
          requestBody = JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: messages.map(message => ({
              role: message.role === "assistant" ? "model" : "user",
              parts: [{ text: message.content }]
            })),
            generationConfig: { temperature: 0.4, maxOutputTokens: 2048 }
          });
        } else {
          headers.authorization = "Bearer " + provider.key;
          requestBody = JSON.stringify({
            model: provider.model,
            messages: [{ role: "system", content: systemInstruction }, ...messages],
            temperature: 0.4,
            max_completion_tokens: 2048
          });
        }
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => {
            controller.abort();
            reject(Object.assign(new Error("Provider request timed out"), { name: "AbortError" }));
          }, 30_000);
        });
        const response = await Promise.race([
          fetcher(endpoint, { method: "POST", headers, body: requestBody, signal: controller.signal }),
          timeoutPromise
        ]);
        if (!response.ok) { lastStatus = response.status; continue; }
        const data = await response.json() as {
          model?: string;
          choices?: Array<{ message?: { content?: unknown } }>;
          candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }>;
        };
        const answer = isGoogle
          ? data.candidates?.[0]?.content?.parts?.map(part => typeof part.text === "string" ? part.text : "").join("")
          : data.choices?.[0]?.message?.content;
        if (typeof answer !== "string" || !answer.trim()) return json({ error: "invalid_provider_response" }, 502);
        return json({ answer: answer.trim(), provider: provider.provider, model: data.model || provider.model });
      } catch (error) {
        lastStatus = error instanceof Error && error.name === "AbortError" ? 504 : 502;
      } finally {
        clearTimeout(timeout);
      }
    }
    return json({ error: "provider_unavailable", message: "Les fournisseurs IA configurés sont indisponibles (HTTP " + lastStatus + ")." }, lastStatus === 504 ? 504 : 502);
  }

  return env.ASSETS.fetch(request);
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleJarvisRequest(request, env);
  }
};
