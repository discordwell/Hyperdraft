# Where Mothlight stands

For whoever leads it next: read this, then `own.md`, then `hands.md`. Kept as the work goes on; last touched 28 December 2026, 00:25 UTC.

## Where it stands

- Whole: three acts, a tutorial, two difficulties, a desk and a phone held sideways, a wiki. It plays from the title to the last page.
- What new players run into is in `hands.md`, numbered for good. Two players are in their first runs now (a desk and a phone, both on
  Regular). Nobody new has yet read the wiki first and played to win on Hard.
- The large thing of this round is in: **the dark water remembers.** Whoever Pip meets between fights comes back later in the run because of what he
  did (the cat he played with has slept in his boat, the jellyfish he cut loose has grown), six places so far, and a new run asks first what a
  player has never met. Why it: 5.4 choices are asked in a run, and from the third run on half of them or more had been met before. Counted over
  400 runs: one run in four meets such a place.
- Being built: `moth/company`, whoever Pip helped sits with him at the coves and answers a press, and photographs for the coves and shops until
  their 3D stands; `moth/plain`, four relics that are simply good for anybody and change what a deck wants (Candle Snuffer, Old Cork, Oilskin Bag,
  Breakwater).
- Nothing is held back until late any more: rare cards and things from the first act on, both halves of a pair, and seven of the beacons' thirteen
  things may be found on the way, seldom. Six stay the beacons' own (star, chart, clock, crown, ballast, wreck).

## What is open, in this order

1. Merge and land `moth/company` and `moth/plain`; see whether new players find anything in the four relics by themselves.
2. A new player on Hard who reads the wiki, and new players who get as far as Act 3 and the last fight.
3. Whole runs counted by program on Hard and Regular (how, see below). The first ones to compare with: a first run wins 7 of 40 on Hard
   and 18 of 40 on Regular (build 6d988b6c3), the strongest program 23 of 60 on Hard and the same by habit 13 of 60 (d034fc48b).
4. The second six meetings: the camp one robbed has found Pip (`falselight`, Act 2); the candle in a window again, `candle`, in Act 3;
   one's own flame, sold, burns in somebody else's lamp (`oil`); a crab in the shell one gave away (`hermit`); the choir one let down (`loft`).
5. The opening shows three slim lighthouses, and the second and third beacons are a church tower and an iron one (`client/skin/aloft.ts`).
6. The shop stands on plain blue until its 3D is built, a few seconds on a slow machine (`hands.md` 9).

**No number of the balance is changed** until the owner's page about it has come. What was seen meanwhile is under "What surprised".

## What was tried and did not work

- A numbered warm bed as a third plank beside Rest and Practise: read as the same for more. It is a small board with a price now.
- Fights with a third move, foes with two rules, longer names for what is meant: each made a stranger read twice. A sign with its number on the page,
  and the words where one points.
- Counting how hard it is from a run played by mouse. It says nothing; programs count, players say what is wrong and what they cannot tell.
- Act 1 made harder: nobody does that again. Hard rests as it is, and so does Regular.

## Counting and playing it by program

From `yard/`, with `pnpm install` done:

- `node packages/sim/bin/play-build.ts --game mothlight --tree --player genre --seeds confirm --runs 40 --regular --acts --out FILE`: whole first runs by
  somebody who knows such games; without `--regular` it is Hard; `--player strongest` and `--player habits` are the other two.
- `node packages/sim/bin/acts.ts --game mothlight --commit SHA --dir DIR --workers 6`: what each act's fights cost, for many runs.
- `pnpm sim:loops`: turns without end. Two are known, both from pieces that lie far apart, and both earned.
- `players/worth.ts` holds what the program thinks a card and a relic are worth to it. When a card is new it has to be told of it there.
- A person's run: `yard/tools/hands` (its README).

## What surprised

- **Cocoon**, the plain Block of the starting deck, is what nobody wants in Act 1: in six of the first seven fights it lay in the hand and was no use.
  The lantern already blocks 8 for ending on 1 energy.
- **White Flame with every light burned** ends a beacon in two turns: 37 Flame on turn 1 against The Buoy King (Regular, Act 1).
  It costs all the lights the run had gathered. Whether it wins by itself wants counting.
- A first run pays nothing in health in 37 of 113 plain fights of Act 1.
- The last fight on Hard lasts six turns in the middle and never more than twelve.
- With three browsers drawing on a machine without a graphics card a press takes half a minute. `yard/tools/hands` lets a page sleep while its player thinks.
- A run saved before January 2027 may hold one of four cards that are out of the game (`GONE` in `content/cards.ts`). They stay playable until then.
