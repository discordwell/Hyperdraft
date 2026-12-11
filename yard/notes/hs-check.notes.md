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

## Item 1a (own plant, fixture cairn; scratch tools/item1a.ts)
Deck S,S,G (two strikes, one guard; a stone weighs its place): every order, beam 1 lays G under S,S (leaf 42.2);
upward only, beam 1 and 2 lay S,S,G (41.0), beam 20 finds G,S,S. Deck S,S+,G,G: every order beam 1 G,S,S (47.6); upward
beam 1 S,S,G (42.8), beam 2 (44.6), beam 20 (47.6). setupMisses: 0 every order, 6 and 12 upward. growthOrderFaults:
[] every order, search.one-order upward. Held.

## Item 2 (scratch tools/item2.ts; readFightsCause on 12 fixture fights)
- Player's fault (guard read by upward growth, beam 1): verdict player, 43/77 turns beaten (55.8%), a fight's value
  2.83 -> 22.42 [+4.5, +34.6]. Fails, as it must.
- Card's fault (guard made a dud, heft 0; every order, beam 5): verdict trusted, 0/64 beaten, headline still. Passes.
- Control (the dud guard, upward, beam 1): player (71% beaten): a bad player's number is held even on a true dud (LN90).

## Item 7 (runner, dry run)
- New dry-run tests (committed): three carries -> three notes at T3, T5, A3, distinct ids, written once on a second
  advance; T3 r1 fail on the gate's words, r2 and r3 fails naming none (old-format judged files) -> r4 revise, kept|T3|r3.
- C's refusal (no --unmet; --unmet 9) and both regate tests pass. dryrun suite 36/36 before mine.
- Note ids: live runs (yard-trunk/yard/runs, read only): `yard ledger check --runs` ok, 0 clashes past LN109. Planted
  clash (scratch runs-clash: LN110 in both delve's and beast's notes): FAIL 1 "LN110 is a late note of beast and delve".

## Item 6 (screen; scratch loops/.cache/hs-check, tools/item6.ts, browser/look.mjs; scratch games removed after)
My own three breaks of the frame fixture, each read by its check as its plant is, then built as a scratch shell game
and driven in headless Chromium at 1024x768 and 1440x900 (port 4911):
- (a) the fight page draws each hand card's cost from its upgraded face (C's plant is the base face): an un-upgraded
  Scaffold Look's mark says 0 (data-says=costs n 0) and play:5 takes 3 -> 2. page.says-true: fail, page.says-wrong on
  Scaffold Look in hand, 15 of 498 claims not held. Control, the fixture as it is: pass, 498 of 498.
- (b) the reward page draws an offered card's picture from its own table with no line for Scaffold Heavy (C's plant is
  the fight page's ops table): in the browser the page is blank with "the reward page's picture table has no line for
  scaffold_heavy"; Strike offered draws. page.every-card-renders: fail, page.threw on Heavy offered and Junk offered.
- (c) Brace made to exhaust (C's is Heavy and Strike): in the browser Guard and Brace both wear the guard glyph and open
  "Gain # Block."; page.look-alike lists both pairs (words and page), Guard at discard, Brace at exhausted.
All three stopped.

## Item 1b (Cairn first; scratch tools/cairn-first.ts, cairn-first-any.ts)
First Work of the run, 200 dev seeds, Hard, the Cairn in the first hand in 143:
- trunk delve (insertion, grownInto): lane strong (beam 60, ore at 3), harness t2 with runWorth 3 at beam 60, and the
  census's strongest (beam 10, ore at 1) each lay it leftmost 143 of 143. WHY's seeds 1000234/360/374: block 1.
- WHY's build (f4ed0f17b, rightward `grown`): lane strong and harness-runWorth lay it leftmost 88, right of another 6,
  keep it in hand 49; census strongest 67 / 24 / 52. growthOrderFaults on that build: search.one-order (below).
- Bare starter, Hard, dev 0-199, take none, on the trunk's build (T4 r4: insertion growth, LN98's dealing):
  lane strong (drive.ts --beam 60 --ore-share 3 --forge FD) 91/200 = 45.5% (61 s); harness t2 beam 60 with runWorth 3
  18/200 = 9.0% (hub acts 10 a run; A read the same 18). WHY's 61.0% / 88.5% were on the older build (f4ed0f17b).
  Theory before: lane strong near 88% (wrong: the build moved), harness near lane (wrong: the sim's forge policy).
  The gap is the run policy's forge choice (module's first offer) against the lane's stated order.

## Item 3/4 (trunk delve, census 656 s = 0.349 thread-hours; growth 105 s = 0.057)
- Census (players win 0/200; pay in fights): 8 fail: Raise the Fold (first hand 100% vs 52%, dealt normally +0.50),
  Lampstone (89% vs 80%, dealt normally +1.03), Hone, Topple, Burst the Vein, Mattock, Sledge (Pick feeds, act 1
  raises). Light the Room pays +0.67; Struck Lode pays +1.85 (stands, by pay, not by "feeds"). Rule lowers the
  starter's own Cairn -0.61 and Lampstone -0.64: a player that wins nothing (LN90), not read as a game fault.
- WHY build (f4ed0f17b), LtR and Lode only (77 s): LtR pays +0.23 (passes); the first-hand rule lowers it -0.32
  [-0.53,-0.11] and Lode -0.62: the cause named, as the rule's fault, not as a dud. Reproduces B's numbers exactly.
- Growth: PASSES on trunk delve ("table beat taking none": +1.17 fights by act 2's end, 31.5% beat act 2's boss vs 0%;
  first -1.30, random -1.33; runs won 0% / 0.5%). Not the expected fail: the table drafter takes Temper, Lode, Cairn
  for a player that prices ore at 1 and wins nothing; WHY's 88.5 -> 9.0 was the mended player taking every first offer.

## Item 8, a live T5 stranded (found and fixed)
Delve's slice lane (yard/delve/T5 at c50265e35, read by git archive into scratch lane/): its client suite has 70 red of
268 with the lane's rules, 44 on the trunk; 42 red only with the lane's rules (foe plates, light/night words, ...).
C's stage end refuses such a merge (client.red), and a gameplay stage cannot write the client (lanes.ts: graphics
lane's) while T7, the stage that can, needs T5: the live T5 would have been stranded at its end once this merged.
Fixed 97111132f: a stage whose lanes cannot write the client merges and carries its own client red as a maintainer's
late note placed at the next stage that draws the game (T7 from T5), written once; a stage that can write it is
refused as before. Test client-suite.test.ts (red before: the old end refused). Stage 68/68, lanes-run 25/25.
Also 8f165722c: a player-cause reading carries its content hash; a stale one is set aside (test red before).
