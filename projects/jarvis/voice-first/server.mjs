import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, "public");
try {
  const env = await readFile(path.join(ROOT, ".env"), "utf8");
  for (const line of env.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
} catch {}

const PORT = Number(process.env.PORT || 4173);
const OLLAMA_URL = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
const MODEL = process.env.OLLAMA_MODEL || "qwen2.5:3b";
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml", ".ico":"image/x-icon" };

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options":"nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
async function body(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) throw new Error("Request too large");
  }
  return raw ? JSON.parse(raw) : {};
}
async function route(req, res) {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/api/health") {
    let ollama = false, models = [];
    try {
      const response = await fetch(OLLAMA_URL + "/api/tags", { signal: AbortSignal.timeout(1800) });
      if (response.ok) { ollama = true; const data = await response.json(); models = (data.models || []).map(m => m.name); }
    } catch {}
    return send(res, 200, { ok:true, ollama, model:MODEL, models, elevenLabs:!!process.env.ELEVENLABS_API_KEY });
  }
  if (req.method === "POST" && url.pathname === "/api/chat") {
    try {
      const input = await body(req);
      const messages = Array.isArray(input.messages) ? input.messages.slice(-16) : [];
      if (!messages.length) return send(res, 400, { error:"Aucun message reçu." });
      const response = await fetch(OLLAMA_URL + "/api/chat", {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({ model:MODEL, messages, stream:false, keep_alive:"5m", options:{ temperature:0.65, num_ctx:4096 } }),
        signal:AbortSignal.timeout(120000)
      });
      if (!response.ok) return send(res, 502, { error:"Ollama a répondu avec une erreur (" + response.status + "). Vérifie que le modèle est installé." });
      const data = await response.json();
      return send(res, 200, { text:data.message?.content || "", model:data.model || MODEL });
    } catch (error) {
      return send(res, 503, { error: error.name === "TimeoutError" ? "JARVIS met trop de temps à répondre." : "Impossible de joindre Ollama. Lance Ollama et installe le modèle qwen2.5:3b." });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/tts") {
    if (!process.env.ELEVENLABS_API_KEY) { res.writeHead(204, { "Cache-Control":"no-store" }); return res.end(); }
    try {
      const input = await body(req);
      const text = String(input.text || "").slice(0, 4500);
      if (!text) return send(res, 400, { error:"Texte vide." });
      const voice = process.env.ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";
      const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voice), {
        method:"POST",
        headers:{ "xi-api-key":process.env.ELEVENLABS_API_KEY, "Content-Type":"application/json", "Accept":"audio/mpeg" },
        body:JSON.stringify({ text, model_id:"eleven_multilingual_v2", voice_settings:{ stability:0.52, similarity_boost:0.78, style:0.18, use_speaker_boost:true } }),
        signal:AbortSignal.timeout(45000)
      });
      if (!response.ok) return send(res, 502, { error:"ElevenLabs indisponible (" + response.status + "). La voix locale prendra le relais." });
      const audio = Buffer.from(await response.arrayBuffer());
      res.writeHead(200, { "Content-Type":"audio/mpeg", "Content-Length":audio.length, "Cache-Control":"no-store" });
      return res.end(audio);
    } catch { return send(res, 502, { error:"Erreur ElevenLabs. La voix locale prendra le relais." }); }
  }
  if (req.method !== "GET") return send(res, 405, { error:"Méthode non autorisée." });
  let file = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const target = path.resolve(PUBLIC, file);
  if (!target.startsWith(PUBLIC + path.sep)) return send(res, 403, { error:"Forbidden" });
  try {
    await stat(target);
    const content = await readFile(target);
    return send(res, 200, content, MIME[path.extname(target)] || "application/octet-stream");
  } catch { return send(res, 404, "Not found", "text/plain; charset=utf-8"); }
}

const server = http.createServer((req,res) => {
  route(req,res).catch(() => send(res,500,{error:"Erreur interne JARVIS."}));
});
server.listen(PORT, "127.0.0.1", () => {
  console.log("JARVIS local ready: http://127.0.0.1:" + PORT);
  console.log("Model: " + MODEL + " · Ollama: " + OLLAMA_URL);
});
