# Harness HH-A notes

Branch `yard-hh-a`, cut from the trunk at 767f176e6. Items in order: 1 the gate and stale facts, 2 the look-fix rule's
ask forms, 3 the four guards in the stage texts, 4 the cold read and period talk, 5 the HG table.

## Progress
- start: read worker.md, the HG report, the HG check and its notes, the open asks (9 open to the harness in the live
  run; all but T5-chassis-text are the shell's, which the other builder owns).
- item 1 reproduced: scratch worktree `$S/slice` = lane head bee566043 (T7 r2) + trunk 767f176e6 (HG) merged (local
  4553a3b6b), own `pnpm install --offline`; the lane's records copied read-only (facts walker 57cd2312ceba, build
  1f3da04e02cc; resize record build 1f3da04e02cc). `yard check --stage T7 --game delve`: every screen gate and
  screen.truth "examined 0" ("the facts were read by walker 57cd2312ceba, the facts module is now 5ff0a7448fd2"),
  resize-sweep passes on the pre-merge build (6 screens). The same as the HG check's part 1.
