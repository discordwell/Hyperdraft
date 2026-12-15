# T7 r1 p0: unit-2-engine (the engine unit)

Paths: `yard/games/only-skating/client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx`.

- Read worker.md, the brief, the architect's report, `shape.tsx`, the template's engine and slice, late notes LN257 to LN373 (53 rows, none new).
- Wrote turn.tsx (step-priced ends, owedOf), engine.tsx, slice.tsx. Typechecking.
- turn.tsx prices each end with core `step` and reads its log up to her next turn; `after` is null where core's `endTurnPlan` has unknowns. Foes read by what they are down at her next turn (a Greedygut mends 6 in his turn; a landing-only reading would fail says-true): regression test written, checked failing without the fix.
- client/test/engine.test.tsx: 12 tests pass. tsc clean on my four files in both projects.
- Late notes re-read before finishing: 53 rows, none new. No open asks to graphics.
- Report: run/results/T7/r1/p0/unit-2-engine.md.
