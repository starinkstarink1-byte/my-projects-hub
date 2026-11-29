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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"general" | "school" | "memory" | "providers">("general");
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
    return (
    <main className="jarvis-shell">
      <header className="minimal-topbar">
        <div className="wordmark"><span className="wordmark-icon">J</span><span>JARVIS</span></div>
        <div className="topbar-right">
          <span className="connection-state"><i className={health ? "state-dot online" : "state-dot"} />{health ? "ONLINE" : "CONNECTING"}</span>
          <button className="settings-trigger" type="button" onClick={() => setSettingsOpen(true)} aria-label="Open settings" title="Settings">☼</button>
        </div>
      </header>

      {!accessToken && <form className="connect-strip" onSubmit={event => { event.preventDefault(); void saveAccess(); }}>
        <span>Connect your private workspace</span>
        <input type="password" autoComplete="off" aria-label="JARVIS access token" placeholder="Private access token" value={tokenDraft} onChange={event => setTokenDraft(event.target.value)} />
        <button type="submit" disabled={!tokenDraft.trim()}>Connect</button>
      </form>}

      <section className="live-assistant" aria-label="Live JARVIS assistant">
        <div className={"orb-universe " + (status === "thinking" ? "is-thinking" : "") + (listening ? " is-listening" : "") + (status === "speaking" ? " is-speaking" : "")}>
          <div className="orb-halo halo-one" />
          <div className="orb-halo halo-two" />
          <div className="orb-ring ring-one" />
          <div className="orb-ring ring-two" />
          <div className="orb-ring ring-three" />
          <div className="orb-body">
            <div className="orb-depth" />
            <div className="orb-cloud cloud-one" />
            <div className="orb-cloud cloud-two" />
            <div className="orb-light light-one" />
            <div className="orb-light light-two" />
            <div className="orb-light light-three" />
            <div className="orb-filament filament-one" />
            <div className="orb-filament filament-two" />
            <div className="orb-filament filament-three" />
            <div className="orb-heart" />
            <div className="orb-glint" />
            <span className="orb-star star-one" /><span className="orb-star star-two" /><span className="orb-star star-three" />
          </div>
        </div>
        <div className="assistant-status">
          <span className="assistant-eyebrow">YOUR PERSONAL ASSISTANT</span>
          <h1>{listening ? "I'm listening" : status === "thinking" ? "Thinking" : status === "speaking" ? "Speaking" : "I'm here."}</h1>
          <p>{listening ? "Speak naturally. I'm listening to you." : status === "thinking" ? "Give me a moment to think." : status === "speaking" ? "Here's what I found for you." : "What would you like to do today?"}</p>
          <div className="activity-line"><i className={status === "idle" && !listening ? "state-dot online" : "state-dot active"} />{listening ? "LIVE VOICE SESSION" : status === "thinking" ? "PROCESSING YOUR REQUEST" : status === "speaking" ? "VOICE RESPONSE" : "READY"}</div>
        </div>

        <div className="live-controls">
          <button type="button" className={"main-mic " + (listening ? "recording" : "")} onClick={toggleVoice} aria-label={listening ? "Stop listening" : "Start talking"} title={listening ? "Stop listening" : "Talk to JARVIS"}>
            {listening ? "Ⅱ" : "⌁"}
          </button>
          {status === "speaking" && <button type="button" className="stop-voice" onClick={stopSpeaking}>Stop voice</button>}
          <span>{listening ? "Tap to end session" : "Tap the orb button to talk"}</span>
        </div>
      </section>

      <section className="minimal-input" aria-label="Ask JARVIS">
        <form onSubmit={event => { event.preventDefault(); void sendText(draft, voiceEnabled); }}>
          <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Or type a message to JARVIS…" aria-label="Type to JARVIS" maxLength={8000} />
          <button type="submit" disabled={!draft.trim() || status === "thinking"} aria-label="Send message">↗</button>
        </form>
      </section>

      {error && <div className="minimal-error" role="alert">{error}</div>}

      <section className="response-stage" aria-live="polite">
        {messages.slice(-4).map((message, index) => (
          <div className={"response-line " + message.role} key={message.at + index}>
            <span>{message.role === "assistant" ? "JARVIS" : "YOU"}</span>
            <p><MessageContent content={message.content} /></p>
          </div>
        ))}
        {status === "thinking" && <div className="response-thinking"><i /><i /><i /> JARVIS is thinking</div>}
      </section>

      <footer className="minimal-footer">
        <span>PRIVATE · ENGLISH · VOICE FIRST</span>
        <button type="button" onClick={() => setSettingsOpen(true)}>SETTINGS</button>
      </footer>

      {settingsOpen && <div className="settings-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSettingsOpen(false); }}>
        <section className="settings-panel" role="dialog" aria-modal="true" aria-label="JARVIS settings">
          <header className="settings-header"><div><span>JARVIS CONTROL</span><h2>Settings</h2></div><button type="button" onClick={() => setSettingsOpen(false)} aria-label="Close settings">×</button></header>
          <nav className="settings-tabs">
            <button className={settingsTab === "general" ? "selected" : ""} onClick={() => setSettingsTab("general")}>General</button>
            <button className={settingsTab === "providers" ? "selected" : ""} onClick={() => setSettingsTab("providers")}>AI keys</button>
            <button className={settingsTab === "school" ? "selected" : ""} onClick={() => setSettingsTab("school")}>School</button>
            <button className={settingsTab === "memory" ? "selected" : ""} onClick={() => setSettingsTab("memory")}>Memory</button>
          </nav>

          {settingsTab === "general" && <div className="settings-content">
            <div className="setting-row"><div><strong>Voice replies</strong><small>JARVIS speaks answers out loud</small></div><button className={voiceEnabled ? "toggle on" : "toggle"} onClick={() => setVoiceEnabled(value => !value)}>{voiceEnabled ? "ON" : "OFF"}</button></div>
            <div className="setting-row"><div><strong>Language</strong><small>Speech recognition and responses</small></div><b>English (US)</b></div>
            <div className="setting-row"><div><strong>Workspace</strong><small>{accessToken ? "Private session connected" : "Not connected"}</small></div><b>{accessToken ? "CONNECTED" : "OFFLINE"}</b></div>
            <form className="settings-connect" onSubmit={event => { event.preventDefault(); void saveAccess(); }}>
              <input type="password" autoComplete="off" placeholder="Private access token" aria-label="Private access token" value={tokenDraft} onChange={event => setTokenDraft(event.target.value)} />
              <button type="submit">{accessToken ? (tokenDraft.trim() ? "Update" : "Sign out") : "Connect"}</button>
            </form>
            <button className="settings-secondary" onClick={newConversation}>Start a new conversation</button>
          </div>}

          {settingsTab === "providers" && <div className="settings-content">
            <p className="settings-note">Provider keys stay encrypted on the Cloudflare server. Never paste secret API keys into the chat or browser storage.</p>
            <div className="provider-row"><div><strong>Groq</strong><small>Primary AI provider</small></div><span className={health?.providers.groq ? "provider-ready" : "provider-missing"}>{health?.providers.groq ? "CONNECTED" : "NOT SET"}</span></div>
            <div className="provider-row"><div><strong>Google Gemini</strong><small>Fallback and research provider</small></div><span className={health?.providers.google ? "provider-ready" : "provider-missing"}>{health?.providers.google ? "CONNECTED" : "NOT SET"}</span></div>
            <div className="provider-row"><div><strong>Memory database</strong><small>Persistent private workspace</small></div><span className={health?.databaseConfigured ? "provider-ready" : "provider-missing"}>{health?.databaseConfigured ? "CONNECTED" : "NOT SET"}</span></div>
            <p className="settings-note">To add or rotate a key, use Cloudflare → Workers & Pages → jarvis-personal → Settings → Variables and Secrets. Add it as an encrypted secret, then redeploy. Free provider quotas may apply.</p>
          </div>}

          {settingsTab === "school" && <div className="settings-content">
            <p className="settings-note">JARVIS only uses the school information you save. It will never guess your classes or deadlines.</p>
            <form className="school-mini-form" onSubmit={addTask}>
              <input value={taskDraft} onChange={event => setTaskDraft(event.target.value)} placeholder="Homework, exam or project" aria-label="School task" />
              <select value={taskKind} onChange={event => setTaskKind(event.target.value)}><option>Homework</option><option>Exam</option><option>Quiz</option><option>Project</option><option>Study session</option></select>
              <input value={taskSubject} onChange={event => setTaskSubject(event.target.value)} placeholder="Subject / class" aria-label="Subject" />
              <input type="datetime-local" value={taskDue} onChange={event => setTaskDue(event.target.value)} aria-label="Due date" />
              <button type="submit" disabled={!taskDraft.trim() || !accessToken}>Save school item</button>
            </form>
            <div className="settings-list">{openTasks.slice(0, 10).map(task => <button className="settings-list-row" key={task.id} onClick={() => void toggleTask(task)}><span>{task.title}<small>{task.description}{task.dueAt ? " · " + new Date(task.dueAt).toLocaleDateString("en-CA") : ""}</small></span><b>✓</b></button>)}{!openTasks.length && <p className="settings-note">No school items saved yet.</p>}</div>
          </div>}

          {settingsTab === "memory" && <div className="settings-content">
            <p className="settings-note">Your long-term memory is stored in PostgreSQL. Clearing browser cookies signs you out and removes only local browser data, not server memories. Export a copy before clearing site data.</p>
            <form className="memory-mini-form" onSubmit={addMemory}>
              <select value={memoryCategory} onChange={event => setMemoryCategory(event.target.value)}><option value="school">School / classes</option><option value="personal">Personal preference</option><option value="project">Project</option><option value="general">General</option></select>
              <textarea value={memoryDraft} onChange={event => setMemoryDraft(event.target.value)} placeholder="What should JARVIS remember?" aria-label="Memory content" />
              <button type="submit" disabled={!memoryDraft.trim() || !accessToken}>Save memory</button>
            </form>
            <div className="settings-list">{memories.slice(0, 12).map(memory => <div className="memory-plain" key={memory.id}><small>{memory.category}</small>{memory.content}</div>)}{!memories.length && <p className="settings-note">No saved memories yet.</p>}</div>
            <button className="settings-secondary" onClick={exportMemory}>Download memory extract (.json)</button>
          </div>}
        </section>
      </div>}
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
