# T7 r5 p0: unit-4-pages

Stage T7 (the slice) of `only-skating`, round 5, 2026-12-20. The unit "pages" of the architect's plan
(`run/results/T7/r5/p0/architect.md`): the pages between fights in vigil, the sinister offer, the upgrade peek, the
phone routing. Lane: graphics. My changes are uncommitted. Paths are from the lane's root.

## What I did

Every file is under `yard/games/only-skating/client/`.

- **The run bar** (`bar.tsx`), on every page and in the fight:
  - At its left: the act and its place ("ACT 1 Holy Ground", from the pack's acts, else the story's act card), and in a
    fight the kinds its spot helps (the line's `spot.kinds`).
  - Her debts are her board with one crack a debt, cut in its god's sign, and the count. It is the look's own drawing,
    `client/skin/ui.ts` `debtBoard`.
  - Her blessings are one mark a god with that god's count (LN612). The room left to take is in the tooltip.
  - The debt board and each god's mark anchor their term (`TERM.debt`, `TERM.god`): a hover says what it is now, and a
    click opens its wiki page (`useTermTip`).
  - On a phone the act shows without its place, and the parts are one count.
- **The offer** (`offer.tsx`, LN577), made more sinister:
  - Each blessing is held out of the dark: the look's gift picture (`relic/gift`) with DON'T scrawled on it.
  - Each sits under its god's mark and name, with its name and what it gives.
  - Its price is a picture: her board with one crack more. No word at rest names a price. The tooltip says it, once.
  - The gods' line is italic, in `--game-gods-say` where the skin gives it.
  - Walk on stays apart (LN597).
- **The run page** (`grid.tsx`):
  - Her pen line is her verdigris.
  - Each fight is its party's face. The kinds its spot helps sit on a tag inside the ring, read from the pack's own spot
    data (the case's `mech.line.kinds`), so a spot's shape never stands for a kind (LN616, LN617, LN638).
  - The key has a second row for the four kinds of trick. Each party face in the key names its party on hover.
- **The home** (`views.tsx`):
  - The vigil plate, with Wheels and her cart and Velvet on her rail (vigil finals) standing behind the three parts.
  - Velvet's shadow, half again her size, falls on the wall behind her.
  - This no longer depends on hot-rose's `darkKey`/`canvasOf`, which the look unit drops.
- **The upgrade peek** (`peek.tsx`, LN528):
  - It reads `turn.tsx` `upgradesOf`, which the fight unit built while I worked, so it shows the real tiers.
  - On the desk, a right click on an offered or chosen card opens a panel: the card, then each upgrade as the card it
    becomes. A press anywhere outside it closes it, as Escape does. It covers the reward, the Shop, the removal, the fix
    and the deck drawer.
  - On a phone the hold shows the faces under the card's words, and there is no panel.
- **The Shop** draws all seven cards the pack sells (LN538) in rows the page's width, with the parts in a row under
  them. The removal stays a row of the deck (ask `T7-removal-back`).
- **The ending**: a lost run shows its act's line where the story keeps one (`loss/act-3` an Attendant's, `loss/act-4`
  the gods'), naming who says it (`lossLine`; LN555). The cut `loss/line` is gone.
- **Phone routing**: `viewsOf(dress, pages)` with `byForm`. On a phone box each view draws `PHONE_PAGES`' page where
  one is given, and the fight draws `phone/fight.tsx` `PhoneFight`. Elsewhere they draw the desk's.
- **The offer's band** is 212 high (was 196). The new tile's three-line rules text overran 196.

## Defects found, each with a regression test

1. The home's tooltip for Velvet said "He sells the dark gods' gifts" (LN629: Velvet is a woman). It now says "She
   sells". Test: `test/looked-r2.test.tsx` "name the stash's two people".
2. Since T4 r4 the Shop sells seven cards. Its single row, with the parts in a column beside it, ran 1108 px wide on a
   page 992 px wide at 1024 x 768 (L140). Test: `test/removal-ends.test.tsx` "lays every card for sale in rows inside the
   page".
3. The client never drew `loss/act-3` (LN555). Test: `test/looked.test.tsx` "draw the ending over the act's place, a
   lost run saying its act's line".

## Tests

- New: `test/peek.test.tsx`, 6 tests. It reads the core's next face as the upgrades, so it holds the pages' wiring
  whatever the tiers say.
- Changed:
  - `test/offer.test.tsx`: marks by god, the crack on her board, the term anchors, the sinister tile.
  - `test/ahead.test.tsx`: the spot's kinds from the pack, the key's kinds, each open fight's face and kinds, the run
    page's sizes with the 212 band.
  - `test/looked.test.tsx`: the price as a picture, the loss line by act, the phone routing.
  - `test/looked-r2.test.tsx`: Velvet's "She", her shadow.
  - `test/removal-ends.test.tsx`: the Shop's rows.
- My 8 files pass on the lane as it stands: 75 pass, 1 skipped (`AIMING` null). `tsc` is clean on my files in
  `client/` and `client/test/`. No literal colour.
- A visual check in my scratch folder, not the gate: the server-rendered markup of the stash, run, rest-offer, Shop,
  reward with the peek open, fix and ending, at 1024 x 768 and 1440 x 900, in Chromium under the browser lock. It found
  three faults, each fixed:
  - the panel's text was uppercased by the button skin;
  - a hard fight's kinds tag collided with the stop above it;
  - the people at home floated above the parts.

## Carried and dropped

- **Carried:** the zine page's geometry and plotted course, behind.ts, the Rest page, the reward's "Fight won", the map
  Stash title, the gods' answer in the band, the scene and rest panels over a page, every page's controls and claims.
- **Dropped:** the hot-rose veiled home plate (`darkKey`), the bar's eight places (replaced by one mark a god), a spot's
  shape glyph on the map, "+1 debt" as words, `LOSS_LINE`.

## For the integrator

- `bar.tsx` imports `debtBoard` from `client/skin/ui.ts`, which is Codex's file. If Codex renames it, the bar and the
  offer break at the import.
- The fight's bar now carries "ACT n" and the place, about 4 words at rest. The last gate's most was 13 of 30.
- Ask `T2-client-pins` is answered for its part (1): `test/looked.test.tsx` holds a lost run's page by act, with no
  `loss/line`. Part (2) is the stand-ins' and frames' (look and frames units). Close it if they took theirs.
- No change to `shape.tsx` is needed. I used `PhonePages` keys `run`, `reward`, `rest`, `fence`, `study`, `ending`,
  `deck` and `map`.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Blessings on the bar are one mark a god with a count; the eight places are gone | Keep eight places, two an act | Packet section 6, the architect's contract; the room left is in the tooltip | `bar.tsx` `Gods` |
| A spot's kinds are a tag inside the stop's ring, and the shape glyph is gone | Keep the shape under the face | LN617, LN638: a ramp under spin's arrow confused the two | `grid.tsx` `kindsAt`, `KindsTag` |
| The home's people stand above and behind the parts, which keep their words | Parts as pictures with words behind a hover, people larger | Three parts are compared by their words; at 1024 there is no room beside them | `views.tsx` `Home`, `HOME_PART_W` |
| Velvet's shadow is thrown up the wall behind her, not on the flags | On the flags, where the parts cover it | The parts stand where the flags are | `HomePerson` |
| No panel on a phone; the hold shows the upgrades | The panel on a long press too | A long press is a phone's context menu, and it already opens the card's words | `peek.tsx` `usePeek` |

## Open

1. The Shop's removal shows the deck before a click (ask `T7-removal-back`, the architect's).
2. Explanations cannot be held or nested (ask `T7-held-tips`).
3. Velvet's shadow is faint over the dark plate: a stand-in until the look paints `velvet-shadow`.

## Left

- The phone's own pages (`phone/pages.tsx`, the phone unit's). Until then, a page with no phone page draws the desk's
  on a phone box.
- The gate, the screens and the cold read: the integrator's.
