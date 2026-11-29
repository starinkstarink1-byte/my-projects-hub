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

## Next priorities

1. Finish manual desktop acceptance for the current visual/gameplay milestones (shot meter, actual basket, reduced-window HUD readability).
2. Start a separate active-ragdoll milestone: articulated limbs/joints, spring-driven posture recovery, limp reactions on impact.
3. Tune hoop/backboard collisions, shot arcs, rim bounces and dunk feel.
4. Add polish (sound, hit-stop, celebrations and court modifiers) after physics and core gameplay are stable.

## Handoff

- Do not merge PR #1, #2, or #3 until their own acceptance checks pass and their stacked dependencies are resolved.
- PR #3 targets `feature/ragdoll-shooting-modes` so the art/HUD milestone remains separate from the gameplay milestone.
- Keep Browser.lol session `brl-v-v7-u30ta536sewlhr97cbx1xs7vv7de00pnn7myu1nkpl0agtx6mlbiet` open; use that exact session for ongoing browser QA.
