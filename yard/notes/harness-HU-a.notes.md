# Harness unit HU, builder A: progress notes

Goal: the next game's screen stage takes about three rounds, and its stop can be played and read by eye. Builder A
owns the runner and the stop: (1) a play copy left at a stage that ends before a stop, served from the trunk's
checkout; (2) the stop page's first screen for an owner with five minutes; (3) an unstated shrink asked for at once,
never a round; (4) a regate that never reads a stale record as new; (5) asks T7-input-port, T7-browser-slot,
T7-cold-read-seat-2; (6) why delve's T7 took eleven rounds.

## Log

- 2026-12-11: read worker.md, HT report and HT check whole. No earlier notes; starting fresh.

## Item 1 design (2026-12-11)

Data shape, named first:
- `PlayCopy` (harness/run/play-copy.ts), recorded in `runs/<game>/stops/<n>/copy.json` (tracked, a few hundred bytes):
  game, stop, stage (whose end built it), commit (the merged head), lane (kind, never a folder: the run folder is
  tracked and public), built (time), folder (`play/<game>/stop-<n>`, from the repository's shared git folder), bytes,
  imports (the repository folders outside yard/ and docs/yard/ its client imports, read from its module graph).
- The build itself: `<git common dir>/yard/play/<game>/stop-<n>/`, untracked. Why: delve's dist is 62 MB (measured
  in the shared graphics lane), the first game's 45 to 91 MB (DESIGN 2.4); tracked, each stop would stay in a public
  repository's history for good. One a game a stop, replaced when remade: at most three a game.
- `play.json` inside the build folder: the game as the play page lists it (name, variants, inTuning), written from the
  manifest and the pack at the commit, so the server imports no client code.
- Which stage makes one: graph-derived (`stopAfter`): a stage some page stage needs (T7, J1, F7).
- Where: `stage end`'s step 4, in the stage's lane at the merged head, before the lanes move on; the lane that holds
  the graphics cones (else the primary, its cones widened by holdCones' rule for the graphics lane).
- Cones: a static walk of the client's module graph (relative imports, import.meta.glob, json) from the lane's own
  manifest; the folders it reaches outside yard/ and docs/yard/ are what any checkout that builds the client needs.
  The end's line says whether the trunk's checkout holds them; `yard play --build` refuses a checkout that lacks one,
  with the git command that adds it.

Set aside: storing a copy per merge ("latest", DESIGN 2.4): costs a build and 62 MB at every end, no stop reads it.
Set aside: tracking the build in git LFS: the art store's token renewals and a public history of every stop's build.

- 35640fcc4: item 1 (copy made at a stop's stage end, `yard play` serves it, server imports no client code, `stage
  copy`), item 2 (first screen: play/pictures/changed/worst/decide, folds with plain counted headings; PLAIN rule in
  harness/stop/first.ts; stop.page gate at T8/J2/F8 with 3 plants; LIMITS stop.first-screen-words 300; row
  B5.4-stop-page). Delve's stop 1 written to scratch/page/delve-1.html: 283 first-screen words, 6 pictures from the
  lane's shots. Still to do for 1: stage-end test with a stub build, dry run demo with an art import, serve.ts test.
- 2716cb1fa: tests for item 1 (stage end on a sparse scratch trunk; dry run to stop 1 with the probe's client importing
  art-runs/yard-probe/final/print, `yard play` serving it from the sparse trunk; play server module graph clean).
- 42908e24f: item 3. Statable end faults: only diff.shrink (guard.ts STATED_FAULTS says why the rest are not). Results
  carry `shrinks`; the gate's checkpoint states them; checkpoint says an unstated one with the line; advance holds the
  gate (STATED_HOLD) and reads the end again after the session's line. Dry run: shrink.test.ts, both cases, 53 s.
- Next: item 4 (regate reads stale records), then 5 (asks), then 6 (eleven rounds table).
- 27522b446: item 4. Reproduced beast's regate (read only): its screen.truth faults are on the `burst` frame, tagged
  `moment:endTurn:hold`, in facts made AGAIN at the regate (build a0150cdbe89b, the gate log's records lines). The
  record was fresh; HT's T7-moment-truth fix exempted a moment frame only in the frames pass's own problems
  (packages/shell/gfx/run.ts frameProblems), never in screen.truth (harness/checks/screen/truth.ts truthProblems).
  That is the checker's line (another builder's file). The class the task names is real for code outside the client
  build and the walker (the facts step itself, the sweep, the whole-game test, a screens tool): built loops/made.ts.
- Next: item 5 asks (T7-input-port, T7-browser-slot, T7-cold-read-seat-2), then 6.
- Item 5 so far: T7-input-port (loops/ports.ts, gfx and gfx:input take a free span of 8 ports or say who holds
  YARD_GFX_PORT's), T7-browser-slot (packages/lock/src/browsers.ts withBrowser; gfx, gfx:input, full and the gate's
  records hold it; the launch() line in packages/shell/gfx/browser.ts is the checker's), T7-cold-read-seat-2 (words.ts
  speechOf takes spoken lines only on a game's route, else the reference's whole story).
- Probe theory before running (scratch/a/probe/seat2.ts, 3 readers: claude-opus, codex, claude-sonnet): the OLD
  plant (delve's told lines in the King's mouth) is passed by 2 or 3 of 3 (reproduces the ask); the NEW plant (the
  reference's lines in one mouth) is failed by 3 of 3.
- 8221a45d7: item 5. Probe (scratch/a/probe/seat2.jsonl): the NEW plant failed by 3 of 3 (as the theory said). The
  OLD plant on my six-line copy of delve's intro was ALSO failed by 3 of 3, in the King's mouth and in "one of the
  people on the screen"'s: my theory (2 or 3 pass) was wrong there. delve's calibration.json records opus, codex and
  sonnet passing it on the real route three runs running (12-09 22:42, 12-10 01:36, 12-11 14:18); the real route's
  context (its pages before the intro, the pictures told) is what my copy lacked. So the old pass is reproduced from
  the record, not by my probe.
- Next: item 6 (why eleven rounds), then merge origin/yard-trunk, suites, report.
- Item 6 read (journal, results r1..r11, STATUS bill 21.9 of 8.9): r1 and r3 failed on "examined 0" (records of
  another tree; HH-A since); r2, r4, r5, r6 went round on open items that were harness asks or the art.screens band
  (HH's ask and band fields since); r7 merged (band round); r8 and r9 followed the owner's two send-backs (r8 never
  launched); r9 and r10 failed screen.harder-way on content and core no stage before T7 holds (premise P1 to P3;
  B's item 2); r10 was the premise at twice the plan; r11 passed and its end refused an unstated shrink (item 3).
- Next: merge origin/yard-trunk, suites, report.
