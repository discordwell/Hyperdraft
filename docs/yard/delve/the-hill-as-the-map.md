# A hill as Delve!'s map: what it would ask of the game

28 December 2026. Nothing of this is built in the game. The toy is one page, `yard/design/delve/hill/` on the branch `toy/delve-hill`; how it plays stands in its RULES.md. This page is for whoever brings it into the
game: what is there already, what has to be decided first, what changes, and in which order, so that there is something to play after every step.

## In short

Today an act is six rows of up to three stops and a boss, joined by paths. As a hill it is the same stops, lying on shelves in the rock, a shelf for a row, and rock in place of the paths: she digs from one to the
next. Fights, cards, forge, stall, events and bosses stay. New are the rock with what lies in it, and one foe an act who hears all of it, gets up when it has heard enough and comes to where she is.

## What the game has already

- **The act's noise.** `run.mech.noise.count` adds up what every fight of an act was heard for and every swing at a dug event (`mechanics/noise/act.ts`). That is the number the bear sleeps through. Nothing new has to be counted.
- **Digging between fights.** The dug events (`content/digs.ts`, `mechanics/course/digsite.ts`) have blocks, loose stones, who hears which block, somebody who goes ahead into the next room (`sendAhead`), and a price
  for each of these. The hill is that page, as large as an act.
- **Somebody who comes into a fight under way.** Who sleeps by the seam does (`mechanics/noise/index.ts`). So the bear can break into a room while she fights in it.
- **Rooms bound from the start.** `run.map.stops` is made from the run's seed as the act begins, each stop with its kind and its fight, and lies in the save.
- **The look.** The map is drawn as a hill cut open (`client/hillmap.tsx`, `client/skin/hillmap.ts`), and her small figure walks its tunnels.

## What the toy has shown

- **A choice needs something one can read.** In the first version with a bear that comes, slipping past, racing and hunting each won some hills no other way would have won, but nothing one saw at first went with the
  way that won (420 hills), and the program that chose won no more than the one that always ran. Now every hill leans one way and shows it on the first look: kegs and loose stones over the bear, water through the
  rock, or what is worth most lying under it. On Hard whoever reads that wins 72 of 100 hills, and whoever always goes the same way 37 at most. An act is a hill, so each act of a run should be of another kind.
- **Each way needs a thing in the rock that makes it,** where the bear sleeps and seen from the start. With kegs over its den hunting wins 84 of 100 powder hills on Hard, elsewhere next to nothing. Water that only
  ran near the ore did not do the same for slipping past: in 2 of 12 wet hills it was as good as running. With one spring right over the den, held by one stone, it is in 8 of 12, for a bear that sleeps beside
  running water hears nothing any more.
- **Whoever beats the bear has won the hill,** for after that everything is to be had. So the hunt is balanced by how hard the bear is, and it needs a number of its own above the boss's.
- **Walking has to count once it is up.** Without that she could run round in her tunnels for ever, and racing won 91 of 100.
- **Quiet has to be paid in the hall,** or nobody who can run has a reason for it. From 11 less nobody raced any more; between 4 and 8 all three ways were real.
- **One number for the bear, from the first swing to the last:** how many noises it still sleeps, and then how many until it is there. How soon it would be there and what it would take have to be said while it still
  sleeps: a new player had spent the last noise before reading either.

Two new players (agents who see only pictures of the page, one on a phone, one at a desk) dug four hills each. Both won on Regular, and three of six on Hard. All three lost hills were lost to the bear, in the last
layer before the hall. What they taught:

- **What a thing is worth has to be said where its price is said.** On three powder hills neither of them hunted the bear: "the price was always more health than I had". That it digs for whoever beats it stood on
  the page only once it was beaten. Its den says it now, beside what it takes.
- **The best moment was one nobody had told them of.** One led the water down beside the sleeping bear, saw that it hears nothing there, and went back up into every room. The page shows such a thing exactly to
  whoever points at it, and says nowhere that it is there to be found. Leave it so.
- **Both steered by one number,** what she has left after the hall, and the only times it misled them were with the bear behind her: it said 2 to one and 5 to the other, and the bear had both before the hall.
  Whatever number the game shows there has to count who is coming.
- **What they lacked was the noise the rest of the way takes.** Both would do the same another time: "count the noises left for the last two layers before spending any on the upper ones". In the game this can be had
  exactly, where the health after the hall cannot: so many noises it still sleeps, so many the quietest way down takes, and the rest is hers to spend.

## What has to be decided first

1. **The three tunnels an act go.** They were asked for (LN46, 12 December), and the hill takes their place. That needs a yes.
2. **Does the noise of a fight bring the bear nearer?** I would say yes, and that it is the best reason to have the hill in this game: a loud deck then has to race or hunt, a quiet one can sneak, and a Muffle laid
   in a fight buys a swing on the map. It is also the most dangerous number. Every ore dug in a fight is a noise and so is every ring; seams hold 4, 6 and 8 ore by act. Five fights dug empty make some 25 to 45
   noises (reckoned from the tuning, not counted), and in the toy the bear sleeps through 56 on Hard and 58 on Regular in the whole hill.
3. **What the sleeper in a fight is then.** Today every later sleeper of an act is heavier for the act's noise (`actStep`). With the bear the same noise would be paid for twice. I would let the sleepers stay as
   light as they are at first and give the whole price to the bear.
4. **How long may an act be?** Today it is seven stops, three of them fights in any case. In the toy, on Hard, whoever slips past goes into 8 of some 13 rooms and takes 125 swings, for once water has made the bear
   deaf she stays and takes what there is; whoever races goes into 6 and takes 76; whoever has beaten the bear 8 and 124. On Regular it is 76, 68 and 132 swings. With real fights a hundred swings are far too many.
   What I would try: two rooms a shelf and not three, and a room the bear goes through is over, also when it is hers, so that a hunt ends in digging and not in ten more fights.
5. **What the bear is worth in the hall.** In the toy it takes half of the boss. In a fight of cards it could stand left of block 1 and hit the front foe at the start of each Work, for as long as the act lasts. It
   has to be felt more than a hard fight's keepsake, and it goes home when the act is over. Quiet has to be worth something there too: in the toy the boss takes 4 less from whoever comes in while the bear still
   sleeps. In a fight of cards he could sleep through the first turn.
6. **Who comes in Acts 2 and 3.** One rule may change in each, not more. Act 2 has the lake: whoever comes there is quick where water runs and slow through dry rock, so the water that hid her in Act 1 opens it a
   way. Act 3 is the King's own rock: his digger does not sleep, comes from the first swing on, slowly, the whole act long. Names, bodies and words are open.

## What changes

| Part | Today | With a hill |
|---|---|---|
| The map's rules, `packages/core/src/run/map.ts` | `travel` goes along a path to a stop of the next row, and a day is its row | They stay as they are for the other games on them. A stop keeps its row, which is its shelf, and has no paths. Core asks a module one new thing: which stops are open now. `travel` then enters one as it does today, and the day counts rooms entered |
| The hill itself | | A module of Delve!'s, `mechanics/hill/`, with the rock, her place and the bear in `run.mech.hill`. A swing is its act between fights (`hub`), as a swing at a dug event is. The toy's `rules.mjs`, `ground.mjs` and `grid.mjs` are pure functions and can be taken over with types; the 30 promises of its `test.mjs` come along |
| Ore | A seam in each fight, 3, 4 or 6 more for a plain fight one chose; a raise costs 3, 4 or 6 | In the toy whoever slips past ends with some 40 ore and whoever has beaten the bear with nearly 80, at three a level. A plain fight dug empty pays for a little more than two raises today, so the rock may hold a third of the toy's at most, or the fights give less. I would leave the fights alone: twelve to fifteen ore to be had quietly, the strongroom and the thick seams behind the noise |
| The signs | A way says the kind of stop, who is there and what it pays | The same sign on each room. The number everybody steers by in the toy, what she has left after the hall, cannot be had, for nobody knows a fight of cards before. In its place: how many noises she can still spend, after those the quietest way to the hall takes. Everything of the rock stays exact: noises, ore, what falls, runs and wakes, and where the bear is then |
| The bear | | A foe of its own, heavier than the act's boss, a third lighter for each time the hill has hit it. In the rock she meets it in her tunnel, on fewer blocks; in a room it comes in as an arrival, told a turn before |
| UNDO | A step that showed something hidden can't be taken back (`undoable`) | The toy takes back her last way whatever it showed, and people try more for it. I would keep that for the rock and not for a room |
| The wiki | A page on the map, on noise, on each dug event | Pages for the hill, for each thing in the rock and for who comes in each act; noise and the map anew. Its pictures are played by the engine as everywhere |
| The lesson | Six boards of fights, nothing of the map | The first shelf of the first hill teaches digging by itself, as the toy's first hill does: a vein glints beside her, a block cracks before it breaks. One board more: a few blocks, a geode, and a bear that sleeps through four noises |
| The page | The whole act at once, on a desk down the page, on a phone across it; small over every page (`client/map-over.tsx`) | The hill goes along with her, and one press shows all of it. On a phone held sideways a block of the toy is 40 px wide, enough for a finger. Take over the toy's drawings (`art.ts`), not its page |
| Program players | They choose a stop of the next row (`packages/sim/src/route-price.ts`, `route-chain.ts`, `habits.ts`, `policy.ts`) | They need somebody who digs for them. `players.mjs` of the toy has one that sneaks, one that races, one that hunts and one that chooses among the three, each by what a room will cost and what an ore is worth; the game has both prices already (`route-price.ts`; `actNoisePrice` in `noise/act.ts`). The first-run player must dig as badly as somebody new does |
| WHY DID I LOSE? | Fights only | The same |

## Runs under way

- **A run keeps the act it has begun.** Its map with the paths lies in the save, so that act is played to its boss as it was, and the next one begins as a hill. Which of the two an act is, is read off the save
  (whether `run.mech.hill` is there), never off a date. So the old way has to stay in the code as long as such saves may come back.
- **`migrateSave` (`client/engine.tsx`) takes over whatever can be played on.** To be tried with a save from every row of every act and with one from the middle of a dug event.
- **A run is saved after every step, so after every swing.** The rock is some 550 blocks. Three strings with a letter for each block are under two kilobytes; lists of numbers are several times that, and the way back
  and the kept runs hold many of them.
- **A kept run is told again by its steps.** Sixty swings an act are too many lines: all blocks of one press are one step, with one line ("5 blocks, 2 ore").
- **The same seed is the same hill for everybody.** It is laid with a key of its own (`rngKeys`) and never by what a fight has drawn.

## In this order

1. **Act 1 as a hill, behind an address of its own** (as the Beast's videos were, `?video`), with the game's fights and a bear that only sleeps. One question: does digging between real fights feel like play, or like
   waiting for the next one? Two new players by hand.
2. **It gets up and comes,** with a foe that exists standing in for it. Now there is sneaking and racing.
3. **Counted against the road of today:** first run and strongest, rooms entered, raises, health at the boss. It goes to everybody only when a first run on Hard is no worse off than on the road.
4. Its own body, moves and words; what it is worth once it is hers; the strongroom and the thick seams.
5. Acts 2 and 3.
6. Phone, wiki, lesson, kept runs.
7. New runs are hills, begun acts are finished on the road.

## What speaks against it

- **It may be a second game between the fights.** The toy is good because one hill is ten minutes and nothing else. Sixty swings between six fights of cards are sixty more decisions in every act. If step 1 says so,
  the hill can stay what it is: a way to play of its own, three hills in a row as one run, with what she has kept and perhaps the bear going on from one to the next. That also answers what a strong build is good for
  once a hill is won.
- **All that is known about the balance begins anew,** for every act has other rooms in another number.
- **Whoever sneaks well meets the fewest fights,** and fights are where the cards are. The quiet way must not be the one with the least game in it.
