# Unit HS check: the checker's notes

Started 2026-12-11. Seat: yard-hs-a worktree, merges yard-hs-b, yard-hs-c, yard-trunk.

## Progress
- [ ] read worker.md, SKILL.md (done)
- [ ] read WHY.md, BRIEF 5.29, ledger rows, builders' reports
- [ ] merge b, c, trunk
- [ ] items 1-9

## Merge (2026-12-11 ~03:15)
- a8aee74d8 merged origin/yard-hs-b (clean), a697a654b merged origin/yard-hs-c (clean). Trunk: nothing new past 6cdb9dd1b.
- Ledger read by id (tools/rowdiff.py in scratch): A touched no row; B bound LN74 boss-threatens, LN75+LN77 growth-pays,
  LN79/81/85/86/88 dud-census, LN90 player-cause; C added B5.29-page-says, -renders, -look-alike, -round-kept. No clash.
- pnpm typecheck: red only in games/delve/client (+test), the trunk's own (table.tsx op table: "follow", no "hitStanding").

## Changes left for the checker (to do)
A: contract.check.ts growthOrderFaults; balance.ts walkStep named loss; far-stronger reward message; T4/T5 texts runWorth,
   sim:growth, sim:cause; harvest/playOut stall (maybe not built).
B: player-cause.json path vs A's writer; growth table arm -> A's lift drafter; censusPlayers strongest -> A's player;
   FoeTurn `raised` + didOf.
C: loops/typecheck NAMED += harness/scaffold/client/test; B's T3 referee gate/tuning lists vs refereeLists.

## Leftovers done (commits)
- eec22df0b typecheck names harness/scaffold/client/test and tools/words; loops/typecheck.test.ts (red: tools/words).
- e2062f6f6 mechanic.contract runs growthOrderFaults; test red without the line.
- 7643530d2 walkStep credits a loss whose `by` names its card/relic; test red before.
- 0705898dc far-stronger words a reward row as a reward card added to the starter; test red before.
- f32e9a1af FoeTurn.raised + didOf "raised": a hidden self-buff turn is not idle; test red before.
- 5014e6fc3 referee `found` items carry `of: gate|tuning` (common.js ITEM, shapes pasted, generate.ts line); test.
- (next) T4.md names grow-in-every-order and runWorth. T5.md at 498 words: left; sim:cause/sim:growth not in a job.
Not done, by choice: growth table arm -> A's lift drafter (B's `table` drafter is a selective drafter already; A's
needs interval>0); player-cause chunk in T5's job (cost unmeasured, live games in T5); harvest/playOut stalls.

## Suites at the merged head (31340b4b7)
- pnpm typecheck: red only games/delve/client (+test), the trunk's own.
- harness/test 453/453 (57 files); harness/brief/test 90/90; story 50 (+1 skipped); intake 129/129; dryrun 36/36.
- pnpm yard ledger check: ok.
- sim+discover unit tests of A and B (12 files): 62/62.
