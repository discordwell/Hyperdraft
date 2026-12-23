# Only Skating: how hard it is

The owner, 2026-12-23: "So help figure out how to keep the fun but give it some challenge".

What Hard is meant to be, what makes it so, and what was tried. The numbers live in the code this page names; this page says why.

## Wanted, on Hard

- Of 100 whole runs a careful player wins 35 to 50, a person's habits (every gift, nearly every hard fight) no more than
  that, and cards taken at random under 20.
- An ordinary fight of Act 3 costs a good deck 5 to 10 health and lasts three to five turns. A hard fight costs 10 to 20.
  An act's last fight costs 15 to 30 and lasts five turns or more.
- Runs end seldom in Act 1, more often in Act 2, most often in Act 3 and at the Last Park. Hardly one ends from 60 health
  in a single turn.
- A deck that goes wild still wins, and has to work for it.

On Regular a newcomer reaches Act 2 on a first or second try.

## What stands

**The rules come before the numbers.** Power doubles from act to act in a deck that works, so more health for everybody is
nothing to a strong deck and the end of a middling one. These ask something of every deck, and more of a quick one:

1. *Rooms, not health.* A landing reaches only those who stand there, so a fight is as long as its rooms. Every ordinary
   fight of Act 2 has two; of Act 3's fifteen, eleven have three and four have two (`WAVES2`, `WAVES3`). The Oathless are
   four, one behind the other.
2. *Whoever steps in swings as he comes.* A landing clears a room, and whoever comes next sits their turn out, so without this
   a deck that clears a room a turn meets no blow at all. NEXT IN says the hit from the first turn, and her Block meets it.
   It is not done twice: where the place itself charges for a landing or for coming in, only the last one swings, or nobody.
   Nor is it done at the Field Kitchen and the Crater, the two dearest rooms of Act 2 without it.
3. *In Act 3 whoever steps in does his own trick too* (below).
4. *Play a card first.* What stayed in the line after a landing doesn't land again by itself (`onlyStayed`,
   `mechanics/line/payload.ts`). She may ride it, or play one card and land it all.
5. *A trick again is worth less* (below).
6. *Each last fight by its own rule* ([bosses.md](bosses.md)): men who are paid in plates, pots that hang between her and
   Suet, a floor that has to be marked three times over, and a Receiver that stands up again out of reach.

**The numbers** (`content/level.ts`), a foe's written health and hits times these:

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| ordinary | 1.4, 1.1 | 4, 1.7 | 6.2, 1.5, and 1.95 as he steps in |
| hard | 1.68, 1.43 | 5, 1.9 | 4.8, 1.75 |
| last | 1.68, 1.65 | 5, 1.6 | 9.5, 2.4 |

The lord's floors and marks are `LORD` (600, 900 and 1,300; a mark costs her 1, 1 and 2), the Last Park's are `PARK_LEVEL`,
the hard rooms' are in `spots-hard.ts`. All the
Receiver does to her in one turn has a top, `turn`: 35 health on Hard while it is in Velvet and until its first turn out,
then 10 more a turn up to 60 (26, 7 and 45 on Regular), her own Block not counted. Act 1's have not moved. Regular has 65 in 100 of the health and 60 of the hits.

**Counted**, from the doors `careful` came to in earlier runs, one try each. Before is the same day at noon.

| | Before | Now |
|---|---|---|
| Act 3, ordinary | 14.9 health, 3.7 turns, 3 of 16 lost, two of those from over 55 health on turn 2 | Two Bidders 5.8, 2.8 turns; the Plaza 9.7, 3.3 turns; none of 14 lost |
| Suet | 36.7, 6.9 turns, 1 of 7 lost | 17 (16 in the middle), 7.8 turns, none of 12 lost, with pots a little cooler at first and hotter at last than they are |
| Lord Alabaster | 41, 5.2 turns, none of 5 lost; 5 of 6 with floors of 1,700 to 3,400 | 34 (30 in the middle), 5.5 turns, none of 8 lost |
| the Last Park | 33 for those who won, 9.4 turns, 4 of 8 lost | 20, 8.2 turns, 2 of 6 lost |

## In Act 3 whoever steps in does his own trick

The owner's own deck won 27 of 27 fights on 23 December 2026, and Act 3's ordinary rooms were a walk for it. A strong deck
clears a room a turn, and whoever steps in sits that turn out, so in most rooms hardly a foe lived to do what it is there
for. More health or harder hits would have ended the middling decks first. So the newcomer does the room's own thing as he
comes in (`arrives` on the place's row, `mechanics/line/spots3.ts`; the rules are in `mechanics/line/arrives.ts`). NEXT IN shows it
from the first turn and LAND says what this landing would bring, from the same function that does it. It takes cards, a kind
of trick, Block, coin or a scoring trick more than health, and she can always answer it with how she lands.

Counted with twelve strong decks and twelve middling ones, one fight in each room, on Hard. Before and after are the same
decks and the same player. Health, then turns:

| | what whoever steps in does | strong, before | strong, now | middling, before | middling, now |
|---|---|---|---|---|---|
| The Attendants | hits (one Attendant fewer) | 7.2, 7.8 | 6.3, 4.1 | 12.5, 7.7 | 8.7, 6.0 |
| The Play | hits harder for every two tricks | 9.2, 2.4 | 6.7, 3.6 | 9.3, 4.2 | 8.3, 4.9 |
| The Plaza | ropes off the kind the line has most of | 7.0, 3.4 | 6.3, 3.6 | 10.3, 3.8 | 8.0, 4.4 |
| More Attendants | two at once, behind the rope | 3.8, 3.3 | 4.2, 3.2 | 8.9, 4.6 | 10.6, 4.6 |
| The Forewarned | the next turn's first trick scores nothing | 7.8, 3.7 | 6.3, 3.7 | 9.6, 5.4 | 9.9, 5.5 |
| The Ditch | a landing stops at one | 4.6, 3.6 | 3.2, 5.7 | 6.5, 4.9 | 4.9, 5.8 |
| First Night | cuts a card a star | 12.0, 2.3 | 2.5, 3.5 | 4.7, 2.9 | 1.8, 4.1 |
| One for the Wall | hangs the landing's best trick | 2.3, 4.1 | 2.8, 4.0 | 7.6, 5.2 | 7.9, 5.3 |
| Bad News | hits, and each landing costs less | 6.1, 2.0 | 7.8, 3.1 | 6.8, 2.2 | 8.1, 3.2 |
| Next in Line | hits (one Mummer more) | 7.6, 2.7 | 9.7, 3.6 | 8.7, 3.2 | 9.6, 3.8 |
| Two Bidders | takes the Block she has left | 3.8, 3.2 | 3.8, 3.2 | 3.3, 4.9 | 3.9, 5.2 |
| The Bailiffs | a fourth, who counts spins | 1.2, 2.2 | 7.7, 6.2 | 10.7, 2.6 | 8.7, 5.2 |
| The Play, Again | cuts a card for each two alike side by side | 12.3, 3.2 | 5.5, 3.6 | 17.0, 3.7 | 9.5, 3.8 |
| A Long Way for a Bag | takes 10 coin each | 9.7, 2.5 | 0.5, 3.4 | 10.7, 2.7 | 5.4, 4.1 |
| The Stairs of Old | next turn two alike in a row score nothing | 2.1, 3.8 | 2.1, 3.7 | 4.7, 3.9 | 5.3, 4.0 |
| all, on average | | 6.4, 3.3 | 5.0, 3.9 | 8.8, 4.1 | 7.4, 4.7 |

A strong deck now meets about three things foes do in a fight. It loses less health than before, not more, and pays the
rest in cards, tricks, Block and coin. In seven of the fifteen rooms it still loses less than the 5 health asked for
above. The Bailiffs and the Ditch run past five turns. No strong deck fell, before or now. Of the middling decks' 180 fights 3 were
lost before and 5 now, which one fight a room can't tell from chance.

## Tried and not kept

- *Act 3's hits as they were (2.4) with a third room.* The rooms were right and the blows were not: a run ended at one blow.
  So the rooms stayed and the hits came down, the foes' own turns most.
- *The lord with floors of 1,700, 2,400 and 3,400.* None of ten careful runs got past him. Longer is dearer for a middling
  deck and nothing to a strong one.
- *The Last Park with hits of 27, 30 and 35 on its first three turns.* A strong deck could fall on the third. It begins a
  third lighter and grows.
- *Marks at 1, 2 and 3.* It asked most of whoever plays most, which is right, but it took about 10 more from a middling deck.
- *More of the same in Act 3's ordinary rooms.* A third room behind the rope at More Attendants (6 turns), a third at the
  Ditch (7.7 turns) and a fifth Bailiff (more coin for her, nothing asked).
- *A Framer and an Attendant stepping in together at More Attendants.* 12 health from a strong deck, 13.8 from a middling one.
- *A number that rises with each landing at the Stairs of Old.* The middling decks went from 4.7 health to 9.1 and the strong ones
  didn't move.
- *Whoever steps in sweeping up what stays of her line.* A strong deck keeps nothing in it.
- *Both Critics cutting by the stars at First Night.* Two turns running with one card in hand.

## What a count can tell

Thirty runs tell a wall from a door and nothing finer. If a player truly wins 40 of 100, thirty runs show anything from 7 to
17 wins, 19 times in 20. To tell 35 from 50 takes about 170 runs of each. One fight from eight doors tells who loses, and the
health it costs to about 10. So these numbers are a first setting, not a proof, and whole runs on them had not been counted
when this was written.

## Open

- The plain Fight on the map is never the right stop on Hard: going to one wherever there is one won 3 of 19 starts where the
  strongest way wins 14. It pays too little.
- The Last Park: if whole runs still end there too often, its `parts` come down first, and if strong decks walk through it,
  `grows` goes up.
- On Regular a simulated newcomer, who plays any card she can, reaches Act 2 in 36 of 100 first runs (which open on an easier
  fight) and in 28 of 100 later ones, so in just over half of all first two tries. Nothing here moved that: it was 25 of 100
  in the morning, by the same count. If it should be better, `REGULAR.hit` comes down.
- The Oathless take little from a deck that clears one a turn behind good Block.

## A trick again is worth less

The very same card in one line counts whole, half, a quarter, then for nothing (`LineTuning.stale`, `mechanics/line/stale.ts`), so a deck of a few cards that goes round for ever pays for under two laps, and more different tricks pay for more. Tried against (whole, half, half, half), which never stops adding, and against going by the card's name, which makes three of the first deck's ten cards stale before any has come round.

| What a line deals, all of it landed at once | first lap | second | third | fourth | tenth |
|---|---|---|---|---|---|
| Six different tricks, without the rule | 114 | 312 | 594 | 1152 | 5760 |
| Six different tricks | 114 | 241 | 286 | 286 | 286 |
| Six, never less than half | 114 | 241 | 413 | 756 | 3384 |
| Twelve different tricks | 390 | 811 | 1132 | 1147 | 1147 |
| Two tricks, three cards of each | 63 | 149 | 176 | 176 | 176 |
| Two tricks, three cards of each, by name | 33 | 33 | 33 | 33 | 33 |
