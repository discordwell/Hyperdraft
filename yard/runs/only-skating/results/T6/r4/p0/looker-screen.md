# T6 r4 p0 looker-screen: the kept look's screens at every size of the grid

Stage T6 (style) of `only-skating`, round 4 (look-fix), 2026-12-20. I changed no code. Paths are from the graphics
lane's root unless they start with `run/`.

**In one line.** Every composed screen holds together at all five sizes of the grid: nothing clips, nothing overlaps,
and every word is above the text floor. The faults are in what the screens show: the fight never draws its two ends
of the turn with a line open, its line tracks spin alone, three status chips reuse a glyph that already means
something else, and the gods' mark on her is drawn on no screen.

## What I looked at

- The five kept screens (three fights, the run, the home), the two scenes and the three "one step beyond" fights, at
  1024x768, 1280x720, 1440x900, 1920x1080 and 2560x1440 (`SIZE_GRID` in `yard/harness/targets.ts`). The stage renders
  only the largest and smallest. I drew the other three with the page's own code: a driver in my scratch pushes a shot
  of each size into `window.__look.shots()` of `yard/games/only-skating/client/skin/render/page.ts` and calls its
  `draw`. My 1024x768 and 2560x1440 renders match the kept ones in
  `art-runs/yard-only-skating/style/vigil/screens/` pixel for pixel, so the middle sizes are the same code's.
- The fight's controls against the slice's own (`yard/games/only-skating/client/shape.tsx`, `line.tsx`), the run
  page against the story's map (`docs/yard/only-skating/story/synthesis.md` 6.1), the home against the screen list
  (`yard/games/only-skating/bible/screens.json`).
- One browser in the machine's browser slot, closed. No server left running.

## How each size reads

The fight's overlay is drawn on a page 768 high up to 16:10 and 966 high wider than that
(`yard/games/only-skating/client/skin/ui.ts:171`). So the words are smallest at 1280x720, at 0.745 of their size at 1024x768. The run page,
the home and the scenes are drawn on a page 768 high at every size.

| Size | Smallest word on the fight (Melon's rule, 15 units) | `screen.text-floor` | Layout |
|---|---|---|---|
| 1024x768 | 15.0 px | over | holds |
| 1280x720 | 11.2 px | over | holds; the cards are about 110 px wide and still read |
| 1440x900 | 17.6 px | over | holds; the narrow hand layout |
| 1920x1080 | 16.8 px | over | holds |
| 2560x1440 | 22.4 px | over | holds |

At every size each party is known at a glance, every weapon reads as one (bayonets, the knight's hammer, the
Greedygut's cleaver, the Bailiff's hooks, the Attendants' lit glaives), and the kinds' symbols are one drawing each
on the cards, in the line and on the run page.

## Findings a fixer takes

**1. With a line open, the fight draws neither end of the turn. Worst 2.** Every fight screen holds an open line
(four tricks, 19), and the turn can end two ways: land it on a foe or ride on. The game draws a land mark at each
foe's feet with what the line lands for, and the ride's glyph beside End turn (`yard/games/only-skating/client/line.tsx`, `LandMark` and
`Sticker`). No composed screen draws either. The kicktail says END TURN alone (`yard/games/only-skating/client/skin/ui.ts:104`, called at
`hand`), and its other labels, `Continue` and `Land`, are used by no screen and are not the game's words. This is the
decision LN501 and LN502 make the game about. To see it: any of screens 1 to 3 or 6 to 8, at any size.

**2. The line tracks spin's Ultimate alone. Worst 2.** The read-out shows the four kinds held, the total and
"540 / 720" by the spin symbol (`yard/games/only-skating/client/skin/ui.ts:124` to `134`). Each kind has its own build-up and its own Ultimate
(LN509, LN521, LN522, LN533), and the screen list's Combat row says the line shows how far each kind has built. This
draws the example and not the class (LN523). To see it: the LINE row over the hand, every fight, every size.

**3. Three status chips reuse a glyph that already means something else, and one looks like spin. Worst 2.**
(`yard/games/only-skating/client/skin/ui.ts:69` to `77`.) The Unbending shows three shields reading 12: its Block, its intent and a status
chip. Lord Alabaster has the same with 6. The Sergeant's status is the sack of its intent's want; the Greedygut's
status is the jaw of its intent's want. The Bailiff's `debt` chip, gold, is an open curl with a hooked end: at 1024x768
it reads as the gold spin arrow of "540 / 720" a hand's width away. The test "gives each foe's want and intent a
symbol that is no kind of trick's (LN617)" in `yard/games/only-skating/client/test/vigil.test.tsx` passes while this is so: it checks that no
two glyph names share a drawing, not that one drawing means one thing on screen. None of these chips is one of the
game's foe statuses (Rattled, Slowed, closing in: `yard/games/only-skating/content/keys.ts`). To see it: screens 1, 2 and 3, under each foe's
health.

**4. The gods' mark on her is drawn nowhere. Worst 2.** Act 2's fight has the Bailiff on it, so a debt has come due,
yet Scuff's board is plain wood and her plate holds only health, Block and a ride count. No screen draws what she
owes (the screen list's top bar: "the cracks of dark light in her board"), a gift she holds, her board parts or her
cans. The run page and the home have no top bar at all. LN577 asks the bargain to read as more sinister in what it
does to her; no picture shows it doing anything. To see it: screen 2 at 2560x1440, Scuff close up; screens 4 and 5.

**5. The gift on the home is a ribboned parcel. Worst 2.** On the home it is a grey box tied with a cord bow and a
"DON'T" tag (`yard/games/only-skating/client/skin/home.ts`, `stash` index 3, and line 81). The gift's own picture (`art-runs/yard-only-skating/final/vigil/relic.gift.webp`)
is gaunt claws round a cracked bearing with eyes in the dark. One thing, two drawings, and the one on the screen where
it is offered reads as a joke present, not the sinister bargain LN577 asks. To see it: screen 5, any size.

**6. On the run page, the Stash is drawn as the mark that strikes a stop out, and the lifted square says nothing.
Worst 2.** The Stash symbol is a large X (`yard/games/only-skating/client/skin/map.ts:62`), the passed Shop is struck through with an X
(`yard/games/only-skating/client/skin/map.ts:231`), and the ways shut are hatched. So the open Stash, one of the three stops being chosen, reads as a stop
crossed off. The lifted square (`yard/games/only-skating/client/skin/map.ts:214`) is a black hole on a chain, with no label and no line in the key: a
first look reads it as a hole in the picture. B5.27 asks that a glance say what is being chosen. To see it: screen 4,
any size; the key under the map.

**7. The fight shows one state of each card and no scene shows its way on. Worst 1.** Every card is playable and at
rest. No card is drawn too dear for the energy, held with the foes it can go to lit (LN503), or of the middle rarity
(its triangle is drawn on no card). The two scenes have no control or cue to go on. To see it: the hand on screens 1
to 3; scenes 1 and 2.

**8. Act 2's low sky is rose where the story lights it white. Worst 2.** The round's own open defect (T6 r3 confirm),
seen at all five sizes: a rose and magenta sky with white flares over the front (`yard/games/only-skating/client/skin/sky.ts`, `horizon` with
`front`), where the story gives "a low sky lit white by flares and the far guns" (synthesis 5.2). To see it:
screens 2 and 7.

**9. The stage renders no screen at the size where its words are smallest. Worst 1.** `yard/games/only-skating/client/skin/render/page.ts:34`
renders the screens at 2560x1440 and 1024x768 only. LN526 (5) holds that every figure, card and number reads at the
smallest size, and the fight draws its words smallest at 1280x720 (the table above). They read there by my renders,
but no kept picture shows it. Mend: add 1280x720 to the screens' sizes.

## Readings

- I held the composed fight to the controls the game's fight has (finding 1). The other reading: the composed screens
  are a sample of the look, and only what they draw is judged. I did not take it, because the slice builds its look
  from these screens (LN526 (6), LN527), so a control drawn on none of them has no look to be built from.
- No finding is a 4: these screens are pictures, and nothing on them stops a player.

## Late notes

Read at the start (200 rows), at each append to my notes, and before this report: 201 rows, LN257 to LN629. LN629 was
added while I worked: Scuff reads as a slight grown woman and Velvet as a woman on the home and the wagon scene at
every size, and no word on a composed screen calls Scuff a kid. The result lists every row.

## Done

- The five kept screens, two scenes and three beyond screens seen at all five sizes of the grid; text size and layout
  read at each.
- Every control and state on them read against the game's own fight, map and screen list.
- Nine findings for the fixer.

## Open

Nothing of my own. Every finding above is the fixer's.
