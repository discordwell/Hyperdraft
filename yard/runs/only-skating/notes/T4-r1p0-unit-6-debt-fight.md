# T4 r1 p0 unit-6-debt-fight notes

- Unit `debt-fight`. Paths: `mechanics/debt/{index,fight,observe}.ts`, `test/{debt,breath}.test.ts` (lane `yard-trunk-lanes/only-skating/gameplay`, game `yard/games/only-skating/`).
- Late notes read at start: LN257..LN361 (50 rows), none new.
- Built `mechanics/debt/fight.ts` (all members), `observe.ts` (view, narrate, tell, count `debts`, rules), `index.ts` writes + "statuses".
- A Bailiff's hit past his face is the status `dues` (hitBonus, never), exported as `DUES_STATUS`; the pack's table must state it (debtCheck holds it). Sign Here is `SIGN_HERE_DEF` (special, exhausts, temporary), the pack must add it to content.cards.
- A Bailiff the debt brings at a turn's start is "just in" by core rule 54 and sits out that foes' turn (section 9's turn 1 had him hit).
- test/debt.test.ts: 45 pass on the fixture with DUES added (promises 12, 14, 15, 16, 17, 18; Speed LN344; push/sign; check).
- Late notes re-read at this append: still LN257..LN361, none new.
- Dues generalized by party (DUES_PER_DEBT: collectors 2, turncoats 3) for the acts unit's open "3 harder / 2 harder for each debt"; count `debts` claims also costs at foes; set() refreshes Dues.
- test/breath.test.ts: promise 28 + fork breath's arm + break; 50 tests pass in my two files.
- names.py search (in a scratch copy of the research dir, scratch/research): "Dues" common word; "Sign Here" common phrase, hits a 2018 game "Sign Here: ___" and a 2022 novel "Sign Here" (C. Lux, deals in Hell). Searched.json in docs not written (not my path).
- Fixture now states DUES_STATUS (line-turn took it); my tests add it only when absent (double entry doubled Dues: fixed in tests).
- mechanic.contract run on the fixture (+ Sign Here in cards) from scratch/contract-on-fixture.ts: pass. Planted debt turnEnd writing hold (scratch/contract-plant.ts): fail, mechanic.risk-wrote (L62).
- Waiting on act3 for the gate on the pack.
- The pack picked up DUES_STATUS, SIGN_HERE_DEF and statusCounts[dues]; act3 names DUES_PER_DEBT.
- Gate in the lane cannot load the pack yet: content/map.ts `invalid CaseId: "a1-knees"` via keys.ts fight() (pack's/architect's). Retried 4 min.
- Final: 50 tests pass, tsc clean on my files. Late notes re-read at finish: 50 rows, LN257..LN361, none new. Report written.
