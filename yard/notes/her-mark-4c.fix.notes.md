# Her Mark 4c: fixing what the look found (notes)

Run: 2026-12-11, worktree `yard-her-acts` from 02744c4ea (the look). Scratch: `yard-hm-scratch/acts-c/fix/`.
Task: fix the look's findings at their causes with regression tests, merge origin/yard-trunk, rerun the loops,
commit and push, then the build into `art-runs/yard-noir/review/play-build-her-mark-acts`.

## Log
- started: read worker.md, the look and its notes, the integrator's report.
- merged origin/yard-trunk c27cf1f2b first (c8d845e55): two conflicts joined by hand (encounter.ts imports,
  observe.ts fight view: the trunk's caged beside this branch's sceneMark). Typecheck: only games/delve/client (base).
  Core + content-noir tests 3,019 pass. The trunk changed sim policy/bot/turn-search and core clone (b5dfd577c) but
  did not re-record yard/packages/sim/test/trace/digest.txt.

## Plan (each finding at its cause)
1. House line: the table, "Come in, Mr. Sloane. One of those windows is yours." on all ten forms.
2. Every Death: the Recorder's line moves to the case's opening (he stands from turn 1); a content lint: no later
   beat's line by an enemy who stands in the room from turn 1 (rule 175 drops it when he is put down first).
3. Street repeats: core CaseDef `once` (a street case that tells one event): not drawn again (rule 149) nor walked
   (rule 111) while another street case of its act is left; Act 3's eight marked; rule 122's text amended; core tests.
4. Page one: the receipt shows the book's picture at reading size as it goes in.
5. The house's length and its won-by-beating-everyone: listed for the tuning wave.
6. Way-on day: the case file carries the day's way on (the case's name, lit) at its foot, and the office's door drops
   its key while the file is open (one control per key); the office's map note waits on a way-on day.
7. Smaller: Tuesday's lead (no "won't say his name"), the Paddy Wagon card (no rail yards), the Ball's footman off
   Ashworth, the Rewrite tip, the wiki's condition on a noun-phrase meaning, a one-of-a-kind summon's cap.
- Commits: 73ba08d4c (core: rule 122 once, the one-of-a-kind summon text, rule 122's text), 10a26a30a (content: Every
  Death's opening, lint 26, Act 3's street once, the lectern at 0.9), fa69a7973 (client: the file's way on, page one,
  notes off IN PLAY), 40addd5e1 (words: the three lines, the trunk's two log lines settled by answer
  `fix/rekey-answers-1.json`, the moved client keys). Words checks all pass, rekey plans nothing.
- Each regression test planted: street-once (freshStreet always true: 2 fail), act3 street (1 fails), forced-day (the
  file's way on taken out: 6 fail), lint 26 (the case as it stood), kit receipt, render (summon).
- Not fixed, listed: the Rewrite tip ("Rewrite step 2 to 4 of book": the mechanics' shared text, pinned by the anchor's
  worked examples; the capital is the keywords' convention); the wiki's flag conditions on a noun-phrase meaning (the
  exhibits' meanings are names; the fix is a `name` on each exhibit flag with a sentence meaning, a words change in
  Acts 1 and 2); the house's length and its win by beating everyone (tuning).
- Records started (load 16): `pnpm game:frames --workers 2` (fix/frames-1.log) and `trace.ts --write --workers 2`
  (fix/trace-1.log, the old record copied to fix/trace-before.txt).
- Text digest sample re-recorded (3.8 s): greedy regular 1063010 unchanged; greedy hard 1063052 the same 829 actions,
  won act 3 day 12, its text 4,662,057 to 4,662,073 chars (the house's line), the digest with the content hash.
- Story checks (T2 and the two gates, --runs fix/checks/runs; fix/cmp-checks.py against the integrator's head):
  every finding stands as at the head; one new one cleared here: story.cast-wants read the bible's cast line
  "That one is yours." (games/four-dollars/bible/story.ts) as playing on no screen; the cast line follows the table.
  Hints 10/10/11 (none added). optional-step-pays passes: content 14 steps, card 2, gold 5, heal 5, tip 2. Seams: the
  same 6 stand. The guarded story test: the same 3 of 51 fail (:166, :207, :232-233), nothing new.
- c9ad3a908: the file's way on at bottom 84 (Act 3's four scene thumbnails reach x 644 at the foot); bible cast line.
- Trace recorded (1,869.7 s, 2 workers): 94 keep their play, 7 move (6 Act 3 runs, all still won day 12, rule 122's
  once; the bench follows expert 1063003's build, 33 to 23 HP lost); no Act 1/2 run and no encounter moved, so the
  trunk's merged sim/core changes move no play here. Committed af1bb600c with the text digest.
- wiki:check: all ok; 375 pages; the manual 11,992 words (rule 122's added sentence; cap 12,000).
- Frames: rounds 1 and 2 done (2 needed items found in round 2), the take waits on the shared worker lock (8 of 8 held
  by other sessions). `pnpm game --workers 2` started (fix/game-1.log).
- Frames recorded: ok in 2,087.1 s (the take waited on the shared worker lock).
- `pnpm game --workers 2`: 37 of 38 steps in 332.4 s; the red step is the guarded story check tests, the same 3
  readings (:166, :207, :232-233). Fast tests 4,810 passed, 2 expected fail, 23 skipped.
- `pnpm gfx --workers 2` started (YARD_GFX_PORT=4871, YARD_ART_OUT=yard-wb final/B-frozen-words3; fix/gfx-1.log).
- `pnpm gfx --workers 2` (908.7 s): typecheck, unit tests (27.8 s, all pass on the new frames), build, facts (2,015
  pages, 0 mismatches, 22 of 22 plants), drawn pass; frames 403, 832 pictures, 18 failing: the integrator's 16 classes
  (one moved id: skin A's "0" at the house's glass, 770-A now 902-A) and 2 new, mine: run/expert/regular/1056003/310
  (and #card), Ashworth's line box crossing the footman's chips and the mirror's arrivals with Serve the papers staged
  full, at the lectern's 0.9. Trials of the Ball's 13 frames alone (fix/trial.sh: the record pointed at each trial's
  content hash, then restored, cmp identical): 0.84, 0.88, 0.92 pass; 0.88 stands him whole before the mirror. f93789ac1.
- Frames and trace recording again (content hash moved): fix/frames-2.log, fix/trace-2.log. Text digest re-recorded.
- Frames recorded again (1,845.5 s), trace again (1,878.4 s: every play as af1bb600c; 100 digests with the hash);
  committed 34fc09d2e. `pnpm gfx --workers 2` (914.8 s): 16 failing, the integrator's 16 (770-A now 902-A, the same
  class), unit tests, build, facts (0 mismatches, 22 of 22 plants), drawn pass.
- `pnpm gfx:input`: the resize sweep fails on the map's pin jump, as at the head (base). Input specs alone: 247
  passed, 3 failed: notes.spec at 1024/1440/1920, which read the record's forced-day office, where the office note now
  waits by design. The spec now reads an office whose map goes out (as hub.spec) and a new test holds the latent finding
  (planted in a rebuilt client: fails; restored: passes). 5d9734ef2. Rerunning gfx:input and the specs (fix/*-2.log).
- Final head loops: `pnpm gfx:input` red only on the resize sweep's map pin jump (base class, the record's forced-day
  office); the input specs alone 251 passed, 2 skipped (the base's), 0 failed. `pnpm game --workers 2`: 37 of 38 in
  269.4 s, the guarded story readings the one red. Words: the five checks pass, rekey plans nothing, the tools' 78 tests
  pass.

## For the maintainer
- Lines changed in the table (sections/act3.words.json, each reason in its why):
  - the house's beat 2, ten forms: "Come in, Mr. Sloane. That one is yours." -> "Come in, Mr. Sloane. One of those
    windows is yours."
  - leadHooks[a3_1b_tuesdays_tally]: "There's a fellow standing under the Viaduct who won't sit and won't say his name.
    I ain't sleeping there till he's gone." -> "There's a fellow standing under the Viaduct who won't come to the fire.
    I ain't sleeping there till he's gone."
  - leadHooks[street_paddy_wagon_act3]: "There's a fellow at the rail yards with chalk on his hand and a black wagon
    backing up to him. He's yelling for you." -> "There's a fellow with chalk on his hand, and a black wagon's backing up
    to him. He's yelling for you."
  - moved, words kept: Every Death's "Mr. Ashworth has signed the October pages himself for eighty-two years." from
    beats[1].line to opening (the old cut opening at that key retired).
  - settled by answer: the trunk's narrate.ts log lines at :45 and :49.
- Not built, listed: the Rewrite tip's wording (mechanics' shared text, the anchor's examples pin it); the wiki's
  condition on a noun-phrase flag meaning (exhibit flags want a `name` and a sentence meaning: Acts 1-2 words); the lines
  said by an enemy who comes in a wave (the Ragman's, Big Sal's "Boys.", the Professor's, Benny Lusk's) can still be lost
  when he is put down before his beat (rule 175; lint 26 reads only the first wave); Acts 1 and 2's street cases that
  tell one event (Act 1's drifter, the Ragman's cart's widow; Act 2's bakery truck, the wake, the bag man) are not
  `once`; Act 1's Paddy Wagon card says "at the yards" over the same row-house plate, and both Paddy Wagon pins circle the
  rail yards; the house's length and its close by beating everyone (tuning).
- The build: `pnpm wiki:build` (375 pages), `YARD_ART_OUT=<yard-wb>/.../B-frozen-words3 pnpm client:build` (774 keys:
  679 real, 95 drawn; content 76128daaa41255fa, schema 13) at 99021e49a; dist copied beside the review folder with its
  BUILT-FROM.txt and swapped into art-runs/yard-noir/review/play-build-her-mark-acts by two renames; the wave b build it
  replaced is kept at yard-hm-scratch/acts-c/fix/replaced-build/play-build-her-mark-acts-4b. No server started.
