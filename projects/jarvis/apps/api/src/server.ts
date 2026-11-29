import Fastify, { FastifyRequest } from "fastify";
import { z } from "zod";
import { generateWithProvider, providerStatus } from "./providers.js";

const ChatBody = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1).max(8000)
  })).min(1).max(20)
});

export function buildServer(options: { env?: NodeJS.ProcessEnv; fetcher?: typeof fetch } = {}) {
  const env = options.env ?? process.env;
  const app = Fastify({ logger: false, bodyLimit: 32_000, requestTimeout: 35_000 });
  app.get("/api/health", async () => ({
    status: "ok",
    service: "jarvis-api",
    ...providerStatus(env),
    timestamp: new Date().toISOString()
  }));
  app.post("/api/chat", async (request: FastifyRequest, reply) => {
    const parsed = ChatBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", message: "A message must contain between 1 and 20 valid turns." });
    try {
      const result = await generateWithProvider([
        { role: "system", content: "You are JARVIS, a precise and honest personal assistant. Always reply in English. Never claim an external action was completed without tool confirmation. Require explicit approval for sensitive, irreversible, costly, or external actions." },
        ...parsed.data.messages
      ], env, options.fetcher ?? fetch);
      return reply.send(result);
    } catch (error) {
      const statusCode = typeof error === "object" && error && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 502;
      request.log.warn({ statusCode }, "Model provider request failed");
      return reply.code(statusCode).send({
        error: statusCode === 503 ? "provider_not_configured" : "provider_unavailable",
        message: error instanceof Error ? error.message : "The AI provider is unavailable."
      });
    }
  });
  return app;
}

if (process.argv[1]?.endsWith("server.ts") || process.argv[1]?.endsWith("server.js")) {
  const app = buildServer();
  const port = Number(process.env.PORT || 8787);
  const host = process.env.HOST || "127.0.0.1";
  await app.listen({ port, host });
}
