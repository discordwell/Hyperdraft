# Dig your own way: one act of Delve! as a hill

A toy, not the game. Nothing of it touches `games/delve`. The road between two fights is rock, and she digs it herself, block by block. No fight is
played: a room she breaks into plays itself, by the numbers on its sign.

## Four answers

1. **What can I always do?** Swing at any block that touches open ground. There is always a way on, whatever has been dug (a test holds it).
2. **What does a swing cost?** A noise, and the bear by the hall sleeps through only so many. As long as it sleeps, nothing else. The first noise too many
   wakes it, and every noise after that makes it bigger. So ore is paid for in quiet, and the straight way down leaves most of the quiet unspent.
3. **How does it become a way to win?** Three ore make a level, and a level takes something off every fight to come, so early ore counts most. And things in
   the rock act on each other: water runs past a keg, the keg is lit beside it, and nine ore come out of the wall without a sound. A stone over a room ends
   its fight before it begins.
4. **How do I see what will come?** Point at a block, or rest a finger on it: the way she would dig, its noises, its ore, whom it wakes, what falls, runs and
   blows up, and which room it opens. The number at the lower right is what she has left after the hall if she stood in it now, and after this way. At 0 she
   falls; under 0 it is what she lacks. It is the same function that then does it. It knows no more than her lamp has shown.

## A swing, step by step

1. She swings at a block. Earth, a loose stone, a cart, a keg and a room's wall take one swing, stone two. Slate can't be dug. To a block further off she
   digs the quietest way, and rides a cart on its rail where that is quieter still. A loose stone that would end a fight stays where
   it is, as long as the way round it is short.
2. The block goes. What was in it is hers.
3. What the hole sets off happens: a loose stone falls, water runs, a hollow she has reached is hers too, and so on until nothing moves.
4. The noise is heard, unless running water is beside the block (corners count) or she has moss on her pick.
5. Her lamp shows what lies two blocks round the new hole, and up to four blocks a glint: blue, gold, two eyes, or one she can't tell. She stops by herself
   for anything lit that is neither ore nor gold.
6. If a room is open now, it plays itself: the anvil first, then the fight, then the anvil again.

UNDO always takes back her last way, whatever it did or showed, and the ways before it as long as nothing had come to light in them. Two blocks round is one
shape for all: lamp, keg, and who hears.

## The hill

Fifteen blocks wide. Five layers of five rows, under each a shelf of slate with two or three rooms in it, then the hall. One room of each shelf has to be gone
through; more may be. The first and the third shelf hold nothing but fights.

| Room | What it does |
|---|---|
| Fight | takes health, gives 1 ore and 1 coin |
| Hard fight | takes more, gives 4 ore and 2 coins |
| Bed | gives back 12 health |
| Stall | sells levels for 4 coins each |
| Question mark | something to keep, 5 silent swings, 3 ore or 4 coins |

| Number | Regular | Hard |
|---|---|---|
| Health; noises the bear sleeps through | 50; 64 | 40; 54 |
| A fight at level 0, by layer | 6 10 14 18 22 | 7 11 16 21 26 |
| A hard one | 12 16 21 26 31 | 13 18 24 30 36 |
| A level takes off a fight (never under 1) | 2 | 2 |
| Each who went on before her adds, by layer, then in the hall | 3 4 5 6 7, 8 | 4 5 6 7 8, 10 |
| The boss at level 0, and what a level takes off (never under 4) | 48, 4 | 56, 4 |
| The bear once it is up, and for each noise after | 5, 1 | 8, 2 |

## What lies in the rock

| What | Its one rule |
|---|---|
| Ore, gold | 1 ore a block; 2 coins a block |
| Geode | 3 ore in one swing, and it rings: 5 noises |
| Loose stone | falls once nothing is under it; whom it falls on is gone. On the floor of a room it goes to bits, and the fight there is over: the sign says so |
| Water | runs straight down through open ground and earth; beside it nobody hears a swing |
| Keg | blows open two blocks round it, 10 noises; all the ore in there is hers, and a room it reaches is open, its fight over |
| Stone man | wakes at the third noise near him and is in her next fight; he lies beside 3 ore |
| Gallery | open ground, no swing; break in, and the King's man in it is in her next fight, with his 3 ore |
| Cart on a rail | runs to the rail's end through rock, and what is on the way is hers; 1 noise |
| Anvil | a level for nothing |
| Chest | one to keep: a steel pick (stone takes 1), felt boots (nobody asleep in the rock hears her), wool (the bear sleeps through 10 noises more), bread (12 health). The page says which before she digs for it |
| Lamp | light four blocks round, glints up to six, for good |
| Moss | her next 5 swings are not heard |

**A great dig** is nine ore or more in one swing that nobody hears. In about half of the hills a keg lies beside water; the water has to be let out first, and the
better part of the ore has to be left in the wall until then.

What somebody has never found lies in the next hill first, then what they found longest ago. The page keeps that, and the row of finds.

## Does it ask something?

200 hills on Hard, by `node table.mjs 200`. The players see what the page shows and no more.

| Player | Wins | Loses, of the hills the last one wins | Level | Great dig |
|---|---|---|---|---|
| straight down | 2% | 98% | 4 | never |
| everything that glints | 1% | 98% | 21 | 5% of hills |
| the nearest ore, then down | 9% | 80% | 6 | never |
| looks ahead | 30% | | 13 | 7% of hills |

The one who looks ahead digs a tenth of the same blocks in two hills.

## Cut, and why

- **Cards.** The buried anvil and the stall would raise and sell them. Here they give levels, which is all a hill without fights can show.
- **A pack beside the chest.** It did the same as the chest.
- **A keg of five noises.** Lighting it was right anywhere, so nobody needed the water. At ten the water is worth its way.
- **A sixth layer.** Five are about 80 swings for somebody who looks ahead.
