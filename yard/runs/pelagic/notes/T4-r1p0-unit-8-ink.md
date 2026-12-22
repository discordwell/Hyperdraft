# T4 r1 p0 unit-8-ink notes

Unit `ink` of the architect's plan. Paths: `yard/games/pelagic/mechanics/ink/{index,bill,fight,observe,value}.ts`,
`yard/games/pelagic/test/{ink,bill}.test.ts`. Promises 15, 16, 17. Breaks: an ink that writes the fall (L62); a bill
below 1 health (16).

## Log

- Started. Read worker rules, brief, architect report.
- Late notes read at start: 85 rows (LN2001 to LN2085). Mine: LN2069 (first ink given, T5's reading), LN2074 (T5's), LN2078 (inks names no core mechanic), LN2084 (bill never below 1; refused after halved shown strikes).
- Siblings' tests (round, foes) fail on `inkInit` unbuilt: build the ink first, fast.
- Wrote `mechanics/ink/bill.ts`: billFor (health arm = step x n, no draw), inkGiven (turn 1, inks 0, first given), halvedShown (fall's shownStrikes, At glow only while glowing), inkRefused, ink keepsake parse + faults.
- Decisions so far: value prices a draw at the leaf's own price of a card drawn (EVAL_WEIGHTS.missDraw 1.5); the next bill's rise counted at full step; wonValue 0; cause "the ink's bill"; Squirt hits with the relic as source.
- Built fight.ts (turnStart bill by loseHp floored at 1, turnEnd given/chosen ink, Inked stacks, Squirt by dealHit on kin with the relic as source; beforeBlock halves a foe's strike after the fall's; draw takes one while a bill's draw is owed), observe.ts (InkView with `given`, rules per F2 arm, the `inks` count, narrate, tell), value.ts (value, wonValue 0, relicWorth), index.ts (wonValue, cause added). Typecheck clean.
- Rule `bill-no-hit` reworded to "no guard and no Away" (Pelagic gives Maren no Block; terms test flagged the capitalised word).
- Wrote test/bill.test.ts (13) and test/ink.test.ts (29): all pass. Promise 17's watch allows one fall member inside the ink's: `intentHidden`, which core's intent reader asks when the ink's refusal reads the fall's shownStrikes.
- Siblings' tests that now fail on the given first ink (synthesis 5: given as turn 1 ends, its bill the draw of turn 2): hand.test promise 3 (x2), floor.test promise 12, block.test promise 10. Not my paths: reported as open.
- foes.test promise 25 full-fall: probe showed it fails the same with no risk module at all (not the ink's); it passes now that fall-value landed.
- Late notes re-read: still 85 rows.
- fall-value landed: the gate's probe now walks with the ink and passes on the fixture with the fall's typed read set aside. With the read in place it stops at the fall's `mechanic.read` (payload.ts), which is not mine.
- `pnpm yard check --stage T4 --game pelagic`: 9 of 10 pass. `mechanic.contract` fails only on `mechanic.load` (the pack is still the scaffold's case and drink).
- Late notes re-read before finishing: 85 rows, no new ones.
- Report written: run/results/T4/r1/p0/unit-8-ink.md.
