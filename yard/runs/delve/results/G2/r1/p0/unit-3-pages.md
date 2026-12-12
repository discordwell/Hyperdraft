# G2 r1 p0, unit-3-pages: the pages between fights

Lane `yard-trunk-lanes/words` (graphics, delve). Paths written, all under `yard/games/delve/client/`: `views.tsx`,
`grid.tsx`, `test/run-page.test.tsx`, `test/map-run.test.tsx`, `test/between.test.tsx` (new). `test/one-way.test.tsx`
needed no change. Notes: `run/notes/G2-r1p0-unit-3-pages.md`. Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-3-pages/`.

## What was done

**The run page** (B5.27-run-page, L60, L20, LN22, LN46, B5.24):
- The act's map is drawn down from the house: the first row at the top, the boss at the foot (`grid.tsx downward`).
  The shell's RunMap lays a map out as a climb, so the map read as a climb out of the ground to a boss standing over the
  house. Ask G2-map-down.
- Where Wren stands is her own picture beside her stop, her name in its tooltip (`HereMark`). Her name had been drawn in
  the focus ink at 1:1 contrast.
- The shell's key stands on a ledge of the act's rock, so its words read on the section.
- The run line moved into the place name's tooltip. The forge tiles carry no card name: the card's glyph, the tier it
  goes to and its ore. The name and the new words are the tile's tooltip, and the raised face is its peek.
- Words at rest on `run` and `run-elite`: 17, down from 31 (budget 24). Faintest text 6.9:1, from 1:1 (floor 2.5).

**The forge** (Crafting table, The anvil, Smithing):
- It lists every raise the deck could take here, in the module's order.
  - Raises the ore reaches are controls with their keys.
  - Raises short of ore are greyed and are no control. Their tooltip says how much ore is missing.
  - The list is the module's own `forgeMenu`, asked with ore enough (`forgeRaises`), so the page keeps no rule of its own.
- A raise to roots-metal is ringed in that metal's ink and says it is the top of the ladder.
- Every tile stands in `Peekable`.

**The rest** is the house's bunk (`HOUSE_ART`). It shows what the bunk gave back, Keld's forge, and the ways on from it
as controls of their own (`grid.tsx WaysOn`, the harder way marked with its ore). It draws no map, which fixes
`screen.map-undeclared` on `rest` at every size. Words at rest: 5.

**The reward:**
- Every card offered stands in `Peekable`.
- A keepsake offer that the engine lets be left (`leaveRelic`) has a Skip with a tooltip. A boss's three cannot be left
  yet: ask G2-relic-none.
- Under the run's introduction, the first choice's heading and next fight keep their room and are not drawn.
  `intro-2` and `intro-3` now pass their budget.

**The trader and the drawers:** every card stands in `Peekable`. A drawer draws no mark for a card shuffled in (B5.15).

**The ending:**
- While the run's last pictures play, the page under them draws no words. `ending-panels` is now 18 words (budget 20),
  down from 33.
- A lost run names the fight Wren fell in (its stop's glyph and name) and how deep she got (act and row). It is drawn
  over the place she fell.
- A won run, past its pictures, shows the run's counts (`runCounts`, a null count not drawn), then Credits
  (`CONTROL.credits`), then the credits (`Local.credits`), then the title. Back to the title stands on each page.

**`screen.scene-shown` on `seam`:** the cause was the facts, not `Played` or `sceneRect`. `facts.tsx` stated only the
row's scenes while the page plays the act's closing first. The frames unit now states the seam in `facts.tsx`.
`between.test.tsx` holds that the facts state every line of every picture the page plays over a seam and a row.

## Verification

- `tsc` is clean on the client and on its tests.
- My four test files: 64 pass.
- The whole client suite: 492 pass. Two `rendered.test.tsx` tests were red while neighbours' files were half-written.
  Both pass when run again alone.
- `pnpm gfx --game delve --id ...` drew run, run-elite, rest, intro-2, intro-3, ending-panels, seam, reward, opening,
  trader and ending-lost at the grid sizes: 0 failing.
- A probe ran the check functions over those facts (`scratch/.../probe.ts`): no map or scene faults, and the faintest
  text is 6.9:1. I looked at the pictures of run-elite, rest, reward and ending-lost.
- Regression tests, each failing without its fix (`between.test.tsx` unless named):
  - "draws the house and no map: no stop and no path of one"
  - "states every line of every picture the page plays over a seam and a row"
  - "stands the map's key on a ledge of the act's own rock"
  - "stands the act's first row at the top and its boss at the foot"
  - "keeps its heading and its next fight's room under the intro, unseen"
  - "draws no words under the pictures it plays"
  - run-page.test.tsx "marks the stop Wren stands on with her picture, her name its tooltip, and no word"
- No test in a file I do not own fails on my change.

## Asks filed

| Id | To | About |
|---|---|---|
| G2-map-key | harness | RunMap's key of the kinds under every map. The screen list says "no legend", and its 7 words are the largest part of the run page's 17. |
| G2-map-down | harness | RunMap lays a map out as a climb. Delve digs down; the client re-counts the rows until RunMap takes a direction. |
| G2-relic-none | harness | `leaveRelic` is legal on a prize alone, so a boss's three keepsakes have no "or none". |

## Decisions

1. **The rest shows its ways on off the map.** Overrule by asking the shell to declare the map on the rest page; the
   rest then draws `ActMap`.
   - Not chosen: the rest drawn as the run page, which is what failed the gate.
   - Not chosen: a one-press "go on" to the map, which is a page with one choice and leaves the travels without controls.
   - Why: the shell declares the act's map on the run page alone (`hooks.ts`), and every legal action needs a control.
2. **The map is turned downward in the client** by handing RunMap each stop's row counted from the act's last. Overrule
   by deleting `downward` from `grid.tsx`.
   - The declared map keeps the engine's rows. RunMap reads a stop's row for its layout alone.
   - Why: on the section the map read upside down.
3. **The forge's card names are tooltips.** The tile's glyph and the peek say which card it is. Overrule by putting
   `c.name` back in `TileBody`.
   - Why: the names were six of the run page's 31 words.
4. **The credits read "Made with Claude." and "Thank you for playing."** under the game's title (`views.tsx CREDITS`).
   The repository is public, so no person is named. Overrule by editing `CREDITS`.

## Done, and open

**Done:**
- Every item of the architect's `pages` list.
- The three gate faults placed on this unit: map-shows-ahead on `rest`, text-contrast on `run` and `run-elite`, and
  scene-shown on `seam` (found in the facts, mended by the frames unit, held by my test).
- The word budgets of `run`, `run-elite`, `rest`, the opening under the intro, and `ending-panels`.

**Open:**
- The map's key keeps 7 words at rest until G2-map-key.
- A boss's keepsakes cannot be left until G2-relic-none.
- The map's turn lives in the client until G2-map-down.

**Left (another unit's, or waiting on an ask):**
- The keepsake frames need the fixtures unit's `offerKeepsakes`.
- The won summary draws fights, harder fights and ore dug once G2-run-counts and G2-dug-count land.
- The act's build at the house waits on G2-house.
- The whole-game loop, the resize sweep and the gate are the integrator's.
- The lookers' use by mouse is the next part's.
