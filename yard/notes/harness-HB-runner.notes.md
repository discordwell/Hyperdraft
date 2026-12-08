# HB runner and tests: notes

Unit HB, part: the runner and the tests. Branch yard-hb, worktree yard-hb.
Another builder in this worktree owns yard/tools/art and harness/checks/art.

## Progress

- 2026-12-08: started. Read the asks (T3-plan-path, T1-parity, T6-pinned-tests) and harness-HA2.md.
- Item 1 built: stage.ts `trunkIntoHeld` (merged | current | waits | conflict), advance merges at each launch
  (`trunkAtLaunch`, before the brief) and at each gate after the checkpoint (`trunkAtGate`); the regate uses the same
  path (mergeTrunkForRegate removed). A dirty lane is not touched: the launch goes out with a line, the gate merges.
  A conflict: merge undone, the stage does not launch, the line names the files. Journal event "trunk".
- Item 6 built: run/run-folder.ts `commitRunFolder` at the end of each advance, by path, under the trunk lock, with a
  secrets scan; stage end keeps its loop's pass when the trunk moved only in yard/runs/ (`onlyRunFolders`).
- Item 2 (stage end part) built: `afterLoop` stops processes the loop left in the lane, writes back tracked files it
  changed, removes untracked files it wrote; also after selftest/backtest.
- Tests: stage.test.ts (5 new), run-folder.test.ts (4). Four plants caught (no afterLoop, onlyRunFolders false, no
  dirty check, no merge --abort).
