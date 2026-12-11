# T4 r4 p0 unit-4-pack: notes

- Started 2026-12-10. Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay. Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T4/r4/p0/unit-4-pack.
- Read: worker.md, brief, architect's report and notes, late notes LN1..LN93 (93 rows).
- Unit pack's paths (architect): content/acts.ts, fights.ts, foes.ts, index.ts, kit.ts, statuses.ts; mechanics/noise/index.ts, tuning.ts; variants/as-decided.ts, index.ts, ring-and-a-half.ts; test/pack.test.ts, game.test.ts, pair.test.ts, kit.test.ts, promises.test.ts, game.soak.test.ts, first-minute.soak.test.ts, noise.test.ts, threads.test.ts, story.test.ts, variants.test.ts, test/helpers/noise-fixture.ts.
- Start state of my files (vitest game, 9 files): 3 failed / 87 passed: pack's whole-run test (throws in work.ts edgeTiers on Temper: waits on unit work), promises (28-34 unnamed), variants (three unsettled forks).
- Wrote: pack.test.ts new describe (promise 31 data + todo for A1's choice; promise 33 offer over 1200 rolls a difficulty + break planting round 6's withdrawal (rarity special); promise 33 Struck Lode plays as round 5 through the engine on fight 7: n, loose, hits 3w on every foe, one ring a Work; promise 34 it.todo waiting on T5). variants.test: OPENED_FOR_T5 names mason-blow, temper-step, light-room. promises.test: plan makes 34 and plan.counts/promises agree.
- After: all new tests pass; promises test now misses only 28, 29, 30, 32 (units work/course). Whole-run test still waits on work.
- Late notes at this append: LN1..LN93, no new rows.
- Late notes re-read: LN94 added (maintainer, placed T4): firstMoveShown true in content/index.ts (mine) + course.test's unlit case (unit course's) + plan's scalesSaid (contract; integrator). Core's member is on the trunk (HR, observe.ts movesOf), not in the lane (base 28e5cf211); the gate merges the trunk (trunkAtGate), as T4 r3's fixer did for movesShown.
- Took LN94's content half: `firstMoveShown: true` with a dated comment in content/index.ts. In the lane alone tsc flags it (excess property) until the merge; runtime ignores it. After the merge course.test's promise 27 text-game case (unlit: "which is next is not seen") fails until course/integrator changes it to the first move marked: named in my left.
- Report draft written: run/results/T4/r4/p0/unit-4-pack.md.
- After work, course, player, docs reported: my 9 fast files 95 pass, 2 todo, in the lane.
- Merged copy (scratch m/: trunk 9cbd0289a's yard + docs, the lane's games/delve and docs/yard/delve overlaid; trunk changes nothing under them since 28e5cf211): tsc -p games/delve clean; every delve fast test 22 files, 493 pass, 3 todo (course.test's LN94 case passes with my firstMoveShown).
- Running game.soak.test.ts on the merged copy under 1 slot of the worker lock (soak-locked.ts in scratch).
- Late notes at this append: LN1..LN94.
- Final: lane fast tests 492 pass / 1 fail (course.test LN94 case, waits on trunk merge) / 3 todo; merged copy 493 pass / 3 todo, tsc clean; game.soak 4/4 under one lock slot; gate on lane: four gates pass (promise-examples 34).
- Report written: run/results/T4/r4/p0/unit-4-pack.md. Late notes at last read: LN1..LN94 (94 rows).
