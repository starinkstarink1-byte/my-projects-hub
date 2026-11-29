import { z } from "zod";

const ProviderEnv = z.object({
  GROQ_API_KEY: z.string().min(1).optional(),
  GROQ_MODEL: z.string().min(1).default("llama-3.3-70b-versatile"),
  GOOGLE_GEMINI_API_KEY: z.string().min(1).optional(),
  GOOGLE_GEMINI_MODEL: z.string().min(1).default("gemini-2.5-flash"),
  JARVIS_DEFAULT_PROVIDER: z.enum(["groq", "google"]).default("groq")
});

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type ProviderName = "groq" | "google";

export function readProviderConfig(env: NodeJS.ProcessEnv = process.env) {
  return ProviderEnv.parse(env);
}

export function providerStatus(env: NodeJS.ProcessEnv = process.env) {
  const config = readProviderConfig(env);
  return {
    providers: { groq: Boolean(config.GROQ_API_KEY), google: Boolean(config.GOOGLE_GEMINI_API_KEY) },
    selectedProvider: config.JARVIS_DEFAULT_PROVIDER === "groq"
      ? (config.GROQ_API_KEY ? "groq" : config.GOOGLE_GEMINI_API_KEY ? "google" : null)
      : (config.GOOGLE_GEMINI_API_KEY ? "google" : config.GROQ_API_KEY ? "groq" : null)
  };
}

export async function generateWithProvider(
  messages: ChatMessage[],
  env: NodeJS.ProcessEnv = process.env,
  fetcher: typeof fetch = fetch
): Promise<{ answer: string; provider: ProviderName; model: string }> {
  const config = readProviderConfig(env);
  const candidates: Array<{ name: ProviderName; key?: string; model: string; url: string }> =
    config.JARVIS_DEFAULT_PROVIDER === "google"
      ? [
          { name: "google", key: config.GOOGLE_GEMINI_API_KEY, model: config.GOOGLE_GEMINI_MODEL, url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions" },
          { name: "groq", key: config.GROQ_API_KEY, model: config.GROQ_MODEL, url: "https://api.groq.com/openai/v1/chat/completions" }
        ]
      : [
          { name: "groq", key: config.GROQ_API_KEY, model: config.GROQ_MODEL, url: "https://api.groq.com/openai/v1/chat/completions" },
          { name: "google", key: config.GOOGLE_GEMINI_API_KEY, model: config.GOOGLE_GEMINI_MODEL, url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions" }
        ];

  let lastStatus = 503;
  for (const candidate of candidates) {
    if (!candidate.key) continue;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetcher(candidate.url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + candidate.key },
        body: JSON.stringify({ model: candidate.model, messages, temperature: 0.4, max_tokens: 2048 }),
        signal: controller.signal
      });
      if (!response.ok) {
        lastStatus = response.status;
        if ([400, 401, 403, 404].includes(response.status)) {
          throw new Error("Le fournisseur " + candidate.name + " a refusé la configuration (HTTP " + response.status + ").");
        }
        continue;
      }
      const data = await response.json() as { choices?: Array<{ message?: { content?: unknown } }>; model?: string };
      const answer = data.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Le fournisseur a renvoyé une réponse vide ou non textuelle.");
      return { answer: answer.trim(), provider: candidate.name, model: data.model || candidate.model };
    } catch (error) {
      if (error instanceof Error && !error.message.includes("fetch failed") && error.name !== "AbortError") throw error;
      lastStatus = error instanceof Error && error.name === "AbortError" ? 504 : lastStatus;
    } finally {
      clearTimeout(timer);
    }
  }
  if (!candidates.some(candidate => candidate.key)) {
    throw Object.assign(new Error("Aucun fournisseur IA n'est configuré côté serveur."), { statusCode: 503 });
  }
  throw Object.assign(new Error("Tous les fournisseurs IA configurés sont indisponibles."), { statusCode: lastStatus === 504 ? 504 : 502 });
}
