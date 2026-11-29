const intervalMs = Number(process.env.JARVIS_WORKER_HEARTBEAT_MS || 30000);
let stopping = false;

function log(event: string) {
  process.stdout.write(JSON.stringify({ service: "jarvis-worker", event, timestamp: new Date().toISOString() }) + "\n");
}

log("started");
const heartbeat = setInterval(() => {
  if (!stopping) log("heartbeat");
}, intervalMs);

function stop(signal: string) {
  if (stopping) return;
  stopping = true;
  clearInterval(heartbeat);
  log("stopping:" + signal);
  process.exitCode = 0;
}

process.once("SIGINT", () => stop("SIGINT"));
process.once("SIGTERM", () => stop("SIGTERM"));
