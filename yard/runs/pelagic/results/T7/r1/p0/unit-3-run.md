# T7 r1 p0, unit-3-run: the run

Lane: graphics. Paths (all under `yard/games/pelagic/client/`): `views.tsx`, `grid.tsx`, `bar.tsx`, `behind.ts`
(kept as it was), `test/run.test.tsx` (new), `test/ahead.test.tsx` and `test/rest-seen.test.tsx` (rewritten),
`test/pages.test.tsx` (kept as it was).

## What the unit builds

- `route(m)`: where each place of a run is drawn.
  - A fight is the fight page.
  - A card reward is the reward page. A Treasure's keepsakes (`prizeRelic`) are service `treasure`.
  - The cleaners (core's fence) are service `fence`.
  - The board is the run page, except at a stop that is being chosen at. A Rest (`either`) is the rest page, and so is
    its practice (`study`). An Unknown (`prize`) is service `unknown`.
  - The end of a run is the ending page.
- `viewsOf(dress)`: these pages, the drawers (`gang`, `map`, `keepsakes`), a scene or the ending's pictures over a page
  (`scene:<n>`, `ending:<n>`), the fight's stage (`sceneOf`) and its keys (`fightKeys`). The stop pages are imported
  from `stops.tsx` and `shop.tsx`. The template's stop pages and dig grid are gone.
- The run page (B5.27) shows the act's map running down the slope toward the whale, over the slope's picture
  (`ART.slope(act)`). It uses the shell's RunMap and shows:
  - the way taken, the stops open now, the ways shut, and every stop ahead with its kind's mark and word;
  - a harder fight's pay in its tooltip.
- Around the map:
  - On a desk, a key to the marks stands beside the map. The Gang strip (basic sources and the button) is under it.
  - On a phone, the map scrolls down in its own box. The key is at the map's foot. The box opens on the stops open now,
    and every row is a finger apart.
- `layerOf(m)`: the stops taken, the stops open now (each with its `travel` key), and the act's map.
- `RunBar`: health, the catch (`data-value-of="gold"`), the keepsakes and the kit on the left. The depth's name, The
  Gang and the map on the right.
  - Each keepsake is shown as its own picture, never as a count (LN2016).
  - When a phone's bar has no room for them all, it shows as many as fit, and a control opens the keepsakes drawer,
    which lists every one.
  - The kit is shown as its word, "Kit". Its tooltip is the pack's line naming each piece.
- The ending, won or lost: one picture (`bg.bottom.nursery` when won, `bg.bottom.ribs` when lost, with no words). Under
  it, the run's summary (depth, health, catch, keepsakes) and TITLE. When the content gives a won run's ending
  pictures, they play over the page first.

## Checks it answers

`screen.map-shows-ahead`, `screen.harder-way` and `screen.money-always-shown` on the run page and on the bar that the
fight, reward, rest and stop pages draw. It also answers LN2016 for the keepsakes and B5.27.

## Tests

From `yard/`: `node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/run.test.tsx test/ahead.test.tsx test/rest-seen.test.tsx`.
All 13 tests pass in the lane. Each test plays the pack's own run with the greedy player and reads what the content
declares:
- the kinds of stop and their words;
- the elite tier;
- every keepsake;
- the pay of a stop.

I checked that the tests catch real faults. I broke my code in seven ways, one at a time, and a test failed each time:
- a Rest routed to the run page;
- a map that never scrolls;
- the keepsakes shown as a count;
- no catch on the ending;
- open stops left out of the layer;
- a phone bar that does not fit its keepsakes;
- the kit left off the bar.

tsc finds no error in my files under `games/pelagic/client` or under its `test/tsconfig.json`. The errors that remain
are in `beats.tsx`, `facts.tsx`, `dress.tsx`, `index.tsx` and `table.tsx`, which are other units' files.

`test/pages.test.tsx` (the template's sweep, unchanged) fails as it loads: `facts.tsx` `truth` calls an undefined
function. `facts.tsx` belongs to the frames unit.

## For the integrator

- My pages ask for these art keys: `map/act<n>`, `bg.bottom.nursery`, `bg.bottom.ribs` and `relic/<id>`.
- The bar uses the glyphs health, catch, depth, gang, map and keepsake. The map uses `stop-<kind>`. GLYPHS has no kit
  mark, so the kit is shown as its word. Using another thing's mark would give one mark two meanings (LN2088).
- The bar's and run page's words are in `bar.tsx` `SAY`. The words unit may fold them into `WORDS`.
- The phone bar's room is estimated from its parts' smallest sizes (`bar.tsx` `BAR_REST`). It has not been measured in
  a browser, and `screen.phone-fits` in the gate is the first real reading.
- The shell's `BarItem` has a prop named `valueOf`. TypeScript reads the missing prop as `Object.prototype.valueOf`, so
  an item with no value passes `valueOf={undefined}`.

## Asks filed

- `T7-kit-held` (gameplay): the kit's pieces as data, so the bar shows each as its own picture (LN2016).
- `T7-run-terms` (gameplay): wiki terms for health, the depths, a fight, a hard fight, the boss and the map. The bar
  items and stops then carry `data-thing` (LN2064a).
- `T7-stop-thing` (harness): RunMap writes `data-thing` on each stop.
- `T7-ending` (gameplay): the last act's ending pictures (the bible's `a3-end`) in the content.

## Done

- The routing.
- The run page and the map drawer.
- The bar, the keepsakes drawer and the kit.
- The ending either way.
- The three tests.
- The four asks.

## Open

- The kit is shown as its word, with its pieces named in a tooltip, until `T7-kit-held` gives each piece as data.
- The health, depth and map items and the map's stops carry no `data-thing` until `T7-run-terms` and `T7-stop-thing`
  are answered.
- A won run shows one picture and no ending pictures until `T7-ending` is answered.
- The phone bar's room is an estimate. The gate's `screen.phone-fits` is its first check in a browser.
- `test/pages.test.tsx` fails in `facts.tsx`, which belongs to the frames unit.
