# HF: running notes

Branch `yard-hf`, worktree `yard-hf`. The unit closes the list the HE check left (`harness-HE-check.md`): stale reader
answers (the picture in the key, the game in the signature), the one-head gate's head and a signed result, contrast and a
play-turn veil as facts checks, a stage hook for staging frames, and the small ones (F4's per-variant graphics pass named
as refused for a client with its own build; the text floor's margin on a fresh build).

## 2026-12-09

- Read worker.md, the HE report and notes, the HE check, its notes and tools. No notes file before: starting fresh at
  `469d030c` (equal to origin/yard-trunk).
- Item 2 and item 5's first, `f903e979`: `harness/jobs/tree.ts` reads the head and the tree a job's steps read (`git
  add -A` into a copy of the checkout's index, `yard/runs` and `yard/notes` taken out, `write-tree`): what the steps
  read is decided by subtraction, every file but the run's records and prose. The head step prints "<commit> <tree>";
  oneHead needs both equal first and last. The gate (named stage only; `--all` reads J1/F4 as gated at their own
  stages) fails `jobs.other-head` (not the head nor an ancestor), `jobs.stale` (tree differs; names the files),
  `jobs.no-tree` (a result from before), `jobs.unsigned` (the job runner signs every result with the machine key,
  sign.ts), and a result of another round in a round's file. J1's art top-up now runs before the head (it writes
  pictures). F4 names the facts pass and the save rule on each variant as refused for a client with its own build.
  J1/F4/F6.md say the gate reads the gated head and a later fix reruns the job. Plants jobs.one-head-stale (the
  nearest ancestor whose files differ) and jobs.one-head-unsigned (signed red, edited green). Tests: one-head 19,
  jobs 22, machine job 11, briefs 68, harness unit 211 (2 updated).
- Item 1, `46cc483d`: `harness/readers/look.ts`: a look is a 48x30 grid of cell means (r, g, b), compared by the largest
  change of one channel of one cell, the same look within 12. The facts step writes it off its photograph; the camera
  takes it of the picture it hands a reader and refuses a page whose look is not the facts' (on hfq the two are 1
  apart). An answer is filed with the look its reader saw and counts only for a page within tolerance; the signature
  covers the game's id. Old lines (no game) are counted as `old`, not counted, asked once. Plants
  screen.first-look-stale and screen.first-look-copied; tests: screen and readers 136.
- Look coarseness, measured on the fixture `hfq` (the scaffold's pack on a copy of the template; scratch tool
  look-measure.ts), the fight-choice frame at 5 sizes, largest distance at grids 16x10/32x20/48x30/64x40: drawn again
  0/0/0/0; shifted 0.4 px up to 2/4/6/8 (title pages up to 8 at 48x30); pictures resampled 1/2/3/4; text smoothed
  another way 5/10/16/19 (a different smoothing mode, not noise of one renderer). Changes, least: 20% veil 31/47/48/48;
  12% filter 136/206/210/210; hue 25 deg 16/34/35/39 (fight page); cards repainted (channels rotated) 7/8/14/14;
  a card's picture swapped 90/209/217/217. 48x30 with 12 sits between the same renderer's noise (8) and the least
  change (14).
- Real path on hfq (models: opus, codex, opus newcomer / sonnet): pristine read, 15 calls, gate passes. Hand filtered
  to 12%, rebuilt: the stage calibrated the new build and asked 15 page calls again (the HE check: 0); the gate then
  fails 1920x1080 (2 of 3 "hidden"), the readers read the other 4. Back to pristine: 10 of 15 answers on file count
  again (the look matches run 1), 5 asked of the newly seated sonnet. Copied folder: hfq2 (a pristine copy, the same
  pages) with hfq's signed answers copied in: 35 lines not counted, no verdict on 5 of 5, fail; its own read passes.
  hfv (90% veil) with hfq's answers copied in: the same. Answer line ~5.9 KB with the look.
- Item 3, `53423d5d`, `45016d28`: the cover reading also on a play turn (a fight at rest with cards in reach, no choice
  pending), `screen.hand-veiled` reads both and says each's least; plant `screen.hand-veiled-play`; live plant in the
  facts step "veil over the hand on a play turn" (0.097 on the stub). `screen.text-contrast`: the faintest measured
  run against `screen.contrast-floor` (value to measure); plant `screen.text-faint`.
- Item 4, `3a098fd7`: `moment:<key>` and `motion:<level>` frame tags (page.ts); the hook presses the key and moves the
  held clock 16 ms a step until a figure is in a hit, stagger or guard pose. Found on the way: a frozen page snaps
  every placement to its end on each scene update, which killed the blow (no figure ever struck in 9.6 s): the store's
  `holding` flag keeps the stage playing while a moment is held. And the look caught 3 of 9 moment pages drawn
  otherwise by the camera than by the facts step (98 apart): the director rate-limits flashes over the last second of
  held time, so the frames drawn before changed the moment; the hook lets 2 s of held time pass before the press. The
  template's staging frames are each encounter's first blow at light, off, lively; rest frames no longer tagged
  staging. Calibration plant `other-acts`: the same save, another legal step held at its moment, another figure
  striking (end turn: the dummy lunges at the hero), graded against the frame's own cast.
- The first game's frozen client built in a scratch shared clone (`hf/lane`, LFS finals checked out from the local
  store, music beds copied from yard-story: the build's `music.ts --ensure` hung on a download). 7 min 19 s.
- Staging, three runs on the stub (the template; moment frames, its first encounter's blow at light as known good,
  two plants: the scene drawn over, and another step held at its moment, the dummy striking the hero), 6 readers each:
  known good read right 17 of 18 (haiku once "unclear"); the other step caught 17 of 18 (haiku once named the hero);
  the dark scene caught 2 of 18 (codex in run 2, the opus newcomer in run 3, "unclear"); the other 16 answered "the
  hero" acts on the dummy, read off the HUD (an empty card slot, energy spent, the dummy at 24 of 30). Seated: 0, 1, 1.
  No panel: staging stays advisory. Without the dark-scene plant 5 of 6 would be seated each run; it is the plant that
  catches a stage that draws no figure (the HE check's qstg), which the readers answer from the HUD.
- Suites so far at 5aa71410: harness unit 211, shell 226 (after removing the scratch games hfq2/hfv, whose plant
  carried a colour literal the theme test reads), screen and readers 137 (+3 contrast), briefs 68.
- Item 2 on the real path (the lane, a scratch clone at 3a098fd7; scratch tools jobplant.ts and jobgate.sh: the J1
  job's chunks by the real step runner on `true`, the head chunks by the real tree reader, folded and signed by the real
  `pnpm yard job J1 --game stub`, then the stage's real gate `yard check --stage J1`): sound at its head, pass; after a
  commit of a note only, pass ("at 3a098fd7c60e ... the tree this gate reads at 419061b01e1e"); with
  harness/jobs/common.ts changed and not committed, `jobs.stale` naming that file; committed, the same. A fresh sound
  result: edited after signing (a red step made green), `jobs.unsigned` "does not verify"; its signature removed,
  `jobs.unsigned` "not signed"; round 1's sound result copied in as round 2's, `players.other-result`.
- The trunk moved (228 files: delve's records, the words standard, the first game's one tuning with its client and
  content). Merged at `3ce4841f`, one file both touched (jobs.test.ts), merged clean; pushed. At the merged head:
  `pnpm typecheck` clean, screen and readers 140, briefs 68, `yard ledger check` ok.
- The first game at the merged head: its content changed (one tuning), so yard-story's recorded frames are another
  content's (`the save is from other content`), and the client's own frames file was stale too (the facts step makes
  it only when missing). Recording the frames afresh in the lane (`pnpm game:frames --workers 2`).
- At the merged head: `pnpm gfx --game stub` green in 71.9 s (the frames pass and the facts over the moment frames,
  18 of 18 plants); `pnpm full --game stub` green: four runs won by mouse, three plants caught; dry run 28 of 28;
  machine 41; lanes-run 14; stage 49.
- `3dd81322`: the facts step now asks for the first game's own frames each pass (they are kept under a hash); it made
  them only when missing, so after the one tuning it read the old file and crashed on "the save is from other
  content". Test loops/facts-frames.test.ts, fails on the old step.
- The first game's frames recorded afresh in the lane: round 1 took 1929 s on 2 workers (384 runs and encounters,
  89137 states, 3 items without one), round 2 waits on the worker lock (8 of 8 slots held by other jobs).
- Round 2 of the frames record waited on the worker lock for over 10 minutes (8 of 8 slots held), and the record
  allows ten rounds for the three rare items (Drunk 10, the Roofs' beat 3, the Ragman's Cart's beat 2). In the lane
  only (a scratch edit, never committed) the record is cut to round 1 and written though those three items lack a
  frame: the floors below are measured on round 1's frames. Its rounds folder was copied to the edited file's key.
- At the merged head, unit 211 and shell 226 again green.
- `pnpm game --game four-dollars --workers 2` in the lane at acecdb4a (beside the facts pass): 37 of 38 green, harness
  tests 211; the fast tests' worker died with SIGILL while running packages/content-noir/test/content.test.ts (a
  crash of the worker under load, no assertion): that file alone, 92 passed. To run again whole at the end.
- First game facts at the merged head (build A, fresh, lane at acecdb4a; 338 frames, 1690 pages, 0 mismatches with the
  live checks, 16 of 16 plants, 764 s): smallest text 8.87/8.91/10.17/12.21/16.28 px, all over the floor
  (8/7.5/8/9.5/13). Cover: under a choice 160 cards, least 0.399 (the scry veil); on a play turn 7325 cards, least 1.
  Contrast: 78370 runs, 6290 not measured; least 1.0, "IN PLAY" under a speech bubble that takes no pointer (seen in
  the picture of run/expert/regular/1056017/202), then 2.37 ("9" on the player's plate at 1024x768), 2.65 (the
  Fence's prices); 0.1% of runs under 3.28.
- `cf24cd5a`: the facts step reads each run under 3:1 for a layer painted over it (cover.ts `wordsUnder`); the contrast
  check holds such runs apart and names them. Live plants on both walkers: words in their ground's own ink (1:1,
  under no layer) and the same under a no-pointer layer (named under it); the stub shows 22 of 22 plants.
- Two fresh builds of the first game at the merged head (A2 6bc76f13adce, B 3ab15fb1922b; 1690 pages each, 0
  mismatches, 20 of 20 live plants): smallest text 8.51/8/8.51/10.21/13.62 px both, over the floor 8/7.5/8/9.5/13;
  faintest contrast 2.65 both (the Fence's relic prices: red on a dark red tag, a price the player cannot pay, legible
  in the picture); 11 runs under a layer both; the largest change of one run's contrast between them 0.02 of 72080.
  The real checks on build B: text-size, text-contrast (floor 2.5), hand-veiled all pass.
- The trunk moved again (delve's T5 rounds, with changes to packages/core): merging before the last runs.
- The trunk merged again at `8d2360fe` (delve's T5 rounds, packages/core changes); clean. At that head: `pnpm
  typecheck` clean; unit 211, stage 49, lanes-run 14, machine 41, briefs 68, screen and readers 141, shell 226, dry run
  28 of 28; `pnpm gfx --game stub` green in 48 s (22 of 22 plants); `pnpm full --game stub` green (four runs, three
  plants); `pnpm game --game four-dollars --workers 2` ok in 265 s, 38 of 38 (fast tests 3952, harness 211, screen
  check tests 141, wiki 360 pages), in the lane with the art it reads checked out of the LFS store; ledger ok.
- Report: `harness-HF.md`. Scratch removed at the end (the lane, the fixture games, the facts folders).
