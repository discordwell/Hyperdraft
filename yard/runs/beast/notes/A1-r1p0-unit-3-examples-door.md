# A1 r1 p0: unit-3-examples-door notes

- Lane: the gameplay lane of beast, branch yard/beast/A1. My paths: yard/games/beast/examples/door.ts (the 20 ids in its header).
- Late notes read at start (LN6..LN412, S1-Q1, S1-Q2). Mine: LN152, LN153, LN154, LN155, LN156 (tenant-burst).
- Wrote yard/games/beast/examples/door.ts: all 20 ids, each through the real step. A scratch runner (core runExample) passes all 20; a mutation pass (each checked value changed by one) fails every example it touches (245 mutants, none survive). tsc -p games/beast clean.
- Dropped core `status` checks on Cornered: core's Check types `status` as the classic four (StatusId), so a game's own status cannot be named. The intent text ("Dive at the Light 9") and `observed things.0.out` carry Cornered instead. Note for the core unit.
- Findings for the rules unit: cage.push says "Its class sets it"; the engine reads each thing's own push (Drain Hands, Euclid, 4 = Hall Moth, Safe, 4). A held door takes every bar (forecast-hold: taken:6) but the forecast's `takes` and the end-of-turn line say only the health.
- Late notes re-read: no new rows.
- Report written: run/results/A1/r1/p0/unit-3-examples-door.md. test/examples.test.ts green (51). Late notes re-read before finishing: 129 rows, none new.
