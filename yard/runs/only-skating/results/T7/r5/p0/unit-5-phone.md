# T7 r5 p0: unit-5-phone

Stage T7 (the slice) of `only-skating`, round 5, unit "phone" of the architect's plan, 2026-12-20. Lane: graphics. My
paths are `yard/games/only-skating/client/phone/**` and `yard/games/only-skating/client/test/phone.test.tsx`; I wrote
nothing else. My changes are uncommitted. Notes: `run/notes/T7-r5p0-unit-5-phone.md`.

**In one line.** The fight and every page between fights now lay out for a phone held on its side (712 x 300 to
932 x 430 at scale 1), every pressed thing a tap's size, every legal action a control a finger reaches, the coin on every
page; the fight unit's `sceneOf` and the pages unit's `viewsOf` already route a phone box to these files.

## What I built

- **`client/phone/table.ts`**: `phoneLayoutOf` (shape.tsx `LayoutOf`), `phoneHandRow`, `phoneCard`, `phoneLine`,
  `foesPart`, `perchOf`. The bar at the top (the shell's `PHONE.bar`), the band at the foot (a hand card 0.30 of the box's
  height, 102 to 128 px, and 6 px over and under it: Energy and the two piles at its left, UNDO over the kicktail at its
  right), the stage between. Every figure stands on its set's levels (shape.tsx `SET`), as on the desk, so the Theatre's
  rail, floor and perches stand under the same feet. The line stands at the stage's top over Scuff; the foes' part starts
  past it, so no foe is drawn smaller to keep under it. A lead whose perch stands under the line (the Last Park's first)
  takes the set's next perch. Plates stand under the feet, a tap high, rising over the feet where the stage is short.
  A fanned hand keeps every spine at least the phone's press floor (targets.ts `screen.phone-press`) up to the game's
  hand cap at every size of the phone grid.
- **`client/phone/line.tsx`**: `PhoneLine`, the line as one row of tap-sized cells (the spot, the line's points, the four
  kinds with the lead ringed and "+n" for what the next debt still asks, Grip, the closing-in hit, what Dead Hang holds
  and the sand while they stand). Dragged onto a foe it lands there. A tap on a cell opens its words. Each kind, Grip,
  the line, the closing-in hit and Dead Hang anchor their terms (`TERM`; LN496, LN606): the popout's More opens the wiki.
  The cards in the line are named in the points' words, not drawn as chips.
- **`client/phone/bar.tsx`**: `PhoneBar`, the phone's run bar. It holds the act, her health (her plate shows it in a
  fight), coin on every page, two board parts drawn (more become one count), her debts as the cracked board with its
  count, her blessings as one count with each held god's mark, what she left behind, the deck and the map. bar.tsx's god
  marks and spot are 20 px marks, under the press floor, and its row runs past a 750 px phone.
- **`client/phone/fight.tsx`**: `PhoneFight`, `phoneLayoutFor` (on `table.tsx` `placeIn`, as `sceneOf` is). The
  gestures on a phone:
  - A tap on a card that takes no foe plays it. A drag onto the stage plays it too.
  - A tap on a card that takes a foe picks it up and rings every foe it can go to. A tap on that foe plays it there. A
    drag onto the foe plays it too.
  - Dragging the line onto a foe lands it there, and so does a tap on a landing ring.
  - A tap on the kicktail rides. UNDO stands over the kicktail.
  - A pending choice says so in the bar's middle. DONE takes the kicktail's place.
  - Every hand card is drawn by its spine: its cost, its kind's symbol and its name. Its whole face shows over the hand
    while it is pressed, and a hold opens its words (decision 2).
- **`client/phone/pages.tsx`**: `PHONE_PAGES` holds the run's map, the reward with the opening stash, a Rest, the Shop,
  the fix, the ending, and the deck and map drawers. Each page puts the phone bar on top and its own part in a column
  that scrolls down (the shell's ScrollMore). The gods' offer (offer.tsx `Offer`, in its column form) stands in a column
  of its own at the right, so Walk on and the blessings are always in sight (LN593, LN597). Offered and chosen cards carry
  `usePeek`'s upgrades as the extra of their words on a hold (LN528). The act's zine page is drawn at `zineSize` in a box
  that scrolls both ways, so every stop is a tap across. It opens on the stops open now.
- **`client/test/phone.test.tsx`**: 34 tests, all pass. They check the layout at every phone grid size and the box's two
  corners, in every place, for five fights: each part stays inside the box; no plate overlaps another plate, the line or
  the band; Scuff and every foe stay under the line; each figure's feet sit on its set's levels; and the figures are a
  readable size. They also check the hand row's spines. Each scripted frame of a run (147 frames, 844 x 390 and
  750 x 340) must draw a control for every legal action and must draw the coin. The line's cells must be a tap's size.
  Hand cards must be drawn as spines. Every stop of the act's page must be at least the press floor. The stage on a phone
  must stand every figure where the phone's plates stand (frames `fight`, `boss-bailiff`, `last`).

Loop: `node_modules/.bin/tsc -p games/only-skating/client` and `-p games/only-skating/client/test` report nothing in my
files. Other units' files report errors from work still in progress, and none of those errors is mine. Run from
`yard/`: `node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/phone.test.tsx`
passes 34 of 34. I ran no `pnpm gfx`, gate or browser (the integrator's).

## Defects found, with their tests

- **The zine page on a phone** (grid.tsx `ZineMap` drawn in a phone's room): `zineGeometry` bottoms out at 40 px stops
  on every phone size. A stop needs about 400 px of height for its widest row, sky and key, but the room is 230 to 360.
  The phone pages draw it at `zineSize` in a box that scrolls both ways. Test: "draws every stop at least the press floor
  on every size of the phone grid, in a box that scrolls where it must". It fails without `zineSize` (stop 40).
- My own mistakes, caught while writing, carry no regression test of their own (the layout tests cover them):
  - Foes stood under the line and shrank everyone.
  - The Last Park's first perch stood under the line.
  - Plates were forced to 88 px and overlapped.
  - A fan's last card was held to 88 px, so spines came out at 43 px.
  - My first `phoneLayoutFor` read the place off the act and stood the Last Park on the Deep End's levels.

## What the integrator and other units should know (open)

1. **grid.tsx on a phone (pages unit).** `StopMark` and `ShutMark` are words anchors about 20 px high, and
   `LiftedStop` draws at 0.8 of a stop, so at a 44 px stop it is 35 px. All three fall under the press floor
   (`screen.phone-press-size`). The fix: the shell's `pressRoom` (theme/css.ts) round each of them on a phone. My
   `ZineBox` brings the stops themselves to 44 px.
2. **bar.tsx `useTermTip` (pages unit)** opens the wiki on any click, a finger's tap included. On a phone that skips the
   popout. Words.tsx's `TermWord` opens the page only on a mouse click. phone/bar.tsx and phone/line.tsx use their own
   `usePhoneTermTip` instead.
3. **line.tsx (fight unit)** keeps `SPOT_WORDS` and `GOD_TRICK_WORDS` private. phone/line.tsx carries a copy of each.
   Export them, and phone/line.tsx can import them so one copy remains.
4. **Read only by the integrator's `pnpm gfx`:** the four phone checks (`screen.phone-fits`, `screen.phone-press-size`,
   `screen.phone-no-hover-only`, `screen.phone-turn`). My tests hold the geometry and the controls, not a browser's
   measures. Risks I could not measure:
   - At 712 px with every item present (variant, behind, debts, two parts), the phone bar's row may overflow. That size
     is not on the phone grid.
   - In a crowd of five, intent rows may overlap each other's press areas.
   - A plate whose statuses wrap to two rows now grows up over the feet, not into the band.
   - A card's name on a 72 px spine is fitted by the shell's Card.
5. The phone's line draws no counter words at rest. "N more" is the kind's badge, and the counter's sentence is in the
   points cell's words (LN615).

## Carried and dropped

There was no phone form before this round, so nothing was carried or dropped. I reused these parts as they are:
- `LandMark`, `SkateMark`, `Sticker` and the line's words (line.tsx).
- Plates, intents, hand and claims (table.tsx, fight.tsx).
- `Offer` (offer.tsx), `ZineMap`, `layerOf` and `stopsOpen` (grid.tsx), and `removalEnds` (views.tsx).
- The shell's phone-aware parts.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | On a phone the line is one row of tap-sized cells at the stage's top over Scuff, its cards named in its words | The desk's line under the plates | At 750 x 340 the stage is 178 px; a line under 44 px plates leaves figures about 40 px tall | `phoneLine`, `PhoneLine` |
| 2 | Every phone hand card is drawn by its spine (cost, glyph, name); whole face while pressed, words on a hold | Whole faces | Card words: median 35, p90 67, most 127 letters; a 72 to 90 px card holds about 50 at the phone's 12 px | `spine` on the hand's `Card` in phone/fight.tsx |
| 3 | A single tap on a hand card plays it | A first tap that raises it | The gesture table's click; the phone play spec taps once and waits for the game to move | phone/fight.tsx `HandControl` |
| 4 | The phone has its own run bar | bar.tsx's | bar.tsx's 20 px marks and its width at 750 px | phone/bar.tsx |
| 5 | The act's zine page scrolls both ways in its box at the size where every stop is a tap | The shell's RunMap, or smaller stops | `zineGeometry` gives 40 px at every phone room | `ZineBox`, `zineSize` |
| 6 | The gods' offer has a column of its own at a page's right | Under the page's own part, below the fold | LN593: an offered control is one a person sees | `Page`, `OfferColumn` |
| 7 | On a phone the Last Park's lead stands on its second perch | The first perch, everyone drawn smaller | The first perch (0.38 of the width) stands under the line | `perchOf` |

## Late notes

Read at the start, at each note and before finishing: 239 rows, LN257 to LN669, none added while I worked. Every id is
in the result.
