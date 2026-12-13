# Mothlight pool build: progress notes

Builder's seat. Plan: moth-pool-plan.md (+ .pool.json). Scratch: .../scratchpad/moth/build/

## Progress
- 2026-12-13: read worker.md, map, plan (whole), pool.json, plan scratch (pool.ts, game.ts, checks.ts). Starting.
- 612f5dec3: content (50 cards, 15 relics, Cinder Exhaust), wick.ts (cardOp relight/ebb, turnEnd triggers, cardText, scales), client (tooltips, skip chip, lost glyph, shield marks). Built content matches pool.json exactly (scratch build/match-plan.ts: 0 mismatches).
- tests commit: pool.test.ts 178 tests + pack 12 = 190 pass. Mutation checks: disabling the wick's card words fails 5 tests (sweep catches Relight/Ebb); disabling turnEnd firing fails the 2 turn-end relic tests.
- Found: Fog Lamp needs 2 Shaken on a foe (1 Shaken drops at the foe's end, before your turn starts; Exposed is spared on a fresh application, Shaken is not). Tuner data, not changed.
- Found: Ebb Tide on a full hand is a no-op by nature (top of discard to discard); dropped that test variant.
