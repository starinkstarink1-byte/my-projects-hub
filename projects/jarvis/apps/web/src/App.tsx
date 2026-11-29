import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string; at: string };
type Health = { status: string; databaseConfigured: boolean; providers: { groq: boolean; google: boolean }; selectedProvider: string | null };
type Task = { id: string; title: string; description: string; status: string; dueAt?: string | null };
type Memory = { id: string; category: string; content: string; importance: number };
type Recognition = {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void;
};
type RecognitionWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

const initialMessage: Message = {
  role: "assistant",
  content: "Hello. I'm JARVIS. I'm ready to help you plan, learn, research, and get things done. Tap the microphone and talk to me, or type below.",
  at: new Date().toISOString()
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [health, setHealth] = useState<Health | null>(null);
  const [status, setStatus] = useState<"idle" | "thinking" | "error" | "speaking">("idle");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [tokenDraft, setTokenDraft] = useState("");
  const [conversationId, setConversationId] = useState(() => localStorage.getItem("jarvis_conversation_id") || "");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [taskDraft, setTaskDraft] = useState("");
  const [taskKind, setTaskKind] = useState("Homework");
  const [taskSubject, setTaskSubject] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [memoryDraft, setMemoryDraft] = useState("");
  const [memoryCategory, setMemoryCategory] = useState("school");
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [activeSection, setActiveSection] = useState("home");
  const logRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const transcriptRef = useRef("");

  async function refreshHealth() {
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) throw new Error("API unavailable");
      setHealth(await response.json() as Health);
    } catch { setHealth(null); }
  }

  useEffect(() => {
    let active = true;
    const legacyToken = sessionStorage.getItem("jarvis_access_token");
    const sessionRequest = legacyToken
      ? fetch("/api/auth/session", { method: "POST", headers: { authorization: "Bearer " + legacyToken } })
      : fetch("/api/auth/session", { cache: "no-store" });
    sessionRequest.then(response => {
      if (!active) return;
      if (response.ok) {
        setAccessToken("cookie");
        if (legacyToken) sessionStorage.removeItem("jarvis_access_token");
      } else setAccessToken("");
    }).catch(() => { if (active) setAccessToken(""); });
    return () => { active = false; };
  }, []);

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
          const latest = data.conversations?.[0];
          if (!selectedId && latest) selectedId = latest.id;
          if (selectedId) {
            const response = await fetch("/api/conversations/" + selectedId + "/messages", { headers });
            if (response.ok) {
              const body = await response.json() as { messages?: Array<{ role: "user" | "assistant"; content: string; createdAt: string }> };
              const restored = (body.messages || []).map(item => ({ role: item.role, content: item.content, at: item.createdAt }));
              if (active) setMessages(restored.length ? restored : [initialMessage]);
              if (active) { setConversationId(selectedId); localStorage.setItem("jarvis_conversation_id", selectedId); }
            }
          } else if (active) setMessages([initialMessage]);
        }
        const [taskResponse, memoryResponse] = await Promise.all([fetch("/api/tasks", { headers }), fetch("/api/memory", { headers })]);
        if (active && taskResponse.ok) {
          const body = await taskResponse.json() as { tasks?: Task[] };
          setTasks(body.tasks || []);
        }
        if (active && memoryResponse.ok) {
          const body = await memoryResponse.json() as { memories?: Memory[] };
          setMemories(body.memories || []);
        }
      } catch { if (active) setError("I couldn't load your workspace. Check your connection and try again."); }
    }
    void loadWorkspace();
    return () => { active = false; };
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    const backup = { version: 1, exportedAt: new Date().toISOString(), messages, tasks, memories };
    try { localStorage.setItem("jarvis_memory_backup", JSON.stringify(backup)); } catch { /* Browser storage can be full; server remains the source of truth. */ }
  }, [accessToken, messages, tasks, memories]);

  async function sendText(text: string, speakReply = false) {
    const content = text.trim();
    if (!content || status === "thinking") return;
    if (!accessToken) { setError("Connect your private JARVIS access token first."); return; }
    const next = [...messages, { role: "user" as const, content, at: new Date().toISOString() }];
    setMessages(next);
    setDraft("");
    setError("");
    setStatus("thinking");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
        body: JSON.stringify({ messages: next.slice(-20).map(({ role, content: item }) => ({ role, content: item })), ...(conversationId ? { conversationId } : {}) }),
        signal: controller.signal
      });
      const data = await response.json() as { answer?: string; message?: string; provider?: string; conversationId?: string };
      if (!response.ok || !data.answer) throw new Error(data.message || "JARVIS couldn't answer that request.");
      if (data.conversationId) { setConversationId(data.conversationId); localStorage.setItem("jarvis_conversation_id", data.conversationId); }
      setMessages(current => [...current, { role: "assistant", content: data.answer!, at: new Date().toISOString() }]);
      setHealth(current => current ? { ...current, selectedProvider: data.provider || current.selectedProvider } : current);
      if (speakReply && voiceEnabled) speak(data.answer);
      else setStatus("idle");
    } catch (cause) {
      setError(cause instanceof Error && cause.name === "AbortError" ? "JARVIS took longer than 45 seconds to respond. Try again." : cause instanceof Error ? cause.message : "Unknown error.");
      setStatus("error");
    } finally { window.clearTimeout(timeout); }
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) { setError("Speech playback isn't supported in this browser."); setStatus("idle"); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1.02;
    utterance.pitch = 0.92;
    utterance.onstart = () => setStatus("speaking");
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");
    window.speechSynthesis.speak(utterance);
  }

  function toggleVoice() {
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const SpeechRecognitionCtor = (window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) { setError("Live speech recognition isn't available in this browser. Try Chrome, or use the text box."); return; }
    if (!accessToken) { setError("Connect your private JARVIS access token before starting a voice session."); return; }
    setError("");
    transcriptRef.current = "";
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = event => {
      transcriptRef.current = Array.from(event.results).map(result => result[0]?.transcript || "").join(" ").trim();
      setDraft(transcriptRef.current);
    };
    recognition.onerror = event => {
      setListening(false);
      setError(event.error === "not-allowed" ? "Microphone permission was denied. Allow microphone access in Chrome settings." : "Voice input stopped. Please try again.");
    };
    recognition.onend = () => {
      setListening(false);
      const transcript = transcriptRef.current;
      if (transcript) void sendText(transcript, true);
    };
    recognitionRef.current = recognition;
    setListening(true);
    try { recognition.start(); } catch { setListening(false); setError("The microphone couldn't start. Try again."); }
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setStatus("idle");
  }

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!taskDraft.trim() || !accessToken) return;
    const description = [taskKind, taskSubject.trim() ? "Subject: " + taskSubject.trim() : "", taskDue ? "Due: " + new Date(taskDue).toISOString() : ""].filter(Boolean).join(" | ");
    const response = await fetch("/api/tasks", {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
      body: JSON.stringify({ title: taskDraft.trim(), description, ...(taskDue ? { dueAt: new Date(taskDue).toISOString() } : {}) })
    });
    if (!response.ok) { setError("I couldn't save that school item."); return; }
    const data = await response.json() as { task: Task };
    setTasks(current => [data.task, ...current]);
    setTaskDraft(""); setTaskSubject(""); setTaskDue("");
  }

  async function toggleTask(task: Task) {
    if (!accessToken) return;
    const nextStatus = task.status === "done" ? "open" : "done";
    const response = await fetch("/api/tasks/" + task.id, {
      method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
      body: JSON.stringify({ status: nextStatus })
    });
    if (!response.ok) { setError("I couldn't update that item."); return; }
    setTasks(current => current.map(item => item.id === task.id ? { ...item, status: nextStatus } : item));
  }

  async function addMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memoryDraft.trim() || !accessToken) return;
    const response = await fetch("/api/memory", {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
      body: JSON.stringify({ content: memoryDraft.trim(), category: memoryCategory, importance: 4 })
    });
    if (!response.ok) { setError("I couldn't save that memory."); return; }
    const data = await response.json() as { memory: Memory };
    setMemories(current => [data.memory, ...current]);
    setMemoryDraft("");
  }

  async function saveAccess() {
    const next = tokenDraft.trim();
    if (!next) {
      await fetch("/api/auth/session", { method: "DELETE" });
      setAccessToken("");
      setError("Signed out of this browser. Your server-side memory is still safe.");
      return;
    }
    const response = await fetch("/api/auth/session", { method: "POST", headers: { authorization: "Bearer " + next } });
    if (!response.ok) { setError("That access token was not accepted."); return; }
    setAccessToken("cookie");
    setTokenDraft("");
    setError("");
  }

  function newConversation() {
    setConversationId(""); localStorage.removeItem("jarvis_conversation_id");
    setMessages([initialMessage]); setError("");
  }

  function exportMemory() {
    const payload = { product: "JARVIS", version: 1, exportedAt: new Date().toISOString(), messages, tasks, memories };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "jarvis-memory-extract.json"; anchor.click();
    URL.revokeObjectURL(url);
  }

  const providers = [health?.providers.groq ? "Groq" : null, health?.providers.google ? "Gemini" : null].filter(Boolean);
  const openTasks = tasks.filter(task => task.status !== "done" && task.status !== "cancelled" && /^(homework|exam|quiz|project|study session)(\s*\||$)/i.test(task.description));
  const dueSoon = openTasks.filter(task => task.dueAt && new Date(task.dueAt).getTime() >= Date.now() && new Date(task.dueAt).getTime() < Date.now() + 7 * 86400000).length;

  return (
    <main className="app-shell">
      <nav className="rail" aria-label="Main navigation">
        <a className="rail-logo" href="#home" aria-label="JARVIS home"><span className="rail-orb">J</span></a>
        <a className={activeSection === "home" ? "rail-link active" : "rail-link"} href="#home" title="Home" onClick={() => setActiveSection("home")}>⌂</a>
        <a className={activeSection === "school" ? "rail-link active" : "rail-link"} href="#school" title="School" onClick={() => setActiveSection("school")}>▤</a>
        <a className={activeSection === "memory" ? "rail-link active" : "rail-link"} href="#memory" title="Memory" onClick={() => setActiveSection("memory")}>◷</a>
        <a className={activeSection === "skills" ? "rail-link active" : "rail-link"} href="#skills" title="Skills" onClick={() => setActiveSection("skills")}>✧</a>
        <span className="rail-spacer" />
        <a className="rail-link" href="#settings" title="Settings" onClick={() => setActiveSection("settings")}>⚙</a>
      </nav>

      <div className="workspace" id="home">
        <header className="topbar">
          <a className="brand" href="#home"><span className="brand-mark">J</span><span>JARVIS</span><small>PERSONAL AI</small></a>
          <div className="top-meta"><span className={health ? "live-dot" : "offline-dot"} />{health ? "ONLINE" : "CONNECTING"}<span className="top-separator" />{providers.length ? providers.join(" + ") : "WAITING FOR PROVIDER"}</div>
        </header>

        {!accessToken && <form className="auth-inline" onSubmit={event => { event.preventDefault(); void saveAccess(); }}>
          <div><strong>Connect your private workspace</strong><span>Your memory is safe on the server. Sign in once to restore it in this browser.</span></div>
          <input type="password" autoComplete="off" aria-label="JARVIS access token" placeholder="Paste your JARVIS access token" value={tokenDraft} onChange={event => setTokenDraft(event.target.value)} />
          <button type="submit" disabled={!tokenDraft.trim()}>Connect</button>
        </form>}

        <section className="hero" aria-label="JARVIS assistant">
          <div className="hero-topline"><span className="brand-pill">✦ JARVIS INTELLIGENCE</span><span className="system-pill"><i className={health ? "live-dot" : "offline-dot"} />{health ? "SYSTEM READY" : "CONNECTING"}</span></div>
          <div className={"orb-stage " + (status === "thinking" || listening || status === "speaking" ? "orb-active" : "")} aria-label="Animated JARVIS energy sphere">
            <div className="orb-aura" />
            <div className="orb-orbit orbit-a" /><div className="orb-orbit orbit-b" />
            <div className="orb-sphere">
              <div className="orb-nebula" /><div className="orb-rays" />
              <div className="orb-ribbon ribbon-a" /><div className="orb-ribbon ribbon-b" /><div className="orb-ribbon ribbon-c" />
              <div className="orb-core" /><div className="orb-highlight" />
              <span className="orb-particle particle-a" /><span className="orb-particle particle-b" /><span className="orb-particle particle-c" />
            </div>
          </div>
          <h1>{listening ? "I'm listening." : status === "thinking" ? "One moment." : status === "speaking" ? "I'm speaking." : "Welcome back."}</h1>
          <p className="hero-copy">{listening ? "Speak naturally. I'll take it from here." : "What can I help you with today?"}</p>
          <div className="presence"><span className={status === "thinking" || listening || status === "speaking" ? "pulse-dot" : "live-dot"} />{listening ? "VOICE SESSION ACTIVE" : status === "thinking" ? "THINKING" : status === "speaking" ? "VOICE RESPONSE" : "READY WHEN YOU ARE"}</div>
        </section>

        <section className="composer-panel" aria-label="Talk to JARVIS">
          <form className="composer" onSubmit={event => { event.preventDefault(); void sendText(draft, voiceEnabled); }}>
            <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ask JARVIS anything…" aria-label="Message JARVIS" maxLength={8000} />
            <div className="composer-actions">
              <button className={listening ? "icon-button recording" : "icon-button"} type="button" onClick={toggleVoice} aria-label={listening ? "Stop voice input" : "Talk to JARVIS"} title={listening ? "Stop listening" : "Talk to JARVIS"}>{listening ? "■" : "🎙"}</button>
              {status === "speaking" && <button className="icon-button" type="button" onClick={stopSpeaking} aria-label="Stop speaking" title="Stop speaking">Ⅱ</button>}
              <button className="send-button" type="submit" disabled={!draft.trim() || status === "thinking"} aria-label="Send message">➤</button>
            </div>
          </form>
          <div className="composer-foot"><span>{listening ? "Listening in English (US) · tap the microphone to stop" : "Voice-first · English only · your private workspace"}</span><button type="button" className="text-button" onClick={() => setVoiceEnabled(value => !value)}>{voiceEnabled ? "Voice replies on" : "Voice replies off"}</button></div>
        </section>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <section className="suggestions" id="skills">
          <button type="button" onClick={() => void sendText("Help me organize my homework, exams, and school week.", voiceEnabled)}>▤ School planner</button>
          <button type="button" onClick={() => void sendText("What homework and exams do I have coming up? Use my saved school data.", voiceEnabled)}>◷ Upcoming work</button>
          <button type="button" onClick={() => void sendText("Research this topic and show me the key facts and sources.", voiceEnabled)}>⌕ Research</button>
          <button type="button" onClick={() => void sendText("Help me break this goal into a practical step-by-step plan.", voiceEnabled)}>✧ Plan a goal</button>
          <button type="button" onClick={() => void sendText("Explain this to me like a tutor, then quiz me.", voiceEnabled)}>▣ Study coach</button>
        </section>

        <section className="conversation-panel" aria-label="Conversation history">
          <div className="section-heading"><div><span className="section-kicker">LIVE SESSION</span><h2>Conversation</h2></div><button type="button" className="text-button" onClick={newConversation}>New chat</button></div>
          <div className="chat-log" ref={logRef} aria-live="polite">
            {messages.slice(-12).map((message, index) => <article className={"message " + message.role} key={message.at + index}><span className="message-role">{message.role === "assistant" ? "JARVIS" : "YOU"}</span><p><MessageContent content={message.content} /></p>{message.role === "assistant" && <button type="button" className="speak-message" onClick={() => speak(message.content)} aria-label="Read this answer aloud">▶ Listen</button>}<time>{new Date(message.at).toLocaleTimeString("en-CA", { hour: "2-digit", minute: "2-digit" })}</time></article>)}
            {status === "thinking" && <div className="typing"><i /><i /><i /><span>JARVIS is thinking…</span></div>}
          </div>
        </section>

        <section className="dashboard-grid">
          <section className="info-card" id="school">
            <div className="section-heading"><div><span className="section-kicker">YOUR SCHOOL LIFE</span><h2>Homework & exams</h2></div><span className="stat-number">{openTasks.length}</span></div>
            <p className="card-subtitle">{dueSoon} item(s) due within 7 days · {tasks.filter(task => task.status === "done").length} completed</p>
            <form className="school-form" onSubmit={addTask}>
              <input value={taskDraft} onChange={event => setTaskDraft(event.target.value)} placeholder="e.g. Biology chapter 4 revision" aria-label="School task title" maxLength={200} />
              <div className="school-fields">
                <select value={taskKind} onChange={event => setTaskKind(event.target.value)} aria-label="School item type"><option>Homework</option><option>Exam</option><option>Quiz</option><option>Project</option><option>Study session</option></select>
                <input value={taskSubject} onChange={event => setTaskSubject(event.target.value)} placeholder="Subject / class" aria-label="Subject or class" maxLength={80} />
                <input type="datetime-local" value={taskDue} onChange={event => setTaskDue(event.target.value)} aria-label="Due date" />
                <button type="submit" disabled={!taskDraft.trim() || !accessToken}>Add</button>
              </div>
            </form>
            <div className="task-list">
              {openTasks.slice(0, 8).map(task => <button className="task-row" key={task.id} onClick={() => void toggleTask(task)}><span className="task-check" /><span className="task-main"><strong>{task.title}</strong><small>{task.description || "School task"}{task.dueAt ? " · " + new Date(task.dueAt).toLocaleDateString("en-CA") : ""}</small></span><span className="task-arrow">✓</span></button>)}
              {!openTasks.length && <p className="empty-note">Add your classes, homework, exams, and due dates here. JARVIS will use them when you ask about your school week.</p>}
            </div>
          </section>

          <section className="info-card" id="memory">
            <div className="section-heading"><div><span className="section-kicker">LONG-TERM CONTEXT</span><h2>Memory</h2></div><button type="button" className="text-button" onClick={exportMemory}>Export ↧</button></div>
            <p className="card-subtitle">Saved to your private PostgreSQL workspace, with a local backup in this browser.</p>
            <form className="memory-form" onSubmit={addMemory}>
              <select value={memoryCategory} onChange={event => setMemoryCategory(event.target.value)} aria-label="Memory category"><option value="school">School / classes</option><option value="personal">Personal preference</option><option value="project">Project</option><option value="general">General</option></select>
              <input value={memoryDraft} onChange={event => setMemoryDraft(event.target.value)} placeholder="e.g. My classes are Math, English, and Biology" aria-label="Memory to save" maxLength={4000} />
              <button type="submit" disabled={!memoryDraft.trim() || !accessToken}>Save</button>
            </form>
            <div className="memory-list">{memories.slice(0, 4).map(memory => <div className="memory-item" key={memory.id}><span>{memory.category}</span><p>{memory.content}</p></div>)}{!memories.length && <p className="empty-note">Tell JARVIS what classes you take, how you like to study, and what it should remember.</p>}</div>
            <p className="privacy-note">Important: clearing browser cookies/site data can sign you out and erase the local backup. Your PostgreSQL memories remain on the server. Download an extract regularly so you have your own copy.</p>
          </section>
        </section>

        <section className="system-strip" id="settings">
          <div className="section-heading"><div><span className="section-kicker">SYSTEM STATUS</span><h2>Your JARVIS</h2></div><span className={health ? "status-ready" : "status-wait"}>{health ? "LIVE" : "CONNECTING"}</span></div>
          <div className="system-stats">
            <div><span>API</span><strong>{health ? "Online" : "Offline"}</strong></div>
            <div><span>GROQ</span><strong>{health?.providers.groq ? "Configured" : "Missing key"}</strong></div>
            <div><span>GEMINI</span><strong>{health?.providers.google ? "Configured" : "Missing key"}</strong></div>
            <div><span>DATABASE</span><strong>{health?.databaseConfigured ? "Connected" : "Not connected"}</strong></div>
            <div><span>MEMORIES</span><strong>{memories.length}</strong></div>
            <div><span>OPEN ITEMS</span><strong>{openTasks.length}</strong></div>
          </div>
          <div className="access-row">
            <input type="password" autoComplete="off" aria-label="Private JARVIS access token" placeholder="Private access token" value={tokenDraft} onChange={event => setTokenDraft(event.target.value)} />
            <button type="button" onClick={saveAccess}>{accessToken ? (tokenDraft.trim() ? "Update token" : "Sign out") : "Connect"}</button>
            <button type="button" className="text-button" onClick={exportMemory}>Download memory extract</button>
          </div>
        </section>

        <footer>JARVIS · PRIVATE BY DESIGN · ENGLISH EDITION</footer>
      </div>
    </main>
  );
}

function MessageContent({ content }: { content: string }) {
  const parts = content.split(/(https?:\/\/[^\s]+)/g);
  return <>{parts.map((part, index) => {
    if (!/^https?:\/\//i.test(part)) return part;
    const url = part.replace(/[),.;]+$/, "");
    const suffix = part.slice(url.length);
    return <><a key={index} href={url} target="_blank" rel="noreferrer">{url}</a>{suffix}</>;
  })}</>;
}
