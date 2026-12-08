# Y1: the scaffold, `yard new`, the skill

2026-12-07. Working notes, appended as I go. Branch yard-new, base 6146f14d (X1 landed).

## Read first
- BUILD.md 0 and row Y1; DESIGN 1.1, 2.1 to 2.3, 4.4, 7.1, 8.1; wave notes 1a, 2a, 3a, 3b, 3c; X1's notes.
- X1's open items for Y1: `pnpm game --game <new id>` typechecks the pack but runs only the fast tests vitest's game
  project names (packages/<list>/test); the scaffold must add a new pack's tests there, or the project must take
  games/*/. lanes.ts derives docs and art from the id (docs/yard/<id>, art-runs/yard-<id>).
- N2's open item: no lane holds docs/yard/<game>/; a game's game.json can add it (`lanes`).
- N4a's open item: `yard new` should call `planFits(planFor(...))`.

## Log
