# T4 r3 p0 architect: notes

- Started 2026-12-10. Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay. Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T4/r3/p0/architect.
- Late notes read at start: LN1..LN66. Rows placed at T4: LN23, LN24, LN26, LN57, LN64. LN48/LN50 bear on names and starter.
- Gate as the lane stands (b357c55c0): mechanic.contract pass; mechanic.scales FAIL (22 cards, no `scales`); research.* advisory pass (examined 0).
- T3 r4 decided package (synthesis/r4/run.sh): driveCounts=builtAll, driveShape=rising (n(n+1)/2, min 1), driveEdge=false (kind move), lampFreeAll=true, driveLeaf=0.25 (leaf term), standCap=0.5 (the mend), driveSpikes=true; FELL sizes: stone/noonman/bear/thaw hp 1.0 hit 1.15, wolf hp 1.0 hit 1, tor hp 0.95 hit 1.25.
- T4 owes synthesis 16.1 items 1-8 + LN57 scales + LN64 (leaf mend+term; doc's three overstated sentences + 13.12 row pointer, referee finding 5).
- Routed elsewhere: finding 1/2 routes (A3, LN63), findings 3/4 (T5, LN65), reading 8 first hand (A2, LN66).
- Read: brief, worker.md, late notes LN1-66, T3 r4 revise+referee, T4 r1 architect, synthesis 2, 6, 16-19 + head, probe.patch r4, scales stand-ins, X4 contract (HJ), harness-X4 "A game's T4", story 12 names, lanes.ts (gameplay: content, mechanics, bible, players, variants, examples, test, tsconfig, game.json; docs/yard/delve per brief).
- Shape decided: Drive Home op renamed `follow` -> `hitStanding` (kind move); new contract file mechanics/course/standing.ts (standingCount, risingTimes, risingAdds); scales.ts words as constants; value tests moved out of course.test to value.test so the value unit owns them; client (graphics) switches on "follow" -> ask to graphics.
- Units: work, course, words, value, pack, docs (+ integrator: join, gate, soak, routes measure).
- Contract written in the lane (uncommitted): types.ts (TIER_NAMES wood..roots-metal; op follow -> hitStanding; comments), kinds.ts (False Dawn; Drive Home kind move, op hitStanding), course/tuning.ts (lampFree comment), standing.ts (new, whole), scales.ts (new: SCALES words + signature, body stub), plan.ts (27 promises, growth, hub), forks.json (fell-light note), case labels renamed in work/value/words/data so tsc is clean; value examples moved course.test -> value.test.
- Checked: tsc -p games/delve clean; value.test passes; course.test fails 4 on names (course unit's); promises.test fails on 27 (course unit's); forks.json parses through forksJob + parseSpec; gate: contract pass, scales fail (course unit wires).
- Client tsc fails on case "follow" (table.tsx): filed ask T4-drive-op to graphics.
- Late notes at this append: LN1..LN66 (no new rows).
- Report written: run/results/T4/r3/p0/architect.md. Late notes at last read: LN1..LN66. Ask filed: T4-drive-op.
