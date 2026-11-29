import { createServer as createHttpServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const JARVIS_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PROTOTYPE = resolve(JARVIS_ROOT, "prototype");

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJson(req, maxBytes = 32_000) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) {
      const error = new Error("Request body too large");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Invalid JSON body");
    error.statusCode = 400;
    throw error;
  }
}

function isLoopback(host) {
  return host === "127.0.0.1" || host === "::1" || host === "localhost";
}

export function createJarvisServer({
  env = process.env,
  fetchImpl = globalThis.fetch,
  logger = console,
} = {}) {
  const host = env.JARVIS_HOST || "127.0.0.1";
  const accessToken = env.JARVIS_ACCESS_TOKEN || "";
  if (!isLoopback(host) && accessToken.length < 32) {
    throw new Error("JARVIS_ACCESS_TOKEN (at least 32 characters) is required when binding beyond loopback.");
  }

  const server = createHttpServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://localhost");

      if (req.method === "GET" && url.pathname === "/api/health") {
        return json(res, 200, {
          status: "ok",
          service: "jarvis-api",
          modelConfigured: Boolean(env.JARVIS_MODEL_BASE_URL && env.JARVIS_MODEL_API_KEY && env.JARVIS_MODEL_NAME),
          providerConfigured: Boolean(env.JARVIS_MODEL_BASE_URL && env.JARVIS_MODEL_API_KEY && env.JARVIS_MODEL_NAME),
          timestamp: new Date().toISOString(),
        });
      }

      if (req.method === "POST" && url.pathname === "/api/chat") {
        if (accessToken && req.headers.authorization !== \`Bearer \${accessToken}\`) {
          return json(res, 401, { error: "unauthorized", message: "Authentification JARVIS requise." });
        }

        const body = await readJson(req);
        const messages = Array.isArray(body.messages) ? body.messages : [];
        if (!messages.length || messages.length > 20) {
          return json(res, 400, { error: "invalid_messages", message: "Fournis entre 1 et 20 messages." });
        }
        const safeMessages = messages.map((item) => {
          if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
            throw Object.assign(new Error("Invalid message shape"), { statusCode: 400 });
          }
          return { role: item.role, content: item.content.slice(0, 8_000) };
        });

        const endpoint = env.JARVIS_MODEL_BASE_URL;
        const apiKey = env.JARVIS_MODEL_API_KEY;
        const model = env.JARVIS_MODEL_NAME;
        if (!endpoint || !apiKey || !model) {
          return json(res, 503, {
            error: "model_not_configured",
            message: "Le serveur JARVIS fonctionne, mais aucun fournisseur IA n'est configuré côté serveur.",
          });
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30_000);
        try {
          const response = await fetchImpl(endpoint, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              authorization: \`Bearer \${apiKey}\`,
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: "Tu es JARVIS, un assistant personnel francophone, clair et honnête. Tu ne prétends jamais avoir effectué une action externe sans confirmation d'un outil. Tu demandes une approbation explicite avant toute action externe, irréversible, coûteuse ou sensible." },
                ...safeMessages,
              ],
              temperature: 0.4,
            }),
            signal: controller.signal,
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            logger.warn?.("JARVIS model provider returned an error", { status: response.status });
            return json(res, 502, { error: "provider_error", message: "Le fournisseur IA a refusé la requête.", providerStatus: response.status });
          }
          const answer = data?.choices?.[0]?.message?.content;
          if (typeof answer !== "string" || !answer.trim()) {
            return json(res, 502, { error: "invalid_provider_response", message: "Réponse IA vide ou invalide." });
          }
          return json(res, 200, {
            answer: answer.trim(),
            model: data?.model || model,
            usage: data?.usage || null,
          });
        } finally {
          clearTimeout(timeout);
        }
      }

      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
        const html = await readFile(resolve(PROTOTYPE, "index.html"));
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-cache",
          "x-content-type-options": "nosniff",
          "content-length": Buffer.byteLength(html),
        });
        return res.end(html);
      }

      return json(res, 404, { error: "not_found" });
    } catch (error) {
      if (error.name === "AbortError") return json(res, 504, { error: "provider_timeout", message: "Le fournisseur IA a dépassé le délai de 30 secondes." });
      if (error.statusCode) return json(res, error.statusCode, { error: "bad_request", message: error.message });
      logger.error?.("JARVIS request failed", { message: error.message });
      return json(res, 500, { error: "internal_error" });
    }
  });

  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createJarvisServer();
  const host = process.env.JARVIS_HOST || "127.0.0.1";
  const port = Number(process.env.PORT || process.env.JARVIS_PORT || 8787);
  server.listen(port, host, () => {
    console.log(\`JARVIS API listening on http://\${host}:\${port}\`);
  });
}
