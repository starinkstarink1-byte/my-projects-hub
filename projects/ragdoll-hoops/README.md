# Ragdoll Hoops

**Status:** Active development

**Primary repository:** https://github.com/starinkstarink1-byte/ragdoll-hoops

**Goal:** A polished desktop arcade basketball game with chaotic ragdoll-style characters, accurate hoop scoring, charge shots, dunks, and 1P/2P modes.

## Platform scope

- Target desktop PC browsers: Chrome, Edge, Firefox.
- Keyboard is the supported input method.
- Mobile, touch controls, and mobile-device testing are out of scope.

## Collaboration rules

- The primary source of truth for game code remains the linked primary repository above.
- Inspect the latest repository state and this handoff before each task.
- Work in small milestones on feature branches; never edit `main` directly.
- Keep ChatGPT implementation and Claude read-only review separate; do not edit files Claude is currently reviewing.
- Record decisions, completed milestones, test results, known bugs, and next tasks here.
- Never claim a feature is tested unless it was actually run and checked.
- Prefer the fastest suitable model to minimize latency and token use.

## Current baseline

The game is a single-file Canvas prototype with two players, scoring, timer/overtime, a ball, and rim/backboard collision. The latest gameplay branch adds a solo CPU mode, charge-and-release shooting, dunk attempts, and more expressive procedural ragdoll-style animation. This is not yet a full joint-simulated active ragdoll.

## Milestones

1. Hoop collision and reliable scoring — implemented on `feature/hoop-physics-scoring`; PR #1 remains draft pending manual scoring acceptance.
2. Shooting and game modes — in progress on `feature/ragdoll-shooting-modes`; PR #2 remains draft.
3. Upgrade procedural character motion to physically articulated ragdoll joints, with impact limp/recovery.
4. Gameplay polish: shot feedback, dunk hit-stop, crowd/background effects, sound and pause/restart.
5. Final browser acceptance and release.

## Current work session — 2026-11-29

- Scoring branch HEAD: `a835e1d35cf38f0d71a4e72cd1431a7d7a157254`.
- Claude read-only review on that exact SHA found no blocking issue in scoring direction, rim grace, backboard collision, timer, or overtime. Manual real-basket validation remained open.
- PR #1: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/1 (draft; do not merge yet).
- New branch: `feature/ragdoll-shooting-modes`.
- Current new branch HEAD at last update: `4dd0cde6bb4b4399be63b7536ee480cc23b91da7`.
- PR #2: https://github.com/starinkstarink1-byte/ragdoll-hoops/pull/2 (draft).
- Implemented 1P vs CPU and local 2P selection, ball possession, hold/release charge shots, a shot-power meter, shot arc/spin, close-range dunk attempt, and more expressive procedural articulated limb animation.
- Fixed a critical free-ball initialization bug and a CPU charge-release bug.
- Added tests for free-ball motion, charge/release shooting, dunk launch, and CPU shot release. Removed old mobile-only test cases because mobile is out of scope.
- First PR CI attempt failed: 18/22 passed; three obsolete mobile-control tests and a test fixture's initial ball velocity caused failures. Those cases were corrected/removed in commit `4dd0cde`; the next CI run is in progress. Do not mark tests passing until run #46 is confirmed green.
- Browser.lol preview loads and the 2P mode starts; screenshot showed the refreshed court, player sprites, and ball. Solo mode starts and CPU interaction is visible. A full human shot/dunk and actual score still need manual acceptance.
- Preview: https://raw.githack.com/starinkstarink1-byte/ragdoll-hoops/feature/ragdoll-shooting-modes/index.html
- Next: confirm CI run #46, test manual shooting/dunking/scoring, ask Claude for read-only review of the new branch, then continue with true joint-based ragdoll physics.
