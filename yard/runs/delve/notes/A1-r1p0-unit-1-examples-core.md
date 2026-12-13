# A1 r1 p0 unit-1-examples-core notes

- 2026-12-11: started. Read worker.md, brief, architect report, late notes (LN1..LN150; LN146..LN150 added after launch, all A3/T3/question).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-1-examples-core.
- My paths: packages/core/src/examples/{run.ts,rules-file.ts} bodies (+types/index as needed), packages/core/test/examples/.
- Read the contract (types.ts, rules-file.ts stubs, run.ts), mechanic.ts, step.ts, rng.ts, new-run.ts, the sim contract fixture (cairn/echo; core's standing.test.ts already imports it). Late notes re-read: no row for examples-core.
- Plan: run.ts gets buildExampleState (act, mech, rolls, tier) and failsMechCheck + hub action; types.ts gets MECH_CHECKS and payloadOfLabels (examplePayload uses it); rules-file.ts gets parse + faults. Tests: packages/core/test/examples/{module-example,rules-file}.test.ts on the fixture.
- Decision: a stated act re-runs each module's run.init in that act (else noise's run state would say act 1 while the run is in act 2); setup.mech overlays it.
- Done: run.ts (buildExampleState act/mech/rolls/tier, failsMechCheck, hub), types.ts (MECH_CHECKS, isMechCheck, payloadOfLabels), rules-file.ts (parse + faults). Tests: core/test/examples/{module-example,rules-file}.test.ts, 20 green. tsc clean on 13 projects; 104 test files green after fixing core's determinism lint on run.ts (.sort comparator, regex). Skeleton probe: 46 examples not exported yet + course.forge missing (others' units).
- Late notes re-read at finish: LN1..LN150 (136 rows), none examples-core's. Report written to results/A1/r1/p0/unit-1-examples-core.md.
