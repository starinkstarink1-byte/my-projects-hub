import Fastify from "fastify";
import { loadEnvironment } from "@jarvis/config";
import type { HealthResponse, ReadinessResponse } from "@jarvis/contracts";
import { createDatabase } from "@jarvis/db";

const env = loadEnvironment();
const app = Fastify({
  logger: { level: env.LOG_LEVEL, redact: ["req.headers.authorization", "req.headers.cookie"] },
  requestIdHeader: "x-request-id"
});

const database = env.DATABASE_URL ? createDatabase(env.DATABASE_URL) : undefined;

app.get<{ Reply: HealthResponse }>("/health", async () => ({
  service: "jarvis-api",
  status: "ok",
  timestamp: new Date().toISOString()
}));

app.get<{ Reply: ReadinessResponse }>("/ready", async (_request, reply) => {
  let databaseStatus: ReadinessResponse["checks"]["database"] = "not_configured";

  if (database) {
    try {
      await database.pool.query("select 1");
      databaseStatus = "connected";
    } catch {
      databaseStatus = "unavailable";
    }
  }

  const ready = databaseStatus === "connected";
  if (!ready) reply.code(503);

  return {
    service: "jarvis-api",
    ready,
    checks: { database: databaseStatus },
    timestamp: new Date().toISOString()
  };
});

app.get("/", async () => ({
  name: "JARVIS API",
  version: "0.1.0",
  docs: "M1 skeleton — model and tool execution are not connected yet."
}));

async function shutdown(signal: string) {
  app.log.info({ signal }, "Shutting down JARVIS API");
  await app.close();
  await database?.close();
  process.exit(0);
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

try {
  await app.listen({ host: env.HOST, port: env.API_PORT });
} catch (error) {
  app.log.error(error, "Unable to start JARVIS API");
  await database?.close();
  process.exit(1);
}
