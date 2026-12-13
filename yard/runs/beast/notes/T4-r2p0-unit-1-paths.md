# T4 r2 p0 unit-1-paths notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T4). Paths: yard/games/beast/test/paths.test.ts, test/helpers/paths-fixture.ts.
- Scratch: yard-trunk-lanes/beast/scratch/T4/r2/p0/unit-1-paths
- Late notes read at start: LN6..LN256, 109 rows.
- Read: architect report (unit 1 = six core paths), herd.ts/herd.test.ts, core mechanic.ts, encounter.ts (defeatEnemies, settle, finishEncounter), waves.ts checkCleared/runCleared, enemy-turn.ts, turn.ts, choose.ts, damage.ts loseHp, statuses.
- Plan: fixture = scaffold pack + own modules `box` (defining, atZero stays) and `bet` (risk). Enemies moth (hit 4 + box tick) and caller (box call). Cases two/one/calls, beats [] normal.
- Late notes re-read at this append: 109 rows, none new.
- Built test/helpers/paths-fixture.ts (box + bet, moth/caller, rooms two/one/calls) and test/paths.test.ts (paths 1-6, plus a planted late mark for path 2). All 7 pass (vitest, ~25 ms). No tsc error in my two files (other units' files still error pre-join).
- Plant check: a box that appends its mark after defeatEnemies fails path 2 (the say runs inside defeatEnemies). Kept as a named test.
- No path failed, so no ask to the harness.
- Late notes re-read: 109 rows, none new.
