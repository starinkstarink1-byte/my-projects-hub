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
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", message: "Le message doit contenir entre 1 et 20 échanges valides." });
    try {
      const result = await generateWithProvider([
        { role: "system", content: "Tu es JARVIS, un assistant personnel francophone, précis et honnête. Tu ne prétends jamais avoir exécuté une action externe sans confirmation d'un outil. Tu demandes une approbation explicite avant toute action sensible, irréversible, coûteuse ou externe." },
        ...parsed.data.messages
      ], env, options.fetcher ?? fetch);
      return reply.send(result);
    } catch (error) {
      const statusCode = typeof error === "object" && error && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 502;
      request.log.warn({ statusCode }, "Model provider request failed");
      return reply.code(statusCode).send({
        error: statusCode === 503 ? "provider_not_configured" : "provider_unavailable",
        message: error instanceof Error ? error.message : "Le fournisseur IA est indisponible."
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
