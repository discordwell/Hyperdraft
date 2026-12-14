# HX check: the log (theory before each run, then what it read)

The independent check and merge of harness unit HX, on branch `yard-hx-a`. Scratch:
`yard-hx-scratch/a/check/`. Every suite and measure runs on the second machine (seat `hx-a`, at most 3 workers);
the Mac runs one test file at a time, one worker.

## 2026-12-14

- Fetched. Heads: A `b12f35a43`, B `b313eab3f`, C `7906caaa6`, trunk `6d0cd9001`.
- A and B share four files only (B's `81c2ace89`, which A cherry-picked as `87f324062`); A and C, B and C share none.
- Merged B with no conflict; the ledger takes B's binds (LN233-235, LN296, LN332-335, LN340: pending to their checks).
  A changed no row. Merged C with no conflict; C changed no row. The trunk at `6d0cd9001` was already in through B.
- Left for the checker, to do: B's lines in `jobs/gate.ts` and `T5.job.ts` (pool-seen, no-cruise measures), the
  remote runner's caches (B's cache folders); C's two T7 items (A's T7 text is at 499 of 500 words); C's line in
  `players/bin/session.ts` (the intro); B's line in the shell (the fight goal names `fellToWin`); A's lines in
  `docs/yard/harness/DESIGN.md` (2.5's bench, 2.8's halt list).
- Left-over lines done: `804b9a8c0` (gate makes pool-seen; no-cruise's census and player-cause; `gate-measures-cover.test.ts`
  red at the merge, 4 missing, green after), T7's 3D paragraph with C's points (497 words, the page guards green),
  the seat's new run prints the intro (`session-intro.test.ts` red then green), DESIGN 2.5 and 2.8.
- Not done: B's "shell goal line names fellToWin": the shell draws no goal line from the view (only delve's own client
  does); it is a game's T7 client's, set aside.
- Suites started on the box at `5e5d83782` (seat hx-a, 3 workers): typecheck, ledger, eight harness suites, then
  `pnpm game --game four-dollars --workers 3`. Log `check/suites-1.txt`.
- Claim 1 (a crashed worker): theory: A's rule "killed again with no failing test is the machine's" also takes a game
  test that brings its worker down every run (an abort, an out-of-memory) for the machine, and holds the stage for ever
  with no round. Real vitest 5.1.2 on a planted aborting test: `Worker exited unexpectedly with signal SIGABRT during
  started state while running test file <abs path>`, no FAIL line. Through the loop's own path (runStep,
  rerunUnderLoad, finish) at `5e5d83782`: EXIT 75, "for the machine alone". Theory held: a defect. Fixed (`de75289b1`
  and the next): a worker killed again running a file it named alone is that file's (a FAIL line names it, so the stage
  end's own reading says whether it is the game's or the harness's); a shared worker's several files each run alone to
  find whose; a worker that died before any file, or by SIGKILL (the system's out-of-memory kill), stays the machine's.
  After: EXIT 1, only the crashing file named. `loops/steps-crash.test.ts` red before, green after.
- `jobs.test.ts` red on the box after the gate fix: T5's chunk list pinned without the pool census; pinned with it.
- Claim 1, the dry run (`hxck-machine.test.ts`, box seat hx-a-ck): theory: a covered fork chunk of another game on 8 of
  8 slots makes the stage end wait to its chunk's end (45 s) and then merge, or hold for the machine; no round. Read:
  3 of 3 (50 s: it waited and merged); a game's own failing test opened round 2; a harness test held as TEST_HOLD with
  the test named. Theory held.
- Claim 3, the fence (`hxck-fence.test.ts`): theory: B's rule names nothing on a cached measure and names and stops a
  hang on a cold one, but a hang among the few chunks a warm cache leaves to play (fewer than 10 played: no stop) is
  named after an hour and never stopped. Read at the merge: the first two pass, the third red ("0 played: running").
  A defect (the job held its gate until its own budget). Fixed: with no fence that stops, a chunk is stopped past
  `UNFENCED_STOP_S` (3 h). B's two files and mine green after.
- Suites at `5e5d83782` (box): typecheck 45 clean, ledger ok, brief 89, story 53, stage 81, machine 53, lanes-run 51,
  dryrun 43; harness/test 2 files red (research: the box has no picture library; jobs.test: T5's list, mended);
  intake 1 (pictures). `pnpm game --game four-dollars --workers 3`: 4 of 38 steps red: pictures and Python's picture
  library (story, art tool, art check), intake (story pictures; `bind.test.ts` whole-file), harness tests (research,
  jobs, `methods.test.ts` whole-file, `runs.test.ts` timeout), fast tests (lock as root; runlog-read timeout; and a
  "failing" `packages/core/test/a.test.ts` that does not exist).
- That last: the step tests' `finish` printed a crashed worker and a failing core test into the fast tests' output
  (vitest under an agent hides a passing test's printing; over plain ssh it prints it), and the loop read them: it ran
  the whole step again (924 s) and named a test that never ran. Fixed: the two step tests keep console.log to
  themselves; `loops/steps-quiet.test.ts` red on the box before, green after.
- Claim 2, the second machine. Theory: the stub's pool census (B's tool, mine to measure) is the same bytes here and
  there but thread-hours. Read: 24 runs: json and md byte-identical, cache 12 keys 0 differ. 1500 runs (dev 6000):
  md identical, json differs only in threadHours, cache 150 keys 0 differ. Held.
  Wrong in two places, each a defect found on the way:
  (a) the box keeps one lab folder a game, and every file there came back at exit: A's census files from another run
      came into my run's folder; a stopped census's progress file left there would come back over a finished one here
      and the gate would read "the census measure stopped". Fixed (`81fdc83dc`): only what this run wrote since its
      first start (a `since` mark kept through a restart there). `hxck-away.test.ts` red before, green after.
  (b) no progress came back while a census ran, with A's runner as with mine (a watcher every 3 s: nothing until the
      end, +73 s): a running chunk's kept job is removed as it ends, so each beat's copy met a gone file, exited
      non-zero, and the beat was thrown away. Fixed (`26fd6c6fb`): the listing is read again and the copy made again,
      three times, then the beat keeps what came. On the box after: running 60 at +34 s, 135 at +58 s. The stand-in
      test: a gone file named at every reading hung the job before (60 s timeout), ends after.
  The cut: refused ssh for 45 s from +46 s (99 of 150 back); the tool ended there during the cut; the job ended 0 at
  +115 s; the result the same as here (confirm seeds 2000 to 3500, made on the Mac): md identical, json but
  threadHours, cache 150 keys 0 differ. No machines file: here. A machine with a host and no priority: refused, run
  here, said. The unit's added lines name no host, address or account (one placeholder `/Users/someone` in a test).
- Claim 4, the pool census. Theory: a planted offer rule that picks two uncommons a run and shows them in every offer
  keeps a given uncommon's chance near 4%, so B's count-on line passes it, though LN332 says a run does not show the
  same cards again and again. Read (`hxck-pool.test.ts`, four-dollars' 55 uncommons, 300 runs): sticky 4% played
  against 26% by the closed form; countedOn [] for it and for an even draw beside it. Theory held: a defect (LN332 and
  LN340 were bound to a check that could not fail their fault). Fixed: `sameAgain` (the played chance under 0.6 of the
  closed form, `pool.same-again-share`†), fault `balance.pool-same-again` (LN332 cards, LN340 relics), plant
  `balance.pool-same-again`; the band test red on the plant before, green after. A small pool that never repeats is
  failed by the count-on line, as LN334's words ask ("cannot count on a given card"), not for its repeats.
  Live games, 150 Hard runs each at this head on the box (C/U/R chance, closed form beside): delve 89/88/96 (89/89/97),
  slots opening 100%, Bench 67%; beast 62/35/16 (62/35/16), relics 26%, opening 100%; last-train 93/69/97, relics 45%;
  mothlight 96/91/98, relics 71% and boss 100%, opening 100%; only-skating 96/81/100, relics 78%, opening 100% (B read
  it before its T4 pack landed). Same-again: none on any. Beside status.md (the hand measure): within 2 points
  everywhere; the hand measure counted the named slots in the draw (delve 90/89/98, beast's relics 41%): the census
  reads them apart, as the rule says, so the census is right.
- Claim 5, no cruise (`hxck-cruise.test.ts`, a census made by hand). Theory: Snowball (hard first fights, then nearly
  free) and Late Bloomer (online at the sixth fight) carry; Bulwark (as many wins, later fights climbing like the
  starter's) does not. Read: as the theory. Not refuted. Block world's reading: B's (Temper 0.28 of the starter's climb,
  95 of 100 won, named); not measured again here (its census was not on the box). Not held: a card that makes every
  fight free from the first is "not read" (its first fights cost nothing to read against), never named.
- Claim 6, the 3D route. `hxck-stage.test.ts` on the contract's readers: a foe shoved when another was hit (no cue
  named it) is `screen.stage-unbeaten-move`; a figure that settles after rest is `screen.stage-moves-at-rest`. The
  stage sample of the frame fixture written twice: the same bytes (layout at two sizes, 4 steps of a turn; no
  multi-target or multi-hit action in the scaffold, said). Not run by me: the browser spec on the frame fixture (C ran
  it, 4 of 4). Correction to C's report: the spec runs in `pnpm gfx:input`, which a stage end runs only in the head job
  (J1, F4, F6); T7's gate holds it only if the round ran the input loop. It strands no live game.
- Claim 9: next-stage briefs from the trunk's harness and this head's, on the trunk's runs: delve A3 +137 lines
  (balance.no-cruise and balance.pool-seen bands, their rows held, the open item's `fault`), beast T5 +68 and
  last-train T5 +136 (balance.no-cruise band, content.pool-seen-census advisory, rows), only-skating T4 +10 (the open
  item's `fault` only; T4 is already done). The commands run twice on copies of the four run folders: the second
  changed nothing; 38 asks closed, 80 stay open to the harness (delve 25, beast 20, last-train 21, only-skating 14);
  the ledger ok. The binds write harness/ledger/rows.json and intake/carry.json in the checkout they run in.
- Suites at `50ff766a5` and the head (`harness-HX-check.md`, "Suites"); trunk merged again to `dab04bf21` (last-train's
  art passes); the ledger ok; pushed. Scratch shrunk to 8 MB; nothing of this seat runs on either machine.
