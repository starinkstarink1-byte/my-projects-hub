import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string; at: string };
type Health = { status: string; providers: { groq: boolean; google: boolean }; selectedProvider: string | null };

const initialMessage: Message = {
  role: "assistant",
  content: "Bonjour. Je suis JARVIS. Configurez un fournisseur IA côté serveur pour démarrer une vraie conversation.",
  at: new Date().toISOString()
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [health, setHealth] = useState<Health | null>(null);
  const [status, setStatus] = useState<"idle" | "thinking" | "error">("idle");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [accessToken, setAccessToken] = useState(() => sessionStorage.getItem("jarvis_access_token") || "");
  const [tokenDraft, setTokenDraft] = useState(() => sessionStorage.getItem("jarvis_access_token") || "");
  const logRef = useRef<HTMLDivElement>(null);

  async function refreshHealth() {
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) throw new Error("API indisponible");
      setHealth(await response.json() as Health);
    } catch {
      setHealth(null);
    }
  }

  useEffect(() => {
    void refreshHealth();
    const timer = window.setInterval(() => void refreshHealth(), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, status]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || status === "thinking") return;
    const next = [...messages, { role: "user" as const, content, at: new Date().toISOString() }];
    setMessages(next);
    setDraft("");
    setError("");
    setStatus("thinking");
    const controller = new AbortController();
    const requestTimeout = window.setTimeout(() => controller.abort(), 45_000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", ...(accessToken ? { authorization: "Bearer " + accessToken } : {}) },
        body: JSON.stringify({ messages: next.slice(-20).map(({ role, content }) => ({ role, content })) }),
        signal: controller.signal
      });
      const data = await response.json() as { answer?: string; message?: string; provider?: string };
      if (!response.ok || !data.answer) throw new Error(data.message || "Le serveur n'a pas fourni de réponse.");
      setMessages(current => [...current, { role: "assistant", content: data.answer!, at: new Date().toISOString() }]);
      setHealth(current => current ? { ...current, selectedProvider: data.provider || current.selectedProvider } : current);
      setStatus("idle");
    } catch (cause) {
      const message = cause instanceof Error && cause.name === "AbortError"
        ? "JARVIS a dépassé le délai de réponse de 45 secondes. Réessayez ou changez de fournisseur."
        : cause instanceof Error ? cause.message : "Erreur inconnue.";
      setError(message);
      setStatus("error");
    } finally {
      window.clearTimeout(requestTimeout);
    }
  }

  const providers = [
    health?.providers.groq ? "Groq" : null,
    health?.providers.google ? "Google Gemini" : null
  ].filter(Boolean);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="JARVIS accueil"><span className="brand-mark">J</span><span>JARVIS</span><small>PERSONAL INTELLIGENCE</small></a>
        <div className="top-meta"><span className={health ? "live-dot" : "offline-dot"} />{health ? "SYSTÈME CONNECTÉ" : "API HORS LIGNE"}<span className="top-separator" />DESKTOP CONSOLE</div>
      </header>
      <div className="layout">
        <section className="primary">
          <section className="hero panel">
            <div className="eyebrow">PERSONAL AI · PRIVATE WORKSPACE</div>
            <div className="orb-stage" aria-label="Noyau lumineux JARVIS">
              <div className="orb-halo" />
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="orb-sphere">
                <div className="sphere-rays" />
                <div className="sphere-grid" />
                <div className="sphere-core" />
                <div className="sphere-glint" />
              </div>
            </div>
            <h1>À votre service.</h1>
            <p className="hero-copy">Un assistant personnel. Une mémoire maîtrisée. Des actions contrôlées.</p>
            <div className="presence"><span className={status === "thinking" ? "pulse-dot" : "live-dot"} />{status === "thinking" ? "J'ANALYSE VOTRE DEMANDE" : status === "error" ? "ACTION INTERROMPUE" : "EN ATTENTE"}</div>
          </section>
          <section className="panel chat-panel">
            <div className="panel-heading"><div><span className="section-kicker">ESPACE DE TRAVAIL</span><h2>Conversation</h2></div><div className="chat-actions"><span className="provider-state">{providers.length ? providers.join(" · ") : "AUCUN MODÈLE CONFIGURÉ"}</span><input className="access-input" type="password" autoComplete="off" aria-label="Clé d’accès privée JARVIS" placeholder="Clé d’accès privée" value={tokenDraft} onChange={event => setTokenDraft(event.target.value)} /><button className="access-button" type="button" onClick={() => { if (accessToken) { setAccessToken(""); setTokenDraft(""); sessionStorage.removeItem("jarvis_access_token"); } else { const next = tokenDraft.trim(); if (next) { setAccessToken(next); sessionStorage.setItem("jarvis_access_token", next); } } }}>{accessToken ? "Déconnecter" : "Connecter"}</button></div></div>
            <div className="chat-log" ref={logRef} aria-live="polite">
              {messages.map((message, index) => <article className={"message " + message.role} key={index}><span className="message-role">{message.role === "assistant" ? "JARVIS" : "VOUS"}</span><p>{message.content}</p><time>{new Date(message.at).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</time></article>)}
              {status === "thinking" && <div className="typing"><i /><i /><i /><span>JARVIS réfléchit…</span></div>}
            </div>
            {error && <div className="error-banner" role="alert">{error}</div>}
            <form className="composer" onSubmit={send}>
              <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Écrivez à JARVIS…" aria-label="Message à JARVIS" maxLength={8000} />
              <button type="submit" disabled={!draft.trim() || status === "thinking"}>{status === "thinking" ? "…" : "Envoyer"} <span>↗</span></button>
            </form>
            <p className="privacy-note">Les clés IA restent sur le serveur. La clé d’accès privée est conservée uniquement dans la session de cet onglet.</p>
          </section>
        </section>
        <aside className="sidebar">
          <section className="panel side-panel">
            <div className="panel-heading"><div><span className="section-kicker">MONITORING</span><h2>État du système</h2></div></div>
            <StatusRow label="Interface" value="Opérationnelle" ok />
            <StatusRow label="API" value={health ? "En ligne" : "Hors ligne"} ok={Boolean(health)} />
            <StatusRow label="Groq" value={health?.providers.groq ? "Configuré" : "À configurer"} ok={Boolean(health?.providers.groq)} />
            <StatusRow label="Google Gemini" value={health?.providers.google ? "Configuré" : "À configurer"} ok={Boolean(health?.providers.google)} />
            <StatusRow label="Modèle actif" value={health?.selectedProvider || "Aucun"} ok={Boolean(health?.selectedProvider)} />
          </section>
          <section className="panel side-panel">
            <div className="panel-heading"><div><span className="section-kicker">ORCHESTRATION</span><h2>Agents</h2></div></div>
            <AgentRow name="JARVIS Core" detail="Coordination & sécurité" state="Actif" />
            <AgentRow name="Research" detail="Recherche & synthèse" state="Planifié" />
            <AgentRow name="Coder" detail="Développement & tests" state="Planifié" />
            <AgentRow name="Planner" detail="Tâches & routines" state="Planifié" />
          </section>
          <section className="panel side-panel notice-panel">
            <span className="section-kicker">CONTRÔLE UTILISATEUR</span>
            <p>Les messages et les outils externes seront protégés par une authentification propriétaire et des autorisations explicites avant toute action sensible.</p>
          </section>
        </aside>
      </div>
      <footer>JARVIS · PRIVATE BY DESIGN · {new Date().getFullYear()}</footer>
    </main>
  );
}

function StatusRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return <div className="status-row"><span>{label}</span><strong className={ok ? "status-ok" : "status-muted"}>{value}</strong></div>;
}
function AgentRow({ name, detail, state }: { name: string; detail: string; state: string }) {
  return <div className="agent-row"><span className="agent-icon">{name[0]}</span><div><strong>{name}</strong><small>{detail}</small></div><em>{state}</em></div>;
}
