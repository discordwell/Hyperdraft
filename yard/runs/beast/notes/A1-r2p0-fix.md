# A1 r2 p0 fix: notes

- Lane: the gameplay lane of beast, branch yard/beast/A1. Read late notes at start: LN6..LN415, S1-Q1, S1-Q2.
- The gate's only blocking fault: run.stage-end, client.over-budget (the client's typecheck and suite past 121 s).
  Every check of the gate passed. LN415 (placed A1) names the cause: client/test/sweep-sample.test.tsx draws the whole
  sweep and every place by name, about 314 s of one core.
- Plan: hold the test's claims with one card kind in every place, so every place and size is still reached but not
  every kind in each; measure the suite alone after.
- Measured at the base (load 7 to 24 on 16 cores): the client suite 204 s wall, 286 s user; sweep-sample 203 s, every
  other file under 17 s (frame-claims 16.7, tips 10.1). tsc on both client projects under 1 s.
- Rewrote client/test/sweep-sample.test.tsx: one card kind in two places for `named` and `whole`, the unit sweep as it
  was, places counted for `whole` with no kind (nothing drawn). Alone: 10.2 s. New guard: no reading of places and
  sizes draws more pages than the unit reading. Checking it fails on the old readings (probe in scratch).
- Late notes re-read: 130 rows, LN415 the one new since r1 (placed A1: this round's cause).
- The guard fails on the old readings (scratch probe): unit 594 pages, whole 25,731, every case named 12,906;
  "expected 12906 to be less than or equal to 594", 205 s.
- After: the client step (tsc on both projects, then vitest) 16 s wall, 80 s user, 295 of 295, at load 8 to 10.
  mechanic.contract passes (examined 6). rules-file and examples tests: 65 of 65. The trunk merge changed nothing in
  games/beast, so r1's promise table stands.
- Filed ask A1-sample-template (harness): the template's copy draws the whole sweep twice.
- Late notes re-read: still 130 rows, none new.
- Report written: run/results/A1/r2/p0/fix.md. Late notes read last at the end: 130 rows.
