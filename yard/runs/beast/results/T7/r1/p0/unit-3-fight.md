# T7 r1 p0: unit-3-fight

The fight unit of the architect's plan, in the graphics lane (`yard-trunk-lanes/graphics`, uncommitted). Paths are from
the lane's `yard/` folder. I wrote only my five paths: `games/beast/client/table.tsx`, `fight.tsx`, `pen.tsx`,
`gestures.tsx` and `test/fight.test.tsx`.

## What is done

- **`table.tsx`**: `sceneOf` (and `sceneWith(dress)`), `layoutOf`, `layoutOfModel` and `encounterOf`.
  - The Beast faces right. Each thing stands loose or held as a fighter. Each caged thing is `down` where it stood,
    read from `observation.screen.caged` when the replay's view has no cages yet, so a save shows the cages (LN40).
  - The roster is the standing things and the caged things, ordered by uid, so no figure crosses the stage.
  - Each thing's height is the Beast's times `figureScale` from art.tsx, the style's heights: a moth is 0.56 of him,
    the eyes 0.81, the Counting Man 1.01. Heights are capped so the intent stays under the caption.
  - It also holds the hand (`presentedHand`) and the card faces: the Loud number sits in the cost slot, the card's
    picture comes from `look.cardArt`, and its glyph says what it mainly does.
  - It holds thing plates (`thingShown`), intent chips and status chips. These match the frames unit's facts: a held
    thing shows its rattle as its intent, Hesitate shows "lost", and grit is drawn as "counted".
  - It keeps the template's names that sibling files import: `HERO`, `enemyId`, `BAR_H`, `weightOf`, `faceOf`.
- **`pen.tsx`**: the pen's furniture.
  - The pen's plate shows the bars over the push when the turn ends, the days as his tally, the pot and Hype (at 0 too
    once the deck names them), the powers in play, the cells, and `burstsSoFar` (S21). A glyph says what ending the
    turn does: burst, lock, short or clear.
  - The door's switch shows "Held" and "Shut". With two settings offered, the one in force is drawn pressed and the
    other carries `door:<d>`. With one offered, that one is drawn plain, with its reason in a hover.
  - The play disc is `data-control="end-turn"` and carries the press's key. Its face is the dress's `endTurn`
    drawing, scaled to the disc. Its chip says "End turn". Its tooltip gives the plan's name, a forecast of what
    ending the turn does, and the key E.
  - The hits after the press: what gets past his Block, then the total.
  - The hero's dares sit beside his plate. Each is a chip with its bet, forfeit and pay, drawn solid when due this
    turn and dashed when due next turn.
  - M3: the Shut hover says whether the bars go with the cell (`shutKeepsBars`). M5: with the door held, the bars
    hover says next turn's bars against the push (`barsNext`, `cutNext`, `rattleNext`, `pushNext`).
- **`fight.tsx`**: `Fight` and `fightKeys`, plus `Held`, `endTurnKey`, `framedOf`, `playsOf`, `dropKey` and
  `previewKey`.
  - Each thing's plate shows its nerve as a bar that Fright fills in his chalk. When it panics, the bar runs past its
    end in hatching, with "+n".
  - The class mark shows what the thing pushes with. Statuses are chips under the thing. A hider has a chip. A tick
    shows when the thing runs in, is lured or is caught as the turn ends with the door in force.
  - A held thing has `look.heldDoor` drawn over it.
  - The aimed play goes on the plate, a refused drop says why, every figure has a hover, and E presses the disc.
  - While a card is held, dragged or pointed at, the plates and the pen show its preview, dashed (M1). An aimed card
    with no thing chosen shows each thing's own preview on that thing's plate.
  - The band holds the draw and discard piles, a `played` zone and the hand. The hand fans past what fits; a hand of
    five stands side by side at every size.
  - Undo and the dress's `byEndTurn` joke stand over the disc, outside it (LN27).
- **`gestures.tsx`**: an aimed play with more than one target is a drag onto `[data-drop="e<uid>"]`. The press is a
  click on the end-turn control. Every other play, door setting and page action is a click on its key.
- **Tests**: `test/fight.test.tsx` holds 36 tests, all green.
  - Layout: three things and nine cards fit with no overlap at all five sizes, dressed and undressed. A hand of five
    stands side by side. The tallest figure is at least `FIGURE_LEAST`.
  - Gestures: every legal action of the worked example's first turn is on the page at 1024x768 and 1440x900, and so
    are the door and the press once the moth will run in. E presses the disc.
  - Numbers: each pen number and thing number drawn is the turn's.
  - Controls: the disc says "End turn" and is named by the plan. The door switch draws both settings when two are
    offered, and draws one plain with its reason when one is offered.
  - Caged and stage: a caged moth is `down` from a cold save. The stage and the plates stand in one window.
  - A structural test keeps `table.tsx` free of value imports from the dress.
- **Typecheck**: `tsc -p games/beast/client` and `tsc -p games/beast/client/test` pass with exit 0.
- **Visual check**: I built the client into my scratch folder (`vite build --outDir`, not the shared dist) and
  photographed these frames at 1024x768 and 1440x900: example-1, example-1-laid, cells, example-3, boss,
  monitor-shuts and fight-hand-9. The pictures are in `yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-3-fight/shots/`.
  Visible words at rest, counted roughly, ran 10 to 22 against the budget of 30.

## Found while building (defects, each with a test or an ask)

- **The dress import cycle.** dress.tsx reads table.tsx's `BAR_H` as it loads. Had table.tsx imported the dress (for
  the stage's window), any module graph that reached table.tsx first would read `BAR_H` before it existed. So
  table.tsx takes only the dress's type. fight.tsx hands it `DRESS` as it loads (`stageDress`). The test is "keeps
  table.tsx free of any value the dress exports", and I confirmed it fails when the import is added.
- **A frozen page draws a caged thing standing.** The shell's `director.snap()` resets every rig, including a down
  rig, to its rest pose. On example-3 the stage probe gives e2 "idle" when frozen and "defeat" when not, and my scene
  names e2 `down` (tested). This hits every gfx frame and composed screen, including `compose:caged`. I filed it as
  **T7-snap-down** to the harness.

## Asks within the stage (shape changes, for the integrator)

- **`PenView.cellsShut: { heads, days }[]`**, the cells shut in order. With it, each cage shows its cell's days as one
  tally (synthesis 2.8). `fight.tsx cageDays` already reads it when present. The pen state has `cells` but its view
  gives only counts.
- **`PenTurn.played: number[]`**, the cards out this turn (core `turnState.out`). The `played` zone stands as the
  place cards fly to, with no count, because the observation does not mark these cards. The frames unit notes the
  same.
- **One function for intents.** facts.tsx `intentChips` and `statusGlyph` repeat table.tsx `intentOf`, `chipsOf` and
  `statusGlyph`. They agree now. One should import the other.
- **The stage's dress.** views.tsx passes `stage: sceneOf`, which uses `DRESS`. A views built with another dress
  should pass `sceneWith(dress)`.
- **Not mine:** the shell's colour lint (`packages/shell/test/theme.test.ts`) fails on hex colours in
  `games/beast/client/dress.tsx` and `test/dress.test.tsx`. My files pass it.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The pen's column is 312 px: the plate on top; the switch and hits on the left; the disc and its chip in the centre; the dress joke over the disc; undo on the right. The piles column is 80 px. | A wider column with the joke beside the disc | A 380 px column fanned the starter's hand of five at 1024x768. The joke's arrow points down, and the dress says "the fight stands it over the control". | `PEN_COLUMN`, `HAND_X` and `penSpots` in table.tsx |
| 2 | A held thing's rattle is its intent row's one chip | A "lost" chip plus a separate rattle chip | screen.truth compares the drawn intent chips with facts.tsx `intentChips`, which holds the rattle | `intentOf` in table.tsx and in facts.tsx together |
| 3 | Things stand at the style's heights beside the Beast (`figureScale`) | The template's flat 280 px | The kept composed screens draw a caged moth at about half his height | `scalesOf` and `THING_SCALE` in table.tsx |
| 4 | An aimed card shows each target's own preview until a thing is chosen; the pen shows the preview once a thing is chosen | No preview until a target | M1: the push a thing will have is on the screen before the play | `aimedAt` in fight.tsx |
| 5 | Player strings say "when you end the turn", not "at the press" | The rules' word "press" | WORDS.md rule 3, understood cold | the strings in pen.tsx and fight.tsx |
| 6 | The dress's 44 px disc is scaled to an 84 px disc inside the control | Draw it at 44 px | Packet section 3 and the kept fight screen's large disc | the `face` prop in fight.tsx |

## Open

- T7-snap-down: frozen frames and composed screens draw caged things standing. This waits on the harness.
- No cage tally until the pen's view gives each cell's days (`cellsShut`).
- The played pile has no count until the turn gives the cards out (`played`).

## Left

- Recipe steps 5 to 9 (`pnpm gfx`, `pnpm gfx:input`), the screens on the final build, the gate and the cold read
  are the integrator's.
- The lookers' play by mouse at two sizes.
- Closing T3-pen-screen, T3-pen-cage and T3-pen-push: the integrator, from this page and the packet's section.
