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

**Now** (2 January 2027, whole runs; those that a test player thinks about for more than half an hour are left out, one of forty of the one who knows the genre and up to five of twelve of the strongest):

| | won | ended in Act 1 | Act 2 | Act 3 | at the Last Park |
|---|---|---|---|---|---|
| Hard, knows the genre | 6 of 40 | 8 | 16 | 5 | 5 |
| Hard, the strongest | 10 of 21 | 3 | 3 | 2 | 3 |
| Regular, knows the genre | 16 of 39 | 0 | 10 | 8 | 5 |
| Regular, the strongest | 6 of 7 | 0 | 1 | 0 | 0 |

So Regular is where it should be, and Hard is for somebody who knows the genre, who falls mostly to the last fights of Acts 1 and 2. For the strongest Hard is kinder than wanted: a fight of Act 3 costs it 6 health, and its decks are finished
by then ([Open](#open)). What an ordinary fight takes and how long it lasts, Acts 1, 2 and 3: on Hard 3.9 health in 3.0 turns, 6.5 in 3.2, 5.6 in 3.9 from the one who knows the genre; on Regular 0.7 in 2.0, 3.7 in 2.7, 7.6 in 3.9. Act 3's two hard fights have been made a little harder since these runs.

## What stands

**The rules come before the numbers.** Power doubles from act to act in a deck that works, so more health for everybody is
nothing to a strong deck and the end of a middling one. These ask something of every deck, and from Act 2 on more of a slow one:

1. *Everybody acts by himself.* Whoever stands there makes his move every turn, whatever she does or doesn't do; what a place or a foe makes of her own tricks is
   the second thing in a fight and never the only one. What he will do stands over him a turn before, and there is more than one answer to it: fell him, block it, hold him
   back where the place or a card lets her, or take it. `players/alone.ts` tells, for every fight, what comes of a turn in which she does nothing and of one with a single small landing.
2. *Whoever comes in does nothing to her that turn.* Felling somebody is never what gets her hit. NEXT says who comes and when. That is so in
   every fight of the first three acts, on both settings (`test/arrives.test.ts`). On Hard, in the seven rooms of
   Act 2 with a third lot (`THIRD2`), whoever is next steps in as soon as only one of them is left ([hard-round-2.md](hard-round-2.md)).
3. *Rooms, not health.* A landing reaches only those who stand there, so a fight is as long as its rooms. Every ordinary
   fight of Act 2 has two (`WAVES2`). In Act 3 a landing stops at each of them in his own way, and two stand there as long as anybody is to come
   ([below](#act-3-two-stand-there-and-a-landing-stops)).
   *Whom she leaves standing hits hard:* in the ordinary fights of Acts 2 and 3 a man's first move is light, and every hard one after it
   3 times harder in Act 3 and 2.4 times in Act 2. Not in the Field Kitchen and the Crater, whose own rules hold her there.
4. *Cards offered later come fixed*, half of them in Act 2 and all from Act 3 on, a rare never (`upgradedOfferByAct`,
   `content/index.ts`). So a card taken late is worth more than an Ollie she has had fixed.
5. *Put a card in the line first.* What stayed in the line after a landing doesn't land again by itself (`onlyStayed`,
   `mechanics/line/payload.ts`). She may ride it, or play one card and land it all.
6. *A trick again is worth less* (below).
7. *Each last fight by its own rule* ([bosses.md](bosses.md)): men who are paid in plates, pots that hang between her and
   Suet, a floor that has to be marked three times over, and a Receiver that wears the Block she has left and hits harder for it.
8. *A price for what she plays, in one plain room of Act 3, on Hard.* At Attendants one kind of trick costs nothing, and the
   first trick of any other kind 3 health, each turn (`PRICE`). The tag is on the map, and the other road of that fork has
   none ([hard-round-3.md](hard-round-3.md#1-the-price-tag)).
9. *What an act took from her stays on her, on Hard.* Its end gives back nine tenths of the health she has lost going into
   Act 2, half into Act 3 and a quarter before the Last Park, and the map says so at the act's last stop
   ([why](hard-round-2.md#2-what-an-acts-end-gives-back)).

**The numbers** (`content/level.ts`), a foe's written health and hits times these:

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| ordinary | 1.4, 1.1 | 4, 1.7, 4 from his second move on | 6.2, 1.5, 4.5 for his hard moves |
| hard | 1.68, 1.43 | 5, 1.9 | 4.8, 1.75 |
| last | 1.68, 1.65 | 5, 1.6 | 9.5, 2.4 |

The Prizefighter's health is Suet's kind of number (680 before the level, 3,400 on Hard, and less than the others' share of it on Regular) and his blow is `PUNCH` (8, and 1 more for
each 70 he has lost or has waiting in her line). The Two Brothers have 240 each before the level, 1,200 on Hard, and hit by `PLANK` (12, and 1 more for each 40 between them). The lord's floors and marks are `LORD` (600, 900 and 1,300; a mark costs her 1, 1 and 2), his health and his cart's blow in
the Deep End are `DEEP`, his health, his own blow and what a piece costs her in The Collection, with Block and past it, `COLLECTION`, Suet's pots are `POT` (a landing
of 150 for the first, 70 more for each next one, 25 more for each turn over the fire, and 5 health for each 100 of it from whoever rides on under one), the Last Park's are `PARK_LEVEL`, the
hard rooms' are in `spots-hard.ts` (the fist at the Oathless 32, 22 on Regular), and the Great No's with the other foes of Act 1 (240 health before the level; 7 a hit on Hard, once and once more for each of his signs). All its move does to her in one turn has a top, `turn`: 85 health on Hard while it is
in Velvet and until its first turn out, then 50 more a turn (40 and 15 on Regular), her own Block not counted.
Act 1's numbers have not moved but for the Pay Wagon's guns, `GUN`: 2 for each trick in the line she rides on with, on both settings since 29 December ([bosses.md](bosses.md), 1), and its 470 health where it had 430 (280 on Regular, as before). Its second last fight, the Town Clock, has 684 before the level, 1,149 on Hard, and strikes by `CLOCK`
(the hour from turn 2, through Block, and three hours on in a turn without a trick). Its third, the Giant at the Gate, has 506 before the level, 850 on Hard, and hits by `HAMMERS`
(8 as the fight opens, then 8 up for the hammer that hit and 8 down for the other; 4 and 4 on Regular until 29 December).

*The gods' daemons* (`mechanics/debt/tuning.ts`) have numbers of their own by act, and stand at one stop of the road or beside the act's boss:
[daemons.md](daemons.md).

*Regular* has 65 in 100 of the health in every act, and 50 of the hits in Act 1 ([below](#regular)); the Giant has 62 in 100 of that health (`APART`). Of 200 first runs a simulated newcomer, who plays any card she
can, reaches Act 2 in 95 and a steadier one in 171. At 60 of the hits it was 73 and 159, since Act 1's places had begun to
ask something of their own. A third of those who still fall do so in the undercity, which is meant to be the hardest road.

## Regular

From Act 2 on everybody hits as hard as on Hard (`REGULAR.hit`: 0.5 in Act 1, 1 in Acts 2 and 3). What tells the settings apart: a foe has 65 in 100 of the health, Act 1 hits
half as hard, the places ask less, seven rooms of Act 2 have no third lot, an act's end gives back more, the Last Park has numbers of its own, there is no Pebble, and Undo goes
back further. Hits can go no further, since they are never to be above Hard's. If Regular is to ask more, the next number is her health at the start (`economy.maxHp`, one for both
settings today); [later.md](later.md) has what one more step could be.

## Act 3: two stand there, and a landing stops

By Act 3 a line lands for hundreds and then for thousands. A landing that runs through everybody clears a room a turn, and then nobody who stands there ever makes a move: the only thing left
that could hurt her would be a price on felling them. So instead a landing stops, at each of them in his own way, and she chooses whom.

- **Each of the Collector's exhibits stands on his own base** (`FoeLine.stops` `base`: Crusher, Spear, Gunner, Magnet, the Preserved, the knights): what's left of a landing on
  somebody else doesn't reach him. He takes a landing of his own.
- **An Attendant holds the rope** (`rope`): a landing goes no further than him. What's left of one on an exhibit does go on into him. So a landing on the one on a base takes the
  Attendant beside him too, and one on the Attendant takes nobody else.
- **Two stand there as long as anybody is to come** (`SpotRow.beside`): as soon as only one is left as her turn ends, the next steps in beside him, and does nothing that turn. Not at Still Charging,
  where the trick is to leave one of them alone, nor at Single File, which keeps its own line.
- **One of them has his arm up, and the other hasn't** (`ORDERS3`): a man's first move is light and the one after it is his hard one, and of those who stand there as the fight opens the second is a turn
  behind the first. Whoever comes in begins with his light one. So on each of her turns there is one to fell before his hard blow comes down, or to block, and the one she leaves only jabs.

So a turn with one landing in it costs her a jab, a turn without one costs a hard blow or the Block for it, and whoever lands twice in a turn, or on everybody, has earned a turn without either. Small losses that
no Block helps against are one plain room's own, the price tag at Attendants on Hard, and one of the three last fights', the Collector's floor.

**Counted** (the strongest test player and one who knows only the genre, each with twelve decks as they come to the act, every room from the same doors, Hard, nobody owed; `players/blows.ts --rooms`):
a landing is for about 300 and fells one; a plain fight costs 4 health and 4 turns, most of them nothing and the dearest 48. Nine tenths of what is lost is a foe's move that stood over him for the whole of her turn, or the price tag;
the rest is what her own cards and gifts ask. The five decks that end their turns with the least Block (10 to 18) live by felling and pay 6 a fight (14 at the most), the seven with a wall of it (65 and more) pay 3.

*The numbers to turn:* `LEVEL[3].plain.later` for the hard blows and `hit` for the jabs; then who comes, in `WAVES3`. Health asks nothing of a line that multiplies.

## The least she can lose

What nobody could have helped: each fight opened from decks that runs bring to it (Act 1's ordinary ones from the first ten cards), at full health, on several shuffles, and every way of playing her first two hands
tried (`players/least.ts`). On a middling hand no fight takes more than an eighth of her health on turn 1 or on turn 2, and on a poor one (three in four are kinder) none more than a fifth:
what costs more than that she has chosen. Of Act 3 only the Collector himself is among the worst ten. In a share of her most health, the middling hand and the poor one:

| Hard | turn 1 | turn 2 | Regular | turn 1 | turn 2 |
|---|---|---|---|---|---|
| The Collector, The Collection | 0, 0 | 7%, 19% | The Flyover | 0, 11% | 0, 0 |
| Fair Shares | 0, 19% | 0, 0 | Suet the Cook | 0, 2% | 3%, 10% |
| Boots on the Stair | 0, 1% | 13%, 14% | The Collector, The Collection | 0, 0 | 3%, 9% |
| Pressed Men | 11%, 13% | 0, 0 | Scouts | 0, 0 | 4%, 7% |
| Pressed Men Again | 11%, 13% | 0, 0 | The Licensed | 0, 4% | 0, 7% |
| Scouts | 0, 0 | 7%, 13% | The Huntsman | 3%, 6% | 0, 6% |
| The Licensed | 0, 6% | 7%, 11% | The Collector, The Deep End | 0, 0 | 3%, 5% |
| Suet the Cook | 0, 4% | 7%, 11% | The Gatehouse Clock | 0, 0 | 3%, 4% |
| The Huntsman | 4%, 7% | 6%, 11% | The Collector, his floor | 0, 0 | 2%, 4% |
| The Flyover | 0, 11% | 0, 0 | The Two Brothers | 0, 0 | 0, 3% |

Of 2,720 openings on each setting 2.6 in 100 on Hard and 1.1 on Regular cost more than a fifth in one of the two turns whatever she does.

Who sets a fight's first moves keeps it so: two hard blows never come down together before her third turn with nobody felled, and whoever no landing reaches yet makes his light move meanwhile (`ORDERS2`, `ORDERS3`; the
Attendant of Acquired, the second Greedygut before Suet, the third of the Loose Specimens).

## What a line gains by itself

A combo is something she does; a line that grows by hundreds while she plays nothing is a gift. `players/idle.ts` lays a line on turn 1 and rides it four turns with nothing played, for every card, part and gift and every two of them, in
both orders, with a deck that is shuffled every turn and with a large one, without Block and with 200. What goes up by 90 points or symbols a turn, or doubles what it lands for:

| | a turn, with nothing played | what it costs her |
|---|---|---|
| Dead Weight, then Ghost Ride, with 200 Block | 204 points: 35, 239, 443, 647, 851 | a wall of Block that stays, or is made again |
| Slow Grind | three times itself: 4, 12, 36, 108, 324; all of it three times with the Jammed Scoreboard | the ride |
| Take the Hit | what hurt her: 73 points, 302 before Ghost Ride, 436 with the Jammed Scoreboard | her health |
| No Pads with the Knee Pads | 145 points | her Block |
| Muscle Memory in a deck of which fewer than five cards go round | its symbols twice over, 2.8 times with the Pro Model: 6, 12, 40, 152, 600 | a deck that thin; in one of 20 cards it does next to nothing |
| Any Second Now, or Seeing Stars | what it lands for, twice over | the hit they close in with, which doubles too |

All of them stand: each is two things found or a price paid, and a ride costs a hit that doubles with each turn she doesn't land. Magazine Shin Guards were the one that paid for nothing: they count Block a hit takes off her, and not
what falls off unused.

## The Last Park's hits

What Her Highness's hits begin with on Hard (`PARK_LEVEL.hard`): the leap 56, the arabesque 36, the pirouette 16 twice. From 19 arrivals of the strongest and 10 of somebody who knows the genre, each fought once,
17 and 8 win with a leap of 32, and:

| | the strongest | knows the genre |
|---|---|---|
| every hit, and its top, half as hard again | 15 | 6 |
| three times its health, with that | 15 | 5 |
| hits twice as hard at the start | 16 | 5 |
| the same, half as much more a turn, and a higher top | 15 | 5 |
| the same, and three times its health | 12 | 5 |

Six times its health changed nothing either. Most arrivals of the strongest are decks that win in one to three turns whatever stands there, or that lose whatever stands there; so if it is to ask them more, it takes a rule and not a number.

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

## Act 2's hard moves

A Greedygut's Bite is 40, the Bought's Lash Out 28, a Trooper's Bayonet 21, a Privateer's Fee 20. All of them at once
would end a middling deck that saw them come (69 at the Flyover), and most fights are over before a
third move is made. So the hardest move of a room comes on her second turn, from as many of them as make 50 together with nobody
felled (`ORDERS2`, on both settings). In Gravy and The Long Trench that is the Greedygut's Bite, and the other waits.

## Tried and not kept

- *Whoever steps into a cleared room hits her, or takes coin, Block or cards, as he comes.* It asks for a wall of Block all the time, and it is felling somebody that brings the blow down.
- *Every hit of theirs harder (4 for 1.5), the first one too.* 12 of 18 health came on turn 1, and one deck lost 58 there.
- *The lord with floors of 1,700, 2,400 and 3,400.* None of ten careful runs got past him. Longer is dearer for a middling
  deck and nothing to a strong one.
- *Marks at 1, 2 and 3.* It asked most of whoever plays most, which is right, but it took about 10 more from a middling deck.
- *His marks at 1, 1 and 1, two of them rubbed out a turn, or three wanted for four.* None moved what he costs by more than
  3 health.
- *A number that rises with each landing at the Stairs of Old.* The middling decks went from 4.7 health to 9.1 and the strong ones
  didn't move.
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
- Hard asks too little of the strongest: 10 of 21 where 20 to 30 of 100 are wanted. Its hard fights of Act 3 cost it 1.4 health, for it ends its turns with 50 Block. Harder blows end the others first; what would
  ask it something is a rule that a wall of Block is no answer to, seen a turn ahead like the rest.
- On Hard 16 of 40 runs of the one who knows the genre end in Act 2, 14 of them at its last fight, which they come to with 50 health of 70.
- Finished decks win the Last Park in one to three turns whatever its numbers are, so if it is to ask the strongest more, it takes a rule and not a number ([above](#the-last-parks-hits)).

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
