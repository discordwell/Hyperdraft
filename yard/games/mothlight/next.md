# Where Mothlight stands

For whoever leads it next: read this, then `own.md`, then `hands.md`. Last touched as the round of 28 December 2026 closed.

## Where it stands

- Whole: three acts, a tutorial, two difficulties, a desk and a phone held sideways, a wiki. It plays from the title to the last page.
- What new players run into is in `hands.md`, numbered for good. Two of them, a desk and a phone, both on Regular, won their first runs: at the desk the last
  boss fell in three turns, at 56 of 69 health; on the phone at 43 of 66. **Nobody new has read the wiki first and played on Hard.**
- **The second act's fights stand where they are named for** (29 December): 26 of its 30 have a part of the drowned church in the water behind them, 13 parts in all
  (`client/skin/church.ts`; which fight has which, and where it stands, is the table `OF`). The other four have the open sea: The Drowned Choir is the coast itself, and the rose window,
  the bell tower and the organ are the foes. One part is one mesh of at most 3,600 triangles, drawn once and once more for the water. Not tried on a phone in the hand yet.
- What the last round put in:
  - **A great blow goes on.** Who comes next, a room's next foes or a boss's next shape, can be hurt at once and takes what is left of the blow that felled the one before; the page
    says how much before the card is let go. A turn has no most of cards any more: it was 99, and the longest turn of 72 runs had 18. What it touches is in
    `docs/yard/mothlight/README.md` under "Who comes next". No health was changed for it.
  - **The dark water remembers.** Whoever Pip meets between fights comes back later in the run because of what he did: the cat he played with has slept in his
    boat, the jellyfish he cut loose has grown. Six places (`after` in `content/road.ts`), and a new run asks first what a player has never met. Why it: 5.4 choices
    are asked in a run, and from the third run on half of them or more had been met before. One run in four meets such a place (400 runs).
  - **Whoever Pip helped sits with him** at every cove after it, and answers a press.
  - **Four finds that are simply good for anybody** and change what a deck wants without saying so: Candle Snuffer, Old Cork, Oilskin Bag, Harbour Wall.
    In 40 counted runs the Snuffer and the Cork were taken 6 times of 8 each, the Bag 2 of 10, the Wall 1 of 5. Whether new players find something in them by
    themselves is not known.
  - Nothing is held back until late: rare cards and things from the first act on, both halves of a pair, and seven of the beacons' thirteen
    things may be found on the way, seldom. Six stay the beacons' own (star, chart, clock, crown, ballast, wreck). Where something is opened, its rarity is its price.

## Whole runs counted by program

- What is left of a blow going on, the strongest program on 32 starts, Hard: 2 won, 1 without it, which is no difference. A boss of Act 2 falls in 5.3 turns, 6.3 without it.
- The same for a first run by somebody who knows such games, Hard, 40 runs on b39e9f1020: 3 won, 5 on the same starts without it. Nobody ended in Act 1, 14 in Act 2, 23 in Act 3.
  The Light That Walks ended all 4 that met it, The Whale 5 of 6, The Two Choirs 7 of 14.
- A first run by somebody who knows such games, Hard, 40 runs: 5 won on cd6ac15413, 7 before the finds were opened, which is within chance. Nobody ended in Act 1, 12 in
  Act 2, 23 in Act 3. Of those that met them, The Two Choirs ended 5 of 13, The Light That Walks all 5, The Whale 3 of 6, The Last Beacon 2 of 4. Nine of the forty
  found one of the seven strong things on the way, five of them in Act 1; two of the nine won. 39 of 112 plain fights of Act 1 cost nothing.
- The same forty starts with the four new finds (8853192147): 5 won, and the same five. 16 ended in Act 2, 19 in Act 3, again within chance. The Harbour Wall came into 2 of the
  forty runs, the Snuffer into 6, the Cork into 7, the Bag into 5; one win each with the last three says nothing about how strong one of them is. **The Light That Walks
  ended all six that came to it.**
- The same on Regular: 18 of 40 (6d988b6c3).
- The strongest program, Hard, 120 seeds: 22 won before the finds were opened (83ae6f013e), 12 with all of them open (68e2b1a1b4), 21 with the cards alone and
  21 with the things alone. Opening them made nobody's run easier.

**No number of the balance is changed** until the owner's page about it has come and says what Hard shall be. Act 1 is made harder by nobody.

## What is open, in this order

1. **One turn that grows: it can be tried, and waits for the owner's word.** `?light=spend` plays it, `?trial&start=buoy-king&light=spend` stands straight before a beacon with 3 to 5
   lights; without the address the game is as it was. In a beacon's fight, once, one press under Pip's lantern spends every light: 1, 3, 6, 10, 15 … energy for 1, 2, 3, 4, 5 … lights,
   and a card for each. The lantern is dark after that fight however it is won, and the beacon gives no max health.
   - Where it is: `spendGives` and `spendLights` in `mechanics/wick.ts`, the tuning `LIGHT_SPENT` in `content/index.ts`, the press in `client/spend.tsx`, the address in
     `client/light-trial.ts`. KEEP 81 holds it. To take it into the game, set `WICK_TUNING.spend` to 1 and drop the tuning; to give it up, take out what these names lead to.
   - Counted, the strongest program, Hard, the same 32 starts: 2 won with it, 2 without. Act 1's beacons fall in 3.3 turns, 4.2 without, for 5.9 health instead of 10.3; Act 2's in 4.5
     instead of 5.3. **Four beacons of 50 fell in the very turn of a spent light**, to 3, 5, 6 and 13 lights. Of 56 beacons 37 were come to with one light or none.
   - The same fights begun with a set number of lights: in Act 1 three lights fell 3 of 8 beacons in that turn and five lights 7 of 8; in Act 2 none of 8 and 2 of 8; in Act 3 none of 7 and 2 of 7.
     One light fells nothing.
   - Weak: **the moment is a choice only in Act 3.** The same 46 fights with the press from turn 1, only from turn 2 and only from turn 3, by the health they cost: in Act 1 turn 1 was
     best in all 16; in Act 2 in 11 of 16, 3 cost the same, later was better in 2; in Act 3 turn 1 in 5 of 14, 4 the same, later in 5. Pressed at once the lights save about 5 health
     in Acts 1 and 2, but the turn itself is less: 14 beacons of 46 fell in it, 21 when the press came with turn 2. So if the owner finds that one always presses at once, let the press come
     with turn 2, one condition in `spendNow`: then there is a turn to get ready for it. Not in the trial, for nobody has played it.
   - Weak too: five lights end Act 1's beacon at once, great the first time, perhaps dull the fifth. The dark road after it cost little, 12.6 health in the next fight and 11.6 where the
     lights were kept.
   - Tried and too much: as many cards as energy (five lights felled 12 of 12 beacons in Act 1 and 10 of 12 in Act 2, and a turn took the program minutes).
2. **New players:** one on Hard who reads the wiki first; and more who come to the last fight, which two have met so far.
3. **The second six meetings,** by the same rule as the first (`after` in `content/road.ts`): the camp one robbed has found Pip (`falselight`, Act 2); the candle in a
   window again (`candle`, Act 3); one's own flame, sold, burns in somebody else's lamp (`oil`); a crab in the shell one gave away (`hermit`); the choir one let down
   (`loft`).
4. What is open in `hands.md`: 15, 30, 42 and 44 to 46, each small.
5. A card of several hits loses the rest of them when the foe it was aimed at falls (`repeatHitsRetarget` in the core is off here). Whether they should go on as a blow does is not decided.
6. `later.md`, none of it begun.

## What is weak

- With the cat, a crab and the moths at one cove a frame draws 172,000 to 186,000 triangles, over the 155,000 the look sets itself. No weak machine has tried it.
- The jellyfish friend is half hidden in a window of 1440 by 900.
- The friends' sounds have been made, and nobody has listened to them.
- The stills of the opening (`export-panels.mjs`) may have to be exported anew: its lighthouses are a church tower and an iron one now.

## What was tried and did not work

- A numbered warm bed as a third plank beside Rest and Practise: read as the same for more. It is a small board with a price now.
- Fights with a third move, foes with two rules, longer names for what is meant: each made a stranger read twice. A sign with its number on the page,
  and the words where one points.
- Counting how hard it is from a run played by mouse. It says nothing; programs count, players say what is wrong and what they cannot tell.
- A sentence for what a still picture cannot show. The second guard is Mother of Bells on the chart and Mother's Great Bell in the last part of her fight, and the last
  one is the Eclipse and its Whale: a reader of the pictures alone took each for two. The fight shows it, so the names stay. The same reader missed how Pip gets into the whale
  and out, and the third beacon as it is lit. Filmed on 28 December, the page has all three: the whale's baleen comes down over the sea, only the lantern is left in the
  dark, and the ribs light up; then the dark again, and Pip stands on the sea before a beacon that takes fire while the moon leaves the sun.

## Counting and playing it by program

From `yard/`, with `pnpm install` done:

- `node packages/sim/bin/play-build.ts --game mothlight --tree --player genre --seeds confirm --runs 40 --regular --acts --out FILE`: whole first runs by
  somebody who knows such games; without `--regular` it is Hard; `--player strongest` and `--player habits` are the other two.
- `node packages/sim/bin/acts.ts --game mothlight --commit SHA --dir DIR --workers 6`: what each act's fights cost, for many runs.
- `pnpm sim:loops`: turns without end. Two are known, both from pieces that lie far apart, and both earned.
- `players/worth.ts` holds what the program thinks a card and a relic are worth to it. When a card is new it has to be told of it there.
- A person's run: `yard/tools/hands` (its README). `KEPT=save.json` begins it from a save.

## What surprised

- **Cocoon**, the plain Block of the starting deck, is what nobody wants, in Act 1 and after. The lantern already blocks 8 for ending on 1 energy.
- **White Flame with every light burned** ends a beacon in two turns: 37 Flame on turn 1 against The Buoy King (Regular, Act 1).
  It costs all the lights the run had gathered. Whether it wins by itself wants counting.
- A first run pays nothing in health in a third of the plain fights of Act 1.
- The last fight on Hard lasts six turns in the middle and never more than twelve.
- A page that comes again after Undo has been there before, and the fight's clock begins anew. What reckons with a clock has to ask whether it went back (`hands.md` 36).
- With three browsers drawing on a machine without a graphics card a press takes half a minute. `yard/tools/hands` lets a page sleep while its player thinks.
- A run saved before January 2027 may hold one of four cards that are out of the game (`GONE` in `content/cards.ts`). They stay playable until then; after it they can go.
