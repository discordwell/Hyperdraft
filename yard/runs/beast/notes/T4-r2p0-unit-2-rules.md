# T4 r2 p0 unit-2-rules: notes

Lane: yard-trunk-lanes/harness. Paths: yard/games/beast/mechanics/cage/rules.ts, test/rules.test.ts, test/helpers/fake-room.ts.

## 2026-12-13
- Read worker.md, the brief, the architect's report, late notes (LN6..LN256, 109 rows), synthesis 1-13, 16.5, 17, 20, sim.py rules.
- Contract gaps found (types.ts is the integrator's):
  1. CagePort has no writer for the count (Counting Man; LN249 says the cage writes it at each turn's start). Need `count(uid, n)`.
  2. Never Seen Anything Like It counts Starstruck, but neither ThingView nor CageState says whether a thing is Starstruck. Need `ThingView.star`.
- Fork left's "bite" arm needs a flat, growing hit bonus: the same count writer serves it.
- Built rules.ts (every CageCardEv, the run-in, door/held/burst, turn start with the count), fake-room.ts (CagePort over an in-memory room, `playKind` plays KINDS' faces), rules.test.ts (45 tests: promises 2-9, 15-18, 24 halves; seven breaks; LN248 marks before cage; LN249's four rules).
- tsc: my three files are clean against types.ts with the two asked members (checked in a scratch mirror); without them, the errors are exactly those members.
- Mutation sweep (scratch mutations.log): 20 of 20 rule mutations caught after adding the chalk-on-one check.
- Decisions: Spooked doubles in the cage too (words over sim.py); Louder!'s own Loud doubles; Check the Locks has no top; Confetti reads all Hype and spends half; Party Popper's draw is not "a card has drawn him"; Padlock spent by the first door that takes bars (A Hundred Days takes none); nothing runs in at turn start.
- Final: late notes re-read at finish, 109 rows, none new. Report written: results/T4/r2/p0/unit-2-rules.md.
