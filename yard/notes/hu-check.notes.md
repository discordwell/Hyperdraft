# HU check: notes

The checker's and merger's progress, appended as it goes.

- 2026-12-11: started. Fetched origin. No earlier notes.
- Merged origin/yard-hu-b (3110890dc) and origin/yard-hu-c (55ea6539f); origin/yard-trunk (ea07c502e) already in both.
  One conflict each, harness/ledger/rows.json: both sides added rows after B5.29-fights-end. Resolved with
  scratch tools/union-rows.mjs (every row of one side, the other side's own rows placed after the row they follow;
  LN138/LN139 differ between A's trunk merge and B's later one: kept the trunk's later text). typecheck 37 clean,
  ledger check ok.
- Delve is past stop 1 now: the trunk holds "checkpoint(delve G1): G1 r1" (A1 and G1 running).
- A's line 1 (screen.truth on moment frames): reproduced on beast's real facts (graphics lane, read only, fight frames
  copied to scratch): the old reading fails 50 of 125 moment pages ("the intent of e1 holds 10 and draws 6" on burst,
  the regate's own fault), 0 of 270 rest pages. Mended in truth.check.ts (moment pages counted and left to the step's
  end); test red before, green after. Commit below.
- Trace gate started at the merged head 55ea6539f+notes (bpy6ijryz, workers 2), log in scratch check/trace.log.
- B's scaffold line: reproduced (`yard check --check content.board-ways --game stub`: fail, 50 of 80 boards one way,
  the elite only alone). First try (pool leads to "first") still failed: a lead to a case already closed is never
  dealt (core leads.ts drawLead). Two plain cases with a pool lead each and oneWay "on": pass, 60 boards. 83f528156.
- B's words-at-rest-fight line: d2f2511ad (red before by restoring the old check file).
- C's art.ts kept line: 6c4e7b70b.
- A's launch() line: openInSlot in packages/lock, launch() uses it. 3 tests. Covered processes (gfx, gfx:input, the
  gate's records) set the cover in process.env, so no nested wait.
- B's shell line (GamePageFacts.ahead): the shell had no field, so screen.map-shows-ahead's ahead-undeclared would fail
  every template game and delve at G2 on a fact no lane could state. Built page.ts AheadFacts, RunLayer.ahead, hooks
  hand-over, template layerOf + AheadRow (490fdaaaa). Browser proof: pending (item 8).
- screen.seam-unshown (B) failed screen stages on content only A4 writes: delve (T5 passed before the check) would be
  held at G2. Removed the fault from the screen check (named in evidence); content.act-seams keeps the rule (fd...).
- B's text lines: straightOn and junk says built (2601bfecf); ahead and harder marks in the text game not built.
- A's docs lines: WORDS.md speech, DESIGN.md 1.3 and 2.4 (e0f14fac2).
- Item 2 (stop page, scratch check/page/delve-1.html from trunk runs/delve copied): first screen 268 words, then 262
  after the PLAIN fix (51e8cf2ba: "Promise 34 as worded fails..." stood fifth on the first screen, a plan number).
  Play line one sentence; 6 pictures; 2 change lines; nothing to decide (stop 1 already left).
- Item 5 (text game, scaffold, greedy, 10 runs a difficulty): as written 73 boards, 0 list one action, 7 days gone
  straight on, said "“Scaffold elite” cannot wait past today: you go straight to it."; bare (oneWay out) 80 boards,
  7 list one action (Hard's elite by day 4, rule 132).
- Item 6, what the three games read today (scratch tools/item6-read.ts, facts read in place): the first game (her-acts
  lane's facts, 408 frames) fails screen.ahead-undeclared on 135 lead-board run pages, but runs no harness stage; delve
  (graphics lane, build 0e2eb4d0e3a3) fails it on 5 pages (one frame, every size); beast: 70 map run pages, no fault.
- Beast's stop 1 page written to scratch (its run copied, frames from its graphics lane, a stand-in copy record): 285
  first-screen words of 300; worst five all plain; its one "decide" item (the licence, T1-notice) carries
  "licence.md section 4" and "(forks F1, F2)": decide lines are not put through PLAIN nor trimmed by fitFirst.
- Delve now travels on a map at A1 (its A1 asks talk of map row scenes and MapStopView.modules): its G2 reads the map
  rules of screen.map-shows-ahead, not the lead board's ahead.
- Delve's A1 lane content (gameplay lane, read only; this tree's checks, the lane's engine): it travels on a map now
  (content map: MAP). content.board-ways pass (385 map boards, 0 one way, 44 with a harder way beside a plain one);
  content.act-seams pass (2 seams, 2 with a scene: its A1 already wrote them); content.card-words fail, 20 faces over 40
  (Raise the Fold 79, Temper 78, Light the Room 67): a band its A3 meets.
- launch() on a real browser (scratch tools/shot.ts): the slot held while open ("a browser of shot.ts"), none after close.
- Trace gate at the merge (2b32eb786, every engine and player change of A, B and C): 101 items, 0 differ, identical
  (1,790 s on 2 workers). Later commits touch no engine or player file (text, shell, harness only).
- Item 7, theory before the run: `yard check --check fights.every-fight-ends --game beast --workers 1 --runs <scratch
  copy of the trunk's runs/beast>` fails with fights.never-ends naming the walk run-hard-1001515, Cell Nine its fight 7
  (the looker's player and one 5 times as wide still going at turn 100, a board that comes back every 2 turns); the
  measuring player's 200 runs pass with slow fights listed. Cost: about 1.5 h on one worker (the 200 runs about 0.5 h;
  the four named walks, Cell Nine's 2,783 s at B's reading the most).
- Item 1 plant (scratch tools/item1-plant.test.ts, run in harness/test/stage and removed): a client importing
  tools/palette/colours.json and fonts/game/face.woff2. clientImports finds both missing; `yard play --build` refuses
  naming both with the `git sparse-checkout add fonts/game tools/palette` line. T7's end merges and says "the play copy
  for stop 1 is not built: the graphics lane lacks fonts/game, tools/palette": a graphics lane holds only LANE_PATHS and
  its art run, so a client importing anything else builds nowhere (its own T7 loops fail first); found before the stop,
  no copy. My theory (copy built in the lane, trunk refused) was wrong on the copy.
- Item 3 plant (tools/item3-plant.test.ts in harness/test): a sweep and a whole-game record stamped by other code at J1:
  the whole-game record made again ("not this tree's (it was made by other code (yard/loops/whole.ts ...: 0123456789ab,
  now ffb329e6f1af))"); the sweep failing twice left unread with why; afterGate holds J1 with RECORDS_HOLD, round 1, no
  fix round, its halt names the record and not screen.resize-sweep. As said.
- Item 4 plant (tools/item4-plant.test.ts in harness/checks/screen/test): elitePaysPlain on the stub: fights.harder-pays
  fails (stages include T5), screen.harder-way's fault "the content's, which fights.harder-pays holds at T5"; the
  one-way-day plant on the stub with oneWay taken out: content.board-ways fails (80 of 80 boards), screen.harder-way's
  screen.one-way names "content.board-ways, held at T4 and T5" and its fix says oneWay "on". As said.
- Item 2 plant (tools/item2-plant.test.ts in harness/test/dryrun): first as a .json table at T5: not caught at all, T5
  merged: P11 reads source files only (guard.ts SOURCE has no .json). As a .ts table: the checkpoint says it at once
  with the line; the end holds ("T5's checks passed, and its end asks only for what one line states, so no round is
  opened: ... shrank from 60 to 5 lines"); the line run; merged at round 1, no round 2; stated in the result, merged at
  once. My theory was wrong on the .json.
- Suites at one worker (item 7 holds the other): harness/test 517 of 518, the red fights.test.ts reading "out-pays 1 of
  1 plain fights" on the stub, which deals three plain fights since my scaffold change (test mended); harness/brief/test
  91; harness/checks/story/test 53 and 1 skipped; harness/intake/test 137; harness/checks/screen/test 252 of 253, the red
  harder-way.test.ts's one-way case read the scaffold as leaving oneWay unstated (test mended to take it out); then
  harness/test/stage 71; harness/test/lanes-run 25. Dry run started (one worker).
- Item 8, frame fixture in a browser (by hand: build, gfx/run.ts, facts.ts, one worker, YARD_GFX_PORT=5310):
  - first run: the frames pass threw "frame rest is in __yard.frames() twice": the template scripted rest, fence and
    study from every new kind of row with days off, and my scaffold change made two such rows. Fixed with a red test
    (frames.test.tsx).
  - my plant (a bare "Look" button on the template's run page): the template's tips test names it on run-follow at
    every size; in the browser screen.tip-every-control fails, 20 faults, every one the plant (4 pages, 5 sizes).
  - clean: tip-every-control, clipping, map-shows-ahead (10 lead-board pages, each drawing its ahead), truth,
    words-at-rest-fight, words-at-rest, text-contrast, hand-veiled, dress, glyphs pass; screen.harder-way failed 20 on
    the template's elite cell (no elite word, no pay). Fixed in the template's cell title (red test); then passes.
- Item 8, rest: the largest hand the fixture scripts (fight-hand-15) at 1024x768: the top card's name whole ("Scaffold
  Guard", no break, not cut), the 14 spines fanned with no name drawn (under 72 px in sight, as the rule says);
  screen.clipping passes all 210 pages. `pnpm gfx:input --game stub-frame tip-press.spec.ts rest.spec.ts --workers=1`:
  3 of 3 (a press closes the tooltip at 1024 and 1440; the page rests with plates and intents shown).
- Item 8, the second game's client: built in my worktree (the trunk's delve, merged shell; its art pulled from LFS, the
  worktree held 110 pointer files) and in a scratch copy of origin/yard-trunk (git archive, node_modules linked, the
  shell's @yard/protocol pointed at the copy's), five frames (fight, reward, run, hall-8, title) at 1024 and 1440:
  reward, run and title identical; fight and hall-8 differ under 0.6% of pixels, all in the hand's row: the disabled
  undo is drawn faded (C's T7-undo-look). Nothing worse. (First try compared with the graphics lane's old shots: those
  are the pre-voxel style, not this build: discarded.)
- Item 7 read: fail, fights.never-ends on the walk run-hard-1001515, Cell Nine fight 7, both widths at turn 100, the
  board back every 2 turns from turn 82; measuring player 1,500 fights, 0 cannot end, 28 slow, 7 the player's; 4 walks
  read, 1 long fight, the one. 74 min on one worker. Theory right.
- Item 9 (tools/item9.ts): every plant of every new or changed check fails it; players.growth-use (advisory) lists one
  entry; stop.copy-gone fails at the yard root as its test makes it (passed on a bare temp root: the plant needs the
  repository's git folder).
- Merged origin/yard-trunk again (4a88c0fd2): the session's own moment mend in truth.check.ts (5a5714a0c) conflicted
  with mine; kept the trunk's text. Screen suite 256 of 256, intake 137, typecheck clean, ledger ok.
- The 43 ask and note commands run against a scratch copy of the trunk's runs (--runs): every one parses and acts, and a
  second run writes nothing.
