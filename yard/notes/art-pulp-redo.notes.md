# Style B pulp: redo what the lookers rejected

Run: 2026-12-03. Goal: every catalog key of style B pulp ends with one final verdict; the 35 rejects (33 judged
images and 2 that the tool's moderation refused) are regenerated with amended briefs, up to three attempts each.
Paths owned: yard/tools/art/** (briefs, scenes, a per-key amendments file, the card frame), art-runs/yard-noir/**
except style/, final/B-standin/ and anything of C; this notes file.

## Inputs
- Verdicts: art-runs/yard-noir/qa/B/*.json, 268 keys, 233 pass, 35 reject (8 of 8 shares reported). The task text's
  list was cut off at sorkin_writes_everything_down; the full list is read from the verdict files, which add
  bust/lottie, bg/case/the_ragmans_cart_act1 and bg/case/the_school_on_cable_street.
- Matte gate: char/butler/attack (components 2) was passed on purpose by its looker (the second piece is a falling
  sheet of paper the pose asks for). The 93 fringe_px 3 images pass packet B's edge gate. Nothing to redo there.
- Baseline: `pnpm exec vitest run --config tools/art/vitest.config.ts` 52 of 52 pass.

## Plan
1. Kind-level fixes where a fault repeats across a kind:
   - Card frame (jobs.ts CARD_FRAME): skin B shows a 2:1 window from the middle of the picture, skin A a 3:1 strip;
     8 rejects lost a named thing to one or the other (eureka, low_blow, night_shift, pick_the_lock,
     twist_the_knife, duck, rough_up, closing_in). The frame now asks for the middle two-thirds of the width and the
     middle half of the height, the region both windows keep on every canvas the tool returns (3:1, 2:1, 16:9).
   - A card that shows a cast member passes that member's sheet (7 fault-6 rejects drew them off-sheet): a per-key
     `sheets` amendment, with a plural reference sentence.
2. Per-key amendments file yard/tools/art/amendments.json ({ skin: { key: { why, pose?, sheets?, replace? } } }),
   applied by jobs.ts, with tests. Card and relic briefs are amended in subjects/*.json, plates in scenes.ts.
3. Move each rejected raw (and its matte) to rejected/B/<stem>.a<N>[.matte].png with a log line.
4. `pnpm art:catalog B`; slice the rejected keys into catalog/B/redo<N>.json; batch -j 3 (one at a time, pgrep first).
5. Matte (matte_gate.py), look at every new image with Read, stage plates with review.py, judge by the checklist.
6. Up to 3 attempts each; then generated.json and the verdict files; commit yard/tools/art and this file.

## Progress
- Code (yard/tools/art): amendments.json (B: 4 poses, Lottie's line, 7 cards' sheets), jobs.ts applies it (pose, sheets
  with a plural reference sentence, replace that must match exactly once; unknown keys and misplaced fields throw),
  catalog.ts reads it; CARD_FRAME asks for the middle two-thirds of the width and the middle half of the height;
  20 card and 6 relic briefs amended in subjects/; 4 scenes in scenes.ts. Tests 57 of 57 (5 new), tsc clean.
  `pnpm art:catalog B`: sheets.json unchanged; jobs.json differs from before in exactly the 35 rejected keys plus the
  card frame line of every card (the 90 approved cards keep the prompt in their sidecars).
- Two test-driven rewordings: stack_the_deck's "no outline" became "no dark line round its edge" and index_box's
  "light golden oak" became "pale golden oak" (the test that bans an orange light or any outline reads words, not
  negations).
- 33 rejected raws (+ sidecars, + mattes) moved to rejected/B/<stem>.a<N>[.matte].png with log lines (catalog/B/redo.py
  reject); rough_up's is a2 (the pilot's a1 was there). Log lines for jimmy and brass_knuckles (no image).
- redo1: catalog/B/redo1.json, the 35 keys, batch -j 3 started (log redo1.log, stamps redo1.time).
- redo1 (started 19:33:10Z) judged as they land (verdicts kept in the scratchpad, written to qa/B at the end). Every
  card so far came back 1536x1024 (3:2), where the 2:1 window keeps the middle 75% of the height and the 3:1 strip the
  middle half. Pass: ace_in_the_hole, bluff, closing_in, elementary, eureka, follow_the_trail (#F1DDAF, paler than
  the passed applejack), get_under_his_skin, gumshoe, low_blow, night_shift, pick_the_lock.
  Reject: double_shift (mud blotches again: brief now a clean shirt and hat, one smear of mud on the cheek), duck
  (bottle in the top tenth again: brief now close on head and shoulders, the bottle nearly grazing the crown, empty
  ground above), jimmy (moderation passed it; the bar reads as a spanner and the window as two posts: brief now a small
  crowbar with a chisel end on the sill of a sash window with white frame and dark panes).
- redo1 done 19:43:19Z (10 min 9 s): 34 ok, 1 failed (relic/brass_knuckles, moderation_blocked 'illicit' on the
  handkerchief still life, request 1e06a022-6c4d-4414-aa49-7fa3921d08b5). Matte: all new sprites, the bust and the
  relics real alpha, RGBA, components 1, edge_px 1. Passes beyond the cards above: rough_up (attempt 3), shoe_leather,
  twist_the_knife, walk_it_off, chorister/attack, mugger/attack, pickpocket/attack, bust/lottie, blank_check,
  desk_drawer (wood #431B0E), press_card, ashworth_study, sorkin_writes_everything_down, the_ragmans_cart_act1 (plates
  staged with Augie and three enemies at heads 40%, feet 82%, read-only from matte/B).
  More rejects: stack_the_deck (flat poster again), telegraphed (heads in the top quarter), augie/drink (three arms: the
  model raised the flask with the far arm again and added a taped hand), index_box (oak #AB590F, saturation 0.91, still
  amber), lamp_pin (a whole 3D lantern), the_school_on_cable_street (second bench under the first enemy slot).
- redo2 19:48:00Z-19:50:58Z, 10 jobs, 10 ok. Pass: jimmy (a pry bar on a sash-window sill), double_shift, duck,
  telegraphed (heads mid-height; the pop is two fingers to the nose), augie/drink (flask in the taped far left hand,
  bare right hand in the pocket: the hand the model raises is now the one the sheet tapes), index_box (sage-green steel
  card file), lamp_pin (a flat badge pinned through grey lapel cloth), brass_knuckles (the fifth call got through:
  knuckles half wrapped in a handkerchief), the school (one bench under the coat). Reject: stack_the_deck a third time
  in the poster style.
- Premise attacked for stack_the_deck: three oil-wording changes failed, so the hand at the ballot slot itself calls up
  a poster. Recast as a still life with no hand. redo3 (1 job): pass, oil.

## Result
- 35 of 35 rejects now pass; qa/B/*.json: 268 of 268 keys pass, each redone entry carrying its first verdict and its
  redo history (judged_by art-pulp-redo). generated.json rebuilt (build_generated.py now reads redo<N>.log, counts every
  rejected version and attaches each key's final verdict): 268 ok, made in pilot 32, full 201, redo 35; verdicts 268
  pass, 0 reject. The edge gate still fails only char/butler/attack (components 2), which its looker passed on purpose.
- Cost: 46 image calls in 3 redo batches (45 ok, 1 moderation_blocked), no usage limit, the image tool present
  throughout; batch wall 10:09 + 2:58 + 0:44.
- Rejected this run (rejected/B, each with a log line): the 33 looker rejects plus 10 redo rejects.
- Prompt of record: every redone image's sidecar prompt equals jobs.json's. The 91 cards not redone differ from
  jobs.json only in the card frame line (their sidecars keep the frame that made them).
- Code: yard/tools/art amendments.json (new), jobs.ts, catalog.ts, catalog.test.ts (57 tests, 5 new), scenes.ts,
  subjects/cards.json (20 briefs), subjects/relics.json (6 briefs). art-runs (not in git): catalog/B/redo.py,
  redo{1,2,3}.{json,log,time,err}, build_generated.py, generated.json, matte_report.json, qa/B/*.json, rejected/B.
