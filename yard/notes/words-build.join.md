# Words build: the join (working notes)

Branch `yard-words-build`, worktree `yard-wb`, at 4dace6558 when this began (2026-12-09). The three screen builders'
branches (`yard-wb-1` W3/W4, `yard-wb-2` W5/W6, `yard-wb-3` W7 to W10) each branch from 4dace6558. Report:
`words-build.md`.

## Log

- Start: the three branches are 18, 10 and 14 commits ahead of 4dace6558 and share many files: the table's generated
  files (census, keys, words.json, sections README), the section files, catalog.ts/.gen.ts, store.ts, style.ts,
  story/*.ts, the words tools content.ts and route.ts. Plan: merge wb-1 (no-ff), then wb-2 and wb-3 by hand; generated
  files are regenerated after, not merged by text.
- Merged wb-1 (50df13f92, no conflict), wb-2 (c68b58feb) and wb-3 (3b2b13139). By hand: story types/tell/channels
  (W4's arrivals and days + W6's HandOn/picture/answer + W5's bringer), the act story files by a line 3-way resolver
  (scratch merge3.py: a hunk resolves when the two sides touch different base lines; imports by intersection), Close.tsx
  (a day off's picture whole, W4; a case's found thing and speeches, W6; no sceneSaid), the text game's storyText,
  RunBar's tooltips (W10's cuts + W5's Casebook line), route.ts (no act and no HARD on any bar), the carbon WAITING
  list (empty), Demo waits on `caseName` (W3 removed `intro`). The section files merged by entry; a client key both
  sides moved is set to its 4dace6558 key so rekey.ts --since 4dace6558 follows git's diff. Generated files (census,
  keys, words.json, WORDS.md, first-run.md, digests, catalog.gen) taken from one side, to be made again.
- W9 into W5: the lead card's corner is wrapped in `.lead-corner-at`, the bringer's name (people, else enemy of the
  same id, else CAST's name) under it once a profile, at 14 px.
- Art: `git lfs checkout art-runs/yard-noir/final/B` from the shared LFS cache (712 objects, 81 MB, no network).
- The table equal at the merged head (96d22ecff): census; rekey --since 4dace6558 (55 followed from the merge's base),
  then once more (1); join, census, sections, apply checks pass. The twelve "a person" waits applied by hand (Fence,
  Rest, Study, deck strip, keyword tip's RULE n, uncommon line, Credits' music heading).
- Act names (W3's 3 waits): shown now only by the log's act line (protocol narrate.ts, shared by every game; core's
  ActDef.name is required, rule 186 says number and name). Left waiting; reported.
- W11 (85aab864e): set-words.ts quadBox + laid; every blank in words-art-check-2.md that a built screen shows, Sal's
  card, the handbill, the stove's foot measured again at 4x. The desk sets none. SetWords on the close's found box and a
  lead card's corner thing. Census STORY_IN_CLIENT places each set string in its act; rekey placed every new: but
  two (answers in notes/words-build-answers-w11.json); the panel 2 band's five cuts retired from seams.words.json.
  Spec: `__yard.picture` hook draws each set picture at its play width; at 1024 every set word >= 13.5 px (passed).
- Intro: panels 2-4 Ida's face beside her line; panel 4 adds Augie's line by bust/augie_paper; INTRO_VERSION 5
  (hash 3d6f81e4edb68357; the hash now covers a second line); the panel 90% of the frame with room for two lines.
- W13: catalog has every key the story names (710 keys, 650 real). Painted but not staged (need a measured place on
  their plates): person/daly, bridget_door, doc_back, vendor_count, dot_cage/vault/loft and Acts 2-3's. Staged on the
  client with no content change: Dot's room's landlady mid-word (scene.ts CASE_FIGURES). Masthead on the cobbler's
  glass: not set (a blurred figure, no paper).
- Frames recording (pnpm game:frames --workers 2) started 20:09.
- Frames recorded (1,800 s on 2 workers; 46 places). Trace gate re-recording (trace.ts --write --workers 2) from 20:41.
- The built first run: a scratch walker (scratchpad walk/walk.ts) takes route.ts's route (r-a7cea61f's seed on Hard,
  his choices to day 4, the route's to day 11, each case closed by its steps), opens each screen in the built client
  (loadSave + place; each day's end played by the client's own act, so the close, the walk and the seam are its
  own), and keeps each screen's visible text, set words and a photograph. The fixture's freeze shows the case name
  (the load's moment, frozen): not the real flow's.
- Trace gate recorded (738 s): 100 of 101 digests move with the content; hashes aside every line is 4dace6558's. Text
  digest sample: behaviour parts identical, text hashes moved.
- pnpm game --workers 2: 36 of 38; the fast tests' one red (the mark test: «Ida Pruitt, her mark» is the note's foot,
  the table's; KEPT extended, with a bare «her mark» still caught) fixed; story check tests 4 red as at the base (W12).
- First gfx (59 failing frames): mine were the landlady figure in the stage check (figureIn shared) and the opening's
  budget of 14 (now 30, the screen's: Ida's 27 words on panel 3). Then 33 failing, all the base's classes (fight
  staging, words at rest in fights, the case file 120 over 108). Facts 0 mismatches, 22 of 22 plants; drawn 21 of 21.
- gfx:input: resize 13 of 14 (scry's jump, the base's). Input specs 232 passed, 4 failed: cutscene.spec (now knows
  which pictures carry a line), seams' new session (landlady_word), the wiki link (wiki built), the 5K drag (passes
  alone: load). All four pass alone after the fixes.
- e2e act1 won run: passes (seed 10, 461 actions, 9.6 min) after four driver drifts (scry by keys, case file for the
  board, elite relics, spend by the strip).
- first-run.built.md written from the walker's 95 screens + seam (6) + the boss day's beat.
- At the head: typecheck 27 clean; pnpm game 37 of 38 (story checks: W3's opening breaks harness/checks/story/run.ts:141,
  harness stage); gfx 33 failing frames (base classes), facts 0 mismatches, drawn 21; screen checks text-size,
  text-contrast, hand-veiled, clipping pass on 1,785 pages; art check fails coverage on person/clerk (base, Act 3).
- Play build: wiki 360 pages; client with B-frozen-words3 (650 real, 0 stand-ins); copied to the main checkout's
  art-runs/yard-noir/review/play-build-words with BUILT-FROM.txt. Walker's server on 4925 stopped.
