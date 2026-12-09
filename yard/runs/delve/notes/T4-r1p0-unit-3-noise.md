# T4 r1 p0 unit-3-noise: notes

- Lane: yard-trunk-lanes/gameplay at f9e5e76e. Paths: mechanics/noise/index.ts, test/noise.test.ts, test/helpers/noise-fixture.ts.
- Late notes read at start: LN1 to LN24.
- Read: architect's report (unit 3), synthesis 2.10/6.2/6.3/16.2/16.3, X4 contract, core mechanic.ts, X4 fixture + tests, X4b diff (value guidance, Arrival.hp), delve-cut noise, sim.ts noise parts.
- Choices so far: the arrival's turn is rolled lazily (keyed by the fight and the tell's turn, from the seed) so the state holds no hidden turn (public-sample swaps the seed); Told.due = the first turn it may come. value = what the leaf charges for the same enemy once it stands (enemyHp*hp + enemyAlive + grit price * rise), numbers held to EVAL_WEIGHTS by a test, not imported (the pack must not pull in the sim).
- Next: write noise/index.ts, the fixture, the tests.
- Wrote noise/index.ts, test/helpers/noise-fixture.ts, test/noise.test.ts: 30 tests pass, 3 todo (arrivalHp, value's dig behaviour, tell in narration). tsc -p games/delve clean on my files.
- Breaks shown caught at the intended assertion (hasty -> no arrival in turn 1; eager -> sitsOut's act check; crowd -> one arrival; ring not carried -> level0; freezer -> L62 on step, contractFaults (declared), probe (undeclared); rime -> noise.check).
- The gate's probe on the fixture: 25 turn starts, up to 3 arrivals a fight, clean.
- Next: read the pack as unit 4 has it (read only) against noise.check; write the report.
- noise.check on unit 4's pack (read only, scratch script): clean. The pair's probe fails only on the course stub (unit 2 not landed).
- Report written: run/results/T4/r1/p0/unit-3-noise.md. Late notes at last read: LN1 to LN24.
