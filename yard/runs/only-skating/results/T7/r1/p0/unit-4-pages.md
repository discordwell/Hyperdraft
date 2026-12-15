# T7 r1 p0: unit-4-pages (pages)

Stage T7 (the slice) of `only-skating`, round 1, the pages unit of the architect's plan. Lane: graphics. My changes are
uncommitted. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`.

## What was done

- **The run on the zine's page** (`client/grid.tsx`; B5.27-run-page, packet section 5, LN20, LN22, LN314 finding 3).
  - `ZineMap` draws the act's map as the engine shows it (`layerOf`: `RunLayer.map` is the observation's `run.map`).
    The act runs left to right across the page, and the boss is drawn big at the far right edge.
    - The backdrop is `ART.map(act)`, which the look draws in code.
    - Her rose pen line marks the way taken, and dotted pencil the roads ahead (darker on the ways open now).
    - A stop she left behind is faded and scribbled out.
  - Each fight is its party's face (`face-<party>`, from the stop's marks) in an inked ring over its spot's shape. A
    hard fight is a fifth larger and ringed twice, with a sticker on its rim for the part it pays. A Stash, a Rest, a
    Shop and the boss each have their own glyph.
  - Scuff is drawn on the stop she stands on. The key runs along the bottom in plain words: Fight, Hard fight, Stash,
    Rest, Shop, Boss. No word crosses a stop, a road or the skyline.
  - A stop open now is the control that goes there. A stop ahead can be pressed to mark it on the way she plans; this
    is RunMap's course, copied.
  - Every stop and road carries RunMap's attributes (`data-stop`, `-stop-kind`, `-stop-been`, `data-path`, the
    stop marks, `data-stop-lifted`, `data-path-shut`). Each stop's tooltip gives its kind and pay ("Hard fight: 30
    coin, a part and a card"), then its name and who waits there ("The Unbending, on the stairs.").
  - `zineGeometry` finds the largest stop (64 px at most) that keeps 8 px between rings in every row and between
    rows, with every stop open. The least stop is 40 px on the page and 32 px in the map drawer, where the act runs
    down the drawer's column.
  - The same file also has `stopsOpen`, `mapGlyphs`, `MARKS`, `BehindItem`, `marksOf` and `stopWords`.
- **The gods' offer** (`client/offer.tsx`; LN262, LN317, LN321). `Offer` draws wherever `offerOf` lists the offer:
  the reward after the first fight, the opening stash, the map after it, and every Rest.
  - Each gift is its own control: its glyph in the gods' ink, its name, what it gives (rules words), and its price,
    one debt more. The price carries a claim (`gains debts 1`), which the engine's step holds.
  - Walk on stands apart from the gifts. The gods' line for the act (the bible's `gods/offer/act-<n>`, via
    `godsLine`) is drawn over them as story words.
  - Gifts stand in `GIFTS` order, never the menu's. The menu lists first what the module's weighing would take
    (synthesis 2.5: "A person's screen does not show the order").
- **The run bar** (`client/bar.tsx`, `BAR_H` 40, the same as `table.tsx`'s). It has health, coin (`valueOf="gold"`,
  LN294), parts, the debts' crack with its count (`VALUE.debts`), each gift she holds, left-behind, the deck and Map.
  Each item is a glyph and a number, with its words in a tooltip. A rest just taken shows in its middle ("+21") until
  the next step. `map={false}` leaves Map off the run page.
- **The pages** (`client/views.tsx`).
  - `route`: a board whose legal acts are `offDuty` (a Rest's stop, core `choosingAt`) goes to the rest page. Every
    other board goes to the run page.
  - `RestStop`: Rest (with what it heals, a `gains hero.hp` claim and `rest-heal`) and Fix (its words are the map's
    own, "Make 1 card better."). The offer stands beside them.
  - `Reward`: the template's cards and parts, plus the offer.
  - `Shop` (Wheels's cart): cards with their prices, parts for sale (`PartForSale`) and the removal, each price a
    `costs gold` claim. The deck to remove from scrolls when it is too long.
  - The rest are the template's pages: `Fix` (Study), `Ending`, the deck and map drawers, and `over` (a row's
    scene). `over` shows "rested" only over a fight the run went straight into.
  - The offer always stands in a 196 px band at the page's foot. As a side panel it left the map 660 px wide at 1024
    by 768, and the boss overlapped row 9.
  - `fight` is the fight unit's `Fight`, `stage` its `sceneOf` and `keys` its `fightKeys` (on the fight page only).
- `client/behind.ts` is unchanged.

## Defects found, each with its test

| Defect | Fix | Test |
|---|---|---|
| The client template routed a map's Rest to the run page, which drew the map and nothing else. Rest and Fix had no control, so a player stood at the Rest with no way on. | The rest page (`route`, `RestStop`) | `test/rest-seen.test.tsx` "is a page of its own, with rest, fix and the gods' offer each a control". With the route put back, it and the next test fail (checked). |
| After a rest, the template drew the map on the rest page. The shell declares the map on the run page only, so this was `screen.map-undeclared`. | A rest taken goes back to the run page, with the heal in the bar | `test/rest-seen.test.tsx` "is seen in the run bar once taken, and the map stays the page" |
| The template's Shop drew no price on any card, and no part for sale (a `buyRelic` fell to a generic button). | `Price`, `PartForSale`, each with a claim | `test/removal-ends.test.tsx` "says what each thing costs as the engine's step takes it" |
| Seen, not mine: the fight's hand claims "costs 0 energy" for Ask Them, which gives 2 (energy 3 to 5). | none | It fails `test/pages.test.tsx` and `test/frame-claims.test.tsx`. It is the fight unit's `costSays`. |

## Tests

From `yard/`, run `node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/<file>`.

- `test/offer.test.tsx` (new, 5). Each gift and Walk on is its own control beside every other act, at 1440 by 900 and
  1024 by 768, on the reward and on the map. The gifts stand in `GIFTS` order. A gift's price claim matches the step.
  The gods' line for each act is drawn. The run bar counts the debt and shows the gift taken.
- `test/ahead.test.tsx` (rewritten for the map, 6). Every stop and road ahead is drawn, each stop with its kind's word
  in its tooltip. The stops open now are the controls. A hard fight is marked, with its part said. A fight with marks
  draws its party's face over its spot. The whole act is laid inside the page at five sizes (the run page with and
  without the band, and the drawer), with no stop on another and the boss at the far edge, on four seeds.
- `test/rest-seen.test.tsx` (5). The two Rest tests above, the rest's heal claim, and the template's two tests for a
  rest the run went straight on from.
- `test/removal-ends.test.tsx` (3). The template's "Ends your visit", on a shop the pack reaches (not a scripted
  frame). Every act of the Shop is a control, and every price matches the step.
- `test/pages.test.tsx` is kept as it was. Its one failure is the fight's claim in the table above.
- `tsc -p games/only-skating/client` and `-p games/only-skating/client/test` report nothing in my files. The whole
  client suite at 19:10 had 3 failures: `pages`, `frame-claims` (both the fight's claim), and `sweep-sample`
  (572 s, the same claim). `sweep-sample` is not mine.

## For the integrator and the other units

- **Exports beyond the contract.**
  - `RunBar` takes an optional `map`. `Offer` takes an optional `say`, the gods' line. `shape.tsx` needs no change;
    adding `say?` to `OfferProps` would make it part of the contract.
  - Other exports: `BAR_H`, `Debts` (bar.tsx); `godsLine`, `offerParts`, `GODS_INK` (offer.tsx); `ZineMap`,
    `zineGeometry`, `marksOf`, `stopWords` (grid.tsx); `removalEnds`, `scenePictures` (views.tsx).
- **The look's skin.** The pages read `--game-gods` (ultraviolet) and `--game-pencil` (pencil grey), with fallbacks to
  `--focus` and `--line`. Every glyph they draw is in `GLYPHS` or `PARTY_FACES`.
- **Art keys.**
  - `map/act<n>`, drawn by the look in code. It fills the page's width and is cropped in the drawer.
  - `relic/<id>` for parts.
  - The hero's idle (`art.figure("hero", "idle")`), else the `player` stand-in.
- **The frames unit's tags.** In `client/facts.tsx`, the frame `rest-offer` (a Rest's choice) is drawn on the rest
  page, though it is tagged `page:run`. The frame `rest` (after the rest) is drawn on the run page with the heal in
  the bar, though it is tagged `page:rest`. Only the gfx sampler and the sheets read the tag.
- **Gestures.** Every act on these pages is a click on `[data-action-key]`, as in the architect's table.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The map is the game's own drawing, with RunMap's attributes. RunMap's course is copied (ask `T7-map-face`). | The shell's `RunMap` with marks hung under each stop | RunMap draws each stop by its kind's glyph, one size, every road ahead solid. The packet wants each party's face, a larger hard fight and boss, and dotted pencil ahead. `screen.map-shows-ahead` reads either. | `views.tsx` `Run` draws `RunMap` |
| 2 | The act runs left to right, with the boss at the far right edge | RunMap's climb, bottom to top | It is a double page, wider than tall: 10 rows get about 100 px each across and 66 px each up | `zineGeometry`'s `orient` |
| 3 | The offer is a band at the foot of the page, on every page | A panel at the side | A side panel left the map 660 px wide at 1024 by 768, and the boss overlapped the row before it | `views.tsx` `BandOffer` |
| 4 | A rest taken shows in the run bar, and the map stays the page | The template's rest page, a page with one way on, which also drew the map undeclared | WORDS rule 8 (no screen with one choice); `screen.map-undeclared` | `route` and `over` in `views.tsx` |
| 5 | Gifts stand in the game's order of the gifts | The menu's order | The menu's order is the weighing's answer (synthesis 2.5) | `offerParts` |
| 6 | The run page has no Map button | Map on every page | The run page is the map (L60) | `bar.tsx` `map` |

## Asks

- **Filed: `T7-map-face`** (to harness). RunMap should take a game's drawing of a stop, a size by kind and the roads'
  dash by state, or export `useCourse` and its marks, so a game's map keeps the shell's course without a copy. Nothing
  waits on it.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added.

- Taken:
  - LN262, LN317, LN321: the offer.
  - LN263: the debts' tooltip says a landing of 720 lets one go.
  - LN269: each fight is its party's face.
  - LN314: finding 3.
  - LN361: the stop's party and spot are drawn and said before it is chosen.
  - LN372: no picture made.
  - LN266, LN268, LN270, LN274: no name, notice or look of another game's on the pages.
- The rest are other units' or other stages' rows.

## Open

- RunMap's course, marks and lifted stop are copied in `client/grid.tsx` until `T7-map-face` is answered.
- The fight's "costs 0 energy" claim on Ask Them fails `pages.test` and `frame-claims` (the fight unit's).

## Left

- No browser has drawn these pages yet. Units do not run `pnpm gfx` (one browser slot), so the integrator's gfx run
  and the screens tool are their first look at the grid's sizes.
- No can in the bar (ask `T3-cans`).
