# Her Mark, stage 1: the look's fixes (notes)

Run: 2026-12-08, worktree `yard-story`, from 404ea5ee. Fix what `her-mark-1-look.md` found, merge the trunk, rerun the
loops, push; then build the play copy into `review/` beside play-build-1208 and swap it in with two renames.

## Plan
1. Read the look, BUILD 0 and 3, STORY 2.5, 2.6, 7, 7.1, 7.4, 7.5, 10.4. [done]
2. Find each defect's cause in the code.
3. Fix, with a regression test each.
4. Re-record once if content moved (trace both tunings, frames, text digest).
5. Merge origin/yard-trunk; loops; commit; push.
6. Build; copy; swap; check over HTTP on 4838.

## Log
- 13:50 Read the look, its notes, the record, BUILD 0 and 3, STORY 2.5, 2.6, 7 to 7.5, 10.4, 15. Decisions, by finding:
  1 mount: point docker-compose.prod.yml, the Makefile and deploy.sh at B-frozen-story3 (on origin/main since cd0d2f89,
    top-up 6 frozen whole); a test that the three name one folder. The deploy and the host's seed stay the owner's.
  2 call: the run's first card holds TITLE_MS plus 250 ms a word of Act 1's call (the panels' pace: 12 words in 3 s).
  3 court: panel.end.court before the doorstep, Augie's narration (core EndingPanel line `narrated`), shown plain.
  4 act card: after the last panel (STORY 7.1, Run A; Run B, a later run, has none), Act 1 named On Account.
  5, 6: stage 4's plan; left.
  7 mark: the interface's own words (rules, glossary, differ, manual, wiki pages, Study and card tooltips), and a lead's
    "trucks marked"; Marked Bill and Marked Deck are names, listed for the maintainer. Test in vocab-text.
  8 June Lacey: the story's line; listed with a proposed line, build unchanged.
  9 quotes: the Act 2 tooltip in curly doubles, as the client sets every spoken line alone.
  10 hot box: the blotter's hot area grows to hold the drawn prop (Office.tsx hotRect).
  11 AGAIN: opens the new-run screen (the epigraph) on the run's variant; a win's NEW RUN too.
- 14:12 Content final; mark scan run (scratch test, removed); regression test planted twice (wiki pages, card tooltip,
  rules 112): caught. Load 85, the lock full.
- 14:15 Merged origin/yard-trunk 8e0fca85 (no conflict; the trunk changed only core/manifest.ts among the game's
  packages). Recording on the merged head, 2 workers: trace default, extra loose, text digest, frames (scratch
  record.log).
- 14:20 Committed the mount (752fe1fa). Measured: the 498 files the build ships as real and its manifest are in
  B-frozen-story3 at origin/main, byte for byte as final/B. The play server on 4838 is the yard-trunk worktree's
  serve.ts (its play page still titled "Four Dollars: play"; not mine to restart); it reads --dir per request, so the
  swap's renames take at once. Same volume for scratch and review: each rename is atomic.
- 14:25 Client tests for the look's fixes written (her-mark, intro-version, telling); the ones that load frames wait for
  the re-record (the frames hold the old content's hash). content-noir, core, text game and wiki tests: 3133 pass.
  pnpm wiki:build: every check ok, 360 pages.
- 14:30 Swap check, phase before (scratch swapcheck, one headless Chromium, run logs held back by an aborted route): the
  play copy now is "Four Dollars · 1e20a942-dirty"; a new run's save: contentHash 6e7f6337d7459390, introSeen true,
  variant loose, screen encounter. Kept in the profile for the after phase.
- 14:35 The store's first-card timing tests follow the hold (firstCardHold); old-build-save's opening ends on the act card.
  Client unit tests otherwise fail only on the stale frames ("the save is from other content").
- 15:02 Trace, default: 101 items in 2435 s (1 slot of 2 most of the time). Every item keeps its play (result, act, day,
  actions); 100 move by the content hash alone; the bench item (fights only, no hash) is unchanged.
- 15:12 Frames (1 worker, in parallel with the trace chain): rounds 1 and 2 done, drunk:10 still wanted.
- 15:44 Trace, extra loose: 101 items in 3016 s; every item keeps its play, 100 move by the content hash, the bench item
  is unchanged. Text digest (--sample) re-recorded: its three lines are as recorded (the greedy runs it plays meet none
  of the changed words: none is won, Act 1's name is printed nowhere in them, the lettered trucks' lead is not offered),
  so only its header would move; the file is left as it was. The chain's own frames step was stopped as it began (the
  parallel one, already in round 3, writes the same cache).
- 15:58 pnpm game --workers 2: green, 258.5 s (fast tests 216.8 s on a loaded machine). Story checks T2 (verdicts in
  scratch, not yard/runs): the four advisory fails BUILD 7 lists, nothing new (cast-wants 1, optional-step-pays 4,
  refrains 3, seams 8).
- 16:02 Committed b6bfc5cc (the fixes and the trace), pushed.
- 16:09 Frames: 6547 s on 1 worker, 3 rounds, 314 frames: the integrator's 313 ids and the new prologue-act.
- 16:12 Client unit tests: 89 files, 601 pass. pnpm gfx started (port 4871, final/B).
- 16:18 pnpm gfx (port 4871, final/B): frames 352, 703 pictures, 7 failing, the same 7 the integrator found (base
  defects at the moved frame ids: the bouncer under a pour chip x4, two rows of chips touching, Augie over the trapped
  sandhog, the Landlord's arrival chip over a Guest from Below); facts 352 frames at 5 sizes, 0 mismatches, 6 of 6
  plants; drawn failed once (the ending spec counted three pictures), fixed (254cda28), then 20 of 20.
- 16:29 pnpm gfx:input --workers 1: the resize sweep stops on the scry screen's base jump (intent labels 58 to 82 px at
  1280x720 and 1367x818, the Dead Cart's frame), as the integrator found; the input project alone, one worker: 219 pass,
  1 fails, peek.spec.ts:543 (Study's scroll 10 px off, base). Every her-mark.spec and set-words.spec test passes.
- 16:40 Plants on the unit tests: the old hot box (hotRect returns the box) and the old hold (TITLE_MS): each caught.
- 16:50 The trunk moved (X5's shell, 36f8b6b8, 23 commits): merged again with no conflict (97151fc2); frames.ts and
  core/manifest.ts changed, so the frames' cache misses: pnpm game, then the frames re-recorded, on 2 workers.
- 16:51 pnpm game on the merged head (97151fc2), 2 workers: green, 246.7 s. Client unit tests: 89 files, 601 pass.
  Pushed 97151fc2. The trunk's merge changed no content and no engine rule (core/manifest.ts validates manifests), and
  the players' run has not landed, so the trace is not recorded again.
- 16:52 Built: pnpm wiki:build (every check ok, 360 pages); YARD_ART_OUT=<design>/final/B pnpm client:build (558 keys,
  498 real, 60 drawn; wiki-art 310 real; save schema 12, content b1f83bd6e14a9046; tab "Her Mark · 97151fc2"). No
  old-hook string in dist (four dollars, four bills, another dollar).
- 16:53 Copied dist to review/play-build-1208-her-mark with BUILT-FROM.txt, then two renames: play-build-1208 to
  scratch replaced/play-build-1208 (the motion build, 99032af4), the new folder to play-build-1208.
- 16:54 Over HTTP on 4838: index.html 200, <title>Her Mark</title>, assets/index-C0pwwKXe.js, BUILT-FROM names
  97151fc2, panel.end.court.webp 200. Swap check, phase after (same Chromium profile): the replaced build's save
  (contentHash 6e7f6337d7459390, introSeen true) loads; the title reads "This save is from another build.", no
  CONTINUE; NEW RUN shows the epigraph; the opening plays freeze, black "Start with what I signed.", the four panels,
  ACT ONE ON ACCOUNT, then the card with Act 1's call; introSeen becomes 2. One console line, the run log's POST my
  route aborted on purpose (nothing reached yard/playtests/runlogs). No browser or server of mine left (4871, 4872,
  4911, 4912 free).
- 18:09 Frames on the merged head (2 workers, 16:51 to 18:09, 3 rounds): byte for byte the pre-merge file (cmp), so the
  trunk's merge moved no state. The session's shared scratch folder had a log of mine overwritten by another agent;
  my files are under scratch hm1fix/ from here (the kept build: hm1fix/replaced-play-build-1208).
- 18:19 pnpm gfx on the merged head (X5's loops): the same 7 base pictures fail and nothing else; facts 352 frames at
  5 sizes, 0 mismatches, 6 of 6 plants; drawn 20 of 20.
- 18:35 pnpm gfx:input --workers 1 on the merged head: the resize sweep stops on the same scry jump (base); the input
  project alone, one worker: 219 pass, peek.spec.ts:543 fails (base, 10 px). No browser or server of mine is left.

## For the maintainer (STORY.md's terms)
- Night Court's freeze line, "June Lacey's on the bench. Ragman's lawyer's on his way." (STORY 6.5, the desk sergeant's row; 14, item 8; BUILD S1): in a
  night court frame with the judge's empty chair, "on the bench" reads for a beat as June being the judge (the look,
  finding 8). Proposed: "June Lacey's in the dock. Ragman's lawyer's on his way." (the same 10 words' count). Not
  changed in the build.
- "Marked Bill" (card) and "Marked Deck" (relic) use "mark" for a traced bill and a cheat's deck; STORY 2.6, choice 1
  keeps "mark" on screen to an X, a chalk sign and the Hill's choosing, and section 11 renames neither. Names wanted,
  or the exception written. The text game (protocol) also says "marked to miss"; no screen shows it.
- STORY 7 counts a cutscene's lines with its act card at 48 at most; the intro's 45 words with ACT ONE · ON ACCOUNT
  make 49. STORY 7.1 counts the panels alone (45).
- STORY 7 lists the act card in every run's thaw, 7.1's "Every run" omits it, and 15's Run B (a later run) shows
  none: built as Run A and Run B tell it, after the panels only.
- The court's "his books" follows the Ledger's built headline (MAYOR HALE DEAD AT 71) until C11 sets ASHWORTH TRUST
  CLOSES ITS DOORS and its line (stage 4); until then "his" can read as Hale's.

## Left
- 5 (Act 1's middle as built) and 6 (Act 2's tooltip before panel.a2.home): stage 4's plan (C1, R1, K1).
- The deploy: seed B-frozen-story3 on the host (`make seed-yard-art`), check its .env does not set
  HYPERDRAFT_YARD_ART_PATH to the old folder, recreate the container. The owner's stop.
- The play server on 4838 runs the yard-trunk worktree's serve.ts: its own play page still says "Four Dollars: play"
  until it restarts on code with S2's W25.
- Base, as the integrator found, on the states the moved frames reach: gfx's 7 pictures (gfx/known.ts holds the
  classes at the trunk's ids; guarded), gfx:input's scry resize jump and peek.spec.ts:543's 10 px.
