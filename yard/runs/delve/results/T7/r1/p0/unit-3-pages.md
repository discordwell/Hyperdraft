# T7 r1 p0: unit-3-pages

The pages unit of delve's slice, to the architect's contract (`games/delve/client/shape.tsx`). Lane: graphics
(`yard-trunk-lanes/graphics`). My changes are uncommitted. Paths are from the lane's `yard/` folder.

## What was done

- **`games/delve/client/grid.tsx`**: the run layer (`layerOf`, `dugOf`, `cellsOf`, `DigGrid`).
  - The act's layer is a grid of the look's blocks (`look.block`), one row a day of the act (`economy.daysPerAct`, 6).
    The cold open is the top row. The rows dug follow, then the row to dig, then solid ground. The boss's cell is in the
    middle of the bottom row. It is a picture with a tooltip ("The Great Tor waits here."), not a control.
  - Each `follow` is a fight cell, or an elite cell for an elite lead. Its tooltip is the lead's title and its foes as a
    person says them ("Two Starving Wolves, then one more."). `walkBeat` is the "Dig on" cell, and its tooltip names the
    street fight it plays. `noDaysOff` means no rest cell and no find cell.
  - The layer holds this act's rows only. On day `d` the last `d - 2` rows the slice kept are this act's. The template
    took `day - 1` rows from the end of the list, which on Act 2's first board day drew the last cell dug in Act 1
    (regression test below).
  - The cells come from the presented page's own legal actions (`DelveObs.legal`). A cell stays drawn while the step
    that took it plays.
  - Ground the light does not reach is the block printed faint over the night's ground, never grey (LN9).
- **`games/delve/client/bar.tsx`**: `TopBar` on every page. The fight unit places it on the fight (`fight.tsx`).
  - It shows Wren's health, the ore carried by metal and the deck (`CONTROL.deck` opens the drawer). Each item is a
    glyph and a number with a tooltip.
  - Ore is `DelveObs.ore` by metal. Each nugget is in its metal's ink from the skin (`--game-ink-azure`, `-rose-light`,
    `-gem-light`). With no ore in the pack, the bar shows this act's seam metal at 0. The frames unit's `truth` gives
    that field.
  - Gold is left off (decision 1).
- **`games/delve/client/views.tsx`**: `views` and `route`.
  - `run`: the place's name, "Choose where to dig.", the grid, and the forge beside it (`BoardView.hub`).
  - `reward`: "Take a card for your deck.", the three cards, Skip, and the forge (`RewardView.hub`). Taking a raise
    keeps the card choice open.
  - `ending`: "You dug the sun back up." or "The night goes on.", and "Back to the title".
  - `deck` drawer: every card of the run, two to a row.
  - `rest: null`, `services: {}`, `over: () => null`, `stage: sceneOf`, `layer: layerOf`, `fight: Fight`. `keys` is
    `fightKeys` on the fight route.
  - Every card is drawn with the fight unit's face (`table.tsx` `faceOf`), so the game has one card face: width as
    blocks and the tier on the face, the card's sentence as its tooltip.
  - Each forge offer is a tile: the card's glyph and name, the tier it goes to, and the price as an ore nugget and a
    number. Its tooltip is "Forge Pick to bluesilver" and "It will read: <the card's words a tier up>".
  - The forge has a fixed column count on each page (2 beside the grid, 5 on the reward), and its height follows the
    window. A resize never moves a tile to another row (B5.13).
  - Any legal action that no part of a page draws gets a plain button with the engine's name (`Leftover`). On the run
    and reward pages of two greedy runs there were none.
- **`games/delve/client/test/pages.test.tsx`**: 7 tests.
- **Ask `T5-client-forge`** is answered with `pnpm yard ask`. It cites the fight unit's intent flags and card faces.

## Verification

- `tsc -p games/delve/client`: no error in my four files, typed against the other units' real exports. The other
  errors in the run are in `art.tsx`, `course.tsx`, `fight.tsx` and `table.tsx`, plus node types that a test pulls in.
- **Tests: 7 of 7 pass, but only in a scratch copy of the client.** In the lane they cannot run yet (Open 1). The
  regression test "holds this act's rows only" fails when `layerOf` uses the template's `day - 1` rows.
- **Every legal action has one control.** In the scratch copy, the real client went through the shell's `Store` on a
  greedy player's keys (`loops/player.ts` `enginePlayer`, seeds 1 and 2). That covered 25 run pages, 24 reward pages
  and 2 endings, through Act 3. On each page, every legal key had exactly one enabled control. The deck drawer drew
  every card.
- **Screenshots.** I built the lane's client into my scratch folder, not into `packages/shell/dist`. I photographed the
  reward with the forge, the run layer in Acts 1 and 2, the ending and the deck drawer, at 1024x768 and 1440x900. No
  page errors. In the shots, nothing is cut, names wrap to two lines inside their tiles, and the grid and forge fit at
  1024x768.
- The shell's colour lint (`packages/shell/test/theme.test.ts`), copy test and wiring test pass.

## For the integrator

- **`vitest.config.ts` needs React aliased** before any test that imports a page can run (Open 1). What worked in
  scratch:
  ```ts
  import { join } from "node:path";
  const SHELL = join(import.meta.dirname, "../../../packages/shell/node_modules");
  // in defineConfig:
  resolve: { alias: [{ find: /^(react|react-dom)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
  ```
- My pages import `faceOf` and `playedGame` from `table.tsx`. They are the fight unit's exports and are not in the
  contract's table. A change to either signature breaks `views.tsx` and `bar.tsx`.
- The forge tile reads the card's uid from the key (`raise:<uid>`) and the price from the words ("3 bluesilver ore") of
  `course/forge.ts`. If those words change, the tile falls back to a button with the hub's name, which carries `#uid`.
  The test "reads every forge offer as a card of the deck with a price in ore" catches that.
- The boss's cell uses the `elite` glyph. A glyph of its own needs `boss` added to `GLYPHS` in `shape.tsx` and drawn in
  `glyphs.tsx`.
- Words at rest on my pages, against the frames unit's budgets: run is about 18 words (budget 24), reward about 19
  (30), ending 8 or 10 (20). Each forge offer adds its card's name, so a deck with 10 or more forge offers can pass the
  run page's 24.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Gold is not on the bar | Show gold, as the architect listed it | LN28: gold has no use yet (350 to 550 unspent a run). WORDS.md rule 5: a number the player cannot use is a question with no answer | Add a `BarItem` for `VALUE.gold` in `bar.tsx` `TopBar` |
| Cards on the reward and in the drawer use the fight's face (`faceOf`) | The card's sentence on the face, with width and tier marks under it | One card face across the game; `faceOf` already shows width and tier | Build faces in `views.tsx` `OfferedCard` and `DeckCard` |
| Forge offers are tiles (name, tier, price), and the new words are the tooltip | Each offer drawn as a card face | At 96 px wide a card cut the forge's long words. Tiles fit 10 or more offers at 1024x768 | Draw `faceOf` faces in `ForgeButton` |
| The run page draws the whole act's layer, the boss's cell at the bottom, and this act's rows only | The template's last two rows dug | Story 6.1: "the boss waits in the bottom row's middle cell"; the template drew Act 1's cells in Act 2 | Cut `DigGrid` to the last rows |
| The ending says "You dug the sun back up." or "The night goes on." | WON or LOST | It repeats the hook's words, which the title page shows | Edit `views.tsx` `Ending` |
| With no ore in the pack, the bar shows this act's seam metal at 0 | Hide ore until some is carried | The first fight shows what a seam pays in | Return `[]` from `bar.tsx` `oreShown` when nothing is held |

## Open

1. In the lane, `test/pages.test.tsx` fails on `react/jsx-dev-runtime`. The client's `vitest.config.ts` (the
   architect's file) cannot resolve React for a test that imports a page. The fix is under "For the integrator".
2. The names the engine gives the reward's actions carry ids: "take Sledge+", "Forge Mattock #3 to bluesilver (3
   bluesilver ore)". They come from protocol `actionNames` through `engine.tsx` `name`. They reach every control's
   `aria-label` and the live region (WORDS.md rule 7). That path is the engine unit's, so I did not change it.
3. My pages have not been through `pnpm gfx`, `gfx:input` or the gate on the joined build. Clipping, text size and the
   resize sweep are proven only by the shots and layout arithmetic above.

## Left

- Recipe steps 5 to 9 and the stage's gate are the integrator's.
- The story's own run layer (the tunnels, the Hanging House, food, noise billed per act) is A1's (LN28). The grid draws
  the chassis's board until then.
- A `boss` glyph, if wanted (a `shape.tsx` change).

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **Taken**:
  - **LN4, LN16**: the run layer is a dig grid of the look's carved blocks. A dug cell is a block taken out.
  - **LN7**: every name on my pages is the game's own: places, cases, foes, metals.
  - **LN9**: unread ground is the block printed faint over the night's ink, never grey. No figure on my pages.
  - **LN17**: everything is built on the harness's shell and its contract.
  - **LN27, LN31 (2)**: T5-client-forge answered.
  - **LN28**: the forge after every fight won and on the board, the ore on the run bar, and gold left off while it has
    no use.
  - **LN31 (3)**: on my pages, a card's width is on its face, and none of the first game's words appear (no lead, case
    or day off).
  - **LN33**: my pages' smallest text is the shell's `small` class.
  - **LN34**: every string on my pages is held to WORDS.md: plain sentences, few words, no id.
- **Not mine**:
  - LN1, LN2, LN3, LN10, LN19, LN20, LN23: the stages that chose the game and its mechanic.
  - LN5: motion.
  - LN6, LN11: research.
  - LN8, LN12, LN13, LN14: the story stage.
  - LN15, LN18, LN22: the style stage and the art run.
  - LN21: stops.
  - LN24, LN26: T4.
  - LN25: the engine's `marks` and `opening`.
  - LN29, LN30: A2 and A3.
  - LN31 (1): the packet unit.
  - LN32, LN35: T5.
