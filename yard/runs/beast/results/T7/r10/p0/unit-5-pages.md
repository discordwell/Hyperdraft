# T7 r10 p0: unit-5-pages (the pages unit)

The pages between fights, on the cage, in the graphics lane. My changes there are uncommitted. Files are named from the
lane's root.

## What I did

**Ported from round 1** (`d6710594b`), the client the owner played. None of these pages held any part of the pen
except the tin of chalk's ink, so they carry as they were (LN192):

- `yard/games/beast/client/views.tsx`
- `yard/games/beast/client/grid.tsx`
- `yard/games/beast/client/behind.ts`

What carries: the run on the Site's plan, with the plan's sheet, its corridors, its key and the course he plots (LN21
to LN23, B5.27). The marks of a room walked past use the game's own glyphs (`MARKS`; LN40). Each stop's kind is seen
ahead, and a Hard room shows its trophy before it is taken (LN22, L20, B5.24-harder-shown, LN127). Also carried: the
reward with a trophy offered, the Stores, Nan's shop, Ruth's page, the ending won or lost, the deck and map drawers, a
scene over the page, prize money in the bar (LN294), and the forfeit owed. The pen's chalk ink now comes from
`skin.tsx` `CHALK`.

**New with the trunk's pack and the cage:**

- **The Rest room is one stop of either kind** (LN125, LN126). While he stands in it and has not chosen, the run page
  draws a row over the plan, "Sleep +21" or "Make a card better", and no room is open (`choiceParts`). The heal is the
  board's `restHeals`, drawn under the facts' `rest-heal`.
  - Ruth's page shows BACK while no card is made better (`StudyView.back`). BACK goes back to the choice.
  - Ahead, the room says both things it offers: "Sleep, and heal up to 21, or Ruth makes one of your cards better".
- **Nan's three things**, the run's first choice, are headed with the game's words: "Nan has kept these for sixty
  years. Take one:" (`RewardView.opening`).
- **His block between fights** (synthesis 5 and 12.3; LN171, LN181). An index card at the plan's right shows each cell:
  - its heads behind its door (`cell-heads:<i>`);
  - its days under it as his chalk tally, with the number (`cell-days:<i>`).

  A cell's hover says who is in it, how many days, what adds a day, and that the days change nothing in a fight. "Cells
  N" is in the bar on every page between fights, read against the facts' `cells` on the run page. No day is drawn on a
  fight: the card stands only on the run page, never in the map drawer.
- **Nan's shop** (LN169 (1), LN185 (2)). She keeps Put Up Bars, Duck and Hello, Everybody!.
  - In the take-out row each kept card is greyed and says why behind a hover: for Duck, "every deck needs a way to calm
    a thing that's too scared".
  - One line beside "Your deck" says the same at rest.
  - The take-out says "Ends your visit" where it would end the visit (the template's `removalEnds`, ask
    T5-shop-remove-ends).
  - Both lines stand beside rows that were already there, so the deck row keeps round 1's room.
- **A Rest the run went straight on from** stands over the page it came to, as the template's `RestedOver` does (ask
  T7-rest-seen). The run page draws its own heal chip, as round 1's did.
- **The ending** says what the run locked up from the block: "Locked up: 6, in 3 cells". It no longer parses
  `run.carried`.
- **`TAKE_OUT`** is exported from `views.tsx`. The shape's `DROP` lost round 1's `takeOut`. The fight unit's
  `gestures.tsx` now drags a removal onto it.

## Tests

All pass. Run from `yard/`:
`node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/<file>`.

| File | Tests | What changed |
|---|---|---|
| `test/run-pages.test.tsx` | 49 | Round 1's, ported less the pen |
| `test/ahead.test.tsx` | 3 | The template's test, which reads a lead board, read on the plan |
| `test/pages.test.tsx` | 3 | The template's, unchanged |
| `test/removal-ends.test.tsx` | 1 | The template's, with the shop reached by play, not a frame id |

New tests in `run-pages.test.tsx`:

- the Rest room's choice and BACK;
- his block: drawn, said, fitted at every size of the grid, and absent off the run page;
- Nan's three things;
- the kept cards: the run is played to a shop (LN169 (1));
- the rested over.

`tsc` is clean on my files, in both the client project and the test project. The engine unit's `rest-seen.test.tsx`
and the template's `tips.test.tsx` also pass against these views.

**One regression** comes from porting round 1. Round 1's sentence for a stop of either kind swapped the wrong "and" for
"or". It read "sleep, or heal up to 21 and make one of your cards better", because round 1's plan never had such a
stop. Two tests fail without the fix: "says each thing it offers once" and "says what each stop ahead holds and pays".

## Kept, and why

- **The plan.** The plan is still the client's own drawing (`SitePlan`), not the shell's `RunMap` with inks. The
  architect's text names `RunMap`, but round 3 made this decision, rounds 4 to 9 kept it, and LN192 says the look
  stands. See decision 1.
- **`behind.ts`.** It is round 1's file, not the template's. Round 1 adds the named flag of a Hard room walked past,
  which no fight reads yet, and the `moreAhead` and `behindTip` regressions. `fight.tsx` and `facts.tsx` import them.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The plan stays the client's own drawing | The shell's `RunMap` with the plan's inks (the architect's text) | LN192; round 3's decision, kept through round 9; the gate passed it | In `views.tsx` `Plan`, draw `RunMap` with the plan's inks |
| 2 | A Rest the run went straight on from stands over the next page (`RestedOver`). Round 1's chip on the reward and the shop is gone | Round 1's `RestedNote` chip on each page | The harness's answer to beast's own ask T7-rest-seen; `test/rest-seen.test.tsx` holds it | Make `overOf` return null and draw `RestedNote` (`fight.tsx`) on the reward and the shop |
| 3 | The Rest room's choice is a row of two buttons over the plan | Buttons drawn on the room itself | Room on the sheet is tight at 1024 by 768, and buttons there would cover the stops ahead that `screen.map-shows-ahead` reads | Move `Choice` into `SitePlan` beside his room |
| 4 | His block is a card at the plan's right on the run page, plus a count in the bar. Days are drawn as a tally up to 10 and as a number beyond | Days in the bar's hover only | Synthesis 5: "Days are drawn on the block between fights and on the run line" | Drop `BlockCard` from `SitePlan` |
| 5 | A cell's hover says its days "change nothing in a fight" | Say only what adds a day | LN171: a player can say what the tally does; synthesis 5: days pay nothing (L76) | Drop the last sentence of `cellTip` |
| 6 | A kept card says why behind its hover, and one line says it at rest | The hover alone | LN169 (1): "say on the shop page why Duck is not on the take-out list" | Remove `KEPT_LINE` |

## Asks

None filed. One request for the shape, which the integrator may make: `DROP.takeOut`. `gestures.tsx` reads
`views.tsx` `TAKE_OUT` for now. `rest-heal` is a field name that the frames unit and I both use and that `VALUE` does
not list.

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It had 115 rows every time. My result
lists each row.

- **Taken:**
  - LN21, LN22, LN23 and LN40: the plan;
  - LN124: the words, with the plan's own inks under decision 1;
  - LN125, LN126 and LN127: the Rest room's choice and the Hard room's pay;
  - LN169 (1) and LN185 (2): the shop's kept cards, with a test that plays to a shop;
  - LN171 and LN181: the days are drawn off the fight and their hover says what they do.
- **Not mine:** every other row. Each is another unit's or another stage's.

## Done and open

Done:

- views, grid and behind are ported onto the cage, with the Rest choice, Nan's three things, his block, the kept
  cards, the removal's end of visit and the rested over;
- four test files are green;
- the round 1 either-sentence bug is fixed, with its regression tests.

Open:

- Nothing of mine is failing.
- No browser has drawn the new parts yet: the block card, the choice row and the shop's lines. They are checked as
  markup and by arithmetic at the grid's sizes. The integrator's `pnpm gfx` and the lookers see them first.

Left:

- The integrator's steps: the build, `pnpm gfx` and `gfx:input`, the gate, and the cold read of the new words ("Sleep",
  "Make a card better", "Locked up", the kept line, a cell's hover).
- Moving `TAKE_OUT` into the shape, if the integrator wants it there.
