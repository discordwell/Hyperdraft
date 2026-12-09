# X5b check: running notes

Checker for X5b (the builder's items 1-7 on branch yard-shell). Report goes to harness-X5b-check.md.

## Progress
- 2026-12-08 start. Head 5ad4aff6. Read worker.md, poteto-mode SKILL.md.
- Evidence and scripts: main worktree art-runs/yard-noir/review/x5b-check/ (drive.mjs real time by mouse with video;
  steady.mjs clock held after the stage exists; rt.mjs real-time starts from scripted run frames; read.mjs shared).
  Play servers: stub 4961, bench 4962 (logs to scratchpad x5b/logs-play). Built at 5ad4aff6.
- Item 1 so far (stub 1440 drive, rt, steady):
  - A: real time, LIGHT/LIVELY: the first 2 of 5 cards drawn at a fight's start come into the hand with no flight,
    9 of 9 tries (rt). Held clock: all 5 fly. Cause: fx.ts loop() drops a waiting draw item whose cue ended before its
    card was laid out (filter by until before resolve); a 260-290 ms stall at that moment (load) does it. Fix candidate.
  - B: OFF, 2-3 enemies: enemies come in one by one, e1 shown with plate at the 1-enemy spot then jumps to its place
    (1014->893) when e2 arrives. 3-enemy policy-played fight at OFF: the whole fight (hand, energy, plates) shown for
    ~600 ms, then wiped to the hero alone and replayed. Not yet reproduced from scripted frames.
  - Zone classifier bug in my reader (discard vs draw), fixed in read.mjs; hand-to-discard flights do happen.
- Fixed 37be193c (A: waiting draw flight kept until it takes off; fx.test regression fails without) and 0862c4b0 (B:
  template + bench draw nothing of a fight before its start folds in; template.test regression over both, fails
  without each half). Shell tests 33 files 213 pass. Next: rebuild, rerun rt/repro4 on the real page, then item 2.
- C (open, report): at OFF the enemies of a 2-3 enemy fight come in one at a time and those standing jump sideways
  with plates (template layout by arrived count). D (by design): CONTINUE into a fight walks figures in again.
- Item 2 done. record.mjs (player page, by mouse): per game run A (play, UNDO, play, reload mid-fight, CONTINUE, fight
  out, next fight, abandoned by NEW RUN) and run B (UNDO, reload, to the ending at Instant); against the play server
  (stub 4961, bench 4962) and through proxy.mjs (site's forward) to main's hosted.ts (4971; main code extracted to
  scratch). 8 runs: server files == browser's kept logs line for line; n 1..N no gaps; footer n = acts; the undone key
  rides as `undo` on the next line; header: random p-/r- uuids, client {speed,input,w,h,dpr}, no name/UA/address;
  hosted keeps no source address (grep). sim:runlog no --game: 8 read 766 decisions 0 refused; --game stub/bench: 4
  read, 4 refused with the --game command. owner-runs: no --game 8 read, --game stub 4, --game bench 4 (others left
  out silently). main's yard runs (sparse worktree of origin/main in scratch): 0 read, 8 "not replayed: its build,
  0862c4b0, is older than the site's run reader" (wrong reason; known open item).
- Item 3 plants: recorder (settle at once; tentative sent in chunks; undo not told to the record): red in record/runlog
  tests. Replay (game id check removed; the reader loads another game's client): red (record.test, readers.test).
  Arrival (director.present counts a figure at once): red in presence.test and start.spec at light/lively (off green,
  by design). Policy: memory removed / reset every step / rule 3 <= : ALL GREEN -> defect; added the marks test
  (74...: fails on both memory plants, passes clean) committed. Rule 3 <= is no loop with memory intact.
  Gap: statuses at a fight's start: no fixture starts a fight with a status, so start.spec never sees one; StatusRow
  outside a Plate would not wait.
- Covered check plants: in the check, fan widened / whole page skipped / buttons ignored: red; "a control wholly
  inside the one over it is let off": GREEN -> added v2-checks test (fails on the plant), committed. On the stub's
  real page (template planted, facts rebuilt, yard check --check screen.covered): END TURN laid 40 px over UNDO ->
  fail, 25 pages (caught). Reward cards laid 60 px over each other (a misplaced row) -> pass: the fan exemption
  (same size, same line, same attributes) lets any row of like controls overlap. Report, not fixed (walker facts
  cannot tell a hand's fan from a row of offers).
- Item 4: trunk b1301c7d merged as 376e541d (serve.ts conflict: page name from the build's <title>, else manifest);
  client diff vs trunk empty; typecheck clean; stub and bench gfx + gfx:input green, T7 7/7 each; screen check tests
  58; pnpm game --workers 4 ok 544.6 s (fast tests 196 files 3,543). Servers stopped, scratch worktree removed.
- Report written: harness-X5b-check.md. Commit and push next.
