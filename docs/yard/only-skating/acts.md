# Only Skating: what everybody gets to do

A turn is a sum of acts. Hers are the cards she plays, the tricks that go off again and what is still there from last
turn; theirs are the moves they get to make. A thing in the game **gives** an act (a card, an energy, a trick again),
**saves** one (the line, the Block, the hand is there next turn), **returns** one (a played card is back) or **denies** one
(a foe's turn never comes). Everything else is size. This page is what that count says today, what is always right, what is
never right, and eight changes. `yard/games/only-skating/players/acts.ts` counts all of it again (`--table`, `--play`,
`--read`; its head says how), so a new card is asked the same.

**Where the numbers are from.** 40 whole runs on Hard by the test player `careful` (seeds from 2000, 23 December 2026, before
the first change below): 32 won. It looks a few turns ahead and never tires; it is no person. *Alone* is what a thing is
worth by itself, in health a fight against an average thing of its sort, from 5,000 fights with random things added
(`players/pairs.ts`). Lost runs are few: a difference between won and lost is a lead, not a proof.

## The count

| | Act 1 | Act 2 | Act 3 | Last Park |
|---|---|---|---|---|
| her turns a fight | 2.2 | 2.7 | 2.9 | 4.4 |
| cards she plays a turn, and how many of them for nothing | 3.2, 28% | 3.6, 43% | 3.7, 51% | 4.4, 60% |
| cards she draws a turn | 5.7 | 6.8 | 7.7 | 8.2 |
| hers at work in a turn: played, again, still in the line | 3.8 | 4.4 | 4.8 | 7.1 |
| hers in a fight | 8 | 12 | 14 | 31 |
| energy and cards left, on a turn that does not win | 0.6, 1.8 | 1.0, 2.1 | 1.4, 2.8 | 1.9, 3.9 |
| turns she ends by riding on | 12% | 7% | 6% | 11% |
| a landing deals; an ordinary fight's first room holds | 72; 66 | 230; 217 | 489; 457 | 2,743 |
| moves they show, and make, in a fight | 3.5, 1.3 | 4.7, 1.2 | 4.9, 0.8 | 6.2, 2.0 |
| of the moves they show, never made | 63% | 75% | 84% | 67% |
| fights in which no foe makes one | 27% | 42% | 62% | 15% |
| moves shown that cost her health | 16% | 9% | 4% | 4% |

**Where hers come from.** Energy: Frenzy 24%, Wood Chipper 14%, Afterglow 13%, Pay to Play 11%, Stamp of Approval
8%. Cards: More 28%, Thin Soles 18%, Switch Up 17%. Tricks again: Twin Tail 55%, Déjà Vu 29%. Back in her hand: 13 cards
in 40 runs. Foes held: 58 turns in 40 runs, nearly half of them the Provost's Whistle in one run.

## What it shows

**Acts are short in Act 1 and left over from Act 2.** In Act 1 she spends all her energy on two turns of three, in Act 3 on
two of five. From Act 1 to Act 3 what she has at work in a turn grows by a quarter, and what a landing deals sevenfold.

**What saves her their turns is felling them first.** In every act one landing is worth one room. Of a hundred moves shown in
Act 3, 79 are never made because the foe is down, 2 are held, 16 are made and 4 cost her health. Whoever steps in next sits
that turn out (1.9 of them a fight in Act 3), so a room cleared each turn is a fight in which nobody moves. Late in a long
fight it is the same: after the third turn of Act 3's bosses and hard fights 68 of 100 are felled first, her Block stops 13
more whole (she stands behind 45 on average, a hit there is 29), and 28 of 37 such fights cost her nothing from then on.

**A boss that falls by turn 2 falls to cards drawn and to size, not to more cards played.** Bosses and hard fights won by turn 2:

| | rooms | by turn 2 | the quick ones against the others: cards drawn, played, biggest landing |
|---|---|---|---|
| Act 1 | one | 65 of 89 (73%) | 6.3 to 5.3, 3.7 to 4.1, 175 to 75 |
| Act 2, the Huntsman and the road | one (the road two) | 25 of 40 (62%) | all of Act 2: 7.8 to 7.4, 4.6 to 4.8, 587 to 314 |
| Act 2, Suet | two | 10 of 36 (28%) | |
| Act 3 | three | 5 of 85 (6%) | 11.6 to 9.5, 6.6 to 5.6, 1,709 to 955 |

The gift More is in 23 of Act 1's 65 quick ones and 1 of its 24 others. **So for Hard, rooms do what health does not**: a foe with
more health is asked for one bigger landing, a second room for a second turn.

**Won or lost: size, then cards seen; not energy, and not the count of acts.** The 40 runs and 23 more with cards, parts
and gifts taken at random (`blind`, the same play; 13 won): 45 won, 18 lost. How often the winner's number is the higher, in
Act 1 and in Act 3: what a landing deals 70 and 76 times in 100, cards drawn 67 and 78, all at work in a turn 52 and 63, the
share played for nothing 54 and 38. Hard was also softer than it is meant to be, and has been set again since
([level.md](level.md)): here, thinking longer, they win 32 of 40 and 13 of 23.

**The three strongest by acts, and what keeps up**

1. *Two more cards a turn* (Thin Soles, More): 2.0 acts a turn, all run; 46% of all cards drawn. Of the runs that began Act 3
   with either, 22 of 22 won, and of the others 10 of 14; in decks taken at random 5 of 9 and 8 of 10, so they are as good as
   the deck they draw. Switch Up (2.6 a turn, one card in the deck) and Pay to Play (2 energy a turn for 25 coin a fight)
   keep up. Frenzy does not: it is an energy a turn, and energy is what is left over.
2. *Twin Tail with cards that cost nothing*: 1.9 a turn. 33 of 168 cards cost nothing as dealt and 82 once fixed, so it doubles
   half of what she plays in a deck not built for it. The Stamp (1.4) and Finders Keepers (1.1, and growing) keep up, both from
   the undercity; Déjà Vu gives 0.6.
3. *Block that stays* (Overgrowth, Unbending Plate, Wallride): nine tenths of all Block kept. With the first two 85% of the
   hits in Act 3 are stopped whole, without them 56%. Their fights are longer, and they lose no less health in all.

**Always right**

- *Land.* She rides on 12, 7 and 6 turns of a hundred in Acts 1, 2 and 3, and the same player forbidden to ride at all
  (`careful~lands`) won 19 of 24 of the same runs, for 20. The question the game asks every turn has one answer.
- *Two more cards*, nearly wherever they are offered (Thin Soles 19 of 23, More 15 of 21).
- *Déjà Vu* (17 of 17; alone +12, the best card), *Come At Me* (11 of 11, +8), *Long Rail* (10 of 10, +8).
- *Take a card*: 661 of 719 rewards. Little in a run asks for fewer.
- *Fell the room now.* Until today no foe before the Last Park had an answer to it.

Can of Worms (18 of 18) is the test player's own mistake: alone it is 6 worse than an average part, and 14 of its 18 runs won.

**Never right**: never taken, and poor alone too. *Training Wheels* (0 of 28, −16), *Flat Bar* (0 of 8, −12: it takes an
energy for each card that was free), *Sleep When You're Dead* (0 of 15, −10), *Easy Come* (0 of 12, −6), *Razor Tail* (0 of 21,
−5), *Too Easy* (0 of 18, −5). Never taken and good alone, so there the test player is wrong: *Knee Pads* (+9), *Hurricane*,
*Tough Crowd*, *Dominoes* (+8), *Full Send* (+6).

**What hardly exists.** Of 168 cards 60 give, 35 save, 4 deny (Chicken, Hush Money, Disarm, Did You See That?), 3 return and 72 are
size alone. Two ways to play are missing: the deck that keeps them from moving, and the deck that plays one card all fight.

**Where foes have an answer.** To Block that stays: the Picture Framer, the Receiver, and the Scab's Bailiff if she owes. To many
tricks a turn: only the Critic, past the sixth. To what she draws: a Licensed Privateer in Act 2 and the Critic in Act 3, a card
each. To her energy: nobody. Most of what the foes of Acts 2 and 3 do punishes riding, which she does on one turn in sixteen.

**A foe's answer has to be his first move.** The three were first given theirs as a second or a third move, and in 56 fights of
Act 3 not one was made in time to change anything; in 42 of Act 2, three were. Whoever is still up at the end of her first turn
makes one move, and most fights end on the next. On the first move they are met, and still weigh little: over the same boards,
foes of Act 2's three rooms with a Privateer made 0.95 moves a fight before and 1.10 after, a fight took 2.93 turns and then
3.05, and cost 8.3 health and then 7.9 (good to about ±0.5); in Act 3's four rooms with a Critic or a Framer 0.59 moves before
and after. All were won. A word on a move is worth no more than the moves that are made.

## Eight changes, the weightiest first

Weight is from 1 to 5. The first, the third and the sixth are in the game.

1. **Whoever steps into a cleared room of Act 3 swings as he comes in** (5; done, `content/act3.ts` `swingsIn`). His first hit, on
   the Block she lands with; the sign of who is next in and the landing's words say it before. Clearing a room now has a price,
   and so has a turn spent all on points. 66 fights of 37 decks that runs brought to Act 3, with and without: 5.9 health a
   fight before, 8.4 after (2.5 more, give or take 0.6); 18 cost more, none less; 5 and 6 of them lost. Next: the same in
   Act 2, at its level. Since 24 December it is only a tap on Hard (3 or 4, in both acts), and whom she leaves standing hits hard instead
   ([level.md](level.md)).
2. **A second room for the Huntsman and for Act 1's boss and hard fights, on Hard** (5; `content/act2.ts` `WAVES2`, `content/act1.ts`
   `ACT1_WAVES`). They fall by turn 2 in 61 to 89 of 100; Suet, with two rooms, in 28. Before any more health.
3. **A foe of Act 3 takes the Block she has left** (4; done: the Picture Framer's *Straighten It*, `collect`, the Receiver's word).
   He hangs her wall on himself. A wall that stays is then something to spend.
4. **Riding on keeps the energy she has not spent** (4; one line in `mechanics/line/ride.ts` `rideOn`, `s.next.energy`). Tried on 23
   of the same runs: she rides on 19 turns of a hundred in Act 1 for 13 before, 12 for 7 in Act 2, 6 for 5 in Act 3; 18 won for 19. The
   wager is a wager in two acts, and no more runs are won. Not on *Hold It*, where riding is always right already.
5. **Finders Keepers stops winding up** (4; done 2026-12-23: after five turns, `parts.keepTurns`, and since 2026-12-25 it lets go with the fight; the Stamp's last five copies are free,
   the worms' last three meals are on the bar). The wait grew from fight to fight without end, and a person who had it called the run
   decided on day 3 of Act 2.
6. **Someone takes a card from her** (3; done: the Licensed Privateer's *Impound* in Act 2 and the Critic's *Cut That* in Act 3, the
   word `lift`, `mechanics/line/foes.ts`). Her next hand is a card short, never of its last. A card and not an energy, since she
   ends a turn with two or three cards over and one energy, and cards seen are what the runs that win have more of.
7. **The parts nobody takes** (3; `mechanics/line/parts.ts`, `tuning.ts`). Flat Bar: a card costs 1 *at most*, and a free one stays
   free. Training Wheels: the multiplier stops at 8, not 4 (`timesMost`). Razor Tail: plain cards cost 0 and do not Snap.
8. **A wish: three cards that deny and three that return** (3; `mechanics/line/cards.ts`). Deny: a trick that makes the foe in front
   lose its turn for as long as it rides in the line. Return: a trick that is back in her hand each time she lands, 1 energy dearer
   each time. Each is a deck that is not there today.

## Every card, part, gift and prize

*How much* is in acts of hers over a card that costs an energy and does nothing but itself: 0 is a plain trade, +1 a card or an
energy more; a Style's is for a fight. It uses the usual numbers the game's own prices use. After an arrow, what the fix makes of it.
Printed by `node games/only-skating/players/acts.ts --table --md`.

| | Of | Give | Save | Return | Deny | Size only |
|---|---|---|---|---|---|---|
| card | 168 | 60 | 35 | 3 | 4 | 72 |
| card, fixed | 168 | 101 | 44 | 6 | 4 | 35 |
| part | 55 | 12 | 6 | 0 | 4 | 33 |
| prize | 3 | 2 | 1 | 2 | 0 | 0 |
| gift | 12 | 5 | 4 | 0 | 1 | 3 |

### Cards, and what the fix makes of them

| | Which | How much | How | It pays | From |
|---|---|---|---|---|---|
| Ollie | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | starter; the starter |
| Brace | size only → gives | 0 a play → +1 a play | nothing → Draw 1. | 1 energy | starter; the starter |
| Boneless | size only | 0 a play |  | 1 energy | starter; the starter |
| Ollie 180 | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | starter; the starter |
| Ollie Flip | size only → gives | 0 a play → +1 a play | nothing → Draw 1. | 1 energy | starter; the starter |
| Five-O | size only | 0 a play |  | 1 energy | starter; the starter |
| Nose Grab | size only | 0 a play |  | 1 energy | starter; the starter |
| Scout | gives | +3 a play | Costs nothing. Draw 2. | 0 energy | common; Act 1, any reward |
| Tuck and Roll | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | common; Act 1, any reward |
| Mixtape | gives | +3 a play → +4 a play | Costs nothing. Draw 1. Gain 1 energy. → Costs nothing. Draw 1. Gain 1 energy. 1 more energy next turn. | 0 energy | uncommon; Act 1, any reward |
| Frontside 180 | gives | +1 a play → +2 a play | Costs nothing. → Costs nothing. Draw 1. | 0 energy | common; Act 1, any reward |
| 360 | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | common; Act 1, any reward |
| Revert | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | common; Act 1, any reward |
| Body Varial | gives | +1 a play | Draw 1. | 1 energy | common; Act 1, any reward |
| Wind Up | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | common; Act 1, any reward |
| 540 | size only | −1 a play → 0 a play |  | 2 energy → 1 energy | uncommon; Act 1, any reward |
| Carve | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| 900 | size only | −2 a play → −1 a play |  | 3 energy → 2 energy | rare; Act 1, any reward |
| Rail Ride | gives | +1 a play | Costs nothing. | 0 energy | common; Act 1, any reward |
| Smith | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Feeble | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Dig In | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Long Rail | size only | −1 a play → 0 a play |  | 2 energy → 1 energy | uncommon; Act 1, any reward |
| Darkslide | size only → gives | 0 a play → +1 a play | nothing → Draw 1. | 1 energy | uncommon; Act 1, any reward |
| Stalefish | gives | +1 a play → +2 a play | Draw 1. → Costs nothing. Draw 1. | 1 energy → 0 energy | common; Act 1, any reward |
| Hang On | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| One Foot | gives | +1 a play → +2 a play | Costs nothing. → Costs nothing. Draw 1. | 0 energy | common; Act 1, any reward |
| Nosebone | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Hold Tight | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| Japan | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Late Grab | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| Handplant | saves | −1 a play → 0 a play | The first wipe-out costs nothing. | 2 energy → 1 energy | rare; Act 1, any reward |
| Kickflip | size only → gives | 0 a play → +1 a play | nothing → Draw 1. | 1 energy | common; Act 1, any reward |
| Pop Shove-It | gives | +1 a play → +2 a play | Costs nothing. → Costs nothing. Draw 1. | 0 energy | common; Act 1, any reward |
| Double Flip | size only | −1 a play |  | 2 energy | uncommon; Act 1, any reward |
| Showboat | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Triple Flip | gives | −1 a play → 0 a play | Draw 1. | 3 energy → 2 energy | rare; Act 1, any reward |
| Windmill | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Blur | gives, returns | +1.4 a play | Costs nothing. When you land a 720, this is back in hand next turn. | 0 energy | common; Act 1, any reward |
| Overrotate | gives | +1 a play | Costs nothing. | 0 energy, 3 health | common; Act 1, any reward |
| Big Spin | gives | +0.2 a play | Costs 1 less for each landing this fight. | 2 energy | common; Act 1, any reward |
| Backspin | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Who's Next? | gives | +7.6 a fight → +8.6 a fight | When a landing fells a foe, draw 3 cards and gain 3 energy next turn. → Costs nothing. When a landing fells a foe, draw 3 cards and gain 3 energy next turn. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Vertigo | gives, saves | −1 a fight | Costs nothing. Each turn, put two spins on the bar. → Costs nothing. Each turn, put three spins on the bar. | 0 energy | uncommon; Act 1, any reward |
| Spin Cycle | size only → gives | −2 a fight → −1 a fight | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Eye of the Storm | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | rare; Act 1, any reward |
| Kinetic | saves → gives, saves | −0.7 a fight → +0.3 a fight | Landing does not clear your spins. → Costs nothing. Landing does not clear your spins. | 1 energy → 0 energy | rare; Act 1, any reward |
| Handrail | saves | 0 a play | Ride: gain 8 Block. → Ride: gain 5 Block for each grind on the bar. | 1 energy | common; Act 1, any reward |
| Hot to the Touch | saves | −2 a fight | When a foe hits you, it takes 6, plus 6 for each grind on the bar. → When a foe hits you, it takes 9, plus 9 for each grind on the bar. | 1 energy | common; Act 1, any reward |
| Not a Scratch | gives | +1.2 a play → +2.2 a play | If no hit got through last turn, draw 1 card and gain 1 energy. → Costs nothing. If no hit got through last turn, draw 1 card and gain 1 energy. | 1 energy → 0 energy | common; Act 1, any reward |
| Body Armour | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | common; Act 1, any reward |
| Slow Grind | saves → gives, saves | 0 a play → +1 a play | Ride: triple this trick's points. → Costs nothing. Ride: triple this trick's points. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Dead Weight | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Wax | gives | +0.6 a fight → +1.6 a fight | The first grind trick you play each turn costs 0. → Costs nothing. The first grind trick you play each turn costs 0. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Wallride | saves | −1 a play → 0 a play | Land: your Block lasts another turn. | 2 energy → 1 energy | uncommon; Act 1, any reward |
| Rot | saves | −2 a fight | When you ride on, every foe loses 5 health, plus 5 for each grind on the bar. → When you ride on, every foe loses 8 health, plus 8 for each grind on the bar. | 1 energy | rare; Act 1, any reward |
| Gravel Rash | saves | −2 a fight | When you gain Block, the foe on least health takes as much. → When you gain Block, the foe on least health takes twice as much. | 1 energy | rare; Act 1, any reward |
| White Knuckles | gives | +3 a play | Costs nothing. Spend 2 Grip to draw 2 cards. → Costs nothing. Spend 1 Grip to draw 2 cards. | 0 energy, 2 Grip → 0 energy, 1 Grip | common; Act 1, any reward |
| Take the Hit | saves | 0 a play | In the line: +2 for each health you lose. → In the line: +3 for each health you lose. | 1 energy | common; Act 1, any reward |
| Death Grip | saves → gives, saves | 0 a play → +1 a play | Ride: gain 2 Grip. → Costs nothing. Ride: gain 2 Grip. | 1 energy → 0 energy | common; Act 1, any reward |
| Long Game | gives | +1 a play → +2 a play | Draw 1. → Costs nothing. Draw 1. | 1 energy → 0 energy | common; Act 1, any reward |
| Disarm | denies → gives, denies | 0 a play, −0.6 of theirs → +1 a play, −0.6 of theirs | Land: spend 1 Grip to halve their hits until your next turn. → Costs nothing. Land: spend 1 Grip to halve their hits until your next turn. | 1 energy, 1 Grip → 0 energy, 1 Grip | uncommon; Act 1, any reward |
| Let Go | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy, all her Grip → 0 energy, all her Grip | uncommon; Act 1, any reward |
| Grudge | saves | −2 a fight | When you spend a Grip, +20 to the line. → When you spend a Grip, +8 to the line for each hand trick on the bar. | 1 energy | uncommon; Act 1, any reward |
| Crash Test | saves → gives, saves | −2 a fight → −1 a fight | When you lose health, gain 3 Grip. → Costs nothing. When you lose health, gain 3 Grip. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Hangtime | saves → gives, saves | −2 a fight → −1 a fight | The closing-in hit goes into your line as points, five times over, and not into you. → Costs nothing. The closing-in hit goes into your line as points, five times over, and not into you. | 1 energy → 0 energy | rare; Act 1, any reward |
| Both Hands | size only → gives | −2 a fight → −1 a fight | nothing → Costs nothing. | 1 energy → 0 energy | rare; Act 1, any reward |
| Sticky Feet | gives, returns | +1.7 a play | Costs nothing. Land: put this on top of your draw pile. → Costs nothing. Land: this is back in hand next turn. | 0 energy | common; Act 1, any reward |
| Switch Up | gives | +1 a play → +2 a play | Swap your hand for as many new cards. → Costs nothing. Swap your hand for as many new cards. | 1 energy → 0 energy | common; Act 1, any reward |
| Quick Feet | gives | +2.8 a fight → +3.8 a fight | Every third trick in a turn, up to the ninth, draw 2 cards and gain 1 energy. → Costs nothing. Every third trick in a turn, up to the ninth, draw 2 cards and gain 1 energy. | 1 energy → 0 energy | common; Act 1, any reward |
| Flip Out | gives | +1 a play | Costs nothing. | 0 energy | uncommon; Act 1, any reward |
| Double Take | gives | +1 a play → +2 a play | Do the trick before it again. → Costs nothing. Do the trick before it again. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Clean Catch | size only → gives | −2 a fight → −1 a fight | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Ghost Ride | gives | +0.7 a play → +1.7 a play | Ride: do the trick before it again. → Costs nothing. Ride: do the trick before it again. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Kitchen Sink | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Déjà Vu | gives | +1 a fight → +2 a fight | The first trick you play each turn happens twice. → Costs nothing. The first trick you play each turn happens twice. | 1 energy → 0 energy | rare; Act 1, any reward |
| All at Once | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy, Snap → 0 energy, Snap | rare; Act 1, any reward |
| Powerslide | gives | +1 a play | Costs nothing. | 0 energy, the bar | common; Act 1, any reward |
| Count Your Blessings | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Pay Them Back | size only → gives | 0 a play → +1 a play | nothing → Draw 1. | 1 energy | uncommon; Act 1, any reward |
| Long Way Round | size only → saves | 0 a play | nothing → Stays in her hand. | 1 energy | uncommon; Act 1, any reward |
| Lean On It | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Show Off | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Tough Crowd | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Come At Me | size only → saves | 0 a play | nothing → Stays in her hand. | 1 energy | uncommon; Act 1, any reward |
| Hospital Flip | gives → gives, returns | 0 a play → +0.7 a play | Costs nothing. → Costs nothing. Land: this is back in hand next turn. | 0 energy, a wipe-out | common; Act 1, any reward |
| Learn the Hard Way | gives | +3 a play → +4 a play | Costs nothing. Draw 3 cards and wipe out. → Costs nothing. Draw 3 cards, gain 1 energy and wipe out. | 0 energy, a wipe-out | common; Act 1, any reward |
| Slam Section | gives → gives, saves | +0.4 a fight | When you wipe out, draw 2 cards and gain 1 energy. → When you wipe out, draw 2 cards and gain 1 energy. Wiping out costs no health. | 1 energy | uncommon; Act 1, any reward |
| Energy Drink | gives → gives, saves | +4 a play | Costs nothing. Pay 10 coin to gain 2 energy and draw 1 card. → Costs nothing. Pay 10 coin to gain 2 energy and draw 1 card. Stays in her hand. | 0 energy, 10 coin | common; Act 1, any reward |
| Put Money on It | gives | +1 a play | Costs nothing. | 0 energy, all her coin | uncommon; Act 1, any reward |
| Let It Ride | saves | 0 a play | Ride: add 1 to the multiplier for each ride on this line. | 1 energy | common; Act 1, any reward |
| Hung Up | saves | +0.8 a play | This stays in the line when you land. → This and the trick before it stay in the line when you land. | 1 energy | common; Act 1, any reward |
| Stomp | gives, saves | +1 a play → +3 a play | Costs nothing. Land the line now. Your turn goes on. → Costs nothing. Land the line now and draw 2 cards. Your turn goes on. Land the line now and draw 2 cards. Your turn goes on. | 0 energy | uncommon; Act 1, any reward |
| Cannonball | saves | −1 a play → 0 a play | Land on every foe. Your turn goes on. | 2 energy → 1 energy | rare; Act 1, any reward |
| Call It a Night | gives | +5 a play → +7 a play | Costs nothing. Discard your hand to draw that many more cards and gain 1 more energy next turn. → Costs nothing. Discard your hand to draw 1 more card and gain 1 more energy next turn for each card. | 0 energy, all her hand | common; Act 1, any reward |
| Blindside | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy, all her hand → 0 energy, all her hand | uncommon; Act 1, any reward |
| Hush Money | gives, denies → gives, saves, denies | +1 a play, −0.9 of theirs | Costs nothing. Pay 10 coin to halve their hits until your next turn. → Costs nothing. Stays in her hand. Pay 10 coin to halve their hits until your next turn. | 0 energy, 10 coin | uncommon; Act 1, any reward |
| Barricade | size only → saves | 0 a play | nothing → Ride: gain 6 Block for each foe standing. | 1 energy | common; Act 1, any reward |
| Second Wind | gives | +1.2 a fight → +4.4 a fight | On your first shuffle each turn, gain 2 energy. → On your first shuffle each turn, gain 2 energy and draw 2 cards. | 1 energy | uncommon; Act 1, any reward |
| Do a Kickflip! | gives | +2 a play → +3 a play | Costs nothing. Put a Kickflip in your hand for this fight. → Costs nothing. Put two Kickflips in your hand for this fight. | 0 energy | common; Act 1, any reward |
| Primo | gives, returns | +2 a play | Costs nothing. This is back in hand. | 0 energy, 1 health each | uncommon; Act 1, any reward |
| Getting Warmer | size only | −2 a fight |  | 1 energy | common; Act 1, any reward |
| Hair Trigger | saves → gives, saves | −2 a fight → −1 a fight | Every third trick in a turn adds 2 to the multiplier and lands the line. Your turn goes on. → Costs nothing. Every third trick in a turn adds 2 to the multiplier and lands the line. Your turn goes on. | 1 energy → 0 energy | rare; Act 1, any reward |
| Noise Complaint | saves | −2 a fight | When you ride on, every foe loses health equal to half the points in your line. → When you ride on, every foe loses health equal to the points in your line. | 1 energy | uncommon; Act 1, any reward |
| Curl Up | gives → gives, saves | +1 a play | Costs nothing. → Costs nothing. Your Block lasts another turn. | 0 energy, all her hand | common; Act 1, any reward |
| Loose Board | saves | −2 a fight | When you wipe out, the foe on least health takes 8 for each trick in the line. → When you wipe out, every foe takes 8 for each trick in the line. | 1 energy | uncommon; Act 1, any reward |
| Lunch Money | size only → returns | 0 a play → +0.4 a play | nothing → When this fells a foe, gain 20 coin and this is back in hand next turn. | 1 energy | common; Act 1, any reward |
| Photo Incentive | size only | 0 a play |  | 1 energy, Snap | common; Act 1, any reward |
| Crowd Surf | saves | −2 a fight | Each turn, put a hand trick on the bar for each foe standing. → Each turn, put a hand trick on the bar and add 3 to the line for each foe standing. | 1 energy | rare; Act 1, any reward |
| Rail Burn | saves | 0 a play | Ride: lose 2 health and put two grinds on the bar. → Ride: lose 2 health and put two grinds and a hand trick on the bar. | 1 energy, 2 health | common; Act 1, any reward |
| Layback | saves | 0 a play | In the line: when you spend a Grip, gain 6 Block. | 1 energy | common; Act 1, any reward |
| Look, No Hands | gives | +2 a play → +4 a play | Costs nothing. Spend 1 Grip to gain 1 energy. → Costs nothing. Spend all your Grip to gain 1 energy for each. | 0 energy, 1 Grip → 0 energy, all her Grip | common; Act 1, any reward |
| Tre Flip | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Run It Back | saves | −0.2 a play → +0.8 a play | Land: everything but this stays in the line. | 2 energy → 1 energy | rare; Act 1, any reward |
| Muscle Memory | size only → gives | −2 a fight → −1 a fight | nothing → Costs nothing. | 1 energy → 0 energy | rare; Act 1, any reward |
| Hurricane | saves | −1 a play | Ride: put a spin on the bar for each grind on it. | 2 energy | uncommon; Act 1, any reward |
| Axle Stall | saves | 0 a play | Ride: gain 6 Block for each ride on this line. | 1 energy | common; Act 1, any reward |
| Caveman | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy, all her block → 0 energy, all her block | uncommon; Act 1, any reward |
| Timber | size only | 0 a play |  | 1 energy, all her block | uncommon; Act 1, any reward |
| It's All a Ledge | saves → gives, saves | −2 a fight → −1 a fight | When you gain Block, put a grind on the bar. → Costs nothing. When you gain Block, put a grind on the bar. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Jersey Barrier | size only → saves | 0 a play | nothing → Your Block lasts another turn. | 1 energy | uncommon; Act 1, any reward |
| Method | size only | 0 a play |  | 1 energy, all her Grip | uncommon; Act 1, any reward |
| Break a Leg | gives | +1 a play | Costs nothing. | 0 energy, 3 health | uncommon; Act 1, any reward |
| Roast Beef | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Kick Out | saves → saves, returns | 0 a play → +0.7 a play | Ride: when a foe hits you, land on it. → Ride: when a foe hits you, land on it. Land: this is back in hand next turn. | 1 energy | uncommon; Act 1, any reward |
| Chicken | denies | 0 a play, −1.3 of theirs | Ride: spend 2 Grip to make every foe lose its turn. → Ride: spend 1 Grip to make every foe lose its turn. | 1 energy, 2 Grip → 1 energy, 1 Grip | rare; Act 1, any reward |
| Stunt Double | gives | +2 a fight → +3 a fight | When a foe hits you, the last trick in your line happens again. → Costs nothing. When a foe hits you, the last trick in your line happens again. | 1 energy → 0 energy | rare; Act 1, any reward |
| No Comply | saves | 0 a play | In the line: you can't wipe out and nothing leaves the bar. → In the line: you can't wipe out and nothing leaves the bar. Ride: put a flip on the bar. | 1 energy | uncommon; Act 1, any reward |
| Bomb the Hill | gives | +0.8 a play → +1.7 a play | Ride: gain 1 energy next turn for each ride on this line. → Ride: gain 1 energy and draw 1 card next turn for each ride on this line. | 1 energy | uncommon; Act 1, any reward |
| Push | gives | +3 a play | Costs nothing. Gain 1 energy for each kind on the bar and empty the bar. → Costs nothing. Gain 1 energy for each kind on the bar and lose one of each. | 0 energy, the bar | uncommon; Act 1, any reward |
| Shrapnel | saves | −2 a fight | When you lose a symbol from the bar, the foe on least health takes 8. → When you lose a symbol from the bar, every foe takes 8. | 1 energy | uncommon; Act 1, any reward |
| Easy Come | gives | +3 a fight → +4 a fight | When you lose a symbol from the bar, draw 1 more card next turn. → Costs nothing. When you lose a symbol from the bar, draw 1 more card next turn. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Too Easy | saves | −2 a fight | Each turn, if no hit got through last turn, put one of each missing kind on the bar. → Each turn, if no hit got through last turn, put two of each missing kind on the bar. | 1 energy | rare; Act 1, any reward |
| Pop Out | gives | +1.8 a play → +3 a play | Draw 1 card for every 5 Block you hold. → Draw 1 card for every 3 Block you hold. | 1 energy | common; Act 1, any reward |
| No Pads | size only → gives | −2 a fight → −1 a fight | nothing → Costs nothing. | 1 energy → 0 energy | rare; Act 1, any reward |
| Sweep the Spot | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Hold My Drink | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| Full Send | gives | +1 a play | Costs nothing. | 0 energy, all her energy | uncommon; Act 1, any reward |
| Seeing Stars | saves → gives, saves | −2 a fight → −1 a fight | When you lose health, put two spins on the bar. → Costs nothing. When you lose health, put two spins on the bar. | 1 energy → 0 energy | rare; Act 1, any reward |
| Sleep When You're Dead | gives | +4 a fight → +7 a fight | Each turn, lose 3 health and gain 2 energy. → Each turn, lose 3 health, gain 2 energy and draw 1 card. | 1 energy, 3 health | uncommon; Act 1, any reward |
| Dominoes | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| The More the Merrier | gives | +5 a play | Costs nothing. Gain 2 energy and draw 2 cards. | 0 energy, Snap, 2 Bailiffs → 0 energy, 2 Bailiffs | uncommon; Act 1, any reward |
| Disaster | size only | −0.7 a play |  | 1 energy, a wipe-out | common; Act 1, any reward |
| Juggling Act | size only | 0 a play |  | 1 energy | rare; Act 1, any reward |
| Duck! | gives | +1 a play | Draw 1. | 1 energy, Snap → 1 energy | common; Act 1, any reward |
| Steeze | size only | −2 a fight |  | 1 energy | uncommon; Act 1, any reward |
| Encore | gives | +1.8 a play → +2.8 a play | Do the trick before it again for each Style in play. → Costs nothing. Do the trick before it again for each Style in play. | 1 energy → 0 energy | rare; Act 1, any reward |
| Fingerflip | gives | +2 a play → +2.5 a play | Costs nothing. Spend 2 Grip to do the trick before it again. → Costs nothing. Spend all your Grip to do the trick before it again for every 2. | 0 energy, 2 Grip → 0 energy, all her Grip | uncommon; Act 1, any reward |
| Cover Shot | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| Too Cool | size only → saves | −2 a fight | nothing → When you land or ride on, gain 3 Block for each card left in hand. | 1 energy | common; Act 1, any reward |
| All In | gives | +1 a play | Costs nothing. | 0 energy, the bar | common; Act 1, any reward |
| Where Am I? | gives | +1.3 a play → +2.5 a play | Draw 1 card for every 2 spins on the bar. → Draw 1 card for each spin on the bar. | 1 energy | uncommon; Act 1, any reward |
| On a Roll | gives | +1 a play | Costs nothing. | 0 energy | uncommon; Act 1, any reward |
| Broken Record | saves | +0.8 a play | This stays in the line when you land. | 1 energy | rare; Act 1, any reward |
| Ledge Hog | size only → gives | 0 a play → +1 a play | nothing → Costs nothing. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Eat It | gives | +1.4 a play | In the line: when you lose health, draw 2 more cards next turn. → In the line: when you lose health, gain 1 Grip and draw 2 more cards next turn. | 1 energy | common; Act 1, any reward |
| Gazelle Flip | gives | −1 a play → +0.5 a play | Costs 1 less for each kind on the bar. → Costs 1 less for each symbol on the bar. | 4 energy | uncommon; Act 1, any reward |
| Impossible | gives | +1 a play → +2 a play | Costs 1 less for each trick in the line. | 4 energy → 3 energy | rare; Act 1, any reward |
| Did You See That? | denies → gives, denies | −2 a fight, −0.7 of theirs → −1 a fight, −0.7 of theirs | When you land a 720, halve their hits until your next turn. → Costs nothing. When you land a 720, halve their hits until your next turn. | 1 energy → 0 energy | uncommon; Act 1, any reward |
| Whiplash Claim | saves | −2 a fight | Once a fight, when you lose health, gain 20 coin. → Once a fight, when you lose health, gain 30 coin. | 1 energy | uncommon; Act 1, any reward |
| Big Spender | size only | −2 a fight |  | 1 energy | uncommon; Act 1, any reward |
| Salad Grind | size only | 0 a play |  | 1 energy, Snap | uncommon; Act 1, any reward |
| Bluntslide | size only | 0 a play |  | 1 energy | uncommon; Act 1, any reward |
| Nightmare Flip | size only | −1 a play |  | 1 energy, a Pebble | common; Act 1, any reward |
| Manual | gives | +3 a play | Costs nothing. Draw 1 card for each kind on the bar. | 0 energy | common; Act 1, any reward |
| Say Your Prayers | gives | −1 a play | Costs 1 less for each blessing you hold. | 3 energy | uncommon; Act 1, any reward |
| When in Rome | size only | 0 a play |  | 1 energy | common; Act 1, any reward |
| Not Yet | gives | +2 a play → +3 a play | Costs nothing. Put a card from your hand on top of your draw pile to gain 2 energy. → Costs nothing. Put up to two cards from your hand on top of your draw pile to gain 2 energy apiece. | 0 energy | common; Act 1, any reward |

### Parts

| | Which | How much | How | It pays | From |
|---|---|---|---|---|---|
| Bell-Metal Bearings | size only |  |  | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Folded Deck | saves | the bar at a ride, and 1 symbol at a landing | When you ride on, nothing comes off the bar, and what you have most of gets one more. When you land, one of it stays. | a place | uncommon; Act 1, any shop or hard fight |
| Slate Tape | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Organ Trucks | size only |  |  | a place | common; Act 1, one hard fight's own, or any shop or hard fight |
| The Dark God's Wheels | size only |  |  | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Cracked Deck | size only |  |  | a place | rare; Act 1, any shop or hard fight |
| Spare Pads | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Shrine Nose | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Brass Kicktail | size only |  |  | a place | uncommon; Act 1, any shop or hard fight |
| Toe Caps | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Night Wheels | gives | 3 cards on turn 1 and after a ride | Draw 3 more cards on the first turn of a fight, and after every ride. | a place | uncommon; Act 1, any shop or hard fight |
| Marble Bearings | size only |  |  | a place | uncommon; Act 1, any shop or hard fight |
| Patchwork Deck | size only |  |  | a place | rare; Act 1, any shop or hard fight |
| Trench Wheels | size only |  |  | a place | boss; Act 1, a boss |
| Flat Bar | gives | each card's cost over 1; takes 1 of one that is free | Whatever a card costs, you pay 1. | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Razor Tail | gives | an energy for each plain card, once a fight | Your plain cards cost 0 and Snap. | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| The Strongbox | size only |  |  | a place | boss; Act 1, its boss |
| Wood Chipper | gives | 3 plays a fight, card and energy; a card of the deck | Once a fight you can feed it a card from your hand, but not one you started with. Three copies come out, each good for one free play. The card is gone from your deck for good. | a place | rare; Act 1, one hard fight's own, or any shop or hard fight |
| The Provost's Whistle | denies | every foe's turn at a line's second ride | When a line rides on a second time, every foe loses its turn, and nobody closes in. | a place | common; Act 1, one hard fight's own |
| Shopping Cart | size only |  |  | a place | uncommon; Act 1, a shop |
| Bail Money | denies | one turn, the one she would die on | When you would die, pay all your coin and get 1 health for every 3. Until your next turn, only what you pay yourself hurts you, and that can kill you. | a place | uncommon; Act 1, a shop |
| Stencil | size only |  |  | a place | common; Act 1, a shop |
| Locals Only | size only |  |  | a place | common; Act 1, the first stash |
| Long Ride Home | saves | the bar of the first line that could win, after turn 1 | Win after turn 1: the bar of your first line that could win starts the next fight. | a place | rare; Act 1, the first stash |
| Cargo Shorts | saves | the hand; 1 card a turn fewer | The cards left in your hand stay there. Draw 1 fewer each turn. | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Blood Tape | gives | energy at 3 health each, no end | Out of energy, you can still play cards, for 3 health for each energy you are short. | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Dumpster Key | size only |  |  | a place | uncommon; Act 1, the first stash |
| Pay to Play | gives | 2 energy a turn | Each fight takes 25 coin from you and gives 2 more energy every turn. | a place | uncommon; Act 1, a shop |
| Knee Pads | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Double Set | gives | a second landing a turn | Your first landing each turn does not end it. | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Bolts | saves | 1 trick a landing, at 2 times its points | When you land, your last trick stays in the line with twice its points. | a place | rare; Act 1, any shop or hard fight |
| Training Wheels | saves | every ride's fall | You can't wipe out, and each ride on this line adds 1 to your multiplier. It stops at 4, plus 5 for each ride. | a place | rare; Act 1, the first stash |
| The Cleaver | size only |  |  | a place | boss; Act 1, its boss, seldom a shop or hard fight |
| Grip Tape Halo | size only |  |  | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Thin Soles | gives | 2 cards a turn | Draw 2 more cards every turn. Lose 25 of your most health. | 25 most health | boss; Act 1, a boss |
| Bald Grip Tape | gives | 2 cards for each Grip | Draw 2 cards for every Grip you spend. Every ride spends one, hurt or not, or 3 health in its place. | a place | uncommon; Act 1, the first stash |
| Best Trick Medal | size only |  |  | a place | uncommon; Act 1, any shop or hard fight |
| Mosh Pit Pass | size only |  |  | a place | uncommon; Act 1, any shop or hard fight |
| Swellbow | size only |  |  | a place | common; Act 1, any shop or hard fight |
| No Skating Sign | size only |  |  | a place | common; Act 1, one hard fight's own |
| Velvet Rope | denies | one foe's turn and the first closing in | The first time you ride on in a fight, nobody closes in, and the foe in front does nothing. | a place | uncommon; Act 2, a spot's trick |
| Heavy Wheels | size only |  |  | a place | common; Act 1, the first stash |
| Kicker | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Sawdust | size only |  |  | a place | common; Act 1, any shop or hard fight |
| Loose Trucks | gives | 1 energy a turn, from turn 2 | 1 more energy every turn. Each fight starts with a wipe-out. | a place | boss; Act 1, a boss |
| Twin Tail | gives | a trick for each one played at no energy | Your tricks that cost 0 happen twice. | a place | boss; Act 1, a boss, seldom a shop or hard fight |
| Pro Model | gives | a card and an energy for each Style, once a fight | Each fight starts with all your Styles in play. | a place | rare; Act 1, any shop or hard fight |
| Worn-In Deck | size only |  |  | a place | rare; Act 1, the first stash |
| Two-Tone Deck | size only |  |  | a place | rare; Act 1, any shop or hard fight |
| Notched Deck | size only |  |  | a place | rare; Act 1, one hard fight's own, or any shop or hard fight |
| Hat on the Ground | size only |  |  | a place | rare; Act 1, a shop |
| Unbending Plate | saves | all her Block, every turn | Your Block stays from turn to turn. | a place | rare; Act 1, one hard fight's own |
| Bolt Cutters | size only |  |  | a place | uncommon; Act 1, any shop or hard fight |
| All-Nighter | size only |  |  | a place | uncommon; Act 1, any shop or hard fight |

### What comes up out of the undercity

| | Which | How much | How | It pays | From |
|---|---|---|---|---|---|
| Can of Worms | saves | the symbols of the last 3 cards eaten, on every line | It eats the first card you play each fight, for good. Every line starts with its last three meals on the bar. | a place | boss; Act 1, the undercity |
| Finders Keepers | gives, returns | 1 card a turn, and once more for each turn it waited, 5 at most, coin, health and a Fix once | Each fight, it holds the dearest card you leave, till you play it. Then you have it every turn of that fight, and it goes off once more for each turn it waited, five at most. Coin, health and a Fix come once. | a place | boss; Act 1, the undercity |
| Stamp of Approval | gives, returns | 2 of her last trick as turn 1 ends, for good; 5 free | As turn 1 ends, the first two cards of your line turn into copies of its last trick, for good. They're in your next hand. The last five copies are free. | a place | boss; Act 1, the undercity |

### Gifts

| | Which | How much | How | It pays | From |
|---|---|---|---|---|---|
| Frenzy | gives | 1 energy a turn | 1 more energy every turn. | a debt and its Bailiffs | Act 1, the gods |
| Edge | saves | the spins at a ride | Each landing counts 1 more spin. Your spins don't decay. | a debt and its Bailiffs | Act 1, the gods |
| Blood In | size only |  |  | a debt and its Bailiffs | Act 1, the gods |
| Callus | size only |  |  | a debt and its Bailiffs | Act 1, the gods |
| Overgrowth | saves | all her Block, every turn | Your Block stays between turns. Start every fight with 8 Block. | a debt and its Bailiffs | Act 1, the gods |
| Regrowth | size only |  |  | a debt and its Bailiffs | Act 1, the gods |
| More | gives | 2 cards a turn | Draw 2 more cards every turn. | a debt and its Bailiffs | Act 1, the gods |
| Again | gives | a trick's symbols a turn | Your first trick each turn puts its symbols on the bar twice. | a debt and its Bailiffs | Act 1, the gods |
| Afterglow | gives, saves | 1 energy on turn 1 and after a ride; 1 symbol a flip | Each flip saves 1 more symbol. 1 more energy on turn 1 and after a ride. | a debt and its Bailiffs | Act 1, the gods |
| On Guard | saves | 1 Grip a turn, so a ride | Start every turn with 1 Grip. End it with 2 Block for each Grip you have. | a debt and its Bailiffs | Act 1, the gods |
| Loophole | denies | 2 closings in, and a Bailiff's turn | They start closing in 2 turns late. Bailiffs start hitting a turn late. | a debt and its Bailiffs | Act 1, the gods |
| Up the Sleeve | gives | 1 energy a turn | The first card you play each turn costs 1 less. | a debt and its Bailiffs | Act 1, the gods |
