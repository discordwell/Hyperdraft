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
