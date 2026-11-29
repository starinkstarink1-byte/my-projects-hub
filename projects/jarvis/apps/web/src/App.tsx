import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string; at: string };
type Health = { status: string; databaseConfigured: boolean; providers: { groq: boolean; google: boolean }; selectedProvider: string | null };
type Task = { id: string; title: string; description: string; status: string; dueAt?: string | null };
type Memory = { id: string; category: string; content: string; importance: number };
type Recognition = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void;
};
type RecognitionWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

const initialMessage: Message = {
  role: "assistant",
  content: "Bonjour. Je suis JARVIS. Je suis prêt à vous écouter et à vous aider.",
  at: new Date().toISOString()
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [health, setHealth] = useState<Health | null>(null);
  const [status, setStatus] = useState<"idle" | "thinking" | "error" | "speaking">("idle");
  const [error, setError] = useState("");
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
  const [voiceShortcut, setVoiceShortcut] = useState<"Alt+Space" | "Ctrl+Space" | "F8">(() => {
    const saved = localStorage.getItem("jarvis_voice_shortcut");
    return saved === "Ctrl+Space" || saved === "F8" ? saved : "Alt+Space";
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"general" | "providers" | "school" | "memory">("general");
  const recognitionRef = useRef<Recognition | null>(null);
  const transcriptRef = useRef("");
  const handsFreeRef = useRef(false);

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
      else {
        setStatus("idle");
        if (speakReply && handsFreeRef.current) window.setTimeout(() => startListening(), 250);
      }
    } catch (cause) {
      setError(cause instanceof Error && cause.name === "AbortError" ? "JARVIS took longer than 45 seconds to respond. Try again." : cause instanceof Error ? cause.message : "Unknown error.");
      setStatus("error");
    } finally { window.clearTimeout(timeout); }
  }

  function speak(text: string) {
    if (typeof SpeechSynthesisUtterance === "undefined" || !window.speechSynthesis) {
      setError("Speech playback is not supported in this browser.");
      setStatus("idle");
      if (handsFreeRef.current) window.setTimeout(() => startListening(), 250);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-CA";
    utterance.rate = 0.98;
    utterance.pitch = 0.86;
    const voices = window.speechSynthesis.getVoices();
    const classicVoice = voices.find(voice => voice.lang.toLowerCase() === "fr-ca")
      || voices.find(voice => voice.lang.toLowerCase().startsWith("fr") && /google|microsoft|thomas|henri|paul/i.test(voice.name))
      || voices.find(voice => voice.lang.toLowerCase().startsWith("fr"));
    if (classicVoice) utterance.voice = classicVoice;
    utterance.onstart = () => setStatus("speaking");
    utterance.onend = () => { setStatus("idle"); if (handsFreeRef.current) window.setTimeout(() => startListening(), 250); };
    utterance.onerror = () => {
      setStatus("idle");
      if (handsFreeRef.current) window.setTimeout(() => startListening(), 250);
    };
    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    const SpeechRecognitionCtor = (window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor || !handsFreeRef.current || !accessToken) return;
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "fr-CA"; recognition.interimResults = true; recognition.continuous = false; recognition.maxAlternatives = 1;
    transcriptRef.current = "";
    recognition.onresult = event => { transcriptRef.current = Array.from(event.results).map(result => result[0]?.transcript || "").join(" ").trim(); };
    recognition.onerror = event => { setListening(false); handsFreeRef.current = false; setError(event.error === "not-allowed" ? "Microphone permission was denied. Allow microphone access in Chrome settings." : "Voice input stopped. Please try again."); };
    recognition.onend = () => { setListening(false); const transcript = transcriptRef.current; if (transcript) void sendText(transcript, true); else if (handsFreeRef.current) window.setTimeout(() => startListening(), 350); };
    recognitionRef.current = recognition; setListening(true);
    try { recognition.start(); } catch { setListening(false); handsFreeRef.current = false; setError("The microphone could not start. Try again."); }
  }

  function toggleVoice() {
    if (status === "thinking") return;
    if (status === "speaking") {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      handsFreeRef.current = false;
      setStatus("idle");
      return;
    }
    if (listening) { handsFreeRef.current = false; recognitionRef.current?.stop(); setListening(false); return; }
    if (!accessToken) { setError("Connect your private JARVIS workspace before starting a voice session."); return; }
    const SpeechRecognitionCtor = (window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) { setError("Live speech recognition is not available here. Use Chrome and allow microphone access."); return; }
    setError(""); handsFreeRef.current = true; startListening();
  }

  function updateVoiceShortcut(value: string) {
    const next: "Alt+Space" | "Ctrl+Space" | "F8" = value === "Ctrl+Space" || value === "F8" ? value : "Alt+Space";
    setVoiceShortcut(next);
    localStorage.setItem("jarvis_voice_shortcut", next);
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
      const matches = voiceShortcut === "Alt+Space"
        ? event.altKey && !event.ctrlKey && !event.metaKey && event.code === "Space"
        : voiceShortcut === "Ctrl+Space"
          ? event.ctrlKey && !event.altKey && !event.metaKey && event.code === "Space"
          : event.code === "F8";
      if (!matches) return;
      event.preventDefault();
      toggleVoice();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [voiceShortcut, listening, accessToken, status]);

  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    handsFreeRef.current = false; recognitionRef.current?.stop(); setListening(false); setStatus("idle");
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

  async function exportMemory() {
    if (!accessToken) { setError("Connect your private workspace before exporting memory."); return; }
    try {
      const response = await fetch("/api/export", {
        headers: { authorization: "Bearer " + accessToken },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("The server could not prepare your complete memory extract.");
      const payload = await response.json();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = "jarvis-memory-extract.json"; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError("");
    } catch {
      setError("I couldn't download the complete server memory. Please try again.");
    }
  }

  const providers = [health?.providers.groq ? "Groq" : null, health?.providers.google ? "Gemini" : null].filter(Boolean);
  const openTasks = tasks.filter(task => task.status !== "done" && task.status !== "cancelled" && /^(homework|exam|quiz|project|study session)(\s*\||$)/i.test(task.description));
  const dueSoon = openTasks.filter(task => task.dueAt && new Date(task.dueAt).getTime() >= Date.now() && new Date(task.dueAt).getTime() < Date.now() + 7 * 86400000).length;

  return (
    <main className="jarvis-shell">
      <header className="minimal-topbar"><div className="wordmark"><span className="wordmark-icon">J</span>JARVIS</div><div className="topbar-right"><span className="connection-state"><i className={health ? "state-dot online" : "state-dot"}/>{health ? "ONLINE" : "CONNECTING"}</span><button className="settings-trigger" onClick={() => setSettingsOpen(true)} aria-label="Settings">⚙</button></div></header>
      {!accessToken && <form className="connect-strip" onSubmit={e=>{e.preventDefault();void saveAccess();}}><span>Connect private workspace</span><input type="password" autoComplete="off" placeholder="Access token" value={tokenDraft} onChange={e=>setTokenDraft(e.target.value)}/><button disabled={!tokenDraft.trim()}>Connect</button></form>}
      <section className="live-assistant">
        <div
          className={"orb-universe "+(status==="thinking"?"is-thinking ":"")+(listening?"is-listening ":"")+(status==="speaking"?"is-speaking":"")}
          role="button"
          tabIndex={0}
          aria-label={listening ? "Stop listening" : status === "speaking" ? "Stop JARVIS speaking" : "Talk to JARVIS"}
          aria-pressed={listening}
          onClick={toggleVoice}
          onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();toggleVoice();}}}
          style={{cursor:"pointer"}}
        >
          <div className="orb-halo halo-one"/><div className="orb-halo halo-two"/><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-ring ring-three"/>
          <div className="orb-body"><div className="orb-depth"/><div className="orb-cloud cloud-one"/><div className="orb-cloud cloud-two"/><div className="orb-light light-one"/><div className="orb-light light-two"/><div className="orb-light light-three"/><div className="orb-filament filament-one"/><div className="orb-filament filament-two"/><div className="orb-filament filament-three"/><div className="orb-heart"/><div className="orb-glint"/><i className="orb-star star-one"/><i className="orb-star star-two"/><i className="orb-star star-three"/></div>
        </div>
        <div className="assistant-status"><span className="assistant-eyebrow">YOUR PERSONAL ASSISTANT</span><h1>{listening?"I'm listening":status==="thinking"?"Thinking":status==="speaking"?"Speaking":status==="error"?"Connection issue":"I'm here."}</h1><p>{listening?"Speak naturally. I'm listening.":status==="thinking"?"Give me a moment.":status==="speaking"?"Here's what I found.":status==="error"?"Let's try again.":"Tap the orb or press " + voiceShortcut.replace("+"," + ") + "."}</p><div className="activity-line"><i className={listening||status!=="idle"?"state-dot active":"state-dot online"}/>{listening?"LIVE VOICE SESSION":status==="thinking"?"PROCESSING":status==="speaking"?"VOICE RESPONSE":status==="error"?"NEEDS ATTENTION":"READY"}</div></div>
      </section>
      {error&&<div className="minimal-error" role="alert">{error}</div>}
      <div aria-live="polite" style={{position:"absolute",width:1,height:1,padding:0,margin:-1,overflow:"hidden",clip:"rect(0,0,0,0)",whiteSpace:"nowrap",border:0}}>{messages[messages.length-1]?.content||""}</div>
      <footer className="minimal-footer"><span>PRIVÉ · FRANÇAIS · VOICE FIRST</span><button onClick={()=>setSettingsOpen(true)}>SETTINGS</button></footer>
      {settingsOpen&&<div className="settings-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSettingsOpen(false);}}><section className="settings-panel" role="dialog" aria-modal="true" aria-label="JARVIS settings">
        <header className="settings-header"><div><span>JARVIS CONTROL</span><h2>Settings</h2></div><button onClick={()=>setSettingsOpen(false)} aria-label="Close">×</button></header>
        <nav className="settings-tabs"><button className={settingsTab==="general"?"selected":""} onClick={()=>setSettingsTab("general")}>General</button><button className={settingsTab==="providers"?"selected":""} onClick={()=>setSettingsTab("providers")}>AI keys</button><button className={settingsTab==="school"?"selected":""} onClick={()=>setSettingsTab("school")}>School</button><button className={settingsTab==="memory"?"selected":""} onClick={()=>setSettingsTab("memory")}>Memory</button></nav>
        {settingsTab==="general"&&<div className="settings-content"><div className="setting-row"><div><strong>Voice replies</strong><small>Speak answers out loud</small></div><button className={voiceEnabled?"toggle on":"toggle"} onClick={()=>setVoiceEnabled(v=>!v)}>{voiceEnabled?"ON":"OFF"}</button></div><div className="setting-row"><div><strong>Language</strong><small>Assistant and speech</small></div><b>FRANÇAIS (CANADA)</b></div><div className="setting-row"><div><strong>Voice shortcut</strong><small>Start or stop hands-free listening</small></div><select aria-label="Voice shortcut" value={voiceShortcut} onChange={e=>updateVoiceShortcut(e.target.value)} style={{background:"#102a48",color:"#dff8ff",border:"1px solid #91b9d544",borderRadius:10,padding:"8px 10px",fontSize:10}}><option value="Alt+Space">Alt + Space</option><option value="Ctrl+Space">Ctrl + Space</option><option value="F8">F8</option></select></div><form className="settings-connect" onSubmit={e=>{e.preventDefault();void saveAccess();}}><input type="password" autoComplete="off" placeholder="Private access token" value={tokenDraft} onChange={e=>setTokenDraft(e.target.value)}/><button>{accessToken?(tokenDraft.trim()?"Update":"Sign out"):"Connect"}</button></form><button className="settings-secondary" onClick={newConversation}>New conversation</button></div>}
        {settingsTab==="providers"&&<div className="settings-content"><p className="settings-note">API keys stay encrypted on Cloudflare. Never paste secrets into chat or browser storage.</p>{[["Groq",health?.providers.groq],["Google Gemini",health?.providers.google],["PostgreSQL",health?.databaseConfigured]].map(([name,ok])=><div className="provider-row"><div><strong>{name}</strong><small>Cloud service</small></div><span className={ok?"provider-ready":"provider-missing"}>{ok?"CONNECTED":"NOT SET"}</span></div>)}<p className="settings-note">Add or rotate keys in Cloudflare → Workers & Pages → jarvis-personal → Settings → Variables and Secrets. Save as encrypted secrets. Free quotas apply.</p></div>}
        {settingsTab==="school"&&<div className="settings-content"><p className="settings-note">I only use school details you save. I never guess classes or due dates.</p><form className="school-mini-form" onSubmit={addTask}><input value={taskDraft} onChange={e=>setTaskDraft(e.target.value)} placeholder="Homework, exam or project"/><select value={taskKind} onChange={e=>setTaskKind(e.target.value)}><option>Homework</option><option>Exam</option><option>Quiz</option><option>Project</option><option>Study session</option></select><input value={taskSubject} onChange={e=>setTaskSubject(e.target.value)} placeholder="Subject / class"/><input type="datetime-local" value={taskDue} onChange={e=>setTaskDue(e.target.value)}/><button disabled={!taskDraft.trim()||!accessToken}>Save school item</button></form><div className="settings-list">{openTasks.slice(0,10).map(t=><button className="settings-list-row" key={t.id} onClick={()=>void toggleTask(t)}><span>{t.title}<small>{t.description}</small></span><b>✓</b></button>)}</div></div>}
        {settingsTab==="memory"&&<div className="settings-content"><p className="settings-note">Server memory stays in PostgreSQL. Clearing cookies signs you out and removes local browser backup, not server memories. Export a copy regularly.</p><form className="memory-mini-form" onSubmit={addMemory}><select value={memoryCategory} onChange={e=>setMemoryCategory(e.target.value)}><option value="school">School / classes</option><option value="personal">Personal preference</option><option value="project">Project</option><option value="general">General</option></select><textarea value={memoryDraft} onChange={e=>setMemoryDraft(e.target.value)} placeholder="What should JARVIS remember?"/><button disabled={!memoryDraft.trim()||!accessToken}>Save memory</button></form>{memories.slice(0,12).map(m=><div className="memory-plain" key={m.id}><small>{m.category}</small>{m.content}</div>)}<button className="settings-secondary" onClick={exportMemory}>Download memory extract</button></div>}
      </section></div>}
    </main>
  );

}

