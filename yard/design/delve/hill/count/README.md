# The hill: three ways through it, and how they were measured

For whoever builds the hill into the game. The toy is in the folder above this one. All dates are 2026-12-28. Both tables were counted again on 7b68149326, after the ways she takes to a block had been mended: not one number moved.

## What the hill is now

One digs down through five layers to a hall with a boss in it. Ore makes levels (3 for one), a level makes every fight cheaper. A bear sleeps in a den beside the rooms and counts the noises. There are three ways to win:

- **Past it.** The bear sleeps to the end. The boss then takes 4 less, because nobody has warned him.
- **Away from it.** It wakes, and she is through the door of the hall before it is with her.
- **With it.** She beats it. After that nobody hears, slate opens too, and the bear takes half of the boss.

Every hill has a kind, seen before the first swing (`KINDS` in ground.mjs, seed % 3). It decides which way is the likely one:

| kind | what one sees | way |
|---|---|---|
| powder | a keg hangs over the den, sometimes a loose stone on it | hunt it |
| wet | a spring hangs over the den, held by one stone; the veins lie along the water | slip past: dig the stone out, the water runs down beside the bear, and it hears nothing for the rest of the hill |
| deep | the den is high up, the riches are far below it | run |

Seeds 1 and 109 were chosen block for block. They lie as they lay before there were kinds, and their `kind` is null.

## The programs (players.mjs)

None sees more than the page shows. `down` goes straight down, `all` takes whatever glints, `near` takes one ore a layer. `sneak`, `race` and `hunt` each play one way. `best` chooses among the three as it goes. The last four look one plan ahead (two finds one after the other at most), so a good player can do better than they do.

## The tables

210 hills, seeds 1 to 210. `sneak`, `race` and `hunt` count only where they won in their own way. All numbers are percent of the hills won. The two hills without a kind are in "all" only.

| kind | hills | Hard: sneak / race / hunt | best | Regular: sneak / race / hunt | best |
|---|---|---|---|---|---|
| powder | 70 | 4 / 37 / 84 | 73 | 66 / 59 / 96 | 96 |
| wet | 68 | 87 / 21 / 4 | 88 | 97 / 25 / 51 | 97 |
| deep | 70 | 19 / 46 / 3 | 54 | 91 / 76 / 26 | 93 |
| all | 210 | 37 / 35 / 30 | 72 | 85 / 53 / 58 | 95 |

`down`, `all`, `near`: Hard 0 / 10 / 0, Regular 1 / 34 / 11. So digging up whatever glints is no plan.

What one has at the end, over the won runs of `sneak`, `race` and `hunt` (a hill counts once for each program that won it):

| | runs | level | ore | rooms | swings | health left |
|---|---|---|---|---|---|---|
| Hard, past it | 169 | 15.4 | 41.8 | 8.2 | 124.5 | 15.2 |
| Hard, away from it | 54 | 12.7 | 36.0 | 6.1 | 75.6 | 4.7 |
| Hard, with it | 84 | 27.6 | 77.8 | 7.5 | 123.6 | 23.2 |
| Regular, past it | 290 | 10.0 | 27.7 | 6.1 | 76.2 | 13.5 |
| Regular, away from it | 102 | 10.5 | 30.0 | 5.8 | 68.0 | 10.0 |
| Regular, with it | 134 | 27.5 | 77.4 | 8.0 | 132.4 | 30.1 |

Whoever beats the bear and digs everything up ends at about level 28 with 78 ore. That is nearly twice the ore of the other two ways on Hard, and more than twice on Regular.

## The wide search

It keeps the best few states of each layer and tries everything worth going to from each. It knows the rock, so it has more to go by than any player. It finds ways; where it finds none, that proves nothing.

- **Twelve wet hills on Hard** (seeds 4, 7, 10 to 37, nothing met before). Open past / away / with: 12 / 11 / 8. Best end: 6 / 2 / 4. Health left on average, a lost way as 0: 22 / 15 / 13. Past is at least as good as away in 8.
- **Six powder and six deep hills on Hard** (seeds 2 to 18; these two kinds have not changed since). Powder: the hunt is best in 6 of 6. Deep: away and with are open in 6 of 6 and best in 3 each.
- **Can every hill be won?** 42 of the 210 Hard hills are won by none of `sneak`, `race` and `hunt`. The search wins all 42: 41 of them at width 7, seed 45 only from width 20 on (away with 4 left, with the bear with 26 left). So no hill had to be laid again. On Regular the three programs win 99 %; the few they lose were not searched.

## How each is made again

In the hill's folder, with Node 25.8.1. Everything here only reads the hill's rules.

| what | command |
|---|---|
| all promises | `node test.mjs` |
| table, Hard | `node table.mjs 210` (a minute or two on eight threads; seven programs, 210 hills) |
| table, Regular | `node table.mjs 210 regular` |
| wide search over some hills | `node count/beam.mjs . hard 4 4 7 >> out.txt` for each seed (from, to, width), then `node count/ways.mjs out.txt`. Twenty seconds to a minute a hill |
| the lost hills | `node count/dump.mjs 210 1 hard sneak,race,hunt,best > d.json`, then `node count/lost.mjs d.json` names the seeds, and the wide search goes over those |
| water over the den | `node count/lull.mjs 60 hard sneak` |
| one hill, plan by plan | `node count/trace.mjs "$PWD" <program> <seed> [from] [regular]` |
| one hill, drawn | `node count/draw.mjs "$PWD" <seed>` (as somebody has it who has met nothing) |

**Even seeds lie in two ways.** The table plays every even seed as somebody has it who has met finds before, and that changes the hill. `beam.mjs` here starts them the same way. Its first version did not. The twelve wet hills and the powder and deep ones were searched with that one, so their even seeds are not the table's hills, and a new run gives other figures for them.

Seed 45 on Hard is lost at width 7 and won from width 20 on.

## What was tried and did not work

- **The bear as strong as the boss.** Whoever beat it had won, since everything is free afterwards. It has a base of its own now (`bear`, `bearPer`).
- **Walking for nothing.** She ran up and down her own tunnels for ever, and the race won 91 %. Now two steps are a noise to a bear that is up (`steps`).
- **Water that stops a waking bear for good.** 38 of 53 races were won by it. Now it holds the bear for 6 noises, once (`daze`). A bear that still sleeps hears nothing beside water; that stayed, and the wet hill is built on it.
- **A large prize for letting it sleep** (`asleep`). From 11 on nobody races any more. At 8 waking it still cost too much in the deep hill (race 31 % there); at 4, with the boss 4 lower, it is 46 %.
- **Half of its strength for each hit** (`hit`). The hunt won too much. At two thirds it fell by 15 points and `all` did not move.
- **Hills without a kind.** Nothing one sees at first went with the way that wins (all under 0.17). What went with it lay hidden: kegs over the den, water beside a keg. That is why each kind now shows what it is made of.
- **A level that takes much off the bear** (`bearPer` 4 at a base of 86). The hunt then won wet hills as often as powder ones, by levels alone. At 2 a level and a base of 88 it needs a stone or a keg.
- **The wet hill with nothing but more water.** The programs liked it (`sneak` 69 %), but the wide search left more health by racing: 25 against 13 on six hills.
- **One vein a layer, moved to the water where there is some.** Still 24 for racing against 18 on twelve hills; past at least as good as away in 2.
- **Two veins along each water and none elsewhere.** 26 against 22; past at least as good in 4.
- **Fewer veins to make the wet hill harder again,** once the water lay over the den. That moved `sneak` there from 90 to 87 only. Whoever wants it harder should first try a longer or dearer way to the spring; that has not been tried.

## Worth knowing when it is built in

- `lulled(s)` says that the bear sleeps beside running water. `bearSign(s)` does not say it (`comes` is null for every sleeping bear), and `bear.deaf` is only for one that is up. While `lulled` holds, do not show `woken(s)`: no noise wakes it. A bang that reaches the den still does.
- On Hard `sneak` lets the water down on the den in 40 of 60 wet hills, after 23 of the 56 noises on average (7 to 36). It wins 38 of those 40, and 13 of the 20 others.
- The breath (58 on Regular, 56 on Hard) is no free number: when it was set, going straight down took up to 57 noises on Regular and 55 on Hard, and no hill shall force the bear awake. A promise in test.mjs holds that.
- `known(s)` is what the player may know. Every sign and every program works on it, never on the hill itself.
- What the bear costs may fall below its sign when the stones that hit it lay ore open: that ore is hers first.
- Regular is mild: `best` wins 95 % and `sneak` alone 85 %.
