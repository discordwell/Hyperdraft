# T4 r4 p0 fixer notes

- Started. Lane: gameplay lane of only-skating. Read the verifier's report: findings 1-9.
- Late notes at start: 238 rows, last LN666. Placed at T4: LN344, LN345, LN495, LN547-LN550, LN634, LN649-LN653.
- Finding 1 (sweep): route to T5 by name (LN640, the level); the run policy's draft is shared sim code and the cause is the level.
- Findings 2 and 6 done: test/velvet.test.ts, two new promise 32 tests (session arm with two asleep; skate lets the debts go). Each caught its break (P07, P16).
- Finding 7 done: test/debt.test.ts "promise 43: Up the Sleeve never makes a card cost less than nothing"; catches the floor's removal.
- Finding 8 done: test/godtricks.test.ts, a fight with a wave only the cleared room brings; catches the waves dropped from reckon.
- Next: finding 5 (polish takes what the card put), 4 (tricks count), 3 (Lean On It), 9 (hold).
- Finding 5 done: LineCard.put records what a card put on the bar (cardop.ts join); polish takes it (foes.ts). Test plants carry put. Regression: test/foes.test.ts "polish takes back all a trick put on the bar, a Wind Up's extra spin with it"; caught the old rule. Game and client typecheck clean.
- Finding 4 done: counts.ts declares `tricks` ("tricks this turn"; costs at foes, count at card; empties turn-end as beast's push). Regression: test/counts.test.ts "every number the text game shows on its own line ... is a declared count".
- Finding 3 done: Lean On It reads `grindBlock`, the Block printed on the grind tricks in the line (cardop.ts grindBlockOf); words "the Block of your grind tricks". Regression in promise 18's example (cardop.test.ts): beside Brace and Boneless it adds 0. Census block deck swaps Bail Out/Pivot for Nosegrind/Long Rail.
- Finding 9 done: Dead Hang's put-off hit is "hanging" on screen and in its rule (observe.ts, words.ts, counts name, client line.tsx and glyph title); "hold" stays what she has. Tests updated.
- Game fast tests: 40 files, 691 pass, 4 todo, 1 skipped. Client suite: 22 files, 253 pass, 10 skipped. Typechecks clean. Next: gate, page notes, report.
- Gate at the lane's tree (dirty): all 10 pass. Soak file game.soak.test.ts: 11 of 11 pass. Page amended (5.2, 6.3, 11.5, 11.6, 20).
- Late notes at last read: 238 rows, last LN666. Writing the report.
- Report written: run/results/T4/r4/p0/fixer.md. Late notes at the last read: 238, last LN666.
