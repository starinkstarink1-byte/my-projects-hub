# Ragdoll Hoops

**Status:** Active development

**Primary repository:** https://github.com/starinkstarink1-byte/ragdoll-hoops

**Goal:** A chaotic arcade basketball game inspired by Basket Random, upgraded with ragdoll physics, readable skill-based shooting, dunks, and a polished retro presentation.

## Platform scope

- Target desktop browsers on PC (Chrome, Edge, Firefox).
- Keyboard controls are the supported input method.
- Mobile phones, touch controls, responsive mobile layout, and mobile-device testing are explicitly out of scope.

## Collaboration rules

- The primary source of truth for game code remains the linked primary repository above.
- ChatGPT and Claude inspect the latest repository state before changes.
- Work in small milestones; test each milestone before moving on.
- Avoid editing the same files simultaneously. ChatGPT implements; Claude (Haiku 5.5 Low) reviews read-only unless write access is explicitly granted.
- Never edit `main` directly. Use feature branches and draft PRs.
- Record decisions, completed milestones, known bugs, and next tasks here.
- Never claim a feature is tested unless it was actually run and checked.
- Prefer the fastest suitable model to minimize latency and token use.

## Current game baseline

The game is a single-file browser game (`index.html`) with:
- Local 2-player mode and 1-player mode against a CPU.
- Movement and jump controls for each player.
- Hold/release charged shooting with a visible power meter.
- Close-range dunk attempts.
- Ball possession, rim/backboard collisions, scoring, a 60-second clock and overtime.
- Procedural character motion; true joint-simulated active ragdoll physics is not implemented yet.

## Current milestones

### 1. Hoop physics and scoring

- Branch: [feature/hoop-physics-scoring](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/hoop-physics-scoring)
- Draft PR: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/1
- Added rim/backboard collision handling and downward-only scoring through the opening.
- Regression tests cover both hoops, rim grace, backboard bounce, timer/overtime, duplicate scoring and cleanup.
- Keep draft until the full desktop gameplay acceptance is complete.

### 2. 1P/2P shooting and dunk gameplay

- Branch: [feature/ragdoll-shooting-modes](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/ragdoll-shooting-modes)
- Draft PR: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/2
- Added solo CPU, local 2P, charged jump shots, dunk attempts, ball possession and CPU shot cooldown.
- Latest gameplay head at handoff: `34fe08576e3428ec2ce166e8cbd03817d65c146b`.
- GitHub Actions run #59 passed 23/23 regression tests.
- Claude reviewed the corrected dunk/charge and possession paths read-only; no blocker was found.

### 3. Basket Random-inspired art direction and full HUD

- Branch: [feature/basket-random-art-direction-hud](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/basket-random-art-direction-hud)
- Draft PR: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/3
- Current head: `ae243bbb4ede5527205c9ef387b6a17d0a9b70d8`.
- Rebuilt the HUD with arcade scoreboard panels, large blue/red scores, match status/clock, and shot-power meters.
- Reworked the court with warm wood boards, painted markings, crowd stands, lights, readable backboards, rims and nets.
- Redesigned the players with team jerseys, numbers, shorts, shoes, expressive faces and procedural reactions.
- GitHub Actions run #67 passed on the current head.
- Claude's read-only static review found no blockers. It identified a meter-reset edge case; both meters now reset on match end and restart.
- Browser.lol desktop smoke test: both 1P and 2P menu buttons start a match, the timer advances, and the court, characters, scoreboard and control HUD render. No page JavaScript errors were observed.
- Still pending: manually charge/release a human shot, verify a real basket, and inspect the HUD at a reduced desktop window size.


### 4. Basket Random controls, pixel rendering and timing shots

- Branch: [feature/br-controls-pixel-ragdoll](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/br-controls-pixel-ragdoll)
- Draft PR: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/4
- Current head: `b7215dd754651ec00eb55ab1a670ad2bc7533dd7`.
- Replaced directional movement with one shared team key: W for Blue and Up Arrow for Red. Each key makes both teammates jump/swing; releasing throws if the team has possession.
- Expanded the game to two players per side and changed the canvas to low-resolution nearest-neighbor rendering for a pixelated look.
- Replaced shot-power charging with a moving timing cursor and a green perfect-release window inspired by NBA 2K.
- Added contextual steals on contact during a jump and close-range dunk releases.
- GitHub Actions run #84 passed all 27 regression tests on the latest head.
- Claude Haiku 5.5 Low reviewed HEAD `e8a192c` and the latest code delta `7fdcfdc`: no blockers. Verified stolen-ball attachment, CPU shot timer reset, solo ArrowUp guard, and dunk release path.
- Browser.lol desktop smoke test: 1P and 2P menu starts work; pixel court, four player sprites, scoreboard and W/Up HUD render; timer advances. No game JS errors. Browser automation only sends quick key presses, so sustained hold/release, actual baskets, steals and dunks remain unverified.
- Important follow-ups: full manual hold/release gameplay acceptance; add visual feedback for GOOD timing; replace procedural limbs with articulated ragdoll constraints; then add tournament modes. Stolen-ball charge continues while the stealing key is held; release shoots. CPU shot timer resets after a steal.

## Tournament roadmap

- **Classic Cup:** 8/16-team single-elimination bracket, quarter-finals/semis/final, match results and champion screen.
- **Champions League-style:** 32 teams in 8 groups of 4, home/away group fixtures, standings (points, goal-difference equivalent/basket differential, points scored), top two qualify, then round of 16, quarter-finals, semi-finals and final.
- Persist tournament progress locally with a versioned save and migration; allow quick match results and resume.
- Tournament mode must use the same one-button core gameplay as quick match.

## Next priorities

1. Finish manual desktop acceptance for the one-button movement, green-window shots, steals, dunks and scoring.
2. Implement true articulated ragdoll constraints and spring-driven posture recovery for all four players.
3. Build Classic Cup and Champions League-style tournaments with persistent progress.
4. Tune hoop/backboard collisions, shot arcs, rim bounces and dunk feel; add pixel-art court/player variants and polish.

## Handoff

- Do not merge PR #1, #2, or #3 until their own acceptance checks pass and their stacked dependencies are resolved.
- PR #3 targets `feature/ragdoll-shooting-modes` so the art/HUD milestone remains separate from the gameplay milestone.
- Keep Browser.lol session `brl-v-v7-h0gxsydd81ls49zufzdb7mid31e9krl32hl69jxghit5r6iwtrdgk4` open; use that exact session for ongoing browser QA. The user handed control back and the latest feature-branch build is loaded in the game tab.
