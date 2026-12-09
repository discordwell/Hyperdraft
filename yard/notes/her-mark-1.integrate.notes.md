# Her Mark, stage 1: the integration

Run: 2026-12-08. Worktree `yard-story` (branch `yard-story`). The integrator of BUILD.md stage 1: join S1 and K11 (words)
with S2, K9, K10 (client), bring A8's art rows across, re-record, make the loops green, plant, commit by unit, push.

## Plan
1. Read the builders' notes and reports, BUILD 0 and 3, art top-up 6's notes. [done]
2. Sort every changed path to its unit; join the seams.
3. A8: port top-up 6's rows (design branch 80fd9d9e, yard/tools/art) into yard/games/four-dollars/art; regenerate
   catalog.gen.ts with YARD_ART_OUT at big-fluffy final/B; drop the stand-ins the paintings replace; art check.
4. Re-record: trace (both variants), frames (both), text digest, wiki baseline if words changed.
5. Loops: pnpm game, gfx, gfx:input (port outside 4832-4850), story checks, ledger check.
6. Plants: content, client, wiki string; set word overflow at 1024x768; trunk-head save with the old relic id.
7. yard/notes/her-mark-1.md; commit per unit; push.

## Log
- 09:05 Read both builders' notes. words.ts (client/src/shared/hooks) is on harness/check-files.txt: the client builder's
  `picture` word kind reverted (patch kept in scratch hm1/../words-picture-kind.patch); SetWords tags its words
  `data-words="rules"`, counted apart as a card's rules text, until a harness stage adds the kind. Open item.
- 09:08 loops/frames.ts: the opening's frames add panel1 (K9: panels 2 and 4); README's tag line follows.
- 09:10 A8 port: top-up 6's hub.ts, hubspots.ts, hub.design.json, scenes.ts, subjects/relics.json applied to
  games/four-dollars/art (same base, clean); tables.ts doorstep subject; tools/art/scenes.ts castReference (one
  reference); rows.ts RETIRED (four keys, each by the key that took its place), tables.ts names each among the skipped
  with why; no EXTRA_RELICS (content already has `float`). art.test.ts: 73 pass (3 new); tools/art 46 pass; tsc ok.
- 09:12 catalog.gen.ts regenerated (YARD_ART_OUT big-fluffy final/B): 4 rows, relic/float, office/prop/blotter,
  panel/intro/desk, panel/intro/stove for the old four. 557 keys, 497 real, 60 drawn.
- 09:13 art check (YARD_ART_RUNS big-fluffy art-runs/yard-noir, cache in scratch): PASS, coverage 342 keys, 0 without a
  picture; the design worktree's status unchanged.
- 09:14 pnpm game (4 workers, lock full): 1 of 35 steps failed, sim's text digest (waits for its record); 90.8 s.
- 09:15 Story checks: T2 13 checks, 4 advisory fail as BUILD 7 lists them (cast-wants: the bible's Joe; optional-step-pays
  4; refrains 3; seams 8); story.no-text-says-no-effect (band.ts) and story.one-face-one-person (7) fail as BUILD 7 lists
  them. Each `yard check` writes runs/four-dollars/verdicts/ (untracked): copied to scratch hm1/verdicts, then removed.
- 09:17 Background: trace --write (default, then extra-loose), then text digest --sample --out; frames --force (default),
  then extra-loose. Each on --workers 2; the lock gave each 1 slot (8 of 8 held by other sessions).
- 09:19 Regression test for a save from the trunk's head (client test/run/old-build-save.test.ts, the fixture is the
  S1 builder's save of 99032af4): refused as another build's, profile kept, introSeen 1, the four new panels once,
  Where It Says Witness next. Passes.
- 09:24 Head's client built in scratch (head/yard, YARD_ART_OUT top-up 6's final/B) for the picture comparison.
- 09:29 wiki:build: every check ok, 360 pages, no old-hook string in any page.
- 09:30 Plants: client (Over.tsx button) and wiki (pages.ts glossary lede) each fail the ban test (vocab-text.test.ts,
  "is in none of the client's words" / "the wiki's words"), each reverted. The content plant waits for the records.
- 09:33 Client unit tests (vitest project client, no soak, 2 workers): 83 files, 585 tests pass.
- 09:34 Commit plan: S1, S2, K9, K10, K11, A8, then the notes. Over.tsx (S2 and K10's SetWords) and Prologue.tsx (K9's
  comment and K10's SetWords) are staged as per-unit blobs (scratch hm1/stage), never by editing the working files.
- 09:38 The trunk head's build photographed the current frames (the client builder's of 08:45, this content), mapped
  to the head's content (relic id back, its hash): 350 frames, 701 pictures, 7 failing, all fight frames of runs whose
  frame ids are new (faces under chips, rows touching, Augie over the trapped sandhog). So the same states fail on the
  trunk's build: base defects, not this change's.
- 09:40 Why the frames moved: 96 of 312 frame ids differ from the trunk's last frames (yard-anim's frames-bd066bf3, the
  trunk head's content), as the relic's new id moves the bots' relic tie-break (S1 builder's measure). The known list
  (gfx/known.ts, guarded) holds these classes at the trunk's ids: four known findings are "not seen in any frame".
  Plan: pnpm gfx on the re-recorded frames as the bar asks, and the picture comparison on the trunk's own frames
  (bd066bf3) mapped to this content, drawn by both builds, so each changed picture is this change's alone.
- 09:42 Trace re-recorded, default tuning (1498 s on 2 workers): 101 items, 96 keep their play and move only by the
  content hash, 5 change play, the same five the S1 builder measured with the relic's id alone changed: run expert
  regular 1063003 (won act 3 day 12, 856 actions, to lost act 2 day 11, 278), run expert regular 1063010 (lost act 3
  day 12, 630, to won act 3 day 12, 827), run newcomer regular 1063003 (lost act 2 day 12, 388, to lost act 3 day 1,
  398), run greedy regular 1063010 (lost act 3 day 8, 418, to lost act 3 day 12, 650), bench expert-build 1063003
  (fights 10 lost 32, to lost 106).
- 09:47 The trunk head's build photographed the trunk's own frames (bd066bf3): 701 pictures, no frame failing (the
  contact sheets then timed out on a loaded machine, after every picture was taken). Kept in scratch shots-head-trunk.
- 10:13 This build photographed the trunk's own states (bd066bf3 mapped to this content: the relic id, the hash; and
  this build's 38 client frames), one browser, port 4871: 350 frames, 701 pictures, 0 failing.
- 10:17 The pictures, trunk head's build against this build, same states (scratch tools/diff_shots.py, a pixel differs
  when a channel moves more than 8): 449 the same, 89 differ by under 0.01% (a few pixels, the loop's own drawing),
  163 changed, each by a cause this change owns (tools/bands.py labels each changed band; I looked at each kind):
  100 the run bar's emblem of The Float (its new painting); 25 the office, rest and case file: the blotter prop (Act 1
  repainted, Act 2 newly shown; the office window's pixels shift up to 28 of 255 in Act 1, nothing visible); 14 the
  hand: Size Him Up's name; 10 the cold open: the freeze line (Night Court's desk sergeant), the black line, panel 4
  (the stairs to the stove), Act 1's call on the card; 6 the lost Over screen (the emblem, AGAIN, FROM THE TOP); 4 the
  won Over screen's deck (Size Him Up+); 1 the boss relic offer (The Float's picture and name); 1 the Fence (Size Him
  Up for sale); 1 Night Court's turn 1 (the freeze line in its bubble); 1 a fight (run/expert/regular/1056031/493)
  where the in-play rail names one Habit fewer, "+1 MORE": railShown holds the fight screen to 30 words at rest, and
  Size Him Up is three words where Mark was one (steady: two takes on each build agree).
- 10:28 Trace re-recorded, extra loose (2733 s on 2 workers): 101 items, 91 move only by the content hash, 10 change
  play, all regular runs on seeds 1063003 and 1063010 and the bench of the first: expert 1063003 (won act 3 day 12,
  819, to lost act 3 day 1, 299), expert 1063010 (lost act 3 day 12, 507, to won act 3 day 12, 647), mid 1063003 (won
  act 3 day 12, 878, to lost act 3 day 1, 328), mid 1063010 (lost act 3 day 10, 489, to won act 3 day 12, 731),
  newcomer 1063003 (lost act 2 day 10, 385, to lost act 2 day 12, 429), newcomer 1063010 (lost act 3 day 12, 672, to
  776), careless 1063003 (lost act 3 day 6, 515, to 545), greedy 1063003 (lost act 3 day 12, 641, to lost act 3 day 1,
  238), greedy 1063010 (lost act 3 day 12, 415, to 540), bench expert-build 1063003 (fights 10 lost 59, to 73).
- 10:28 Text digest recorded (--sample): greedy regular 1063010 changes play (lost act 3 day 8, 418, to day 12, 650) and
  text; greedy hard 1063052 changes text only (513885 to 513891 chars); encounter greedy 7300005 unchanged. As the S1
  builder measured.
- 10:31 Frames re-recorded, default (4402 s on 2 workers): 312 frames with the opening's panel1; extra loose started.
- 10:32 Head copy with only the relic's id changed (name, lines, card kept): the ten moved extra-loose items playing
  there (scratch packages/sim/bin/trace-some.ts), to measure that the id alone moves them. pnpm gfx started on the
  re-recorded frames (port 4871, top-up 6's final/B).
- 10:37 Measured: in the head copy with only the relic's id changed, the ten moved extra-loose items play exactly as the
  new record (result, act, day, actions; the bench's losses). Head copy restored.
- 10:39 pnpm gfx (re-recorded frames, port 4871, top-up 6's final/B): typecheck, unit tests, build, facts (351 frames at
  5 sizes, 1755 pages, 0 mismatches, 6 of 6 plants) and drawn (20) green; frames: 351 frames, 702 pictures, 7 failing,
  the same 7 the trunk head's build fails on the same states: the bouncer's face under a pour chip (1056003/268, four
  pictures), two fighters' chips touching (greedy hard 1056836/274), Augie over the trapped sandhog (1056003/164), the
  Landlord's arrival chip over a Guest from Below (1056003/485). Each is a class gfx/known.ts holds, keyed to the
  trunk's frame ids (lines 87, 131 and 295, 243, 344); the relic's id moved the frames (96 of 312 ids new), and four
  known findings are "not seen in any frame". known.ts is guarded: its ids wait for a harness stage. On the trunk's own
  states (bd066bf3, mapped) this build's frames pass has 0 failing.
- 10:55 pnpm gfx:input (port 4871, one worker): the client build and its frames ok; the resize sweep fails one screen,
  scry (an intent label jumps 58 to 82 px at 1280x720 and 1367x818, fight frame run/expert/regular/1056087/549, the
  Dead Cart), which stops the loop; so the input project ran alone (playwright --project=input --workers 1): 219
  passed, 1 failed, peek.spec.ts:543 (Study's scroll after the first upgrade off by 10 px, as the client builder saw).
- 10:59 Both are the trunk's, on states the moved frames reach: the trunk head's build on the re-recorded states fails the
  same scry jumps, px for px, and the same Study scroll (10 px); this build on the trunk's own states (bd066bf3, mapped)
  passes the resize sweep (14 screens, 3 plants caught) and the Study spec. The scry screen opens the first frame with
  choice:scryPlace: the trunk's is the Deacon's Furnace (expert hard 1056192/405), the re-recorded the Dead Cart. The
  head copy needed the trunk's yard/harness (git archive 99032af4) for its resize sweep.
- 11:01 Plant: the carbon hand at 200 px for a window up to 1100 px wide (hand.css media rule): set-words.spec fails at
  1024 ("panel/intro/desk at 1024: "IDA PRUITT," ... inside its blank"), after 1440 and 1280 pass. Removed, rebuilt;
  set-words.spec and her-mark.spec pass.
- 11:02 The ban test on the trunk head's copy (this file copied in, then put back): 4 of its cases fail, naming 21
  strings: 10 content, 9 client, the play page, index.html. The wiki package's own sources had none.
- 11:03 Commits, one a unit: S1 f283a2ff, S2 e29e2dc1, K9 8aded674, K10 170ed106, K11 c84d77b6, A8 de65ce58 (Over.tsx and
  Prologue.tsx staged by unit as blobs). pnpm yard ledger check: exit 0.
- 11:04 Plant: a stored `true` read as intro 2 (profile.ts): old-build-save.test.ts fails 2 of 3 (the profile; the
  opening plays black alone). Removed.
- 12:04 Plant: "Four dollars on the blotter." in Act 3's caption (story/act3.ts): the ban test fails, "is in no string
  of the content", naming noirStory.acts[2].caption. Run in a copy of this tree at de65ce58 (scratch plant/yard, rsync,
  node_modules linked; the ban test passes there unplanted), because the extra-loose frames were still recording
  here and a content edit would have changed their content hash. Removed; passes again.
- 12:05 pnpm game (4 workers, load 16, the lock full): green, 35 steps, 208.2 s; the fast tests waited for slots (78 s
  of their own). Over the 90 s budget on this load; the first run at load 10 took 90.8 s.
- 12:28 Pushed the six unit commits (git push -u origin yard-story).
- 12:52 Frames re-recorded, extra loose: 8512 s, 5 rounds (Drunk 10 first in round 5), 306 frames, 516 of 524 items,
  0 needed missing. pnpm game again at load 21: running.
- 13:04 pnpm game again (4 workers, load 13 to 21): green, 662 s wall, the fast tests 73.9 s of their own; the rest
  was waiting for slots held by other sessions' labs. No browser or server of this run is left (port 4871, 4872 free).
