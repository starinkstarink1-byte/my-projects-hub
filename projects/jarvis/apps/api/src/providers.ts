import { z } from "zod";

const optionalSecret = z.preprocess(value => value === "" ? undefined : value, z.string().min(1).optional());
const ProviderEnv = z.object({
  GROQ_API_KEY: optionalSecret,
  GROQ_MODEL: z.string().min(1).default("openai/gpt-oss-20b"),
  GOOGLE_GEMINI_API_KEY: optionalSecret,
  GOOGLE_GEMINI_MODEL: z.string().min(1).default("gemini-3.7-flash"),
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
  const candidates: Array<{ name: ProviderName; key: string | undefined; model: string }> =
    config.JARVIS_DEFAULT_PROVIDER === "google"
      ? [
          { name: "google", key: config.GOOGLE_GEMINI_API_KEY, model: config.GOOGLE_GEMINI_MODEL },
          { name: "groq", key: config.GROQ_API_KEY, model: config.GROQ_MODEL }
        ]
      : [
          { name: "groq", key: config.GROQ_API_KEY, model: config.GROQ_MODEL },
          { name: "google", key: config.GOOGLE_GEMINI_API_KEY, model: config.GOOGLE_GEMINI_MODEL }
        ];

  const systemInstruction = messages.find(message => message.role === "system")?.content;
  const history = messages.filter(message => message.role !== "system");
  let lastStatus = 503;

  for (const candidate of candidates) {
    if (!candidate.key) continue;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    try {
      const isGoogle = candidate.name === "google";
      const url = isGoogle
        ? "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(candidate.model) + ":generateContent"
        : "https://api.groq.com/openai/v1/chat/completions";
      const headers: Record<string, string> = { "content-type": "application/json" };
      let body: string;

      if (isGoogle) {
        headers["x-goog-api-key"] = candidate.key;
        body = JSON.stringify({
          ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
          contents: history.map(message => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }]
          })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 2048 }
        });
      } else {
        headers.authorization = "Bearer " + candidate.key;
        body = JSON.stringify({
          model: candidate.model,
          messages,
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
        fetcher(url, { method: "POST", headers, body, signal: controller.signal }),
        timeoutPromise
      ]);
      if (!response.ok) {
        lastStatus = response.status;
        continue;
      }
      const data = await response.json() as {
        model?: string;
        choices?: Array<{ message?: { content?: unknown } }>;
        candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }>;
      };
      const answer = isGoogle
        ? data.candidates?.[0]?.content?.parts?.map(part => typeof part.text === "string" ? part.text : "").join("")
        : data.choices?.[0]?.message?.content;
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
  throw Object.assign(new Error("Tous les fournisseurs IA configurés sont indisponibles (dernier statut HTTP " + lastStatus + ")."), { statusCode: lastStatus === 504 ? 504 : 502 });
}
