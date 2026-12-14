# G2 r1 p0: fixer

Lane: the graphics lane of delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`), base `b63498bef`, left
uncommitted for the stage's end. Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p0/fixer/`. Notes:
`run/notes/G2-r1p0-fixer.md`. Paths below are from the lane's `yard/games/delve/client/` unless they start with
`run/` or `yard/`.

## The result

The verifier's eight findings are fixed, each with a regression test that fails without its fix. Two defects that the
fix for finding 7 showed in the built page are fixed too. The gate's one red check, `screen.clipping`, is still the
base's, on ask G2-fit-subpixel.

All four loops below ran on one build at the lane's working tree (`b63498bef` plus this round's changes):

| Loop | Result |
|---|---|
| The client's suite | 516 pass, 1 expected fail (the base had 498 and 1). |
| `pnpm gfx --game delve` | Green in 246 s: typecheck, shell tests, 97 frames and 113 pictures with none failing, facts of 485 pages, and the client suite. |
| `pnpm gfx:input --game delve` | The resize sweep passes on all 8 screens. 34 specs pass and 6 fail: `fill.spec` and `names.spec` at five sizes. These are the integrator's same six, all on the shell's card fit (Drystone Wall on `fight`, Raise the Fold on `names-faces`). They wait on asks G2-fit-input and G2-fit-subpixel. |
| `pnpm yard check --stage G2 --game delve` | 20 of 21 checks pass. `screen.clipping` fails on the same three faces as the base, at 2560 by 1440 (ask G2-fit-subpixel). Verdicts: `yard-trunk-lanes/delve/scratch/checks/delve/verdicts/G2.json`. Logs: `gfx-3.log`, `input-3.log` and `gate.log` in my scratch folder. |

## Findings fixed

1. **A narrator's line was drawn as Wren's (verifier finding 1).** The core's `Line` has a speaker and no narrator, so
   the piece fixture said its line as the hero's. The hero's speaker alone cannot tell narration apart: the Great
   Tor's opening is Wren's to say, and it keeps her tab.
   - Fix: `fixtures.ts` `narrated(s)` says that the piece fixture's opening is narration. `engine.tsx` states it as
     `DelveObs.narrated`. `fight.tsx` `stageLineOf` gives a narrated line no speaker, and `StageLine` then draws no
     tab, as a cutscene draws a narrated line.
   - Test: `test/fight.test.tsx` "captions a pool piece's narrated line with no speaker's tab, and keeps the hero's own
     spoken line hers".
   - Asks: G2-narrated-line (harness: a `Line` that is narration, observed on `StageView.line`) and G2-piece-narrated
     (gameplay: `content/told.ts` keeps the narration apart from Wren's words once the core can). G4 drops the
     fixture's stand-in then.
2. **The find's page named three cards it did not show (finding 2).** `views.tsx` `rewardHeading` gives no heading to
   a keepsake offered at a stop before the stop's cards. The heading's row keeps its height, so nothing moves.
   - Test: `test/between.test.tsx` "found at a stop, names none of the stop's cards over it, and the stop's own page
     still does".
3. **The peek's browser behaviour was untested (finding 3).** The listeners moved out of the effect into
   `peek.tsx` `closesOn(on, holds, close)`, which the page calls with `window`. A card's place in a drawer is now read
   from the view that draws it (`inDrawer`, which wraps every drawer view in `views.tsx`) instead of from its element
   during render.
   - Tests: `test/peek.test.tsx` "what closes an open peek". A stand-in window runs listeners as a browser does: those at
     capture first, then the others, until one stops the event. The tests check four things. Escape closes the peek and
     never reaches a drawer listening on the window. A press off the card and its peek closes it and goes on. A press on
     either keeps it open. A card under an open drawer draws no peek, and a card in the drawer does.
4. **No test held that a reward card can be peeked (finding 4).** The new tests open each card's peek in turn on eight
   pages: a reward with its forge tiles, the bench, the trader, the forge's whole list, the deck, draw and discard
   drawers, and a fight's hand with its laid card. They check that each card with a next tier draws its raised face, one
   tier up. Junk and top-tier cards draw none.
   - Tests: `test/peek.test.tsx` "a peek opens on every page that draws a card", and "on a reward, each card offered
     opens a face one tier above its own".
5. **No test held that hints done survive a reload (finding 5).** The test plays a run on a store with a memory save,
   lays a card, and continues the run on a second store. The lay hint is still done there, and lifting the card does
   not bring it back.
   - Test: `test/hints.test.tsx` "as the save keeps it: the lay hint done before the reload is not shown after it".
6. **Wren's map mark was tested by its title alone (finding 6).** `test/run-page.test.tsx` "marks the stop Wren stands
   on..." now asserts the line "Wren is here." too.
7. **A hand card's peek stood over the seam's face (finding 7).** A peek stood clear of controls and cards, and of
   nothing that the course shows.
   - Fix: `course.tsx` marks a block that shows something with `data-block-shows`: the seam's face, a thing built,
     frost, and the noise's rings. `peek.tsx` `IN_THE_WAY` adds those blocks, the face's ore (`data-seam-row`) and a
     first-time hint (`data-hint`). An empty block stays free.
   - Test: `test/peek.test.tsx` "stands clear of the seam's face and its ore, a thing built, frost and a hint, but not
     of an empty block".
8. **One fault was filed twice (finding 8).** `pnpm yard ask --decline G2-relic-none` marks it as a copy of
   G2-keepsake-leave, which stays open. The comments that named G2-relic-none now name G2-keepsake-leave.

## Defects the fixes showed, fixed

I loaded `fight-peek` in the built page at the five sizes and read where the peek stands (`probe-peek.ts`, scratch).

- **The peek slid into the hand's row.** With the face in its way, the raised Pick stood beside Lampstone in the hand's
  row at 1440, 1280, 1920 and 2560. It was a card's size, so it read as a sixth card of the hand.
  - Fix: `peekAt`, asked to stand above (a card in the hand), takes any clear place wholly above the card first. It
    stands beside the card only where nothing above is clear.
  - Test: `test/peek.test.tsx` "from the hand, stands above the hand's row wherever above is clear, never in the row
    beside the hand". The test uses the boxes measured in that page.
- **The peek then cut the first fight's hint.** At 1440 the peek stood over "Then press Work." and left "ress Work."
  showing. A hint stands clear of cards, blocks and controls, so the peek now stands clear of hints too. This fix is in
  finding 7's selector and test.

On the last build, the peek of `fight-peek` stands wholly above the hand at all five sizes. It stands over the two empty blocks only (`probe-3.log`), so the face, its ore, Work and the hint all read.

## Asks filed

| Id | To | About |
|---|---|---|
| G2-narrated-line | harness | `yard/packages/core/src/content.ts`: a fight's opening that is narration, observed on `StageView.line` |
| G2-piece-narrated | gameplay | `games/delve/content/told.ts`: the story's narration kept apart from Wren's words, once the core can say it |

G2-relic-none is declined as a copy of G2-keepsake-leave.

## Decisions

1. **The piece fixture's narration is stated by the client until the core can.**
   - Not chosen: drawing every hero's line as narration. The Great Tor's opening is Wren's spoken line.
   - Not chosen: matching the fixture's words.
   - Why: the state knows it stands on the piece fixture, and the stand-in goes with the fixture.
   - Overrule: drop `narrated` from `fixtures.ts`, `engine.tsx` and `fight.tsx`.
2. **The find's page has no heading.**
   - Not chosen: a heading of its own, such as "Found in the rock".
   - Why: the keepsake's picture, name and words say what the page offers. L60 and LN34 count every word at rest.
   - Overrule: `rewardHeading` in `views.tsx`.
3. **Every course block that shows something stands in a peek's way, and so does a hint.**
   - Not chosen: the seam's face alone, as the finding named it.
   - Why: a thing built, frost and a hint are read the same way, and a peek over any of them hides it.
   - Overrule: `IN_THE_WAY` in `peek.tsx`.
4. **A hand card's peek may stand to one side of its card, above the hand.**
   - Not chosen: a place directly above the card, over the foes' plates.
   - Why: at 1440 the course and Work stand directly above the second Pick. So its peek stands over the two empty
     blocks, up and to the left. It hides nothing, and it is drawn as the Pick raised.
   - Overrule: the order of tries in `peekAt`.
5. **The drawer check reads a context, not the DOM.**
   - Why: the old read could not be tested from markup. The context gives the same answer on every render.
   - Overrule: put back the `closest()` read in `Peekable`.

## Open

1. `screen.clipping` blocks the gate on the shell's card fit. At 2560 by 1440, Burst the Vein and Read the Grain on
   `names-faces`, and Drystone Wall on the Names-on fight, each stand 1.33 px past their box. The base had this. It
   waits on G2-fit-subpixel.
2. The input loop's `fill.spec` and `names.spec` fail on the same fit. They wait on G2-fit-input and G2-fit-subpixel.
3. A pool piece's narrated line rests on the client's stand-in until the core can mark a line as narration. It waits
   on G2-narrated-line and G2-piece-narrated.

The base already has this: in Acts 2 and 3 the run page draws the map's upper rows over a flat band (`grid.tsx`
`RunSection` cover, a stand-in until the art run has a section for each act).

## Done, and open

**Done:** the verifier's findings 1 to 8 and the two defects the built page showed, each with its test. Two asks are
filed and one copy is declined. The gate fails only on `screen.clipping`, which the base had too.

**Late notes:** 143 rows at my last read, LN1 to LN167. LN121 and LN158 are this stage's, and both still hold. Every other row is placed at another stage.

**Open:** the three items above, each on its ask. The lookers' use of the page by mouse is the next part's.
