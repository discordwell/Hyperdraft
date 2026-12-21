# A1 r3 p0 fixer notes

- Start. Read brief, fix.md, verifier.md. Two verifier findings: (1) no test holds the hand's damage carrying past a felled foe in `game/mechanics/train/value.ts` playRuns/handHit; (2) art.test.tsx comment names "the next stage that draws the game" where art.coverage runs at G3, J1, F1.
- Finding 1 taken: new test in `yard/games/last-train/test/value.test.ts` "the hand's damage carries past a foe it fells to the next foe the train aims at, the Heat it spends and its own plays alike". Break v-hand-guard-one (loop guard < 1) turns it red on each half (dealt 3 not 10; 2 runs not 1). value.ts restored, scratch break-*.txt.
- Finding 2 taken: art.test.tsx comment names `art.coverage`, a gate at G3, J1 and F1 (harness/checks/art/coverage.check.ts stages).
- Late notes reread: 67 rows, none added since launch. Only LN360 placed at A1.
- Verified: game tests 535/535 (31 files), value.test.ts 25/25 after tidying the new test, tsc clean on game, client, client/test; client suite 258/258; mechanic.contract (6), engine.promise-examples (24), content.owner-numbers pass. Late notes reread: 67, unchanged. Writing report.
