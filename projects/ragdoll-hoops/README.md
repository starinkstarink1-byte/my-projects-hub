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


## Current work session — 2026-11-28

- Branch: [feature/hoop-physics-scoring](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/hoop-physics-scoring)
- Initial implementation: backboard and rim-end collisions; scoring only on a downward crossing through the narrow opening.
- Latest commit: `be14a141cb35b6a1f129c2c91e22b5604c4940a3`.
- ChatGPT is implementing; Claude (Haiku 5.5 Low) is reviewing the branch read-only.
- Claude completed three read-only reviews; latest review found no blocking logic issue in rim-contact grace handling or timer cleanup.
- Draft PR: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/1
- Automated regression suite and GitHub Actions workflow are committed, but execution on the latest PR head is not yet confirmed.
- Chrome desktop smoke check: page loaded, start button worked, canvas rendered, and timer advanced; full scoring test remains outstanding.
- Chrome mobile smoke check: page loaded and touch buttons appeared, but a narrow viewport showed right-edge clipping.
- Keep the PR in draft. Next: fix mobile clipping, confirm CI passes on the latest head, and verify actual scoring on desktop/mobile.
