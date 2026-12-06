# core2-a1 notes

Task: make the merged base of `yard-core2` green, then step A1 of audit.md 5.1 (the subtraction).
Started 2026-12-03.

## Progress
- [ ] read docs
- [ ] base: run full suite, fix merge breakage, baseline
- [ ] A1: delete Heat, Stalling, Survive, Defeat "all", Scene filler, Reeling

## 1. The base (2f064738), 2026-12-03

Measured, all green with no fixes needed:
- `pnpm typecheck`: clean.
- `pnpm test`: 152 files, 2746 tests, all pass (68 s, machine load ~10).
- `pnpm lint`: 20 pass. `pnpm wiki:check`: all ok (174 rules, 160 covered, 55 examples, 59 enemy statements, manual 11,977 words). `pnpm client:build`: ok.
- So the merges broke nothing the suite sees; nothing to fix at the cause.

Baseline, expert (t2) Act 1, 200 dev seeds, `pnpm sim:fights --skill expert --runs 200 --seeds dev --workers 4 --task-size 25` (85 s wall), measured:
- 200/200 won, 8.00 fights a run, act damage 17.9 [16.7, 19.2], HP at boss 69.5.
- normal 1071 fights: 0.4 HP, median 0, P90 2, median 2 turns, 14% one-turn.
- elite 329: 7.4 HP, median 6, P90 16, median 6 turns, 0% one-turn.
- boss 200: 3.9 HP, median 2, P90 10, median 7 turns.
- Stalling 0.1 HP/elite fight, Heat 0.0 everywhere.
- Full table: notes/core2-a1.base-fights.txt.

## 2. A1, the subtraction

### 2a. The Reeling knob (ac4b7d7c), measured green
`git revert` of f0a413a0 (the bots run's `tuning.reelMisses` first|bill|all): 30 lines in, 176 out. Rule 170 as written is the only reading. One conflict (observe.ts imports) resolved by hand.

### 2b. Survive steps, the "all" Defeat target, the Scene as a rival's filler
- Rule 36 retired (number kept, as rule 84 is; wiki no-example "retired", coverage baseline 160 -> 159).
- Rule 35 now reads "the enemy it names has been defeated, before or after the step became current" (encounter v2's rule 35 clause, brought forward from A3 because it is what replaces Twelve Dollars' Survive step). Engine: `EncounterState.defeated` (enemy + cast, pushed by `defeatEnemy`, rule 58: fled counts). SCHEMA 2 -> 3.
- `CaseTrack.afterEnemyTurn`, `StepState.survived`, `TrackStep.survived`, `StepView.survived`, the `survived` event, `SurviveGoal`, the "all" target, `RivalDef.advancedBy` as ActorRef (now `NonEmpty<EnemyId>`): gone with every reader (client Ticks, cues, timeline, protocol, sim eval/harness/metrics/fight-log/fork-meter/model keys, wiki).
- Codemod: `[defeat("all"), symbols(` -> `[symbols(` over act1/*.ts (12 ways incl. Dips' car-barn Rewrite).
- Per case, what replaces what it lost (for now, until the hand rewrite):
  - Somebody's Been in Her Room, Night Court, Fulton Street, the Jungle, Water Tower, Ninth Street, Shell Game, Coal Cellar, Coffee in the Jungle, Dips on the Trolley: the Defeat-all way goes; the step keeps its symbol way only. Nothing replaces the fight path until A2's passing by fighting.
  - Two Drunks: both ways of Break it up went (Defeat all, Survive 2); it takes encounter-v2 6.6's 3 of boot or lips.
  - Twelve Dollars: the Survive step (The payday crowd, Survive 1) goes; rule 35's "has been defeated" keeps Defeat the Peacoat open until he falls. Regression tests in act1-leads.test.ts and case-track.test.ts.
  - The Paddy Wagon: the Scene-filled meter (3, result: a Yard Bull) becomes the Scene's own arrival on enemy turn 3 (same turn); no rival.
  - Sorkin Writes Everything Down: the Scene-run runner becomes the model's runner enemy now (a Pickpocket's build, "Slips for the Door: Advance 1", 14 HP, starts on the board), because lint 6 needs a writer for *ragman_warned* or the Roofs is never chosen. The Scene keeps its Pickpocket (turn 1) and Ragpicker (turn 3). Client: a `runner` figure (the Pickpocket's plus a note) and real art derived from the Pickpocket's, like the Debtor's.
- Examples rewritten: the-last-hit and bill-never-paid (both closed on Defeat-all) now close on the Ragman's Cart's Defeat way; on-fill-and-swap runs two more turns to close by symbols; survive-step deleted.
- hand-run-seed18.txt re-recorded (`node packages/sim/bin/record-hand-run.ts 18 40`): seed 18 still meets every check.
- fork-meter "finds no Paired card with pairs off": timed out at 5 s twice in full runs at load 80+ (measured), 1.5 s alone; given its siblings' 60 s.

### 2c. Heat and Stalling (9d7d68e0), measured green
- Rules 50, 134, 153, 159 retired (numbers kept); 47, 51, 53, 79, 148, 154, section 1, section 3.3's tables, 6.5, 7.1, Fork 6 rewritten. Change log 11.9 in the bible.
- Gone with every reader: CaseDef.heatTurn (codemod: `^  heatTurn: N,$` lines and the boss helper's inline one), EncounterState.heatTurn, economy.heatGrit, stallingEveryTurnFrom, hard.heatTurn, tuning.heatTurnOffset, the heat event, hp cause "stalling", EncounterView.heatTurn/.stalling, forecast's Stalling term, `heatTurnsSoFar`, `loseHp`'s cause, the wiki's Heat facts and manual section and the stalling/long-fight examples, the client's turn track/HEAT ON/fuse/Stalling line/Heat stamp/sounds/teach note/glyphs, the sim's Heat & Stalling books (fight log heatPart, harness heat count, metrics.heatTurnsAll, bot counter, fork 6's heatLater arm and Heat-death criterion).
- Hard now changes nothing in Act 1 cases (rule 134 retired); souring keeps only the larger step (rule 148).
- Stalemates (measured, greedy/random encounter seeds, cap 3000 actions): 7_003_430 (two Night Shifts, coal cellar), 7_000_651 (no-Attack deck, Sorkin's Vault), 7_000_858 (no-Attack deck, Cable Street), and 1_000_775 (random, the Roofs; `pnpm sim`'s 2000 encounters: 1 capped). Held in sim/test/stalemate.test.ts as it.fails. `pnpm sim` now exits 1 on that one seed.

## 3. After A1, expert Act 1, same 200 dev seeds (measured; content changed, so runs diverge)
- 200/200 won; act damage 17.7 [16.5, 18.9] (base 17.9 [16.7, 19.2]).
- normal: 0.4 HP, median turns 3 (base 2), one-turn closes 5% (base 14%). Jungle 25% -> 3%, Water Tower 40% -> 11%, Somebody's 15% -> 0% (inferred: the Defeat-all fill on an emptied board was the fast close).
- elite: 7.0 HP (base 7.4), median 6 turns. boss: 4.1 (base 3.9), median 7.
- Full table: notes/core2-a1.after-fights.txt.

## 4. Lines (git diff --numstat f788ce9c..9d7d68e0)
- src +328 -918; tests +331 -691; bible/docs +47 -42; generated (catalog.gen.ts, hand-run transcript, wiki data) +155 -123; notes/README/DESIGN +73 -31. All: +934 -1805.

## 5. What the simulated players now play badly (inferred, for the bots run)
- eval.ts caseTurnsLeft sums the HP on the board of a Defeat way's enemy; before the Peacoat arrives that is 0, so the leaf reads Defeat the Peacoat as already done though rule 35 now waits for his defeat.
- The empty-board stall no longer costs anything: the leaf's fillArrivals pricing (bots-leaf 2026-12-03) is what stops T2 refusing a step that brings an enemy; any case where it still refuses now stalls forever instead of dying to Stalling (none seen in 200 expert runs).
- Fork 6 measures the extra spends alone; Heat-death and Heat-turn reach are gone from fork-matrix, metrics and the fight log.
- The model-key strings dropped the survived counts; fallible skills (mid, newcomer) roll differently from before (keys hash differently).
