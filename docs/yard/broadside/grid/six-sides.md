# Student Driver on hexes: six sides, and the wheel answers late

**The heart.** She is a town with six sides, and each side is a stack of your cards: what you lay there takes a hit today and honks tomorrow, down a lane of its own. On hexes the lanes of two neighbouring sides cross, so beside her there is street that two sides reach at once: there one side can take the blow while its neighbour gives it back. She goes on by herself and the wheel answers a turn late, so you are never asked "where do I stand?" but "which of these three deals do I want the turn after next?"

**Status.** The rules run as a model (`model.mjs`) with plain cards only. The twelve cards, two of the four small ships and three of the six parts are on paper.

## What hexes give that squares cannot

- **Lanes that cross.** Straight out of the four sides of a hull on squares, no two lanes ever meet. On hexes neighbours do: within six spaces of her, 34 spaces are reached by two sides, 70 by one, 4 by none.
- **A long ship that can turn.** On squares a long hull turns a quarter or breaks on the diagonal. Here she keeps her shape in six headings, and one swing sweeps 10 new spaces that can be counted.
- **One notch.** A swing moves everything around her one side along. Her middle is where it would have been anyway, so left, straight and right are three deals of the same street.

I would build on hexes. Squares are easier to read; they lose the crossing, and the crossing is the game.

## The rules of a turn

She covers 19 spaces, seven long and three wide. Everybody else is one. The street has no edge; it slides under her. You hold four cards and give **two orders** a turn.

1. **She goes two spaces ahead every turn.** An order: put any card to the wheel, and she swings one side round **at the end of next turn**.
2. **An order: lay a card on one of her six sides**, three at most. A new card can take a hit now. It can honk from next turn.
3. **They are small and quick, so they honk first.** A hit takes cards off the side it lands on, new ones first, then hull. **Front and back take double.**
4. **Then you honk any sides you like, for free.** A side hits everything in its lane, once for each card on it, and is empty. **A full side counts double.**
5. **A driver has a size.** Bring that much in one turn and it is a wreck. Bring less and nothing happened.
6. **What she drives over is a wreck**, and hits her for its size.
7. **You have ten turns**, one for each of Gloria's nails. After that nobody pays you.

Your tug leans on a side, takes the next hit there whatever its size, and is gone. Moving it is free. Everything in the next turn is shown exactly, because her place is already settled. Undo takes back anything before END. Nobody can honk on turn one.

For somebody who knows cards: new cards can block and not attack; a side that attacked has nothing left to block with; size is toughness, and it heals every turn; a lane with two drivers in it is a two-for-one.

## One fight by hand

A Snowplow (size 3, hits 3, **the side it points at cannot hurt it**), a Big Rig (size 5, hits 4), and a second plow on turn 4. I chose every order; the model kept the board. Sides are written front / front left / back left / back / back right / front right. Rerun: `node hand.mjs hF 8 "|4,4||" "4|5|R|5" "|4,5||" "5|4,4||" "|2|R|" "|5,5||" "|4,5||" "5|4,4||"`.

| Turn, sides, hull | On the board | What I did, and what else there was | What it cost |
|---|---|---|---|
| **1** 0/1/1/0/1/1, 12 | Next turn the plow stands between back right and front right, pointing at front right. | Two cards on **back right**, the side it is not looking at. Else: wheel left and drive over it, 3 hits. | No order left for the wheel |
| **2** 0/1/1/0/3/1, 12 | Plow honks at front right for 3. In two turns the rig is back left only (wheel left), back right only (straight), or between back right and front right (right). | Tug to front right. Honk back right: plow gone. One card front right, wheel **right**. Else: keep the tug and lose 2 hull, which also works. | The tug, and back right is empty |
| **3** 0/1/1/0/0/2, 12 | Quiet. Next turn the rig honks at back right for 4. | Two cards there looks right and leaves front right one short of full. I split them, one each. | I will be hit through |
| **4** 0/1/1/0/1/3, 12 | Rig honks at back right (drawn below). | Two new cards take it with the old one, 1 hull lost. **Front right, full, wrecks the rig.** | Four of six sides empty |
| **5** 0/1/1/0/0/0, 11 | The new plow will honk at back left next turn. | One card back left, wheel right, to bring it round to my right side. Else: two on back left and no swing. | One hit short of safe |
| **6** 0/1/2/0/0/0, 11 | Plow honks at back left for 3 (drawn below). In two turns it stands between back right and front right, pointing at back right. | **The trap.** Two cards on back left save the hull. I lost 1 hull and laid both on front right, where nothing was happening yet. | 1 hull, back left gone |
| **7** 0/1/0/0/0/2, 10 | Quiet. | Third card on front right, one on back right. | Front and back are bare |
| **8** 0/1/0/0/1/3, 10 | Plow honks at back right. | Two new cards and the old one take all 3. Front right wrecks it. Won, 10 hull. | |

```
turn 4: R rig, P parked, @ her nose       turn 6: V plow
    . . . . . . . . .                          . . . V . . . .
   . . . # # . . . . .                        . . . . . . . . .
  . . . # # # P . . . .                      . . . # # . . . . .
 . . . . # # # . . . . .                    . . . # # # . . . . .
. . . . . # # # . . . . .                  . . . . # # # . . . . .
 . . . . . # # # . . . .                  . . . . . # # # . . . . .
  . R . . . # # # . . .                    . . . . . # # # . . . .
   . . . . . # @ . . .                      . . . . . # # # . . .
    . . . . . . . . .                        . . . . . # @ . . .
```

I replayed turn 6 the safe way: front right comes to turn 8 with two cards, the plow shrugs them off, and the fight goes on. In this same fight HIDE, NOW, TAIL, PARK and RUN are towed and SPIN runs out of turns.

## Breaking it

Three line-ups, thirty seeds each, plain cards, a tug and one scooter. *The Morning Rush*: five Couriers, two torpedo boats, a plow. *Too Close Behind*: three Tailgaters, a Milk Truck, a plow, a torpedo boat. *Wide Turn*: a rig, a plow, three Couriers, a torpedo boat. I added three dull players. NOW thinks the wheel answers at once, SPIN always swings right, RUN flees.

| Fights won of 30 | HIDE | TAIL | PARK | NOW | SPIN | RUN | **THREE** | THREE, wheel tied |
|---|---|---|---|---|---|---|---|---|
| The Morning Rush | 6 | 7 | 3 | 6 | 4 | 7 | **24** | 11 |
| Too Close Behind | 2 | 2 | 5 | 6 | 1 | 4 | **18** | 9 |
| Wide Turn | 6 | 6 | 6 | 7 | 4 | 5 | **24** | 15 |
| Of THREE's 66 wins | 11 | 15 | 13 | 19 | 9 | 14 | | 32 |

**No best place.** The nearest driver is on any one of her six sides at most 29%, 36% and 29% of THREE's turns; for PARK it is 62 to 70%. Measured the other way round the test fails: she ends ahead of the nearest driver in 72 to 88% of turns, because they all turn to face her. There is no tail to sit on, and also no seat beside a driver to look for.

**What I changed, and what each rule is for.** Wins of 36 with one rule left out:

| | HIDE | TAIL | PARK | SPIN | THREE |
|---|---|---|---|---|---|
| All rules | 7 | 4 | 6 | 4 | 26 |
| They honk after her | 24 | 18 | 29 | 10 | 35 |
| Front and back not double | 20 | 7 | 18 | 5 | 33 |
| A swing costs no card | 9 | 7 | 6 | 18 | 36 |
| A full side not double | 3 | 2 | 3 | 1 | 20 |
| The wheel answers at once | 3 | 9 | 6 | 0 | 33 |

- First she honked before they did. Killing was then also the best blocking, and every turn solved itself. **They go first** is the rule that made looking ahead the skill.
- Always swinging right won half of its fights until a swing cost a card.
- Three orders a turn were too many: the dull ones could load everything. Two.
- I let honks down the length of a rig count double. It always points at you, so PARK and HIDE won most fights. Out.
- The plow was nimble and ran out the clock. Now it drives on like the rig and turns one notch a turn, and big ones push through what is parked.
- The late wheel does not beat the dull players. It is there for the weight, and it costs THREE some wins.

THREE's plan is the best plan for this turn alone in 49% of turns.

## Cards, parts, drivers, small ships

Every card counts one on a side unless it says otherwise. A small ship leaves your deck until the fight is over.

| Card | Text | Its job |
|---|---|---|
| Honk | One. | The plain one |
| Bumper | Takes three hits. Never honks. | A wall that keeps its side from being full |
| Car Alarm | When a hit takes this off, the side honks at once with what is left. | Honks in their turn |
| Road Rage | Counts one more for each hull you lost last turn. | Pays for turn 6 above |
| Honk in the Tunnel | Counts three if the next side round honks too. | Two sides, one driver |
| Tow Rope | Drag a driver in this lane into the lane next door. It keeps pointing where it did. | Makes the crossing yourself |
| Pizza Bike | *Small ship.* Flies two to the biggest driver. Beside it, honks on that driver count two more. | The bomber |
| Rush Hour | Counts one more for each driver in the lane. | Wants a crowd |
| Ice Cream Van | *Small ship.* Stays where you put it. Every small driver goes to it. | Makes the crowd |
| Return to Sender | Torpedo. Runs four a turn from this side, 4 to the first thing it meets. | Arrives later, adds to that turn's honk |
| Scooter | *Small ship.* Takes one torpedo or one Courier with it. | The quick answer |
| Swing Wide | At the wheel: what this swing sweeps costs you nothing. | The wheel as a weapon |

**Three ideas that meet.** *Give it back*: Bumper, Car Alarm, Road Rage. *Between two sides*: Tunnel, Tow Rope, Pizza Bike. *The crowd*: Van, Rush Hour, Return to Sender, Swing Wide. They meet because an alarm on one side is the second honk a Tunnel needs, a rope drags one more into the Van's lane, and a swing goes through whoever the Van has called.

**Parts** are bolted on for the run, and each takes something away. Three were tried in the model with THREE, 30 fights (no part: 21 won).

| Part | What it does | Tried |
|---|---|---|
| Bull Bar | What you drive over costs nothing. The front holds one card. | 26 won; drives over 0.6 a fight, was 0.4 |
| Both Ears | A driver caught by two sides takes double. A full side alone does not. | 21 won; two sides in 32% of honking turns, was 26% |
| Slipway | The back holds no cards. A tug comes out of it every third turn. | Every second turn won 30: too strong |
| Emergency Stop | Once a fight she does not go on. All cards fall off the front. | no |
| Bow Thruster | The wheel answers this turn. The side you swing toward cannot honk. | no |
| Roof Rack | Keep one card here and drop it on any side, ready at once. You hold three. | no |

Emergency Stop and Bow Thruster are lessons passed: earned, never needed.

**Drivers.** Four of one kind against THREE, twelve fights, to see whether the plan changes:

| Driver | Its rule | What it asks | What THREE did |
|---|---|---|---|
| Courier, size 1, hits 1 | Comes to a flank, honks every turn. | How many do you wait for? | 72% of its honks took two or more |
| Tailgater, 2, hits 2 | Sits behind you, where it counts double. | Load the back, or swing and catch it on a flank? | 64% of cards on the back flanks, 9% on the back |
| Express Mail, 2 | Sends a torpedo to where you will be if you go straight on. | Will you be there? | Wheel in 52% of turns |
| Snowplow, 3, hits 3 | The side it points at cannot hurt it. | Which side takes it, which one gives it? | Silent in 77% of turns; won only 5 of 12 |
| Big Rig, 5, hits 4 | Three on, one notch, honks ahead every other turn. | Where will it be when a side is full? | Silent in 63% |

A sixth, the Milk Truck, keeps ahead and leaves bottles; the front got 27% of the cards. In the model the Express Mail's torpedo runs four a turn and hits for 4, and honks pass over it.

**Small ships**: Tug (corvette), Scooter (fighter), Pizza Bike (bomber), Ice Cream Van (bait), one rule each, shown before it happens. A honk hits everything in its lane, yours too. Without tug and scooter THREE falls to 13, 9 and 9 of 20.

Pizza Bike, Express Mail and Return to Sender are new names for the writers.

## The refresher: five boards, one move each

`node lessons.mjs` plays each and checks its answer. A wrong move plays out and rewinds.

```
1  P is parked ahead.             2  t honks at back left for 2.     3  V points at back left.
 . . # # # # # # . . . . . .       . . t . . . . . .                  . . . V . . . . .
. . # # # # # # @ . . . . . P       . . . . . . . . .                  . . . . . . . . .
 . . # # # # # # . . . . . .         . . # # # # # # .                  . . # # # # # # .
                                    . . # # # # # # @                  . . # # # # # # @
```
1. *Put a card to the wheel now or next turn?* **"She answers next turn, so turn now."** A turn later costs 6 hull.
2. *Two cards in hand, two on that side.* **"New cards take the hit, old cards honk."** Lay both there, then honk.
3. *Both left sides are full. Which one?* **"The side it looks at takes it; the one beside it gives it back."**
4. *A rig honks at your front for 4, a plow at your side for 3. One tug.* **"Front and back take double: guard them first."** Tug on the front: 3 hull lost. Tug on the side: 8.
5. *A rig is behind you on the right. Left, straight or right?* **"Bring the big ones between two of your sides."** Only right does.

**How to think about where to be, if you know cards.**
*You are the board.* You have six lanes, and position only means who is in which lane.
*The wheel is a draft pick.* Look at three deals and take the one with two drivers in one lane, or a big one in two.
*Block with one, attack with the next.* Load the neighbour of the side that will be hit.
*Your turn is two turns long.* Honking is about now, cards are about next turn, the wheel is about the one after.
*An empty side is a tapped side.* Before you honk everything, look who aims at you next.
*Hull is there to be spent.* One hull for a full side in the right place is a good trade.

## The page, and what a turn costs

**At a glance**: six side counts, hull, tug, nails; each driver with its size; a red line with a number for each honk that is coming, in order; her outline next turn, solid; one pale outline for the turn after, with the other two when the pointer is on the wheel. Two cards of a full side glow. A turn shows 2.4 drivers and 0.8 honks on average, 6 and 3 at worst: **by my count about 15 marks, 25 at worst.** The three deals must also stand as three short rows, "rig: back right + front right". I played the whole fight from those rows and hardly looked at the hexes.

**Presses**: two orders at two each, a honk or none, the tug or none, END. **Five to seven.**

## The weakest thing about it

**It is steep, and nearly all the skill is in reading two turns ahead.** A player who looks two turns ahead but keeps only three plans wins 23 of these 90 fights; keeping ten wins 37; THREE wins 66. Those are hard line-ups with plain cards. In a first fight of four drivers the same three-plan player wins 29 of 30, and one that looks at this turn only wins 14. So the road can start gently, but if the three rows are not clear at once, he will feel beaten by geometry, which is just what he fears.

Next after that:
- Honking is seldom a question: THREE leaves a wreck for later in only 10% of the turns that offer one. The thinking is in loading and the wheel.
- The street itself hardly matters. There are parked ships to miss and nothing worth reaching. The examiner's item belongs here and is not built.
- The front gets 3% of the cards unless a Milk Truck is about.
- THREE wins only 18 of 30 against Tailgaters.
- No person has played it.
