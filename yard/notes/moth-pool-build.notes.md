# Mothlight pool build: progress notes

Builder's seat. Plan: moth-pool-plan.md (+ .pool.json). Scratch: .../scratchpad/moth/build/

## Progress
- 2026-12-13: read worker.md, map, plan (whole), pool.json, plan scratch (pool.ts, game.ts, checks.ts). Starting.
- 612f5dec3: content (50 cards, 15 relics, Cinder Exhaust), wick.ts (cardOp relight/ebb, turnEnd triggers, cardText, scales), client (tooltips, skip chip, lost glyph, shield marks). Built content matches pool.json exactly (scratch build/match-plan.ts: 0 mismatches).
- tests commit: pool.test.ts 178 tests + pack 12 = 190 pass. Mutation checks: disabling the wick's card words fails 5 tests (sweep catches Relight/Ebb); disabling turnEnd firing fails the 2 turn-end relic tests.
- Found: Fog Lamp needs 2 Shaken on a foe (1 Shaken drops at the foe's end, before your turn starts; Exposed is spared on a fresh application, Shaken is not). Tuner data, not changed.
- Found: Ebb Tide on a full hand is a no-op by nature (top of discard to discard); dropped that test variant.
- loops: 0 in 20,000 (20 s). coverage 3000/300/500 at 2 workers (8 min): every card played and every relic fired in whole runs, 0 problems, 0 stalemates; only the shoal leads unoffered (as at base); pocketKept 763.
- c3 Hard crashed on dev seed 11: "card 19 is not in the hand". Cause: packages/sim turn-search.ts closingLine checks metChance before resolvePending, so Kindling (burn, then draw) is planned as known; c3's playPlan replays the line on other samples and throws. First game's Process of Elimination and Crime Scene share the shape, so a sim fix changes other games' bot play. Built the nearest card: Kindling draws first. Guard test: no Mothlight card draws after a choice (fails on the plan's face). Seed 11 now finishes (won).
- whole runs, Hard, dev[0..100), paired with the map's files: c3 38 (base 59), c3 omit Slow Match 31, expert 26 (base 43). Slow Match taken 100/100. Likeness 0.30 (base 0.52). Report written: moth-pool-build.md.
