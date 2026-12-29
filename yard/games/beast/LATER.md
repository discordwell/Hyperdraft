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

## Sounds

- The Fox Captain's Sidearm as one dry shot and his Open Fire as a burst of three, and SCP-610 (gone since 2026-12-29) heard
  as wet flesh: commit 58d9b123f25 on `play/comes-whole`. It clashes with today's copy in three files.

## The page

- On a slow line (130 KB a second) the first whole page takes 9 seconds. The title and the first
  fight need only a part of the one large script.
- A card whose words take six lines shows no picture on a screen of 1440 by 900.
- The card the man in the furnace holds up, at 1024 by 768: a name of three lines (Look Behind You)
  has its last line under the sign of the card's noise.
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
- While a step is played out, some numbers of the cage change only as it ends: what holds the door
  beside the bars (Brace, Tug of War), what a calm takes off a Panic, and what a new Panic adds to
  the cage's push (in the room of SCP-3092: 26 until the card is over, and then 38).
- A visit keeps the picture of every card and thing it has drawn once, 1.5 to 2 MB each: on a desk the
  page grows from 600 to 690 MB over forty rooms. Should a phone ever close the page by itself, begin
  there, and let an act's pictures go as the act ends.

## Numbers

They rest since 2026-12-25. For the day they move again, from forty runs of each player on Hard and forty first runs on Regular:

- The strongest program won 12 of 40 on Hard, and 26 of the same 40 since it thinks a fight through to its end (25 December). Who
  plays by habit won 4, a first run 4. The newest count: `yard/playtests/readings/beast.md`. What follows is from the 12.
- One to One ended 4 of the 12 strong runs that met it, and they came in with 22, 43, 60 and 70 health. In Every Picture ended 3
  of 9, the Front Gate in its first shape 3 of 5.
- Act 2 ends most runs: of the 64 of all four kinds that ended there, O-5 ended 11, In Every Picture 10 and One to One 10. Few end
  in Act 1, and five of those seven at Something New.
- On Regular a first run loses 6 health in a plain fight of Act 3 and 16 at its boss, on Hard 13 and 26: if Regular is to be harder,
  begin there, and never in Act 1.
- Since 26 December the Doorman comes back as his second form in all three ways he fights, with more to frighten and somebody of his
  own at the chains and at the fire. From the same forty starts, before and after: a strong program (`strongest --ahead 4,4,600`, the
  quick form of the strongest) won 12 and 19 on Hard, 34 and 33 on Regular, a first run 7 and 5 on Hard, 21 and 20 on Regular. Why
  his blows on Hard are what they are stands in content/hard.ts. On Regular nothing came off them, and two places are dearer than
  they were: at the chains that program pays 18.5 health a fight after 12.7, and at the fire a first run lost 7 of 32 fights after 3.
  If his gate is ever to be kinder on Regular, begin with those two.
- What takes a thing's move away is to be rare or used up, once a fight, and to cost something (BRIEF 5.179). Prize Nobody Asked For,
  Stampede and Cliffhanger are used up. Force It Shut is rare and Loud 1, but comes back with the deck: should it prove too strong, it
  is used up like the others.
- Ten better cards only raise one number: Take Cover, Last to Leave, Don't Flinch, Stage Dive, Double Up, Scaffolding, Double Dare,
  Bump in the Night, Cage Match and Brace Yourself. A better card is to change what something is counted by (BRIEF 5.77).
- What halves a thing's push halves it once a turn, however many there are (`PUSH_HALVED` in mechanics/cage/words.ts). What a build adds
  up to is to have no end (BRIEF 5.200): the second could take half of what is left.
