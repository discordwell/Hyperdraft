# T5 r5 p0: fix

Round 4 passed the session's gate. It failed only at the stage end: `pnpm game` failed at the merged head 8dcb6c59
(`verdicts/T5.json`, `run.stage-end`, `loop.failed`). The log has two faults. Both are fixed in the gameplay lane.
The changes are not committed.

## The faults

**1. `tsc games/delve`: `test/probes-r4.test.ts` lines 209 to 211.** Round 4's test for the forge's short command gave
each action's `key` as a plain string. `ActionKey` is a branded string (`packages/core/src/actions.ts`), so tsc
refused it. Cause: the fixer wrote the test without running tsc. Fix: a small `forge(name, uid)` helper builds each
action and takes its key from core's `actionKey(action)`, so the key always matches its action.
Checks: `tsc -p games/delve` is clean and includes the file. The file's tests pass.

**2. fast tests: `packages/sim/test/behaviour-digest.test.ts`, the sample's test "is unchanged by a refactor that
moves Drunk ...".** It timed out at the game project's fixed 60 s. It ran for 126 s at load 56, when the bench measured
the machine 3.13 times slower and the fast tests held 1 of the 7 worker slots they asked for. Run alone, it passes:
36 s at load 18 to 33.
- The lane did not cause it. A side-by-side run compared the trunk as merged (c4d07838, extracted into a scratch
  folder) with the lane, alternating: base 29.2 s and 27.2 s, lane 28.7 s and 28.8 s. The test is equally slow on the
  trunk.
- The worker-lock line beside the failure ("2 of 2 held: pid ... test holder 2") comes from the `pools.test.ts`
  fixture. The digest test was not waiting on it.
- Cause: the sample plays all of its lines in the first test that reads them, which takes about 28 s at load 16. It
  then has a fixed 60 s on a machine that often runs at load 35 to 55. Fix: the sample's describe has its own
  `timeout: 300_000`, the way the sweep has its 600 s. The comment gives the measured times in place of the stale
  "about 11 s". Proof: with `--testTimeout=5000` the 31 s test passes, so the sample's own timeout applies. This change
  adds no time to a green run.
- The cause of this class is in the harness. The stage end scales a loop's overall budget by the bench and calls a
  loaded overrun `machine.loaded`. A vitest test that times out under the same load is `loop.failed`, the stage's fault.
  Ask `T5-test-timeout` to harness (`yard/harness/run/stage.ts`).

Regression tests: none added. Fault 1's regression check is `tsc games/delve`, the loop step that failed. Fault 2 is a
timeout, not a rule defect. The `--testTimeout=5000` run above shows that the fix holds.

Checks green in the lane at this head: `tsc -p games/delve`, `tsc -p packages/sim`, `tsc -p tsconfig.test.json`;
`games/delve/test` fast tier (19 files, 331 tests, 1 todo); `behaviour-digest.test.ts` (12 passed, 6 skipped as
sweeps). I did not run the whole `pnpm game` loop. The integrator runs it.

## The gate: "each fork has a named measure and direction; at most two forks stay open"

The forks are unchanged since round 4. The session judged them there and they pass. `yard/games/delve/bible/forks.json`
has nine forks. Each has its `measure` and `direction`: fell-turn, fell-light, spike-bill, walls, won-fight, seam-pay,
course-length, draw and dig-price. Eight are closed with their arm and the numbers in `settled`. One is open: spike-bill,
kept as the named variant `ring-and-a-half`, with what settles it. Its run in order belongs to A2 (LN29).

## Open

None. Both faults are fixed in this lane's paths.

## Left

- Harness: ask `T5-test-timeout` (new), the stage end's fixed vitest timeout under load. Asks `T5-chassis-text`,
  `T5-found-tier`, `T5-forecast-member` and `T5-contract-members` are still open.
- X4c: `T4-tier-word`, `T4-won-fight`.
- A1 (LN28, LN34): the board's days, leads and one-choice screens, gold with no use, and the forge at the act seam.
- A2 (LN29): closed forks whose direction is unmet on the current tree, spike-bill's run in order, and the reference
  player's Hard and Act 2 walks.
- A3 (LN30): O1 and O3 to O6, sized against the slate offers and the forge.
- T7 (LN31, LN33): the client, its forecast, the course screen, the intro and the size grid.
- W1: `T5-wiki-hint`, O7.
