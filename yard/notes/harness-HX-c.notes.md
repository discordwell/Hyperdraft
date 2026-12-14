# Harness unit HX, builder C: notes (progress log; continue from here)

Goal: the owner wants to one-shot these roguelikes (BRIEF 5.27). Builder C owns the shell, the scaffold, the words, the
screen/page/words/art/audio checks and the research tools. Plan: yard/notes/harness-HX-plan.md on branch yard-hx-a.

## Log

- 2026-12-14 start: read worker.md, poteto SKILL.md, the plan, harness-HW.md and harness-HW-check.md. Worktree at
  74f00932b (trunk after the join). Order: 1 HX-7 (3D stage route in the scaffold), 2 registry test, 3 asks worst first,
  4 the scaffold carries every general mend.
- 28b5dc501 HX-7 types: StageCue (no game event) is what a stage gets; Theatre; pose beat with `as`; Stage.tsx draws a
  Theatre only with WebGL2/no ?nowebgl, beats only, error boundary to the 2D stage; scaffold HERO id "player", play pose
  = card slug (as: play) on playActor, art.tsx RENDERER slot. Typecheck 45 clean on the box.
- 4d? / 34ceb023f contract spec packages/shell/gfx/input/stage-contract.spec.ts (+ gfx/stage-contract.ts readings, unit
  test with plants). Hooks press() and cues(). Frame fixture ?theatre=boxes and ?theatre=wobble (plant). Green on
  stub-frame (2D + boxes, plant caught) and delve's 3D stage. Found+fixed: held clock left the page inert forever
  (store.lapse, regression test). Decision: no registry check (a screen check must name a record kind run/records.ts
  makes; A's file); the spec runs at every client game's stage end via harness/jobs/head.ts gfx-input step.
- next: stage-sample tool (layout at 1440x900 and 1024x768 + beats of one turn, multi-target, multi-hit as JSON).
- e1d950d9e stage-sample tool (packages/shell/bin/stage-sample.ts; node/stage-sample.ts; test/stage-sample.test.ts).
  stub-frame: 2 figures each size, turn 4 steps, no multi-target/multi-hit in the scaffold pack (said). delve with
  --play lay --end work: multi-hit found (Work), no multi-target.
- registry.test.ts mended (t made first, t?.remove()); plant in yard-hx-scratch/c/slowhook: before = HookTimeoutError +
  TypeError; after = HookTimeoutError alone. loops/steps.ts reads "Hook timed out" (A's part handles a later throw).
- next: asks T6-train-figure/T6-train-stage, T7-rest-seen etc.
- d24c9b61b A1-text-intro/T5-text-intro: protocol renderIntro + play.ts prints the pack's intro; scaffold intro moved into
  its pack (core Content.intro), client/intro.ts reads it. Test protocol/test/intro.test.ts.
- 5d15dbb85 + fixes: T6-train-stage parts 1,3,5 (riders via StageFigure.rides + director.sampleOf; DefeatLook/EnterLook
  slides; PlateModel.mark; StageScene.marked brackets). Not built: (2) a blow's y-travel, (4) the row fit (the game's
  client layout at its T7). Contract spec now reads stageTheatres/stagePlant from game hooks (no-game test).
- Box: typecheck 45 clean; shell 71 files/408 tests; scaffold client 8/17; protocol 46 files with properties.test 2
  failing under 3 workers, passing alone (load).
- e835ce390 T5-shop-remove-ends; fd5b9463e scaffold drop-to-play (hand.spec red on the trunk's fixture, read on a scratch
  build); c8261d9a5 T7-rest-seen (RestedOver); pile word commit. gfx frames 43/43 + facts ok; gfx:input green 58.
- Report written: yard/notes/harness-HX-c.md. Remaining: merge trunk, push.
