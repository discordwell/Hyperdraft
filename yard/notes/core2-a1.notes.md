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
