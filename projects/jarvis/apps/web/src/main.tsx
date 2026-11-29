import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

function App() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">J</span><span>JARVIS<small>PERSONAL SYSTEM</small></span></div>
        <nav aria-label="Navigation principale">
          <a className="active" href="#overview">◈ <span>Vue générale</span></a>
          <a href="#assistant">✳ <span>Assistant</span></a>
          <a href="#tasks">▤ <span>Tâches</span></a>
          <a href="#memory">⌘ <span>Mémoire</span></a>
          <a href="#activity">◷ <span>Activité</span></a>
          <a href="#settings">⚙ <span>Paramètres</span></a>
        </nav>
        <div className="sidebar-foot"><span className="pulse" /> SYSTÈME LOCAL · M1</div>
      </aside>
      <section className="main" id="overview">
        <header className="topbar"><div><p className="eyebrow">PERSONAL COMMAND CENTER</p><h1>Bonjour.</h1><p className="muted">Votre espace de contrôle JARVIS est initialisé.</p></div><div className="profile"><span className="pulse" /> MODE DÉVELOPPEMENT</div></header>
        <div className="grid">
          <section className="orb-panel">
            <div className="orb"><div className="orb-core" /><i /><b /></div>
            <p className="orb-label">J.A.R.V.I.S.</p><p className="muted">JUST A RATHER VERY INTELLIGENT SYSTEM</p>
            <div className="status-line"><span className="pulse" /> Interface opérationnelle <span className="separator">·</span> IA non connectée</div>
          </section>
          <section className="panel assistant" id="assistant"><div className="panel-head"><div><p className="eyebrow">INTERFACE</p><h2>Assistant</h2></div><span className="tag">M1 · SQUELETTE</span></div><div className="message"><span className="avatar">J</span><p><strong>JARVIS</strong><br/>Le tableau de bord est prêt. Le moteur IA sera connecté dans une prochaine étape sécurisée.</p></div><div className="composer"><input disabled placeholder="Le chat IA sera activé après connexion du fournisseur…" aria-label="Message à JARVIS" /><button disabled>Envoyer</button></div></section>
          <section className="panel" id="tasks"><div className="panel-head"><div><p className="eyebrow">WORKSPACE</p><h2>Prochaines étapes</h2></div><span className="tag">0 / 4</span></div><ul className="steps"><li><span>01</span> Authentification propriétaire</li><li><span>02</span> Persistance PostgreSQL</li><li><span>03</span> Connexion Claude / OpenAI</li><li><span>04</span> Mémoire et orchestration</li></ul></section>
          <section className="panel system" id="activity"><div className="panel-head"><div><p className="eyebrow">ÉTAT DES SERVICES</p><h2>Système</h2></div><span className="tag">DEV</span></div><div className="service"><span>Dashboard</span><b className="ok">ACTIF</b></div><div className="service"><span>API Fastify</span><b className="pending">À LANCER</b></div><div className="service"><span>Worker</span><b className="pending">SQUELETTE</b></div><div className="service"><span>Base PostgreSQL</span><b className="pending">NON CONFIGURÉE</b></div><div className="service"><span>Modèle IA</span><b className="pending">NON CONNECTÉ</b></div></section>
        </div>
        <footer>JARVIS M1 · Prototype technique · Aucune action externe activée</footer>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
