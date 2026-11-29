# JARVIS blue interface prototype

This is the first browser-only UI prototype for the personal JARVIS project.

## What is included
- Dark navy / electric-blue visual identity and animated assistant orb.
- Live-reaction panel that demonstrates understanding, planning, working, and ready states.
- Text-chat interaction with clearly labelled demo responses.
- Responsive layout for desktop and mobile browsers.

## Important boundary
This is a front-end prototype, not a connected assistant. It does not call an LLM, save persistent memory, access personal accounts, use a microphone, or place/receive telephone calls. Those integrations must be implemented and tested separately.

## Run
Open `index.html` in a modern browser. No build tools or dependencies are required.

## Next implementation milestones
1. Add a secure API and real model-provider adapter; keep API keys server-side.
2. Add authenticated single-owner chat and durable conversation history.
3. Add a transparent task/activity stream and permission-checked tools.
4. Add browser microphone speech input and male-voice TTS after choosing providers.
5. Add PSTN calls/SMS only after explicit budget and provider setup; never expose credentials in client code.
