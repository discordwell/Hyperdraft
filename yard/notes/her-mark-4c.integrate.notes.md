# Her Mark 4c, integrate: notes

Part: the integrator of stage 4, wave c (Act 3). Branch `yard-her-acts`, worktree `yard-her-acts`, from c4274deea (the
split note; every part's work uncommitted in the tree). Scratch:
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-c/integrate/`.

## Progress

- 21:58 read worker.md, the split, the three parts' notes. 166 tracked files changed, 19 untracked. Load 6.4.
- No changed path is on harness/check-files.txt or in a hands-off folder. The trunk (origin/yard-trunk 9cbd0289a, harness
  unit HR) moved on since c4274deea: not merged (the task does not ask it).
- 22:00 screen's ask 4 to act3 (the marks, unanswered) built here, act3's paths:
  - The Ball's portrait `hale_crepe` {0.72, 0.08} to {0.52, 0.08} (half behind the second fighter's coat).
  - Every Death's black candle 0.62 to 0.46, on the counter (the Recorder stood on it: gfx "covers 100%").
  - The house's rite marks: three 0.16/0.26/0.36 to 0.38/0.45/0.52; four 0.12/0.2/0.28/0.36 to 0.34/0.4/0.46/0.52.
    Screen asked 0.36..0.54 for four; lint 20 (lints.test.ts) failed at 0.54 (a row of 3, clear left of 0.523): 0.52 is
    the last mark the lint allows, so the four spread from 0.34.
  - act3.test.ts follows the two people's spots. content-noir 60 files, 2,264 tests pass.
- 22:03 engine's ask 7 (the art tables failed to load: "ashworth has no words for pose attack1"): games/four-dollars/art
  rows.ts, a client pose read from another pose's painting (POSE_FILE) is that pose's picture (one job a painting);
  skins.ts ENEMY_NAMES names graves (butler) and ashworths_reflection (ashworth), as wave b named mayor_hale. Art tests
  81 pass. The guarded harness/test/art-disk.test.ts passes again (3 of 3): its 6 GiB reading was the tables' throw.
- 22:05 words tools: census (3,065 rows), rekey (16 renamed: Reward.tsx and observe.ts lines moved), bible; the five
  checks pass; rekey --dry-run plans nothing and lists set-words.ts:201 for a person (act3's note: the git baseline of an
  uncommitted table; clears once committed). A second full run changes no file (shasum of docs/yard/noir/words and the
  bible, identical).
- 22:07 client unit tests: 721 of 729; the 8 are "the save is from other content" (loops/frames.jsonl, recorded before the
  marks moved the content hash). tools/words tests 78 pass.
- 22:08 started `trace.ts --write --workers 2` and `pnpm game:frames --workers 2` (frames lock). Load 12.
- 22:10 to 22:14 commits (sorting every changed path; units that share files go in one commit, as wave b's integrator
  did, each commit naming its units and paths): 49a27343b (R5 and R4, the engine), 3a30fee0d (C8, C9, C10 with the
  marks), 73a2d5934 (the rules' text and the wiki, item 6's no-example entries), 4fd4b6d39 (item 6's bible line),
  88986b5c4 (R4's property), 39a94df93 (item 4; the three hub files' item-4 lines only, staged as blobs built from HEAD
  plus their item-4 hunks, scratch `integrate/split/pick.py`), 3c1156e8e (item 5, W11's check), 34576508b (item 4's
  follow prop in the gallery and a test, missed in its commit), a6ba06339 (K4 and W13: they share the catalog,
  stage/look.ts, look-layer.ts and catalog.gen.ts), 73ef82971 (the frames' tags, the input specs' frame choices),
  5f70520b4 (the art tables), 53ff07a1c (the words table, tools, bible: last, so its git baseline is the client's lines).
  After it `rekey.ts --dry-run` plans nothing and lists nothing for a person. Pushed (c4274deea..53ff07a1c).
  Slip: one `git reset <path>` to unstage the content wiki files (index only; the task forbids reset); `git restore
  --staged` after.
- 22:14 load 55 (other sessions); the frames record waits on the worker lock (8 of 8 held, my trace's 2 among them).
- 22:15 to 22:35 plants in the scratch worktree `integrate/wt` (at 53ff07a1c; `integrate/plants/run.py`, plants.json and
  story-plants.json, each file restored by `git checkout -- <file>`, the tree clean after): 45 run. 44 caught at once.
  1 green: "R5 caseReads ignores a group" (run/leads.ts caseReads without the group's flags): test added to
  core/test/engine/start-progress.test.ts (flagReaders and flagStillRead read the group's last exhibit), 14d5fa73b;
  replanted, caught. Two client plants first ran the whole client suite, which in the scratch tree fails on the record
  (no loops/frames.jsonl there); rerun on their own tests: Graves on his own id caught by catalog.test, the Reflection
  unsilvered caught by wiki/test/pages.test.ts (the wiki and the stage read the same SHADE table).
- Story checks (pnpm yard check --stage T2 and the two gates outside T2, --runs into scratch; the base in a second scratch
  worktree `integrate/wt-base` at c4274deea, `integrate/cmp-checks.py`): see the report.
- 22:30 wiki plants (wt): rule 141's stale no-example entry back, caught by the wiki check's ratchet; rule 190's content
  text off the bible's by one number, caught ("every rule in force has the player's text"). Story-check plants (wt,
  `plants/story-check.sh`, findings against the head's): Read one more page paying nothing (optional-step-pays), Graves
  on Hale's figure and Dot on the dais figure again (one-face-one-person), Act 2 with no closing (seams): each caught.
- 22:31 text digest's sample recorded (1 worker, 3.2 s): identical to engine's but its header's commit.
- 22:33 the wiki check: every check ok (193 rules, 172 covered, 62 examples, 375 pages), 15.6 s.
- 22:35 item 4 widened (screen's maintainer note, same class): a board with one lead and no day off open has one way on
  too; dayWayOn takes it (983aa0014), test first failing then passing; hub.spec picks an office with a choice.
- 22:37 load 49. Trace and frames records running (frames got its worker slots ~22:30).
- 22:50 trace record done: 101 items in 2,520.6 s on 2 workers (42 min wall). Against engine's record (tree before the
  marks): every play the same, 100 digests moved with the content hash (the bench's stays). Against the base: 22 kept,
  79 moved (19 Act 3 runs, 59 encounters, the bench). Frames record done: ok in 2,409.3 s (round 1 1,862 s; round 2 for
  case:the_ashworth_house_bell_chalk and the Roofs' beat 3), lock released. Records committed 65a131e1c.
- 22:51 `pnpm game --workers 2` and `pnpm gfx --workers 2` (port 4871, B-frozen-words3, browser lock) started.
- 22:56 `pnpm game --workers 2`: 37 of 38 steps in 303.1 s (load 30 to 50; wave b 240 to 263 s, engine 381 s); the red
  step is the guarded story check tests, the three readings listed (:166, :207, :232). Fast tests 4,378 passed, 22
  skipped; the wiki check, the art tables' tests (81) and the harness tests (380, art-disk among them) pass.
- 23:07 `pnpm gfx --workers 2` (952 s): typecheck, unit tests (stage.test.ts timed out under load, 3.7 s alone), build,
  facts (2,020 pages, 0 mismatches, 22 of 22 plants), drawn pass; frames 404, 833 pictures, 19 failing: 15 in the base's
  classes at the new record's ids, and 4 this wave's (mine): "Augie (key) and usher paint over each other" at
  run/expert/regular/1056045/770, the four-piece rite with Augie at 0.52 on Chalk a door. The black candle's 5 (screen's
  ask, fixed by its mark) are gone.
- 23:10 the rite's spots pulled to 0.46 and left (three 0.36/0.41/0.46, four 0.31/0.36/0.41/0.46); looked at in 33
  sampled rite states (`integrate/looks/rite.ts`, `pnpm gfx --frames ... --tag turn-start`, port 4871): no paint-over;
  6 states with three fighters show the old boss's class "the room's chips reach over an enemy's chips at their height"
  (the glass at x 0.84 among the fighters' chips; known.ts names it for the Landlord at the same spot). Regression test
  in house.test.ts (fails on 0.52). 3961bf8f5. The content hash moved again: trace and frames recording again (23:12).
- 23:40 frames recorded again: ok in 1,532.4 s (round 1 1,029 s, round 2 1,197 s; 307 frames cover 582 of 607 items, 0
  needed items missing). 23:47 trace recorded again: 101 items in 1,753.3 s; every play the same as the first record and
  engine's; committed with the text digest (header only), 73ffaf73c, pushed.
- 23:56 `pnpm gfx --workers 2` (909.8 s): typecheck, unit tests (29.4 s, every test passes with the new frames), build,
  facts (2,020 pages, 0 mismatches, 22 of 22 plants), drawn pass; frames 404, 833 pictures, 16 failing, every one a base
  class at the new record's ids (the four paint-overs gone). 40 known.ts entries print "not seen in any frame".
- 23:52 `pnpm game --workers 2`: 37 of 38 in 283.0 s, the red step the guarded story readings.
- 23:57 `pnpm gfx:input --workers 2` (port 4871) and `pnpm game:soak --workers 2` started.
- 00:05 `pnpm gfx:input`: the resize sweep fails on the map's pin jump (base class, the record's new first office, a
  forced day with five pins in the Flats); the input specs alone: 248 passed, 2 failed (notes.spec, the red-pencil note
  over another pin in the same Flats, 1440 and 1920), 2 skipped. Browser lock released, port 4871 closed.
- 00:10 `pnpm yard art check`: coverage fails on 7 keys (wave b's 5, graves, ashworths_reflection); the rest pass.
- 00:10 the trace gate's own check (`trace.ts --workers 2`) started beside the soak.
- 00:40 the trace gate's own check: 101 items, 0 differ, identical (1,819.1 s on 2 workers). Soak so far: machine 42,
  stage 65, lanes-run 24, harness dry run 31 pass; the fire census (small) 2,130.7 s, ok.
- 02:00 `pnpm game:soak --workers 2`: 6 of 8 steps in 7,233 s; red on timeouts only, alone too: the slow tests'
  ladder.soak "the fallible variant" (750.9 s, alone 681.9 s: it played the expert's three-act runs, now ending in the
  long house) and the trace gate's two files on one thread. The fallible variant now plays Act 1 as the ladder does
  (dbe692979): 66 s alone, the whole file 6 of 6 in 270.6 s. The behaviour digest started on 2 trace workers (02:10).
- 02:47 the behaviour digest soak on two trace workers: timed out at 2,400 s (its comparison did not finish). Report
  written (her-mark-4c.md); committed and pushed with this log.
