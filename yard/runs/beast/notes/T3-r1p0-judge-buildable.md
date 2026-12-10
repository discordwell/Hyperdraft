# T3 r1 p0 judge-buildable: notes

- Start. Lane folder (stage where): the `harness` checkout under the lanes folder; drafts are untracked in `docs/yard/beast/mechanic/`.
- Late notes read at start: LN6 to LN28.
- Read: all five reports, all five drafts, X4-contract.md, engine-costs.md. Late notes re-read: LN6 to LN28, no new row.
- First reading of the sims: d1 search 92.9 vs greedy 54.3 (starter, 420 fights), door held 35-49%, 3 routes read as growth (6.46/2.15/1.46). d2 search 100/93.8/53.2 vs greedy 84.9/50.2/4.4, 2 routes clear the line, 1 does not. d3 single fights 100 vs 97.6 (no margin), margin only in act runs of 10 seeds; routes strong but Shut-in's lock counts turns. d4 greedy = search (100/100; 94.6/96.4): no margin; scalers read as peak counts, not growth. codex 126/126 vs 96/126 on 6 seeds, greedy fixes the mouth first; Prize arm never fired, Queue 0.17.
- Engine questions to check in code: card-side `mech` op; `cardPlayed` absent, is there a played-this-turn list a module can read at turnEnd; status decay and counts a card op can read; defeatEnemy `how`; addEnemy just-in; gold spend; what discover:routes reads; forecast of a module's hits.
- Late notes re-read before this append: LN6 to LN28, no new row.
- Engine facts read in the lane (core/src): the card slot allows no `mech`, `flee` or `summon` op (ops.ts OPS_ALLOWED_IN); `turnState.played` is a count only, so no module learns a card was played without a core change; counts `statusStacks` (on the chosen target), `differentStatusesOn`, `enemies` are built; `changeIntent allEnemies hesitate` is a card op; statuses: hitBonus is 1 a stack, dealsLess and takesMore are one factor whatever the stacks, ticks may be `never`; `settle` removes every enemy at 0 health as "killed"; `defeatEnemy` takes "killed" or "fled"; `addEnemy` in the player's turn makes the arrival just in (rule 54, the owner's); `loseHp(es, unit, n)` is exported; `gainGold` takes any delta; the forecast ends the turn on a copy and runs the enemy turn, so a module's hits are counted.
- The measure: discover's lab counts `hp` events on enemies with a negative delta as the work of a turn (lab.ts playOut), and its stress shape multiplies enemy health. The sim's leaf prices each standing enemy by its health (eval.ts). So a draft whose things have no chassis health is read by neither, and the stress shape has nothing to scale.
- d3's greedy is a rule bot (plays the whole hand in hand order): sim.py greedy_turn. It wins 97.6% of single fights.
- codex sim rerun into my scratch (codex-rerun.txt): same bytes as sim-output.txt.
- Rank: draft-2, draft-1, draft-3, draft-4, draft-codex. Writing the report.
- Late notes re-read before finishing: LN6 to LN28, no new row.
- Report written: results/T3/r1/p0/judge-buildable.md. Structured `open` holds only the item that waits on a filed ask (T6-cage-stays): the runner reads an item with no ask and no band as this lane's own defect and opens a look round (harness/run/state.ts placeOpen), and the measure's gap and the core asks are T4's to file, not a defect of this stage's drafts. They are in the report's Open and in `left`.
- Done.
