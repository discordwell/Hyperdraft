# T5 r5 p0 fix: notes

- Read late notes LN1-LN35 at start. T5 rows: LN27, LN32, LN35.
- Gate fault (verdicts/T5.json, run.stage-end): loop.failed at the merged head 8dcb6c59:
  1. tsc games/delve: test/probes-r4.test.ts(209-211) passes a string where ActionKey (branded) is wanted.
  2. fast tests: packages/sim/test/behaviour-digest.test.ts "moves Drunk ..." timed out at 60 s under load 55.9 (workers lock contended). Run it again alone before calling it a failure.
- Late notes re-read at this append: LN1-LN35, no new rows.
- Fault 1 fixed: probes-r4.test.ts forge actions now take their key from core's actionKey(action). tsc -p games/delve clean; the file's tests pass.
- Fault 2: behaviour-digest sample run alone passes (Drunk test 36 s at load 18-33). A/B against the trunk as merged (c4d07838, git archive into scratch): base 29.2/27.2 s, lane 28.7/28.8 s. The lane did not slow it; the trunk's test spends ~28 s of a fixed 60 s at load 16 and 126 s at load 56. The pools "test holder" line in the log is pools.test.ts's own fixture, not the digest waiting.
- Late notes re-read: still LN1-LN35.
- Fault 2 handled: the digest's pnpm-game sample has its own timeout (300 s). Proof: with --testTimeout=5000 the 31 s test passes, so the sample's timeout governs. Ask T5-test-timeout to harness: the stage end calls a loaded vitest timeout loop.failed while it calls a loaded overrun machine.loaded.
- Checks green in the lane: tsc games/delve, packages/sim, tsconfig.test.json; games/delve/test fast tier 19 files, 331 tests; behaviour-digest.test.ts 12 passed, 6 skipped (the sweep).
- Report written: results/T5/r5/p0/fix.md.
