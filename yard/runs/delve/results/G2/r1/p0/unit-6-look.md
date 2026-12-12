# G2 r1 p0, unit-6-look: the skin's card frame, the six glyphs, the house and the keepsakes, the screens tool

Lane: `yard-trunk-lanes/words` (branch `yard/delve/G2`). Paths written, all under `yard/games/delve/`:
`client/skin.tsx`, `client/glyphs.tsx`, `client/art.tsx`, `client/test/look.test.tsx`, `art/screens.ts`. Scratch:
`yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-6-look/` (glyph and stand-in sheets, looked at). Notes:
`run/notes/G2-r1p0-unit-6-look.md`.

## Done

- **LN121, the card frame.** The voxel skin sets `card: { frame: "game" }` (dated comment), so the shell strokes every
  card's frame in `--card-frame` and marks rarity by its printed corner alone. `cardFrame(tier)` (skin.tsx) is the
  style a card's wrapper sets so its frame is the tier's metal (`var(--game-metal-<name>)`; past the last, the last).
- **The six glyphs** (`depth`, `stats`, `hint`, `house`, `kit`, `peek`), each a picture in the packet's voxel (section
  8: flat shapes cut square, an ink of their own, the keyline round them):
  - depth: the run's layer cut open (turf, violet soil, blue stone) with Wren's mustard pennant at the band;
  - stats: a slate with a gate of tally marks;
  - hint: a paper slip with its tail and three cubes;
  - house: the front of blue-grey stone under its flat roof, the hill behind, a shut door and two lit windows;
  - kit: a pack strapped shut, its buckle gold;
  - peek: the card, and behind it the same card raised to bluesilver with its corner turned up.
  Titles are the architect's, unchanged. Looked at on the dark bar and on paper at 24 px.
- **The art table.**
  - `HOUSE_ART` (`bg/house`) serves the final `bg.home.day`. While it is missing, a house drawn in code stands in (sky,
    a hill of four turf courses, the stone front, door, lit windows, the lampstone post, turf), never the missing box.
  - `relic/<id>` serves a built relic's final (`relic.horn`, `relic.keystone`). A keepsake with no final stands in as an
    object of cubes named by the words of its id (`keepsakeLook`): fourteen objects, among them the fixture's five (the
    Waymark Stone a cairn, the Waller's Line a stake with cord and plumb bob, the Bluesilver Band, the Fleece Wrap, the
    Hazel Rod) and the kit's four things (bucket, horn, sack, shield). An id with no known word is picked by its hash.
    Five keepsakes on the bar were five copies of one keystone before.
- **The screens tool** (`art/screens.ts`). `PAGES` composes, beside the `compose:<name>` frames, the home from
  `FRAME.rest` (the rest at the house's bunk: the third kind of screen `art.screens` counts, after a fight and the run)
  and `meadow-piece` from `FRAME.piece` (a pool piece's fight under its opening line, so the art check reads whether a
  caption makes a fight busier, L61-dress). A page whose frame the build does not make is printed and fails the run.
  `art.screens` gates T7, G1, G3 and F1, not G2, so these screens are read from G3 on.
- **Tests** (`client/test/look.test.tsx`, 39 pass, 6 new): the frame is the game's and `cardFrame` names each metal the
  skin installs; each new glyph is a picture in two or more inks beside the keyline; the house's final is served and
  its stand-in drawn in the skin's inks; every built relic is served under its keepsake's key; the fixture's keepsakes
  and ten sample ids each stand in as a different object, in the skin's inks; `PAGES` names `FRAME` ids no `COMPOSED`
  name takes, `jobsOf` names a page's frame by its page, and `missingPages` reports a page with no frame. `tsc` is clean
  on the client, its tests and `art/`.

## For the integrator

- **LN121 needs the card drawers to wear the metal.** The skin flag alone draws every frame in the keyline's ink (as
  before for a common card; an uncommon or rare card now loses its rarity's ink on the frame and keeps the corner).
  Each card wrapper should spread `cardFrame(card.tier)` into its style: `fight.tsx` `HandCard` (unit fight) and
  `views.tsx` reward, deck, trade and forge cards (unit pages). `peek.tsx` (unit bar) already does, and its test holds
  it. `course.tsx` `LAID_WINDOW` sets `--card-frame` to the card's own fill on purpose (a laid card drawn in its block)
  and stays as it is.
- One run of the whole client suite on the shared tree (scratch `suite.log`): 482 pass, 2 red, both in
  `test/rendered.test.tsx` and neither from this unit. "draws a laid card's window on the card's own paper" reads the
  tag just before the card, which is now the fight unit's `Peekable` span. "has a way back to the title, won or lost
  (M42)" finds no title control on a won ending, which now shows the summary and the credits first (unit pages).

## Decisions

1. **The metal frame is a style the drawers set, not drawn by the skin.** Alternative: a `CardSlots.rarity` slot that
   paints a metal frame over the shell's. Evidence: `CardFace` carries no tier, and the slot replaces the shell's
   rarity corner, whose size the slot is not given. Overrule: ask the harness for a face's frame ink on `CardFace`.
2. **The screens tool picks the new pages by frame id.** Alternative: new `COMPOSED` names tagged by facts.tsx.
   Evidence: `COMPOSED` is the contract's and `facts.tsx` the frames unit's. Overrule: add `home` and `meadow-piece` to
   `COMPOSED`, tag the frames, and empty `PAGES`.
3. **The keepsake reward pages are not composed.** They are furniture on the page's slab, with no place drawn under
   them; held to the fight screens' hue line they would fail on a page the owner never judged as a screen. The relics'
   finals are read by the art check's own batch. Overrule: add `keepsakes: "boss-keepsakes"` to `PAGES`.
4. **Keepsake stand-ins are named by their ids' words.** Alternative: one keystone for every keepsake, or a pick by
   hash alone, which drew two of the fixture's five as one bucket. Overrule: return `relicStandIn` to a single drawing.

## Open

Nothing of this unit's own.

## Left

- The card drawers' `cardFrame` in `fight.tsx` and `views.tsx` (above): other units' paths.
- The composed `home` and `meadow-piece` screens are made by the next run of `art/screens.ts` on a whole build (the
  gate remakes them at G3); not run here, since the lane's build holds other units' half-written files.
