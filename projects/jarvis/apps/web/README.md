# JARVIS desktop application

This is the active React + Vite desktop application. The orb is rendered as a spherical core: light-ray effects are clipped inside the sphere; orbital rings remain outside as separate decorative layers.

Run from the projects/jarvis workspace:

    pnpm install
    pnpm dev:api
    pnpm dev:web

Vite proxies /api requests to http://127.0.0.1:8787 by default. Provider secrets belong only in the API process environment or hosting secret manager.
