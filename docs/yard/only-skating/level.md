# Only Skating: how hard it is

The owner, 2026-12-23: "So help figure out how to keep the fun but give it some challenge".

What Hard is meant to be, what makes it so, and what was tried. The numbers live in the code this page names; this page says why.

## Wanted, on Hard

- Of 100 whole runs [the strongest test player wins 20 to 30](../../../yard/playtests/readings/hard.md), the one with a
  person's habits (every gift, nearly every hard fight) 10 to 20. A clever newcomer's first run ends in Act 2 or 3 more
  often than not.
- An ordinary fight of Act 3 costs a good deck 5 to 10 health and lasts three to five turns. A hard fight costs 10 to 20.
  An act's last fight costs 15 to 30 and lasts five turns or more.
- Runs end seldom in Act 1, more often in Act 2, most often in Act 3 and at the Last Park. Hardly one ends from 60 health
  in a single turn.
- A deck that goes wild still wins, and has to work for it.

On Regular a newcomer reaches Act 2 on a first or second try, and of 100 first runs by somebody who knows such games about
30 to 40 are won ([Regular](#regular)).

**Now** (2 January 2027, [Hard, set anew](#hard-set-anew)): the strongest wins about 30 of 100, somebody who knows the genre about 15. On Regular that second player wins 39.

## What stands

**The rules come before the numbers.** Power doubles from act to act in a deck that works, so more health for everybody is
nothing to a strong deck and the end of a middling one. These ask something of every deck, and from Act 2 on more of a slow one:

1. *Rooms, not health.* A landing reaches only those who stand there, so a fight is as long as its rooms. Every ordinary
   fight of Act 2 has two; of Act 3's fifteen, eleven have three and four have two (`WAVES2`, `WAVES3`). The Oathless are
   four, one behind the other. On Hard seven rooms of Act 2 have a third, of one man (`THIRD2`).
2. *Whoever steps in swings as he comes.* A landing clears a room, and whoever comes next sits their turn out, so without this
   a deck that clears a room a turn meets no blow at all. NEXT IN says the hit from the first turn, and her Block meets it.
   In Act 3 it is a blow in earnest ([below](#act-3-without-the-small-losses)). On Hard it is only a tap in Act 2 (3 or 4), since what asks
   something there is the next rule. But in the seven rooms of
   Act 2 with a third lot whoever is next steps in as soon as only one of them is left, and hits for 15 (`BESIDE2`): so a turn
   that fells one of two has its price too, and she chooses to fell both, to keep the Block, or to hurt both and fell none
   ([hard-round-2.md](hard-round-2.md)).
   It is not done twice: where the place itself charges for a landing or for coming in, only the last one swings, or nobody.
   Nor is it done at the Field Kitchen and the Crater, the two dearest rooms of Act 2 without it.
3. *Whom she leaves standing hits hard.* In the ordinary fights of Act 3 a man's first move is light, and every one after it
   3.3 times harder. Whoever comes later opens on a hard one: it is over his head as he steps in, and she has a turn to fell him (below).
   In Act 2 the same on Hard, 2.4 times, and whoever comes later begins lightly too. Not in the Field Kitchen and the Crater,
   whose own rules hold her there.
4. *In Act 3 whoever steps in does his own trick too* (below).
5. *Cards offered later come fixed*, half of them in Act 2 and all from Act 3 on, a rare never (`upgradedOfferByAct`,
   `content/index.ts`). So a card taken late is worth more than an Ollie she has had fixed.
6. *Put a card in the line first.* What stayed in the line after a landing doesn't land again by itself (`onlyStayed`,
   `mechanics/line/payload.ts`). She may ride it, or play one card and land it all.
7. *A trick again is worth less* (below).
8. *Each last fight by its own rule* ([bosses.md](bosses.md)): men who are paid in plates, pots that hang between her and
   Suet, a floor that has to be marked three times over, and a Receiver that wears the Block she has left and hits harder for it.
9. *A price for what she plays, in one plain room of Act 3, on Hard.* At Attendants one kind of trick costs nothing, and the
   first trick of any other kind 3 health, each turn (`PRICE`). The tag is on the map, and the other road of that fork has
   none ([hard-round-3.md](hard-round-3.md#1-the-price-tag)). Until 1 January 2027 it hung in five rooms.
10. *What an act took from her stays on her, on Hard.* Its end gives back nine tenths of the health she has lost going into
   Act 2, half into Act 3 and a quarter before the Last Park, and the map says so at the act's last stop
   ([why](hard-round-2.md#2-what-an-acts-end-gives-back)).

**The numbers** (`content/level.ts`), a foe's written health and hits times these:

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| ordinary | 1.4, 1.1 | 4, 1.7, 4 from his second move on, and 0.68 as he steps in | 6.2, 1.5, 5 from his second move on, and as he steps in 6.5 (4.5 on Regular) |
| hard | 1.68, 1.43 | 5, 1.9 | 4.8, 1.75 |
| last | 1.68, 1.65 | 5, 1.6 | 9.5, 2.4 |

The Prizefighter's health is Suet's kind of number (680 before the level, 3,400 on Hard, and less than the others' share of it on Regular) and his blow is `PUNCH` (8, and 1 more for
each 70 he has lost or has waiting in her line). The Two Brothers have 240 each before the level, 1,200 on Hard, and hit by `PLANK` (12, and 1 more for each 40 between them). The lord's floors and marks are `LORD` (600, 900 and 1,300; a mark costs her 1, 1 and 2), his health and his cart's blow in
the Deep End are `DEEP`, his health, his own blow and what a piece costs her in The Collection, with Block and past it, `COLLECTION`, Suet's pots are `POT` (a landing
of 150 for the first, 70 more for each next one, 25 more for each turn over the fire, and 5 health for each 100 of it from whoever rides on under one), the Last Park's are `PARK_LEVEL`, the
hard rooms' are in `spots-hard.ts`. All its move does to her in one turn has a top, `turn`: 85 health on Hard while it is
in Velvet and until its first turn out, then 50 more a turn (40 and 15 on Regular), her own Block not counted.
Act 1's numbers have not moved but for the Pay Wagon's guns, `GUN`: 2 for each trick in the line she rides on with, on both settings since 29 December ([bosses.md](bosses.md), 1), and its 470 health where it had 430 (280 on Regular, as before). Its second last fight, the Town Clock, has 684 before the level, 1,149 on Hard, and strikes by `CLOCK`
(the hour from turn 2, through Block; on Regular half of it until 29 December). Its third, the Giant at the Gate, has 506 before the level, 850 on Hard, and hits by `HAMMERS`
(8 as the fight opens, then 8 up for the hammer that hit and 8 down for the other; 4 and 4 on Regular until 29 December).

*The gods' daemons* (`mechanics/debt/tuning.ts`) have numbers of their own by act, and stand at one stop of the road or beside the act's boss:
[daemons.md](daemons.md).

*Regular* has 65 in 100 of the health in every act, and 50 of the hits in Act 1 ([below](#regular)); the Giant has 62 in 100 of that health (`APART`). Of 200 first runs a simulated newcomer, who plays any card she
can, reaches Act 2 in 95 and a steadier one in 171. At 60 of the hits it was 73 and 159, since Act 1's places had begun to
ask something of their own. A third of those who still fall do so in the undercity, which is meant to be the hardest road.

**Counted then,** on 23 December 2026 (what is so now is under [Hard, set anew](#hard-set-anew)): whole runs on Hard from the same thirty starts, a few still unfinished when each count was
closed.

| | won | ended in Act 1 | in Act 2 | in Act 3 | at the Last Park |
|---|---|---|---|---|---|
| the strongest test player | 14 of 29 | 0 | 4 | 3 | 8 |
| one with a person's habits | 6 of 28 | 2 | 7 | 5 | 8 |
| `careful`, before its last fault was mended | 11 of 25 | 2 | 4 | 3 | 5 |

So a careful, strong hand wins about half, somebody who plays by habit one in five, and both lose most at the last fight.
Hardly anybody falls to one blow out of good health: of `careful`'s 14 lost runs one went into its last turn with 60
health, one with 33, and the other twelve with 15 or less. Cards taken at random have not been counted on this build. The first two were counted before the
test players' fault at Suet was mended (below), so they win a little more than this now, if anything. Health and turns, in
the fights won:

| `careful` | ordinary | hard | last |
|---|---|---|---|
| Act 1 | 3.1, 2.6 turns | 11.3, 2.0 | 4.7, 3.0 |
| Act 2 | 6.7, 3.4 | 6.8, 3.0 | Suet 12.6, 7.2 |
| Act 3 | 4.5, 4.3 | 4.9, 5.3 | Lord Alabaster 20.9, 5.2 |

The Town Clock, fought on 24 December from twelve doors of the same player, takes between 10.1 (1,080 health) and 13.7 (1,260) in 3.5 turns and more where the Pay Wagon takes
9.3 in 3.0 since it has its guns (3.9 in 2.8 before; the table is from before). Both that and the 13.2 below are with its first guns, 10 and 4 a plate; with 5 and 3 it takes a good third less (`bosses.md`). The Giant at the Gate, from twelve other doors that day, takes
14.6 in 4.4 turns where the Pay Wagon takes 13.2 in 3.1 from the same twelve; nobody fell to either. With a person's habits Suet takes 22.9 and Lord Alabaster 20.4. The Last Park takes 39 from the strongest and from habits
alike, in 6.8 turns for the strongest, before it became one fight on 31 December ([bosses.md](bosses.md), 4).

Two things stand under what was wanted: the hard fights of Acts 2 and 3 take 5 to 7 health and not 10 to 20, and an
ordinary one of Act 3 takes a little less than 5. If Hard is to ask more some day, it is there and not at a last fight.

## Regular

**25 December 2026: from Act 2 on everybody hits as hard on Regular as on Hard** (`REGULAR.hit`: 0.5 in Act 1 as before, 1 in Acts 2
and 3). It is every blow of the acts' foes: a man's first move and his later ones, what he hits for as he steps in, and the bosses'
own (`PUNCH`, `PLANK`, `COLLECTION.own`, `DEEP.blow`). Since the same hits come of them, the rooms of Act 2 begin with the same orders
on both (`ORDERS2`): no turn of the first three is over 50 with nobody felled (`test/later-moves.test.ts`).

What still tells the settings apart: a foe has 65 in 100 of the health, Act 1 hits half as hard, the places ask less, seven rooms of Act 2
have no third lot, an act's end gives back more, the Last Park has numbers of its own, there is no Pebble, and Undo goes back further.

*Why a step at all.* Of forty first runs on Regular by somebody who knows such games and has never seen this one, 29 were won.
Nobody fell in Acts 1 and 2, six in Act 3 and five at the Last Park. The owner, 2026-12-25, of our other game: "Ordinary hallway
fights should cost health." Here one of Act 2 took 5.

*What it does to a fight.* The kept fights of Acts 2 and 3, each fought again alone by a quick test player, before and after: 8.1 health
before and 10.1 after over 123 pairs that had the men's hits and not the bosses' own, 6.4 and 9.7 over 41 pairs of the step whole.
Three fell before and three after in the first, none and one in the second.

*What it is reckoned to do to a run.* Of 100 first runs, 73 now:

| | new runs drawn out of the kept ones | the step laid on the kept runs |
|---|---|---|
| **hits as on Hard** | **55 to 64** | **46 to 61** |
| the acts' ends as on Hard, alone | 70 to 71 | 56 to 63 |
| hits as on Hard, and 60 health to begin with | 44 to 46 | 32 to 45 |
| hits as on Hard, and the acts' ends as on Hard | 50 to 63 | 33 to 51 |

The first column has been the truer one: the same two ways were tried on our other game's last step, and the count came out where the
first said. So this is reckoned to stay above the 30 to 40 that are wanted, and hits can go no further, since they are never to be above
Hard's. If the count says so too, the next number is her health at the start (`economy.maxHp`, one for both settings today).

**Counted: 54 of 100** (the players, 5a91c8ab3a, first runs on Regular, 39 of the forty in): 21 won where 29 of 40 were. None ended in
Act 1, 1 in Act 2, 10 in Act 3 and 7 in the Last Park. A plain fight takes 0.5 health in Act 1, 7 in Act 2 and 10 in Act 3, a hard one
0.5, 7 and 17, a boss 3, 13 and 19. Regular rests now until the owner has said what it should be ([later.md](later.md) has what one
more step could be).

*Found on the way.* A fight took about as much on Regular as on Hard before this: 5.1 and 10.8 in Acts 2 and 3 but for the last ones,
where a person's habits pay 6.2 and 9.8 on Hard. Most of it goes past her Block, for what a place asks and for what her own gifts
cost, so 0.7 of the hits for 0.5 was hardly felt (7.7 to 8.6 over 92 pairs), nor were the places' prices as on Hard (7.1 to 7.6 over 65).

## Act 3 without the small losses

The owner, 31 December 2026: "I find some of the chip damage in Act 3 to be a bit tiresome, though it'll need to be balanced around." And the next
day: "okay, so we can have it occasionally but it's annoying so we should have it be limited".

**Where her health went until then.** Every loss of an act is written down with what took it and whether Block could have met it
(`players/blows.ts`). On Hard a plain fight of Act 3 took 10 to 13 health, nine tenths of it past her Block, and more than half of it
in losses of 1 to 3, three a fight. The men who stand there took one part in fourteen: whoever clears a room a turn never meets their blows, and
the rest went into Block. It was the places: the price tag in five rooms (9 to 14 a fight), 3 for each landing at Bad News and at Play Dead, 6 on the
Stairs, 2 for each trick over six or short of it at the Plaza, 4 for a turn's third trick, 2 for each daemon's kind, 1 for each man or for two tricks as
somebody stepped in. All of it was small, came every turn, and no Block helped. On Regular it was the same in smaller coins.

**The rule since.** Small health every turn is what one plain room and one of the three last fights of the act are about, and nothing else: Attendants,
which hangs its price on the map and has another road beside it, and the Collector's floor, where each trick leaves a mark. A plain room that hurts her besides
does it with one real blow, whose number NEXT IN, the sign or LAND has a turn ahead, and Block meets it. The Ditch's flood (14), two felled at once in Single
File (8), and the heads at Load-Bearing (8 each, or coin, or a card) stay past her Block: each is once, and large, and has a way round it.

| | Until 31 December | Now |
|---|---|---|
| Attendants | the price tag | the same |
| Three Locks | the tag, and 1 for two tricks as somebody steps in | he slams the door back at her: 8 for each trick she landed, up to 48 |
| The Plaza | 2 for each trick over six or short of it | the Attendant who steps in hits for 27, and ropes off her best kind |
| More Attendants | nothing | 27 from each who steps in |
| The Forewarned | 4 for a turn's third trick | the third trick still scores nothing without a fourth; the last Spear hits for 41 as he steps in |
| The Proving Ground | the tag | 32 from each Gunner who steps in, and the cards he shoots out of her hand |
| One for the Wall | the tag | 27 from the first who steps in and 32 from the next, and her best trick on the wall |
| Bad News | 3 for each landing | the Spear hits her for 24 at each landing that leaves him up |
| Poles Apart | a tap | 41 from each who steps in, and then he takes what Block is left |
| Loose Specimens (*The Bailiffs* then) | 2 for the first trick of each one's kind | only his blow; the fourth hits for 12 for each spin that let him in, up to 48 |
| Play Dead | 3 for a landing with Grip left | 32 from each Gunner who steps in, and a card for two tricks alike |
| Still Charging | the tag, and 1 for each who steps in | 24 from each who comes through the glass, two at a time |
| The Stairs of Old | 6 for each landing until her best | a hit of 30 for the same |
| The Oathless | fists of 4, the second through Block | fists of 16, three at the most, one blow of all of them, and Block meets it |

**Counted** from the same doors of the act, the same shuffles, before and now: the strongest test player and one who knows only the genre, and `careful` on more of them
(health a fight; `own`, with the debts she came with; `none`, owing nobody).

| | acts | through | plain | hard | the last | small losses an act |
|---|---|---|---|---|---|---|
| the strongest, Hard, none | 22 | 18, 19 | 11.8, 7.8 | 13.6, 14.8 | 19.8, 22.1 | 11.7, 3.4 |
| the strongest, Hard, own | 21 | 12, 17 | 13.3, 9.4 | 15.1, 15.9 | 19.8, 22.7 | 12.1, 3.6 |
| knows the genre, Hard, none | 21 | 16, 17 | 10.5, 8.5 | 12.2, 9.7 | 18.9, 19.6 | 12.2, 3.4 |
| knows the genre, Hard, own | 20 | 15, 16 | 11.7, 8.8 | 11.5, 11.8 | 19.7, 23.6 | 12.7, 3.4 |
| `careful`, Hard, none | 124 | 80, 88 | 12.0, 9.2 | 14.4, 15.3 | 20.8, 22.5 | 11.9, 3.4 |
| `careful`, Hard, own | 118 | 70, 84 | 13.1, 9.6 | 15.2, 17.7 | 23.4, 22.2 | 11.8, 3.4 |
| the strongest, Regular, none | 20 | 19, 17 | 5.6, 6.1 | 8.3, 7.4 | 16.9, 16.6 | 9.1, 3.4 |
| knows the genre, Regular, none | 26 | 25, 25 | 5.1, 6.2 | 10.1, 6.9 | 11.7, 12.0 | 7.9, 2.4 |

Of 326 acts on Hard 241 are come through where it was 211, so the act is about nine in a hundred easier, most of that with debts owed; her health as she leaves it is the same. Hard fights and the last one cost what they did or a
little more, and a plain one what was wanted of it (5 to 10) where it cost 12. Three in ten cost next to nothing, where it was one in ten, and one in eight more than 20, as before. What decides is whether she has Block for the turn she clears a room on: fought in every room from the act's door, a deck that ends its
turns with next to none pays 24 where it paid 13, and one with 46 or more 11 where it paid 13 (that count is from before those blows that go by her own line had an end).
An act has 3 small losses in place of 12, half of them the tag's. Nearly half of all runs go through Attendants, a third meet the Collector on his floor, and three in ten meet neither.

*On Hard since 2 January* the blows of 27, 32 and 41 in that table are 39, 45 and 58 ([why](#hard-set-anew)). Those the places say themselves are as they were.

*The same look elsewhere.* In Act 2 a plain fight has one or two small losses, half of the health goes past Block, and two rooms charge 5 for a landing (Scouts and The Licensed). In the Last Park nothing small is
the place's: seven tenths of what it takes is the Receiver's own blow.

*The numbers to turn:* `STEPS_IN[3]` (of his first hit), `BLOWS` and the stairs' `steps` (`mechanics/line/spots3.ts`), `FIST` (`spots-hard.ts`). The first of them went up on Hard on 2 January, as far as it goes with every blow under 60. What goes by her own line has an end, 48, or the
biggest landing of a run is what kills her (a line of 27 tricks brought the door down on her for 216). Tried: a blow from both who step in at
the Forewarned (3 of 25 decks fell there), 12 for each trick at Three Locks (70 in one blow for a line of six), and fists of 12 (5 to 8 health, where a hard fight
should cost 10).

## Hard, set anew

**Why.** On 28 December the strongest won 9 of 40 runs on Hard and somebody who knows the genre 5. Then the Bailiffs went, who took a little in every fight, Act 3 lost its small losses, and the last
fight became one boss with one bar. On 1 January 2027, the same forty starts, gifts as the player likes: 18 and 7.

| Runs that ended in | Act 1 | Act 2 | Act 3 | the Last Park | won |
|---|---|---|---|---|---|
| the strongest, 28 December | 4 | 5 | 12 | 10 of 19 | 9 of 40 |
| the strongest, 1 January | 1 | 12 | 7 | 2 of 20 | 18 of 40 |
| **the strongest, now** | 1 | 12 | 13 | 2 of 14 | **12 of 40** |
| knows the genre, 28 December | 1 | 11 | 13 | 10 of 15 | 5 of 40 |
| knows the genre, 1 January | 6 | 16 | 8 | 3 of 10 | 7 of 40 |
| **knows the genre, now** | 6 | 16 | 8 | 4 of 10 | **6 of 40** |

On Regular the second player won 9 of 23 on 1 January (0, 3 and 7 ended in Acts 1 to 3 and 4 of 13 at the Last Park), within the 30 to 40 of 100 that are wanted. Nothing was turned there.

**What was turned,** on Hard alone:

- `STEPS_IN[3]`, the blow of whoever steps in in Act 3: 3 to 4.3 of his first hit. NEXT says it from the first turn and her Block meets it. It is as high as it goes with every such blow under 60.
- What Her Highness's hits begin with (`PARK_LEVEL.hard`): the leap 32 to 56, the arabesque 20 to 36, the pirouette 9 to 16 twice.

"Now" is Acts 3 and 4 played again from the 26 and 18 arrivals at Act 3, and the acts before as they were. One run of the strongest is left out of that, a deck that goes round (No Brakes) and takes hours: it won on 1 January and is
counted as won. Played so with nothing changed the same arrivals gave 17 of 26 and 7 of 18, as in the whole runs. The blow alone took them to 12 and 6, both together to 11 and 6.

What a fight of Act 3 costs the strongest now: a plain one 10.0 health (9.4 before), a hard one 12.0 (10.4), the last 23 (25), each still within what is wanted, in 2.6, 3.5 and 3.8 turns (2.6, 3.5 and 3.4). Single fights hid what the blow does: priced
one by one it cost next to nothing more, for most of it goes into her Block, and over an act it ends nearly twice as many runs.

**Tried at the Last Park and not kept,** from 19 arrivals of the strongest and 10 of the other, each fought once. As it was they won 17 and 8.

| | the strongest | knows the genre |
|---|---|---|
| every hit, and its top, half as hard again | 15 | 6 |
| three times its health, with that | 15 | 5 |
| hits twice as hard at the start | 16 | 5 |
| the same, half as much more a turn, and a higher top | 15 | 5 |
| the same, and three times its health | 12 | 5 |

The hits it has now were tried there with three times the health only: 16 and 5. Six times its health changed nothing either, on the fourteen it was tried on. The last row is the only one that asks the strongest more, and there 4 of the 29 fell from 50 health or more on the very turn it came out. Most arrivals of the strongest
are decks that win in one to three turns whatever stands there, or that lose whatever stands there; six or so are open.

**What the count can't tell.** Forty starts are good to about 15 in 100 either way ([What a count can tell](#what-a-count-can-tell)). Act 2 ends 12 of the strongest's 40, where it ended 5, and nobody has looked at why; whoever wants Hard
kinder begins there.

## Act 1, room by room

A stranger on Hard, 23 December 2026: "most fights ended with my first or second landing, so I hardly saw what the foes do."
These are the ordinary fights of `careful`'s thirty runs. Health is what she has less after the fight, so below 0 she healed
more than she lost. The last column is from [spots.md](spots.md): of twelve meetings, how often the thing the room is there
for came about, for a player who takes it when it suits.

| | fights | turns | over by her second | health | what the room is there for, of twelve |
|---|---|---|---|---|---|
| **A run's first fight** | **30** | **4.1** | **0** | **5.8** | |
| Boots on the Stair | 8 | 3.6 | 0 | 11.4 | she rides on and the back two fall: 6 |
| Wrights at the Bottom | 14 | 4.3 | 0 | 3.1 | a Wright runs after the pram: 11 |
| The Morning Bell | 8 | 4.2 | 0 | 5.0 | the bell rings and they kneel: always |
| **On the streets after it** | **50** | **1.8** | **39** | **0.7** | |
| Pressed Men | 3 | 2.3 | 2 | 5.7 | the Sergeant falls and his men go home: 11 |
| The Holy Stair | 3 | 2.7 | 1 | -0.3 | a landing with one trick in it: 1 |
| Sisters on the Stair | 0 | | | | three landings, each bigger: never |
| The Wrights' Shrine | 5 | 1.2 | 5 | -0.4 | on and off with the same kind: 4 |
| Wrights | 1 | 1.0 | 1 | 0 | he blesses her trick after two turns: not counted |
| Wanted | 8 | 2.1 | 6 | 1.2 | he never knows her: 1 |
| The Bell Tower | 2 | 2.5 | 1 | 2.0 | all three bells come down: never |
| After the Bell | 7 | 1.9 | 6 | 1.0 | nobody can hit her until she lands: always |
| Fair Shares | 4 | 2.5 | 2 | 0.2 | one falls and the rest share out his things: 5 |
| Pressed Men Again | 0 | | | | the tram comes through: 9 |
| The Nave | 5 | 1.4 | 5 | 1.0 | she keeps her first trick through their turn: never |
| Spoken For | 3 | 2.0 | 2 | 1.3 | a grind knocks a stopper into them: 8 |
| The Statue | 4 | 1.2 | 4 | 0 | a tap, and the statue falls: 5 |
| The Closed Bridge | 5 | 1.4 | 4 | -2.4 | she rides on under his Hammer: 2 |
| **The undercity** | **36** | **2.7** | **17** | **4.6** | |
| Brother Many | 18 | 3.2 | 4 | 3.6 | he falls and is two: always |
| Health and Safety | 9 | 1.8 | 8 | 5.2 | Bedtime hits harder for each ride: not counted |
| The Reading Room | 9 | 2.4 | 5 | 6.1 | her third trick scores nothing: not counted |

She lands on nearly every turn, so the turns are landings too. Five of the runs also kept what the foes did: in a run's first
fight they made 3.8 of the 6.6 moves they showed, in the undercity 1.8 of 4.3, and on the streets after it 0.8 of 2.6, none
at all in three fights of five. So the stranger is right about the streets, and not about the first fight or the undercity.

## In Act 3 a slow deck pays

On 24 December 2026 twenty starts on Hard were each played with three decks: the first ten cards and nothing else won 7, cards
taken at random 10, cards chosen with care 11. So what she took hardly mattered. The three came apart in Act 2 and nowhere after
it, and the ordinary fights of Act 3 showed why. They have three rooms, and no landing does better than a room a turn. A turn that
cleared one cost any deck 1 to 2 health, for whoever stepped in. A turn that didn't cost 0.9. To be slow was free.

Since then it is the other way round. Whoever stepped in only tapped her from that day to 1 January 2027 (`STEPS_IN`, 1.3 of his first hit before, 0.3 then; now it is a blow again, [above](#act-3-without-the-small-losses)). A man's first
move hits as it did, so her first turn is what it was, and every move after it is at `later`, 5 where it
was 1.5: a Mummer's Slapstick 45 on Hard, an Attendant's Sweep 45, a Framer's Hang It Up 65. It stands over him for the turn she has to
answer it. Whoever comes later opens on a hard one: he does nothing the turn he steps in, so she has hers to fell him, and if she
does it costs her nothing. On Regular they hit the same. A move that a room opens on stays light (the Framer's Frame It at
One for the Wall), and at Bad News the Long Mask opens on Foreseen, the first of his two. In Private View and before Lord Alabaster the same
men hit as they did (`even`), and the Oathless step in for 12 as before.

The same twelve meetings for each deck: six runs' boards at the door of Act 3, two rooms each of four (The Attendants, First Night,
One for the Wall, Next in Line). Health a fight, then turns. The later counts have the cards of Acts 2 and 3 fixed as they are
offered. The last column is the other eleven rooms, two meetings each:

| | before | hard later moves | and whoever comes later opens on one | the other eleven rooms, now |
|---|---|---|---|---|
| the first ten cards | 4.2, 5.0 | 12.5, 5.1 | 16.6, 4.8 (one fell) | 15.3, 5.1 |
| cards at random | 8.2, 3.6 | 5.2, 3.3 | 6.1, 3.3 | 4.2, 4.0 |
| cards chosen | 3.8, 3.4 | 2.6, 3.2 | 2.6, 3.2 | 3.9, 3.2 |

So a chosen deck pays no more than it did, and the first ten four times as much. Over all fifteen rooms the middle fight costs the first
ten 10 and either of the others 3: chance and choice are still not told apart here. The dearest rooms
for the first ten are First Night (70 and a fall), One for the Wall (51), Two Bidders (49) and The Play, Again (47).

Two Bidders used to pay a card already Fixed. Every card offered in Act 3 is that now, so he bids a second card.

### Act 2 in the same shape, on Hard

Twelve rooms, two meetings a deck, from boards that runs brought to the end of Act 1. Health a fight, then turns:

| | before | now | the worst single turn of the 24, before and now |
|---|---|---|---|
| the first ten cards | 15.7, 5.0 | 29.4, 4.8 (two fell) | 27, 46 |
| cards at random | 10.6, 3.7 | 12.3, 3.8 | 23, 33 |
| cards chosen | 12.0, 3.3 | 11.4, 3.1 | 19, 27 |

A Greedygut's Bite is 40, the Bought's Lash Out 28, a Trooper's Bayonet 21, a Privateer's Fee 20. All of them at once
would end a middling deck that saw them come (69 at the Flyover), and in whole runs 16 of 37 fights were over in two or three turns, before a
third move is made. So the hardest move of a room comes on her second turn, from as many of them as make 50 together with nobody
felled (`HARD_ORDERS2`). In Gravy and The Long Trench that is the Greedygut's Bite, and the other waits. The act's first fight used to have its second Greedygut step
in with his teeth in her, and that alone cost a chosen deck 20 more, so he takes hold of her first.

Regular's Act 2 stayed as it was that day, since a newcomer's small deck is just whom this meets. Since 25 December it has the
same hits and the same orders (`ORDERS2`), without the third lot ([Regular](#regular)).

## In Act 3 whoever steps in does his own trick

(The tables here and in the next part were counted before the hits moved, on 24 December. What a room asks in health has changed since:
[Act 3 without the small losses](#act-3-without-the-small-losses).)

Act 3's ordinary rooms were a walk for a strong deck. It clears a room a turn, and whoever steps in sits that turn out,
so in most rooms hardly a foe lived to do what it is there for. More health or harder hits would have ended the middling
decks first. So the newcomer does the room's own thing as he comes in (`arrives` on the place's row,
`mechanics/line/spots3.ts`; the rules are in `mechanics/line/arrives.ts`). NEXT IN shows it from the first turn and LAND
says what this landing would bring, from the same function that does it. It takes cards, a kind of trick, Block, coin or
a scoring trick more than health, and she can always answer it with how she lands.

Counted with ten strong decks and twelve middling ones, one fight in each room, on Hard. Before and after are the same
decks and the same player. Health, then turns:

| | what whoever steps in does | strong, before | strong, now | middling, before | middling, now |
|---|---|---|---|---|---|
| The Attendants | hits (one Attendant fewer) | 8.3, 7.0 | 4.5, 4.1 | 12.5, 7.7 | 8.7, 6.0 |
| The Play | hits harder for every two tricks | 10.4, 2.3 | 7.4, 3.4 | 9.3, 4.2 | 8.3, 4.9 |
| The Plaza | ropes off the kind the line has most of | 7.3, 3.2 | 6.5, 3.4 | 10.3, 3.8 | 8.0, 4.4 |
| More Attendants | two at once, behind the rope | 4.3, 3.4 | 4.9, 3.3 | 8.9, 4.6 | 10.6, 4.6 |
| The Forewarned | the next turn's first trick scores nothing | 9.0, 3.6 | 7.3, 3.6 | 9.6, 5.4 | 9.9, 5.5 |
| The Ditch | a landing stops at one | 5.2, 3.4 | 3.4, 5.7 | 6.5, 4.9 | 4.9, 5.8 |
| First Night | cuts a card a star | 12.2, 2.2 | 2.7, 3.4 | 4.7, 2.9 | 1.8, 4.1 |
| One for the Wall | hangs the landing's best trick | 2.5, 4.0 | 3.1, 3.9 | 7.6, 5.2 | 7.9, 5.3 |
| Bad News | hits, and each landing costs less | 5.9, 2.0 | 7.9, 3.1 | 6.8, 2.2 | 8.1, 3.2 |
| Next in Line | hits (one Mummer more) | 8.1, 2.5 | 10.5, 3.6 | 8.7, 3.2 | 9.6, 3.8 |
| Two Bidders | takes the Block she has left | 4.2, 3.1 | 4.3, 3.2 | 3.3, 4.9 | 3.9, 5.2 |
| The Bailiffs | a fourth, who counts spins | 1.3, 2.5 | 8.6, 6.4 | 10.7, 2.6 | 8.7, 5.2 |
| The Play, Again | cuts a card for each two alike side by side | 12.1, 3.1 | 5.1, 3.4 | 17.0, 3.7 | 9.5, 3.8 |
| A Long Way for a Bag | takes 10 coin each | 9.4, 2.6 | 0.3, 3.4 | 10.7, 2.7 | 5.4, 4.1 |
| The Stairs of Old | next turn two alike in a row score nothing | 2.2, 3.5 | 2.2, 3.4 | 4.7, 3.9 | 5.3, 4.0 |
| all, on average | something of its own in each | 6.8, 3.2 | 5.2, 3.8 | 8.8, 4.1 | 7.4, 4.7 |

A strong deck now meets about three things foes do in a fight. It loses less health than before, not more, and pays the
rest in cards, tricks, Block and coin. In eight of the fifteen rooms it still loses less than the 5 health asked for
above. The Bailiffs and the Ditch run past five turns. No strong deck fell, before or now. Of the middling decks' 180
fights 3 were lost before and 5 now, which one fight a room can't tell from chance.

## Five rooms that ask a strong deck something

In these five a deck that clears a room a turn still had turns with nothing to decide, whoever stepped in. On 24 December
each got one new rule in place of an old one: [act3-asks.md](act3-asks.md) has the rules and what they ask. So the rows of
More Attendants, the Ditch and Next in Line in the table above are from before that. Counted like the table, with ten strong
decks and twelve middling ones, one fight each on Hard; Scouts with twelve decks at the door of Act 2. Health, then turns:

| | the price now | strong, before | strong, now | middling, before | middling, now |
|---|---|---|---|---|---|
| The Ditch | 20 health when the damage in it reaches 500 | 3.4, 5.7 | 3.4, 3.2 | 5.1, 5.4 | 2.9, 3.4 |
| More Attendants | the landing's last trick, or its Fix, twice | 6.2, 3.5 | 0.3, 3.3 | 10.0, 4.6 | 7.1, 4.0 |
| Next in Line | 8 health for two at once | 10.5, 3.6 | 6.6, 2.6 | 9.6, 3.8 | 6.8, 3.0 |
| Private View | 8 health, 25 coin or a card for each one felled | 12.1, 4.3 | 10.1, 5.3 | 17.5, 5.8 | 14.2, 5.0 |
| Scouts | a tenth of what he is dragged for (since then: of the health he loses) | | | 5.2, 3.0 | 6.7, 3.0 |

No middling deck finds one of them dearer by more than a point or two, and none fell, where four had. A strong deck loses no
more health than it did. What it pays now is a card for the rest of the run, coin or a short hand, and it chooses which.

Three fights went past nine turns. One is a deck in the Ditch whom nobody can hurt and who lands little: ten turns, eleven
before. Two are strong decks in Private View, twelve and eleven turns where it was three and four, and that is the player who
counts: it hands a turn that costs health to a search that would rather let a line grow. One of them had 2,700 on the line on
turn 2, enough for the room, and rode on for six turns.

The same decks again once every later move in Act 3 was at 5 and whoever came later opened on a hard one (above): the Ditch 4.6,
3.2 and 3.5, 3.2; More Attendants 0.3, 3.1 and 9.9, 3.9; Next in Line 7.4, 2.6 and 6.8, 3.1, the strong ones first. Nobody fell and
no fight went past seven turns. The three that More Attendants costs a middling deck more are one fight of twelve, 59 health in
five turns. At Next in Line the front man's hard move counts twice like his others, 45 twice, for the turn she has to fell him:
these decks did.

## Tried and not kept

- *Two rooms for three in Act 3's ordinary fights, with half as much health again on everybody.* Meant to pay a big landing, and
  it cost the chosen deck as much as the first ten: 9.3 and 9.9 health a fight, for 3.8 and 4.2. Two who stand and strike at once
  hit whoever builds for landing. With only one of the two swinging it was 8.4 and 5.4.
- *Every hit of theirs harder (4 for 1.5), the first one too.* It told the decks apart best, 18.4 health for the first ten and 5.0
  for the chosen, but 12 of the 18 came on turn 1, and one deck lost 58 there.
- *Whoever steps in in Act 2's ordinary rooms on Hard hitting as hard as on the road* (`STEPS_IN` 1.5 for 0.4, 24 December). Meant
  for the fights that are over before anybody's second move. It cost whoever chose their cards as much as the first ten: 14.5
  health for 11.4, and 32.1 for 29.4 (24 meetings each). At 3 it was 23.8 and 39.5. Real decks from Suet's door, in four of the
  rooms: 1.6 for 1.0 with a small one (no card taken after a fight, most of its tricks bought), 4.2 for 3.1 with a chosen one. Everybody clears a room a turn, so everybody meets it.
- *Act 3's hits as they were (2.4) with a third room.* The rooms were right and the blows were not: a run ended at one blow.
  So the rooms stayed and the hits came down, the foes' own turns most.
- *The lord with floors of 1,700, 2,400 and 3,400.* None of ten careful runs got past him. Longer is dearer for a middling
  deck and nothing to a strong one.
- *The Last Park with hits of 27, 30 and 35 on its first three turns.* A strong deck could fall on the third. It begins a
  third lighter and grows.
- *Marks at 1, 2 and 3.* It asked most of whoever plays most, which is right, but it took about 10 more from a middling deck.
- *His marks at 1, 1 and 1, two of them rubbed out a turn, or three wanted for four.* None moved what he costs by more than
  3 health.
- *A Bailiff who stops at 40 in Act 3, for 60.* It saved under a point at the lord, because he opened there already. His
  first hit was the trouble, not his last.
- *More of the same in Act 3's ordinary rooms.* A third room behind the rope at More Attendants and a third at the
  Ditch, both far past five turns, and a fifth Bailiff (more coin for her, nothing asked).
- *A Framer and an Attendant stepping in together at More Attendants.* 13.8 health from a middling deck, dearer than
  any of these rooms is now.
- *A number that rises with each landing at the Stairs of Old.* The middling decks went from 4.7 health to 9.1 and the strong ones
  didn't move.
- *Whoever steps in sweeping up what stays of her line.* A strong deck keeps nothing in it.
- *Both Critics cutting by the stars at First Night.* Two turns running with one card in hand.

## What a count can tell

Thirty runs tell a wall from a door and nothing finer. If a player truly wins 40 of 100, thirty runs show anything from 7 to
17 wins, 19 times in 20. To tell 35 from 50 takes about 170 runs of each. One fight from eight doors tells who loses, and the
health it costs to about 10. So these numbers are a first setting, not a proof.

**The test players had faults of their own at the three last fights, and each made the fight look deadlier than it is.** They
search one turn ahead, and each time something the fight still held in store was read as a loss to her when it came:

- The lord gets up on a new floor when he falls, so felling him looked worse than riding on.
- Suet's next pot comes with a Greedygut to carry it, so tipping a pot looked worse than leaving it over the fire. He ended
  6 of 14 lost runs, four of them on turns 15 to 17. Four of the six, played again once it was mended, were won.
- A line that was already enough was ridden for three more turns behind her Block at each of the Receiver's parts, until they
  had closed in, on turn 20 and later.

The first two are mended, the third only in part (`mechanics/line/value.ts`, each with a test in `test/boss-habits.test.ts`):
in eight later fights at the Last Park the careful one still rode on in 30 of the 67 turns with the Receiver out, though its
line would have felled it (some of those rides may be right), and often past turn 10, when they close in through Block. So the Last Park still looks longer
and deadlier for it than it is. Mend that before anybody counts the park again. A count of those fights from before 15:26 UTC
on 23 December 2026 can't be set beside a later one.

## Open

- The plain Fight on the map is never the right stop on Hard: going to one wherever there is one won 3 of 19 starts where the
  strongest way wins 14. It pays too little.
- The Last Park ends 2 of the 14 runs the strongest test player brings there now, and 4 of the 10 of the one who knows the genre. Finished decks win it in one to three turns whatever its numbers are,
  so if it is to ask the strongest more, it takes a rule and not a number ([below](#hard-set-anew)).

## A trick again is worth less

The very same card in one line counts whole, half, a quarter, then for nothing (`LineTuning.stale`, `mechanics/line/stale.ts`), so a deck of a few cards pays for under two laps, and more different tricks pay for more.

**So do the cards it draws and the energy it gives.** Until 24 December these stayed whole, and that was the one way left to a turn without an end: a few cards at no cost that draw each other, common ones, in a deck cut to nine. Such a turn asked for nothing. It added nothing past its second lap, but it put the whole deck on the line every turn, and only the game's limit of thirty cards stopped it. Now a card that draws one draws it twice in a line, two are 2, 1, 1, three are 3, 2, 1, and every line has an end that can be counted out: the cards in it. To go on she lands, or rides on and takes the hit.

| Somebody who only goes on, cards played in three turns ridden | before | now |
|---|---|---|
| Two Drop Ins in a deck of nine | 30, 30, 0 | 12, 1, 4 |
| Two Scouts in a deck of eight | 30, 30, 3 | 10, 3, 5 |
| Two Scouts and a Mixtape in a deck of nine | 30, 6, 30 | 13, 6, 4 |
| Nine cards at no cost, five of them fixed | 30, 30, 30 | 18, 6, 5 |
| Two Mixtapes in a deck of seven | 6, 6, 3 | 6, 6, 3 |
| Two Fingerflips under Twin Tail | 7, 7, 7 | 7, 6, 6 |

**One rare part turns it round** for one kind of trick a turn, No Brakes: the second counts twice, the third three times, and with two or three free tricks of the kind that draw, a small deck goes round until she lands. That is the turn without an end again, for a rare find and two more, and not for commons alone; without the part none was found in 70,700 small decks. The stop at thirty cards a turn is gone with it, since nothing else comes near ([round.md](round.md)).

Two cards are outside it on purpose. Slow Grind triples when she rides, and Muscle Memory doubles when her deck is shuffled, so neither is a trick done again: of 24 strong decks ridden on for up to twelve turns without a landing, the two built on these grew without end and the rest went flat or crept by the fourth lap. What they cost is turns, and from turn 10 the foes close in through Block, twice as hard each turn. They stay as they are: wild, and paid for.

Tried against (whole, half, half, half), which never stops adding, and against going by the card's name, which makes three of the first deck's ten cards stale before any has come round.

Tried too, with the cards and the energy: whole until the card counts for nothing, and then none (branch `skate/try-stale-last`). It ends the same turns, but later: 26 cards for the nine at no cost, and of 17,900 small decks 97 have a turn of forty moves or more, where the halves leave 13. The halves stay, since they cost a strong player no wins: 10 of 17 runs, beside 11 and 12 from the same starts on the two builds before.

| What a line deals, all of it landed at once | first lap | second | third | fourth | tenth |
|---|---|---|---|---|---|
| Six different tricks, without the rule | 114 | 312 | 594 | 1152 | 5760 |
| Six different tricks | 114 | 241 | 286 | 286 | 286 |
| Six, never less than half | 114 | 241 | 413 | 756 | 3384 |
| Twelve different tricks | 390 | 811 | 1132 | 1147 | 1147 |
| Two tricks, three cards of each | 63 | 149 | 176 | 176 | 176 |
| Two tricks, three cards of each, by name | 33 | 33 | 33 | 33 | 33 |
