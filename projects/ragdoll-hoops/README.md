# Ragdoll Hoops

**Status:** Active development

**Primary repository:** https://github.com/starinkstarink1-byte/ragdoll-hoops

**Goal:** A chaotic, playable 2-player physics basketball game inspired by Basket Random, for Chrome on desktop and mobile.

## Collaboration rules

- The primary source of truth for game code remains the linked primary repository above.
- ChatGPT and Claude should inspect the latest `main` branch before proposing or making changes.
- Work in small milestones; test the game after each milestone.
- Avoid editing the same files simultaneously. Use separate branches or pull requests for parallel work.
- Record decisions, completed milestones, known bugs, and next tasks in this hub.
- Never claim a feature is tested unless it was actually run and checked.

## Current baseline

The game currently lives in a single `index.html` with inline CSS and JavaScript. It has two keyboard-controlled players, a ball, simple physics, scoring to five, a 60-second timer/overtime, and basic mobile jump buttons. The ragdoll effect and hoop collision are still simplified.

## Next priorities

1. Improve real ball/hoop collision and reliable scoring.
2. Improve ragdoll movement and collision feel.
3. Add a polished start/pause/restart flow and sound options.
4. Add a solo mode with a simple CPU opponent.
5. Improve mobile controls and responsive layout.
6. Split code into maintainable files only when it benefits iteration; preserve easy browser play.
