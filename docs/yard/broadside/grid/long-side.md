# THE LONG SIDE: the ship as a tableau

**The heart.** Her deck is two rows of six cells, one down each side, and every cell is as big as a whole driver; what you lay in a cell guards it at once and goes off from next turn. She goes on by what you ordered last turn, so whoever stands beside her slides back past three of your cells, and each loaded one does its work on him in turn. A side that honks is empty afterwards: attack with everything and you have no blockers.

**Squares**, because a cell must meet a space edge to edge, and her 2 x 6 hull swung 90 degrees about its middle covers squares exactly. **She never moves on the screen; the town slides and swings around her.** Your tableau is always in the same place, she is always the biggest thing in the picture, and it fits a phone held sideways (14 x 8 spaces).

Files beside this one: `model.mjs` (rules), `players.mjs` (dull and clever players), `count.mjs` (decks), `hand.mjs` (the fight below, move by move), `refresher.mjs`.

## 1. The rules of a turn

You have 3 gas and five cards. Each turn you decide three things, in any order:

1. **Lay** cards in bare cells. A card guards its cell now and goes off from next turn.
2. **Honk or hold**, for each side.
3. **The wheel, for next turn**: ahead, left or right. Between two swings she must go ahead once.

Then END, and this happens, exactly as shown:

4. **She does what you ordered last turn.** Ahead is two spaces: whoever stands beside her slides past two more cells toward her back. A swing turns the town a quarter round her: he meets the cell where he stood and the one where he ends. On a side that honks, each loaded cell goes off once, at the first ship that comes in front of it. Then that side is empty.
5. **The drivers come** to the spaces they announced, and each hits the cell he stops beside. The card in it takes the hit and breaks. A bare cell costs you 1 hull, of 10.
6. **Nobody stops in her shadow**, the spaces she will cover next turn. Whoever meant to takes the nearest free space beside her and hits there.
7. **A driver's number is the hits that wreck him in one turn.** Next turn he is whole again.
8. **A turn with drivers about and nobody wrecked fills the road**: one more Courier, the next time two, then three.

A driver who has just turned up does not hit that turn, so turn one is harmless (0 of 150 openings hurt her). Nothing is rolled or drawn between END and the last hit.

**For a Magic player:** rule 1 is summoning sickness, with blocking allowed. Rule 4 is attacking with a whole side. Rule 7 is damage wearing off.

**What each rule makes you decide.** 1: guard here or load there. 2: wreck two now, or keep the wall and wreck four next turn. 3 and 6: a left swing leaves only four free spaces beside her (L5, L6, R1, R2), so the wheel says where they may stand. 4: which three cells, in which order. 7: gather or leave alone. 8: how long you can afford to load. **Cut:** speed, ranges, a shield per side, hull bars for drivers, gas for the wheel. One line appears only with a card that shoves: *what is still in her way when she moves goes under her, and costs her its number less one.* A Courier costs nothing. She does not notice.

## 2. A fight played by hand

I chose every order; `hand.mjs` moved the pieces. In a first fight, under earlier rules, I won in six turns with 9 of 10 hull: a honk cost nothing, because emptied cells could be filled again at once. Now a card goes only into a cell that was bare when the turn began. The second fight, a **Big Rig (4)** and a **Repo Man (2)** with Couriers (1), front of the ship first in each row:

| Turn, hull | Board as it begins | What I weighed, what I did | What it cost |
|---|---|---|---|
| 1, 10 | Both sides bare. Rig will stop at L2, Couriers at L6 and R6 | Swing right with Merge on L2 shoves the Rig under her: Rig and one Courier gone next turn, for 3 hull. Or patience. **Honk L6, Honk R6, Bumper L3, ahead** | The Rig lives |
| 2, 10 | L `· · Bu · · Ho` R `· · · · · Ho`. Rig L2, Couriers L6 R6, Repo Man arriving | Honk both sides, two Couriers gone. Road Rage and What He Said make 4 only if the Rig meets both, so they go on **L4, L5, ahead** | All my gas |
| 3, 10 | L `· · Bu RR WS ·` R bare. Rig L4, Repo Man L6 | Honk left: Rig wrecked just before it hits. A swing to the right, ordered now, would save a hull; but then none can be ordered next turn, and the second Rig comes from behind right, where it would meet two cells and not three. **Honks on R3, R4, one on L6 as bait, ahead** | 1 hull, for a place three turns away |
| 4, 9 | L `· · Bu · · Ho` R `· · Ho Ho · ·`. Repo Man L4, two Couriers arriving | Nobody can be wrecked. **Merge R2, Honk R5, Honk L1, wheel right** | 1 hull, and one more Courier |
| 5, 8 | L `Ho · Bu · · Ho` R `· Me Ho Ho Ho ·`. Courier L1, Repo Man L2, Courier R6; Rig and two Couriers arriving | Honking right would wreck a Courier and throw away what waits for the Rig. **Honk left only; What He Said R6, Bumpers R1, L4, ahead** | 1 hull |
| 6, 7 | L `· · Bu Bu · ·` R `Bu Me Ho Ho Ho WS`. Courier R1, **Rig R2**, Courier R6, Courier L4, Repo Man L6 | **Honk right.** Merge, Honk, Honk, Honk: Rig gone. What He Said takes the Courier. Then two cheap cards against three hits. **Honks L2, L6, wheel left** | 2 hull: the right side lies open |
| 7, 5 | L `· Ho Bu Bu · ·` R `Bu · · · · ·`. Repo Man R2, Couriers L5, L6 | Honk left wrecks one. My Bumpers on L3 and L4 now sit where guns should be. **Honks L5, L6, R5, ahead** | 1 hull |
| 8, 4 | L `· · Bu Bu · Ho` R `Bu · · · Ho ·`. Repo Man L2, Courier L5 | Honk left, Courier gone. Wheel left costs a hull; wheel right makes the Repo Man step to L2 and rob a cheap Honk there. **Road Rage L5, Honk L2, wheel right** | A card, lent |
| 9, 4 | Repo Man L2 | She swings, he slides to L5, Road Rage. **Won with 4 hull** | |

The right side was loaded over turns 3, 4 and 5 and went off on turn 6. Turn 2 was the plainest: once I had drawn both cards, their place was clear.

## 3. The dull players

Thirty seeds a line-up, the same starting deck of 11 cards. THREE is a cheap beam that shuffles its own unseen cards, so it does not know its draws.

| Player | Couriers + Repo Men | Big Rigs | Tailgaters + Repo Men | Paper Boys + Rig | of 120 |
|---|---|---|---|---|---|
| HIDE: least hurt, most wrecked, this turn | 1 | 0 | 0 | 0 | **1** |
| TAIL: keeps the biggest at her bow | 0 | 0 | 0 | 0 | **0** |
| PARK: always ahead, every cell filled | 0 | 0 | 0 | 0 | **0** |
| SPIN: swings whenever she may | 0 | 0 | 0 | 0 | **0** |
| NOW: as if orders were done at once | 0 | 0 | 0 | 0 | **0** |
| STRAIGHT: three turns ahead, no wheel | 10 | 6 | 0 | 16 | **32** |
| ONE: this turn and next turn's honk | 30 | 7 | 30 | 29 | **96** |
| **THREE** | 30 | 23 | 30 | 30 | **113** |

- **No best place.** Of eight places round her, the one where the nearest driver ends most often holds 26 to 32% of THREE's turns, by line-up (eight seeds each), and it is not the same one.
- **The plan changes.** Over ten seeds each, THREE orders a swing in 38% of turns against Tailgaters and 28% against Rigs, and honks both sides together in 35% against Couriers and 11% against Paper Boys. In 41 to 50% of turns its orders for horns and wheel are not the greedy ones.
- **Not run:** Run. She has one speed on the first day, so there is nothing to run with. Test it when Floor It is earned.

**What the dull players made me change**, each a rule and not a number:
1. A swing first frightened drivers off without a hit: free fog every second turn. Now they step aside and still hit.
2. Waiting was free, and even THREE stalled. Now the road fills.
3. I tried a gas price for the wheel in place of the run-up. SPIN then stood 25 turns unbeaten in one variant. The run-up came back and the price went.
4. Emptied cells could be filled at once, so a honk opened nothing.

## 4. Cards, parts, drivers, small ships

Three ideas: **the Row** (one long honk, in the right order), **Dents** (what breaks pays), **the Fleet** (small ships). B marks the starting deck: five Honks, three Bumpers, one each of Merge, Road Rage and What He Said.

| Card (gas) | What it does | Its job |
|---|---|---|
| Honk (1) B | 1 | The brick; What He Said reads it |
| Bumper (1) B | Takes two hits. Stays when its side honks | The wall, and it blocks its own cell |
| Merge (1) B | 1, and shoves the ship a space back | One more card meets it; or a crash, 1 to each; or under her |
| Road Rage (2) B | 2 | Half a Rig |
| What He Said (1) B | What the card in front of it did, again | Makes order matter. *Row* |
| Rush Hour (1) | 1 for each card that went off before it this turn | Last cell of a long row. *Row* |
| Everybody In (2) | 1 to every ship on this side | The sweep. *Row* |
| Speed Bump (1) | The ship it meets stays where it is this turn | No hit from it; or hold it in her shadow. *Row, Dents* |
| Torpedo (2) | Runs out after they have come: 3 to the first ship in its line | Aims at where they will be |
| Taste of Your Own (1) | When it breaks: 2 to whoever broke it | *Dents* |
| Car Alarm (1) | When it breaks, its side honks | *Dents* sets off the *Row* on their turn |
| Insurance Claim (1) | When it breaks: 2 more gas and 2 more cards next turn | *Dents* pays for anything |

| Small ship (gas) | Its one shown rule |
|---|---|
| Tug (1) | Stands before its cell and takes 1 hit a turn; two in one turn sink it. Your guns do not honk through it |
| Scooters (1) | Two. Each goes for the nearest Courier or paper, and both are gone |
| Ice Cream Truck (1) | Whoever looks for a bare cell looks beside it |
| Crop Duster (2) | Circles the biggest driver: his number is 2 less |

A small ship is laid in a cell and goes out of it next turn; its card is away until it is lost.

| Part, bolted to a cell | Gives | Takes |
|---|---|---|
| Old Door | Drivers take this cell for bare, whatever lies in it: bait | They come |
| Megaphone | The cell behind it goes off twice | Nothing can be laid here: a hole for good |
| Hangar | Small ships leave it in twos | Nothing else goes off from here |
| Swivel | What lies here goes off with either side | It is spent by either side |
| Roof Rack | Holds two cards: four cards in three cells | One hit breaks both |
| Tow Bar (a back cell) | Whoever sits behind her is hooked and cannot hit | No swinging while he hangs there |

**Lessons are earned, and each reads the row another way.** Each costs 1 gas. *Floor It*, three ahead: he passes four cells. *Emergency Stop*: he meets one. *Back It Up*: he passes from back to front, the row read backwards. *Parallel Park*, a whole lane sideways: everybody there is shoved out. *Handbrake Turn*: the swing is done now, and nothing goes off this turn. With the first three THREE won 2 to 4 of 10 hard fights against 3 without: nice to have, not needed. PARK with the stop still won 0 of 32.

| Driver (number) | What he does | What he asks |
|---|---|---|
| Courier (1) | Stops at the nearest bare cell, hits it | Where do you leave the hole? |
| Big Rig (4) | Stops by the middle four cells; every second turn hits three cells | Can you gather four in one pass? |
| Repo Man (2) | Takes your dearest loaded card. Wreck him and it comes back | What do you show him? |
| Tailgater (1) | Sits behind her and hits both back cells | When do you swing? |
| Paper Boy (2) | Three lanes out; every second turn throws a paper | What will you put in its way? |

**Torpedoes both ways.** A paper is theirs: it comes in a lane a turn, slides as everything does, and on the third turn breaks three cells in a row. The cells wear its mark and a 3, 2, 1 from the start. Any gun or Scooters stop it, and a driver in its way takes 3. (Its course after a swing is only roughed in, in the model.)

**Do builds differ?** Sixteen fights of a harder line-up; each deck is the starting deck plus five cards, and all but the first two have one part.

| Deck | Won | Best turn wrecks | Turns with a honk |
|---|---|---|---|
| Starting deck | 7 | 2.8 | 78% |
| + more Honks and Bumpers | 2 | 2.8 | 77% |
| Row (Megaphone) | 10 | 5.9 | 69% |
| Dents (Old Door) | 7 | 3.8 | 60% |
| Fleet (Hangar) | 15 | 4.1 | 56% |
| Some of each (Old Door) | 15 | 5.0 | 55% |

More of the same is no help, and the mixed deck beats two of its three parents. Dents is not proven: it wins no more than the starting deck. The Fleet may be too good. In the counts, Speed Bump and Torpedo were tried only briefly in earlier decks; Swivel, Roof Rack, Tow Bar, Parallel Park and Handbrake Turn have not been run at all, and the Hangar's price was not charged.

## 5. The refresher: the theory test

Front to the right, `()` a bare cell, one move each. A wrong move plays out and rewinds. All five were run through the rules with a right and a wrong answer.

```
1  you hold: Honk         2  honk left, or hold?       3  you hold: Honk, What He Said (1 gas)
        c → stops at 2         Rig comes, hits 2 3 4         Rig (4) stops at 3
 6  5  4  3  2  1          6  5  4  3  2  1            6  5  4  3  2  1
() () () () () ()         () () RR Ho Ho ()           () () RR () () ()
                                      c beside 2
4  one turn of the wheel  5  you hold: Scooters, Bumper
        c → 2   c → 3            Ho RR Ho  on R5 R4 R3
 6  5  4  3  2  1               paper → R4, in 3 turns
Bu Bu () () () ()
```

1. L3 or L4. *"Lay it behind him: he hits where he stops, then slides past the next two."*
2. Hold. *"What has gone off guards nothing."* (Honking wrecks one Courier and costs 3 hull.)
3. What He Said on L5. *"Four in one turn, or nothing: tomorrow he is whole."*
4. Wheel left. *"Nobody stops in her shadow, so the wheel says where they stand."*
5. Scooters. *"What she can't dodge, a small ship meets."*

**One page: where to be, if you know cards.** You are not looking for a safe place. There is none; she is too big to miss. Read it as a board of twelve slots.
- *They attack first, then you block.* Every driver has said where he will stop. Is that hit worth a card, or a hull?
- *Your blockers are your attackers.* Before a honk, count what will hit that side afterwards.
- *It is a board wipe you build by hand.* One Courier is not worth a loaded side. Three are.
- *A hole is bait.* Couriers go to bare cells. Leave the hole in front of loaded ones, never at the back, where he meets one card and is past.
- *The wheel is a card that arrives next turn.* It moves them more than it moves you. Look at who is due, and from where, and swing so that he passes three cells and not two.

## 6. The page

**At a glance:** hull; gas; her shadow (this is the order you gave); two horn switches, each with the number it would wreck; twelve cells, bare or with a card; on each driver his number, and a pale copy of him where he will stop, with that cell red if he hits; at the edge, who comes next and on which turn. That is 6 marks, 12 cells and 2 for each ship. With the average 4.4 ships about it is 27, at the worst seen (11 ships) 40. Pointing at a horn plays the slide in pale and fills each number (3 of 4). Undo names what it takes back: "Take back Road Rage from L4".

**Clicks:** 6.9 a turn on average with ONE playing, 10 at most with 3 gas: two for a card, one for a horn, one for the wheel, END. Fights ran 8 to 12 turns with THREE. That is long; two waves instead of three would shorten them.

**Huge, powerful, ponderous:** a driver is one twelfth of her; a swing sweeps the town past her and scatters everything under her shadow; no order for her is ever done on the turn you give it.

## 7. The weakest thing

**It is a ring of twelve slots more than a grid.** Almost everything happens in the lane that touches her. The outer lanes matter for Paper Boys, for Tailgaters in a swing and for the odd ship pushed out, and the town itself does nothing yet. That suits a card player, but somebody who asked for ships on a grid may miss the open water. The cure I would try first is ground that slides past the same cells: a gas station that loads what it passes, the examiner's cones worth a detour. It is not built or tested.

Three smaller ones. Looking three turns ahead beats looking one turn ahead clearly only against Big Rigs (23 to 7). The starting deck's best turn wrecks only about three ships, so the great honk must be built and is not there on the first day. And the player must see where five or more ships slide before they slide; if the page does not show that at a touch, this is arithmetic.
