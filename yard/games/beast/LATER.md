# The Beast: for later

Nothing here is in work. Each idea came up while something else was made, and waits until somebody
who plays misses it.

## Rooms

Two branches hold rooms with one lit thing each that tells what happened there. They were drawn for
the people who stood in them that day, so take the thing and not the room. None of them has been
looked at in the running page.

- `play/beast-rooms-act1`, fifteen rooms of Act 1. These tell only of the place and fit whoever is in
  it: a last lamp that swings over three open cells; an orange overall that goes round in a lit dryer;
  an open crate with four long claw marks over its lip; the cup for second place among odd gloves,
  where a box slides by itself; a ball that bounces under a lamp with nobody there.
- `play/beast-rooms-drafts`, six rooms of Acts 2 and 3 in files of their own (`new-*`): a leaking
  tank; rows of tape recorders under covers, the last one lit and turning; a blue bottle on a trolley
  and the mist that takes the flowers off the tiles.
- Not begun: an SCP-076-2 room with a row of straw dummies, each cut through at one slant.

## Fights

- A fight that never ends: a deck of the three kept cards alone (three Put Up Bars, two Duck, one Hello,
  Everybody!) against SCP-1370 by himself, in the rooms `a2_rats` and `a2_overtime`. He forgets his Fright
  as each turn ends, so that deck never breaks him, and he hits for less than a Duck stops, so he never
  ends it either. Nobody plays that deck.
- Two cards that stop a turn under One More Crisp: Group Photo, while somebody is in the cage and no cell is
  shut yet, and The Final Round, while the bars are too few for whoever is in there. The one card he holds is
  to be playable always, for nothing too, or no next one comes up; these two are refused as in any other run
  (`refusedByPool` in `mechanics/cage/index.ts`), and all he can do is end the turn. `test/deals.test.ts` leaves
  them out by name.

## Sounds

- The Fox Captain's Sidearm as one dry shot and his Open Fire as a burst of three, and SCP-610 heard
  as wet flesh: commit 58d9b123f25 on `play/comes-whole`. It clashes with today's copy in three files.

## The page

- On a slow line (130 KB a second) the first whole page takes 9 seconds. The title and the first
  fight need only a part of the one large script.
- A card whose words take six lines shows no picture on a screen of 1440 by 900.
- I'll Pay You to Get In shows his fist from behind, as a lump of fur.
- Of SCP-3125's five arms the second and the fourth have not been seen on film since they reach
  further in.
- At the largest TEXT two cards stay smaller than the others: I'll Pay You to Get In, opened on a
  phone (16 px, and 18 one step down), and the name of Monster in the Vents+ in the deck (16.5 px).
  Both in `client/reads.ts`.
- A fight's stage can be made while the map still stands (`Stage.ahead` in packages/shell), so that a
  press on a room is answered sooner. His own stage, `client/skin/theatre.tsx`, gives the figures
  their faces before it hands the scene on: it needs an `ahead` of its own that does the same first.
- A Wrong Copy walks in from the right edge of the picture, though SCP-914's words say that it walks
  out and its right door stands open for it. The stage can bring one figure out of another: SCP-3199's
  eggs come that way (`out`).
- About a fifth of the lines written for the game are never shown on any page (`yard playable`
  counts them). They could go, or get a place.
- While a step is played out, three numbers of the cage change only as it ends: what holds the door
  beside the bars (Brace, Tug of War), a bar that SCP-3168 eats, and what a calm takes off a Panic.

## Numbers

They rest since 2026-12-25. For the day they move again, from forty runs of each player on Hard and forty first runs on Regular:

- One to One ended 4 of the 12 strong runs that met it, and they came in with 22, 43, 60 and 70 health. In Every Picture ended 3
  of 9, the Front Gate in its first shape 3 of 5.
- On Regular a first run loses 6 health in a plain fight of Act 3 and 16 at its boss, on Hard 13 and 26: if Regular is to be harder,
  begin there, and never in Act 1.
