# Harness HV-a notes (builder A, the runner)

Goal: the owner wants to one-shot these roguelikes (BRIEF 5.27). This seat builds the runner's part of HV: a play
preview never holds a lane, a build another checkout needs, then the plan's asks for A worst first, then the pending
rows in A's files.

## Log

- 2026-12-12 start. Read worker.md, HU.md, HU-check.md, HV-plan.md. No notes file existed.
- Item 1 (S-play-lane) done, 7e23657ee. Reproduced red on old code (preview.test.ts: yard play stayed in the lane
  until killed at 120 s; a hand-run server opened fix rounds to gate-red; park said process.left). `yard play` bundles
  serve.ts (rolldown, 25 KB, node imports only) to <common>/yard/play/play-server.mjs and runs it detached in the copy's
  folder. process.foreign = play server whose --dir is outside the lane: MACHINE_FAULTS, PROCESS_HOLD. Round-age rule
  not used: the dry run's clock is given (--now), and an earlier round's leftover is the stage's own (L83).
- Item 2 (G5-bed-build) done, 3de26368e. Reproduced: trunk 0/6 beds, words lane 6/6. After, in this worktree with
  delve's cache copied (read only) and bedBuild given: offline build 58 s, 6/6 pass; cache and built removed after.
  Which gates read a file a build wrote outside git: audio.report (G5, J1: beds, downloads) now builds or holds;
  screen gates (T7, G2, G4, J1, F1, F6: loops/.cache facts, sweep, whole record; shell gfx/out shots; screens) are
  made by records.ts at the gate or held (RECORDS_HOLD) naming the command; stop.page (T8, J2, F8) reads the play copy
  in the shared git folder and names `pnpm yard stage copy`. Delve must add bedBuild to its table (note).
