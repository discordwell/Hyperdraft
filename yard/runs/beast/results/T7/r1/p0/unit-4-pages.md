# T7 r1 p0: unit-4-pages

The `pages` unit of the architect's plan: beast's pages between fights and the run on the Site's plan. Lane:
`yard-trunk-lanes/graphics`, uncommitted. Paths are from the lane's `yard/` folder.

## What was done

**Files (my paths only):** `games/beast/client/views.tsx`, `games/beast/client/grid.tsx`, `games/beast/client/behind.ts`,
`games/beast/client/test/pages.test.tsx`.

- **The run on the Site's plan (LN21, LN22, LN23, B5.27).** `grid.tsx` `SitePlan` draws the plan as the kept style's run
  screen (`art-runs/yard-beast/style/gloss/screens/4-the-run`):
  - the sheet in slate-blue print on pale paper, rows 0 to 12 and columns A to G, his block's guard post at row 0, the
    title block, four pins;
  - a room for every stop, with the guards' mark of its kind (`mapGlyphs`, all in `GLYPHS`); the named spine rooms (the
    middle room, the last guard post) are wide;
  - corridors tinted pale blue, the way taken in his chalk, one chalk tally on each room cleared;
  - the rooms open now under the lemon highlighter, the rooms out of reach washed grey with a chalk bar on each one
    walked past;
  - his face pinned where he stands, the course he plots in chalk dashes (a press on a room ahead), and the key on an
    index card.
- **The plan keeps RunMap's page contract.** Each stop has `data-stop` and `data-stop-kind`, with its kind's word in its
  label and tooltip. Each path has `data-path`, and each mark has `data-stop-mark`. The sheet's lettering is a picture
  drawn in code, so it adds nothing to the page's words.
- **Each stop's words are the game's own.** Examples: "Hard fight: win a trophy and a card", "Fight: win a card",
  "Stores: a trophy, with no fight", "Rest: sleep, and heal up to 21", "Read: make one of your cards better", "Boss: the
  last fight; win it and the run is won".
- **An Unknown room says what one may hold.** Its tooltip reads "a fight with one or two things in it; you find out which
  when you get there". The numbers come from the content's Unknown rooms (M9's client half).
- **A Hard room walked past is marked with his chalk arrow and counted in the bar** ("2 loose ahead"). This is
  `behind.ts`: a flag the game names for the player counts as left behind even though no fight of Act 1 reads it yet.
  The template's rule marked nothing here.
- **The pages:**
  - the run bar: health, prize money, trophies, deck, the hard rooms walked past, the plan; under the dress;
  - the card reward;
  - a trophy offered: a Hard fight's, and a Stores room's with LEAVE IT;
  - Nan's shop: cards and trophies with prices, the deck to take a card out sized to fit, LEAVE;
  - Ruth's page;
  - the ending, in the story's words, with his block's line ("15 cells");
  - the deck and plan drawers;
  - a scene over the page (LN40, kept).
- **Every legal action has one control.** `rewardParts`, `shopParts` and `studyParts` give each action its own control.
  Any action left over gets a plain button.
- **A Rest is drawn on the run page ("+21" over the plan), not on a page of its own.** The shell declares the plan's
  map on the run page alone (`hooks.ts` `facts`), so a rest page that drew the rooms would fail
  `screen.map-undeclared`. `Views.rest` is null.
- **Card faces** use the fight unit's `table.tsx` `faceOf`, so a card looks the same in the hand, the reward and the
  shop. A face drawn under 120 wide leaves its Loud number to its text and stands taller, so its name and text fit.

## Verification

- `tsc -p games/beast/client` and `tsc -p games/beast/client/test` are clean, for the whole client as it stood at my
  last run.
- My tests: `test/pages.test.tsx`, 15 passing. Every client test file: 9 files, 157 tests passing.
- Regression tests that fail without their fix:
  - "marks a Hard room walked past …": proven failing with the template's rule put back;
  - "shows a Rest just slept on the run page …";
  - "lays every room of the plan on the sheet …";
  - "gives every legal action of the shop a control …";
  - "says what each stop ahead holds and pays in the game's words, with the core's numbers".
- The colour lint (`packages/shell/test/theme.test.ts`) names none of my files.
- I built the client into my scratch (`vite build --outDir`) and served it on port 4977, which is now stopped. I loaded
  the frames unit's scripted frames through the shell's hooks and photographed:
  - `run-1a`, `run-6a` (`compose:run`), `run-8c`, `run-10a`, `rest`, `reward`, `stores`, `reward-trophy`, `shop`,
    `read`, `ending-won`, `ending-lost`, `fight-map`;
  - at 1024x768, 1280x720 and 1440x900.
- The golden rule, checked in the page at all five grid sizes on six frames, map drawer included: every stop and path
  ahead is drawn in view with its kind and its word, and every mark is drawn in view. No faults.
- By mouse: a room ahead plots and unplots, an open Hard room's tooltip shows its pay, and a click on an open room
  travels. No page errors.
- Shots: the scratch folder's `shots/`
  (`yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-4-pages/shots/`).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The plan is drawn in `grid.tsx` (`SitePlan`), not with the shell's RunMap | RunMap over `ART.plan(act)`, as the architect wrote | RunMap draws the way taken and the paths ahead in one ink, and the open rooms and the course in another, all under a dark veil (ask T7-plan-inks). The kept run screen (L57) is print on pale paper with chalk and a highlighter, which RunMap cannot draw. The golden rule passes at all five sizes. | In `views.tsx` `Plan`, draw `RunMap` with `glyphs={mapGlyphs()}` `marks={MARKS}` `backdrop={ART.plan(act)}` |
| The sheet (grid labels, title block, pins) is drawn here, so its rows line up with the rooms; the look unit's `map/act1` is not drawn | Stand the rooms on the look unit's `map/act1` | Nothing ties the rooms to the rows the look unit draws, so they would not line up | Draw `Art artKey={ART.plan(act)}` in `SitePlan` in place of `sheetSvg`, with the look unit's sheet drawn to `sheetOf`'s grid |
| A Hard room walked past is marked and counted, though no fight of Act 1 reads its flag | The template's rule: only a flag a fight reads | Packet section 4 asks for a chalk arrow and the bar's count. The flag's own meaning says the thing is loose ahead. The fight that reads it is A4's (ask T5-walked-hard). | Drop the `named` branch in `behind.ts` `behindOf` |
| A Rest is drawn on the run page | A rest page of its own | The shell declares the map on the run page only; a rest page that drew the rooms would fail `screen.map-undeclared` | Ask the harness to declare the map on the rest page, then route to `rest` |
| The ending's block is the pen's own line ("15 cells, one at a hundred days") | Each caged thing behind its door, as the parity sheet says | The observation does not hold the block by thing (`run.mech` is not in `Observation`) | Add the block to `BeastObs` (shape.tsx, engine unit), then draw it in `Caged` |

## Asks filed

- **T7-harder-pay-words** (to harness). `screen.harder-way` reads a pay's words through `payWords`, which never counts
  a relic. Beast's Hard room pays a trophy and a card, and beast pays no gold. So every page with a Hard room beside a
  plain one fails `screen.harder-pay-undrawn`, whatever the page draws. The gate cannot pass until this is answered.
- **T7-stop-line** (to harness). A stop's tooltip line runs its name into its mark's words: "The Hall Monitor Walked
  past." This is the shell's `RunMap`; my `SitePlan` has the same line.
- **T7-plan-inks** (to harness). RunMap's inks cannot be set part by part.
- **T7-post-word** (to gameplay, A1). The kind `post` is worded "Guard post", which beast's voice page lists. It stands
  on each such stop's control and in the key, so the cold read refuses its list.

## For the integrator and the neighbours

- **frames.** The `rest` frame now draws the run page (the page kind is `run`), so its `page:rest` tag does not match.
  The run page's budget (40) holds there. A Rest whose next row has one room goes straight into that room's fight (the
  core takes the only way on). Its heal shows only in the bar's health, unless `beats.tsx` shows it.
- **fight.** `views.tsx` imports `faceOf` from `table.tsx`, which is not in the shape's export table, and `BehindItem`
  stays exported from `grid.tsx` for the fight's bar.
- **look.** `ART.plan(act)` is not read by the pages.

## Late notes

LN6 to LN44 as read at my last read. The `late_notes` field of my result lists each row.

## Open

- `screen.harder-way` fails on the Hard rooms' pay until ask T7-harder-pay-words is answered.
- The stop tooltip's run-on line ("The Hall Monitor Walked past.") waits on T7-stop-line.

## Left

- The boss's page pinned by the stair and the Beast filming himself beside the plan (packet section 4, the kept run
  screen) are not drawn.
- The ending is drawn over his block's plate. The loss's own picture (his cell with a lock) and the win's end card are
  not drawn.
- What this run caged, by thing, is not shown (see the decision above).
- The gate, the gfx loops and the cold read are the integrator's.
