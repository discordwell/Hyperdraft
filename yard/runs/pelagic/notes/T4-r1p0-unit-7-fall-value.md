# T4 r1 p0 unit-7-fall-value: notes

- Late notes: 85 rows at start (LN2001 to LN2085). None placed for me beyond LN2075 (Hot Plume named), LN2078 (counts name only mana and the fall), LN2017 (promise 31 read at use).
- Paths: `mechanics/fall/{value,counts,observe}.ts`, `test/{value,counts,observe}.test.ts` in the gameplay lane.
- Lane state at start: fall-play, fall-round, fall-hunt have filled files; others in progress.
- Wrote mechanics/fall/counts.ts (five counts; put-down's `turn` raise dropped, the fall's `play` at `turn-end` added, both to be read from play), observe.ts (FallView with proposed orders, blocks with names, manaNow; narrate; tell; amountNow), value.ts (the T3 leaf in the chassis's unit; wonValue = deeds done x deedPays x 0.1 x runWorth; progress = hunter's health lost share; cardWorth and relicWorth by clause). tsc clean for games/pelagic (packages/shell's three DOM-type errors are not ours).
- Late notes re-read: still 85 rows.
- counts.test.ts: 6 tests pass on the lane's own fixture now (gang.ts is built, no scratch stub needed).
- value.ts: the T3 leaf saturates once the floor fells the hunter inside HORIZON, so eat and strike scored alike (promise 25's full fall failed: 44.80 vs 44.84). Added the hunt's printed strikes over the turns left (DISC x turns x strike share x power); promise 25 passes.
- value.test.ts written: 17 tests (parts, won leaf = deeds, behaviour with and without value under t2, breaks: value writes state and progress falls, both caught by mechanic.contract's probe and the examples; cardWorth; Hot Plume 80 on a fall of 20, next best Spout 16; relicWorth).
- observe.test.ts written: 13 tests (view keys, readers, proposed and blocks, leaf, greedy states, narrate exact, tell, events in play, amountNow).
- mechanic.contract on the fixture faults `mechanic.read` ("End turn: all wait; ink; bite" not read back): payload.ts, fall-play's. Reported, not mine.
- Late notes re-read: still 85 rows (LN2001 to LN2085).
- counts.ts: put-down now claims `out` at turn-end beside `hurts` (the 12-run reading shows out 9 steps, hurts 3; out is its main move). counts.test.ts plants the Keeper's vent felling the hunter.
- Filed ask T4-fall-view (gameplay to graphics): draw the fight's fall from FallView.
- yard check T4: mechanic.contract fails on mechanic.load only (content/index.ts loads the scaffold's modules; the pack's). Other 9 pass.
- Report written: run/results/T4/r1/p0/unit-7-fall-value.md. Late notes re-read before finishing: 85 rows.
