# Harness unit HX, builder C: the 3D stage's contract, the registry test, and the slice's asks

The owner wants to one-shot these roguelikes (BRIEF 5.27). This seat builds the shell every new game is drawn by, the
scaffold its client starts from, the text game's words and the screen checks. Branch `yard-hx-c`; progress log
`yard/notes/harness-HX-c.notes.md`; the plan is `yard/notes/harness-HX-plan.md` on `yard-hx-a`.

## What was built, with its commits

1. **The 3D stage's route in the scaffold (gap 7; HX-7, T1-rendered-route's second half).**
   - The contract as types (`28b5dc501`): `packages/shell/src/game.ts` names `Theatre` (a stage of the game's own and
     what it is given), `StageCue` (a cue without the game's event: what `StageProps.replay` delivers, so a stage cannot
     read game state), and a pose beat's `as` (the pose a stage without the named one shows). `stage/Stage.tsx` draws a
     game's stage only where WebGL2 is there and the page has no `?nowebgl`, hands it beats only, and draws the 2D
     stage in its place when it throws. The director shows `as` where a figure lacks the pose.
   - The scaffold (`28b5dc501`): the hero's figure id is `player`; a play's beats are a pose on the figure that acts for
     the card (`playActor`, the hero by default), named by the card's art slug (`artSlug`), with `as: "play"`, before
     its attack; `client/art.tsx` keeps `RENDERER`, null for the 2D stage.
   - The contract check (`90d678750`, `34ceb023f`, `16822d960`): `packages/shell/gfx/input/stage-contract.spec.ts`,
     run by `pnpm gfx:input` and so by the gfx-input step every client game's stage end runs (`harness/jobs/head.ts`).
     A card play (else the turn's end) replayed twice on a held clock draws every figure at the same place and pose on
     every frame and the same stage pictures; a figure moves only after a cue that names it or re-lays the scene, and
     nothing moves at rest; with no WebGL2 and with `?nowebgl` the 2D stage stands every figure and no 3D canvas draws.
     Its readings are pure (`gfx/stage-contract.ts`) with each fault planted in `gfx/test/stage-contract.test.ts`. The
     frame fixture opens a 3D stage of boxes made with the shell's cinema route (`?theatre=boxes`) and a plant whose
     boxes turn by the browser's clock (`?theatre=wobble`), named in its hooks; the spec holds the first and catches the
     second. Green: frame fixture 4 of 4; block world's 3D stage (replay and both fallbacks).
   - A defect found on the way, fixed with a regression test: on a held clock the still moment after a foes' turn never
     lapsed, so the page said inert for ever (`store.lapse`, `test/store.test.ts`).
   - The sample (`e1d950d9e`): `node packages/shell/bin/stage-sample.ts --game <id> --out <file> [--play <word>]
     [--end <word>]` writes from the game's own client and engine the first fight frame's figures at 1440 by 900 and
     1024 by 768 (id, art key, facing, feet, height, the box the 3D stage draws) and the beats of one whole turn, a
     multi-target action and a multi-hit action as the page lays them, or why none was found. Read on the frame
     fixture (no multi-target or multi-hit in the scaffold's pack, said) and block world (`--play lay --end work`: a
     multi-hit found).
   - Not held: no registry check reads a record of the spec (a screen check must name a record kind the gate makes,
     `harness/run/records.ts`, builder A's); the spec is the check, in the stage end's gfx-input step.
2. **The registry test (gap 4, HX-registry-afterall-hides-timeout, my half; `b665ae834`).** Its test root is made before
   the slow setup and removed only if made. Reproduced on a planted slow hook (a 400 ms setup under a 100 ms timeout,
   scratch `yard-hx-scratch/c/slowhook`): before, `HookTimeoutError` and a `TypeError` reading `remove`; after, the
   timeout alone, which `loops/steps.ts` runs again alone.
3. **The asks.**
   - T6-train-stage, T6-train-figure (`5d15dbb85`, `16822d960`, `ad254b215`): `StageFigure.rides` (a figure carried by
     every move of the figure it stands on, never walking alone); `DefeatLook` `slides` (left behind off the right
     edge, a killing blow's knock held first, the cut waiting for it); `EnterLook` `slides` (coupled on from the edge
     with no step); `PlateModel.mark` (a car's place in the firing order); `StageScene.marked` (brackets round each
     figure an intent names, over any stage). Tests `test/stage/train.test.ts`, `test/train-marks.test.ts`.
   - A1-text-intro, T5-text-intro (`d24c9b61b`): the text game prints the pack's intro (`Content.intro`) screen by
     screen after its header and before the first screen (`{ intro: [...] }` first in `--json`); the scaffold's intro
     lives in its pack and `client/intro.ts` reads it there. Test `packages/protocol/test/intro.test.ts`.
   - T5-shop-remove-ends (`e835ce390`): the scaffold's shop says "Ends your visit" under the removal's price exactly
     where core's `leaveIfOneWay` would end it. Test `removal-ends.test.tsx`.
   - T7-rest-seen (`c8261d9a5`): what a step healed before its fight began stands over the page the run went straight
     on to (the rest glyph, +heal, "You rest. Go on."), pressed to go on. Test `rest-seen.test.tsx`.
   - T5-used-up-pile (`614aaf24a`): the text game's pile line names the used-up pile by
     `Words.exhaust`, "Exhausted" where the game states none.
4. **The scaffold carries every general mend.** Besides the above (`fd5b9463e`): the join made beast's and mothlight's
   hand cards keyboard-only buttons played by a drop and changed `hand.spec.ts` to "never by repeated touches", but not
   the client template, so `pnpm gfx:input` failed `hand.spec` on the frame fixture at the trunk (read on a scratch
   build of the trunk: 2 of 2 sizes). Hand cards are now `keyboardOnly`, a touch only peeks, the gesture is a drag onto
   the target or the stage, and a card with no target is taken wherever it lands. `Plate` marks `data-plate-owner`, so
   `start.spec.ts` finds the hero by its plate whatever its figure's id.

## Each ask, in one sentence

- **HX-7, T1-rendered-route**: answered: the scaffold keeps the renderer slot open with the 2D fallback, emits a play's
  pose by its card's slug, holds the contract in `pnpm gfx:input`, and writes the layout and beats by
  `stage-sample.ts`; T1-rendered-route's first half (does a painted finish meet LN221) stays the owner's at stop 1.
- **T6-train-figure**: answered: each car is its own figure, a rider stands on one and moves with it, and a plate
  carries the car's order mark.
- **T6-train-stage**: answered in part: riders (1), the slide-off defeat and slide-on arrival (3) and the order mark
  and intent brackets (5) are built; a blow that travels up from the ground to a car (2) is not; the train's fit (4) is
  the game's own client layout at its T7.
- **T4-wiki-rules-at**: waits: core has no `rulesOf` at the trunk's head (only-skating's T4 lane holds it).
- **T7-rest-seen**: answered for the rest, which stands over the page the run went straight on to; the map's move into
  the one way on, drawn first, is not built.
- **T5-shop-remove-ends**: answered: the removal says it ends the visit where it would.
- **combo-one-way-page**: answered in part: a rest and a removal say what they did or will do; a buy that leaves one way
  on is not yet named on the page it comes to.
- **A1-text-intro, T5-text-intro**: answered in the text game and the scaffold; `players/bin/session.ts` (builder B)
  and each live game's pack still have their part (below).
- **T4-incoming-hold**: not built: it waits on the observation's forecast for each payload (builder B).
- **T2-away-span**: not built.
- **T6-pose-lift, T6-map-shut, T6-moving-ground, T2-ending-by-fact, T5-boss-map-pay, T5-card-now, T5-offer-gloss,
  T5-target-slot, T5-kept-page, T7-step-clump, G2-names-art, T1-questions-answered, HV-NH7c, HV-NH7d, B5.17-hook-swept,
  T4-cage-words, G2-seed, G2-run-history, HV-NH3, HU-NH5, combo-boss-line**: not built (T5-kept-page also waits on
  beast's T5 lane bringing `FenceView.kept`).
- **T5-used-up-pile**: answered: the pile line says the game's word.
- **HX-registry-afterall-hides-timeout**: my half answered (the teardown); builder A's half is `job.test.ts` and the loop.

## For the checker: lines in other builders' files

- **`yard/harness/stages/T7.md`** (builder A), two items after "Recorded.":
  - "**A stage built outside the round.** Where this game's 3D stage (a `Theatre`, `yard/packages/shell/src/game.ts`)
    was committed outside this round on a branch its late notes name, merge that branch into the lane, set `RENDERER`
    in `client/art.tsx` to it, and keep the 2D stage: the shell draws it without WebGL2, with `?nowebgl` and where the
    3D stage throws, and the screen checks read it. A stage not yet committed is not waited for: build on the 2D stage
    with the slot open. Then run its contract: `pnpm gfx:input --game <game> stage-contract`."
  - "**The layout and beats for whoever builds the stage.** Write `node packages/shell/bin/stage-sample.ts --game
    <game> --out <this round's folder>/stage-sample.json` (`--play` and `--end` name the game's own words for a card's
    play and the turn's end where its action keys differ) and name the file in the report. A play's beats are a pose on
    the figure that acts for its card, named by the card's art slug (`client/beats.tsx` `artSlug`, `playActor`), before
    its attack; the scene keeps one figure id for each place, `player` for the hero." For last-train and only-skating
    (rows LN371, LN372) the item before it, "A picture the slice lacks is painted through the art tool as one small
    batch", conflicts with "makes no new picture batch of its own": their slice draws stand-ins.
- **`yard/packages/players/bin/session.ts`** (builder B): print `renderIntro(game.content.intro)` from
  `@yard/protocol` at a new run, before the first screen, as `packages/protocol/bin/play.ts` now does.
- **`harness/run/records.ts` and `loops/client.ts`** (builder A), if a registry check should read the stage contract at
  a gate: a record kind `stage` whose plan runs `playwright test stage-contract` and writes its frames; today the spec
  runs in the gfx-input head step and its failure is the step's.
- **`yard/harness/test/machine/job.test.ts` and the loop's timeout reading** (builder A): HX-4's other half.

## Suites at the head

- Second machine: `pnpm typecheck` 45 projects clean; the shell 71 files, 408 tests; the client template 10 files, 20
  tests; the screen checks 30 files, 264 tests; `packages/protocol`, `packages/core/test/text` and `packages/wiki` 67
  files, 465 tests with 4 property tests timing out at 5 s under three workers (and at the head under one, the box
  loaded), all 112 of `protocol/test/truth` passing alone on the box earlier and both files passing alone on the Mac; harness/test 83 files, 591 tests, 7 failing in `research.test.ts`, which measures pictures the box
  does not hold (19 of 19 alone on the Mac); `harness/test/stage` 80 of 81, the one a loaded-machine budget test
  (builder A's); intake 140 of 141, the one reading the art run's pictures (8 of 8 alone on the Mac); `pnpm yard ledger
  check` ok. No package `lint` test folder exists.
- The Mac, one browser on port 5311: `pnpm gfx` on the frame fixture (its frames 43 of 43, facts ok, 26 of 26 plants
  shown; its typecheck and unit tests ran on the second machine); `pnpm gfx:input --game stub-frame --workers 1` green,
  58 passed.
- The first game: no file under `packages/core`, `sim`, `players`, `mechanics`, `content-noir`, `client` or
  `games/four-dollars` changed; its text digest sample is the same (`text-digest.ts --sample --against`).

## Not built

T6-train-stage's blow up from the ground (2); the map's move drawn before the next stop's page; a buy that ends a visit
named after it; T2-away-span; T4-incoming-hold; T4-wiki-rules-at (waits on `rulesOf`); the 2s and 1s listed above; a
registry check over the stage contract's record.

## What each live game's next stage meets

- **delve (A3)**: its gfx-input step now runs the stage contract on its 3D stage, which passes; its intro should move
  from `client/intro.ts` into its pack's `intro` for the text game to print it.
- **beast (T5, then T7)**: T7 starts from a scaffold whose hand plays by a drop, whose shop warns a removal that ends
  the visit and whose rest shows over the next page; its intro moves into its pack, and its text game names "Used up".
- **last-train (T5, then T7)**: T7 takes Codex's stage by merging the named branch and setting `RENDERER`, and builds the
  train with `rides`, `slides` and `PlateModel.mark`, writing `stage-sample.json` in its report.
- **only-skating (T4, then T5 and T7)**: nothing changes before T7, which meets the same slot, sample and contract as
  last-train.
- **four-dollars and mothlight**: nothing moves.
