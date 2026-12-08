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
- Advance-level tests: lanes-run/launch-trunk.test.ts (clean launch merges, a conflict withholds the launch; a dirty
  lane launches untouched and the gate merges). Plants: no launch merge, no gate merge: both caught.
- Item 2 (in-loop part): loops/client.ts `keeps` on the first game's plans (its build rewrites CREDITS.md and
  manifest.gen.ts: music.ts --ensure rebuilds ignored beds in a fresh lane and rewrites both); runPlan puts them back.
  The cause is in packages/client (off limits). The frames record: recordFirst already existed (X5 builder A).
- Item 4: one plan path, `games/<id>/bible/plan.ts` (cmd/check.ts `planPath`), T4 writes it (T4.md, T3.synthesis,
  T5, scaffold brief). Packet: T6.synthesis/revise and T7 name `packet-<style>.md`, the catalog's `packetPath`; a test
  binds each named file to the code that reads it (stage-texts.test.ts).
- Item 5: check `parity.screen-list` (its own group: the story group is the 15 lint rules), plant
  `parity.unmarked-line`; marks in `bible/screens.json` (reference/parity.ts readMarks); T2.synthesis writes them, T4
  writes them for a game whose story ended before (delve).
- Item 3: fixture repo harness/test/fixtures/repo (lamp before a pick, lamp-lit after with a shell client);
  parity, stop page, story places (probe, stub), audio (stub) moved off delve. Found: placesOf read a shell client's
  words at `<module>/src`; fixed. Lint harness/test/live-games.test.ts + plant harness/plants/lint/names-live-game.txt.
  The four tools/art tests are the art builder's: carried by name in NOT_YET until moved.
