# HW check: the checker's log (2026-12-13)

The independent check of harness unit HW and its merge, on `yard-hw-a`. Each reading's theory is written before its run.
Scratch: `yard-hw-scratch/a/check/`.

## Log

- 12:55 Read worker.md, harness-HV.md, harness-HV-check.md, harness-HW-plan.md, A's report and notes, B's and C's reports
  (from their branches). Bases: A `16aff8b48`, B `2939b810a`, C `19cfcc2d2`, trunk `da221056d`; B and C share base
  `e84eb7c2c` with A. Next: merge B, C, the trunk.
- 13:00 Merged B (`git merge --no-ff`, no conflict: A and B touch no file in common) and C (one conflict, protocol
  `text.ts`'s import line: B's merge of the trunk added `andList`, C added `payWithoutZero`, `statusSaid`; resolved as
  the union, `4788d9e93`). The trunk was already in B's merge (`da221056d`). typecheck 42 clean, ledger ok.
- 13:02 B's line for the checker: `RUN_SEARCH` gains `--distinct 1` (ask T5-search-order: the switch was built and no
  measure read it). Test in `jobs.test.ts`: the measuring rung's spec has `t2.distinct`, and the scaffold plays the
  measuring player as the t2 rung with the switch. Red on the old ladder (both tests), green after. X4-contract.md
  names HW's members. `43adf076a`. Not done: B's `routes-tier` gate measure (routes.ts writes no summary a job chunk
  needs; A3/A6 lanes run discover:routes themselves): T3-routes-tier stays answered only for the reading.
- 13:08 `pnpm game --game four-dollars --workers 2` at `43adf076a`: 2 of 38 steps fail. Fast tests: delve's
  `probes-r3.test.ts` "After it: HP" (A1-forecast-words) and beast's `game.test.ts` `it.fails` (T4-held-falls-masked),
  both live games' pins of the old fault, B's list. Art check: `methods.test.ts`, 11 stale blocks (delve 5, beast 2,
  last-train 2, only-skating 2), C's list. Story tests timed out under load, passed alone. Theory on the stage end:
  with methods.test.ts red on the trunk every game's end holds (HW-5: the test names no game) until the blocks are
  restamped, so I restamp here (C's tool, pictures read from the session's checkout and the lanes, read only).
- 13:10 Restamped (C's restamp.ts, pictures from the session's checkout and the three graphics lanes, read only): delve
  5, beast 2, last-train 5, only-skating 5 blocks, every other field the same (`d81508c28`). methods.test.ts green.
- 13:15 Item 1, theory: my tithe (pays as the turn starts) passes and fails when never paid; my toll (charges) reads as
  taking money and fails when claimed as paying; my spark (Kindle then Flare, Flare alone outscores Kindle) passes and
  fails when Flare reads no spark. Read: all six as said (tithe 90/90 shown; broken 0, count-shows-nothing; toll 48/48
  "takes the run's money"; the wrong claim fails count-says-otherwise; spark 37 of 86 shown; broken 0 of 82).
- 13:20 Items 2, 3, 6 on the dry run (my plants, copied into lanes-run and removed): 2a two asks, one answered still
  holds, both answered and mended passes at round 1; 2b a second band of the lane's own opens a band round naming only
  it; 2c answered and not mended: a band round, no endless hold. 6a another game's test and 6b a harness test under the
  fast tests step hold with no round. Item 3: several.js ran referee, fixer, confirm; the look round took confirm's one
  item; tuning carried to T4 as LN1 by maintainer; owner reading and the "t4" drop on stop 1's page. Wrong in one: a
  blank-worded gate finding is dropped silently (refereeOf skips it; no words, no finding).
- 13:25 Defect found: a finding the referee leaves in its own `open` (not in `found`) went nowhere; several.js returned
  open [] and the stage would close. Fixed (`9fb7f0416`, shapes.test.ts case, red before).
- 13:25 Item 4: my hang plant (the scaffold's run start spins forever on one seed) under census: named stuck at 2.5 s
  (fence 2.1), stopped at 7.5 s (bound 7.1), exit 3, replay kept; `yard status` while stuck (base 1.5 s a run): "STUCK:
  chunk census 31 (...seeds 1000101 to 1000108) running 13 s; it plays alone with: node packages/discover/bin/chunks.ts
  one ..."; the lab read fails lab.chunk-stuck naming the seeds and the replay. Wrong: the slow honest chunk (ten times
  its fellows' median) ran 7.40 s past the 7.12 s bound in force and lived only because the 0.5 s beat came after it
  ended. Defect: the floor was ten times Q3. Fixed to twenty (`248775a21`, stuck-chunk.test.ts, red before); rerun:
  bound 23.8 s, the slow chunk named stuck and not cut, exit 0.
- 13:28 Item 5: my net (atZero stays, removed at the next turn's start, a cleared say on the risk module) passes the
  probe; a progress fall planted on run seeds 1, 6, 9 and 10 is caught each time (10 is the last walk without risk
  cards), so every walk before it ran on this game.
- 13:30 Item 7: a comment inside screen.py's measure moves nothing; one statement moves the method and methods.test.ts
  names all 21 recorded blocks; restamp on a scratch copy with one number moved refuses that block (exit 1, names the
  field) and restamps the other.
- 13:32 Item 8: my faults (a bare domain in a nested .txt, an address in a titles list's own field, a bare [inferred] in
  a claim, a plural dictionary word, a bare company owner, one pixel count moved, a saved table page) each caught; the
  date and a common word with its reason pass. A bare tag below a references table is not read (not a claim block).
  Defect: names.py took a name whose five sources all failed as searched; fixed (`bae62e7bb`, test_names.py, red before).
- 13:35 Item 6 defect: a compile step (tsc) names no test, so failingTests returned null and the end opened a fix round
  for the harness's own typecheck; now read by the files its errors name (`2dde8d011`, foreign-test.test.ts, red before).
- 13:38 Beast as it stands (its T5 lane 892d49502 merged with this branch in scratch): the lane conflicts in
  packages/sim/src/soft-lock.ts (its own T5-lock-healthy rule `stillHealthy` beside B's `healthyAt`, the same rule).
  counts-explained reads: big noise 31 stood, 15 shown (fails, the game's per B's analysis), open dares 49/28 "pays the
  run money at the turn's end" (fails only: its claims do not say pays: the game's line). Player cause with the distinct
  measuring player, 40 runs (theory 1 to 2%): 7 of 635 turns beaten, 1.1%, line 2%: trusted, so the three bands read.
  Wrong in one: seed 1000115 fight 6 turn 1 still ends the turn with nothing played where the wider plays four cards
  (+981 HP): T5-end-turn-full-hand's fault is there, once.
- 13:45 `pnpm game --game four-dollars --workers 2` at `62829c17b` (the trunk merged): 37 of 38 steps, only the fast
  tests' two live-game pins red (both pass with the session's edit, on a scratch copy); art check green after the
  restamps. Shell 391, client template 17, harness 591, briefs 95, intake 141, story 53, screen 264, research Python
  tests OK, stage 81 (217 s), at `101f1c162`.
- 13:50 Defect: bold.routes read routes-tier.json where it stood and nothing made it; A3's and A6's briefs now name
  the command (`101f1c162`, routes-tier.test.ts, red before).
- 13:55 The session's 124 commands (26 binds, 90 asks, 8 notes) ran twice on fresh copies of the four run folders and
  the ledger at this head: 0 failures, the second run changes nothing, the ledger ok, pending on the harness 62 to 42.
  Nine of the binds are rows intake filed since the plan (LN304 to LN312, LN306, LN317, LN319), bound with A's rule.
- 14:05 Lanes against this head: beast's T5 lane conflicts in soft-lock.ts (HW's); delve's A3 lane in six client files,
  the same against the trunk alone (not HW's); every other lane clean.
- 14:15 Defect: a lab measure's progress file and kept replay jobs (the game module by this machine's absolute path)
  were not ignored, and the run's record is `git add -A` on the folder. Ignored now (`ba897fc6d`, red before).
- 15:13 The final suites under load 19 to 95: lanes-run 40 of 44 (4 timeouts at 300 s: machine-halt 3, gate-measures
  1; alone beside the dry run 6 of 7, machine-halt's "cannot read" timed out again), dryrun 41 of 43 (2 timeouts at
  300 s). Each to be read again alone once the trace gate (started 15:13, two workers) ends.
- 15:45 The trace gate at `f3b0a570b`: 101 items, 0 differ, identical (1,823 s). Run again alone with the machine at a
  load of 13: machine-halt and gate-measures 7 of 7, the dry run's two timed-out tests 2 of 2.
