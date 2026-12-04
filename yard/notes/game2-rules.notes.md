# game2-rules: merge, rulings 9 to 15, the lead board

Task (2026-12-04): bring yard-core2 up to date (merge yard-bots and the main line), then the maintainer's rulings 9 to 15 (design-v2/rulings.md), then the lead board (act1-rulings item 18). Labels: measured, inferred, guess.

## Progress

- Started at 85aec069 (yard-core2). Notes file new.

## Step 1: the merges (2026-12-04 12:05-12:25 UTC)

- `git merge yard-bots` (head c4290f10; the branch forked from it at c6f6dcec, before the fit refinements, the newcomer calibration, the time-a-run columns, the new-content probe and D3's fix). Six conflicts, each read on both sides:
  - `core/src/observe.ts` imports: core2's side. The bots side imported `missesShown`/`reelMissesOf` for the Reeling knob, which core2 deleted (ac4b7d7c); nothing else in the file needed them.
  - `sim/src/eval.ts`: the bots' `named` list (the rush, defeatTarget) and `fillArrivals(..., named)` kept, both read over `progressSteps` (beats) in place of the deleted `progress.steps`.
  - `sim/src/fight-log.ts` (10 hunks): both kept. core2's waves counts and spend/idle turns, the bots' plays, picks, Fence visits and seconds. The bots' `inHeat` field (Heat's Grit) deleted with Heat.
  - `sim/src/fight-table.ts`: both sections (waves, then Habit play rates). `fight-log.test.ts`: the row fixture carries both.
  - `README.md`: core2's damage-by-source wording, the bots' `--carry` and `sim:calibrate`, and the time and Habit columns named.
- Readers of deleted things that typecheck found: `players.ts namedEnemies` read `CaseDef.steps` and the "all" target (now beats, no "all"); `test/probe-content.ts` and `test/new-content.test.ts` read `steps` (now beats).
- Tests whose premise the v2 rules changed (measured by tracing T2's turn):
  - new-content "with Big Sal at 6 HP on his Defeat step it takes the kill": Sal now waits until Talk terms calls him, so the test talks terms first; and with the ledger open the expert left Sal at 6 HP and read the ledger (killing him clears the room and brings his collectors, rules 180 and 182). That is the strong line, so the test now has the ledger read, where the kill closes the case and is the only right answer.
  - new-content "fills Dot's bedroll on turn 2 though two Enforcers walk in": under v2 killing the Buzzard brings the bulls at once and the bedroll is open together with "Out before dark"; the expert puts one symbol on each and holds the bedroll (to fill both in one turn, so the Enforcers never act) or fights toward the pass. Not a wrong play; the Enforcers half dropped, the Lookouts half kept. D3's trigger was the "Defeat all" way, which v2 deleted.
  - players.test "books each card reward ...": its seed's greedy run now dies at Big Sal with 3 rewards (the greedy bot never talks terms); moved to the next seed of the same stride (8 rewards).
  - players.test "the newcomer's run policy ... above -1.41": the board features read the players' leads with today's case data, which v2 changed (first waves, Sal in a wave), so the old table read -1.430. Refit by the tool's own command (`pnpm sim:calibrate --fit packages/sim/policy/newcomer.json --run-temp 4`, plays nothing): cards unchanged (-1.055 in sample, -1.105 held out), board -1.297 in sample, -1.413 held out (was -1.401). Board weights moved a lot (elite -27.7 -> -12.5, eliteDay 46 -> 26, rest 64 -> 81, urgency 8.5 -> 17.3, followSoured -11.9 -> -3.6): the newcomer's off-duty and elite habits changed with the content, and its survival match (bots-calibrate) has to be re-read by the players' step.
- For the players' step to rebuild (named, not done here): T2 does not talk terms at Big Sal when it can (traced: turn 1 with Duck, Sweet Talk and Gumshoe in hand it spends only the Duck; core2-check item 1); `fillArrivals` prices `summon` and `swapAction` but not the wave `call` op, so the leaf never sees what a call brings; `caseHp` in policy.ts reads the first wave only (core2-check item 4) and has the wrong sign (D2); the expert's run-policy.json was fitted before v2 (README: refit after any change to cases) and D1 and D4 stand.
- Gates on the merge (measured, load 12-35): typecheck clean; `pnpm test --maxWorkers=4` 161 files, 2,876 passed, 7 expected to fail (the six stalemates and D1's pin), 125 s; lint 20 passed; wiki:check all 8 ok (184 rules, 166 covered, 56 examples, manual 11,978 words); client:build ok (2 s).

## The baseline: the expert's Act 1 on dev[0..200) after the merges (measured, 00d80bf4)

`pnpm sim:fights --skill expert --runs 200 --seeds dev --workers 4` (157 s; 2 tasks of 100, so 2 threads; load 20-30). Table in `notes/game2-rules.base-fights.txt`.
- 200 of 200 won; act damage 38.2 [36.2, 40.3] (core2-check's 300 seeds before the merge: 33.4 [31.9, 34.9]; the merge brought the refit run policy, which goes to the Fence once and Studies 3 times). HP as the boss starts 65.4, after it 50.6. Study 3.00, Rest 0.00, Fence 1.00.
- Ordinary: 1,143 fights, 1.2 HP a fight, median 0, P90 4, median 3 turns, one-turn closes 3%, passed 87 (8%).
- Elite: 257 fights, 13.1 HP (median 13, P90 24), median 5 turns. Big Sal 58 fights, median 10 turns, Talk terms filled on turn 8.6 on average (the players' step's item 1). Twelve Dollars 199 fights, 14.5 HP.
- Boss: 200 fights, 14.8 HP, median 8 turns.
- Turns that start with no open step taking symbols ("no-symbol step"): elite 30%, boss 36% (core2-check: 25% and 44% under the bots before the merge).
- One enemy standing at 80% of ordinary turn ends.
- Never or almost never met in 200 runs: A Clean Pair of Hands 2, Two Drunks 2, Dips 5, Coffee 1, the Paddy Wagon 1, the Ragman's Cart 4, the Shell Game 3, Smoke Over Tar Street 17, the Ledger Cage 27, Big Sal 58; Cable Street, the Roofs, Rats in the Coal Cellar and A Truck Off Pier Nine 0.

## Ruling 15 (b1f8bd33) and ruling 14

- 15: `protocol/src/text.ts` sets a beat's steps in under its "Together, in any order:" header, so a single-step beat after it stands outside (Her Room's *Down the stairs*). Test in `protocol/test/truth/beats.test.ts`.
- 14: `core/src/engine/waves.ts` `oneWaveATurn`: a wave still to come due on the turn of an earlier wave still to come waits a turn (again if taken), applied as the encounter starts and after each coin toss; `toldWave` returns the one told wave, so the tell (observe, forecast) names exactly who comes. Rule 177 reworded ("a wave due on an earlier wave's turn comes the turn after"); lint 14 checks the written turns only (its shifted-turn check went: the engine now guarantees it). Tests: a small case with two waves written for turn 2 (`content-noir/test/verify/waves.test.ts`), and Her Room on Hard with a soured lead over 8 seeds (`sim/test/waves.test.ts`: the second picker on turn 2, the last wave told alone and in on turn 3). With the spacing disabled, 5 of the 9 fail (the 4 seeds whose coin fell heads) (measured).
- Manual 11,990 words after rule 177 (was 11,978); headroom is 10 words, so the next rulings' words must be paid for.
- Gates: typecheck; `pnpm test` 161 files, 2,885 passed, 7 expected fails (one run at load 39 failed one test, not shown; rerun at once all green); lint 20; wiki:check all ok.
