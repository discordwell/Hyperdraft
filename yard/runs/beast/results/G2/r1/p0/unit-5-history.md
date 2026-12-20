# G2 r1 p0, unit-5-history: past videos and the Site's book

Lane: the graphics lane of beast. Notes: `run/notes/G2-r1p0-unit-5-history.md`. Nothing is committed. Paths written, all
under `yard/games/beast/client/`: `history.tsx`, `slice.tsx`, `cover.tsx`, `test/history.test.tsx`,
`test/cover-still.test.tsx`.

## What was done

- **`history.tsx`, the bodies.**
  - `keepPlan` keeps the act's plan as the run page draws it (`planOf` through `gameAt`), lean: each room's id, kind,
    place, `been`, name and what a hard room walked past left. What the run page says ahead of a room (its pay and its
    words) is not kept. A kept plan is about 2 KB, half the run page's map.
  - `plansAfter` keeps the plan of the act a step leaves, one for each act, Act 1 first.
  - `videoOf` makes the run's video when a step ends it: its number, setting, result, every plan (the last act's from
    the step), the kinds its block shut in, and the hard rooms walked past across its plans.
  - `historyAfter` numbers videos on from the last, keeps `VIDEOS_KEPT`, and adds kinds to the book.
  - `readHistory` and `readPlan`/`readPlans` check every field. A video, plan or page that does not read whole is
    dropped and the rest is kept. Anything that is not a history reads as `NO_HISTORY`.
  - `historyOf` makes the frames' history from ended states. It also takes `{ state, plans }`, so the frames can pass
    the plans of the acts a run left. A state that has not ended throws.
- **`Videos`.**
  - The list is newest first. Each video is one control with a tooltip, showing its last picture (`ART.endCard` won,
    `ART.lost` lost), `#n`, Won or Lost, and Regular or Hard.
  - An open video shows a back arrow (its words in its tooltip) and `#n`, Won or Lost and the setting. It has a sheet
    tab for each act, and only with two or more acts, since a page of one plan offers no choice. Act 1 is shown first.
  - `PastPlan` draws the plan on the run page's own sheet (`sheetOf`, `sheetSvg`, `corridorsOf`). It shows his chalk
    down every corridor he walked, a tally on every door he shut (not the room a lost video ends in), and his arrow by
    each hard room walked past. Each room has a tooltip.
  - Below the plan, each kind it caught is shown as a picture named in its tooltip, then the walked-past count with
    the bar's own words (`behindTip`).
  - Nothing on a past plan carries `data-stop`, `data-stop-kind`, `data-path` or any other map-ahead attribute.
- **`Book`.**
  - There is a page for each kind on the device, in the order first caught. It shows the thing's painted idle (or its
    figure's stand-in), its name and its class mark. The class mark's tooltip gives the class in the Site's talk.
  - Its moves are hit chips (the `hit` glyph and the number, `3×2` for repeats), each move's name in its tooltip (L74).
  - A kind this build has no thing for draws nothing.
- **`cover.tsx`.** PAST VIDEOS and THE BOOK, each with a tooltip, each drawn only once the device holds a video or a
  page for it.
- **`slice.tsx`.** The architect's wiring is kept. `kept.read` reads each plan through `readPlans`, and the unchecked
  `keptPlans` cast is gone.

## Verification

- `tsc` on the client and its tests: nothing in these five files. The errors left are other units' half-written
  files (`views.tsx`, `art.tsx` at the time of the run).
- `test/history.test.tsx` (17) and `test/cover-still.test.tsx` (4, two new) pass. One test plays a real lost run in
  the shell's own store on a memory storage and finds its video on the device. A second store on the same storage
  reads it back at the title.
- Neighbour suites pass: `rest-seen`, `engine`, `tips`, `words` and `run-pages` (95 tests). The whole client suite,
  less `sweep-sample`, passes 387 of 389. The 2 failures are the frames unit's Act 2 moment under no-held-door
  (`facts.test.tsx`, `screens.test.tsx`), not these files.
- I checked the drawers by eye in the browser slot, as static pages built in my scratch: the list, one video, a walked
  plan, the book, and the cover at 1024×768 and 1280×720. Nothing stands past the window. Two changes came from it:
  - the back control became an arrow, so the open video's header fits the drawer on one line;
  - the walked-past arrow stands on the side toward the sheet's middle.

## For the integrator and the other units

- **Shape ask (`shape.tsx`, `engine.tsx`): `BeastObs.seed`.** The observation carries no run seed. Core's `RunView`
  has none, and so does the shell's `ShellState` (ask `G2-seed`). So `onStep` cannot read the seed, and a real
  device's video keeps `SEED_UNREAD` (-1). `historyOf` keeps each state's seed. Wanted: `engine.observe` gives
  `seed: state.run.seed` and `BeastObs` types it. `history.tsx` `seedOf` reads it from then on with no other change.
  Nothing on a page shows the seed yet.
- **Unit frames.** `facts.tsx` calls `historyOf(ended)` with bare states. A bare state holds only the plan of the act
  it ended in, so the opened Day One video shows one plan and no sheet tabs. To open it as three plans, pass
  `{ state, plans }` with `keepPlan(obs)` taken at the ends of Acts 1 and 2. Also, `historyOf` is called outside a
  `moment`, so a frame whose save has not ended throws for the whole script.
- **Unit run.** `PastPlan` calls `sheetOf(map, w, h)`, `sheetSvg(sheet, act)`, `corridorsOf`, `corridorWidths`,
  `corridorOrder`, `mapGlyphs` and `MARKS` from `grid.tsx`. A change to those signatures needs the same change in
  `history.tsx`. The sheet's "SHEET n OF m" comes from `sheetSvg`, which still read the pack's one act when I ran.
- **`index.tsx` words.** The drawers' titles ("Past videos", "The Site's book") stand as the architect wrote them. No
  change is asked.

## Asks

- None filed by this unit. The open ask it waits on is `G2-book-lines` (gameplay): the book has no line from the
  thing's file until the pack gives one. `G2-seed` (harness) bears on the seed above.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The book takes a kind when the fight that shut it in closes | Only at the run's end | screens.json: "for every kind this player has caged"; a run left for a new one ends with no step | `historyAfter`: add `kindsIn` only with the video |
| A plan is kept lean (no pay, no words ahead) | The run page's whole map | 4.2 KB against 2 KB a plan; 12 videos of 3 plans are written on every change of the page; a past plan draws none of it | `keptStop` |
| One plan at a time, by sheet tabs, Act 1 first | All three stacked | The drawer is 320 wide; a legible plan is about 320 by 390, so three would scroll past the window | `VideoPage` |
| The list is newest first | Oldest first | The last run is the one a player looks for | `Videos` |
| A video's seed is -1 until the observation gives it | 0, or no field | 0 is a real seed; the field is the contract's | the `BeastObs.seed` ask above |
| The book reads its pages from the fixture's game | The pack alone | The fixture is the pack plus its things, so the frames' Day One run gets pages too, and a real device reads the same pack things | `bookGame` |
| Moves as hit chips, their names behind a hover | Move names written out | L74, L60: read by eye, sentences behind a hover | `BookPage` |

## Done, and open

**Done:** the history bodies, the two drawers, the cover's two controls, the slice's checked plans, and the tests.

**Open:**

- A real device's videos keep no seed until `BeastObs.seed` lands (the shape ask above).
- The book has no line from the thing's file until `G2-book-lines` is answered.
- Day One's video opens as one plan until the frames pass the plans of Acts 1 and 2 to `historyOf`.
