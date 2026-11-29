# Ragdoll Hoops

**Status:** Active development

**Primary repository:** https://github.com/starinkstarink1-byte/ragdoll-hoops

**Goal:** A chaotic, playable 2-player physics basketball game inspired by Basket Random, for desktop PC web browsers.

## Platform scope

- Target desktop browsers on PC (Chrome, Edge, Firefox).
- Keyboard controls are the supported input method.
- Mobile phones, touch controls, responsive mobile layout, and mobile-device testing are explicitly out of scope.

## Collaboration rules

- The primary source of truth for game code remains the linked primary repository above.
- ChatGPT and Claude should inspect the latest `main` branch before proposing or making changes.
- Work in small milestones; test the game after each milestone.
- Avoid editing the same files simultaneously. Use separate branches or pull requests for parallel work.
- Record decisions, completed milestones, known bugs, and next tasks in this hub.
- Never claim a feature is tested unless it was actually run and checked.
- Prefer the fastest suitable model to minimize latency and token use; use deeper reasoning only when a task genuinely requires it.

## Current baseline

The game currently lives in a single `index.html` with inline CSS and JavaScript. It has two keyboard-controlled players, a ball, simple physics, scoring to five, and a 60-second timer/overtime. The ragdoll effect and hoop collision are still simplified.

## Next priorities

1. Improve real ball/hoop collision and reliable scoring.
2. Improve ragdoll movement and collision feel.
3. Add a polished start/pause/restart flow and sound options.
4. Add a solo mode with a simple CPU opponent.
5. Split code into maintainable files only when it benefits iteration; preserve easy desktop browser play.

## Current work session — 2026-11-28

- Branch: [feature/hoop-physics-scoring](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/hoop-physics-scoring)
- Initial implementation: backboard and rim-end collisions; scoring only on a downward crossing through the narrow opening.
- Latest commit at last verified check: `08a44429029579edf36569be5cb2f72d62fb738b`.
- ChatGPT is implementing; Claude (Haiku 5.5 Low) is reviewing the branch read-only.
- Claude completed three read-only reviews; latest review found no blocking logic issue in rim-contact grace handling or timer cleanup.
- Draft PR: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/1
- GitHub Actions run #36 passed on the recorded head `08a44429029579edf36569be5cb2f72d62fb738b`; all 18 Node regression tests passed.
- Coverage includes both hoops, rim-contact grace sequence, backboard bounce, timer/overtime, duplicate scoring, and timer cleanup. Existing mobile-input regression cases may remain in the test suite but are not a product requirement.
- Chrome desktop smoke check: page loaded, start button worked, canvas rendered, and timer advanced.
- Final acceptance testing is desktop PC browser gameplay only, including actual scoring and keyboard controls. No mobile browser/device re-check is required.
- Keep the PR in draft until desktop gameplay checks pass.

## Latest gameplay milestone — 2026-11-29

- Active implementation branch: [feature/realistic-br-ragdoll-mutations](https://github.com/starinkstarink1-byte/ragdoll-hoops/tree/feature/realistic-br-ragdoll-mutations)
- Draft PR: [#6 — Rotate the court and rebuild Basket Random ragdoll gameplay](https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/6)
- Rotated the playing court 90 degrees into a portrait, end-to-end layout; added grounded bases to the hoops.
- Removed pixelated rendering and pixel fonts; rebuilt the court and player art with smooth vector drawing and animated ragdoll limbs.
- Shot release now uses a hoop-targeted ballistic trajectory. W / Up Arrow remains the only input: hold to jump and raise both teammates, release to shoot; no E or separate shoot key.
- Added mutation rounds: normal, ice court, heavy ball, moon gravity, long arms, giant players, and double points.
- Balls leaving beyond the end lines restart the rally and choose a new mutation or a normal round.
- Solo CPU now waits for a release window near the jump apex rather than shooting immediately on possession.
- Validation: GitHub Actions run #106 passed 36/36 regression tests. Browser.lol desktop smoke check confirmed the latest game loads, solo mode starts, and the game tab console has no errors.
- Remaining acceptance: human sustained hold/release feel, live shot scoring, and complete tournament runs. Keep PR #6 draft until these are manually verified.
- Do not edit main directly. Keep this feature branch stacked on PR #5 until the gameplay acceptance is complete.