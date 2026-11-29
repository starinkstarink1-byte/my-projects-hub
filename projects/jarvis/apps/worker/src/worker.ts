import { loadEnvironment } from "@jarvis/config";

const env = loadEnvironment();
let stopping = false;

function log(message: string, details: Record<string, unknown> = {}) {
  process.stdout.write(JSON.stringify({
    level: "info",
    service: "jarvis-worker",
    message,
    timestamp: new Date().toISOString(),
    ...details
  }) + "\n");
}

log("Worker started", { environment: env.NODE_ENV });
log("Queue execution is intentionally disabled until the durable jobs milestone (M5).");

function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  log("Worker stopped gracefully", { signal });
  process.exit(0);
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
