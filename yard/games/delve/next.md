# Delve!: for whoever carries it on

One page, kept as the work goes. What the game is and what was asked for stands in [own.md](own.md), what new players ran into in [hands.md](hands.md), what waits for a
better day in [LATER.md](LATER.md). How a game is made: [`docs/yard/HOW.md`](../../../docs/yard/HOW.md); the faults that come back: [`docs/yard/AGAIN.md`](../../../docs/yard/AGAIN.md).

Last changed: 27 December 2026, 23:20 UTC.

## Where it stands

- **Live:** a7cbad6292 since 27 December; it plays as 4b69919405 did, whose `yard playable` ended with 0. The trunk is `yard-trunk`.
- **In work, on branches:**
  - `seams/delve`: what new players could not tell or found wrong, mended while they play.
  - `toy/delve-hill`: SHE DIGS HER OWN WAY DOWN, a toy in one page under `design/delve/hill/`. Between two stops the hill is rock she breaks block by block, and every swing is heard by
    whoever sleeps beside the act's boss. The owner plays it first. The game goes on beside it as it is.
- **The numbers rest.** No number of the balance is turned until the measure for "it has to be earned" is there for this game.

## What is open, in this order

1. The points in [hands.md](hands.md) that are not struck out. First what is wrong, then what nobody can tell.
2. **Two cards win by themselves.** Leave a Gap (rare) before four empty blocks, then Sledgehammer (uncommon, three blocks): 327 to every foe, four times, and the last boss of Regular, 1,274 health, fell on
   his first turn. Leave a Gap gives both more blows and more levels, and each level of the Sledgehammer is worth half as much again or more: it multiplies twice. Count it before it is changed.
3. New players: one who reads the wiki and plays Hard, one on a phone held sideways with a finger.
4. The toy: how it feels to dig, whether the noise is understood, whether an act of it is worth a road of three doors.
5. Act 2 of Hard for a first run (0 of 40 won, 31 ended there): Watch on the Shelf before the others. Regular is kind (16 of 40 at the last count, the aim 12).

## Tried, and it did not work

- **The King in Gold with a harder first blow** and twice as much each time: the fights last longer, and that ends more of them, 13 of 31 against an aim of three in ten.
- **Three plain rooms of Act 2 on Hard made kinder:** a first run still won 0 of 40, and Act 2 still ended 31.
- **Buying every keepsake in the shop:** the strongest won the same five runs of twenty with fifteen of them as with three.
- **The Rubble that can be laid and is gone:** a first run gets no further for it.
- **Harder by more health alone.** Many foes of Acts 2 and 3 still have it (LATER.md, "Where newer rulings point").

## How it is played and counted by program

From `yard/`, with Node 25.8.1 and after `pnpm install`:

| What | Command |
|---|---|
| Can it be played through at all | `node harness/bin/yard.ts playable --game delve --out FILE`: 0 yes, 1 no, 75 the machine did not let it answer. Half an hour. A build is named only after 0 on that very commit |
| Whole runs, somebody who knows such games and not this one | `node packages/sim/bin/play-build.ts --game delve --tree --player genre --seeds dev --from 0 --runs 20 --regular --out FILE.jsonl` (without `--regular` it is Hard) |
| Whole runs, the strongest | the same with `--player strongest` |
| A page of ten plain lines on a build | `node packages/sim/bin/reading.ts --game delve --tree --rows DIR --to DIR`; the newest: [`playtests/readings/delve.md`](../../playtests/readings/delve.md) |
| What each card saves, what a new number does | `pnpm yard count learn`, `cards`, `levers` with `--game delve` ([BALANCE.md](../../../docs/yard/BALANCE.md), page two) |
| Played by hand by somebody new | [`tools/hands/README.md`](../../tools/hands/README.md): a real browser, every press made and looked at by whoever plays |
| Read by somebody new | [`tools/lead/cold.md`](../../tools/lead/cold.md): pictures of pages, and they say back what they take from them |

The players by program leave the hand as it came and lay cards from the left. A person who plays by hand finds a gap worth leaving, which no program had shown.

## What surprised us

- **A person found in one run what thousands of counted runs had not said:** the empty blocks are the strongest thing in the game once one card pays for each.
- **In Act 3 nothing lived long enough for what grows over turns.** The same player let Ring Wall and Hone, the heart of Acts 1 and 2, lie in the hand.
- **A picture that is right can still promise too much:** a card laid behind the end of the fight, a blow meant for next turn, a hound that fights for her and "bites". Every number on a block is read as this turn's.
- **One burns three cards for one:** equal cards lie as one with a number over them, and a button has to say how many it takes.
- The stage's name is the first thing a player holds on to. When a map changed its name between two builds, they no longer knew where they were.
- Its page asks far less of a machine without a graphics card than the other games' pages do, so it is the one to play by hand first.
