# T7 r10 p0: unit-3-fight

The architect's unit "fight" of stage T7 (the slice) of `beast`, round 10. Lane: graphics, at the architect's base.
My paths, all under `yard/games/beast/client/` in the lane: `table.tsx`, `fight.tsx`, `gestures.tsx`,
`test/fight.test.tsx`, `test/hand.test.tsx`. Nothing else was written in the lane, and nothing was committed.

## In one line

The fight page is drawn on the cage. There is one open cage between the Beast and the room. A thing that reaches its
nerve is laid inside it, and a shut thing stays down in its cell at its home. Both ends of the turn have their own
controls and gestures. The cards played this turn lie face up. The client typechecks, and its whole suite passes
(21 files, 256 tests).

## What the unit delivers

- **`table.tsx`**:
  - the contract's `layoutOf`, `sceneOf` and `encounterOf`;
  - `layoutFrom`, the pure layout the tests read;
  - `FightLayout`, which is shape.tsx's `Layout` plus what only the page needs: the window, the band, each figure's
    feet and intent, each line's box, his plate, the counts, the dares and the band's places;
  - the hand as the replay folds it (`presentedHand`, now with the cards out this turn);
  - the card faces read from the cage's operations (`faceOf`, `loudNumber`, `cardGlyph`, `cardNumbers`, `betOf`,
    `pickOf`);
  - the intents (`intentOf`, `chipsOf`, `hitWhy`, `caughtByEvery`) and the status chips.
- **`fight.tsx`**: the contract's `Fight`, `fightKeys` and `endTurnKey`, plus `holdKey`. It places the cage unit's
  `CagePlate`, `ThingLine`, `Ends`, `CageCounts` and `DareChips` at the layout's boxes, and the fallen unit's
  `FallenSpots`. It draws:
  - the open cage over what stands in it;
  - each shut thing's cell where its caged pose is not painted;
  - the hovers over the figures; an aimed card can be clicked onto a loose thing;
  - the hand, the piles and the cards out this turn;
  - Read Me the Rules' put-back in the place of the ends.
- **`gestures.tsx`**:
  - a play is a drag onto a loose thing, or onto the stage when it has no target;
  - `endTurn:press` is a click on `end-turn`, and `endTurn:hold` a click on `hold-door`;
  - a removal is a drag onto Nan's take-out control;
  - anything else is a click on its key.

## Where things stand (T3-cage-screen (6), decisions 6 and 7)

- Every thing of the fight has a home on the room's side, the same all fight. A loose thing stands at its home.
- A thing the cage's view holds is laid inside the open cage (`ACROSS`: his feet at 13% of the window, the cage from
  23.5% to 41.5%, the room from 43%). The stage walks it there once the step's replay ends: the scene follows the
  page's observation, so the run-in comes after the card's beats.
- Things in the cage huddle. Each stands at its style's height, neighbours overlap by 35% of the narrower one, and
  all shrink by one measure where the group is wider than the cage. The cage is as tall as what stands in it.
- A shut thing goes back to its home, kind `down`. A reload reads it from `screen.caged` (LN40).
- A thing in the cage is no drop target. A card dropped on it is refused with "Drop it on a thing that's loose: one in
  the cage can't be picked."
- Each thing's line (cage.tsx `ThingLine`) stays under its home all fight, even while the figure is in the cage. The
  cage's plate stands under the cage.
- An in-cage thing's intent stands over the cage's top. It is the cage chip where every end offered shuts it in, and
  its move where a burst would let it out.

## The row under the feet (LN185 (1), round 8's premise)

- Lines are 56 px tall: the nerve pill, then the chips row. His plate and the cage's plate are 34 px pills on the same
  row. The feet stand 4 px above them, so the row from the feet to the band is 66 px, down from 84.
- I could not read the premise's probe. It composes screens from a build with `games/beast/art/screens.ts`, and the
  build and the screens are the integrator's. At 1440 by 900 the feet now stand at 67% of the height, where round 8's
  stood at 59% to 66%.
- The cage unit's `ThingLine` puts the shell's `className="plate"` on its outer box (`.plate` has a background and a
  border). Each pill is drawn inside a 56 px box, and that box is furniture under the feet. I leave this to the cage
  unit and the integrator.

## The boss (LN165 (1))

- The Counting Man is a kept figure (`sharesOf`): he takes his full share where the room has it. At 1440 by 900 and
  above he stands 404 px beside the Beast's 400. At 1024 by 768 the two moths' lines need their 160 px, so he stands
  206 px beside the Beast's 306.
- The light and the rim are the 3D theatre's (the look unit's).

## Read Me the Rules' put-back (T3-noise-count (2), L100)

- "ON TOP" and the count stand where the ends stand, with the line "First card next turn". A hover says where the card
  goes.
- No end-turn control is drawn during the choice. The hand stays drawn, and each card answers the choice by its own
  key.

## Defects found and mended, each with a regression test

1. **The spine named twice.** The template's hand `Card` was handed `inSight`, so the shell named a spine while this
   client's `SpineMarks` named it too. At 1024 by 768 a hand of seven read 13 names for 7 cards. `inSight` is no longer
   passed. Test: hand.test "keeps a spine's name … past seven" (it fails without the mend, 13 against 7).
2. **No gesture for a removal.** The contract's table reads every action but a play and an end as a click on its key.
   But Nan's hatch, which the pages unit ported from round 1, draws no control with a removal's key until a card is
   picked. Restored round 1's drag onto `views.tsx` `TAKE_OUT`. Tests: fight.test "drags a removal from the hatch's
   card onto the take-out control" and the pages unit's run-pages test, which caught it.
3. **The cards played this turn were not on the page.** Round 1 drew only their count. The frames unit's facts place
   each at "played", and `screen.installed-card-seen` holds every card placed off the chassis's piles to be drawn where
   it is (synthesis 2.2: "out, face up"). They are now drawn face up as spines, fanned in the piles' column, in the
   `played` zone that beats.tsx flies them to and from. Test: fight.test "a card played this turn … lies face up in the
   played zone" (it fails without the mend).
4. **No numbers before the fight is dealt.** The cage's plate, its counts, the dares and the ends were drawn before the
   replay had dealt the fight (the recipe, step 6). They now wait for the presented view. This was found while writing
   the page, so it has no test of its own.

The template's hand test read the game's `economy.handCap` as the most cards a hand holds. Beast sets it to 40, "a cap
no hand reaches". The test now reads 16, the most the row holds with every spine's glyph in sight at 1024 by 768. A
hand of this game stays well under that (2.2), and the frames draw nine.

## What I kept from the base, and why

- I ported round 1's hand machinery (`d6710594b` `fight.tsx`, `table.tsx`) where it is free of the pen: the narrow
  card, the spine marks, the Loud chip off the title, the peek, the kept places, the pointing checks, the dead card,
  the captions' place, the notes by his plate and the run bar. Each carries a regression round 1 found, and round 9's
  gate passed every gate check with them (LN192: the look stands).
- I kept round 1's export names (`faceOf`, `loudFace`, `LoudOver`, `RestedNote`, `RESTED_CHIP`, `PRIZE_LINE`,
  `DECK_LINE`, `MAP_LINE`, `Held`, `framedOf`, `BAR_H`), so the pages and the dress ported from round 1 compile.
- Taken out with the pen: the plate drawn as the pen's, the door's switch, the held door over each thing, the days on
  the cells, the pen's tick, the forecast lines, the pen's hits and the old play disc. The cage unit draws their cage
  forms.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A thing's line stays under its home all fight, also while its figure is in the cage | Lay the in-cage lines under the cage | The cage is 18% of the window and holds up to three. A line needs 160 px, so two lines do not fit under it at 1024 | `layoutFrom`: lay `lines` of in-cage things in the cage's floor row |
| 2 | A shut thing stands down at its home, clear of the open cage | A row of cells beside the cage | Architect's decision 7; one place per thing all fight; a reload draws it where it ends | `layoutFrom`: lay `stand === "shut"` things in their own row |
| 3 | Things in the cage huddle (35% overlap) and shrink together to fit it | Each in its own share, smaller | Two moths in their own shares stood a third of their size on the screenshots | `HUDDLE` in table.tsx |
| 4 | The cards out this turn are spines fanned in the piles' column | Whole faces somewhere on the stage | The column is 64 px wide. A spine shows the glyph and the Loud and keeps its words behind the hover | `OutCards` in fight.tsx |
| 5 | A removal is a drag onto the take-out control | A click on its key (the contract's table) | Nan's hatch draws no control with that key until a card is picked | gestures.tsx `removeCard` |
| 6 | The hand test holds the row to 16 cards, not to `handCap` (40) | Lower the content's cap (gameplay's) | The content calls 40 "a cap no hand reaches", and no row holds forty | `HAND_MOST` in test/hand.test.tsx |

## What my files read beyond the contract

- `art.tsx`: `figureScale`, `figureReach`, `reachDrawn`, `STORY_URLS`, `warmPictures`, as round 1 named them.
- `skin.tsx`: `Loud`.
- `dress.tsx`: `MARK` and the optional dress parts of round 1's `Dress`.
- `views.tsx`: `TAKE_OUT`.
- `fallen.tsx`: `fallenPlaces`, `fallenFigures` and `FallenSpots`.
- `cage.tsx`: its five parts, by the shape's props.

Each is there now, and the client typechecks clean. Nothing in shape.tsx needs changing.

## Verification

- `tsc -p games/beast/client` and `tsc -p games/beast/client/test` are clean.
- My tests: fight.test.tsx (18) and hand.test.tsx (3) pass. The whole client suite passes: 21 files, 256 tests.
- I built the client with vite into my own scratch folder, not the shell's dist. I took screenshots of five states
  (the worked example's first turn, both moths in a short cage, the door held, the put-back, one moth in) at 1440 by
  900 and 1024 by 768, on the 3D stage and the 2D fallback. The page reads, and I mended two things they showed: Hype's
  chip stood over his camera, and the caged moths stood too small. The script closed the browser (in the machine's
  browser slot) and its server.

## Done and open

Done:

- The fight's layout, stage and page on the cage, with both ends, the gestures and the keys.
- Three defects mended, each with a regression test.
- The row under the feet made lower.

Open, worst first:

- At 1024 by 768 the Counting Man stands two thirds of the Beast's height. LN165 (1) asks for dread by size.

Left (the integrator's, or another unit's):

- The premise's probe and the band `art.screens` on this round's build and screens.
- `pnpm gfx`, `pnpm gfx:input`, the gate and the cold read.
- The cage unit's `ThingLine` outer box, as above.
