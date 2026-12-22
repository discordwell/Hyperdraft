# T4 r4 p0 unit-4-feats notes

Unit `feats` of the architect's plan. Paths: `yard/games/only-skating/mechanics/feats.ts`, `yard/games/only-skating/test/feats.test.ts`.
Promises 19, 20, 21, 22 (the function half), 50's built half.

- Read worker.md, the brief, the architect's report, late notes (230 rows, LN257 to LN658).
- Read synthesis 2.6, 3 (whose feat), 11.2 (promises 19 to 22, 50), 12; draft-codex 8 "Feat packing"; session rules.json `feats`.
- Plan for feats.ts: one packer `best(bar, slots, t)` (min deficit over feat assignments to t debts, combos of debts in arm order
  first, then feats in a fixed order); settle = largest t with deficit 0; missing = best at t+1; refused = the seen-ignored
  packing of the leftover bar on the unpaid debts; featsOn = the packer on virtual any-god slots.
- Decision: no cap of three per landing (both attempts say "at most 3"; the synthesis and the stub say "the most disjoint feats allow").
- Late notes read at start: 230 rows, LN257 to LN658.
- Built `yard/games/only-skating/mechanics/feats.ts` bodies and `yard/games/only-skating/test/feats.test.ts` (23 pass, 1 todo).
  Caught and fixed my own slip: places for 4x4s led by different kinds shared a key (the key now holds the lead kind).
- Added a hand search of every way as an independent check of the settlement over every bar up to four of each kind.
- Report: `run/results/T4/r4/p0/unit-4-feats.md`. Late notes re-read before finishing: still 230 rows, LN257 to LN658.
