import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string; at: string };
type Health = { status: string; databaseConfigured: boolean; providers: { groq: boolean; google: boolean }; selectedProvider: string | null };
type Task = { id: string; title: string; description: string; status: string };
type Memory = { id: string; category: string; content: string; importance: number };

const initialMessage: Message = {
  role: "assistant",
  content: "Bonjour. Je suis JARVIS. Votre espace privé est prêt. Connectez-vous pour retrouver vos conversations et votre mémoire.",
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
  const [conversationId, setConversationId] = useState(() => localStorage.getItem("jarvis_conversation_id") || "");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [taskDraft, setTaskDraft] = useState("");
  const [memoryDraft, setMemoryDraft] = useState("");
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

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    const headers = { authorization: "Bearer " + accessToken };
    async function loadWorkspace() {
      try {
        const conversationResponse = await fetch("/api/conversations", { headers });
        if (conversationResponse.ok) {
          const data = await conversationResponse.json() as { conversations?: Array<{ id: string }> };
          let selectedId = conversationId;
          const latestConversation = data.conversations?.[0];
          if (!selectedId && latestConversation) selectedId = latestConversation.id;
          if (selectedId) {
            const messageResponse = await fetch("/api/conversations/" + selectedId + "/messages", { headers });
            if (messageResponse.ok) {
              const messageData = await messageResponse.json() as { messages?: Array<{ role: "user" | "assistant"; content: string; createdAt: string }> };
              const restored = (messageData.messages || []).map(item => ({ role: item.role, content: item.content, at: item.createdAt }));
              if (active) setMessages(restored.length ? restored : [initialMessage]);
              if (active) {
                setConversationId(selectedId);
                localStorage.setItem("jarvis_conversation_id", selectedId);
              }
            }
          } else if (active) {
            setMessages([initialMessage]);
          }
        }
        const [taskResponse, memoryResponse] = await Promise.all([
          fetch("/api/tasks", { headers }),
          fetch("/api/memory", { headers })
        ]);
        if (active && taskResponse.ok) {
          const data = await taskResponse.json() as { tasks?: Task[] };
          setTasks(data.tasks || []);
        }
        if (active && memoryResponse.ok) {
          const data = await memoryResponse.json() as { memories?: Memory[] };
          setMemories(data.memories || []);
        }
      } catch {
        if (active) setError("Impossible de charger la mémoire JARVIS. Vérifiez la connexion.");
      }
    }
    void loadWorkspace();
    return () => { active = false; };
  }, [accessToken]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || status === "thinking") return;
    if (!accessToken) {
      setError("Connectez votre session privée avant d'envoyer un message.");
      return;
    }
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
        headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
        body: JSON.stringify({
          messages: next.slice(-20).map(({ role, content }) => ({ role, content })),
          ...(conversationId ? { conversationId } : {})
        }),
        signal: controller.signal
      });
      const data = await response.json() as { answer?: string; message?: string; provider?: string; conversationId?: string };
      if (!response.ok || !data.answer) throw new Error(data.message || "Le serveur n'a pas fourni de réponse.");
      if (data.conversationId) {
        setConversationId(data.conversationId);
        localStorage.setItem("jarvis_conversation_id", data.conversationId);
      }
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

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!taskDraft.trim() || !accessToken) return;
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
      body: JSON.stringify({ title: taskDraft.trim() })
    });
    if (!response.ok) { setError("La tâche n'a pas pu être enregistrée."); return; }
    const data = await response.json() as { task: Task };
    setTasks(current => [data.task, ...current]);
    setTaskDraft("");
  }

  async function toggleTask(task: Task) {
    if (!accessToken) return;
    const nextStatus = task.status === "done" ? "open" : "done";
    const response = await fetch("/api/tasks/" + task.id, {
      method: "PATCH",
      headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
      body: JSON.stringify({ status: nextStatus })
    });
    if (!response.ok) { setError("Le statut de la tâche n'a pas pu être modifié."); return; }
    setTasks(current => current.map(item => item.id === task.id ? { ...item, status: nextStatus } : item));
  }

  async function addMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memoryDraft.trim() || !accessToken) return;
    const response = await fetch("/api/memory", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
      body: JSON.stringify({ content: memoryDraft.trim(), category: "personnel", importance: 4 })
    });
    if (!response.ok) { setError("La mémoire n'a pas pu être enregistrée."); return; }
    const data = await response.json() as { memory: Memory };
    setMemories(current => [data.memory, ...current]);
    setMemoryDraft("");
  }

  function saveAccess() {
    const next = tokenDraft.trim();
    setAccessToken(next);
    if (next) sessionStorage.setItem("jarvis_access_token", next);
    else sessionStorage.removeItem("jarvis_access_token");
  }

  function newConversation() {
    setConversationId("");
    localStorage.removeItem("jarvis_conversation_id");
    setMessages([initialMessage]);
    setError("");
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
              <div className="orb-sphere"><div className="sphere-rays" /><div className="sphere-grid" /><div className="sphere-core" /><div className="sphere-glint" /></div>
            </div>
            <h1>À votre service.</h1>
            <p className="hero-copy">Un assistant personnel. Une mémoire maîtrisée. Des actions contrôlées.</p>
            <div className="presence"><span className={status === "thinking" ? "pulse-dot" : "live-dot"} />{status === "thinking" ? "J'ANALYSE VOTRE DEMANDE" : status === "error" ? "ACTION INTERROMPUE" : "EN ATTENTE"}</div>
          </section>
          <section className="panel chat-panel">
            <div className="panel-heading">
              <div><span className="section-kicker">ESPACE DE TRAVAIL</span><h2>Conversation</h2></div>
              <div className="chat-actions">
                <span className="provider-state">{providers.length ? providers.join(" · ") : "AUCUN MODÈLE CONFIGURÉ"}</span>
                <input className="access-input" type="password" autoComplete="off" aria-label="Clé d’accès privée JARVIS" placeholder="Clé d’accès privée" value={tokenDraft} onChange={event => setTokenDraft(event.target.value)} />
                <button className="access-button" type="button" onClick={saveAccess}>{accessToken ? "Reconnecter" : "Connecter"}</button>
                <button className="access-button" type="button" onClick={newConversation}>Nouvelle</button>
              </div>
            </div>
            <div className="chat-log" ref={logRef} aria-live="polite">
              {messages.map((message, index) => <article className={"message " + message.role} key={index}><span className="message-role">{message.role === "assistant" ? "JARVIS" : "VOUS"}</span><p>{message.content}</p><time>{new Date(message.at).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</time></article>)}
              {status === "thinking" && <div className="typing"><i /><i /><i /><span>JARVIS réfléchit…</span></div>}
            </div>
            {error && <div className="error-banner" role="alert">{error}</div>}
            <form className="composer" onSubmit={send}>
              <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Écrivez à JARVIS…" aria-label="Message à JARVIS" maxLength={8000} />
              <button type="submit" disabled={!draft.trim() || status === "thinking"}>{status === "thinking" ? "…" : "Envoyer"} <span>↗</span></button>
            </form>
            <p className="privacy-note">Conversations et mémoire sont conservées dans PostgreSQL. Les clés IA restent exclusivement côté serveur.</p>
          </section>
        </section>
        <aside className="sidebar">
          <section className="panel side-panel">
            <div className="panel-heading"><div><span className="section-kicker">MONITORING</span><h2>État du système</h2></div></div>
            <StatusRow label="Interface" value="Opérationnelle" ok />
            <StatusRow label="API" value={health ? "En ligne" : "Hors ligne"} ok={Boolean(health)} />
            <StatusRow label="PostgreSQL" value={health?.databaseConfigured ? "Connecté" : "À configurer"} ok={Boolean(health?.databaseConfigured)} />
            <StatusRow label="Groq" value={health?.providers.groq ? "Configuré" : "À configurer"} ok={Boolean(health?.providers.groq)} />
            <StatusRow label="Google Gemini" value={health?.providers.google ? "Configuré" : "À configurer"} ok={Boolean(health?.providers.google)} />
            <StatusRow label="Modèle actif" value={health?.selectedProvider || "Aucun"} ok={Boolean(health?.selectedProvider)} />
          </section>
          <section className="panel side-panel">
            <div className="panel-heading"><div><span className="section-kicker">PLANIFICATION</span><h2>Mes tâches</h2></div></div>
            <form className="mini-form" onSubmit={addTask}><input value={taskDraft} onChange={event => setTaskDraft(event.target.value)} placeholder="Nouvelle tâche…" aria-label="Nouvelle tâche" maxLength={200} /><button type="submit" disabled={!taskDraft.trim() || !accessToken}>+</button></form>
            <div className="compact-list">
              {tasks.slice(0, 6).map(task => <button className={"task-row " + (task.status === "done" ? "task-done" : "")} key={task.id} onClick={() => void toggleTask(task)}><span className="task-check">{task.status === "done" ? "✓" : ""}</span><span>{task.title}</span></button>)}
              {!tasks.length && <p className="empty-note">Les tâches enregistrées apparaîtront ici.</p>}
            </div>
          </section>
          <section className="panel side-panel">
            <div className="panel-heading"><div><span className="section-kicker">MÉMOIRE LONG TERME</span><h2>Souvenirs utiles</h2></div></div>
            <form className="mini-form" onSubmit={addMemory}><input value={memoryDraft} onChange={event => setMemoryDraft(event.target.value)} placeholder="À retenir…" aria-label="Nouvelle mémoire" maxLength={4000} /><button type="submit" disabled={!memoryDraft.trim() || !accessToken}>+</button></form>
            <div className="compact-list">
              {memories.slice(0, 5).map(memory => <div className="memory-item" key={memory.id}><span>{memory.category}</span><p>{memory.content}</p></div>)}
              {!memories.length && <p className="empty-note">La mémoire se construit avec les informations que vous enregistrez.</p>}
            </div>
          </section>
          <section className="panel side-panel">
            <div className="panel-heading"><div><span className="section-kicker">ORCHESTRATION</span><h2>Agents</h2></div></div>
            <AgentRow name="JARVIS Core" detail="Coordination & sécurité" state="Actif" />
            <AgentRow name="Research" detail="Recherche & synthèse" state="Disponible" />
            <AgentRow name="Coder" detail="Développement & tests" state="Disponible" />
            <AgentRow name="Planner" detail="Tâches & routines" state="Disponible" />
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
