# JARVIS — Voice-first Liquid Glass

A minimal, local-first desktop/web assistant. The orb is the interface: no chat bubbles, no transcript panel.

## Included

- Canvas plasma orb with idle, listening, thinking and speaking states.
- Voice conversation loop using Chrome's Web Speech Recognition.
- Local LLM through Ollama's `/api/chat` endpoint.
- Optional ElevenLabs TTS through a local server proxy. API keys stay in a local `.env` file and are never sent to the browser.
- Browser speech synthesis fallback at no cost.
- Configurable voice shortcut, language and voice mode.
- No Cloudflare, no paid hosting, no external cloud runtime.

## Run on your computer

Requirements: Node.js 20+ and Ollama installed locally.

1. Install a small local model:
   ```bash
   ollama pull qwen2.5:3b
   ```
2. In this folder, copy `.env.example` to `.env` if you want to enable optional ElevenLabs TTS. The default works without it.
3. Start JARVIS:
   ```bash
   npm start
   ```
4. Open http://127.0.0.1:4173 in Chrome and allow microphone access.
5. Tap the orb or use the configured shortcut. Press Escape or the stop button to end the session.

## Voice

The free local fallback uses the voices available in Chrome/your operating system. Browser speech recognition has limited browser support and may use a browser-provided online recognition service. For a fully local STT engine, the next step is to add whisper.cpp or faster-whisper.

ElevenLabs has a free tier with limited monthly credits. It is optional: create a key only if you want that voice, put it in the private local `.env` file, and never commit that file. The included default voice ID is a configurable starting point; availability depends on the account.

## Current boundaries

- This is a local web app, not yet a globally hosted assistant.
- Ollama must be running on the same computer.
- Real telephone/PSTN calls, wake-word listening while the browser is closed, OS-level control, long-term memory, and autonomous agents are not implemented yet.
- The browser must remain open for voice sessions.

## Architecture

Chrome UI → local Node server → Ollama (local model). Optional TTS: local Node server → ElevenLabs. The API key remains server-side.
