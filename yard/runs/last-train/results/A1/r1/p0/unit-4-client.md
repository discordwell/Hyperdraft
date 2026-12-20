# A1 r1 p0: unit-4-client

Stage A1 (rules and engine) of `last-train`, round 1, unit `client` of the architect's plan. Paths are from the lane's
root; `client/` is `yard/games/last-train/client/`. All of it is uncommitted in the gameplay lane.

**In one line.** The run page now draws the chart the run travels with the shell's `RunMap`, and the lead board's
pages, state and tests are gone. The page draws the trouble marks, Water's choice, The Offer's cards, the Berth row,
the Pick-up just made and the row scenes. The stand-ins that waited on unit words are gone, and their tests run.

## What changed

**The run page (`client/chart.tsx`, rewritten).**

- `layerOf` hands the shell the engine's own map (core `MapView`). `stopsOpen` gives each stop its `travel` key. The
  page draws `RunMap` in the chart's ink and paper tokens (`CHART_INKS`), with the hero's name on the stop she stands
  on.
- `mapGlyphs` gives every kind a glyph of the game's own set, chosen by what the chassis does there: a hard fight,
  Water, the shop, a Find, a Pick-up's flatcar and The Offer's scrip. The end of the line and a hidden stop get their
  own glyphs too.
- LN360: each stop's `marks` hang under it (RunMap `under`) by the trouble's sign. The marks still ahead are named in a
  key over the map. A fitting is explained there too, wherever a stop ahead pays one.
- `chartWords`: a fight's tooltip is worded from its pay data (`paysLine`). Every other stop's words say "money", never
  the trade's word. This keeps the T7 r1 p1 regression fixed: the map had said "15 scrip and a card" again.
- Under the map, each legal action is drawn once (`runParts`):
  - Water's choice: the drink says it gains the board's heal on Daisy's health (`saysAttrs`), and the engine shed sits
    beside it.
  - The Offer's cards at their prices (`offerPrice`, what `apply` pays). Each says it gains that much money and costs a
    card of the deck.
  - The Berth row (kept).
  - The Pick-up just made (`Local.picked`).
  - Any other legal action, as a plain control under the engine's own name.

**The other pages and the state.**

- `client/pages.tsx`:
  - The Water page draws the chart under its note.
  - `seamPictures` adds the row's scenes (core `MapView.scenes`) after the act seam, so `over` draws them over any page.
  - The drink's note now covers any page past the rest's own. A drink whose next row has one stop runs straight on to
    it: a fight, the shop or a Find.
  - The reward heading no longer draws a fight's Pick-up. A Pick-up is now a stop's or a scene's.
- `client/slice.tsx` and `client/shape.tsx`:
  - Removed: `Local.taken`, the slice's `kept`, `straightInto`, `Taken`, `Stop`, `StopKind` and `Won.pickUp`.
  - Added: `Local.picked` (`pickedBy`). `Straight` is now `{ to }`, which names where the drink ran on to.
  - `Shape.place` is a stop id.
- `client/engine.tsx` `scenesSeen`: a lay and a lift count as the player's action, as core's `passRowScenes` does.
  Without this, a scene drawn over a fight came back after the first lay.
- `client/facts.tsx`:
  - The frames walk the chart, with new frames: `run-ways` (two stops open or more), `run-offer`, `run-picked`, each
    row scene's pictures (`scene-<id>`), and `rest`, `rest-fight`, `shed` and `shop` reached through their stops.
  - `facts.scenes` states the row scenes as well as the act seam.
- `client/fight.tsx` `whereTip`: the tooltip no longer states the lead board's rule that a day with one way on runs
  straight into its fight.
- The unused `passed` glyph is gone (`client/glyphs.tsx`, `client/shape.tsx`).

**Stand-ins dropped (unit words landed).**

- T7-car-words: `client/table.tsx` reads the module's `carWords` where the car stands.
- T7-early-named: `client/scene.tsx` `markedOf` turns `TrainView.named` into `StageScene.marked`, so the shell brackets
  each car a foe's intent names.
- T7-ear-tag-words: the face is the module's own text, so there is nothing to swap. Its two tests now run.

**Tests.**

- Removed: `client/test/ahead.test.tsx` (lead board).
- Rewritten on the real chart: `client/test/chart.test.tsx` and `client/test/pages-run.test.tsx`. Unit chart's `CHART`
  was live in the lane, so no stub map was needed.
- New: `client/test/marked.test.tsx`.
- Brought to the new state: `client/test/slice.test.tsx`, `facts.test.tsx`, `frames.test.tsx`, `car-lost.test.tsx`,
  `pages-r1.test.tsx`, `fight.test.tsx` and `hand.test.tsx`.
- The four tests that were skipped now run. The front-rod test reads the module's rod-ends words ("Only one other
  carriage, so nothing swaps. Activate car 2.").

| Test | What it holds |
|---|---|
| chart.test.tsx "draws every stop of the act and every path..." | every stop and path drawn, every `travel` key a control on its stop |
| chart.test.tsx "hangs each fight's trouble marks..." | LN360: marks under their stops, named in the key |
| chart.test.tsx "says each fight's pay in money..." | regression: no "scrip" in the map's tooltips; a fitting explained |
| chart.test.tsx "draws Water's choice..." | the drink's heal claim, one control for each `offDuty` action |
| chart.test.tsx "draws The Offer's cards..." | price = `offerPrice`; gains-money and costs-a-card claims on each key |
| chart.test.tsx "says the Pick-up just made..." | the note, a flatcar picked up or the fare paid at the cap |
| slice.test.tsx "says what a Pick-up stop entered picked up..." | `picked` set by a Pick-up stop's step, gone the next step |
| pages-run.test.tsx "a drink at Water that runs straight into a fight" | row scenes over the fight first, then the note naming the fight |
| facts.test.tsx "state the pictures the step played..." | facts' scenes = act seam + row scenes; none once `scenesSeen` |
| marked.test.tsx | T7-early-named: named cars bracketed, a flatcar the train lacks left out |

## Verification

At the lane's head e1312b6a3 plus every unit's uncommitted work, load 45 to 50:

- `tsc -p games/last-train/client` and `tsc -p games/last-train/client/test`: clean.
- Client suite (`vitest run --config games/last-train/client/vitest.config.ts`): 23 files, 247 tests passed, none
  skipped. The base had 253 passed and 4 skipped. The difference is the removed lead-board tests.
- `pnpm yard check --check page.says-true --game last-train`: pass. 19,343 claims read and held to the engine's step,
  and no control left without a claim.
- `page.every-card-renders`: pass (9,647 examined).
- `engine.player-text-words`: pass (238).
- `mechanic.contract`: pass (6).

The art handoff is not rewritten: this unit adds, renames and drops no card, relic, foe or place.

## Decisions

- **The map's money word.** The tooltips say "money" and word a fight's pay from data, over core's "15 scrip and a
  card". The alternative is to show core's words as they come. Evidence: T7 r1 p1 (looker-screen 12, first-timer 6):
  controls say money, and the bar and the reward page already do. To overrule: pass `props.map` to `RunMap` in
  `ChartSheet` instead of `chartWords(props.map)`, or change content `words.money`.
- **The drink's note covers any page past the rest's own.** The alternative is only over a fight. Evidence: on this
  chart a drink at Water usually runs straight on to the next row's one stop, and on the shop or a Find its heal was
  never said. To overrule: in `over`, test `route(m).view === "fight"` again.
- **Lay and lift see the row's scenes**, as core's next step would (`scenesSeen`). The alternative is a slice counter
  of scenes seen. To overrule: drop `scenesSeen` from `stepOf`.
- **The lead board is dropped entirely**, so the run page draws only plain controls when a game has no chart. This
  follows the architect's decision. To overrule: set `CHART` to null, and the board's actions fall to the plain row.

## Open

None of my own.

## Left

- How the chart, its marks key and the rows under it look is G2's (LN371, LN374). This unit uses the shell's parts and
  the skin's tokens only.
- `client/skin.tsx` and `client/art.tsx` are untouched, as the plan says. G1 owns `skin.tsx`.
- The whole-game loop (`pnpm game --game last-train`) and the stage gate are the integrator's. Only the client's own
  suite and the client-facing checks above were run here.
