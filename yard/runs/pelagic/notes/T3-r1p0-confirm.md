# T3 r1 p0 confirm: notes

- Lane: the gameplay lane of pelagic (`pnpm yard stage where T3 --game pelagic`). Scratch: this seat's own (`pnpm yard stage scratch T3 --game pelagic --round r1 --part p0 --seat confirm`).
- Late notes read at start: 65 rows, LN2001 to LN2065.
- The referee's result: 24 found. One is `of: "gate"`: G1, the hand's limit (worst 2). Every other item has an `of` (15 tuning, 8 owner). So G1 is the one finding to read.
- Fixer: mended G1 by the referee's second way. Doc `docs/yard/pelagic/mechanic/synthesis.md`; test `yard/games/pelagic/test/mechanic.test.ts`.
- Next: read the doc as it stands (3.2, 3.5, 6, 6.1, 14.2 promise 3, 15.5, 16 decision 17), run the test, check it fails on the pre-mend doc.
- Read the doc as it stands: 3.2 step 2 (a draw at ten draws nothing), step 5 (pick what is spent), step 6 (the hand first: above eight, seven from Act 3, picked then newest), 3.5's hand row, section 6 Where things live (`handCap` 10; `fall`'s `turnEnd` spends with `toDiscard` against eight, or seven when `run.act` >= 3; `rulesAt` sets no number), the payload's `;spend:`, 6.1 `writes`/`turnEnd`/`endTurn`, promise 3, 15.5, decision 17. One rule in every place. No stale "6g" or "through `rulesAt`".
- Engine read: `drawCards` stops at `handCap` (core engine/zones.ts); `toDiscard` takes a card from the hand; `RunState.act` is 1|2|3 (core state.ts); `turnEnd` gets the EncSim, so `es.run.act`; `writes` may name "hand" (core mechanic.ts); `runTurnEnd` runs before `runEnemyTurn` (core engine/turn.ts). The mend's members do what the doc says.
- Test: `yard/games/pelagic/test/mechanic.test.ts` 6 of 6 pass. A scratch copy reading the doc by path: fixer's before copy 6 of 6 fail; the doc with `handCap` 8, 4 fail. tsc clean; games/pelagic/test 42 of 42.
- Late notes re-read: still 65 rows, LN2001 to LN2065.
- Verdict: G1 mended. Nothing open.
