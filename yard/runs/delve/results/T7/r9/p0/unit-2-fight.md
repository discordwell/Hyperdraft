# T7 r9 p0: unit-2-fight

Stage T7 (the slice) of `delve`, round 9, the unit "fight" of the architect's plan (`run/results/T7/r9/p0/architect.md`).
Lane: `yard-trunk-lanes/words`, uncommitted. Paths below are from the lane's `yard/` folder. I wrote only my unit's
paths: `games/delve/client/table.tsx`, `fight.tsx`, `course.tsx`, `test/fight.test.tsx`, `test/rendered.test.tsx` and the
new `test/light-leaves.test.tsx`. `gestures.tsx` needed no change: the turn has no new action.

## Result

- `tsc -p games/delve/client` and `tsc -p games/delve/client/test`: 0 errors.
- My three test files: 222 passed. The whole client suite at 15:05Z, on the other units' files as they stood: 9 files,
  337 passed.
- I did not run `pnpm gfx`, the input loop or the gate. They belong to the integrator.

## What changed

**The roads' counts** (LN107, asks T4-drive-op, T4-road-ops):
- `opLine` has a line for every `CourseOp`, and a `never` default makes `tsc` hold the switch whole. On the hand:
  - Drive Home is a hit times its Cairns.
  - The Fold is a wall's mend (its own size) times its walls.
  - Temper is `temperPer` tiers times its worked edges.
- Laid, Drive Home's face shows the hit it strikes for, read from its `Scale`.
- Every scaler laid or standing on a block has a count chip over that block: `VALUE.scale(uid)`, its glyph (`cairn`,
  `wall`, `edge`), and its words in the hover.

**The Fold's chip** (ask T5-fold-chip):
- A spike's own number shows only for a spike that grows. It is gone from the Fold, and from Temper's face.
- A Fold that the Work does not count has a dashed count chip with the idle mark (`data-counts="false"`). Its words
  say only the larger counts.

**Things beside the course** (asks T4-beside, T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks):
- The column left of block 1 is always the `beside` zone. Each thing there has a slot of its own (`besideSlots`),
  inside the window at every size (46 px at 1024, 54 px at 1440).
- Each thing is drawn by its own look (`lookOfData`: `lamp`, `light-room`, `temper`, `lode`, `wall`, `spike`,
  `stands`) and has its own words.
  - Light the Room shows its number (`VALUE.besideN`).
  - Temper shows its count of worked edges (`VALUE.scale`), and its tiers are in its hover.
  - A thing's slot is lit while it fires as the Work starts.
- `fireMarks` is keyed by uid, and `marksByBlock` gives the marks of the blocks. Three fires at -1 are three marks,
  and none of them is drawn as a block's mark.
- A thing that the Work moves beside the course leaves its block when its last fire is done. The column then draws
  it from the newest page of the same fight, so it is there when the card lands.

**The face** (LN106, LN87): `faceCover` reads `turn.after.onFace`, as `fix-face-cover.patch` gives. The page has no rule
of its own about which light leaves its block.

**Other changes**:
- **The `alone` line** (T5-alone-line): the page says "nothing to its right" only when `right` is 0. Temper names the
  edges, and Muffle says that no card to its right digs.
- **The rings** (T5-ring-half) draw `noise.heard`.
- **A foe's moves in order** (T3-moves-order, LN53, LN67):
  - The figure's hover lists the moves in order and names the next move while it can be read.
  - A foe that picks at random says so.
- **Figure size** (L57-figure-size):
  - A built foe's height beside Wren's comes from `final/voxel/manifest.json` (`tallOf`). It is capped so that its
    intent stays under the run bar.
  - The tallest figure is 27 to 33% of the screen at every grid size, Names off and on. The line is 20.8%.
- **Wren**:
  - `HIT_REACH` is 0.655, measured on the voxel hit pose under a 12 degree lean. The print's was 0.52.
  - She stands further in, and her plate's right edge stops at her front, so a fight of four foes keeps plates that a
    health of 999 fits at 0.7.
- **Names** (T4-pack-names):
  - The Old Country's foes stand "In the dim starlight" (rule light.hall).
  - Arrivals are named with the noise module's `oneOf` ("one of the King's Folk").
  - Every place takes the page's ink on the stage, because the voxel plates are dark (mean lightness 86 to 92 of 255).
- **The wall's line**: LN109's starter holds three Braces, so the line now says that a hit gets past Guard first.
- **LN39 (2)**: `fight.tsx`'s own `useGlide` is gone.

## Tests

`test/light-leaves.test.tsx` is the test from `test-light-leaves.patch`, changed for the rules as they stand. It holds
the fix and the onFace data from the engine unit:
- Since T5 r8, Light the Room leaves its block. LN106 says it covers the face, which was true when the note was written.
- A Drystone Wall is the control that does cover the face.
- The card under test is made from a hand card, because the first-hand rule no longer deals the lights first.
- Without the fix it fails 4 of 9 (the two lights, in the caves and the Old Country). With the fix it passes 9 of 9.

`test/fight.test.tsx`:
- The tallest figure is at least `FIGURE_LEAST` at the five sizes.
- Built figures keep their manifest heights.
- One to three things beside the course stand inside the window, clear of block 1 and Wren's plate.
- Three fires beside the course are three marks.
- Every `CourseOp` has a glyph line (a typed Record over every op), and so does every card of the pack.
- Each built thing has its own look, and Light the Room is never the lamp (LN108).

`test/rendered.test.tsx`:
- Every r7 test keeps its meaning:
  - `withNamed` makes from hand cards the cards that LN109's starter lacks (Swing Through, Cairn, Drive Home).
  - The light tests use the opening frame `fight`, where the Lampstone is still in hand.
  - Names, tiers and the Maul read the pack's values.
- New tests:
  - The beside frame (three things, numbers, words, inside the window at 1024 and 1440).
  - The two-Folds frame.
  - Drive Home in hand and laid after a Cairn (LN107).
  - `alone` with cards to its right.
  - The rings read `heard`.
  - The moves frame.
- With Drive Home's op line removed, 10 tests fail. They pass with it.

Two r7 tests changed meaning, as noted in their comments:
- The Noon Hall's caged-sun test is gone. The voxel Old Country is a plate, and `art.tsx` no longer draws a sun.
- "A wall in the first fight names no Guard" now reads: the wall names Guard only once the opening hand's Brace has said
  what Guard does.

## Kept from r7, and why

- The layout, the hand at 8 blocks and 10 cards at 1024 (LN37 (5)), lift by a press, the forecast tags and every r7
  fixer's ruling. The turn did not change.
- `gestures.tsx` stays unchanged: lay, lift, Work and inner are still every action.

## Asks this unit's work closes

T4-drive-op, T4-road-ops, T4-beside, T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks, T5-fold-chip, T5-alone-line,
T5-ring-half and T3-moves-order. T4-pack-names is closed with the pages and words units. The integrator answers them. I
filed no ask.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Temper beside the course shows its count of worked edges as its number, and its tiers are in its hover | Show `+tiers` as the number | `VALUE.scale` is `Scale.count` in the contract, and truth compares fielded numbers | Draw `Scale.tiers` under a new VALUE field |
| A light that the Work moves beside the course leaves its block when its last fire is done, and the column then reads the newest page | Keep it built on the block until the step settles | `beside` has no `about`, so the page cannot tell when it is folded, and drawing the thing on its block and in flight at once showed it twice | Add a fold count for `beside` in `DelveView` |
| Wren's plate stops at her front (0.3 of her height ahead of her feet) | Keep it centred and accept 0.6 plate scale at four foes | The voxel hit pose reaches 0.655 behind her, and 4 foes at 1024 dropped to u 0.6 | Centre it again in `fightLayout` |
| Built foes take the manifest heights relative to Wren, capped at room minus 50 | Keep one foe height for all | Architect's contract; the King over his folk | Drop `tall` from `layoutOfModel` |
| Stage words take the page's ink in every place | Keep the keyline in the caves and the Old Country | The voxel plates are dark in all three places | `stageWordsInk` |

## Late notes

Read at the start, at each notes append, and before finishing. LN1 to LN111, with no new rows.

## Open

None of my own.

## Left

- The integrator's `pnpm gfx`, `gfx:input`, the screens, the cold read, the gate, and answering the asks.
- The lookers' play by mouse at 1440x900 and 1024x768. No browser was used here, because the screens unit held the one
  browser slot. The beside column, the count chips and Wren's new place are proved by tests and not yet by eye.
- `screen.harder-way` waits on T7-elite-pay (A4), as the architect says. It is not in my paths.
