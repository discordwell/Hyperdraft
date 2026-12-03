# balance-rulings notes (four rulings: stalling past Heat, loops, cold open profile, bible sync)

## 2026-12-03 session 1

- Read worker.md, poteto-mode SKILL, README, integrate-4a notes. No prior notes file; starting fresh.
- Baseline: typecheck clean, 2150/2150 tests (37 s).
- Ruling 1 measurement (sim: EncounterStat.heatTurnsAll, counted from `heat` events; report line "encounters reaching each Heat turn"). Dev pool, Regular, current rules:
  - T2 1000 runs (846 won): 10,898 encounters; reach Heat turn 6: 433 (39.7 per 1000, 1 in 25). Over 1 in 200, so the threshold moves.
    k: 6 433, 7 282, 8 228, 9 160, 10 110, 11 75 (6.9 per 1000), 12 50 (4.6 per 1000, 1 in 218), 13 34, 14 20, 16 7, max 29.
    Smallest under 1 in 200: the 12th Heat turn. Contributors at 12: Big Sal's back office 38/1000, Sorkin's Vault 7/476, Ledger Cage 5/395.
    At 6: Big Sal 339/1000 (34% of Big Sal fights reach a 6th Heat turn), Twelve Dollars 55/967, Ledger Cage 24/395, Sorkin 15/476.
  - Greedy (G1) 1000 runs (335 won): 6,929 encounters; reach 6: 490 (70.7 per 1000); 11: 21; 12: 11 (1.6 per 1000); max 13.
  - Stalemate seeds stall under the greedy policy (random policy ends them): 7000400 wine cellar (two Night Shifts, turn 482), 7000651 Sorkin's Vault (Ragman 110 HP, turn 663), 7000858 School on Cable Street (turn 232).
- Ruling 1 built: economy.stallingEveryTurnFrom = 12 (dated comment in content-noir economy.ts); enemy-turn.ts pays Stalling when Heat turns so far >= it, enemies or not; forecast.stallingAhead shows it; observation stalling gains `why` ("noEnemy" | "longFight"). Tests: content-noir/test/forecast.test.ts "rule 159" (4), sim/test/stalemate.test.ts (the 3 seeds, greedy policy, all end in loss now).
  - protocol/src/text.ts still appends "(no enemy on the board)" to every Stalling line; another run is editing that file, so left for them (use `why`).
- Ruling 2 (loops) built:
  - Reading taken: "nets energy and cards at once" = one cycle gives back MORE energy and MORE cards than it uses (both strictly). Break-even loops (free cantrips) still repeat; rule 160 bounds them. Say so in the result.
  - core/src/loops.ts: analytic lint (playYield per face at best: `if` best branch, counts at their bound; per-play passives drinkPlayed/scried/cardDrawn/statusApplied; Exhaust faces never repeat; drinks need a setDrunk play; >= 2 plays a cycle). loopsIn(content, 3) and loopOf(content, ids). ~0.4 s over noir.
  - sim/src/loops.ts + bin/loops.ts (`pnpm sim:loops`): rule 160 lifted (uncapped), loop-seeking policy (cheapest play first, never spends, held cards never played), random thin decks 2-6 cards + up to 2 relics, twice (alone; beside held starters showing all 5 symbols), 1-minimal shrink.
  - Before (20,000 decks x2, old faces via --content override): ~115 loops. Pay (lint 12): Under the Table alone (2 copies: +1 energy +1 card a play; found with Night Owl, Pick the Lock, Loose Thread, Beat Him to It, Case File, Lateral Thinking, Second Opinion, Cross-Reference, Make the Connection, Ace, Lucky Break, Process of Elimination, Inside Job, Grease Palm, Snoop, Tip-Off...); Black Coffee + any energy drink (Bourbon+, Shot of Rye+, Applejack, ...; Absinthe + Hair of the Dog). Break-even: Pick the Lock x2, Night Owl x2, Ace in the Hole x2, Lateral Thinking x2, Case File+ x2, Loose Thread+ x2, Tip-Off+ x2 and pairs of them.
  - Changed: Black Coffee and Under the Table gain Exhaust (both faces). After: lint 12 finds 0; finder 65 loops, 0 that pay, none gains energy over its last 20 plays.
  - Rule 160: economy.playsPerTurn { limit 30, shownFrom 20 }; canPlayCard false at 30 finished plays; observation `plays` from the 20th play ("Plays this turn: 20 of 30"). Tests: content-noir/test/plays.test.ts.
  - Lint 12: content-noir/test/lints.test.ts (current content: none; old faces: finds under_the_table, black_coffee + bourbon, ...). sim/test/loops.test.ts.
- Ruling 3 (cold open) built: core run/new-run.ts Profile { runsPlayed, coldOpensSeen }, NEW_PROFILE, profileAfterRun, coldOpenFor; RunSetup.profile; no profile -> rollBelow(seed, rngKeys.coldOpen()) (forced index honoured); profile -> first unseen in listed order, all seen -> opens[runsPlayed % n]. Tests: core run/difficulty.test.ts (6), content-noir/test/cold-open.test.ts (3).
- Outside my paths: root package.json gains "sim:loops" (commit only that hunk; another run has uncommitted scripts there). protocol/src/text.ts Stalling parenthetical left to its owner.
- Ruling 4 (bible sync) done: part 1 rules 6, 10, 13, 21, 38, 146, 156 reworded; new rules 159 (2.5), 160/162/164 (2.2), 163 (2.9), 161 (2.15); lint 12 in §5; §6.2 Grease Palm upgrade, §6.3 Gin Mill 4 and its note; §6.5 Big Sal (door Goon; Incoming from the engine over 400 seeds: 13 or 10, then 5-14, 5-14; means 11.5, 9.8, 10.8); §1 summary; §11.6 change log. Part 4 §0 debts marked done, loop note, Exhaust rows, §12 Exhaust list. Story A1-2 Anchor line (outside my paths, one line). DESIGN §4 rows and §5.4 readings.
  - Hidden-intent sample: publicSample already keeps prevPick (integrate-4a); added sim/test/hidden.test.ts "never shows a Goon grabbing twice"; mutation (lastPick = null) fails it.
  - Wiki: `pnpm --filter @yard/wiki rules` -> 164 rules; wiki/test/rules.test.ts 158 -> 164 (outside my paths); `pnpm wiki:check` all ok.
  - coldOpenFor skips the roll when an act has one variant (calendar tests count rolls).
- Final checks: typecheck clean; tests 2202/2203, the one failure is determinism lint on core/src/examples/run-level.ts (another run's untracked file, divisions). `pnpm sim 2000 200`: problems 0.
- `pnpm sim:coverage --workers 6`: 3000 enc + 300 runs per policy, 500 T2 (417 won, 0 capped), 144 s; stalemates 0 (was 3); problems 0; never fired = Chorister's two actions only (Act 3 sample, as before).
- Committed 12b2f190 (39 files; package.json staged as HEAD + my sim:loops line only). Then dfd535fd: protocol/src/text.ts Stalling reason reads `why` ("the fight has gone on too long" for rule 159) + a protocol test line (outside my paths; that file had been committed by the players run by then).
