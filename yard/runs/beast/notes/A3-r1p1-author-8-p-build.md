# A3 r1 p1, author-8-p-build (P-build)

- Lane: yard-trunk-lanes/harness folder (branch yard/beast/A3). Writes: yard/games/beast/mechanics/cage/pool/build.ts, mechanics/cage/ops/build.ts, test/pool/build.test.ts.
- Late notes read at start: 129 rows (LN6..LN416, S1-Q1, S1-Q2). A3 rows: LN30, LN176, LN183, LN247, LN256, LN364.
- Builds: synthesis 5.8 (12 build cards, gold_bars waits on A3-spend-money), Final Round (5.3), F2 Carry the Set, F7 Not You, trophies whose builder is P-build.
- Read: contract.md, synthesis 5.8/6/8/9/10/12, fixer F2/F5/F7, skeleton, types, family.ts, ops/index.ts, rules.ts, words.ts, value.ts, kit.ts, fake-room.
- No trophy has builder P-build (Toolbox, Hard Hat, Folding Chairs, Gaffer, Late Checkout are P-trophies'). Final Round's card is P-marks' (pool/marks.ts); its word holdNow is mine.
- Gaps found (contract's/P-rules' paths, for the integrator):
  1. Deluxe Cage (`barsUp`) needs a fold point where a card's bars go up (rules.ts addBars); none of the 23 names it. Export the rule; integrator wires it.
  2. Final Round's refusal (empty cage, price ends run) belongs in index.ts canPlay (P-rules'). Export `holdNowRefusal`.
  3. words.ts doorForecast `takes` ignores the `barsLeft` point (Measure Twice, Folding Chairs): promise 10.
  4. Existing tests that read the probe faces: cards.test.ts double_up, check_locks; rules.test.ts "the cards that read the cage".
- Built: ops/build.ts (7 words, points turnStart/barsLeft/holdPrice, worth, value, grows, lines), pool/build.ts (11 kinds at the skeleton's shape), test/pool/build.test.ts (58 tests: 57 pass; Deluxe Cage in play waits on the barsPut point).
- doorForecast already folds barsLeft (P-rules' barsLeftBy): gap 3 closed; test holds it.
- Cycle: build.ts must not import value.ts (value -> port -> words reads rules at load). volume.ts and dare/cage-side.ts do import it: an entry that loads rules.ts first throws. For the integrator.
- Asks filed: A3-card-measure, -brace, -not-you, -carry-set, -cage-match, -deluxe-cage (to graphics). Art handoff rerun in the lane: my six card keys present.
- Checks run on the pack: none of the faults name a Build card (scales-said, card-words, contract faults are others').
- Report written: run/results/A3/r1/p1/author-8-p-build.md. Late notes re-read before finishing: 131 rows, none new.
