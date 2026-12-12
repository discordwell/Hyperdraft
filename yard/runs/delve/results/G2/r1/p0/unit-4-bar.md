# G2 r1 p0, unit-4-bar: the run bar, the statistics drawer and the peek

Lane: the graphics lane of delve (`yard-trunk-lanes/words`). Paths below are from the lane's `yard/games/delve/`.
Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-4-bar/`. Notes: `run/notes/G2-r1p0-unit-4-bar.md`.

I wrote only this unit's six paths: `client/bar.tsx`, `client/stats.tsx`, `client/peek.tsx`, and
`client/test/bar.test.tsx`, `client/test/stats.test.tsx`, `client/test/peek.test.tsx`. Nothing is committed.

## What was built

### The run bar (`client/bar.tsx`)

The bar is on every page and on the fight. It holds only glyphs, numbers and pictures. Every word is in a tooltip.

- **Gold** (`VALUE.gold`). Its tooltip says the Trader takes it (`GOLD_LINE`).
- **The keepsakes** (`RunView.relics`). Each one is a picture chip (`relic/<id>` through the art table), with its name
  and words in a tooltip. It is never a control. The bar draws at most `KEEPSAKES_SHOWN` (6) chips. When there are more,
  the last chip is "+N" and its tooltip names the rest.
- **The keepers' things** (`RunView.flags` against `content/kit.ts` `KIT_FLAGS`). They are one item, the `kit` glyph and
  held/4, under `VALUE.count("keepers")`. The tooltip names each thing held. The item shows in the last act, or once a
  piece is held.
- **The depth**: the `depth` glyph, then the act and the row, as `act · row` (`VALUE.act`, `VALUE.row`). The tooltip
  names the act and its place, how many rows down Wren is, and how far down the boss is.
- **The statistics button** (`CONTROL.stats`). It opens `DRAWER.stats` and has a tooltip.
- Bread, stone and lampstone are not drawn. They wait on A1-bread.

### The statistics drawer (`client/stats.tsx`)

- `runCounts(o)` reads the observation only:
  - `act` is `run.act`.
  - `row` is the deepest row stood on in this act, from 1 (`deepestRow`), and 0 at the top.
  - `keepers` counts the kit's flags the run holds.
  - `fights`, `harder` and `dug` stay null until G2-run-counts and G2-dug-count are answered.
- `Stats` draws each line as a glyph and its number under `VALUE.count(name)`, with its words in a tooltip. A line is
  never a control, and no word is at rest. A null count is not drawn. The keepers show only where the bar shows them
  (WORDS.md rule 3).
- `depthWords` and `keepersWords` are shared, so the bar and the drawer say one thing each.

### The peek (`client/peek.tsx`)

- `nextFace(c, uid, o)` returns the card one tier up, drawn as `faceOf` draws it. It returns null for junk and at the top
  tier (core `CardFaceView.upgrade`). The tooltip's title is "<name>, raised to <metal>". Its line is the raised card's
  words, and it adds no "right-click" line, because a peek opens no further peek.
- `Peekable({card, uid, o, w, h, side?, children})` wraps a card in a `w`×`h` box.
  - It opens on a right-click or a long press with a finger or a pen (`tips.takePress`, and the release clicks nothing).
    A frame opens it with `peek:<uid>` through `Local.peek`.
  - It closes on Escape, a press elsewhere, a step, or the card leaving the page. Its own capture listener takes Escape
    first, so a peek inside a drawer closes before the drawer does.
  - A press elsewhere still does what it does. A gesture stays one press.
  - The raised face is drawn in its new metal (`skin.tsx cardFrame`), with the `peek` glyph in the gap.
  - In a browser, the raised face is portalled over the app's box. A drawer's scroll therefore never cuts it. The side
    is chosen by `peekAt`: the side asked for, else the other side across, else above. It always stays inside the
    window.
  - A press on the raised face goes no further, so it never reaches a buy button the card is drawn in. A right-click on
    it closes it.
  - A card of the page under an open drawer draws no peek over the drawer.

## Tests (24, all green; `tsc` clean on the client and its tests)

- `test/bar.test.tsx` (9):
  - The bar's numbers are the engine's on every page kind of a run played into Act 3: health, gold, ore, deck, act and
    row. The row goes past 3.
  - Gold has its tooltip.
  - The keepsakes are pictures with tooltips, and past 6 they fold into "+N".
  - The keepers show in Act 3 as held/4, with their names, and not before.
  - The bar has no word at rest on every page at every size of the grid.
  - Every control and mark has a tooltip.
  - The stats button opens the "This run" drawer.
  - Mutation check: an off-by-one row, a word on the bar and a dropped "+N" chip each fail.
- `test/stats.test.tsx` (5):
  - The counts match the observation at every step into Act 3, and the row never goes back up within an act.
  - `deepestRow` is 0 at the top and with no map.
  - The keepers count by the kit's flags.
  - The drawer draws exactly the non-null counts under their fields, with tooltips, no controls and no word at rest.
  - The keepers are drawn only in the last act.
- `test/peek.test.tsx` (10):
  - `nextFace` equals `faceOf` of the card observed one tier up, for every starter card at every tier below the top.
    It is null at the top and for Hard's Rubble.
  - A peek draws nothing until opened. Then it draws the raised face, in its metal, with a tooltip and no control.
  - A peek draws only for its own uid.
  - **L143 regression**: with two cards laid, a peek opened on each hand and laid card, with the deck and statistics
    drawers opened over it, leaves the revision, the row and the legal actions unchanged.
  - Escape and a step (a lift) close the peek, and the row stays.
  - `peekAt` places the face beside the card and flips at the window's edges. It stays inside the window everywhere, and
    from the hand, "above" clears every card in reach.

## For the integrator and the other units

- **frames** (`facts.tsx`): `truth` should take `VALUE.act`, `VALUE.row` and each non-null `VALUE.count(name)` from
  `stats.tsx runCounts`, so the bar, the drawer and the truth read one number. `place()` opens a peek with
  `{kind: "local", msg: {t: "peek", card: uid}}`.
- **fight**: wrap hand cards in `Peekable` with `side="above"`. The default (right or left) would cover the next card in
  reach (screen.hand-veiled). A fight frame with a peek open counts the raised face's title in the fight's words.
- **pages**: a drawer's cards can use the default side, because the peek is drawn over the app's box.
- **The whole client suite** at my last run: 457 pass and 3 fail. None of the three is on the bar, the drawer or the
  peek:
  - `between.test` "a keepsake offered" (the take control).
  - `rendered.test` "the ending has a way back to the title".
  - `run-page.test` "marks the stop Wren stands on". It has changed since my run.

  All three are the pages unit's work in flight.
- I measured the bar's width only on paper. With everything on it (health, a rest, gold, 6 keepsakes, the kit, depth,
  three ores and a dig, deck, stats, settings) it comes to about 950 of the 1024 design px. The integrator's
  `pnpm gfx` and `screen.clipping` read the real width. A run's non-default tuning mark on the bar would push it past
  1024, but players see only the default tuning (B5.19).
- The statistics drawer adds its title, "This run" (2 words, `index.tsx`), to the words of the page under it.

## Done, and open

**Done:** the bar's gold, keepsakes, keepers' things, depth and statistics button; the statistics drawer and
`runCounts`; the peek (`nextFace`, `Peekable`, `peekAt`); 24 tests.

**Open:** nothing of this unit's own. Waiting on asks already filed:
- G2-run-counts: the fights and the hard fights won.
- G2-dug-count: the ore dug.
- G2-seed: the seed in the drawer.
- A1-bread: bread, stone and lampstone on the bar.
