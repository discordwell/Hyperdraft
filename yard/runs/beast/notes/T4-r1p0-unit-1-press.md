# T4 r1 p0 unit-1-press: notes

- Lane: `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Scratch: `yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-1-press`.
- Late notes read at start: LN6 to LN40. None of them new since the architect.
- Paths: `mechanics/pen/{press,fright,hand}.ts`, `test/{press,hand}.test.ts`, `test/helpers/fake-room.ts`.
- Read: architect's report, synthesis 2.1 to 2.8, 4, 7.3, 10.4, 11.1, 19.2, 19.3; sim.py `play`, `bolters`, `endTurn`, `turnDraw`.

## Choices so far

- Events: `ran` (n its push, foe), `lured` (n what it took, foe), `locked` (n heads), `shut` (n heads, one a cell, also on a lock),
  `burst` (n let out), `held` (n 1, foe), `rattled` (n bars it took, foe), `chalked` (n the door's tally after it).
- Runners in sim.py's order: by nerve less Fright, most past first, then the pot nearest first; the chain re-runs after each.
- `braver` burst: the port cannot raise a nerve, so the thing falls to a quarter of its nerve (three quarters to run again, as sim's 1.25 nerve at half).
- Plants are function copies (wrappers), not file copies: no temp files.

## Built (late notes re-read: still LN6 to LN40)

- fright.ts, press.ts (plus `burstPen`, `holdsOf`, `runners`), hand.ts; fake-room.ts; press.test.ts and hand.test.ts: 36 tests pass.
- Every break is caught at its promise's own line (scratch run in `why/`).
- Gate in the lane: my promises (3 to 9, 21, 22, 24, 25) are all named; the ones still missing belong to units 2 and 4.
- Open: unit 2's `burstNow` copies the burst and reads `braver` as half; there is no `PenEvent` for the High Ceiling's walk-out.
- Report: run/results/T4/r1/p0/unit-1-press.md.
