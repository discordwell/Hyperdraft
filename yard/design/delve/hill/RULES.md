# Dig your own way: one act of Delve! as a hill

A toy, not the game: nothing of it touches `games/delve`. The road between two fights is rock, and she digs it herself, block by block. No fight is played:
a room she breaks into plays itself, by the numbers on its sign. A bear sleeps in the hill. Past it, away from it and with it are three ways through.

Every rule is in `rules.mjs`, every number in `numbers.mjs`; how a hill is laid is in `ground.mjs`. `test.mjs` holds the rules, `test-page.mjs` the page.

## Four answers

1. **What can I always do?** Swing at any block that touches her ground. There is always a way on, whatever has been dug.
2. **What does a swing cost?** A noise. The bear sleeps through so many, and the next one wakes it. From then on each noise brings it nearer to her.
3. **How does it become a way to win?** Three ore make a level, and a level takes something off every fight to come. Things in the rock act on each other:
   a keg beside running water blows nine ore out of the wall without a sound, a stone over a room ends its fight before it begins, and either can hit the bear.
4. **How do I see what will come?** Point at a block, or rest a finger on it: the way she would dig, its noises, its ore, whom it wakes, what falls and blows
   up, which room it opens, where the bear will be. The number at the lower right is what she has left after the hall if she stood in it now, and after
   this way. At 0 she falls; under 0 it is what she lacks. The preview is `step` played on `known(state)`, the hill as far as her lamp has shown it.

## A swing, step by step

1. She walks to the nearest open ground beside the block. If the bear is up it comes on meanwhile, and may reach her before she has swung.
2. She swings. Earth, a loose stone, a cart, a keg and a room's wall take one swing, stone two. Slate can't be dug.
3. The block goes, and what was in it is hers. What the hole sets off happens: a stone falls, water runs, a hollow she has reached is hers too, and so on until
   nothing moves.
4. The noise is heard, unless running water is beside the block (corners count) or she has moss on her pick, which each such swing uses up by one. The swing
   into the hall and the one into the bear's den make none.
5. Her lamp shows what lies two blocks round the new hole, and up to four blocks a glint: ore in its own colour, gold, two eyes, or one she can't tell.
6. If the bear is beside her now, they fight. If a room is open, it plays itself: the anvil first, then the fight, then the anvil again.

A block she stands beside she digs from there. To one further off she digs the quietest way, and rides a cart where that is quieter still and the bear does
not meet her on it. A loose stone that would end a fight stays where it is if
another way goes there and is not much longer. She stops for anything lit that is neither ore nor gold, after a room, and when the bear is hers.
UNDO always takes back her last way, and the ways before it as long as nothing had come to light in them.

## The bear

- **Asleep** it lies in its den, in the slate under the second, third or fourth layer. As long as it sleeps the boss of the hall sleeps too and takes 4 less.
  The page says of it in how many noises it would be with her if the next one woke it, and what it would take.
- **Up**, it takes the shortest way to her: one block of rock a noise, or two of open ground. Two steps she walks through open ground count as a noise. It goes
  through everything but slate, so through a shelf by the rooms. Its tunnel stays open, and is a way for her. What it digs through is lost, ore, carts and boxes
  with it; a keg goes off; a room it went through is empty: no fight, no pay, no bed. She can't get past it.
- **The hill treats it like everybody.** A loose stone that falls on it, a keg within two blocks or a cart leaves it a third weaker each time, and it sits for 6
  noises. Every stone that lies on its den hits it as soon as the den is opened. Where it comes beside running water it loses her and sits for 6 noises, no weaker.
  Asleep beside running water it hears nothing, and only what hits it wakes it. What nobody hears never brings it nearer.
- **They fight** where it gets to her, or where she goes for it: a swing at its den while it sleeps, a press on it once it is up and beside her ground.
- **Beaten, it is hers.** It walks with her, every block goes at one swing, slate too, nobody is left who hears, and it takes half of the last fight.
- **Outrun**: whoever is through the door of the hall first has no bear to fight there.

The page draws its way to her in prints, one where it stands after each noise, with a sign where something will hit it or hold it up.

## The hill

Fifteen blocks wide. Five layers of five rows, under each a shelf of slate, two rows high, with two or three rooms in it, then the hall. One room of each shelf
has to be gone through; more may be. The first and the third shelf hold nothing but fights. Besides them lie in the slate: the den, a strongroom in another shelf
under the second layer or lower, and up to three thick seams of one or two blocks, beside rooms.

Each hill has a kind and is called by it. The next one is always of another kind. The first hill anybody opens is of none, and Powder Hill comes after it. The
den, the strongroom, every keg, every spring and the stones over the den can be made out from the first look on, however dark it is round them.

| Hill | What is laid in it |
|---|---|
| Powder Hill | the den under the fourth layer, a keg close over it and in three of four hills a stone on it; another keg and stones higher up; no water |
| The Wet Hill | the den under the third layer and a spring right over it, held up by one stone: let down, it runs beside the bear. Two springs more, a keg beside one of them, moss; the least ore, and that along the water |
| The Deep Hill | the den under the second layer, and below it three quarters of the ore, the strongroom, two kegs and an anvil; no water |

| Room | What it does |
|---|---|
| Fight; hard fight | takes health, gives 1 ore and 1 coin; takes more, gives 4 ore and 2 coins |
| Bed | gives back 12 health |
| Stall | sells levels for 4 coins each |
| Question mark | something to keep, 5 silent swings, 3 ore or 4 coins |
| Strongroom | 9 ore, no fight. Three blows on its iron door, 5 noises each; neither water nor moss hushes them, and her bear needs one blow and no noise |

| Number | Regular | Hard |
|---|---|---|
| Health; noises the bear sleeps through | 50; 58 | 40; 56 |
| A fight at level 0, by layer; a level takes off (never under 1) | 6 10 14 18 22; 2 | 7 11 16 21 26; 2 |
| A hard one | 12 16 21 26 31; 2 | 13 18 24 30 36; 2 |
| Each who went on before her adds, by layer, then in the hall | 3 4 5 6 7, 8 | 4 5 6 7 8, 10 |
| The boss at level 0; a level takes off (never under 2); less while it sleeps | 68; 3; 4 | 72; 3; 4 |
| The bear at level 0; a level takes off (never under 2) | 76; 2 | 88; 2 |

## What lies in the rock

| What | Its one rule |
|---|---|
| Ore, gold | 1 ore a block; 2 coins a block |
| Thick seam | 3 ore a block, in slate: only with the bear |
| Geode | 3 ore in one swing, and it rings: 5 noises |
| Loose stone | falls once nothing is under it; whom it falls on is gone. On the floor of a room it goes to bits, and the fight there is over |
| Water | runs straight down through open ground and earth; beside it nobody hears a swing |
| Keg | blows open two blocks round it, 10 noises; all the ore in there is hers, and a room it reaches is open, its fight over |
| Stone man | wakes at the third noise within two blocks and is in her next fight; he lies beside 3 ore |
| Gallery | open ground, no swing; break in, and the King's man in it is in her next fight, with his 3 ore |
| Cart on a rail | runs to the rail's end through rock, and what is on the way is hers; 1 noise |
| Anvil | a level for nothing |
| Chest | one to keep: a steel pick (stone takes 1), felt boots (no stone man hears her); or at once: wool (the bear sleeps, or sits, for 10 noises more), bread (12 health) |
| Lamp | light four blocks round, glints up to six, for good |
| Moss | her next 5 swings are not heard |

**A great dig** is nine ore or more in one swing that nobody hears. What somebody has never found lies in the next hill first, then what they found longest ago.

## Does it ask something?

Wins of a hundred, Hard and Regular, 210 hills each, by programs that see what a player sees (`node table.mjs 210 hard`, `regular`). The first three each go
one way only: past the bear, away from it, with it. The fourth looks at each step and chooses.

| Hill | past it | away from it | with it | chooses |
|---|---|---|---|---|
| Powder Hill | 4, 66 | 37, 59 | 84, 96 | 73, 96 |
| The Wet Hill | 87, 97 | 21, 25 | 4, 51 | 88, 97 |
| The Deep Hill | 19, 91 | 46, 76 | 3, 26 | 54, 93 |
| all | 37, 85 | 35, 53 | 30, 58 | 72, 95 |

On Hard each kind has a way of its own that wins most, and none wins everywhere. On Regular going past the bear also wins most in the Deep Hill. What one
ends a hill with, on Hard and Regular:

| Way | level | ore | rooms | swings | health left |
|---|---|---|---|---|---|
| past it | 15, 10 | 42, 28 | 8, 6 | 125, 76 | 15, 14 |
| away from it | 13, 11 | 36, 30 | 6, 6 | 76, 68 | 5, 10 |
| with it | 28, 28 | 78, 77 | 8, 8 | 124, 132 | 23, 30 |
