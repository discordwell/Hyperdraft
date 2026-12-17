# A1 r1 p0 integrator: notes

## 2026-12-17 start

- Lane: the gameplay lane of beast, branch `yard/beast/A1`, base 7fabe1f15. All six units reported; their work is
  uncommitted in the lane.
- The four asks this stage must close (T7-tenant-moth, T7-close-true, T7-ruth-cold, T7-cell-nine-line) were answered
  by the story unit.
- Late notes read: rows LN6 to LN412, S1-Q1, S1-Q2. Rows placed at A1: LN39, LN125, LN161 (built at T5/T7; LN161's
  HERO is the story unit's).
- Plan: checkpoint each unit's paths, run the whole-game loop and the A1 gate, write the report.

## Checkpoints

- unit-1-core 1b68b4d60, unit-2-story a3b2865d3 (shrinks client/intro.ts, amends story synthesis), unit-3-examples-door
  f3af0a57e, unit-4-examples-cards b7d7a90a9 (amends mechanic synthesis), unit-5-examples-dare 3b86b5518, unit-6-rules
  fc52fd721 (with the architect's shape: examples/index.ts, content/index.ts, tsconfig.json). The lane is clean.
- Late notes read again: no new rows.
- Next: the whole-game loop, then the A1 gate.

## The loop

- `pnpm game --game beast` in the lane at fc52fd721: ok in 295 s, 40 steps ok, wiki not run (beast names none). Fast
  tests 6,715 pass; beast client 292 of 292 (the art the units missed is in this lane).
- Next: `pnpm yard check --stage A1 --game beast` and `--check mechanic.contract`.

## The gate and the end

- `pnpm yard check --stage A1 --game beast` at fc52fd721: every check passes; `fights.every-fight-ends` made a fresh
  reading on this code (verdict slow: boss fights of 7 to 9 turns, all ended). `mechanic.contract` passes (6).
- Amended `docs/yard/beast/words/VOICE.md` (the Tenant's old line quoted as right; ask T7-tenant-moth): checkpoint
  644655730.
- Report written: `run/results/A1/r1/p0/integrator.md`. Late notes read again: 129 rows, none new.
