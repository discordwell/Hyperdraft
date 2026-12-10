# The course: delve's mechanic, decided

Stage T3 (mechanic) of *The King Below* (working id `delve`), round 4, the fix round, 2026-12-10. Round 4 takes the
five findings of round 3's referee and nothing else (LN62). Above all the starter's scaler: by the routes measure
(`pnpm discover:routes`) Drive Home now reads under the line alone, under it among filler at the tool's own seed, and
over it with partners. "What round 4 changed" below says what moved and why, and section 13.13 holds its measures.

Round 3 was the revise of the same day. The owner played the
slice and sent the run back to the story and the look (LN48): "the mechanic stands". So the course stands, with every
rule and number of round 2 and of the stages built on it (T4, T5). Round 3 did three things and nothing else:

1. **The names.** The story is now *The King Below* (`docs/yard/delve/story/synthesis.md`, section 12). Every place,
   foe, card and term in this file carries the new world's name. The table under "What round 3 changed" maps each old
   word to its new one. The pack's keys, the forks' ids, the tuning's keys and the simulation's files keep their old
   ids (`fell`, `salt`, `hall`, `fell-turn`, `fellDark`, `stowe`): no player reads them, and LN12 keeps the title and
   the hook out of every identifier, which holds.
2. **The starter's scaler** (LN44, LN50, LN51). Drive Home no longer counts what fired before it. It counts what
   stands on the course. Round 4 changed how the count becomes hits.
3. **Two late notes' options, decided** (LN52, LN53): the first hand is left as it is, and a Lampstone leaves its
   block in every place.

Round 3 is measured on the built module, not in `synthesis/sim.ts`: the simulation has no Cairn, no Drive Home and no
snap, which T5 added to the module. Section 13.12 holds the measures, each beside the number it replaces.

Round 2's text follows unchanged but for the names. It was the revise of 2026-12-08: round 1's synthesis stands as the
base, by the maintainer's judgment of it (LN20): the course, built from five drafts (`draft-1.md` to `draft-4.md`,
`draft-codex.md` beside this file) and three judges. Each of round 2's changes is measured in the simulation
(`synthesis/sim.ts`, sections 13.1 to 13.11) and reported beside round 1's number.

Section 14 says what was taken from each draft. Section 15 says where the judges disagreed and how to overrule.
"The other way" keeps Dusk, the alternative the theme stop names.

Stage T4 read sections 6, 16, 17 and 19 against the contract as built and wrote them in its names (LN23 (4)), and
corrected the words the T3 referee's finding 5 names (LN23 (5)). Every rule and number is round 2's, with two layers on
top from T5, each marked where it lands, and round 3's on top of those:

- **The forks T5 round 1 closed** (`yard/games/delve/bible/forks.json`, `settled`): a drystone wall at no health goes to
  the discard pile (fell-turn); a hit on Wren meets her Guard first, then her walls (walls); on the meadow a Lampstone
  keeps its block only for the Work it is laid, then stands beside the course and still lights (fell-light); a tier at
  the forge costs 3, 4 or 6 ore of the place's metal (dig-price).
- **The meadow's first minute, T5 round 2** (LN27): the starter holds a Cairn and Drive Home where its two Braces were,
  and a wolf struck in the open snaps back. Fork fell-turn's two lines hold on the real module: order beats a random
  order in 46.8% of the meadow's turns, and a budget turn could stand in for 3.4% (the run's `results/T5/r2/p0/fixer.md`).

**T4 round 3 built rounds 3 and 4** (2026-12-10; LN64). Section 16.1 lists the eight things it owed, each with where
it lives. Sections 6.1, 16.2, 16.3 and 17 name the built parts: Drive Home's operation `hitStanding` and its count in
`mechanics/course/standing.ts`, the leaf's `STAND_CAP` and `DRIVE_TERM`, the `scales` words, and 27 promises. The
same round corrected three sentences of round 4 that said more than its runs give (the T3 round 4 referee's finding
5, with the tables of its findings 2, 3 and 4):

- With walls as its partners Drive Home reads on the line, not over it, and with Hones it reads over the line only
  with the leaf's term (8, 13.13).
- Act 1 was about a point harder for the strong player on seeds not used to size it, at the Ice Cave (3, 13.13). T5
  round 6 sized the Thaw at 0.9 of its health on dev seeds and confirmed it on unseen confirm seeds: Act 1 is back
  inside the noise of as built (13.13).
- The first minute's order line is under its line with the leaf as built, and holds only with the leaf T4 builds
  (13.13).

No other reading of round 4 is reopened.

Every number of a card, a foe or a tier in this file is a draft number, set so the simulation's players spread. A3,
A4 and A6 set the game's. No target's number is written here: targets live in `yard/harness/targets.ts`.

## On one page

- **What is scarce.** Room on the course, a row of blocks: four on the meadow, five in the caves, six in the Old Country.
  Wren draws two more cards than the course has blocks, every thing she builds keeps its block for the fight, and a
  card is worth what its place in the row lets it do.
- **The turn.** Draw. Lay cards into the free blocks, in the order you choose; a card takes as many blocks as its
  width. Press **Work**: the row fires once, left to right, and a card changes the cards to its right. Then the foes
  act on what they showed.
- **What stays.** A built thing (a drystone wall, a cairn, a hone) stands in its block for the fight and fires at
  every Work. A drystone wall knocked to no health goes to the discard pile and frees its block (T5 r1). A
  lampstone keeps its block for the Work it is laid, then stands beside the course and still lights (the meadow's
  rule since T5 r1; every place's since round 3). When nothing is left free, a card may be laid over a thing that
  stands, which goes to the discard pile (T5 r3). Every fight's first hand holds two built things, so every fight
  opens on what to build and where.
- **The starter's scaler.** Drive Home hits its size once for the first thing standing on the course, twice for
  the second, three times for the third, and so on: M, 3M, 6M, 10M. It never hits under M. Alone, or with one thing
  standing, it is a Pick that cannot dig. The starter's own two lasting things give it 3M. Its height is bought a
  block at a time, and each block is worth more than the last (rounds 3 and 4; LN44).
- **The spike.** Each archetype has one card that stands, fires at every Work with no further act, and adds one to
  its own number with no top. It also **rings** at every Work, and the ring goes on to the act's count.
- **The dig.** The last block faces the fight's ore seam. A pick laid there digs instead of hitting. Ore goes to the
  pack, is never taken back, and buys tiers at the forge. Digging is heard.
- **The noise** is the risk module. It counts what was heard, shows what the next mark would wake before you commit,
  tells an arrival at the next turn's start and brings it in around a turn later. Each arrival of a fight is heavier
  than the last. What was dug and what was rung is billed in the act's later fights too. It never touches the course.
- **The dark.** Each place's dark does one thing and a light answers it. On the meadow a foe behind the front strikes
  past Guard, and a night thing shies from a light set down. The dark hides what a foe will do next. It never hides
  the order of the moves a foe repeats (round 3; LN53).
- **The ladder.** Keld raises a card a tier with ore: wood, stone, bluesilver, lake-iron, roots-metal. The last step
  is a jump: twice the tier before. Position raises tiers inside a fight too, so a forged card and a well-laid row
  multiply.
- **How it differs.** There is no energy and no card is played alone. A turn is one arrangement, worked at once.

## What round 4 changed

LN62 sends round 3's referee's five findings, worst first, and nothing else. Each row is one finding, what was
decided, and its measure beside round 3's. Section 13.13 holds the tables, and `synthesis/r4/` the files.

| Finding | What was decided | Measured: round 3, then round 4 | Where |
|---|---|---|---|
| 1. The starter's scaler still starts by itself by the routes measure (LN44, P1) | **Drive Home hits M for the first thing standing, 2M more for the second, 3M more for the third (1, 3, 6, 10, 15 times M), never under M.** It is no longer an edge, so Temper does not raise it. The meadow's foes are sized with it so that Act 1's curve stays as built (the referee's own candidate). The reference player's `value` prices what a thing standing adds to a Drive Home in hand. | The routes measure, Drive Home alone (three copies added) / among filler / with partners: 2.60 / 2.61 / 47.05, **self-starting**, then **2.12 / 2.20 / 16.81, arranged**, at the tool's own seed. Its partners: Cairn, Cairn, Set a Prop; searched among Hones only, Hone and Hone, 4.28, over the line only with the leaf's term; among walls only, two walls, 2.76 [2.38, 3.12], on the line, and the tool's verdict on that run is self-starting. Separate arranged routes: 0, then **1**. Its fires in the first fight: 4.54 times its size on average, never under 3, then 2.76. The strong player's Hard wins with the bare starter, confirm seeds 0 to 499: 66.4% then **34.0%**; with a drafted wall, Fold or Brace 54.0% to 62.2%. Act 1 cleared by the strong player on those seeds, which the Great Tor was sized on: 99.4% then 98.2% (as built 99.4%); on 1,000 confirm seeds not used to size it (500 to 1499), 97.7% against 98.9% as built. | 2.4, 3, 6.1, 7, 8, 9.1, 13.13 |
| 2. The first minute's order line has no margin (LN30, LN31 (3)) | No rule of its own. Read again on a second pool and with the leaf T4 builds (16.1 item 5). | Order beats a random order, Hard, confirm seeds 0 to 99: 45.2% then **46.9%** with the leaf T4 builds. With the leaf as built 44.8%, which is the fork's line, and 43.7% on confirm seeds 100 to 299, which is under it. The first fight with the bare starter: 41.3% then 56.1% (44.6%). A budget turn could stand in: 2.6% then 5.0%. | 13.13 |
| 3. The light's share was read with the leaf the round calls wrong (LN53) | The mended rows are printed beside the others. Round 4's rules change nothing in that population. | The Old Country: a light laid in 96.0% of fights with the leaf as built, 70.8% mended; health 59.8 and 55.1, against 59.0 and 54.8 never laid. The caves: 80.2% and 68.9%; 31.9 and 30.1, against 35.5 and 33.7. | 13.12, 13.13 |
| 4. `light.order` is on no screen (LN53) | An ask to the harness for the text game (`T3-text-moves`), beside the plate's ask to graphics. 2.11 says what a lost move does to the order. Promise 27 is proved in the module's test until both land (16.2). | None: words and an ask. | 2.11, 16.2 |
| 5. Words (L52) | The starter holds two things that stay, not three. A prop is made from stone. The Great Tor is a night thing. | None. | 2.11, 2.12, 3, 4.1, 4.2 |

**What LN62 asks and round 4 does not give.** The routes measure counts one separate arranged route, Drive Home's,
where LN62 asks for more than one. Temper and the other three spikes still read the Works that pass. A second
arranged route means changing one of them, which LN62's "nothing else changes" and LN44's placing at A3 leave to the
pool stage (8; 19, item 1).

## What round 3 changed

The owner's words keep the mechanic (LN48). Each row is one thing a late note asks of this stage, what was decided,
and its measure beside the number it replaces. Section 13.12 holds the tables, and `synthesis/r3/` the files.

| Asked by | What was decided | Measured: before, then round 3 | Where |
|---|---|---|---|
| LN48, LN50: the new world's names | Every place, foe, card and term renamed from the story's section 12 (the table below). One card's name changes: Pail of Daylight is **False Dawn**. Drive Home keeps its name. No rule moved for a name. | None: a name changes no number. | all; 3, 4.1 |
| LN44, LN50, LN51: the starter's scaler | **Drive Home: hit M, and 2M more for each thing standing on the course.** It counted every fire before it in the Work. Now a card laid before it adds nothing, a wider row adds nothing, and each thing it counts keeps a block for the fight. | The bare starter, the strong player, Hard, confirm seeds 0 to 499: wins 68.6% then 66.4% (48 seeds gained, 59 lost: the same level). Act 1 cleared: 99.4% and 99.4%. The first minute's two lines on Hard: 47.9% and 2.7%, then **45.3% and 2.4%**. Drafted decks against the bare starter under the rule: + Raise the Fold **75.0%** (89 gained, 46 lost), + Brace **72.8%** (71, 39), + both **77.2%** (103, 49). | 2.4, 3, 8, 13.12 |
| LN51: the read's change 1 as one option | Not taken. Counting the edges fired before it breaks Act 1 for the best player. | Act 1 cleared by the strong player 98.0% then 64.5%; the reference player wins the Great Tor with the starter in 85% of fights then 5%; the first minute's order line 47.9% then 40.1%. | 13.12 |
| LN53: an answer to the dark a player can see and would use | Two rules. (1) The dark never hides the order of a foe's moves: its plate lists them, lit or not, and a foe that repeats its moves opens on the first. (2) A Lampstone leaves its block after the Work it is laid in every place, as on the meadow. | A light laid by the reference player, Hard: in the Old Country 25.4% of fights then **96.0%** (0.8% then 88 to 98% for the three decks whose light is a Lampstone); in the caves 58.4% then 80.2%. Health a fight: the Old Country 59.0 then 59.8 (never laid: 59.0); the caves 32.7 then 31.9 (never laid: 35.5). | 2.5, 2.11, 13.12 |
| LN52: built things in the first hand below the meadow | **Not taken at this stage.** The first hand holds two built things in every place, as built. Under the new scaler the starter's built things are its count (two that stay, and the Lampstone for the Work it is laid), so a first hand of three deals the bare starter its whole engine. | The strong player's Hard wins with a first hand of three below the meadow: as built 63.5% then 83.0%; under the new scaler 65.5% then **89.0%**. A wall dealt first below the meadow: 63.5% then 77.5%, and 65.5% then 79.0%. Both are handed to A2 and A4 with these numbers (LN45 (2)). | 2.12, 13.12 |
| The player that measures (the balance read's finding 9) | The module's `value` pays less for a row that hits harder while a strong thing stands, so the reference player stalls behind walls. Round 3's measures cap what stands at half the foes' health at the leaf's price. T4 mends `value` and proves it on the read's seed. | As built the cap moves nothing (64.0% then 63.5%; 15 seeds gained, 16 lost; 1 stalled run then 0). With round 3's two rules and no mend: 46.0% and 38 stalled runs of 200, against 65.5% and none with it. The light is what brings the stalls (as built with only the Lampstone's rule: 47.5% and 40 stalled); the scaler alone reads 67.0% and 1. | 6.1, 11, 13.12 |

**The names, old to new** (the story's section 12; the pack's keys do not change).

| In round 2's text and in the pack now | This world's |
|---|---|
| the Fell, the Salt, the Noon Hall (the Roots) | the meadow (Act 1, *The Long Meadow*), the caves (Act 2, *The King's Stair*), the Old Country (Act 3) |
| the splinter's light on the front foe | the light of Wren's lamp |
| the night that stayed; the road's dark; the glare | night on the meadow; the caves' dark; starlight under the stone sky |
| bare, slate, bluesilver, salt-iron, roots-metal | wood, stone, bluesilver, lake-iron, roots-metal |
| Pail of Daylight | False Dawn: a lampstone made to break, made by Keld |
| Drive Home | kept. The story offers *Crosscut* if a new name is wanted (18) |
| every other card; night thing, Ravenous, rime, Guard, shy | kept |
| Aldous Stowe; Maren; the household; a cage-tender; the heat-hungry; a Noonman | the King; the Mason; the King's folk; a mender; a lamp-eater; a digger |
| Salt-Eel, Sea Serpent, Road-Crawler | Lake Eel, Lake Serpent, Crawler |
| Wolves at the Fold, The Stones Get Up, The Bread Store, The Woken Bear, The Kept Rooms, Two Cage-Tenders | Wolves at the Door, Walking Rocks, Under the Floor, Bear in the Hill, The Menders' Yard, The Shield-bearer |
| the kit: the pin, dew, song, colour, warmth | the keystone, the menders' bucket, a horn, the lamp-thief's sack, the shield-bearer's shield |
| the Hanging House; Amos's loaf | the house; a loaf from Tansy as each act opens |

The table holds the words this file uses. The story's section 12 has every fight's and every foe's name. A card
says "the meadow", "the caves" or "the Old Country" only after a page has shown the name (story 12).

## What round 2 changed

Each row is one thing the maintainer's judgment of round 1 asked for (LN20), what was changed for it, and its measure
beside the last round's. The sections named hold the rule and the numbers.

| LN20 | What changed | Measured: round 1, then round 2 | Where |
|---|---|---|---|
| (1) The first minute | The starter's third Brace is a Lampstone. A wall knocked flat keeps its block and stands again. A fight's first hand holds two built things. | The share of the meadow's turns a sequenced budget turn could stand in for, the referee's count and player: the starter 18.9% then **1.4%**; the meadow's four decks 16.3% then **2.8%**. First turns that build: 52% then 87%. For a player who never digs: 0.0% and 5.5%. Counting a flat wall as not standing: 30.4% and 28.3%, which is said plainly in 13.2. | 2.5, 2.12, 3, 13.2 |
| (2) The row grows | Four, five, six blocks by place, where round 1 had four, four, five. The meadow holds no prop. | Won by the searching player: 97.0% then 97.5%. Order worth 5 health in the caves: 58.9% then 74.1%. The beam finds a row within 5 health of the best: 88.1% then 83.9% of turns. A prop on the meadow: 88.1% of fights won without it, 100.0% with. | 2.1, 7, 13.6 |
| (3) A spike's own bill | A spike's ring goes on to the act's count. Struck Lode's ring is its ore falling: one noise a Work, not its number. Every spike's upside is as it was. | Health an act the ring woke, over a silent spike, for the three quiet spikes: -1.0 to +1.1 then +0.0 to +3.4, and the act's boss fought at noise level 2.15 to 3.75 against 1.43 to 2.75 without the spike. At two noise a Work two decks lose acts to their own spike. The Lode deck with its spike in the caves: 25% of acts then 80% (40% with a Pick). | 2.10, 8, 13.3 |
| (4) The dig's payoff | The forge is played in the act in order: a plain seam's ore for one tier. The dig column takes a plain seam in two fires. The act's count steps every twelve noise. | The meadow's digger with no forge clears 12.5% of acts; with it 41.3%; never digging 86.3%. A deck that arrives in the caves with nothing forged clears 8.8% of its acts; with every card forged, 93.8%. Across the two acts every digging player beats the one that never digs (0.11 to 0.16 against 0.08). **The best takes 89% of the meadow's ore (44% to 94% is inside the noise), 66% of the caves' and 61% of the Old Country's, and leaves the rest when hurt.** | 2.7, 4.2, 13.4 |
| (5) Light on the meadow | A hit out of the meadow's dark passes Guard. A night thing in the dark shies from a light set down and loses its next move. | What the dark costs the starter in a several-foe fight, with a dark that only hides intents and then as decided: 1.7 health then 5.5. A light laid by the searching player: 0.8% of those fights then **15.8%** (42.5% against three wolves; 21.7% to 31.7% with the meadow's decks). Whether laying it pays is not shown: 13.5. | 2.8, 2.11, 13.5 |
| (6) Findings 4 to 7 | Three open rules written and promised (a thing on the face, Struck Lode's ore, a wall fired twice). The probes carry their comparator and unit, with a fairer reading beside each. `noise` has its `check`, `tuning` and `rules`. Glare is Dazzle, Ring the Vein is Burst the Vein, Hungry is Ravenous, and the story says "a hone". | Order beats a random order of the same cards by 5 health: 31.6%, 66.1%, 86.8% of turns by place, beside 47.3%, 74.3%, 89.8% against the worst order. | 3, 6.2, 13.7, 16.2 |
| (7) The ladder's last step | Roots-metal is 24, not 20. | The step from lake-iron: 1.67 times then 2 times, where each step before it is 1.5 to 1.67. | 2.7 |
| (8) The three limits | Each kept with its job and number for A3, and the cost looked for in its place. | The cap of eight: 54.6% of the Old Country's fights end at it. Struck Lode's one ore a Work: without it, 65 ore a fight against 17. One arrival a Work: a limit on the bill. | 8.1 |
| The contract's eight | Section 6.4 gave each its smallest signature for X4's builder. It now gives each as built. | Round 2's three new rules fit inside three of the eight. | 6.4 |

Two defects of round 1's simulation were found and mended, and both moved numbers: its leaf held damage back while a
spike stood, and it did not hold the cap of eight (13.1).

## The other way: Dusk

*Written under the last story, and kept in its words. The new story sits nearer to it than the last did: on the
meadow an outing is a day's digging and the fight it finds is that night's (story 5.1). The owner's words keep the
course (LN48), so this stays the alternative.*

Dusk (draft-2) is the alternative the theme stop names beside the course. In it a fight has a day and a night. By day
Wren digs, builds and lays in what she will need. At dusk she uncovers the splinter, the night comes, and what she
did by day decides what she can survive. Its turn is not "spend a pool, end turn" either, and two of the three judges
put it first: it is one compounding bet with its own bill, shown before it is paid, and it puts the story's hook in
the turn. It was not taken as the base because its main choice pays about ten turns later, and the engine's reference
player, which every later tuning gate reads, searches one turn: without a lookahead Dusk's own player won the Great
Tor 8% of the time against 38%. The course took from it the price shown before it is paid, the noise billed in later
fights, and arrivals that grow heavier (section 14).

A round on Dusk would owe, before T4 could build on it:

1. a reference player that prices the night, with Dusk's no-lookahead check as its gate;
2. a core gate on rule 180, which fills an empty room at once and so would end its day;
3. a card spike for Edge, which Dusk's one tier on Wren's edge left without one;
4. a seam that is dug: its searching player dug in 14% of fights;
5. a stage that holds what waits at its edge: seven things, where the style's stage crowded at three;
6. its simulation on the same twenty fights as the course's. No run has put the two on the same fights, so the
   choice between them rests on what can be built and measured, not on play (the referee's reading 7).

*To overrule:* send the stage back for new drafts on Dusk (15.1).

## 1. What is scarce, in one sentence

Each turn, room on the course is scarce: Wren holds more cards than the course has free blocks, every built thing
keeps a block for itself, and a card is worth what its place in the row lets it do.

## 2. The rules, as a player reads them

### 2.1 The course

The course is a row of blocks along the floor, from Wren's feet toward what she fights. The place sets its length:
four blocks on the meadow, five in the caves, six in the Old Country, so the row grows at each seam between acts (13.6).
A prop set in a fight and some keepsakes add blocks. The course holds at most eight (the limits kept are in 8.1).

### 2.2 Laying

Lay a card from the hand into free blocks. A card takes as many touching blocks as its **width** (1, 2 or 3). Width
is its only cost. A block is free when nothing is built in it (a flat spike that is a wall still keeps its block; a
drystone wall at no health has left it, T5 r1) and rime does not cover it. Any card may go in any free
block: no block asks for a kind of card. Until Work is pressed a laid card can be lifted back, and nothing is spent.

**A full course** (T5 r3, LN32 (2), rule `course.full`). When no block is free, every block a thing stands in may be
laid over: the thing goes to the discard pile as the Work starts, and the card takes its block. Blocks under rime stay
frozen. Built things and rime had filled the course for good: four spikes woke an arrival at every Work, only an empty
Work was left, and the fight never ended (T5 r2 screen S1; the Ice Cave's rime on a Cairn and a wall, T5 r3).

### 2.3 Work

Press Work and the course fires from left to right. Each laid card fires once in its block. So does every built
thing, the one laid this turn included. A card fires at its **tier** (2.7), raised by anything to its left that
raised it. After the Work, laid cards go to the discard pile, cards marked **used up** leave the fight, built things
stay, and every card still in the hand goes to the discard pile.

Before Work is pressed, each block shows what will fire there and at which tier, the seam's face shows what a dig
would take, and the rim of the light shows what the noise of this row would wake (2.10). The Work is public and has
no chance in it, so what is shown is what happens. The text game says it: `session forecast` prints a typed row's Work
as the step would print it, each fire by block, card and tier, each hit, snap, shy, wall, dig and noise, and Wren's
and the foes' health after it, and changes nothing (T5 r3, `course/forecast.ts` `forecastWork`).

### 2.4 Position, in two words

- **Next**: the block just right of this card's last block. If nothing is there, the effect does nothing, and the
  block says so before Work.
- **To the right**: every block right of this card.

A card may read what stands (Topple throws down the walls to its left; Drive Home counts every thing standing on the
course as it fires, rounds 3 and 4). No card changes a card to its left. "Fires twice" means the whole card happens twice in
its block before the Work moves on.

Until round 3 Drive Home read the Work itself: it hit once more for each fire before it (T5 r2). The owner played it
and named the fault: it reached its height behind any cards at all, and the whole decision was to lay it last (LN44).

### 2.5 Built things

A card that **stands** is built when the Work reaches it. It keeps its block for the rest of the fight, and its block
cannot be laid in unless the course is full (2.2). It fires at every Work. Every built thing stands until the fight ends: a lampstone, a hone, a
cairn, a spike. A drystone wall whose health is gone goes to the discard pile and frees its block (fork fell-turn, T5
r1); Topple throws one down for its health. A spike that is a wall (Raise the Fold) whose health is gone **lies flat**:
it takes no hits, it still keeps its block, and it mends at the next Work and stands again. A lampstone keeps its
block only for the Work it is laid, then stands beside the course and still lights. That was the meadow's rule (fork
fell-light, T5 r1), and round 3 makes it every place's (LN53; 13.12). A thing beside the course holds no block: it is
not on the course, so Drive Home does not count it.

Round 1 took a broken wall off the course. With that rule nothing stood in a fifth of the meadow's turns (13.2).

### 2.6 Used up

A used-up card leaves the fight when it fires. A prop and a false dawn are used up.

### 2.7 Tiers

Every card has a tier, its material. Its numbers come from its tier.

| Tier | Magnitude M | Step in M | Dig D |
|---|---|---|---|
| wood | 3 | | 1 |
| stone | 5 | 1.67 times | 2 |
| bluesilver | 8 | 1.6 times | 3 |
| lake-iron | 12 | 1.5 times | 4 |
| roots-metal | 24 | **2 times** | 7 |
| each tier above | +10 | | +2 |

"Gains a tier" raises a card for this Work only. A card raised past roots-metal keeps going. There is no top.

The last forged step is a jump: twice the tier before it, where every earlier step is about half again, and 12 more
where the step before added 4. A tier past the top adds 10, less than the jump did, so roots-metal is the ladder's
one leap (round 1's 12 to 20 was no steeper in ratio than 3 to 5). The dig column is set so that two fires of the
place's own edge take a plain seam, or one Mattock on the face. The dig's price is its noise and the hits it gave
up: in one fight, digging costs the leaf player 3.8 health, 1.3 of it to what the noise woke (13.4). Its last step
is the steepest too.

### 2.8 Guard, walls and the foes' turn

Foes show their intents at the start of Wren's turn, unless the place's dark hides them (2.11). After the Work each
foe acts on its intent, front to back. A hit on Wren meets her Guard first (fork walls, T5 r1). What passes it strikes
her walls, the standing wall nearest the foes first. What passes them strikes her. Guard goes at the start of her next turn. A
wall keeps its health. A foe never chooses between Wren and a wall: walls stand in the way. Some foes **batter**
(their hits strike walls twice as hard) and some **reach** (their hits pass the walls). A hit out of the meadow's dark
passes Guard (2.11). Wren's hits strike the **front** foe unless the card says otherwise. Some foes leave **rime**:
the rightmost free blocks are frozen through her next turn.

**A snap** (T5 r2; T5 r3 promise 24). A foe that snaps (the meadow's wolves and the Great Tor), struck by a card laid
this Work while no wall stands on the course, snaps back at Wren at once for its number. The snap meets her Guard, even
from the dark, and its Rise does not add to it. A wall laid to the left of the hits stands before they land, so it
turns every snap. A foe the hit fells or stops still does not snap, and neither does one struck by a thing that
stood before this Work: the snap asks for the order of the row laid. Light the Room and Struck Lode, standing, strike
every foe at every Work; when that drew a snap from each, their decks cleared 1 meadow act in 20 (T5 r3).

### 2.9 The seam and ore

Every fight has an ore seam: the optional objective, and it always pays. While the seam holds ore, the course's last
block is its **face**. A card that digs (a pick, a mattock), laid on the face, digs instead of hitting: it takes ore
by its tier (D), up to what the seam holds. Ore goes to the pack as the fight closes and is never taken back. A card
digs a seam only when its tier is no more than one below the seam's metal. A card that cannot dig does as written.
When a prop adds a block, the face moves to the new last block.

**A thing built on the last block covers the face.** Nothing digs the seam while it stands there. So where a wall
goes is a choice about the seam too.

| Place | The seam's metal | Ore in a plain cell's seam |
|---|---|---|
| The meadow | bluesilver | 4 |
| The caves | lake-iron | 6 |
| The Old Country | roots-metal | 8 |

The layer's cell sets the seam (draft-3's "the layer's cell is the fight's face"): a fight dug into beside a vein has
a longer seam, and plain ground has the place's plain one.

### 2.10 Noise

- **What is heard.** Each ore dug makes one noise, unless a Muffle to its left quiets it. A spike rings one noise at
  every Work it fires. Struck Lode's ring is the ore it shakes loose: one noise a Work, heard as ore is (section 8).
- **Marks.** Each time the fight's noise reaches a multiple of three, the dark has heard: a mark. The fight's **noise
  level** is its count of marks.
- **The price is shown first.** The rim of the light shows what the next mark would wake and how heavy it would be,
  before Work is pressed. Nothing counts down and no number of noise is shown: the seam's face carries rings.
- **The bill.** At the start of the next turn a tell shows ("Something stirs past the light"). Around a turn later
  (the start of the turn after the tell, or the one after that) one thing of the place comes in. It first acts in
  the foes' turn after the turn it came in (L117). It shows its intent at once unless the place's dark hides it
  (2.11). On the meadow it comes in behind the front, so it comes in unread unless a light stands. In the Old Country
  every unlit foe is unread.
- **Heavier, not a crowd.** One Work wakes one arrival however many marks it passed. An arrival comes at the fight's
  noise level: each level above the first makes it stronger in health and in every hit.
- **A won fight.** When the room is cleared, what the noise had told and not yet brought in never comes. The room
  being empty does not bring it in early either.
- **The act's count.** Everything heard goes on: each ore dug, each ring of a spike, and each cell opened in the
  layer adds to one count for the act (a vein's cell, two). Each later fight of the act opens at the noise level
  that count has reached, with a tell on its first turn. The count starts again at each seam between acts and shows
  no number. Round 1 carried only what was dug; a spike then paid next to nothing for standing (13.3).
- **Never taken back.** The noise takes nothing dug, built, laid or drawn.

### 2.11 Light, by place

Each place's dark does one thing (story 5.3), and a light set down answers it. A lampstone set down lights every
foe, on its block for the Work it is laid and from beside the course after it (2.5).

| Place | The dark here | Unlit | Lit |
|---|---|---|---|
| The meadow | night on the meadow and in the hill | The front foe stands in the light of Wren's lamp. Every foe behind it **strikes unseen**: it shows an unread intent (a dashed stamp), and its hits pass Wren's Guard. Walls still stand in the way. | Its intent shows and Guard meets its hits. A **night thing** standing in the dark when a light is first set down, or coming in to a standing light, **shies**: it loses its next move. Each shies once. |
| The caves | the caves' dark | the cave's own things are half starved and **Ravenous**: each hit deals more | a thing a light falls on settles: it is not Ravenous |
| The Old Country | starlight under the stone sky, too faint to read a move by | no foe's intent shows | its intent shows |

**Night things** are the King's stone things and the beasts of the dark (story 5.3): the meadow's risen stones,
wolves, the bear, the ice-cave thing and the Great Tor, and the caves' crawlers, eels, shell-beast and serpent. The diggers (they
are blind), the Mason and his watch (they work by their own lamps), and the King, his folk, his menders and his
lamp-eaters are not. A false dawn stops only night things, only night things go Ravenous, and only night things shy.

**What the dark never hides (round 3, LN53; rule `light.order`).** The dark hides the move a foe will make next. It
does not hide the order of the moves a foe repeats: a foe's plate lists its moves in order, lit or not, and a foe
that repeats its moves opens every fight on the first of them. A foe that picks its move at random says so on its
plate. Six do: the meadow's wolves, risen stones and the Thaw, the caves' eels and crawlers, and the Old Country's
lamp-eaters (T5 r6 F9: this sentence named the lamp-eater alone). A foe that loses a move (it shies, or a false dawn
stops it) skips that move and its order runs on: its next move is the one after the move it lost (the chassis's rule
56), so a counting player counts the lost move too. So a first turn in the dark can be answered by a player who
looks wherever the foes repeat their moves, and a light is what lets the player stop counting. Where they pick at
random, as the wolves and risen stones behind the meadow's front foe do, nothing can be counted, and a light or a wall
is the answer. On a fight's first turn, while a foe whose moves repeat stands in the dark, the course's line under
the dark says that such a foe starts with the first of its moves (T5 r6 F7). The balance read found the fault this
answers: every point the owner lost in the last act came from foes he could not read, 189 of 249 of them on a first
turn, and nothing on the screen then said that a foe opens on its first move.

Round 1's dark on the meadow hid intents and did no more. It cost about one health a fight and nobody laid a light
against it. What the dark costs now and how often a light is laid are in 13.5.

### 2.12 The draw

At the start of each turn Wren draws two more cards than the course has blocks. When the draw pile runs out, the
discard pile is shuffled in. Nothing stays in the hand between turns.

**The first hand.** A fight's first hand holds Wren's built things first: up to two of the cards that stand are
drawn before the rest, in the order the shuffle gave them. A spike stands, so it counts as one of them (section 8). So every fight opens on the course's own question: what
to build, and where it will stand for the fight.

**Left as it is in rounds 3 and 4 (LN52).** The balance read measured the first Work: 60% of the health the owner
lost came there. It offered a first hand that holds the deck's built things below the meadow. Round 3 measured it and
did not take it: under its scaler the starter's two lasting built things gave Drive Home 5M, so dealing them every
fight handed the bare starter its engine (13.12). Under round 4's count those two give 3M, and that reason is gone: a
first hand that holds every built thing below the meadow takes the bare starter from 33.5% to 63.0% of Hard runs and
a drafted Cairn from 39.0% to 74.0% (13.13). Round 4 still leaves it as it is, because LN62 changes nothing but the
findings and LN45 (2) gives A4 the choice between the opening hand and the fights' first moves. The numbers go to A2
and A4, and they favour taking it.

### 2.13 The end of a fight

The fight is won when every foe in the room is down and no written arrival is still to come. It is lost when Wren's
health reaches nothing. The course never ends a fight by itself (`secondWay` is false).

## 3. The cards

The pool's kinds, at the card's tier (M and D from 2.7). The simulation plays these twenty. A3 writes the pool;
these are its seeds. The text is the meaning; the words a player reads are the module's (`course/words.ts`), rewritten
in T5 round 4 to `docs/yard/harness/WORDS.md` (LN34, LN35).

| Card | Width | Kind | Text |
|---|---|---|---|
| Pick | 1 | edge, digs | Hit M. Laid on the seam's face, it digs D ore instead. |
| Mattock | 2 | edge, digs | Hit 2M+2. Laid on the seam's face, it digs 2D ore instead. |
| Sledge | 3 | edge | Hit every foe 2M+2. |
| Chisel | 1 | edge | Hit the farthest foe M. The next card gains a tier. |
| Brace | 1 | move | Guard M+1. |
| Swing Through | 1 | move | The next card fires twice. |
| Read the Grain | 1 | move | Every card to the right gains a tier. |
| Set a Prop | 1 | move, used up | After this Work the course gains a block for the rest of the fight, and Wren draws a card more each turn (2.12). |
| Drystone Wall | 1 | stands | When it first fires it stands with health 2M. Each time it fires after that, in the same Work or a later one, it gains M health, with no top. Hits on Wren meet her Guard first, then walls. At no health it goes to the discard pile. |
| Lampstone | 1 | stands | Every foe is lit. After this Work the Lampstone moves off the course and keeps shining beside it (every place, round 3). On the meadow a night thing in the dark loses its next move when this light first reaches it. |
| Cairn | 1 | stands | Every card to its right gains a tier. (T5 r2, the starter's.) |
| Drive Home | 1 | move | Hit M for the first thing standing on the course, and for each thing after it M more than for the one before: 1, 3, 6, 10 times M. Never less than M. (The starter's. Round 4's rule, LN44, LN62: round 3 hit M and 2M more a thing; until then it hit M more for each fire before it this Work.) |
| Hone | 1 | stands | The next card gains a tier. |
| Topple | 1 | move | Throw down every drystone wall to the left: hit the front foe for their health. They go to the discard pile and their blocks are free. |
| Dazzle | 1 | move | Hit every lit foe M+1. |
| False Dawn | 1 | move, used up | Every night thing stops still, as it would at dawn, for a turn (it loses its next move) and takes 10. (It was Pail of Daylight. The module's word for the stop is still `stone`.) |
| Muffle | 1 | move | Digs to the right make no noise this Work. |
| Burst the Vein | 1 | move | Hit every foe 1 for each ore dug this fight. |
| Temper | 1 | spike, stands | At each Work: Temper +1. Every edge to its right (a Pick, Mattock, Sledge or Chisel, named so on the card) fires that many tiers higher. Rings. (Drive Home was an edge until round 4.) |
| Raise the Fold | 1 | spike, stands | Stands as a wall with health 2M. At each Work: Fold +1; every wall mends 4 more for each point of Fold and hits the front foe for what it mends. Rings. |
| Light the Room | 1 | spike, stands | Every foe is lit. At each Work: Shine +1, and every foe takes 5 for each point of Shine. Rings. |
| Struck Lode | 1 | spike, stands | At each Work: Lode +1; every foe takes 3 for each point of Lode, and it shakes one ore loose, Wren's when the fight is won. While it stands, every ore dug from the seam also hits every foe for 3. Its ring is that ore falling. |

Three rules the first round's text left open, now written (the referee's finding 4):

- **A thing on the last block** covers the face (2.9).
- **Struck Lode's ore** is ore dug, though not the seam's. It is heard as ore is (one noise, which a Muffle to its
  left quiets), and that noise is the spike's ring: it makes no other. It goes on to the act's count, and Burst the
  Vein counts it. It is not the seam's ore, so `progress` (6.1) does not read it.
- **A wall fired twice in the Work it is built** stands on the first fire and mends on the second.

Three names changed in round 2, each for a word that meant two things (finding 7). The card Glare is **Dazzle**. Ring
the Vein is **Burst the Vein**: it makes no ring, and a ring is a spike's noise. The caves' status Hungry is
**Ravenous**. Round 3 changes one more, for the story: Pail of Daylight is **False Dawn**.

**Drive Home, as round 4 decides it (LN44, LN62).** It counts the things standing on the course as it fires: a wall
that is not flat, a cairn, a hone, a spike. A thing built earlier in the same Work counts, and one built to its right
in this Work does not yet. A lampstone beside the course is not on the course. With n of them it hits n(n+1)/2 times
M, and never less than M: the first thing adds M, the second 2M, the third 3M. Nothing else feeds it: not a card laid
before it, not a longer row (Swing Through still fires Drive Home itself twice, and a raiser to its left still raises
its tier). It is not an edge, so Temper does not raise it. So its height is what Wren has built, each thing it counts
holds a block for the fight, and each block is worth more than the one before.

- *Alone, and with one thing standing, it is a Pick that cannot dig.* With the starter's Cairn and wall standing it
  hits 3M, a tier up: 24 at bluesilver. The Lampstone counts in the Work it is laid, and then the three make 6M.
- *Its cost is the first block.* The first thing standing adds nothing a Pick would not, so a deck that builds one
  thing gets no scaler. A foe that knocks a wall down takes off as many M as things stood.
- *It keeps the snowball, with a higher ceiling* (L133, P1). Six things standing on an eight-block course is 21M a
  fire, and a Swing Through before it makes that 42M. Round 3's rule gave 13M, the rule before it 8M.
- *Why it rises.* Round 3's 2M a thing paid the bare starter 5M for the two things it already holds, so the routes
  measure read it as starting by itself (finding 1). Any count that pays the starter's own two things well does the
  same. A count that rises pays them little and pays a third and a fourth a great deal: the measure then reads it
  under the line alone and, at the tool's own seed, among filler, and over it with Cairns. With Hones it reads over
  the line only with the leaf's term (6.1). With walls it reads on the line, and the tool calls that run
  self-starting (13.13).
- *Why it is no edge.* While Temper raised it, Temper named Drive Home as its partner and the measure joined the two
  into one route that starts by itself. Apart, Drive Home is its own arranged route and Temper its own.
- *Why the meadow's foes changed.* At the built meadow the rising count takes the strong player's Act 1 from 98.0% to
  81.0% and the shipped expert's from 58.2% to 13.4%. LN43 forbids that. The meadow's foes but the boss lose the 1.3
  of their health T5 round 3 gave them, and keep hits 1.15 where it was 1.2 (the wolves' bite as it was); the Great
  Tor has 0.95 of its health and strikes 1.25 as hard where it was 1.5 (`content/foes.ts` `FELL_SIZE`; 13.13).
- *Its name stays.* The owner calls the card by it, and the code and the pictures name it. The story offers
  *Crosscut* (section 12 there) if a later stage wants the old name gone.

**The starter.** Two Picks, a Mattock, a Chisel, a Swing Through, a Read the Grain, a Cairn, a Drive Home, a
Drystone Wall and a Lampstone, all stone: ten cards on a four-block course, six drawn a turn. Four change the cards to
their right (the Cairn every Work it stands), one reads what stands on the course, one is two blocks wide, and three
stand, two of them for the fight (the Lampstone leaves its block after the Work it is laid). The first hand of every fight holds two of the three built things (2.12), so the first turn of the first fight
asks all of it: which cards get the four blocks, in which order, and whether a block goes to something that stays.
Rounds 3 and 4 keep these ten cards. The starter holds two things the scaler counts for the fight, the Cairn and the
wall, and the Lampstone for the Work it is laid: under round 4's count they give it 3M, and its height is a third
thing and more, which the starter does not hold.
Round 1's starter had a third Brace where the Lampstone is; T5 round 2 put the Cairn and Drive Home where the two
Braces were (LN27). Wren's defence on the meadow is now built, not played: a wall, the light, and the Cairn's tiers on
what she hits with. The meadow's wolves snap back when struck in the open (promise 24), so the first fight asks for the
wall before the hits. The drafts round 2 measured and their numbers are in the run's `results/T5/r2/p0/fixer.md`.

**The pool, and the tier a found card comes at (T5 r4).** Every kind can be offered as a reward. The starter's kinds
were rarity "starter", which no reward offers, so a run could take no second wall, Swing Through or Read the Grain and
no Brace, and the mason and edge plans of section 8 could not be built (looker-rules R1). They are now common (Pick,
Mattock, Chisel, Brace, Drystone Wall, Lampstone) or uncommon (Drive Home, Swing Through, Read the Grain, Cairn). A
found card comes at the starter's tier, stone, and one tier more when the act's chance upgrades it: offers were wood,
a tier below the same card in the starter, and nothing said so (R2; core `foundTier`).

**The meadow's foes, sized (T5 r3, LN32 (1); round 4).** With the new starter the meadow was a walkover: every fight won, 8.2 health
a fight, the first fight won on turn 1 in 27 of 100. T5 round 3 gave every meadow foe but the boss 1.3 of its health;
the risen stone, the Diggers, the bear and the ice-cave thing (named the Thaw in T5 r4) struck 1.2 as hard (a wolf's bite stays a first fight's);
Wolves at the Door has a third wolf, which comes in on turn 2 or at once when the first two fall; and the Great Tor
struck 1.5 as hard and snaps for 6, so the boss asks for the first fight's order again. The drafts and their numbers
are in the run's `results/T5/r3/p0/fixer.md`. **Round 4 sizes them again with its scaler**, which hits less in the
first fights: every meadow foe but the boss at its place's health, the four that struck 1.2 as hard now 1.15, and the
Great Tor at 0.95 of its health, striking 1.25 as hard. On the seeds it was sized on, the strong player clears Act 1
in 98.2% of 500 confirm runs against 99.4% as built, and in 98.5% against 98.0% on the dev pool. On 1,000 confirm
seeds not used to size it (500 to 1499) it clears Act 1 in 97.7% against 98.9%: 23 runs lost against 11, 15 of them
at the Ice Cave against 5 (13.13). **T5 round 6 sized the Ice Cave** (LN65): the Thaw at 0.9 of its health (70), its
hits as round 4 set them. On dev seeds 0 to 5999 the strong player's losses there fall from 45 to 23 of 6,000 and Act
1 rises from 98.1% to 98.8%. On confirm seeds 1500 to 5499, which no round has used, they fall from 26 to 15 of 4,000
(0.38%, against 0.5% as built) and Act 1 rises from 98.1% to 98.7%, 30 seeds gained and 5 lost. Act 1 is inside the
noise of 98.9% as built. Act 1 is easier for the two shipped players, as it was under round 3: they clear it in 63.0% and 69.8% of
runs against 54.6% and 58.2%.

## 4. What is built in a fight, and what is made from what was found

### 4.1 The built things, by the story's names (story section 12)

| The bench's thing (LN10) | This world's | In the course | Made from |
|---|---|---|---|
| a wall with health | **Drystone Wall** | Stands with health; mends each time it fires after; hits on Wren meet her Guard first, then it. At no health it goes to the discard pile. Topple throws it down for its health. | stone |
| a torch that lights hidden intents | **Lampstone** | Stands, on its block for the Work it is laid and beside the course after; every foe is lit, with the place's meaning (2.11). On the meadow, night things in the dark shy from it. | lampstone |
| (a stronger light) | **False Dawn** | Used up: every night thing stops still for a turn, as at dawn, and takes damage. A lampstone made to break. | lampstone, by Keld |
| (the starter's stack of stones) | **Cairn** | Stands; every card to its right gains a tier. | stone |
| a furnace that improves the card beside it | **Hone** | Stands; the next card gains a tier. Laid once, it decides where every later edge wants to go. | stone |
| (the story's prop) | **Set a Prop** | Used up: the course gains a block for this fight. A prop holds the roof, so the room is wider. | stone (round 4: the story's 6.2 and its pack; its section 12 says wood, and the pack holds none) |

The card and the built thing are named **Hone**, and the story's document now says "a hone" too (it said "a
whetstone" in three places: "Whetstone" is a Backpack Hero item on the "Belongs to one game" list, and it does this
job there). None of the built things burns.
Each stands on its block of the row, built of blocks as the whole world is (`docs/yard/delve/style/packet-voxel.md`,
sections 6 and 8; LN48).

### 4.2 Keld's forge: what is made from what was dug

Keld works one whole piece at a time. She shows what it will be before she takes it (L118). The same piece has rival
uses, and there is no recipe and no list of parts (LN3).

| A piece of | Can become, one of |
|---|---|
| ore (bluesilver, lake-iron, roots-metal) | an edge at that metal's tier (a Pick, a Mattock, a Chisel); or one tier on any card, up to that metal's tier (the upgrade) |
| lampstone | a Lampstone card; a False Dawn; or stock toward the lampstone lantern |
| stone | a Drystone Wall, a Cairn, a Hone or a Set a Prop; or stock toward what is built on the house |

What a making costs in pieces is A3's. The simulation plays the upgrade at a draft price: **the ore of one plain
seam of the place raises one card one tier**, up to the place's metal (4 ore on the meadow, 6 in the caves, 8 in the
Old Country). What that makes the dig worth is in 13.4. Roots-metal comes only from the Old Country's seams, so the ladder's jump
waits behind the deepest and loudest digging. So ore keeps the metal of the seam it came from (Struck Lode's loose ore
too): bluesilver carried down to the Old Country still raises a card only to bluesilver, at the meadow's price. A tier is paid
in the lowest metal at or past it that the pack holds a price of. The upgrade is the tier: any card anywhere shows its next tier's
face (L118).

### 4.3 The house, rests, and the four things built on it

- **What makes rests scarce: bread.** A rest at the bunk eats one bread from the pack. Tansy gives one loaf as each
  act opens; the rest are found in the layer's cells and in some fights' rewards. There is no count of rests.
- **The four things built on the house (story 6.2).** One is built each act, from what was dug.
- **The run's opening choice (story 6.2).** On the first morning, after the first night's fight, Keld offers three
  things and Wren takes one. The story leaves what they are to the mechanic: they are three keepsakes of section 7's
  fifth system, dealt from its list. A3 writes the list.

| Built on the house | What it does |
|---|---|
| The lampstone lantern | Wren's lamp reaches one cell further from the tunnel, and the rim of a fight shows the next two things the noise would wake. |
| The larder | A rest restores more, and bread keeps. |
| The workbench | Keld works two pieces a visit. |
| Tansy's shelves | Her counter shows more goods, and one card removal an act is free. |

## 5. The theme's four verbs (LN4)

| Verb | In the story | In the mechanic | On the screen |
|---|---|---|---|
| Dig | Wren's own shaft and tunnels down; the King hears every block she takes out | The seam's face is the course's last block: a pick there digs, and digging is heard. The ore buys tiers at the forge. A strong player takes part of a seam and leaves part (13.4). The Lode archetype digs as its plan. | The row's last block carries the seam, a vein of ore across its face; a dug cell is a block taken out |
| Craft | Keld makes edges, lights and the things that stand from what was dug | The ladder's tiers, bought with ore between fights and played in the simulation (13.4); a piece's rival uses at the forge; the hone, which sets an edge on the card after it | A card's frame is its metal: wood, stone, bluesilver, lake-iron, roots-metal |
| Build | The house, one thing built on it an act; walls, cairns and props in a fight | Every built thing keeps its block for the fight: a wall while it has health, a cairn, a hone, a spike. Every fight's first hand holds two of them (2.12). **The starter's scaler counts them: Drive Home hits M for the first thing standing, 2M more for the second, 3M more for the third (round 4).** The Mason archetype builds as its plan. | A wall, a cairn or a lampstone stands on its block of the row; a flat spike-wall lies in its block |
| Survive the night | On the meadow every fight is a night; underground it is always night | What the dark of the place does (2.11): on the meadow it strikes past Guard, and a light makes night things shy. What the noise wakes. A light costs a block for one Work. | Each place's dark is drawn by its rule; a shut eye is an intent the dark hides; a Lampstone on the row or beside it answers it |

The screen's column is the style packet's (`docs/yard/delve/style/packet-voxel.md`, sections 6 and 8). The owner's
own list of the theme's verbs is longer (LN48: gather, mine, craft, build, last the night, go deeper). Gathering is
the ore, lampstone and bread carried on the run line, and going deeper is the three places and the ladder's metals.

## 6. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

Two modules stand behind the mechanic contract (`yard/packages/core/src/mechanic.ts`, harness unit X4, on the trunk).
`course` has the role `defining`. `noise` has the role `risk`. Each keeps its own state, and `noise` writes none of
`course`'s (L62).

Harness unit X4b added the members the X4 check found missing: `value`, `hub`, `cardText`, `tell`, `enemyOp`, and a
few small verbs (6.4). Each module states them as members of its `Mechanic`, and calls core's verbs by name.

Where a rule needs content data, the data is the module's entry in `mech` on a content definition: `mech.course` on
a card, a case and an enemy, and `mech.noise` on a case. The module parses it at the boundary, and its `check`
reports what does not parse. The shapes are in `yard/games/delve/mechanics/types.ts`.

### 6.1 `course`, the defining module

| Member | What it is |
|---|---|
| `id`, `role`, `secondWay` | `course`, `defining`, false. The course never ends a fight by itself. The seam is an objective that pays, not a way out. |
| `writes` | `course`, and the chassis parts the Work writes through core's verbs. |
| `check(game)` | Parses `mech.course` on cards (kind, archetype, digs, used up, ops, wall, spike), on cases (place, a longer seam, the flag that lights every foe) and on enemies (night thing). A card's width is its face's `cost`. Faults: a field it does not know, and a case's `blocks` by name (no block asks for a kind of card, LN3); a word that points left; a spike with a `top`, a condition, no ring, a growth under one, or used up; spike data on a kind that is not a spike; wall data on a kind that does not stand; a width that differs between the two faces, is under one, or is over the cap. The authoring types cannot say a word that points left or a spike with a top, so these two faults come only from JSON. |
| `tuning` | `COURSE_TUNING` (`mechanics/course/tuning.ts`). The pack states every key under `content.tuning.mech.course`, so an override (`--tuning mech.course.firstHand=1`) and a variant file reach each key by path. It holds the tier table (M and D, and past the top), the length by place, the cap of eight, the draw, the first hand, and one switch for each fork of 16.4. |
| `init(es, run)` | Runs after the fight's first shuffle. It reads the place from the case's data, the length from the place, and the seam from the case or the place's plain seam. Nothing is built. Every foe is lit for the fight when the run holds the case's `litWhen` flag (the kit's sack: the pack's flag is still `colour`). The first hand: up to `firstHand` cards that stand (a spike among them) move to the top of the draw pile, in the shuffle's order. Only their order changes: the chassis stops a fight whose `init` changes the pile's cards (X4b). |
| `run` | `run.init` is `{ ore: {} }`: the pack's ore by metal, keyed by the metal's tier. `run.close` adds the fight's seam ore dug and Struck Lode's loose ore, both as the seam's metal. That is the pack's ore, and it is never taken back. `run.close` runs as a fight is won: a lost fight ends the run. |
| `endTurn` | A turn's one action is the end-turn payload: the row, as `uid@block` pairs from block 0, left to right (`"12@0,15@1"`). `""` lays nothing. Laying and lifting are the client's staging, not state. `none` is `""`. `menu` and `search.seeds` are `""` and every row of one card. `search.grow` adds one card to the right of a row, so the turn search grows rows from left to right under its beam. `problem` refuses a row whose cards do not fit touching free blocks inside the course, or that lays a block twice. `name` names a row, and `cards` lists its cards. |
| `canPlay` | Refuses every card. No card is played alone. |
| `hooks.turnStart` | Rime thaws. On the meadow, a night thing that has just come in to a standing light shies once. In the caves, unlit night things are Ravenous (the pack's `ravenous` status, set by the course), and lit ones are not. |
| `hooks.turnEnd(es, s, { payload })` | The row is laid and worked once, from left to right (2.3). The Work is `work` in `mechanics/course/work.ts`: one pure function of the course's state, the row, and a port onto the fight. On the meadow, when a light is first set down, each night thing behind the front that has not shied shies as the light is built, before the cards to its right fire (T5 r1). The course's public events go out through `emitMech(es, "course", ev, n)`: `built`, `dug`, `quiet`, `rang`, `walled`, `flat`, `stood`, `mended`, `toppled`, `widened`, `rimed`, `shied`, `stoned` (`COURSE_EVENTS` in `types.ts`). `noise` hears `dug` and `rang`. After the Work, a Lampstone built in it moves beside the course and still lights, in every place (round 3: the tuning's `lampFree` no longer asks the place). |
| `beforeBlock(es, s, { amount, attack, flags, source })` | Returns `{ pass, block }`. Guard takes a hit first, then the walls, the standing wall nearest the foes first (fork walls, T5 r1). A foe's hit words are `flags` on its `attack` operation: `batter` strikes walls twice as hard, `reach` passes them, and `rime` or `rime:N` freezes the rightmost free blocks. A drystone wall at no health goes to the discard pile; a spike that is a wall lies flat. On the meadow, a hit from an unlit foe behind the front returns `block: false`: it passes Guard. |
| `draw(es, s, chassis)` | The course's blocks plus two, plus any extra the chassis gives over its own draw. |
| `intentHidden(es, s, enemy)` | True on the meadow for an unlit foe behind the front, and in the Old Country for any unlit foe. |
| `progress(es, s)` | The seam's ore dug this fight over the seam's ore at the start, at most 1. Struck Lode's loose ore is not the seam's, so it is not read. Nothing a foe or the noise does lowers it. `mechanic.contract`'s probe fails a progress that falls. |
| `observe(es, s)` | Each block: what stands there, rime, a wall's health or that it lies flat, a spike's number. The seam's ore and metal, and which cards in hand reach it. Lit or unlit, for each foe. It hides nothing: the hidden parts of a fight are the draw pile and unread intents, and both are the chassis's. The order of a foe's moves is not hidden either (2.11, round 3): it is the enemy's own `pattern` in the content, which a client lists on the foe's plate lit or not, and a pattern that picks at random says so. |
| `narrate(view, words)` | The text game's lines, one a block: "3: Pick at lake-iron, hits the Shell-Beast for 12". |
| `rules` | One `MechRule` (`{ id, text }`) for each rule, in `RULES` (`mechanics/course/index.ts`): `course.work-order` (exact), `course.width`, `course.next` (exact), `course.tier` (stacks), `course.stands`, `course.full` (T5 r3), `course.wall-flat`, `course.spike` (stacks), `course.guard-first` (exact; fork walls' arm, T5 r1), `course.face`, `course.face-covered`, `course.draw`, `course.first-hand` (exact), `course.used-up`, `light.fell` (exact: unlit when it acts), `course.snaps` (T5 r2), `light.fell-shy`, `light.salt`, `light.hall`, and round 3's `light.order` (the dark hides a foe's next move and never the order of its moves; exact). The rules' ids keep the old places' words; their text takes the new. `MechRule` carries no marks. A rule's `stacks` mark is a promise row of `plan.ts` (DESIGN 3.5), and A1 writes `rules.json` from them. Each rule's example is its promise's test (16.2). |
| `value(es, s)` (X4b) | The course's fight state at the search's leaf, in Wren's health: ore at what the forge turns it into, and what stands at what it yields past the leaf. It is sized from the rules, never from a win rate. The check is by behaviour: with it the searching player digs the meadow's seam in every fight of `course.test`'s example, and without it never; beside the noise's `value` it takes part of a seam and holds back the dig that would wake the dark (`noise.test`). Forks `seam-pay` and `dig-price` measure the share. **Round 3: it must not pay less for a row that hits harder.** As built it prices what stands over the turns the fight has left, read from the foes' health after the Work, so damage lowers it, and behind a strong wall the searching player lays nothing (the balance read's finding 9: an empty row valued 561 and a row dealing 24 valued 539). Section 11 already named this fault in round 1's simulation. The mend round 3 measured with: what stands is worth at most half the foes' health at the leaf's price (`synthesis/r3/probe.patch`, `standCap`). Round 3 found the scaler needed no term of its own here: one was tried and made the player overbuild (13.12). **Round 4 gives it one, at a quarter weight**: each thing standing on the course is worth what it adds to a Drive Home's hit (the first nothing, the second 2M, the third 3M), times the turns the fight has left, times the share of turns the deck draws a Drive Home, times a quarter. Without it the reference player builds a third thing only when that Work's Drive Home hits harder, and the routes measure finds no partner but Cairns. At a quarter the meadow's first minute and the shipped players' Act 1 hold. At a half the shipped expert's Act 1 falls (53.8% against 59.6%), and at the whole both shipped players' do (48.6% and 42.2%); the first minute falls at the whole only without the mend (43.2%), and with it holds at every weight (13.13). **As built (T4 round 3), in `mechanics/course/value.ts`:** `STAND_CAP` (0.5) is the mend: what stands, the term with it, is worth at most `STAND_CAP` times the foes' health at the leaf's price, over the value after the ore. `DRIVE_TERM` (0.25) is the term's weight: the things standing on the course are worth what they add to Drive Home's hit over Drive Home alone (n things add `risingTimes(n) - risingTimes(0)`, `mechanics/course/standing.ts`), times the turns left, the deck's share of Drive Homes and `DRIVE_TERM`. Both size the player, not a rule, so neither is a tuning key (A2 fits the leaf). Their examples and breaks are in `test/value.test.ts` (16.3). |
| `scales` (harness unit HJ; LN57) | What each card the course fires grows with, for the routes measure and the gate's `mechanic.scales`. Round 3 changed one entry: Drive Home grows with the things standing on the course, where it grew with the fires before it in the Work. Topple grows with the health of the walls to its left (LN57: the measure's stand-in missed it); round 4's measures state it so (`synthesis/r4/scales.ts`). **As built (T4 round 3):** `courseScales(game, card)` in `mechanics/course/scales.ts`, wired as `course.scales`, reads each card's parsed course data and states the `SCALES` words, which are the ones round 4 measured with: `course:things standing on the course` for a `hitStanding` op (Drive Home), `course:ore dug this fight` for a `hitPer` op on `oreDug` (Burst the Vein), `course:health of the walls to its left` for a `topple` op (Topple), and `turns` for a spike that grows (the four spikes). Every other card states none. Its examples are `test/scales.test.ts`. |
| `cardText(game, def, tier)` (X4b) | A card's words at a tier, built from its ops, opening with its width ("Width 2."), its only cost. The chassis words a card from its face's operations, and a course card has none. |
| `hub` (X4b) | Keld's forge (promise 23). `hub.menu(game, run, r)` offers `raise:<uid>` ("Forge Mattock #3 to bluesilver", with the card's words a tier up), best first, for each card the course lays whose words change a tier up and whose next tier the pack's ore can pay: a tier is paid in a metal at or past it, the lowest the pack holds a price of, and the price is `forgeOre` of that metal's place. It offers nothing when nothing can be taken. `hub.apply(sim, r, payload)` raises the card a tier with core's `raiseTier` and spends that metal's ore. The board and the reward screen after every fight won list it (T5 r1). |
| `run.carried` | The pack's ore by metal on the run line, beside the gold ("ore: 5 bluesilver"). |
| `hitWords(game, flag)` | A foe's hit words as its intent shows them: "reaches past your walls", "batters your walls twice as hard", "rimes 2 blocks of the course". |
| `endTurn.read` | A row typed in its name's words ("Work: Pick #1 on 1, Chisel #4 on 2", in any order) read back to its payload. |
| `tell(ev, words)` (X4b) | The course's words for its events in the narration, in place of the chassis's plain line ("course: built."). |
| `enemyOp` (X4b) | Rime as a foe's own operation, `{ op: "mech", id: "course", ev: "rime", n }`, so a foe's move can be rime alone. The probe pack's foes carry rime on a hit's flag; the course reads both. |

The card data's operations take the place of A.2's `vocabulary` (`CourseOp` in `types.ts`). Operations: hit, hit for
a count, guard, gain a tier, fire twice, widen, muffle, topple, stop still (the module's `stone`), light, Temper's
tiers, the Fold's mend, loose ore, ore that hits. Selectors: next and to the right (`Where`); the front foe, the
farthest foe, every foe, every lit foe, every night thing (`Who`). Counts: the ore dug this fight, a spike's own
number, and, from round 3, the things standing on the course. **Drive Home's operation is `hitStanding`** (T4 round
3; it was `follow`, a size once and once more for each fire before it). Its count is `standingCount` in
`mechanics/course/standing.ts`: the things standing on the course as it fires (built, on a block, not flat). Its
hits are `risingTimes` there: n things make n(n+1)/2 sizes, never fewer than one. The Work fires it, the leaf prices
it, and its words say it, all from that one file. Its card is a move, not an edge. A card whose JSON still names
`follow` is refused as an unknown operation.

Three members of A.2 are not in the contract, for `course` or for `noise`. No T4 promise needs them:

- **`won`**, the second way through. Neither module has one (`secondWay` is false), and the contract reads
  `secondWay` where a cleared room asks. No later stage of delve reads `won`.
- **`features`**, a module's numbers for the leaf and the drafter. The leaf's part is X4b's `value`. A2 reads the
  rest first, when it fits the pilot to this game (DESIGN 4.2, item 9); A5's drafter reads it next.
- **`frameTags`**, the frames recorder's tags (built, spike-fired, dug, wall-flat, rime, widened, shied, big-row;
  heard, told, arrived, never-came). T7 reads them first, when it records the slice's frames.

The contract also has no `legal` or `apply` inside a turn, and no `cardPlayed`, `cardDrawn` or `enemyDefeated`
hook. Delve needs none: the row is the turn's one action.

### 6.2 `noise`, the risk module

| Member | What it is |
|---|---|
| `id`, `role`, `secondWay` | `noise`, `risk`, false. |
| `writes` | `noise`, the chassis's arrivals, and statuses (an arrival's Rise). Nothing of `course`'s: `mechanic.contract` refuses a risk module whose `writes` names the defining module. |
| State | In a fight, `enc.mech.noise`: the kind the place sends, the level the fight opened at, the noise heard this fight (in units, ten to a noise), its marks, a tell owed, and the arrivals told, each with its kind, its level and the turn it comes in. In the run, `run.mech.noise`: the act, and the act's count. It keeps no record of what it has charged: it hears each turn end's events once (6.3). |
| `check(game)` | Each case's `mech.noise` parses and names a kind the content has. Faults: a kind it sends that carries rime, as a flag or as an enemy operation (rime takes blocks, the course's limit); a pack with no `rise` status; a tell whose shortest delay is under one turn. |
| `tuning` | `NOISE_TUNING` (`mechanics/noise/tuning.ts`), under `content.tuning.mech.noise`: units to a noise; an ore's noise and a ring's, in units; the mark (3 noise); the act's step (12 noise a level, a draft); the tell's delay (one or two turns); what a level adds to an arrival (three tenths of its health and 2 to each hit, drafts). What a cell opened in the run layer adds to the act's count belongs to the run layer, which T4 does not build. |
| `init(es, run)` | The level from the act's count, for the same act only, and the kind from the case. If the level is one or more, a tell is owed on the first turn. |
| `run` | `run.init` is the act, with a count of nothing. `run.close` adds what the fight heard. The count starts again at a new act. |
| `hooks.turnEnd(es, s, { heard })` | Runs after the course's. It reads the course's `dug` and `rang` in `heard`, adds the noise, and counts the marks passed. A Work that passes a mark owes one tell, at the level the fight has reached, however many marks it passed. It runs on the turn end that wins the fight too, so everything heard goes on to the act's count. On that turn end it emits `neverCame` with what was told and owed: none of it comes. |
| `hooks.turnStart(es, s)` | Runs before the course's. A told arrival whose turn has come enters through `addEnemy`, with Rise for each level above the first. The contract needs no engine path for it: an arrival at a turn's start is just in and sits out the foes' turn (L117). An owed tell shows and becomes a told arrival, due one or two turns later by core's keyed roll. The arrival comes in at its weight in health, core's `addEnemy` option `hp` (X4b). |
| `canPlay`, `endTurn`, `beforeBlock`, `draw`, `intentHidden`, `progress` | None. It has no action, gates no play, and has no objective. |
| `observe(es, s)` | The rings toward the next mark (no number), the noise level, the arrivals told (kind and level), and the price: what the next mark would wake. The rim shows a row's price before Work through core's `endTurnPlan`, which carries the modules' events of that turn end. |
| `narrate`, and `tell` (X4b) | A tell reads "Something stirs past the light." |
| `rules` | `noise.heard` (what makes noise, and what a Muffle quiets), `noise.mark`, `noise.bill` (exact: a tell at the next turn's start; the arrival in at the start of the turn after that or the one after; it first acts in the foes' turn after the turn it came in), `noise.one-a-work`, `noise.level` (stacks), `noise.won`, `noise.act-count`. |
| `value(es, s)` (X4b) | Minus each told arrival's cost. Nothing once the fight is won. |
| Never writes | A block, a laid card, a built thing, a wall's health, a tier, a spike's number, the seam, the ore dug, the pack, the hand, the piles, Wren's health. |

### 6.3 The gate's third part, by structure and by test

- **By structure.** `noise` holds no reference to `course`'s state. Its hooks are given only their own state. It
  reads two public events of the course (`dug` and `rang`, in `heard`) and one number of the run. Its one output is
  an arrival, at a later turn's start, never in the Work that made the noise.
- **By the engine.** Every risk member the engine calls (`init`, the hooks, `observe`, `run.close`, and X4b's `hub`)
  runs under a comparison of `course`'s JSON before and after it. A write throws `L62`. `mechanic.contract` refuses a
  risk module whose `writes` names `course`. Its probe plays three runs' first turns, each turn ending on a row the
  course lists or grows, under the same comparison.
- **By test.** Promise 11 (16.2). With a stub course, the course's JSON is the same before and after a bill, and a
  planted write stops the step with L62 (`test/noise.test.ts`). The same holds on the real pair (`test/pair.test.ts`).
  Charging once is by structure: `heard` holds the events of one turn end, and the noise hears them once.
- **The bill never lands on the limit.** Blocks are `course`'s limit. An arrival is a foe of the place with shown
  intents, and a hit on Wren meets her walls as any hit does: that is the chassis's damage step, not a write by
  `noise`. Rime does take blocks, so no kind the noise brings may carry it: `noise.check` holds that.
- **Round 2's two rules run the other way.** A light makes an arrival shy, and a spike's ring goes on to the act's
  count. In the first, `course` changes a foe's next move through the chassis (`hesitate`). In the second, `noise`
  reads one more public event of `course`. Neither is a write by `noise` to `course`.

### 6.4 The eight things of ask `T3-contract`, as built

Round 2 asked for eight things the contract lacked. X4 built them under its own names. X4b adds what the X4 check
found they could not say yet (`yard/notes/harness-X4-check.md`, items 1 to 13). Each row gives what delve needs, the
member that serves it, and delve's use of it.

| # | What delve needs | As built | Delve's use |
|---|---|---|---|
| 1 | A hit on Wren, met by the module before Guard | `beforeBlock(es, s, { amount, attack, flags, source }) => { pass, block }`. `flags` sit on an enemy's `attack` operation; the engine carries them and never reads them. The `hit` event's `taken` is what the module took, and the forecast subtracts it. | Walls take the hit; `batter` and `reach` are flags; the meadow's dark returns `block: false`. |
| 2 | The row as the turn, listed and grown by the module | `endTurn`: `none`, `menu`, `problem`, `name`, `cards`, `search.seeds` and `search.grow`. The leaf scores every seed, then grows the best under the search's beam. | A row grown one card at a time, from left to right; `problem` refuses a row that does not fit. |
| 3 | The draw set by the module, and the first hand | `draw(es, s, chassis) => n`. `init` runs after the first shuffle and may order the draw pile, never change it. | Two more than the course's blocks; up to two built things drawn first. |
| 4 | State in the run, what a fight adds as it closes, and the forge | `run.init`, and `run.close(es, s, r) => r` as a fight is won. Between fights, X4b's `hub.menu` and `hub.apply`. | The pack's ore; the act's count, kept with its act; the forge (promise 23). |
| 5 | An arrival the module owns, which the cleared-room rule leaves alone | No engine path. `addEnemy` in the risk module's `turnStart` makes the arrival just in (rule 54), and the cleared-room rule reads only the case's waves. X4b's `addEnemy` option `hp` gives its weight. | The noise keeps its told list, shows the tell through `observe`, and brings the arrival in at its level. |
| 6 | An intent hidden for one enemy | `intentHidden(es, s, enemy)`, read at each site that read `hideIntents` | The meadow's back rank and the Old Country's unlit foes. |
| 7 | A tier on the card instance | `CardInstance.tier` (0 as made) and `Tuning.topTier`. X4b adds `Tuning.starterTier`, a `tier` on a run's starting cards, and `raiseTier(sim, uid)`. | The material: 0 wood, 1 stone, 2 bluesilver, 3 lake-iron, 4 roots-metal. The starter is stone. "Gains a tier" is an offset inside one Work, not a tier. |
| 8 | A fixed order between the modules, and the risk module hearing the defining one | Fixed by role. At a turn's end, the defining module, then the risk module with the defining module's events of that turn end (`heard`). At a turn's start, the risk module, then the defining one. | The Work, then the noise reads `dug` and `rang`. At the next start the noise bills, then the course thaws. |

A count of a card's tier for core's operations is not built. The course needs none: it fires its cards from their
course data.

What X4b adds, and delve's use of each:

- **`value(es, s)`**: each module's fight state at the search's leaf, in health (6.1, 6.2).
- **`hub`**: the forge (6.1).
- **`cardText(game, def, tier)`**: a course card's words.
- **`tell(ev, words)`**: each module's words for its events.
- **`enemyOp`**, with the operation `{ op: "mech", id, ev, n }`: rime as a foe's own move.
- **`hesitate(es, uid)`**, the chassis's Hesitate (rule 56: it loses its next move): a night thing that shies, and a
  foe a false dawn stops still.
- **`addEnemy(es, enemy, { ..., hp })`**: an arrival's weight in health.
- **`mech?`** on a card, a case and an enemy: the modules' content data.
- **`Tuning.starterTier`**: the starter at stone.
- **`unusedParts(game)`**: a fight screen with no energy, Drunk, spend limit or steps (the pack gives no energy and a
  spend limit of 0); and a case with no step (`beats: []`), won by clearing the room (rule 181). Every fight of the
  pack has none.

## 7. Growth systems that multiply (L9)

Five systems grow a run. The first four multiply each other inside one Work.

1. **The course's length.** More blocks is more cards fired a turn. The row is a block longer at each seam between
   acts: four on the meadow, five in the caves, six in the Old Country. Props in a fight and keepsakes add more, up to
   eight. The draw grows with it, so blocks stay the scarce thing at every length (13.6).
2. **The ladder.** Keld raises a card a tier with ore. A tier is a step on M, and the last step is a jump: twice the
   tier before it (2.7).
3. **The row.** Swing Through doubles the next card. Read the Grain raises every card to its right a tier. A Hone
   and a Chisel raise the next card. Read the Grain is worth the number of cards to its right times a tier step, so
   it grows with systems 1 and 2 at once.
4. **What stands.** A hone, a wall and above all a spike act at every Work. A spike's number rises by one each Work
   with no top, and Swing Through before a spike raises it by two. From round 3 the starter's Drive Home counts them;
   from round 4 each one more is worth more than the last (1, 3, 6, 10 times M), so what stands multiplies with
   itself, with the ladder (M) and with the row (a Swing Through before it, a Cairn or a Hone to its left).
5. **Keepsakes and the house.** A keepsake changes the course (one block more; the first block fires twice; a hone
   stands in the first block at each fight's start; the face digs one more). The house raises one thing an act (4.3).

**The product, worked.** A Pick hits M. Stone: 5. With Temper at 4 and a Chisel before it, it fires five tiers
higher, two past roots-metal: 44. Swing Through before it fires it twice: 88. In the example fight (section 9) the
starter's own stone Pick fires at 34 twice on turn 4 and at 44 on turn 5. A Mattock in its place hits 2 × 44 + 2 = 90
a fire. Forged to
bluesilver first, either would start a tier higher still. Each system makes the others worth more: length times
tier times the row's doubling times the spike's count.

## 8. Archetypes and their spikes (L124, P1)

Each archetype has one spike. A spike **stands** in a block for the fight. It **fires at every Work with no further
act** by the player and **adds one to its own number, which has no top** (DESIGN 5.5's shape). Each carries a cost
of its own that lasts, in two parts: it keeps a block every turn, and it **rings** one noise at every Work. The ring
is heard in its own fight, and it goes on to the act's count, so every later fight of the act opens heavier for as
long as the deck keeps ringing (P1).

| Archetype | Plan | Its spike | What it adds at every Work | Its own cost |
|---|---|---|---|---|
| **Edge** | High-tier edges behind Read the Grain, a Hone and Swing Through | **Temper** | Temper +1: every edge fires that many tiers higher, for the rest of the fight | A block for the fight; a ring a Work, carried; edges have no defence of their own |
| **Mason** | Walls that take the hits and mend; Topple throws them | **Raise the Fold** | Fold +1: every wall mends more and hits the front foe for what it mends | A block for the fight; a ring a Work, carried; every wall keeps a block too, flat or standing |
| **Lamplight** | A lampstone and Dazzle; false dawns against night things | **Light the Room** | Shine +1: every foe is lit and takes the pulse, which grows with Shine | A block for the fight; a ring a Work, carried |
| **Lode** | Dig the seam; Muffle the noise; Burst the Vein hits for the ore dug | **Struck Lode** | Lode +1: every foe takes 3 a point of Lode, and one ore is shaken loose into the pack | A block for the fight; its ring is that ore, heard as ore and carried |

Round 1 had the ring heard in its own fight only, and Struck Lode ringing as loud as its number. Measured over an act
(13.3), the first cost next to nothing and the second was a trap for its own deck. Carried to the act's count, one
noise a Work is the loudest of five settings at which no deck does worse with its spike than without. Every spike's
upside is as round 1 had it.

A spike is a built thing, so the first hand's rule deals it (2.12). A deck with two built things or fewer opens
every fight with its spike in hand. A third built thing in the deck dilutes that: then the first hand holds the
first two the shuffle gave.

The run's own spike is the ladder's last step: lake-iron to roots-metal is a jump, twice the tier before (2.7).

**The starter's scaler, and the routes beside it (rounds 3 and 4; LN44, LN62).** Drive Home is not a spike: it does
not stand and has no number of its own. It counts what every archetype builds, so each feeds it its own way.

| Archetype | What it stands on the course for Drive Home | What else that does |
|---|---|---|
| Mason | drystone walls, Raise the Fold | takes the hits; the Fold mends and strikes |
| Edge | a Hone, a second Cairn | each raises its tier as well, when it stands to its left. Temper stands and counts, but no longer raises Drive Home (round 4) |
| Lamplight | Light the Room (a Lampstone stands beside the course and is not counted) | lights every foe |
| Lode | Struck Lode | strikes every foe; shakes ore loose |

- **Its cost is its own (P1).** Each thing it counts keeps a block for the fight, on a course where blocks are what
  is scarce, and the first one buys nothing a Pick would not. A foe that batters walls takes its count down with
  them, the last wall standing worth the most. Its upside has no top.
- **LN44's test, by the measure it names.** The routes measure (`pnpm discover:routes`, the lab's pilot `t2` at the
  leaf T4 builds, 48 fights an arm; the line is `routes.line` in `yard/harness/targets.ts`) reads Drive Home under
  the line alone with three copies added, under it among filler at the tool's own seed, and over it with Cairns and
  a prop. Its verdict is **arranged**, and it is its own route. As built and under round 3's rule it read
  self-starting, joined to Temper. The table and its intervals are in 13.13.
- **Its other partners.** With two Hones it reads 4.28, over the line, but only with the leaf's term (2.08 without
  it). With two walls it reads 2.76 [2.38, 3.12]: the interval's low end is under the line, and the tool's verdict on
  that run is Drive Home and Raise the Fold, self-starting. So one set of partners takes it clearly over the line
  (Cairns), one does so only with the leaf T4 builds (Hones), and one leaves it on the line (walls).
- **How many routes.** The measure counts one separate arranged route: Drive Home's. Temper and the other three
  spikes still read the turns that pass and start by themselves (round 2's reading 9, the referee's reading 9 in
  round 3). Raising them to read a count the player arranges, and two more routes beside Drive Home, are LN44's asks
  of A3; LN62 changes nothing else here.
- **In whole runs.** The strong player wins a third of Hard runs with the bare starter (34.0% on 500 confirm seeds),
  against about two in three as built. A drafted card lifts it by up to 28 points: a Brace 28, a second wall 21, the
  Fold 20, a second Cairn 5, which is at the edge of the noise. As built the same wall cost 5 points and the same
  Cairn 9 (13.13).

### 8.1 The three limits kept, each with its job and its number (LN20 (8); for A3)

DESIGN 5.5 removes a cap by default at A3 and reads no reason. These three stand in this file. Each is handed to A3
with its number, its job, the cost that was looked for in its place, and what the simulation says.

| The limit | Its number | Its job | A cost in its place | What the simulation says |
|---|---|---|---|---|
| The course holds at most eight blocks | 8 | Eight block faces fit the floor beside the figures at the smaller screen, and a row of nine is the founder's own row ("Belongs to one game"). | A long course is not free as it is: the draw is two more than its blocks, so each block is one more card to place and one more on the screen. What lacks a cost is the prop, which is laid in 87.2% to 88.5% of fights that hold one. A price on the prop is A3's (a rarer card, or a ring); it would not replace the cap, whose job is the screen. | With six blocks in the Old Country, 54.6% of its fights end at eight (a prop fired twice). The cap cut a block in at most 0.2% of a player's Old Country fights: the players do not set a prop that would add nothing. Without the cap round 1's simulation reached nine. |
| Struck Lode shakes loose one ore a Work while its number grows | 1 ore a Work | The forge counts its price in seams: a plain seam is 4 to 8 ore and one tier. | Tried: as much ore as its number, each ore heard as ore, so that its noise would be its price. | The Lode deck on the caves' and the Old Country's elites and bosses took 65 ore a fight that way against 17 with the limit, and won 91.3% against 87.5%. The noise does not price it: that is about eight tiers from one fight. The limit stays. What grows with no top is its damage. |
| One Work wakes one arrival, however many marks it passed | 1 arrival a Work | The stage holds three figures. Under a tell a mark, a trace of round 1 had five eels in the room by turn 9. | It already has one: the marks are not lost, they are the arrival's level, so a loud Work brings a heavier thing. It limits the dark's bill, not the player. | Arrivals a fight for the searching player are under one in every table of section 13. |

## 9. The example fight, as decided

### 9.1 The first fight, on the real module, under round 4's rule

Wolves at the Door with the bare starter, Regular, the run seed 1000290, played through the engine's own step on the
module with round 4's switches (`synthesis/r4/probe.patch`); the text game's lines, cut. `synthesis/r4/example-r4.txt`
is the reference player's whole fight (it adds a Pick on the face to the first row below, which digs 3 ore), and
`synthesis/r3/example-r3.txt` round 3's. Two starving wolves of 16 health
(20 under round 3's sizes), each snapping back 6 at a hit while no wall
stands; a third comes in on turn 2, or at once when the first two fall. The front wolf stands in the light of Wren's
lamp; the one behind it is in the dark. The first hand: the Drystone Wall, the Cairn, Drive Home, two Picks and the
Mattock.

| Turn | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|
| 1 | 1 Cairn, 2 Drystone Wall, 3 Drive Home | The Cairn stands; every card to its right gains a tier. The wall stands at bluesilver with health 16, before any hit, so no wolf snaps. Drive Home fires at bluesilver with two things standing: 8 for the first and 16 for the second, 24. The front wolf falls. | The second wolf bites for 8; the wall takes it. The third wolf comes in. |
| 2 | 3 Swing Through, 4 Drive Home | The Cairn and the wall fire again; the wall mends 8. Swing Through makes Drive Home fire twice at bluesilver, 24 and 24, with the same two things standing. Both wolves fall. | Won on turn 2, Wren at 70 of 70. |

Three other rows of the same hand, each played on the module:

- **The wall on block 3, not block 2** (Cairn, Drive Home, wall). Drive Home fires with one thing standing and hits
  8, as a Pick at bluesilver does. The wolf lives and snaps for 6, and the wall, built after the hit, breaks under
  the two wolves' bites. Under round 3's rule the same row hit 24 and felled the wolf. Where a thing stands, and
  whether it stands before the hit, now decides the turn.
- **Two Picks, Drive Home, and the wall last.** Nothing stands when Drive Home fires, so it hits 5, as a Pick does.
  The three hits in the open draw three snaps of 6, the wolf lives, and the wall is built too late to turn a
  snap and breaks in the foes' turn. Wren ends the turn at 46 of 70. `session forecast` says so before it is paid for.
- **The Lampstone on turn 2, before Drive Home** (Lampstone on block 3, Drive Home on block 4). The Lampstone counts
  in the Work it is laid, so three things stand and Drive Home hits 6M, 48, once. The back wolf shies from the light.
  The fight is won on turn 3. Swing Through in its place hits 24 twice and wins on turn 2.
- **Under round 3's rule** the first row hit 40, and 40 twice on turn 2. **Under the rule before it**, 24 after two
  fires and then 32 and 40. The fight is the same length under all three. What changed is what the hit comes from.

### 9.2 The Great Tor, in the simulation (round 2's rules)

The rules have moved since this was traced (the starter's Braces, a drystone wall that lies flat; T5 r1 to r3), so it
is the simulation's play and not the module's. The meadow's boss, the Great Tor, fight 7 of the simulation, with 130 health. Wren has 70 health and the starter plus
one card found in the act, Temper. The course is four blocks; she draws six. The seam is bluesilver, 4 ore. Played by
the simulation's searching player on the eighth dev seed: `sim.ts --trace 7 --deck starter+temper --seed 7` prints
it, and `synthesis/example.txt` is that print. (Round 1's example, under round 1's rules, is `example-r1.txt`:
`sim.ts --r1 --trace 7 --deck starter+temper --seed 5`.)

| Turn | Shown | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|---|
| 1 | The Tor: hit 18. The first hand holds two built things: the Lampstone and Temper | 1 Temper, 2 Pick, 3 Chisel, 4 Brace | Temper stands: Temper 1, and it rings. The Pick and the Chisel fire at bluesilver: 8 and 8. The Chisel raises the Brace next to it a tier: Guard 9. The Lampstone stays in hand: one foe stands in the light of Wren's lamp already. | 18, less the Guard: Wren 61. |
| 2 | The Tor: guard 10, rise 2 | 2 Drystone Wall, 3 Swing Through, 4 Pick | Temper 2. The wall stands with health 10. The Pick is on the face and fires twice at lake-iron: the first fire digs the seam dry, 4 ore; the second hits for 12. The rim had shown the dig's price: something heavier than a first arrival. | The Tor guards and rises. It is at 102. |
| 3 | The Tor: batter 13. A tell: a starving wolf at noise level 2, around turn 4 | 3 Chisel, 4 Pick | Temper 3. The wall mends to 15. The Chisel fires at roots-metal, 24, of which 14 pass the Tor's guard. The Pick next to it fires a tier past the top: 34. | The batter strikes the wall double and knocks it flat; 5 pass. Wren 56. The wall keeps its block. |
| 4 | The Tor: 11 twice. The wolf is in, behind the Tor, unread | 3 Swing Through, 4 Pick | Temper 4. The flat wall mends and stands with 5. The Pick fires twice a tier past the top, 34 and 34: the Tor, at 54, falls on the second. | The wolf came in this turn and does not act. |
| 5 | The wolf, now the front foe: hit 10 | 4 Pick | Temper 5. The wall mends to 10. The stone Pick fires two tiers past the top, 44: the wolf falls. | — |

Won in five turns. Wren lost 14 of 70. Four ore go to the pack. The fight made 9 noise, 5 rings and 4 ore, and all 9
go on to the act's count. One wolf came, at noise level 2 with 21 health; a second was owed and never came, because
the room was cleared first. Damage by turn: 16, 12, 48, 54, 21.

What each turn asked: which of the first hand's two built things to set, and where; whether the face goes to a hit
or to the dig, with its price shown; whether a block goes to a wall the Tor will knock flat; and where the Swing
Through goes. On turn 2 its best use was the dig and a hit from one Pick. On turn 4 it was the kill. From turn 3 two
of the four blocks were held by what stood, so each turn was two cards.

## 10. The copy checks (research section 2; LN2, LN3)

- **Slay the Spire: is "play cards for energy against shown intents" still the main decision, with this as a layer?**
  No energy exists and no card is played alone. The main decision is which cards get the free blocks, in which
  order, and whether a block goes to something that stays for the fight. Intents are still shown and still matter.
  The nearest thing to it is a turn with nothing built on the course, no rime and no dig: laying a row left to right
  is then playing cards in order for a budget, and the reference game's player orders cards too. The referee
  counted those turns in round 1: 16.5% of the meadow's, 18.9% with the bare starter. Round 2 was asked to bring the
  meadow under LN20's line and does: **1.4% for the starter and 2.8% for the meadow's decks**, by the
  referee's count and player (3.6%, 1.1% and 0.6% by place for the searching player over the
  twenty fights). 13.2 says what moved it and where the count is generous. On the built module, by the stricter count
  LN23 took and on Hard, the share is 2.7% as built and **2.4% under round 3's rule**, and the order of a row beats an
  order taken at random in 47.9% of the meadow's turns as built and **45.3% under the rule** (13.12). Both lines hold,
  the second with half a point to spare.
- **The two older probes, with what they compare** (13.7). The order of the chosen cards beats the worst order of the
  same cards by 5 of Wren's health or more in 47.3%, 74.3% and 89.8% of turns on the meadow, in
  the caves and in the Old Country, and beats an order taken at random by that much in 31.6%, 66.1%
  and 86.8%. A player who values each card alone lays a different set in most turns, but that player
  lays no position card for its effect, so it is a weaker comparator than the reference game's own.
- **Four Dollars: does any rule complete a typed list by matching cards? Is every card play-or-spend?** No block asks
  for a kind. The seam is a count of ore, taken a dig at a time and paid as it is taken; nothing waits on its being
  finished. Keld works one piece of one material, and the forge's price is a count of ore, not a list. No card is
  spent for a symbol: a pick on the face digs because of where it is.
- **Backpack Hero, the nearest shipped slot game.** The same: position decides power, and a line that fires in order.
  Different: its bag persists and shows the whole inventory; the course is empty at each fight's start, filled from a
  drawn hand and cleared every turn but for what was built in this fight. Its items pay energy; the course has none.
  Its grid has two dimensions and each item names its reach; the course is one row with two position words. Its
  whetstone is the nearest single piece, so this one is a Hone with one direction. The likeness is named, not hidden.
- **The founder.** No nine-slot row (the cap is eight), no recipe grid and none of its textures. The world and its
  figures are built of blocks now, which is a kind of game and not one game's (LN48 withdrew LN9's rule; LN7's line
  stands): the style packet's section 7 lists the founder's own signs and how the models keep off each. The tier
  names past the first two are this world's (bluesilver, lake-iron, roots-metal), and wood and stone are every block
  game's. The founder's light is numbered levels that rule where things appear; here a foe is lit or unlit (the
  list's own generic words), a light makes a night thing shy once, and it costs a block for one Work. Round 2's new
  words (Dazzle, Burst the Vein, Ravenous, shy, the first hand) were searched in the "Belongs to one game" list: none
  is on it. Round 3 adds no word of its own: False Dawn, the keepers' things and every place are the story's, checked
  there (its section 10).
- **Other games of this yard.** Four Dollars spends energy and fills a case's steps with symbols. This turn has
  neither.

## 11. What it costs to build, and the player it needs

| Part | engine-costs row | Size | What core gains |
|---|---|---|---|
| The course: blocks, the row as the end-turn payload, left-to-right resolution, next and to the right | A row of places where things are put and stay | **M** | The module's state; the payload; two selectors; the board in the view and the text game. |
| Built things and spikes, firing at each Work; a wall that lies flat | Habits (cards that stay) | **S** | Module state that fires in the resolution loop; four numbers with no top. |
| Walls taking hits before Guard; a hit out of the dark passing Guard | Structures with their own health | **M**, not L | One step before Block that asks the module (6.4, the first). No new unit kind, no target choice. Batter and reach are tags on a hit. |
| Width as cost, no energy | A resource gathered in a fight (its cost line) | **S to M** | `CardFace.cost` reads as width, so the deck lab's "never play" mask still works: a width no course fits. |
| Tiers and "gains a tier" | Cards changed in a fight, and between fights | **M** | A tier on the card instance in place of `upgraded` (6.4, the seventh); numbers rendered by tier; a tier offset per block in the resolution. |
| The seam, ore to the pack, the forge | A resource carried out; cards made between fights | **M** | A module's state in the run, ore added as the fight closes, and an act between fights (6.4, the fourth; the act is X4b's `hub`); a screen of Study's shape. |
| Noise, tells and arrivals, the act's count | Waves on a schedule (generated) | **S to M** | A generator in the risk module, and an arrival it brings in at a turn's start, which the cleared-room rule leaves alone (6.4, the fifth); the rest exists (rules 176 to 182). |
| Light by place; shying | Light that hides intents (per enemy) | **S to M** | The per-enemy hidden flag at the five sites that read `hideIntents` (6.4, the sixth); Ravenous is a status the course sets at a turn's start; shying is the chassis's Hesitate (X4b's `hesitate`). |
| The draw and the first hand | (none) | **S** | One hook on the draw, and `init` ordering the draw pile after the first shuffle (6.4, the third). |

**In all: several M units and no L part**, on top of X4 and X3, which every draft needed. Round 2 adds two S parts
(the flat wall, the first hand) and no M.

**The player.** The Work is one deterministic resolution of a public row, so a turn is one end-turn payload. Position
words point only right, so what a prefix of the row fires is final, and the row can be searched from left to right
under the engine's own beam. The simulation measures that player (13.7): on courses of four, five and six blocks a
beam of 10 values a median of 131 leaves a turn (254 at the 90th percentile), finds a row within 5
health of the best of every arrangement in 83.7% of turns, and wins 92.4% of the fights against 97.3% for
the searching player. A built thing's worth is in later turns, so the leaf needs a price for a standing thing (X4b's `value`, 6.1), and
that price must not fall when the row hits harder: round 1's simulation made that mistake (13.1). A2's first behaviour tests: the pilot lays a spike in an elite or boss fight where it
plainly pays, does not in a fight that ends in two turns, and does not build a wall and a light in one turn against
three wolves (13.5).

**The built module's `value` makes that mistake too** (the balance read's finding 9; 6.1). Round 3 makes it more
than a corner. With a Lampstone that leaves its block, a light stands in nearly every fight below the meadow, and the
leaf pays for it by the turns the fight has left: the read's strong player then stalls in 38 to 40 runs of 200 and
wins 46.0% to 47.5%, against no stalled run and 65.5% to 68.5% once the leaf is mended (13.12). The same fault is why
the read saw no drafted card lift the bare starter: with a Raise the Fold added, its player wins 43.5%, and the
mended one 76.5%. So T4 mends `value` before any gate reads the reference player under round 3's rules, and A2's
first behaviour tests gain one: behind a wall that holds, with the fight's winning row in hand, the pilot lays it.
Round 4 adds the term for Drive Home's count beside the mend (6.1): with a Drive Home in the deck, the pilot builds a
third thing when the fight has turns left for it to pay.

## 12. The run around it (story sections 6 and 7.4; LN19)

- **Your own tunnels down, noise billed later.** The run layer is the story's: Wren digs cells beside her tunnels.
  Each cell opened adds to the act's count, the same count the fight's seam feeds. So the run's greed and the fight's
  greed are one bill, paid in later fights as heavier arrivals and never in the haul. A diver reaches the boss with a
  light pack and quiet fights. A sweeper finds more and fights heavier.
- **What the cells give the course.** Ore, lampstone and stone for Keld (4.2), bread for rests (4.3),
  keepsakes. A vein's cell lays a longer seam in the fight dug beside it (2.9).
- **What the ore buys, and when.** Keld raises a card a tier for the ore of a plain seam. The ore dug on the meadow is
  paid for on the meadow, in noise, and pays in the caves, in tiers: a deck that arrives there with nothing forged
  clears few of its acts (13.4). So how much of each seam to take is the run's standing question: the best of the
  simulation's players takes most of the meadow's ore, about two thirds of the caves' and the Old Country's, and less when
  she is hurt.
- **The home.** Keld's forge, the bunk, Tansy at the door, and one thing built on the house an act (4.3).
- **The kit at the last fight (story 7.4).** The King does not fight alone: his menders patch him, his horn-blowers
  bring more of his folk when he calls, his hall is dark, and he strikes one great blow in four. Each keeper beaten on
  the way gives its thing, and each thing takes one of these off: **the menders' bucket**, his menders stop mending
  him; **a horn**, the call; **the lamp-thief's sack**, every foe is lit as if a lampstone stood, and it takes no
  block; **the shield-bearer's shield**, his first blow does nothing. These are the pack's four jobs under new names
  (its flags are still dew, song, colour and warmth). A thin kit is a harder fight to the same ending. Measured in
  13.8, under the old names.
- **Two things the story changes here, neither a rename, both A4's.** A horn takes off only the extra folk his
  horn-blowers bring, where the pack's song stops the call outright: the owner asked for a last boss who calls ranks
  up every turn (LN45). And the kit has no floor: a run may reach him with the keystone alone, where every run of the
  pack holds all four (the balance read: none of his moves was ever live). The story dealt 1,000 routes: the keystone
  alone on 4, one thing on 46, two on 217, three on 437, all four on 296.

## 13. The simulation

Sections 13.1 to 13.11 are round 2's simulation and stand as measured: no number in them was run again in round 3,
and only the names in their text changed. `sim.ts`, its results files and its printed examples keep the last
story's words (the Fell, slate, Stowe). Round 3's own measures are on the built module, in 13.12.

`synthesis/sim.ts` plays round 2's rules of section 2 with the twenty cards section 3 then had. It began as draft-1's simulation and was
round 1's. Round 2's outputs are beside it: `results-r2.json` (every table below) and `example.txt` (section 9).
Round 1's are kept: `results-r1.json` and `example-r1.txt`. `sim.ts --r1` plays round 1's rules and prints round 1's
example byte for byte, so every number of the last round can be run again beside this one's.

### 13.1 What it plays

- **Twenty fights**, draft-1's: seven on the meadow, seven in the caves, six in the Old Country; three elites and three
  bosses among them. draft-1 sized the meadow's foes for three blocks, the caves' for four and the Old Country's for five.
  Round 1 put the meadow on four blocks and gave its foes 1.3 of their health and 1.25 of their hits. Round 2 puts the
  caves on five and the Old Country on six and gives their foes 1.25 of their health and 1.2 of their hits, for the same
  reason. The King is fought with the bucket, a horn and the sack (the simulation's dew, song and colour), except in
  13.8.
- **Decks.** The starter of section 3. One deck an archetype for each place: the place's base and what that
  archetype would have taken by then. The starter's Lampstone is carried into the later bases in place of a Brace.
  The caves' and the Old Country's decks carry their spike; the meadow's do not. The meadow's mason holds one wall fewer and a
  second Topple than in round 1: with walls that keep their block, three walls on four blocks cleared half its acts.
- **Five players**, on the same fights and seeds, as in round 1: *random*, *greedy*, a left-to-right *beam* of 10,
  *leaf* (every distinct arrangement valued by the leaf, no rollouts) and *searching* (the leaf's best five rolled
  out six times each to the fight's end, on hidden parts re-drawn as the player could know them). When the list of
  arrangements is cut at its cap, the leaf and the searching player take the beam's best rows as well.
- **The leaf** works the row on a copy, plays the foes' turn as Wren can read it, and scores: her health; the
  fight's length times the foes' rising hits; ore at a price in health; what is told against; what stands for what
  it yields less what its block would have done.
- **Two defects of round 1's simulation, mended.** Both were in the throwaway, not in the game or the harness.
  - *The leaf held damage back.* It priced what stands over the turns left after the Work, so a row that hit harder
    shortened that span and lowered the worth of everything standing. With a spike up it laid one Pick and left a
    block free. It now prices what stands over the turns left before the Work. Round 1's spike growth read high
    because of it (13.3).
  - *The cap of eight was in the document and not in the simulation.* A course reached nine blocks (two Swing
    Throughs before a prop). The simulation now holds the cap.
  - `sim.ts --selfcheck` holds both, and fails with either fix switched off (`--set leafR2=false`, `--set cap=99`).
- **Three prices the leaf gained**, for round 2's rules: each further block held by a built thing is dearer than the
  last, since a wall no longer leaves; a thing built on the face is charged the seam it covers; and the meadow's dark
  is charged the hits Guard cannot meet.
- **Population.** Dev seeds for everything, and the confirm pool once, for the spike arms. One thread a job, each
  holding one slot of the machine's worker lock. From `yard/`, with `S` for
  `../docs/yard/delve/mechanic/synthesis/sim.ts`:
  `node S --mode table:20`, `spikes:40,spikes@confirm:40`, `chain:20`, `bill:20`, `first:25,starter:25`, `light:40`,
  `lengths:10 --players beam,leaf,search`, `props:12,limits:20`, `carry:20,kit:12,silent:20`, and two controls:
  `--r1 --set leafR2=true --mode spikes:40` and `--mode light:40 --set vOre=0`. `results-r2.json` holds each under
  its own key.

### 13.2 The first minute (LN20 (1))

The referee's count of round 1: the share of turns a sequenced budget turn could stand in for, which is a turn with
nothing built on the course, nothing built this turn, no rime and no dig on the face. It is read on the referee's own
populations: the meadow's seven fights, the bare starter on 25 dev seeds and the meadow's four decks on 13. The first row is
round 1's rules, run again by `--r1`: it gives the referee's 18.9% for the starter, and 16.3% for the decks where the
referee's 12 seeds gave 16.5%. Each later row adds one change.

| Rules | Leaf player, the starter | Leaf player, the four decks | Searching player, the starter | Searching player, the four decks | First turns that build (searching, starter) |
|---|---|---|---|---|---|
| Round 1 | 18.9% | 16.3% | 21.7% | 17.1% | 52% |
| + the starter's third Brace is a Lampstone | 16.5% | 14.5% | 19.8% | 17.0% | 50% |
| + a hit out of the meadow's dark passes Guard | 13.6% | 14.4% | 18.0% | 16.8% | 50% |
| + a night thing in the dark shies from a light | 11.8% | 13.7% | 16.7% | 15.7% | 51% |
| + a wall keeps its block | 4.7% | 5.8% | 7.1% | 7.2% | 50% |
| + the first hand holds two built things: **round 2** | 1.4% | 2.8% | 2.7% | 3.0% | 87% |

- **It is under LN20's line.** 1.4% of the starter's turns and 2.8% of the decks', for the referee's player, against 18.9% and 16.3%.
- **What moved it.** The wall that keeps its block took it from about 12% to about 5%: under round 1 a broken wall left the course, and most plain turns were in one-foe fights after it broke. The first hand took it the rest of the way, and took the share of first turns that build from 52% to 87%. The Lampstone, the dark and the shying moved it a few points each.
- **It does not lean on the dig.** A dig on the face counts against a budget turn, and the simulation's player digs in nine fights of ten. A player who never digs for ore reads 0.0% and 5.5% (leaf), 0.0% and 4.6% (searching). Without the first-hand rule the same player reads 13.6% and 17.0%: that rule is what makes the reading hold for a player who leaves the seam alone.
- **A stricter count, said plainly.** On the meadow a stone wall has 10 health against hits of 8 to 18, so it lies flat at the start of most turns and stands again when the Work reaches it. Counting a flat wall as not standing, the share is 30.4% and 28.3% for the leaf player (37.1% and 31.4% searching). The referee's count reads what is built on the course, and a flat wall is: it holds its block, so the turn is laid on three blocks, and it fires at that Work. Both counts are in `results-r2.json`. If the stricter one is the line, the meadow needs a thing that stays standing, and a wall is not it at these numbers (section 19).
- **The cost.** The meadow is harder for a player who digs: the starter wins 89.1% of its meadow fights and loses 18.8 health a fight, where round 1's won them all and lost 8.3. A player who never digs still wins 100.0% and loses 7.1. The digger's fights are 6.4 turns where round 1's were 4.71; the fights of the player who does not dig are 4.36.
- **The first fight.** Two wolves, the bare starter, the searching player: 76% of first turns build (48% under round 1), and every first turn lays a card that changes the card to its right or is two blocks wide.

### 13.3 The spikes, and a spike's own bill (LN20 (3))

**The arms** (the searching player; dev pool, then confirm pool). "Growth" is DESIGN 5.5's: damage a turn over the
last third of a fight against the first third, the median over fights of three turns or more whose first third
dealt damage. "Best turn" is a fight's best turn over the place's median foe health.

The starter plus one spike, on the meadow's elite and boss, 80 fights an arm:

| Arm | Won | Growth | Fights at twice or more | Best turn | Turns | Health lost | Arrivals a fight | Health lost to arrivals |
|---|---|---|---|---|---|---|---|---|
| the starter alone | 58.8% / 56.3% | 0.85 / 0.93 | 3.8% / 3.8% | 0.7 / 0.7 | 11.13 / 11.06 | 47.6 / 48.7 | 0.06 / 0.15 | 0.3 / 0.6 |
| + Temper | 100.0% / 100.0% | 4.25 / 3.95 | 87.7% / 88.1% | 2.35 / 2.39 | 5.23 / 4.93 | 25 / 22.6 | 1.26 / 1 | 1.2 / 1.8 |
| + Raise the Fold | 100.0% / 100.0% | 2.94 / 2.78 | 72.3% / 67.2% | 2.04 / 2 | 4.53 / 4.47 | 0.9 / 0.8 | 1.19 / 1.14 | 0 / 0 |
| + Light the Room | 100.0% / 100.0% | 3.39 / 3.17 | 79.7% / 85.9% | 2 / 2.09 | 4.95 / 4.79 | 14.2 / 14.6 | 1.15 / 1.14 | 0 / 0 |
| + Struck Lode | 100.0% / 100.0% | 2.91 / 3.09 | 78.8% / 85.0% | 1.96 / 2.09 | 6.11 / 6.04 | 27.5 / 24.9 | 2.06 / 2.13 | 0 / 0 |

The same arms' growth beside the last round's. The middle column is round 1's rules under this round's leaf: round 1's
leaf held damage back while a spike stood (13.1), which made its growth read high.

| Arm | Round 1, as reported | Round 1's rules, the leaf mended | Round 2 |
|---|---|---|---|
| the starter alone | 0.97 | 1.3 | 0.85 |
| + Temper | 5.3 | 4.5 | 4.25 |
| + Raise the Fold | 4.1 | 2.85 | 2.94 |
| + Light the Room | 4.33 | 3.4 | 3.39 |
| + Struck Lode | 6.3 | 5.19 | 2.91 |

Each archetype's deck with its spike, and with a Pick in the spike's place, on the caves' and the Old Country's elites and
bosses, 160 fights an arm (dev / confirm):

| Deck | Won, a Pick for the spike | Won, with the spike | Growth, Pick then spike | Health lost, Pick then spike | Health lost to arrivals, Pick then spike | Round 1: won, Pick then spike |
|---|---|---|---|---|---|---|
| Edge | 81.3% / 76.3% | 99.4% / 100.0% | 1.17, 2.46 / 1.23, 2.69 | 40.4, 22.3 / 43.4, 22 | 2.5, 0.3 / 2.5, 0 | 86.3%, 100.0% |
| Mason | 82.5% / 78.1% | 100.0% / 100.0% | 1.6, 3.24 / 1.76, 3.35 | 39.5, 11.1 / 40.4, 15.4 | 4.3, 0 / 4.5, 0 | 78.1%, 100.0% |
| Lamplight | 77.5% / 74.4% | 95.0% / 95.6% | 1.4, 3 / 1.22, 3.06 | 51, 35.1 / 50.1, 37.5 | 0.5, 0 / 0.9, 0.1 | 70.0%, 96.3% |
| Lode | 74.4% / 68.8% | 89.4% / 87.5% | 1.39, 2.57 / 1.39, 2.39 | 52.9, 46.5 / 54.6, 50.8 | 1.5, 1.7 / 2.8, 2.8 | 73.8%, 75.0% |

- **Every spike goes off, and now a starter arm can show a win.** The starter alone wins 58.8% of the meadow's elite and boss (56.3% on the confirm pool); with any one spike it wins 100.0% to 100.0%. Growth goes from 0.85 to between 2.91 and 4.25. Round 1's starter arms all won, so they could show growth and nothing else.
- **Every spike's upside is as it was.** No spike's text lost anything. Struck Lode's noise fell from its number to one a Work; its damage and its ore are unchanged. Its growth reads lower than round 1's because fewer things come to be hit: 2.06 arrivals a fight against 3, and it hits every foe in the room.

**A spike's own bill, in the act in order** (the leaf player with ore at 4 health; the forge on; each act's seven
fights with one deck; 20 dev seeds an arm). Three decks an arm: with its spike, with a Pick in the spike's place, and
with the spike made silent. "What the ring woke" is the health lost to arrivals with the ring less the same with the
silent spike. "Lift" is acts cleared with the spike less with a Pick. "The ring's cost" is acts cleared with the
silent spike less with the ringing one. On the meadow the deck is the starter plus the one spike.

The meadow (the starter plus one spike): acts cleared with the spike (with it silent), then what the ring woke in health an act, then the noise level at the act's boss.

| Ring | Temper | Raise the Fold | Light the Room | Struck Lode |
|---|---|---|---|---|
| Round 1: one a Work, its own fight | 100% (100%); +0.5; 1.2 | 100% (100%); +0.2; 1 | 100% (100%); +0.0; 1.05 | 85% (100%); +7.2; 1.55 |
| **One a Work, carried (decided)** | 100% (100%); +2.7; 2.15 | 100% (100%); +0.5; 2.35 | 100% (100%); +0.0; 2.4 | 100% (100%); +0.0; 2.9 |
| Two a Work, carried | 100% (100%); +7.4; 3 | 100% (100%); +1.5; 3.75 | 100% (100%); +0.0; 3.65 | 25% (100%); +42.4; 6.84 |
| As loud as its number, its own fight | 90% (100%); +8.4; 1.15 | 100% (100%); +0.5; 1 | 100% (100%); +0.0; 1.05 | 85% (100%); +7.2; 1.55 |
| As loud as its number, carried | 85% (100%); +12.9; 3.15 | 65% (100%); +146.6; 4.25 | 100% (100%); +0.0; 4.2 | 5% (100%); +73.6; 4.79 |

With a Pick in the spike's place: Temper 25% of acts, level 1.43, Raise the Fold 25% of acts, level 1.43, Light the Room 25% of acts, level 1.43, Struck Lode 25% of acts, level 1.43.

The caves: acts cleared with the spike (with it silent), then what the ring woke in health an act, then the noise level at the act's boss.

| Ring | Edge | Mason | Lamplight | Lode |
|---|---|---|---|---|
| Round 1: one a Work, its own fight | 100% (100%); +0.2; 2.15 | 100% (100%); -1.0; 2.2 | 95% (90%); +0.2; 1.55 | 25% (80%); +16.3; 1.5 |
| **One a Work, carried (decided)** | 100% (100%); +1.8; 3.25 | 100% (100%); +1.3; 3.75 | 95% (90%); +1.0; 2.85 | 80% (80%); +0.0; 3.1 |
| Two a Work, carried | 95% (100%); +11.2; 4.2 | 100% (100%); +4.1; 5.55 | 80% (90%); +11.6; 4.11 | 0% (80%); +55.8; 4 |
| As loud as its number, its own fight | 100% (100%); +3.2; 2.25 | 55% (100%); +44.3; 2.1 | 50% (90%); +29.4; 1.67 | 25% (80%); +16.3; 1.5 |
| As loud as its number, carried | 95% (100%); +10.8; 4 | 0% (100%); +181.4; 7 | 30% (90%); +38.1; 4.69 | 0% (80%); +35.8; 5.57 |

With a Pick in the spike's place: edge 10% of acts, level 2.05, mason 20% of acts, level 2.06, lamplight 20% of acts, level 1.85, lode 40% of acts, level 1.

The Old Country: acts cleared with the spike (with it silent), then what the ring woke in health an act, then the noise level at the act's boss.

| Ring | Edge | Mason | Lamplight | Lode |
|---|---|---|---|---|
| Round 1: one a Work, its own fight | 95% (95%); +0.0; 2.47 | 95% (95%); +1.1; 2.21 | 40% (45%); +1.0; 2.25 | 5% (5%); -0.9; 2 |
| **One a Work, carried (decided)** | 90% (95%); +1.6; 3.11 | 100% (95%); +0.2; 3.7 | 40% (45%); +3.4; 3.18 | 5% (5%); +0.0; 3 |
| Two a Work, carried | 90% (95%); +1.2; 4 | 45% (95%); +5.8; 6.24 | 15% (45%); +13.5; 4.11 | 0% (5%); +36.0; 0 |
| As loud as its number, its own fight | 95% (95%); -0.8; 2.45 | 10% (95%); +229.9; 2.3 | 5% (45%); +16.6; 2.45 | 5% (5%); -0.9; 2 |
| As loud as its number, carried | 90% (95%); +1.9; 3.83 | 0% (95%); +166.2; 7.67 | 5% (45%); +23.7; 4.43 | 0% (5%); +18.5; 0 |

With a Pick in the spike's place: edge 80% of acts, level 2.37, mason 60% of acts, level 2.75, lamplight 20% of acts, level 2.3, lode 5% of acts, level 2.

- **Round 1's ring cost next to nothing.** Heard in its own fight only, the ring of Temper, Raise the Fold and Light the Room woke between -1.0 and +1.1 health an act over a silent spike, and the level at the act's boss was the same with the spike as without. This is the referee's finding 1, measured over an act.
- **Carried to the act's count, the bill is paid, and no deck is trapped.** The ring wakes between +0.0 and +3.4 health an act, and the act's boss is fought about a noise level higher (2.15 to 3.75, against 1.43 to 2.75 with a Pick). No deck of the three clears more than five points fewer acts than with a silent spike.
- **Two a Work is past the edge.** Mason clears 45% of the Old Country's acts against 95% with a silent spike, and Lamplight 15% against 45%. As loud as its number is past it by more. So one noise a Work, carried, is the loudest of the five settings at which no deck does worse with its spike than without, which is fork F1's direction. A setting between one and two (a shorter step of the act's count for rings) is the fork's next reading.
- **Struck Lode's +0.0 in the decided rows compares its rule with itself.** The simulation's silent arm silences a
  spike's ring. Struck Lode's ring is the ore it shakes loose, and that ore stays heard in the silent arm, so the
  two arms are the same rule. Its bill is not measured here. T4's fork `spike-bill` (16.4) measures it against a
  truly silent arm, its loose ore unheard (`tuning.mech.course.lodeHeard` false).
- **Struck Lode is no longer a trap.** Ringing by its number, its deck cleared 25% of the caves' acts against 40% with a Pick in its place. With a ring and its ore both heard, two a Work, it cleared 0% (the two-a-Work row). With its ring being its ore, one a Work, it clears 80%. On the meadow the starter with it clears 100% against 85%. In the Old Country the Lode deck clears 5% with it and 5% without: that deck's fault is not its spike (13.4).
- **The bill is still the smaller half.** A spike's own cost is its block for the fight, on a course where walls now keep their blocks too, and a noise level at the act's boss. Measured in health it is small beside the lift, in every arm. A louder ring costs acts. A cost of another kind is not found here (section 19).

### 13.4 The dig, the forge and the act's count (LN20 (4))

**An act in order, with the forge** (the leaf player; each act's seven fights in order with one deck; health carried,
a quarter of it healed between fights; the act's count carried, a level every twelve noise; between fights the ore of
one plain seam raises one card one tier, the card that does most with it first; 80 acts a cell). The player is the
same in every row but for what it holds an ore to be worth.

The meadow:

| The player holds | Acts cleared | Share of the seams' ore taken | Fights with a dig | Tiers forged | Arrivals a fight | Health lost to arrivals an act | Noise level at the boss | Acts cleared by deck: Edge, Mason, Lamplight, Lode |
|---|---|---|---|---|---|---|---|---|
| never digs for ore | 86.3% | 0% | 0% | 0.03 | 0 | 0 | 0 | 100%, 65%, 100%, 80% |
| ore at 1 health | 82.5% | 29% | 38% | 1.61 | 0.04 | 1.1 | 0.14 | 100%, 55%, 100%, 75% |
| ore at 2 health | 78.8% | 44% | 56% | 2.74 | 0.12 | 4.3 | 0.41 | 85%, 55%, 100%, 75% |
| ore at 4 health (round 1's digger) | 41.3% | 76% | 86% | 4.38 | 0.54 | 17 | 1.03 | 45%, 5%, 100%, 15% |
| ore at 8 health | 31.3% | 94% | 97% | 5.43 | 0.9 | 26.9 | 1.47 | 20%, 5%, 75%, 25% |
| ore at 4, less as her health falls | 55.0% | 64% | 75% | 3.84 | 0.42 | 13.6 | 0.92 | 50%, 25%, 95%, 50% |
| ore at 8, less as her health falls | 37.5% | 89% | 93% | 5.09 | 0.87 | 29.7 | 1.48 | 35%, 5%, 100%, 10% |
| never digs for ore, **no forge** | 85.0% | 0% | 0% | 0 | 0 | 0 | 0 | 100%, 60%, 100%, 80% |
| ore at 4 health (round 1's digger), **no forge** | 12.5% | 76% | 93% | 0 | 0.44 | 22.1 | 0.89 | 0%, 0%, 45%, 5% |

The caves:

| The player holds | Acts cleared | Share of the seams' ore taken | Fights with a dig | Tiers forged | Arrivals a fight | Health lost to arrivals an act | Noise level at the boss | Acts cleared by deck: Edge, Mason, Lamplight, Lode |
|---|---|---|---|---|---|---|---|---|
| never digs for ore | 92.5% | 12% | 14% | 1.54 | 0.42 | 4.6 | 1.14 | 95%, 100%, 100%, 75% |
| ore at 1 health | 96.3% | 59% | 64% | 4.46 | 0.68 | 7.8 | 2.45 | 100%, 100%, 100%, 85% |
| ore at 2 health | 97.5% | 66% | 70% | 4.84 | 0.73 | 7.9 | 2.64 | 100%, 100%, 100%, 90% |
| ore at 4 health (round 1's digger) | 93.8% | 84% | 87% | 5.96 | 0.96 | 9 | 3.24 | 100%, 100%, 95%, 80% |
| ore at 8 health | 77.5% | 96% | 98% | 6.78 | 1.49 | 18.6 | 3.96 | 70%, 100%, 90%, 50% |
| ore at 4, less as her health falls | 97.5% | 75% | 79% | 5.39 | 0.93 | 9.4 | 3.11 | 100%, 100%, 100%, 90% |
| ore at 8, less as her health falls | 96.3% | 89% | 91% | 6.4 | 1.34 | 14 | 3.78 | 100%, 95%, 95%, 95% |
| never digs for ore, **no forge** | 77.5% | 14% | 16% | 0 | 0.44 | 6.3 | 1.14 | 95%, 100%, 100%, 15% |
| ore at 4 health (round 1's digger), **no forge** | 70.0% | 82% | 86% | 0 | 1.08 | 13.8 | 3.35 | 80%, 100%, 100%, 0% |

The Old Country:

| The player holds | Acts cleared | Share of the seams' ore taken | Fights with a dig | Tiers forged | Arrivals a fight | Health lost to arrivals an act | Noise level at the boss | Acts cleared by deck: Edge, Mason, Lamplight, Lode |
|---|---|---|---|---|---|---|---|---|
| never digs for ore | 55.0% | 10% | 11% | 0.61 | 0.31 | 2.2 | 0.92 | 85%, 100%, 30%, 5% |
| ore at 1 health | 57.5% | 58% | 61% | 3.13 | 0.65 | 5.4 | 2.46 | 95%, 100%, 30%, 5% |
| ore at 2 health | 56.3% | 68% | 71% | 3.61 | 0.7 | 5.4 | 2.78 | 95%, 100%, 25%, 5% |
| ore at 4 health (round 1's digger) | 58.8% | 83% | 85% | 4.3 | 0.95 | 7.2 | 3.35 | 90%, 100%, 40%, 5% |
| ore at 8 health | 47.5% | 95% | 97% | 4.78 | 1.42 | 12.9 | 4 | 80%, 90%, 15%, 5% |
| ore at 4, less as her health falls | 61.3% | 61% | 63% | 3.3 | 0.84 | 4.5 | 2.75 | 100%, 100%, 30%, 15% |
| ore at 8, less as her health falls | 55.0% | 73% | 75% | 3.9 | 1.16 | 9.4 | 3.29 | 100%, 90%, 25%, 5% |
| never digs for ore, **no forge** | 52.5% | 10% | 11% | 0 | 0.32 | 2.2 | 0.8 | 85%, 100%, 25%, 0% |
| ore at 4 health (round 1's digger), **no forge** | 43.8% | 82% | 85% | 0 | 0.99 | 7.5 | 3.76 | 75%, 95%, 5%, 0% |

Round 1's act had no forge, carried only what was dug and stepped a level every six noise. It read, digging then not: the meadow 42.5% and 100.0%, the caves 57.5% and 75.0%, the Old Country 45.0% and 57.5%.

**What the last act's ore is worth in this one.** An act's deck lists the tier each card has by then. A player who forged
less arrives with fewer cards at that tier. The caves' and the Old Country's acts in order, with so many cards at their listed
tier and the rest a tier lower (the forge's first choices first; the same player, ore at 4 health; 80 acts a cell):

| Cards at their listed tier | The caves: acts cleared | The Old Country: acts cleared |
|---|---|---|
| 0 | 8.8% | 3.8% |
| 2 | 15.0% | 17.5% |
| 4 | 26.3% | 20.0% |
| 6 | 57.5% | 38.8% |
| every card | 93.8% | 58.8% |

Put together: the meadow's acts cleared under each policy, times the caves' acts cleared at the tiers that policy forged on
the meadow (read off the table above, a straight line between its rows):

| The player holds | The meadow cleared | Tiers forged on the meadow | The caves cleared at those tiers | Both |
|---|---|---|---|---|
| never digs for ore | 86.3% | 0.03 | 8.9% | 0.077 |
| ore at 1 health | 82.5% | 1.61 | 13.8% | 0.114 |
| ore at 2 health | 78.8% | 2.74 | 19.2% | 0.151 |
| ore at 4 health (round 1's digger) | 41.3% | 4.38 | 32.2% | 0.133 |
| ore at 8 health | 31.3% | 5.43 | 48.6% | 0.152 |
| ore at 4, less as her health falls | 55.0% | 3.84 | 25.4% | 0.140 |
| ore at 8, less as her health falls | 37.5% | 5.09 | 43.3% | 0.162 |

- **The dig now pays, and the choice is how much of it.** Across the two acts every player that digs does better than the one that never does: 0.11 to 0.16 against 0.08. Inside the meadow each ore costs acts, from 86.3% cleared with none dug down to 31.3%; in the caves each tier forged buys them back, from 8.8% with nothing forged to 57.5% with six cards. The best of the seven holds ore at 8, less as her health falls: it takes 89% of the meadow's seam ore, digs in 93% of its fights, and what it leaves it leaves when her health is low.
- **The share, said with its noise.** At 80 acts a cell, players that take from 44% to 94% of the meadow's ore are within 0.03 of the best. So on the meadow a strong player takes at least about half of the ore and may take nearly all; it refuses most when hurt. In the caves and the Old Country, read inside the act, the best takes about two thirds (next bullet). In no act is the best player the one that takes none, and in the caves and the Old Country it is not the one that takes all.
- **In the caves and the Old Country the dig pays inside the act too.** The caves' best player holds ore at 2 health: 97.5% of acts against 92.5% never digging, taking 66% of the ore. The Old Country's holds ore at 4, less as her health falls: 61.3% against 55.0%, taking 61%. In both, ore at 8 health is too greedy: 77.5% and 47.5%.
- **The forge is what makes it pay.** With no forge the meadow's digger clears 12.5% of its acts; with it, 41.3%. The caves': 70.0% and 93.8%. Round 1 read the dig with no forge, so it could only lose.
- **The Lode deck, read again.** Digging is its plan, and it is the deck that gains most from the forge in the caves: 75% of acts when it does not dig for ore, 95% at its best price. It is the weakest deck of the four in the caves in most rows, and in the Old Country it clears 15% of acts at best. Its spike is no longer what holds it down (13.3). Its payoff is: Burst the Vein hits for the ore dug this fight, which is six to eight in a plain seam. A3 owes the Lode deck a payoff that grows.
- **The caves asks for more than the meadow's forge gives.** At a seam a tier the meadow's players forge between 1.61 and 5.43 tiers. The caves' deck lists about ten cards a tier up, and clears 15.0% of acts with two of them forged, 57.5% with six and 93.8% with all. So at these numbers the best run still reaches the caves under-forged, and that is why digging nearly everything is not punished more. Either the forge is cheaper or the next act's foes are smaller. A3 and A4 own both numbers; fork F10 holds the measure.

**The dig inside one fight, with and without its noise** (the leaf player, 1,600 fights a row; round 1's beside it):

| | Fights with a dig | Ore a fight | Arrivals a fight | Health lost to arrivals | Health lost | Won |
|---|---|---|---|---|---|---|
| As decided | 93.6% (81.3%) | 6.03 (4.89) | 0.53 (0.56) | 0.8 (1.5) | 22.1 (19.5) | 95.2% (96.7%) |
| Digging makes no noise | 97.4% (93.3%) | 6.37 (6.03) | 0.07 (0.1) | 0 (0) | 20.8 (18.9) | 97.4% (99.1%) |
| As decided, a player who gives ore no value | 13.3% (10.8%) | 1.25 (1.2) | 0.12 (0.28) | 0.1 (0.7) | 18.3 (17.2) | 97.9% (98.1%) |

### 13.5 Light on the meadow (LN20 (5))

The meadow's three several-foe fights (two wolves, two Diggers, three wolves), 40 dev seeds a deck, the searching player.
"Lit for nothing" is the same fight with every foe lit from the start. "Never laid" is the same deck and draws with the
Lampstone dead in hand.

| Deck | A light is laid | Health lost | ...of it to hits out of the dark | Health lost, every foe lit for nothing | A dark that only hides intents (round 1's): a light laid; health lost, dark then lit |
|---|---|---|---|---|---|
| The starter | 15.8% | 9.8 | 4.7 | 4.3 | 0.8%; 6, 4.3 |
| Edge | 21.7% | 5.3 | 2.5 | 2.9 | 10.0%; 4.5, 2.9 |
| Mason | 28.3% | 8.3 | 2.8 | 5.3 | 11.7%; 7.6, 5.3 |
| Lamplight | 31.7% | 3.7 | 1.6 | 1.7 | 18.3%; 3.4, 1.7 |
| Lode | 27.5% | 10 | 3.8 | 5.5 | 1.7%; 7.6, 5.5 |

The starter, by fight, and against the same deck with the Lampstone never laid. The last two columns are a player who
never digs for ore:

| Fight | A light is laid | Health lost | Health lost, never laid | Never digs: a light is laid | Never digs: health lost, then never laid |
|---|---|---|---|---|---|
| Two wolves | 5.0% | 1.2 | 0.8 | 2.5% | 0, 0 |
| Two Diggers | 0.0% | 11.4 | 11.6 | 0.0% | 2.5, 2.5 |
| Three wolves | 42.5% | 16.8 | 9.4 | 37.5% | 3, 3.4 |
| All three | 15.8% | 9.8 | 7.3 | 13.3% | 1.9, 2 |

- **The dark costs something now.** The starter loses 9.8 health a several-foe fight in the dark and 4.3 with every foe lit for nothing: 5.5 health a fight, 4.7 of it to hits that passed Guard. With a dark that only hides intents, as round 1's did, the same two numbers are 6 and 4.3; the referee measured that gap at 1.0 to 1.5.
- **A light is laid in a real share.** In 15.8% of the starter's several-foe fights and 21.7% to 31.7% of the decks', against 0.8% when the dark only hides intents (the referee counted 0 of 175 under round 1's rules). Against three wolves it is laid in 42.5% of fights, on the first turn. Against two Diggers it is not laid: they are blind, not night things, and do not shy.
- **Laying it is not yet shown to pay.** For a player who never digs, the three-wolf fight costs 3 health with the light laid in 37.5% of fights and 3.4 with it never laid: about even. For the simulation's digger it costs 16.8 against 9.4: this player builds the wall and the light on the same turn, fights on two blocks, and stays long enough for what its digging woke to come in. So the light is laid and has a job, and the measure does not yet say that laying it is right. That is open (section 19, fork F8).

### 13.6 The course's length, and a prop in a fight (LN20 (2))

Four, five, six blocks by place against round 1's four, four, five, everything else as decided. Where the course is a
block longer than draft-1 sized the foes for, the foes have 1.25 of their health and 1.2 of their hits, as round 1 did
for the meadow. 20 fights × 4 decks × 10 dev seeds a player and setting.

| | The caves: four blocks | The caves: five | The Old Country: five | The Old Country: six |
|---|---|---|---|---|
| Won, the searching player | 99.6% | 100.0% | 96.7% | 97.9% |
| Won, the beam of 10 | 98.6% | 98.6% | 94.2% | 91.3% |
| Health lost a fight, searching | 15.3 | 13 | 26.9 | 29.1 |
| Cards drawn a turn, before a prop | 6 | 7 | 7 | 8 |
| Turns a sequenced budget turn could stand in for | 2.1% | 1.1% | 0.9% | 0.6% |
| Order worth 5 health or more, against the worst order | 58.9% | 74.1% | 86.3% | 89.0% |
| ...against an order taken at random | 48.3% | 65.9% | 81.1% | 85.4% |
| A blocks-as-energy player lays another set | 69.9% | 81.5% | 82.3% | 89.4% |
| ...and is worse by 5 health or more | 34.8% | 47.3% | 55.3% | 62.3% |
| Turns every free block is filled with cards left over | 77.2% | 75.1% | 81.7% | 75.4% |
| The course's length at a fight's end, mean and longest | 5.01, 6 | 6.14, 7 | 6.35, 8 | 7.43, 8 |
| Fights that end at the cap of eight | 0.0% | 0.0% | 4.6% | 54.6% |

- **The longer course holds.** The searching player wins 97.0% of the twenty fights on four, four, five and 97.5% on four, five, six. The meadow is four blocks in both, so nothing here changes the meadow.
- **It plays less like a budget turn, not more.** In the caves the order of the same cards is worth 5 health or more in 74.1% of turns on five blocks against 58.9% on four.
- **The engine's shape of search still finds the row, a little less often.** A beam of 10 finds a row within 5 health of the best of every arrangement in 83.9% of turns against 88.1%, valuing a median of 131 leaves a turn against 91 (253 against 181 at the 90th percentile).
- **The Old Country sits at the cap.** At six blocks, 54.6% of the Old Country's fights end with eight blocks: a prop that a Swing Through fires twice. That turn draws ten cards. Whether the screen holds ten is the graphics lane's to measure (ask `T3-course-screen-r2`).
- **So the row grows at each seam**: four, five, six. The player feels it between acts, as the sketch had it.

**A prop inside a fight** (the searching player; each deck with its prop and with a Pick in the prop's place; 12 dev
seeds a deck):

| | Won | Health lost | Turns | A prop is laid | The course at the end, mean and longest |
|---|---|---|---|---|---|
| The meadow: the starter plus a Pick | 88.1% | 19.4 | 6.14 | 0.0% | 4, 4 |
| The meadow: the starter plus a prop | 100.0% | 6.1 | 4.29 | 95.2% | 5.42, 6 |
| The meadow: the starter plus two props | 100.0% | 5.6 | 3.61 | 98.8% | 6.52, 8 |
| The caves: the four decks, a Pick for the prop | 97.6% | 18 | 4.98 | 0.0% | 5, 5 |
| The caves: the four decks, with the prop | 100.0% | 13.1 | 4.35 | 87.2% | 6.15, 7 |
| Old Country: the four decks, a Pick for the prop | 89.9% | 35 | 5.19 | 0.0% | 6, 6 |
| Old Country: the four decks, with the prop | 97.6% | 29.2 | 4.43 | 88.5% | 7.43, 8 |

- **A prop on the meadow breaks it.** The starter with one wins 100.0% of the meadow's fights and loses 6.1 health a fight, against 88.1% and 19.4 with a Pick in its place. So the meadow stays at four blocks and its pool holds no prop: the row first grows at the caves.
- **A prop is laid whenever it is held**: in 87.2% of the caves' fights and 88.5% of the Old Country's. It costs a card and one block for one turn and pays for the rest of the fight. That is not a choice yet. A3 prices it.

### 13.7 The players, and the copy probes

20 fights × 4 decks × 20 dev seeds: 1,600 fights a player, each fight alone at the place's full health. Round 1's
number is in brackets.

| | Random | Greedy | Beam of 10 | Leaf | Searching |
|---|---|---|---|---|---|
| Fights won, all 1,600 | 48.1% (57.6%) | 79.1% (81.9%) | 92.4% (93.9%) | 95.2% (96.7%) | 97.3% (98.2%) |
| ordinary (1,120) | 62.7% (72.2%) | 94.2% (91.2%) | 99.0% (98.2%) | 99.1% (98.2%) | 99.8% (99.3%) |
| elite (240) | 20.0% (32.9%) | 56.7% (74.6%) | 88.8% (88.8%) | 93.3% (94.2%) | 97.1% (96.7%) |
| boss (240) | 7.9% (13.8%) | 30.8% (46.3%) | 65.0% (79.2%) | 78.8% (92.1%) | 85.8% (94.6%) |
| the meadow, the caves, the Old Country | 48.2, 56.1, 38.5% (73.0, 54.3, 43.3) | 77.7, 88.2, 70.0% (88.0, 84.6, 71.7) | 88.8, 98.0, 90.0% (97.3, 94.6, 89.2) | 91.1, 99.6, 94.8% (100.0, 97.3, 92.1) | 95.2, 100.0, 96.7% (100.0, 99.3, 94.8) |
| Health lost a fight | 57.6 (52.3) | 37.5 (35) | 25.8 (23.6) | 22.1 (19.5) | 18.7 (16.7) |
| Turns a fight | 7.06 (7.07) | 5.57 (6.02) | 4.86 (5.18) | 4.62 (4.88) | 4.7 (4.98) |
| Things built a fight | 3.56 (3.65) | 2.36 (3.33) | 2.25 (2.7) | 2.22 (2.46) | 2.22 (2.54) |
| Fights with a dig; ore a fight | 57.9%; 3.46 (69.4%; 3.77) | 98.6%; 6.41 (96.0%; 5.9) | 95.6%; 6.21 (90.1%; 5.58) | 93.6%; 6.03 (81.3%; 4.89) | 93.9%; 6.3 (88.4%; 5.56) |
| Arrivals a fight; told and never came | 0.65; 0.33 (0.94; 0.39) | 0.8; 0.67 (0.91; 0.76) | 0.62; 0.86 (0.76; 0.86) | 0.53; 0.86 (0.56; 0.86) | 0.52; 0.94 (0.52; 0.99) |
| Health lost to arrivals a fight | 3.9 (5.9) | 3 (4.5) | 1.2 (2.4) | 0.8 (1.5) | 0.4 (0.4) |
| Position cards that did nothing, a fight | 1.32 (1.65) | 0.78 (0.86) | 0.32 (0.32) | 0.27 (0.19) | 0.28 (0.26) |
| Turns a budget turn could stand in for: the meadow, the caves, the Old Country | 2.6, 0.9, 0.7% | 2.0, 0.8, 0.4% | 2.9, 0.9, 0.5% | 3.3, 0.9, 0.9% | 3.6, 1.1, 0.6% |

- **Play is rewarded.** The searching player wins 18 points more of its fights than the greedy one and 49 more than the random one, and loses half the health greedy loses. Among bosses the three are 8%, 31% and 86%.
- **The meadow is no longer won every time.** The searching player wins 95.2% of the meadow's fights and 70% of the Great Tor, where round 1's won all of both. Its 97.3% overall is still above the line `verdict.blind` sets, so no balance is read from it. What is decided rests on arms with against without and on the probes.
- **The engine's own shape of search plays it.** The beam of 10 wins 92.4%. Over the leaf player's 7,391 turns it valued a median of 131 leaves (254 at the 90th percentile, 458 at most) and found a row within 5 health of the best of every arrangement in 83.7% of them (round 1, on shorter courses: 99 leaves, 87.1%). Distinct arrangements a turn ran a median of 1,138, and 30% of turns reached the list's cap of 6,000, where the searching player takes the beam's best rows as well.
- **Blocks are what binds.** On 79.7% of the searching player's turns every free block was filled and cards were left in hand. The hand never ran short of the blocks, for any player.
- **Each deck has its own largest damage channel** (the searching player): Edge 100% tools; Mason 78.6% walls; Lamplight 63.1% light; Lode 50.1% ore. It won 99.3%, 95.3%, 98.8% and 96.0% with them.

**The copy probes, with their comparator and their unit** (the referee's finding 5). The searching player's turns.
The unit is the leaf's: 2 is one point of Wren's health and 1 is one point of a foe's. A gap counts at 10 or more:
5 of Wren's health, or 10 of a foe's, which is two stone Picks.

| By place | Turns | The chosen order beats the **worst** order of the same cards by that much | ...beats an order **taken at random** by that much | A player who values each card alone lays another set | ...and that set's best row is worse by that much | A sequenced budget turn could stand in (the referee's count) |
|---|---|---|---|---|---|---|
| The meadow, four blocks | 3,001 | 47.3% (56.7%) | 31.6% | 71.3% (79.9%) | 22.1% (37.5%) | 3.6% |
| The caves, five blocks | 2,420 | 74.3% (60.2%) | 66.1% | 81.2% (71.9%) | 48.3% (34.5%) | 1.1% |
| The Old Country, six blocks | 2,102 | 89.8% (83.8%) | 86.8% | 88.9% (84.7%) | 62.7% (52.5%) | 0.6% |

- **What each column compares.** The first is against the worst order, so it is an upper reading; the second is the
  fair one. The "another set" player values each card alone and ignores order, so it lays no position card for what it
  does to its neighbour: the reference game's own player orders cards and plays doublers, and is stronger than this
  comparator. The last column is the referee's count, which asks the question of a player who does order cards.
- **Round 1's numbers in brackets are not like for like.** They were read with a leaf that held damage back while a spike stood (13.1), on courses of four, four and five, with walls that left. The meadow's order share fell from 56.7% to 47.3%: a wall that keeps its block leaves three blocks to order, not four. The first-minute measure of 13.2, not this one, is what round 2 moved on the meadow.

### 13.8 The kit at the last fight

The King with each kit, each archetype's Old Country deck, 12 dev seeds a cell, the searching player. Fights won of 12
(round 1's in brackets). The simulation played the pack's four jobs under the last story's names: its dew, song,
colour and warmth are the bucket, a horn, the sack and the shield, and its pin is the keystone. Its song stops the
call outright, which the story now asks A4 to change (section 12).

| Kit (with the keystone) | Edge | Mason | Lamplight | Lode |
|---|---|---|---|---|
| the keystone alone | 10 (12) | 12 (12) | 10 (12) | 0 (0) |
| bucket, horn | 11 (12) | 12 (12) | 10 (12) | 5 (1) |
| sack, shield | 12 (12) | 12 (12) | 12 (11) | 10 (8) |
| bucket, sack | 12 (12) | 12 (12) | 10 (10) | 8 (9) |
| bucket, horn, sack | 12 (12) | 12 (12) | 10 (11) | 9 (9) |
| horn, sack, shield | 12 (12) | 12 (12) | 12 (11) | 11 (9) |
| bucket, horn, sack, shield | 12 (12) | 12 (12) | 12 (11) | 11 (10) |

Each piece does its job in the rules. With the foes resized for six blocks and the ladder's jump, three decks of four
now move with the kit, where round 1 had one. Mason still wins every fight at every kit: A4 sizes the King against the
bold build.

### 13.9 The meadow on three blocks and on four

Round 1 measured this and it stands: with the same decks and foes, order was worth health in 31.1% of the meadow's
turns on three blocks and 51.1% on four, under round 1's rules and leaf (`results-r1.json`, `fell`). It was not run
again. The meadow is four blocks.

### 13.10 Tried in round 2 and not taken

Each was run on the meadow's fights, 10 to 14 dev seeds, before the settled rules. The numbers are in the run's notes
(`T3-r2p0-revise.md`), not in `results-r2.json`.

| Tried | What it read | Why it was not taken |
|---|---|---|
| A starter with two walls, one Brace and a Lampstone, walls leaving as in round 1 | The referee's count: 2% to 3% for the starter, 6% to 7% for the decks | Fights doubled in length: the Great Tor took 14 turns where it had taken 9. A turtle. |
| A wall that mends twice its magnitude | The count under 1% | 14 turns a fight, and one-turn players ran out the turn limit |
| A Hone in the starter in place of the Lampstone | The count about as with the Lampstone | At stone a Hone is worth a tier, 3 on a Pick, for a block: nobody laid it on the meadow |
| A flat wall whose block may be laid over | The meadow's mason cleared every act | The count then leaned on flat walls: counting them as not standing it read 22% to 31% |
| One built thing in the first hand, not two | 9% to 12% for a player who does not dig | Over LN20's line for that player |
| Every built thing in the first hand | Not run on the settled rules | A mason's first hand would hold nothing to work |
| The first hand's rule with walls that leave | 15% to 26% | The wall that keeps its block is what the count needs |
| The leaf pricing none of the meadow's dark ahead of time | A light laid in 8% of the starter's several-foe fights, not 16% | It changes how often a light is laid, not whether laying it pays (13.5) |

### 13.11 What it cannot say

- **No run.** Rewards, keepsakes, the house and the run layer are not played. The forge is played inside one act
  with one rule of spending. 13.4's two acts are joined by arithmetic, not by a run that carries a deck across the
  seam.
- **The numbers are a draft's.** The decks are still past the foes in the caves and the Old Country for three decks of four,
  and the searching player's win rate is above the line `verdict.blind` sets. No win rate here measures balance.
- **The players are the simulation's.** The leaf is this file's, and it misjudges at least one thing: it builds a wall
  and a light on the same turn in a three-wolf fight (13.5). A2 writes the pilot's.
- **The dig's policies are seven fixed prices of an ore.** None plans across acts. "The share a strong player takes"
  is the best of the seven, not an optimum.
- **Unread intents** are planned against the pattern's mean. A person who counts a foe's cycle reads more.
- **The act in order** ran at 80 acts a cell, and the bill at 20 acts an arm: differences under about ten points
  between two cells of the bill are inside the noise.

### 13.12 Round 3, on the built module

**How it was measured.** Not in `sim.ts`: the simulation has no Cairn, no Drive Home and no snap. Round 3 copied the
lane's `yard/` to a scratch folder and added switches to the course module there (`synthesis/r3/probe.patch`). The
game's code in the lane is not changed by this stage: T4 builds the rules from sections 2, 3 and 6. `synthesis/r3/`
holds the patch, the scripts, `run.sh` with every command, and `results-r3.json` with every number below.

- **The strong player** is the balance read's (`yard/notes/delve-balance/drive.ts`): the engine's searching player at
  a beam of 60, ore priced three times, Drive Home forged first, whole runs on Hard. A drafted deck is the bare
  starter plus one of the named card, taken when a reward offers it. Read as the read reads it: Act 1 is cleared at
  the Great Tor, Act 2 at the Mason, the run at the King, and a fight of more than 60 Works is a stall.
- **The mend.** The read's player stalls behind what stands (6.1, 11). Every strong-player row below uses the mended
  leaf unless it says "the read's player". The first table shows what the mend does. The first minute's and the
  light's tables are the reference player: the first minute prints both leaves, and the light's mended rows were
  added in round 4 (finding 3).
- **The first minute** is fork `fell-turn`'s own runner and population: the meadow's seven fights, the bare starter
  and the meadow's four decks, 20 dev seeds, 700 fights, the reference player as the lane builds it.
- **The newcomer and the expert** are the sim's shipped players (`players-run.ts`), Hard, dev seeds 0 to 499.
- **Seeds.** Dev seeds 0 to 199 for the work. The decided rules were read again on confirm seeds 0 to 499. No frozen
  seed. Two threads an arm, each arm holding its slots of the worker lock.
- **Paired counts.** "89 gained, 46 lost" is the seeds an arm wins that its base loses, and the reverse.

**The player that measures** (the bare starter unless said; Hard; dev seeds 0 to 199):

| Rules | Player | Act 1 | Act 2 | Wins | Stalled runs |
|---|---|---|---|---|---|
| As built | the read's | 95.5% | 91.0% | 64.0% | 1 |
| As built | mended | 98.0% | 93.0% | 63.5% | 0 |
| As built, with a Raise the Fold drafted | the read's | 95.5% | 69.0% | 43.5% | 0 |
| As built, with a Raise the Fold drafted | mended | 98.0% | 97.0% | 76.5% | 0 |
| The Lampstone's rule alone | the read's | 95.5% | 92.0% | 47.5% | 40 |
| The Lampstone's rule alone | mended | 98.0% | 95.0% | 68.5% | 0 |
| The scaler's rule alone | the read's | 94.5% | 88.0% | 67.0% | 1 |
| The scaler's rule alone | mended | 99.5% | 94.0% | 69.0% | 0 |
| Both: round 3 | the read's | 94.5% | 90.0% | 46.0% | 38 |
| Both: round 3 | mended | 99.5% | 94.5% | 65.5% | 0 |

- **The mend changes the player, not the game as built.** 64.0% and 63.5% on the same seeds, 15 gained and 16 lost.
  On confirm seeds 0 to 199: 65.5% (the read's own check read 65.5%) and 67.0%.
- **Without it two readings are wrong.** A light that stands in every fight stalls the read's player in 40 runs of
  200, 53 of its runs ending at the Menders' Yard. And a drafted Raise the Fold reads 43.5%, which is the read's
  "never worth taking", where the mended player wins 76.5% with it.

**The starter's scaler: the candidates** (the bare starter; the scaler's rule alone, the Lampstone as built). Whole
runs: the strong player, Hard, dev seeds 0 to 199. The first minute: Hard, the two lines of fork `fell-turn`, which
are at least 44.8% and under 8%. The Tor: the reference player's fights won against the Great Tor with the bare
starter, of 20.

| Drive Home hits M, and | Act 1 | Act 2 | Wins | Order beats a random order | A budget turn could stand in | The Tor | Newcomer's Act 1 | Expert's Act 1 |
|---|---|---|---|---|---|---|---|---|
| M more for each fire before it (as built) | 98.0% | 93.0% | 63.5% | 47.9% | 2.7% | 85% | 54.6% | 58.2% |
| M more for each edge fired before it (the read's change 1) | 64.5% | 42.5% | 12.0% | 40.1% | 2.5% | 5% | | |
| M more for each thing standing on the course | 91.0% | 70.5% | 24.0% | 41.8% | 2.0% | 20% | 29.2% | 16.2% |
| (it hits 2M) M more for each thing standing | 99.0% | 94.0% | 66.5% | 43.6% | 2.7% | 75% | 51.4% | 45.8% |
| **2M more for each thing standing on the course (decided)** | **99.5%** | **94.0%** | **69.0%** | **45.3%** | **2.4%** | **90%** | **64.6%** | **66.0%** |
| 2M more for each thing standing to its left | 99.5% | 94.0% | 69.5% | 45.4% | 2.3% | 90% | 62.0% | 65.0% |
| 2M more for each card or thing to its left that raises it | 98.5% | 95.5% | 68.5% | 45.6% | 2.5% | 100% | | |

- **The decided rule keeps the level and both lines.** The strong player's wins are inside the noise of as built (27
  seeds gained, 16 lost), Act 1 is not harder for it, and the first minute's order line holds by half a point.
- **The read's change 1 breaks Act 1.** Counting edges, the strong player clears Act 1 in 64.5% of runs and the
  reference player beats the Tor in 1 fight of 20. On confirm seeds 0 to 199 it wins 10.5% of runs. And it is still a
  card laid last behind others, fed by Picks, which are the pool's filler.
- **One M a thing is the honest small rule, and it costs Act 1.** It wins 24.0% (22.5% on confirm seeds), the
  newcomer's Act 1 falls by 25 points, and it loses the order line. Under it two drafted decks do beat the bare
  starter beyond noise (one more wall and a Raise the Fold: 34.0%, 40 gained and 20 lost; one more Cairn: 33.5%, 35
  and 16). It is the rule to come back to if A3 sizes the meadow for a weaker starter.
- **What the decided rule costs Act 1's curve.** The shipped newcomer and expert clear Act 1 more
  often than as built: 64.6% against 54.6%, and 66.0% against 58.2% (85 gained and 35 lost; 69 and 30). The owner called the curve right as it stands (LN43). It was not made
  harder for the one who knows the game. It is easier for the two shipped players, and A3 sizes the meadow.

**The first minute, as built and under round 3's rules** (fork `fell-turn`'s runner; 700 fights a cell):

| | Order beats a random order: Hard, Regular | A budget turn could stand in: Hard, Regular | Fights won, Hard | Health a fight, Hard | The first fight with the bare starter, order beats random: Hard, Regular | The Tor with the starter, Hard |
|---|---|---|---|---|---|---|
| As built | 47.9%, 50.2% | 2.7%, 2.2% | 95.0% | 19.8 | 45.9%, 61.6% | 85% |
| **Round 3** | **45.3%, 47.4%** | **2.4%, 2.4%** | 95.3% | 19.4 | 33.7%, 45.2% | 90% |
| As built, the mended leaf | 50.1%, 53.0% | 4.6%, 4.4% | 95.1% | 20.0 | 58.9%, 72.2% | 85% |
| Round 3, the mended leaf | 47.9%, 51.0% | 4.0%, 4.3% | 95.3% | 19.4 | 53.5%, 61.1% | 90% |

- **Both lines hold on Hard and on Regular**, for the reference player as the lane builds it and with the mended
  leaf. The measure judges an order by the leaf's own value, so the leaf's mend moves it too.
- **Order matters a little less often.** By deck on Hard, as built then round 3: the starter 51.1% then 45.3%, Edge
  55.2% then 54.6%, Mason 40.4% then 38.5%, Lamplight 49.5% then 47.0%, Lode 46.7% then 43.9%. The old Drive Home made
  every row that held it a matter of order. The new one asks for order when something is built in the same Work, and
  when a Swing Through or a raiser goes beside it.
- **The first fight lost most.** With the bare starter its order share on Hard is 33.7% against 45.9%. No first
  fight is won on turn 1, as before. T7's slice opens on this fight (LN31 (3)).

**Drafted decks against the bare starter, under round 3's rules** (the strong player, Hard):

| Deck | Dev seeds 0 to 199: wins; gained, lost | Confirm seeds 0 to 499: wins, with its 95% interval; gained, lost |
|---|---|---|
| The bare starter | 65.5% | 66.4% [62.1, 70.4] |
| + Raise the Fold | 80.0%; 47, 18 | **75.0% [71.0, 78.6]; 89, 46** |
| + Brace | 77.0%; 33, 10 | **72.8% [68.7, 76.5]; 71, 39** |
| + Raise the Fold and a Brace | 78.0%; 44, 19 | **77.2% [73.3, 80.7]; 103, 49** |
| + Raise the Fold and a second Drive Home | 77.0%; 46, 23 | |
| + a second Drystone Wall | 72.0%; 39, 26 (inside the noise) | |
| + Temper | 49.0%; 17, 50 | |
| + Set a Prop | 48.5%; 9, 43 | |

The same decks as built, with the same player, on confirm seeds 0 to 499: the bare starter 68.6% [64.4, 72.5]; with a
Raise the Fold 77.8% (94 gained, 48 lost); with a Brace 72.4% (70 and 51, inside the noise); with both 76.0% (106
and 69).

- **Three drafted decks beat the bare starter** on 500 confirm seeds, each beyond the noise of its pairs (LN51).
- **The rule is not what made that so.** As built, the same player already wins more with a Raise the Fold. The
  read's "no drafted card lifts it" was its player stalling behind the wall it drafted.
- **A pool of 200 was not enough.** On confirm seeds 0 to 199 alone the Fold read 71.0% against 69.5% (26 gained,
  23 lost) after reading 80.0% against 65.5% on the dev pool. Only the 500-seed rows are claimed.
- **Temper and a prop read as traps, and that is the player.** It stands Temper where nothing is to its right and
  cannot use a wider row (the read's D5). The owner won with both. No player here can show his line (LN58).

**The light below the meadow** (LN53; fork `walls`' population below the meadow: 560 fights in the caves and 480 in
the Old Country, each place's four decks, 20 dev seeds, Hard, the reference player):

| | The caves: a light is laid | health a fight | fights won | The Old Country: a light is laid | health a fight | fights won |
|---|---|---|---|---|---|---|
| The Lampstone never laid | | 35.5 | 85.4% | | 59.0 | 61.9% |
| As built: it keeps its block for the fight | 58.4% | 32.7 | 87.3% | 25.4% | 59.0 | 61.5% |
| **Round 3: it leaves its block after its Work** | **80.2%** | 31.9 | 88.2% | **96.0%** | 59.8 | 61.7% |
| The Lampstone never laid, the mended leaf | | 33.7 | 86.1% | | 54.8 | 71.5% |
| As built, the mended leaf | 56.4% | 31.2 | 87.0% | 25.4% | 54.9 | 71.0% |
| Round 3, the mended leaf | 68.9% | 30.1 | 88.0% | 70.8% | 55.1 | 72.1% |

The mended rows are round 4's (finding 3), on the same 20 dev seeds. Round 4's rules give the same numbers in every
row: this population's decks hold no Drive Home, and its fights are below the meadow.

- **A light is now used where it was not.** The Lamplight deck's light is its spike, laid in every fight under both
  rules. The other three decks' light is the Lampstone: in the Old Country they laid it in 0.8% of fights each as
  built, and in 88.3%, 97.5% and 98.3% under round 3; with the mended leaf in 54.2%, 45.8% and 83.3%. In the caves:
  34.3%, 43.6% and 55.7%, then 66.4%, 77.9% and 76.4%; mended, 60.0%, 47.1% and 68.6%.
- **Under either leaf** a light pays in the caves (mended: 33.7 health a fight never laid, 30.1 under round 3) and
  buys nothing measured in the Old Country (54.8, 54.9, 55.1). The mended player wins about 10 points more of the Old
  Country's fights than the leaf as built.
- **In the caves it pays**: 35.5 health a fight with no light, 32.7 as built, 31.9 under round 3.
- **In the Old Country it does not pay this player.** It counts each foe's moves, so it loses nothing to the dark
  and gains nothing from a light (59.0, 59.0, 59.8). The read measured a player that does not count: it won 61.9% of
  Old Country fights with a Lampstone that leaves its block against 59.8% as built, and not knowing the order cost it
  2.3 to 2.7 health a fight. That player is the one rule `light.order` is for.
- **For the strong player's whole runs** the Lampstone's rule alone reads 68.5% against 63.5% (21 gained, 11 lost):
  inside the noise.

**The first hand below the meadow** (LN52; the bare starter, the strong player, Hard, dev seeds 0 to 199):

| The first hand below the meadow | As built: wins; gained, lost | Round 3's rules: wins; gained, lost |
|---|---|---|
| Two built things, as everywhere (kept) | 63.5% | 65.5% |
| Two built things, a wall first if the deck holds one | 77.5%; 36, 8 | 79.0%; 34, 7 |
| Three built things | 83.0%; 46, 7 | 89.0%; 55, 8 |

- **Both forms are large, and Act 1 is untouched by either** (98.0% and 99.5% cleared in every row).
- **Why neither is taken here.** The starter's built things (two that stay, and the Lampstone for the Work it is
  laid) are the bare starter's whole count for Drive Home, dealt at the start of every fight below the meadow: 89.0%
  taking no card. LN44 asks for a scaler that is not free, and this
  makes it free again. The wall dealt first does not hand over the count, and it answers the owner's own words (no
  defence in the first hand, LN45). It still moves Hard by about 14 points for the best play, and LN45 (2) asks A4
  to measure the opening hand against the fights' first moves before choosing. So the numbers go to A2 and A4, and
  the switches are in the patch (`firstHandBy`, `firstWallFrom`).

**Tried in round 3 and not taken** (beyond the candidates' table):

| Tried | What it read | Why it was not taken |
|---|---|---|
| Counting a Lampstone that stands beside the course | 69.5% against 69.0% for the bare starter; the order line 45.3% | A count that holds no block is free. "On the course" keeps the cost one block a thing |
| Only things to its left | The candidates' table: the same numbers | Nothing favours it, and it brings "lay it last" back |
| 2M for each card or thing to its left that raises it | It holds every line | Its partners are Temper's own (a Cairn, Read the Grain, a Hone, a Chisel, Temper), so the two scalers would be one deck, and it has no cost of its own (P1) |
| 3M for each thing standing | The bare starter wins 82.5%; the order line 48.2% | It lifts Hard by about 19 points with no card taken |
| A term in the leaf for the scaler: each thing standing is worth its 2M when a Drive Home is drawn | The order line 39.9% against 45.3%; the first fight lost in 15% of the starter's fights on Hard | The player overbuilt. Under round 3's rule no term was needed: the search sees Drive Home's hit in the Work it plans. Round 4's count does take one, at a quarter weight (6.1, `DRIVE_TERM`; 13.13) |

**What round 3's measures cannot say.**

- **Hard's level did not move, and was not meant to.** The bare starter still wins about two runs in three taking no
  card. Round 3 changed what feeds the scaler. How hard Hard is against a player who drafts is A2's and A3's.
- **Drive Home's share of the damage dealt was not read.** The read's measure of it replays a person's runs.
- **The strong player drafts by a list and cannot play a spike or a prop well.** Every drafted row is a lower bound.
- **One card's lift is 6 to 11 points on 500 seeds.** Differences under about 8 points on 200 seeds are noise here.
- **No person has played the rule.** The owner named the fault by playing; whether the new card feels arranged is
  his to say at the next stop.

### 13.13 Round 4, on the built module

**How it was measured.** As round 3: a scratch copy of the lane's `yard/` with switches added to the course module
(`synthesis/r4/probe.patch`: round 3's and round 4's), and no file of the game changed. `synthesis/r4/` holds the
patch, the scripts, `run.sh` with every command, and `results-r4.json` with every number below.

- **The routes measure** is the harness's own (`pnpm discover:routes`; `packages/discover/bin/routes.ts`): the lab's
  pilot `t2` on the game's six bosses and elites on Hard, 48 fights an arm, each read to turn 9 with ten times the
  health; no whole runs, so no route's share of wins is read. The line is `routes.line` in
  `yard/harness/targets.ts`. The module states no `scales` yet (LN57: T4's), so the measure reads a stand-in
  (`synthesis/r4/scales.ts`): the routes unit's, with Topple stated and Drive Home's count named by the rule. "Alone"
  is the starter and one more copy of the scaler, read at up to three more while it stays under the line. An interval
  is the tool's, 90% by resampling fights.
- **Partners searched one kind at a time** use `synthesis/r4/routes-among.ts`: the tool whole, with one flag more
  that names the cards a scaler's partners are searched among. Everything else is the tool's.
- **The leaf T4 builds** is the module's `value` with round 3's mend (what stands is worth at most half the foes'
  health) and round 4's term for Drive Home's count at a quarter weight (6.1). "The leaf as built" has neither.
- **The strong player, the first minute, the newcomer and the expert** are round 3's (13.12). The strong player's
  leaf is the one T4 builds. Dev seeds 0 to 199 for the work, confirm seeds 0 to 499 for what was decided, the first
  minute on 20 dev seeds and again on confirm seeds 0 to 99. No frozen seed. Every job held its slots of the worker
  lock.
- **The decided package** is the rule (things standing on the course; 1, 3, 6, 10; no edge), round 3's Lampstone
  rule, the meadow's sizes of section 3, and the leaf T4 builds.

**Drive Home by the routes measure** (growth: damage a turn over turns 7 to 9 against the base's over turns 1 to 3):

| Rules | The pilot's leaf | Alone, with its interval | Among filler | With its partners | Its partners without it | Verdict | Separate arranged routes |
|---|---|---|---|---|---|---|---|
| As built: once more for each fire before it | mended | 2.94 [2.73, 3.16], two copies added | 2.34 [2.25, 2.42] | 39.82: three Tempers | 9.51 | self-starting | 0 |
| Round 3: M, and 2M a thing | mended | 2.60 [2.38, 2.80] | 2.61 [2.50, 2.72] | 46.95: two Tempers | 11.29 | self-starting | 0 |
| Round 4 | as built | 1.83 [1.69, 1.98], three copies added | 1.97 [1.85, 2.10] | 15.93: Cairn, Cairn, Set a Prop | 2.16 | arranged | 1 |
| **Round 4** | **the one T4 builds** | **2.12 [1.94, 2.31]**, three copies added | **2.20 [2.04, 2.36]** | **16.81**: Cairn, Cairn, Set a Prop | 2.16 | **arranged** | **1** |

- **Under the line alone and among filler, over it with partners, and its partners are under it without it.** Both
  intervals end below the line, where round 3's touched it. That is LN44's test, by the measure LN62 names, at the
  tool's own seed (the filler at other seeds is under "cannot say" below).
- **As built and under round 3 the mended leaf changes nothing**: both still read self-starting, as the referee read
  them with the leaf as built.
- **The routes the tool prints under round 4**: Drive Home, arranged, partners Cairn and Set a Prop; Temper,
  self-starting (alone 8.07, where it read 14.99 while it raised Drive Home); Raise the Fold, self-starting; Light
  the Room and Struck Lode with Burst the Vein, self-starting. Topple reads 1.43 and has no route. So the tool counts
  one arranged route, and the four spikes still start by themselves: their counts are the Works that pass.

**Its partners, searched one kind at a time** (round 4's rule; "won" is the route's deck against a deck of filler of
its size on the bosses and elites as they stand):

| Searched among | The leaf T4 builds: partners, growth, without it | Won: route, filler | The leaf as built |
|---|---|---|---|
| Every card that starts nothing by itself | Cairn, Cairn, Set a Prop: 16.81; 2.16 | 75%, 21% | the same three: 15.93 |
| Cairns | three Cairns: 12.83; 1.03 | 83%, 21% | three Cairns: 13.31 |
| Hones | two Hones: 4.28 [3.74, 4.80]; 0.87 | 60%, 23% | one Hone: 2.08, under the line |
| Drystone Walls | two walls: 2.76 [2.38, 3.12], the low end under the line; 0.67. The tool's verdict: Drive Home and Raise the Fold, self-starting | 50%, 23% | two walls: 2.05, under the line |

- **One set takes it clearly over the line, and two do not.** Things that raise it (Cairns) take it well over the
  line under either leaf. A thing that raises the card after it (Hones) takes it over the line only with the leaf
  T4 builds: 4.28 with the term, 2.08 without. Things that guard (walls) leave it on the line: 2.76, with an interval
  whose low end is under it. The tool merges a scaler's sets into one route, and when walls are its partners it
  joins Drive Home to Raise the Fold's route, whose partner is a wall too, and calls that route self-starting.
- **Why the leaf matters.** The pilot plans one Work. With the leaf as built it builds a third thing only when that
  Work's Drive Home hits harder for it, which a Cairn's tier pays for at once and a wall or a Hone does not. The term
  prices what a thing standing adds to the Drive Homes still to be drawn.

**The term's weight** (round 4's rule, the meadow at its first size, the Tor striking 1.3 as hard):

| Weight | Hones; walls (growth with them) | Order beats a random order: the leaf as built with the term; mended with it | Newcomer's, expert's Act 1 as they ship |
|---|---|---|---|
| none | 2.08; 2.05 | 45.3%; 46.4% | 57.8%, 58.8% |
| **a quarter (decided)** | **4.28; 2.74** | 45.2%; 46.4% | 58.6%, 59.6% |
| a half | 3.89; 2.65 | 44.8%; 46.5% | 58.4%, 53.8% |
| the whole | 3.81; 2.66 | 43.2%; 46.6% | 48.6%, 42.2% |

**The count's shape: what was tried** (the routes measure with the leaf as built and round 3's Lampstone rule; Act 1
is the strong player's on dev seeds at T5 round 3's meadow):

| Drive Home hits | Alone | Among filler | With partners | Verdict | Separate arranged routes | Act 1 at T5's meadow | At six things |
|---|---|---|---|---|---|---|---|
| M, and M for each fire before it (as built) | 2.94 | 2.34 | 39.23 | self-starting | 0 | 98.0% | 9M on eight blocks |
| M, and 2M a thing (round 3) | 2.60 | 2.61 | 47.05 | self-starting | 0 | 99.5% | 13M |
| M, and M a thing | 2.16 | 1.86 | 6.81: three Cairns | arranged | 1 | 91.0% | 7M |
| 1, 3, 6, 10 times M, an edge | 1.81 | 1.93 | 15.50: Cairn, Cairn, Set a Prop | arranged | 0: Temper names it and the two join | 81.0% | 21M |
| **1, 3, 6, 10 times M, no edge (decided)** | **1.81** | **1.93** | **15.50** | **arranged** | **1** | 81.0% | **21M** |
| M, and 2M for each pair of things | 1.82 | 2.01 | 20.74 | arranged | 0 | | 31M |
| M, and M for each pair of things | 1.44 | 1.58 | 8.79: three Cairns | arranged | 0 | | 16M |
| M, doubled for each thing after the first | 1.44 | 1.59 | 10.46: three Cairns | arranged | 0 | 57.0% | 32M |
| M, and 2M a thing after the first | 1.82 | 1.84 | 11.42 | arranged | 0 | 80.5% | 11M |

- **Every count that pays the starter's two things little reads arranged.** What differs is the height and Act 1.
- **M a thing is the referee's own candidate.** It reads arranged too, and it is the card cut down: 6.81 with its
  best partners against 15.50, and 7M at six things against 21M. LN58 says cutting the scaler's size is not an
  answer, and L133 keeps the snowball.
- **Counting a spike or not** changed no reading. A spike is counted, as any thing that stands.
- **Counting only what stands to its left** moved nothing in the first minute (45.2% against 45.3%).

**The meadow, sized with the rule** (round 4's rule. Health and hits are times the place's size, as `FELL_SIZE`
holds them. The strong player's Act 1 is on dev seeds, and on 500 confirm seeds where read. The Tor is the reference
player's fights won against it with the bare starter, of 20, with the leaf as built. The last three rows were read
with the leaf's term, the rows before them without it):

| Foes but the boss: health, hits | The Great Tor: health, hits | Strong player's Act 1 | Newcomer's, expert's Act 1 as they ship | The Tor |
|---|---|---|---|---|
| As built, under the rule as built: 1.3, 1.2 | 1, 1.5 | 98.0%; confirm 99.4% | 54.6%, 58.2% | 85% |
| 1.3, 1.2 (T5 round 3's) | 1, 1.5 | 81.0% | 29.6%, 13.4% | 45% |
| 1.15, 1.2 | 1, 1.5 | 86.5% | 31.8%, 21.2% | 45% |
| 1, 1.2 | 1, 1.5 | 91.0% | 40.4%, 27.6% | 45% |
| 1, 1.1 | 1, 1.3 | 98.0% | 60.8%, 63.2% | 70% |
| 1, 1 | 0.9, 1.25 | 100.0% | 73.0%, 83.4% | 80% |
| 1, 1.15 | 1, 1.3 | 96.5%; confirm 97.0% | 58.6%, 59.6% | 70% |
| 1, 1.15 | 1, 1.2 | 98.5%; confirm 97.6% | not read | not read |
| **1, 1.15 (decided)** | **0.95, 1.25** | **98.5%; confirm 98.2%** | 63.0%, 69.8% | 75% |

- **The dev pool hid a harder Act 1.** At the Tor's 1.3 the strong player cleared Act 1 in 96.5% of dev runs and 97.0%
  of 500 confirm runs, against 99.4% as built: 15 runs lost in Act 1 against 3, ten of them at the Tor. So the Tor
  was sized again on the confirm pool.
- **As decided**, on those 500 confirm seeds, it loses Act 1 in 9 runs against 3 (four at the Thaw, four at the
  Tor). Paired by seed: 3 gained, 9 lost. A softer Thaw changed nothing. But the Tor was sized on that pool, so the
  pool confirms nothing.
- **On seeds not used to size it, Act 1 is about a point harder for the strong player.** The T3 round 4 referee read
  1,000 confirm seeds the round did not use (500 to 1499; the strong player, the bare starter, Hard):

  | 1,000 unseen confirm seeds | As built | Round 4 |
  |---|---|---|
  | Act 1 cleared | 98.9% (11 lost) | 97.7% (23 lost) |
  | Lost at the Ice Cave, the Tor, the Bear | 5, 5, 1 | 15, 7, 1 |
  | Act 2 cleared | 94.9% | 83.6% |
  | Wins | 71.5% | 33.4% |
  | Drive Home's share of the health taken off foes | 65.5% | 60.7% |

  Paired by seed, Act 1: 7 gained, 19 lost, which the exact sign test puts at 3 in 100; over all 1,500 confirm seeds,
  10 gained and 28 lost, 5 in 1,000. It is the Ice Cave, not the Tor. Act 1 is still a walk for one who knows the
  game, but not inside the noise (LN43). T5 round 6 sized the Ice Cave on dev seeds and confirmed it on seeds not
  used to find it (LN65): the Thaw at 0.9 of its health clears Act 1 in 98.7% of 4,000 confirm runs (1500 to 5499)
  against 98.1%, its losses at the Ice Cave 15 against 26; the first minute's lines read 50.0% and 4.6% after it, 46.2%
  and 4.6% on Hard (20 dev seeds).
- **What it costs.** The two shipped players clear Act 1 more often than as built, by 8 and 12 points. With the
  mended leaf they read 66.8% and 66.4%, against 56.4% and 48.0% as built with the same mend: the mend alone takes
  10 points off the shipped expert. A3 sizes the meadow for them; the owner's row is about the one who knows the game.

**The first minute** (fork `fell-turn`'s runner on Hard; the fork's lines are at least 44.8% and under 8%):

| Rules | The leaf | Dev, 20 seeds: order beats random, a budget turn | The first fight with the starter | The Tor | Confirm, 100 seeds: order, budget | The first fight | The Tor |
|---|---|---|---|---|---|---|---|
| As built | as built | 47.9%, 2.7% | 45.9% | 85% | 47.1%, 2.8% | 49.9% | 78% |
| As built | mended | 50.1%, 4.6% | 58.9% | 85% | 50.0%, 5.1% | 64.1% | 78% |
| Round 3 | as built | 45.3%, 2.4% | 33.7% | 90% | 45.2%, 2.6% | 41.3% | 93% |
| Round 3 | mended | 47.9%, 4.0% | 53.5% | 90% | 48.4%, 4.6% | 55.2% | 93% |
| Round 4 | as built | 45.3%, 3.8% | 47.0% | 75% | 44.8%, 3.6% | 44.6% | 83% |
| Round 4 | mended | 46.5%, 4.7% | 66.1% | 70% | 47.1%, 5.0% | 56.6% | 82% |
| **Round 4** | **the one T4 builds** | **46.2%, 4.6%** | **66.1%** | 70% | **46.9%, 5.0%** | **56.1%** | 79% |

- **The order line holds only with the leaf T4 builds.** The T3 round 4 referee read a third pool: confirm seeds
  100 to 299, 7,000 fights and about 26,000 turns an arm, Hard, fork `fell-turn`'s runner.

  | The meadow, Hard: order beats a random order | Dev 20 seeds | Confirm 0 to 99 | Confirm 100 to 299 |
  |---|---|---|---|
  | As built, the leaf as built | 47.9% | 47.1% | 46.8% |
  | As built, mended | 50.1% | 50.0% | 50.1% |
  | Round 4, the leaf as built | 45.3% | 44.8% | **43.7%** |
  | Round 4, the leaf as built with the term and no mend | 44.9% | | 43.6% |
  | Round 4, mended, no term | 46.5% | 47.1% | 46.0% |
  | **Round 4, the leaf T4 builds** | 46.2% | 46.9% | **45.9%** |

  With the leaf as built the rule reads under the line on the largest pool, 43.7%, and 44.1% over the three pools.
  With the leaf T4 builds it holds on all three, by 1.1 to 2.1 points, 46.2% over the three. The rule costs order
  under either leaf: 3 points with the leaf as built, 4 with the mend. The rule did not buy the margin. The mend did,
  and T4 built the mend (6.1) before any gate reads this player. T5 round 6 read the line again on confirm seeds 100
  to 299 with the leaf as T4 built it (LN65): 49.1% and 5.4% at Regular, 45.9% and 5.3% on Hard, 7,000 fights each.
  It holds, so the first foes stay as they are.
- **The first fight got its order back.** With the bare starter its share is 47.0% with the leaf as built, where
  round 3 read 33.7% and as built 45.9%: a wall laid after the hit now costs a snap and the kill (9.1).
- **A budget turn could stand in for 3.6% to 5.0% of turns** under round 4, and for 3.9% and 5.3% on the third
  pool: under its line in every row.
- On Regular, dev seeds: as built 50.2% and 2.2%; round 4 with the leaf T4 builds 50.0% and 4.5%, and 47.2% and
  3.4% with the leaf as built. Fights won on Hard: 95.0% then 95.1%; health a fight 19.8 then 18.3. No first fight is
  won on turn 1.

**Whole runs** (the strong player, Hard; "+ a Cairn" is the bare starter and one more Cairn, taken when a reward
offers it):

| Deck | Round 4, dev seeds 0 to 199: wins; gained, lost | Round 4, confirm seeds 0 to 499: wins with its 95% interval; gained, lost | As built, the same 500 seeds |
|---|---|---|---|
| The bare starter | 33.5% | **34.0% [30.0, 38.3]** | 68.6% [64.4, 72.5] |
| + a Cairn | 39.0%; 33, 22 | 38.6% [34.4, 42.9]; 78, 55 | 59.6%; 41, 86 |
| + two Cairns | 35.5%; 32, 28 | | |
| + a Hone (two on the confirm pool) | 28.5%; 25, 35 | 24.4% [20.8, 28.4]; 42, 90 | 34.8%; 16, 185 |
| + a Drystone Wall | 61.5%; 63, 7 | **55.4% [51.0, 59.7]; 153, 46** | 63.4%; 52, 78 |
| + Raise the Fold | 56.0%; 59, 14 | **54.0% [49.6, 58.3]; 144, 44** | 77.8% (round 3's read) |
| + a Brace | 63.0%; 67, 8 | **61.8% [57.5, 66.0]; 173, 34** | 72.4% (round 3's read) |
| + a Cairn and a Brace | 65.0%; 74, 11 | **62.2% [57.9, 66.3]; 189, 48** | |
| + a Cairn and the Fold | 57.5%; 60, 12 | | |
| + Temper | 21.0%; 18, 43 | | |

- **The bare starter is no longer the deck to beat.** It wins 34.0% of Hard runs, against 68.6% as built and 66.4%
  under round 3. Acts 1 and 2 are cleared in 98.2% and 87.2% of runs, against 99.4% and 95.4%: what it lost is below
  the meadow, where fights open on a scaler not yet built.
- **Four drafted decks beat it beyond the noise** on 500 confirm seeds, by 20 to 28 points (LN51 asks for two).
- **The things it counts changed sign.** As built a second wall cost the strong player 5 points and a second Cairn
  9. Under the rule the wall gains 21 and the Cairn 5, the Cairn at the edge of the noise (78 gained, 55 lost).
- **Most of the lift is still what guards.** A Brace, which Drive Home does not count, lifts as much as anything.
  And the best drafted deck wins 62%, against 78% as built: Hard is harder for the best play (19).
- **A Hone is worse than nothing for this player**, and Temper too. It stands a Hone where no edge follows, as it
  stood Temper (the read's D5). The lab's pilot, on long fights, reads Hones well over the line, with the leaf's term.
- **Drive Home still deals most of the damage**: 62% of every hit and 61% of the health taken off foes in the bare
  starter's 500 confirm runs, against 69% and 65% as built on the same seeds; 55% to 65% of the health in the drafted
  decks. The strong player forges it first.

**Drive Home's fires in the first fight** (the bare starter, the reference player, Hard, dev seeds 0 to 199; each
fire as a multiple of its size at the tier it fired at):

| | As built | Round 3 | Round 4 |
|---|---|---|---|
| Fires | 517 | 507 | 363 |
| At its own size | 0 | 0 | 43 |
| At 2, 3, 4, 5 times its size | 23, 190, 177, 127 | 0, 116, 0, 391 | 0, 320, 0, 0 |
| Mean | 3.79 times | 4.54 times | 2.76 times |
| Fights won | 198 of 200 | 198 of 200 | 200 of 200 |

The starter's own two things give it 3M and no more. It fires at its own size when one of them is not yet standing.

**The first hand below the meadow, read again** (LN52; the strong player's Hard wins, dev seeds 0 to 199, round 4's
package):

| The first hand below the meadow | The bare starter | + a Cairn | + Raise the Fold | + a Brace |
|---|---|---|---|---|
| Two built things, as everywhere (kept) | 33.5% | 39.0% | 56.0% | 63.0% |
| Two built things, a wall first if the deck holds one | 51.0% | 62.5% | 62.5% | 72.5% |
| Three built things | 63.0% | 61.0% | 74.0% | 77.0% |
| Every built thing the deck holds | 63.0% | 74.0% | 75.0% | 77.0% |

- **Round 3's reason against it is gone.** Dealing the bare starter its things no longer deals it its engine: it
  wins 63.0%, the level as built, and a drafted Cairn then lifts it 11 points where it lifted 5.
- **It is not taken here** (2.12): LN62 holds this round to the findings, and LN45 (2) gives A4 the measure of the
  opening hand against the fights' first moves. The switch is the patch's `firstHandBy`.

**The light below the meadow** is 13.12's table: round 4 added the mended rows there, and its rules change no row.

**What round 4's measures cannot say.**

- **The routes measure reads cards at the starter's tier and on fights stretched to nine turns** (LN58; the routes
  unit's own limits). The owner's case is one Drive Home raised at the forge.
- **Its reading among filler is the tool's first draw.** The tool draws its filler by `--seed`, and every reading
  above is at its own seed, 1. The T3 round 4 referee read seeds 1 to 12: alone, Drive Home reads 2.01 to 2.12 at
  every seed, under the line. Among filler it reads arranged at eight seeds and self-starting at four (3, 5, 6 and 7:
  2.54 to 3.61), where the draw holds its partners (Cairns, Hones, walls, a prop, a Lampstone). Holding the reading at
  every seed is A3's (LN63).
- **It counts one arranged route.** The second is not in this round (8).
- **The strong player drafts by a list and plays a Hone and a spike badly.** Every drafted row is a lower bound.
- **Partners searched one kind at a time are my flag on the tool**, not the tool's own search, which names the best
  set and stops.
- **No person has played the rule.**

## 14. What was taken from each draft, and what was dropped

*Round 1's record of five drafts written under the last story. The places and cards carry their new names; where a
line tells what a draft's own story did (the splinter, in Dusk), the old word stays.*

This section is round 1's and stands. Where round 2 changed a thing it names, the line says so.

### draft-1, the course: the base

Taken:

- The course whole: width as cost, one row worked left to right, "next" and "to the right", built things that keep
  a block.
- The seam's face as the last block, so the same pick hits or digs by where it is laid.
- One bill for the run's digging and the fight's.
- Walls that stand in the way and are never chosen as a target.
- Tiers on cards, raised at the forge and by position.
- The draw of two more than the course's blocks, light by place, the kit's four jobs, the cap of eight, "Hone".
- Its two copy probes, now read by place, and its simulation as the base of this one.

Changed, each for a judge's finding:

- **Spikes.** They were used-up cards that set one static once, priced at two blocks on one turn, with no measure.
  Now they stand, fire at every Work, grow with no top and ring (section 8), and are measured (13.3).
- **"Beside"** is gone. Position words point only right, so a row can be searched from left to right.
- **Laying is not an engine action.** The row is the end-turn payload. As actions, lay then lift is a loop.
- **`progress`** was ore dug, built things standing and blocks gained. A foe that breaks a wall lowered it. Now it is
  ore dug over the seam's ore.
- **The starter** was four hits, four guards, a doubler and a wall, close to the reference game's opening. Section 3
  has the new one (round 2 made its third Brace a Lampstone), and 13.2 its measure.
- **The meadow's course** was three blocks, as the sketch had it. It is four (13.9): on three, the meadow was where the
  turn sat nearest the reference turn. Round 2 lets the row grow from there, as the sketch said: five in the caves,
  six in the Old Country.
- **A tell for every mark** is now one arrival a Work, heavier by the noise level, so loud play brings weight and
  not a crowd onto a stage that crowds at three figures.
- **Ore at a fight's-end hook** is now a reward paid as the fight closes, which the chassis already has.
- **Its two hooks outside the contract** were not named as gaps. They are asks now (6.4).
- **The ladder's low steps.** Its table (3, 5, 7, 10, 18) made a tier worth 2 on the meadow, so a Hone or a Read the
  Grain never paid for its block in the first act, where the owner plays first. The steps are now about half again
  each, and round 2 made the last one a jump, as draft-1's was (2.7).

### draft-2, Dusk

Taken:

- **The price shown before it is paid.** The rim shows what the next mark would wake before Work is pressed.
- **Noise billed in later fights**, and its statement of what the noise never writes.
- **Each thing the dark sends is stronger than the one before**: the noise level.
- **The Fold Wall's shape**: every wall grows and strikes for it. It is Raise the Fold here.
- **Song shortens the King's call**; the lantern shows further ahead.
- **The form of a spike's proof**: arms with and without, on a real population.
- **The stall lint**, and its no-lookahead check as the model of A2's first behaviour test.

Dropped:

- **The day and the night as the turn.** Its main choice pays about ten turns later, and the engine's reference
  player searches one turn: without its lookahead its own player won the Great Tor 8% of the time against 38%. Rule
  180 fills an empty room at once, so the day needs a core gate. A night hour has a median of four legal actions.
  The seam was dug in 14% of fights. Seven things wait at the edge on a stage that crowded at three.
- **One tier on Wren's edge.** The course raises cards by position, so the tier is the card's.
- **The wall that is never worn**, the spike that lives off the deck, and "whetstone". (Round 2's wall is worn: it
  is knocked flat. What it does not do is leave its block.)

What is lost with it: Dusk put the hook in the turn, the splinter uncovered by Wren's own hand. Here the hook's verb
is in the turn instead: the last block of every row is where Wren digs. A seed for A3: a used-up card that bares the
splinter (every foe is lit, every night thing loses its next move, and it is loud).

### draft-3, the face

Taken:

- **The spike's shape**: it stays, fires every turn, and has no condition and no top. And its proof: the starter plus
  one card, on the dev pool and again on the confirm pool.
- **The layer's cell sets the fight's seam**: one dig at both scales.
- **A piece's rival uses**, at the forge here.

Dropped:

- **The grid** (exposure, falls, hollows, the advance): the L, and a new hidden field.
- **"No card hits, blocks or draws"**: the chassis's card operations, triggers and lab tags would go unused.
- **The seam that pays only when all of it is packed**: the nearest any draft came to a list being completed (LN3),
  and its searching player packed it in under a tenth of fights.
- **Spikes with no cost**, and a light spent by the arrival it turns back (a bill landing on a built thing).
- **The multiplier it flattened to an adder.** Here Swing Through still doubles, a spike included.

### draft-4, Ground

Taken:

- **The four verbs across story, mechanic and screen** (section 5).
- **The kit measured by build** (13.8), and **ablation as the form of a proof** (the silent dig, 13.4).
- **Spikes that fire every turn**, read as growth and as damage by channel.
- **Naming the contract's gap outright** (6.4), and its list of rules the simulation broke, as the model for T4's
  deliberate breaks (16.3).

Dropped:

- **Creatures with a pace, and blocks as strike targets**: L, across core's enemy turn, the forecast and Tier 0.
- **The press and the ways in**: three of its six rule defects came from them.
- **One card a pace**, never tested against energy (LN2).
- **Free +2 spikes**, the whetstone by name and job, and a vein whose pay and bill cancel.

### draft-codex, Held Stroke

Taken:

- **Every spike carries a lasting bill of its own.** Here the bill is noise, the story's currency, not health.
- **A noise arrival is extra opposition only once it is in** (2.10's won fight).
- **The test for the gate's third part**: the defining module's JSON before and after a bill, and charges keyed so a
  replay cannot charge twice (6.3).
- **One whole piece with rival outputs** at the forge.
- **Wren's two painted attack poses**: the wind-up shows while the row fires up to her first edge, the contact on the
  hit. A note for the graphics lane.

Dropped:

- **One action a turn with the payoff turns later**: it needs a search several turns deep.
- **Structures with no place**, and the seam as a target nobody finished in 480 games.
- **Noise as a loan of health**: two currencies under one word.

## 15. Where the judges disagreed, and what was decided

| Judge | First | The course | Dusk | Last |
|---|---|---|---|---|
| rows | Dusk | second | first | Held Stroke |
| buildable | the course | first | third | Held Stroke |
| bold | Dusk | third | first | Ground |

**1. The base is the course, against two judges of three who put Dusk first.**

- What each judge held against the course is mended by a graft, and is mended here: the spikes' shape, cost and
  proof; the meadow's opening; `progress`; the hooks; the dig's price.
- What the buildable judge held against Dusk is not mended by a graft. Its main choice pays about ten turns later.
  The engine's reference player searches one turn, and every later gate of this harness reads that player: A2's
  pilot, the lab, the tuning bands. LN17 makes this game the showing of the harness.
- Digging is the first of the theme's verbs (LN4). Dusk's searching player dug in 14% of fights.
- The bold judge's case for Dusk is one compounding bet with its own bill, shown before it is paid. That part is
  taken: a standing spike is that bet inside the course, its bill shows at the rim before each Work, and the
  simulation shows the payoff and the bill (13.3).
- The rows judge's case is that Dusk had no row at risk and the course had one, DESIGN 5.5's spike. That row is the
  one this synthesis rebuilt and measured.

*To overrule:* send the stage back for a round on Dusk. It then owes, first, a reference player that prices the
night (its no-lookahead check as a gate), a gate on rule 180, and a card spike for Edge.

**2. A won fight cancels what the noise had told, against the buildable judge (take rule 180 as it stands) and the
bold judge (the dig costs too little).**

- A spike rings at every Work. If every told arrival had to be fought, a fight with a spike standing could not end.
- The dig is not free: what was dug is billed in the act's later fights (2.10), and 13.4 measures that bill. Round
  2 bills a spike's ring there too (13.3), so a ring told and cancelled in one fight is still paid in the next.
- Written arrivals still follow rule 180.

*To overrule:* fork F3, now `won-fight` (16.4). Its other arm needs a core path first: the chassis ends a cleared
room before a module can bring an arrival in.

**3. A tier on each card, against the buildable judge's note that one tier on Wren's edge is the cheaper ladder.**
Position raises a card's tier, the forge's upgrade is a card's tier, and a card's face shows its material. It costs
M where the other costs S. *To overrule:* one tier on the edge; "gains a tier" then becomes a plain number.

**4. The spike's bill is noise, not health.** The bold judge took draft-codex's rising bill; the rows judge dropped
noise as a loan of health. Both are kept: the bill lasts and grows, in the story's own currency. Round 2 carries it
to the act's count, which is where it lasts.

**5. The seam pays by the ore.** The bold judge took draft-3's all-or-nothing seam; the rows judge named it the
nearest thing to a list being completed. It pays by the ore. The noise level and the act's count are what make the
dig a risk. *To overrule:* fork F4.

**6. DESIGN 5.5's spike is read as one of this stage's checks**, as the rows judge read it: LN10 asks each draft for
one unconditional spike an archetype.

**7. Where a bill lands.** The rows judge asked whether a bill that lands on the defining module's limit passes the
gate's third part. Here the answer is by rule: the kinds the noise brings carry no rime (6.3).

## 16. What T4 builds, and how each promise is proved

### 16.1 What T4 builds

T4 builds the mechanic in the gameplay lane on the contract (X4, and X4b's members, section 6). Round 1's architect
split the build into six units with no shared path (`results/T4/r1/p0/architect.md` in the run; the first table
below). Round 3's architect split rounds 3 and 4 into five (`results/T4/r3/p0/architect.md`; the second table).
Paths are under `yard/games/delve/` unless they say otherwise.

**Rounds 3 and 4, as T4 round 3 built them** (2026-12-10). Rounds 3 and 4 of this stage changed this document and
no file of the game. T4 round 3 built the eight things they owed. Each item says where it lives and what tests it.

1. **The names** (the table under "What round 3 changed"). The tiers' names are `TIER_NAMES` in
   `mechanics/types.ts`. False Dawn is the card kind `pail` in `mechanics/course/kinds.ts`. The rules' text is `RULES`
   in `mechanics/course/index.ts`. The course's words (the places, each place's dark, the Lampstone's, Drive Home's
   and False Dawn's) are in `mechanics/course/words.ts`, with the forge's and the port's strings. The foes, fights,
   acts, kit and statuses are in `content/foes.ts`, `fights.ts`, `acts.ts`, `kit.ts` and `statuses.ts`. Keys, ids,
   tuning keys and forks' ids keep the old words, and `test/story.test.ts` holds the title out of every key. A card
   names a place only after a page has shown it.
2. **Drive Home's operation** (6.1; promise 25): `hitStanding` in `mechanics/types.ts`. Its count and its sizes are
   `standingCount` and `risingTimes` in `mechanics/course/standing.ts`, and `mechanics/course/work.ts` fires it. Its
   card is a `move` in `kinds.ts`, so Temper, which raises edges, does not raise it, and Temper's words name four
   edges. Its words say its count at the card's tier (`words.ts`). `data.ts` parses `hitStanding` and refuses
   `follow`. Its `scales` entry and Topple's are in `mechanics/course/scales.ts` (6.1). Tests: `test/work.test.ts`
   and `test/first-minute.test.ts` (promise 25), `test/scales.test.ts`, `test/course-check.test.ts`.
3. **A Lampstone leaves its block in every place** (2.5; promise 5): the Work frees its block whenever `lampFree` is
   on, and asks no place (`work.ts`; `mechanics/course/tuning.ts`). Its words name no place for that half (ask
   `T7-lamp-place`). Test: `test/work.test.ts`.
4. **`light.order`** (2.11; promise 27): the rule in `RULES`, and its example in `test/course.test.ts`. The content
   sets `movesShown` (`content/index.ts`; LN67), so the text game lists each foe's moves in order after its line
   (harness unit HO closed ask `T3-text-moves`). The plate on the fight screen waits on ask `T3-moves-order`
   (graphics).
5. **`value` mended, with the term** (6.1): `STAND_CAP` and `DRIVE_TERM` in `mechanics/course/value.ts`. The read's
   trace, the value that never falls when a hit is added, the term by behaviour, and their breaks are in
   `test/value.test.ts` (16.3). The term's four parts each have an example on the term's position: what it counts
   (a Lampstone beside the course adds nothing), the deck's share of Drive Homes, the Works the fight has left, and
   its weight.
6. **Fork `fell-light`'s note** in `bible/forks.json`: its arm `lamp-free` is every place's rule now.
7. **The meadow's sizes** (section 3): `FELL_SIZE` in `content/foes.ts`, round 4's. Every meadow foe but the boss is
   at its place's health. The risen stone, the Diggers, the bear and the Thaw strike 1.15 as hard, and the wolves'
   bite is as it was. The Great Tor has 0.95 of its health and strikes 1.25 as hard. `test/pack.test.ts` holds the
   sizes. The first minute's soak (`test/first-minute.soak.test.ts`) reads its two lines again at the join.
8. **The routes measure, run on the module.** With `scales` stated, `pnpm discover:routes --game delve`, at the
   tool's own seed, reads Drive Home against 13.13's row: alone 2.12, among filler 2.20, with partners 16.81,
   arranged, its own route. The integrator runs it at the join. Holding the reading at every seed is A3's (LN63).

`synthesis/r4/probe.patch` is round 3's switches and round 4's on the module as T5 left it (`synthesis/r3/probe.patch`
is round 3's alone). It is a probe to read and to measure with, never the module: its switches carry every candidate
that was not taken, and two of them read the environment so that a tool with no `--set` can be measured.

| Unit | What it builds | Its paths | Its promises |
|---|---|---|---|
| work | The Work, one pure function of the course's state, a row and a port onto the fight; the tier table; the row's grammar | `mechanics/course/tiers.ts`, `row.ts`, `work.ts`; `test/work.test.ts`, `test/row.test.ts`, `test/helpers/fake-port.ts` | 1, 3, 4, 5, 7, 12, 18, 19 and 22 on a stand-in port; the row's part of 2 and 19 |
| course | The defining module over the fight: its data, its port onto core's verbs, its words, the forge, its value | `mechanics/course/index.ts`, `port.ts`, `data.ts`, `words.ts`, `forge.ts`, `value.ts`; `test/course.test.ts`, `test/course-check.test.ts`, `test/helpers/course-fixture.ts` | 2, 6, 13, 14, 16, 20, 21, 23; 1 and 7 through the engine |
| noise | The risk module | `mechanics/noise/index.ts`; `test/noise.test.ts`, `test/helpers/noise-fixture.ts` | 8, 9, 10, 11, 15 |
| pack | The probe pack in place of the scaffold's, and the whole game's tests | `content/*.ts`; `test/pack.test.ts`, `game.test.ts`, `pair.test.ts`, `kit.test.ts`, `promises.test.ts`, `game.soak.test.ts` | 10's written wave, 11 on the real pair, 17; every promise named |
| forks | T5's measuring job | `players/forks.ts`, `measures.ts`, `decks.ts`, `record.ts`; the `job` of `bible/forks.json`; `test/forks.test.ts` | none |
| docs | This document, read against the contract, and two of the simulation's comments | `docs/yard/delve/mechanic/synthesis.md`; `synthesis/sim.ts` | none |

The architect wrote the parts the units share: `bible/plan.ts` (section 17), `bible/screens.json`, the forks of
`bible/forks.json` (16.4), `mechanics/types.ts`, the twenty card kinds in `mechanics/course/kinds.ts`, and the two
modules' `tuning.ts`. Round 1 also held X4b's shapes in a stand-in file, `mechanics/x4b.ts`; round 2 wired each part
to core's member and deleted it (LN26).

Round 3's units (rounds 3 and 4 of this stage):

| Unit | What it builds | Its paths | Its promises |
|---|---|---|---|
| work | The Work's two rule changes: Drive Home's count, and the Lampstone freeing its block in every place | `mechanics/course/work.ts`, `row.ts`, `tiers.ts`; `test/work.test.ts`, `row.test.ts`, `first-minute.test.ts`, `test/helpers/fake-port.ts`, `test/helpers/first-minute.ts` | 5, 25 |
| course | The module's words, rules and data; `scales`; `light.order` | `mechanics/course/index.ts`, `data.ts`, `port.ts`, `words.ts`, `forge.ts`, `forecast.ts`, `scales.ts`; `test/course.test.ts`, `course-check.test.ts`, `scales.test.ts`, `test/helpers/course-fixture.ts`, and the four `probes-*.test.ts` | 27 |
| value | The leaf's mend and term | `mechanics/course/value.ts`; `test/value.test.ts` | none: the leaf is the player, not a rule |
| pack | The content's names, the meadow's sizes, the noise's words | `content/*.ts`; `mechanics/noise/index.ts`, `tuning.ts`; `players/*.ts`; `variants/*.ts`; the tests of each | 17's words |
| docs | This document, as built | `docs/yard/delve/mechanic/synthesis.md` | none |

Round 3's architect wrote the parts they share: the rename to `hitStanding` in `mechanics/types.ts`,
`mechanics/course/standing.ts`, the `SCALES` words and the signature of `courseScales` in `scales.ts`, Drive Home's
and False Dawn's kinds in `kinds.ts`, `bible/plan.ts`'s 27 promises, and fork `fell-light`'s note.

**The probe pack** is at this file's draft numbers. It holds section 3's twenty cards and one junk card, the starter,
the simulation's seventeen foes and twenty fights (each fight with its place and the kind the noise sends), three
acts on the chassis's board in place of the run layer, the statuses `rise` and `ravenous`, and the kit's four pieces
as flags. Its economy gives no energy and its tuning no spend limit, every fight is won by clearing the room (no
step), the starter is stone (`starterTier`), and Wren has 70 health. It replaces nothing of A3's.

**X4b, wired** (round 2, LN26). Each part is core's member or verb, and each example that waited on one is its test:

- **`value`**: the course prices ore and what stands, the noise a told arrival (6.1, 6.2). `course.test`: the
  searching player digs the seam in each of three meadow fights with it, and never without it. `noise.test`: beside the
  noise's value it digs every meadow fight and holds back the dig that would pass a mark, which it takes without it.
- **`hub` and `raiseTier`**: the forge (promise 23), stepped on the board as the action `mech:course:raise:<uid>`.
- **`hesitate`**: a night thing that shies and a foe a false dawn stops still lose their next move (promise 21; the
  Pail in `game.test`).
- **`addEnemy`'s `hp`**: an arrival comes in at its weight (promise 9).
- **`cardText` and `tell`**: every screen, the text game and the wiki read a card's course words at its tier; the
  narration prints the modules' own words for their events.
- **`mech?` on content**, **`starterTier`**, **`unusedParts`** and **a case with no step**: in the pack as section 6
  says.

### 16.2 The promises, and the test that proves each

Each promise's example is a test in `yard/games/delve/test/` whose title starts `promise N:`. `test/promises.test.ts`
holds that every promise from 1 to 27 is named by a test or an `it.todo`. An example is written as a function of the
thing it tests (for example `promise18(w: WorkFn)`), so a deliberate break's test runs the same example on a planted
copy and expects it to fail (16.3). A waiting example is an `it.todo` that says what it waits on. The promises are
`PROMISES` in `bible/plan.ts`, in this order. Promises 18 to 23 are round 2's, and 13, 14 and 15 changed in it. T5
round 1's closed forks rewrote 5, 6, 18 and 23; T5 round 2 added 24 and 25; T5 round 3 rewrote 5 and 24 and added 26; T5 round 4 widened 3's words. T3 round 3 rewrote 5, 14, 17 and 25 and added 27, and T3 round 4 rewrote 25 again: T4 round 3 wrote their tests.

| # | Promise | Its proof | Its test, and what waits |
|---|---|---|---|
| 1 | The course fires from left to right, laid cards and built things alike. | The same two cards in the two orders give different numbers; the events come in block order. | `work.test`; `course.test`, the order of a turn end's events through the engine |
| 2 | A card's width is its only cost; there is no energy. | A Mattock is refused without two touching free blocks; `canPlay` is false for every card; the observation has no energy. | `row.test`, the Mattock; `course.test`, `canPlay` and the fight's screen (`unused`: energy, Drunk, the spend limit) |
| 3 | "Next" is the block after a card's last block; an empty next block does nothing, and the forecast says so. So does a word for every block to the right with nothing there (Temper: no edge there), and so do the cards a fight's end leaves unfired (T5 r4). | Swing Through in the last free block: no second fire, and the block's forecast reads nothing. A Read the Grain and a Temper on the last block say so. | `work.test`; `probes-r4.test` |
| 4 | "Gains a tier" lasts this Work, stacks, and has no top. | Read the Grain, then Swing Through before a Chisel (or a Hone), then a roots-metal Pick: it fires three tiers past the top; at the next Work it fires at its own tier. A `stacks` entry. | `work.test` |
| 5 | A built thing keeps its block for the fight and fires at every Work, unless a card is laid over it on a full course; a Lampstone keeps its block only for the Work it is laid, then stands beside the course and still lights, in every place (round 3; it was the meadow's alone). | A Hone laid on turn 1: its block is not free on turn 2, and the card after it fires a tier up on both turns. A Lampstone laid in the caves and one laid in the Old Country: each block is free on the next turn, and every foe is still lit. | `work.test`: the Hone, and a Lampstone in each place below the meadow; the break, a Lampstone that keeps its block below the meadow (16.3) |
| 6 | Hits on Wren meet her Guard first, then her walls, the nearest the foes first; batter doubles on walls; reach passes them. | Three hits, one of each kind, against two walls and Guard, with the forecast matching each. | `course.test` |
| 7 | The face is the last block; a digging card there digs if its tier reaches the seam and otherwise does as written; ore is paid as the fight closes and never taken back. | A stone Pick on the meadow's face digs; a wood one hits. A prop moves the face. The pack holds the ore after the fight. | `work.test`, the dig and the prop; `course.test`, the ore in `run.mech.course` |
| 8 | Noise bills at a later turn's start: a tell at the next start, an arrival around a turn later, which acts a turn after it comes. | A dig of three on turn 1: nothing comes in turn 1; the tell shows at turn 2's start; the arrival is in at turn 3's or 4's start and does not act that turn. | `noise.test` |
| 9 | One Work wakes one arrival, at the fight's noise level, and the rim shows it before Work. | A dig of six: one tell, one arrival at level two, and the rim's forecast (core's `endTurnPlan`) named it. | `noise.test`, with the arrival at 26 health |
| 10 | A won fight cancels what the noise had told; a written arrival still comes (rule 180). | Two fights that end with one told arrival each: a noise one, a written one. | `noise.test`, the noise one; the pack's tests, the written wave |
| 11 | `noise` writes none of `course`'s state, and charges once. | 6.3's tests: the course's JSON before and after a bill, and a planted write stopped by L62. A test of the pair of modules, not a rule entry. | `noise.test`, on a stub course; `pair.test`, on the real pair |
| 12 | A spike stands, fires at every Work with no further act, adds one to a number with no top, and rings. | Each spike on the bare starter for forty Works: its number is forty. Swing Through before it adds two. Each Work has its ring. A `stacks` entry. | `work.test` |
| 13 | The draw is two more than the course's blocks. | Hands of six, seven and eight on four, five and six blocks; a prop set on one turn makes the next hand one larger. | `course.test` |
| 14 | Each place's dark does one thing, and a lampstone lights every foe, from its block or from beside the course. | One example a place. The twins test: an unread intent is the same hidden pick before and after it is lit. | `course.test` |
| 15 | Everything heard goes on to the act's count: what was dug and what a spike rang. | Two fights in a row: the second opens a noise level higher after twelve ore dug, and the same after twelve rings. | `noise.test` |
| 16 | `progress` never falls. | A flat wall and an arrival leave it where it was. `mechanic.contract`'s probe reads it too. | `course.test` |
| 17 | Each keeper's thing takes one thing off the King's side (the bucket, a horn, the sack, the shield: the pack's dew, song, colour and warmth). | Four examples on the last fight. | `kit.test`. A piece the chassis cannot say is an `it.todo` with its reason. |
| 18 | A drystone wall at no health goes to the discard pile and frees its block; a spike that is a wall lies flat, keeps its block, takes no hit, and stands again when it next fires. | A drystone wall hit past its health leaves and its block is free; a Fold hit past its health lies flat, its block stays taken, and at the next Work it stands again. Topple to the right of a drystone wall frees its block. | `work.test`, the Work's part and the Topple; `course.test`, the hit's part (`beforeBlock`) |
| 19 | A thing built on the last block covers the face. | A wall on the meadow's fourth block: a Pick cannot be laid there, and no card digs. A prop moves the face past it, and a Pick on the fifth block digs. (Topple throws down walls to its left, so it cannot clear the last block; promise 18 shows it freeing a block.) | `work.test`, the dig; `row.test`, the laying |
| 20 | A fight's first hand holds up to two built things, in the shuffle's order. | A deck with a wall and a lampstone opens with both in every one of twenty shuffles; a deck with four built things opens with the first two the shuffle gave. An `exact` entry. | `course.test` |
| 21 | On the meadow a foe that stands unlit when it acts strikes past Guard, not past walls; a night thing in the dark shies once when a set-down light first falls on it. | Two wolves and Guard 9: the back wolf's hit lands whole, and lands on a wall when one stands. A Lampstone laid: the back wolf loses its move and its next hit meets Guard. A second light does not make it shy again. A Digger does not shy. | `course.test`, with the back wolf's bite lost |
| 22 | Struck Lode's ore is ore dug and not the seam's, and its ring is that ore falling. | It makes one noise a Work, a Muffle to its left quiets it, Burst the Vein counts the ore, and `progress` does not move. | `work.test` |
| 23 | At the forge less ore than one plain seam holds raises one card one tier, up to the place's metal (3, 4 or 6 ore of its metal, fork dig-price). | On the meadow four ore raise a stone Pick to bluesilver and a second four do nothing to it. Ore keeps its metal (4.2): a fight in the caves pays lake-iron, six of it buy a tier and five do not, and eight bluesilver ore in the Old Country raise nothing past bluesilver. Rubble is never offered. The module's `hub`, not a rule of the fight. | `course.test`: the menu by metal, and the raise stepped on the board; `pack.test`, Rubble; `forks.test`, the forge between an act's fights |
| 24 | A foe that snaps, struck by a card laid this Work while no wall stands on the course, snaps back at Wren at once for its number, which meets her Guard; a wall laid to the left of the hits turns every snap. | Two Picks then a wall against a wolf that snaps: two snaps; the wall first: none. A foe the hit fells, or stops still, does not snap. On the pack's fight 1 the snaps are the engine's own hits on Wren. | `first-minute.test` |
| 25 | Drive Home hits its size once for the first thing standing on the course as it fires, twice more for the second, three times more for the third (1, 3, 6, 10 sizes), and never less than once. Nothing else adds to it, and Temper does not raise it. (Round 4, LN44, LN62. Round 3: its size, and twice its size more a thing. Before: once more for each fire before it this Work.) | Alone: M. Third in a row behind two Picks, nothing standing: M. With one thing standing: M. With a Cairn and a wall standing: 3M at a tier up, 24 at bluesilver, from any free block, the wall to its right or its left. With a Lampstone laid to its left in the same Work as well: 6M, 48. With four things standing: 10M. After Swing Through: twice, the same each. A Cairn built to its left in the same Work counts; a wall built to its right in the same Work does not yet. A Lampstone beside the course does not count, and neither does a Fold lying flat. A wall knocked down in the foes' turn takes the last thing's share off the next fire: 6M falls to 3M. Temper standing to its left counts as a thing and raises it no tier. | `work.test`: every case of the proof, and the five breaks of 16.3, each on a planted copy of the Work; `first-minute.test`: on the pack's first fight, through the engine, a Cairn and a wall built to its left give it 3M a tier up, a Lampstone laid to its left as well 6M, and Swing Through before it twice that |
| 26 | A full course always leaves a way to clear a block: when no block is free, a card may be laid over a thing that stands, which goes to the discard pile. | Four things filling the meadow's four blocks: every block may be laid over, a Pick laid on the Cairn's block sends the Cairn to the discard pile and fires there; with rime on two blocks only the built blocks open; with a block free none does. The caves' first fight with the four spikes and eight more kinds, which never ended, ends inside the turn cap. | `probes-r3.test`, LN32 (2) |
| 27 | The dark hides a foe's next move and never the order of its moves (round 3, LN53; rule `light.order`). | In the Old Country with no light: a foe's intent is unread, and its plate lists its moves in order with the next one unmarked. Every foe that repeats its moves opens a fight on the first of them, in twenty fights. The lamp-eater's plate says it picks at random. | `course.test`, the module's part: in the Old Country with no light the intent is unread and the foe's content pattern lists its moves in order; every foe of the pack whose pattern repeats opens on its first move, over twenty fights; the lamp-eater picks at random; the break, a planted foe that opens on another move (16.3). The text game's part (LN67): in each Old Country fight, unlit and lit, every foe's line is followed by its moves in the content's order, the first marked next only once its intent is read, and the lamp-eater's says it picks at random; the break, a pack without `movesShown`. The plate on the fight screen is the graphics lane's (ask `T3-moves-order`) |

`noise.check` holds that no kind the noise brings has a rime intent (6.2). A4 adds one lint of its own: no foe mends
more in a turn than the place's starter can deal (the stall lint, draft-2's).

### 16.3 The deliberate breaks

T4 makes each break and shows the check that catches it. Each break's test is titled `break: ... caught by ...`. A
break the authoring types cannot say (a word that points left, a spike with a top) is planted as JSON for the check,
and as a planted copy of the Work for the examples.

| Break | Caught by | Its test |
|---|---|---|
| `noise` freezes a block when it bills | The engine's L62 comparison, which stops the step; `mechanic.contract`'s faults and its probe | `noise.test`, `pair.test` |
| `progress` counts built things standing | Promise 16's example, where a foe knocks a wall flat; `mechanic.contract`'s probe | `course.test` |
| A card that changes the card to its left | `course.check`, on a word that points left; promise 1's order example, on a Work whose "next" reaches left | `course-check.test`, `work.test` |
| A spike with a top (Temper stops at three), or marked used up | `course.check`, on a `top` or a used-up spike; promise 12's example, on a Work where Temper stops at three; later, the cap finder (DESIGN 5.5) | `course-check.test`, `work.test` |
| A spike with no ring | `course.check`: every spike carries its bill | `course-check.test` |
| A ring that is not carried to the act's count | Promise 15's example | `noise.test` |
| An arrival brought in by the Work that made its noise | Promise 8's example | `noise.test` |
| An arrival that acts the turn it comes in | The L117 example | `noise.test` |
| A block that takes only edges | `course.check`, which refuses a case's `blocks` by name (no block asks for a kind, LN3) | `course-check.test` |
| `observe` showing an unlit foe's intent | The twins test (promise 14) | `course.test` |
| A noise kind with a rime intent | `noise.check` | `noise.test` |
| A card wider than any course | `course.check` | `course-check.test` |
| A wall that leaves the course when its health is gone | Promise 18's example. A flat wall that leaves is an arm of fork `fell-turn` (`wallFlat` "leaves"), so `course.check` does not refuse it. | `work.test` |
| A dig through a wall built on the face | Promise 19's example | `work.test` |
| A hit out of the dark that passes a wall, or a Digger that shies | Promise 21's example | `course.test` |
| A first hand of three built things | Promise 20's example | `course.test` |
| Drive Home counting the fires before it; or a Lampstone beside the course; or a wall lying flat (round 3); or paying the same for every thing (round 3's twice its size a thing); or raised by Temper (round 4) | Promise 25's example, each on a planted copy of the Work | `work.test` |
| A card whose JSON names Drive Home's old operation, `follow` (renamed `hitStanding` in T4 round 3) | `course.check`, as an operation it does not know | `course-check.test` |
| A course that states no `scales`, or a statement that throws (LN57) | The gate's `mechanic.scales` | `scales.test` |
| A statement that misses Topple (as the measure's stand-in did), or states Drive Home by the fires before it | The agreement example: each card states what its course data reads | `scales.test` |
| A leaf blind to Drive Home's count (`DRIVE_TERM` 0): with a Drive Home in the deck and two things standing, the player never builds a third (round 4) | The value's example for the count's term: the third thing is built in a fight with turns left, and is not in a fight the row ends this Work | `value.test` |
| A term that counts every thing built, a Lampstone beside the course too; reads the deck's share of Drive Homes as whole; is paid over six Works whatever the fight has left; or is paid at a half or at the whole (T4 round 3's verifier: each passed every test) | The term's four examples on its position, each a row of two hits: a Lampstone in hand where the Cairn was; a deck of eighteen; the Great Tor at 40 health; the Great Tor at 28. The first three breaks are planted copies of `value.ts` | `value.test` |
| A Lampstone that keeps its block below the meadow (round 3) | Promise 5's example | `work.test` |
| A leaf that pays less for a row that hits harder (the built `value` with no cap, `STAND_CAP`; the balance read's finding 9) | The value's example on the read's trace (Hard, run seed 1000024, the Drystone Wall forged first, the Menders' Yard, Work 21; on this pack that seed's run ends at fight 17, so the test builds the state by hand, with the foes worn to under six Works left): behind a wall that holds, with Drive Home, Read the Grain, a Chisel and Swing Through in hand and four blocks free, the player lays a row that hits; and the leaf's value of a row never falls when one hit is added to it, on the trace and across the pack's twenty fights | `value.test` |
| A plate that hides the order of an unlit foe's moves, or a foe that opens on a move other than its first (round 3) | Promise 27's example | `course.test` |
| A pack that does not make the order public (no `movesShown`, LN67) | Promise 27's text-game example | `course.test` |
| `light.order` without its random pick and its lost move; `course.stands` naming a place for the Lampstone (T4 round 3's verifier) | The two rules' words, held whole | `course.test` |
| Temper raising an edge to its left (a third way left, beside a word and "next") | The left-untouched example, on a planted copy of the Work | `work.test` |
| An arrival's level that forgets the level the act's count opened the fight at | The opened-and-marked example (2.10) | `noise.test` |
| A shy the chassis never hears (round 1's stand-in `hesitate`): the night thing still acts | Promise 21's example, the back wolf's bite lost | `course.test` |
| An arrival brought in at its content's health, not its weight | Promise 9's weight example | `noise.test` |
| The pack's ore as one count, so meadow ore buys roots-metal in the Old Country | Promise 23's example by metal | `course.test` |
| The forge priced and capped by the meadow in every act, or the Old Country's stopped at lake-iron; Rubble offered | Promise 23's examples by metal; the Rubble example | `course.test`, `pack.test` |
| A card's words that stop saying what it does (Sledge's every foe, Brace's +1, Dazzle's lit, Read the Grain's and Muffle's "to the right", Topple's "to the left", a spike's per point), or read the default tuning, not the game's | The table of section 3 at stone; the variant's magnitude in a Pick's words | `course.test` |
| A light worth nothing on the meadow, ore at the meadow's price everywhere, no draw share in the ore's price, no cap on the horizon | The value's examples by term | `value.test` (moved from `course.test` in T4 round 3) |
| "Shied" said for a foe that lost no move | A False Dawn and a Lampstone in one Work | `course.test` |
| dig-price's policies that never reach the player; acts that never forge, play the unraised deck, or spend ore twice; unpaired policies; the forge's last offer taken | The examples on `playUnits` (the greedy player) and the act's record of each forge | `forks.test` |

### 16.4 Forks for T5

`bible/forks.json` holds the forks. Each has the measure that settles it, its direction, its player, its population
and its arms, written before anything is measured. None is a win rate alone. An arm's `sets` are content paths, as a
variant file writes them (core `variant.ts`), so a fork kept open becomes a variant by copying its arm's `sets`. The
probes stage runs the file's `job` (`harness/jobs/T5.job.ts`), which prints its bill first: 26 arms at 20 dev seeds,
40 for `fell-light`. The file is the source, and the table below says each fork in short.

The first arm of each fork is `as-decided`, with no `sets`. The player is the reference player: the engine's
searching player (`makeBot` `t2` at the expert's weights), whose leaf adds the modules' `value`. LN23
reshaped round 2's ten forks: F5 (the meadow), F7 and F9 are read together on the meadow, F1 and F8 gained arms, and the
switches are the modules' tuning.

| Fork | Round 2's | Its other arms | Measure | Direction | Waits on |
|---|---|---|---|---|---|
| `fell-turn` | F5 on the meadow, F7, F9; LN23 (1) | `fell-five-blocks` (`lengths` 5, 5, 6); `first-hand-one` and `first-hand-none` (`firstHand` 1, 0); `flat-wall-leaves` and `flat-wall-open` (`wallFlat`) | On the meadow's seven fights, with the bare starter and the meadow's four decks, under one leaf: (a) the share of turns where the chosen order beats an order of the same cards taken at random by 5 of Wren's health; (b) the share of turns a sequenced budget turn could stand in for, a flat wall not counted as standing; (c) the mean of free blocks at a turn's start | (a) higher, and not below round 1's 44.8% (LN23); (b) under 8% (LN20). Of the arms that hold both, the one with the highest (a). (c) is reported, not judged. | — |
| `fell-light` (its arm `lamp-free`, which T5 r1 closed it on, is every place's rule from round 3) | F8; LN23 (2) | `lamp-free` (`lampFree`: on the meadow a Lampstone holds its block only for the turn it is laid, then stands beside the course); `lit-takes-a-tier` (`litTier` 1: a hit on a lit foe fires a tier higher) | In the meadow's three several-foe fights, for the reference player held to never laying a wall and a light in one turn: health lost a fight with the deck as it is, against the same deck and draws with its Lampstone never laid, and against a Brace in the Lampstone's slot; beside each, the share of fights a light is laid in | Lower with the light than in both controls. Of those arms, the one where a light is laid most. | — |
| `spike-bill` | F1; LN23 (3) | `ring-and-a-half` (a ring is one and a half noise: noise `ring` 15); `spike-two-blocks` (`spikeWidth` 2: a spike keeps two blocks, a cost of another kind) | Over the meadow's act in order, for each spike: health lost to arrivals an act with the starter and the spike, less the same with a Pick in its place; beside it, acts cleared with the spike less with the Pick. For Struck Lode, also against its loose ore truly silent (`lodeHeard` false). | Above zero is the bill being real, and acts cleared with the spike stay at or above the Pick's. Of the arms that hold both for all four spikes, the largest bill (P1). | — |
| `walls` | F2 | `guard-first` (`wallsFirst` false) | Over the twenty fights and their place's four decks: the share of turns a wall stands; the mean turns of the mason deck's fights; the share of each deck's fights that build a wall | Walls built in more decks' fights than the mason's, with the mason's fights no longer | — |
| `won-fight` | F3 | None. Its other arm, a cleared room bringing in what the noise told, needs a core path: the chassis ends a cleared room (rule 180) before a module can bring an arrival in. | Over the twenty fights: the share of digs made on the turn that wins the fight; health lost to arrivals for each ore dug | Fewer digs on a winning turn, while a fight with a spike standing can still end | A core path for its other arm |
| `seam-pay` | F4 | `pays-whole` (`seamPays` "whole") | Over the twenty fights: the share of fights the seam is dug in part, whole, and not at all | A middle share for each: a dig that is sometimes right | — |
| `course-length` | F5 in the caves and the Old Country | `four-four-five` (`lengths`), with the caves' and the Old Country's foes at draft-1's size beside it, as the simulation's `foeScale` plays them on four and five blocks (`sizeSets` in `content/foes.ts` gives the content paths; a test holds every arm's foes to the size its lengths give). Round 2's three-four-five is four-four-five on these fights, and the meadow's length is `fell-turn`'s, so it has no arm. | By place, on the caves' seven and the Old Country's six fights: the share of turns a sequenced budget turn could stand in for; the share where the chosen order beats a random order by 5 of Wren's health; the cards drawn a turn; the share of turns the row is within 5 health of the best row a beam four times as wide finds | Lower on the first, higher on the second, with no more cards a turn than the screen holds (ask `T3-course-screen-r2`) and the beam's share not falling | — |
| `draw` | F6 | `fixed-five` (`draw` "fixed") | At every course length the fights reach: the share of turns the blocks bind (every free block filled, cards left in hand) against the share the hand runs short | Blocks bind in most turns at every length | — |
| `dig-price` | F10 | `forge-dearer` and `forge-cheaper` (`forgeOre` 6, 9, 12 and 3, 4, 6); `act-step-eight` and `act-step-sixteen` (noise `actStep` 8, 16) | Each act in order, with health and the act's count carried and the forge between fights: the share of the act's seam ore the best of four policies takes (the reference player with ore at none, half, as `value` prices it, and twice), and the acts it clears against the policy that prices ore at nothing (`ore-none`, which still digs where a dig is the best hit left), with the tiers forged an act beside both | A share strictly between none and all in every act | — |

## 17. What `plan.ts` holds

T4 wrote the plan as data: `yard/games/delve/bible/plan.ts`, whose export `plan` is a `Plan`
(`yard/harness/checks/types.ts`). It is the one place the checks read the game's plan (`planPath` in
`yard/harness/cmd/check.ts`), and `mechanic.contract` reads it beside the two modules. That file is the source. This
table says where each part of the plan is.

| Part | Where |
|---|---|
| The modules | `plan.mechanics`: `course` (defining) and `noise` (risk). `secondWay: false` is the `course` module's own member. |
| Growth systems | `plan.growth`: the five of section 7. The fourth, what stands, names the starter's hit that grows with each thing standing (round 4). |
| Archetypes | `plan.archetypes`: `edge`, `mason`, `lamplight`, `lode`. A card's archetype is its `mech.course.arch`: core's `Archetype` names only the first game's. |
| The hub's places | `plan.hub`: the bunk, the forge, Tansy at the door, the thing built on the house (the house's services, story 6.2; T4 round 3). The forge's price is `forgeOre` in the course's tuning. |
| Promises | `plan.promises`: the 27 of 16.2, from `PROMISES` (promise N is `PROMISES[N - 1]`). T4 round 3 wrote round 3's and round 4's: 5, 14, 17 and 25 rewritten, and 27 added. |
| Counts | `plan.counts`: three acts, three places, the people and the bosses as `bible/story.ts` names them, four archetypes, four spikes, one seam a fight, and the promises' count, `PROMISES.length` (27). The pool's, the relics' and the encounters' counts are the harness's content plan (`content.counts` in `yard/harness/targets.ts`). A3 writes the game's into the plan when it writes the pool. |
| Spikes | Not a field of `Plan`. The four are the cards of kind `spike` in `mechanics/course/kinds.ts`, each with its archetype. |
| The risk resource | Not a field. Noise, its marks, the noise level and the act's count are `noise`'s state (6.2). |
| Damage channels and statuses | Not fields. The channels (tools, walls, light, ore) are read from the cards' ops. The pack's statuses are `rise` and `ravenous`. Guard is the chassis's Block; Stone and Shy are its Hesitate; Rime and Lit are the course's state. |

No identifier carries the title or the hook (LN12): the modules are `course` and `noise`.

## 18. Decided in this seat

Each can be undone. Section 15 holds the seven that answer a judge. Round 1's choices that still stand are in
`results/T3/r1/p0/synthesis.md` in the run.

### Round 4's

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Drive Home's count rises: 1, 3, 6, 10 times M, never under M | M and M a thing, with the meadow sized for it (the referee's candidate); doubled after the first; M and 2M a thing after the first | 13.13: each reads arranged. M a thing is the card cut down (6.81 with its best partners against 15.50; 7M at six things against 21M), and LN58 and L133 speak against that. Doubling breaks Act 1 further (57.0%) | The patch's `driveShape` and `drivePer` play each |
| Drive Home is no edge: Temper does not raise it | Keep it an edge | 13.13: as an edge Temper names it as its partner, the measure joins the two, and no arranged route is left. Temper alone reads 8.07 where it read 14.99 | The patch's `driveEdge` true |
| A spike standing is counted | Leave spikes out of the count | 13.13: no reading moved. One rule for every thing that stands | The patch's `driveSpikes` false |
| The meadow's foes are sized with the rule: but the boss at their place's health and hits 1.15; the Tor at 0.95 of its health, hits 1.25 | T5 round 3's sizes; seventeen other sizes, eight of them in 13.13 | 13.13: at T5's sizes the strong player's Act 1 falls to 81.0% and the shipped expert's to 13.4% (LN43). As decided: 98.2% of the 500 confirm runs the Tor was sized on, against 99.4%; on 1,000 confirm seeds not used to size it, 97.7% against 98.9%, about a point harder, at the Ice Cave. T5 round 6 (LN65): the Thaw at 0.9 of its health, 98.7% against 98.1% on 4,000 unseen confirm seeds | `FELL_SIZE` as T5 left it; the patch's `T3R4_FELL` plays any size |
| The reference player's `value` gets a term for Drive Home's count, at a quarter weight | No term (the pilot finds no partner but Cairns); a half; the whole | 13.13: at a quarter Hones read over the line and walls on it, and the first minute and the shipped players' Act 1 hold; at the whole the expert's Act 1 reads 42.2% | The patch's `driveLeaf`. A2 fits the leaf |
| The first hand stays at two built things | Every built thing the deck holds, below the meadow | 13.13: it puts the bare starter at 63.0% and a drafted Cairn at 74.0%, and round 3's reason against it is gone. Not taken because LN62 holds the round to the findings and LN45 (2) gives A4 the choice | The patch's `firstHandBy` [2, 9, 9] |
| "More than one arranged route" is answered as far as Drive Home goes: one route by the tool's count, with partners of three kinds (Cairns over the line; Hones over it only with the leaf's term; walls on it, which the tool reads self-starting) | Change Temper's or another spike's count in this round, so the tool counts two | LN62: nothing else changes. LN44 places the two more routes at A3, and the referee's reading 9 left the spikes there | Send the spikes' counts to this stage |
| A prop is made from stone | Wood (the story's section 12) | The story's 6.2 makes props from stone and its pack (6.3) carries no wood | Give the pack wood in the story, and 4.1 and 4.2 their wood back |
| The text game's foe line is asked of the harness (`T3-text-moves`), and 16.2 says promise 27 is proved in the module only until then | One of the two | Finding 4 offers either. T4's examples and the lookers read the text game | Decline the ask |
| Measured in a scratch copy again, with two switches read from the environment | A `--set` on the routes tool | The tool is the harness's, and it takes no set | `synthesis/r4/run.sh` |

### Round 3's

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Drive Home counts the things standing on the course, 2M each (round 4 changed the 2M: above) | The read's change 1 (the edges fired before it); one M a thing; things to its left; the cards and things that raise it | 13.12: it alone keeps the strong player's Act 1 and wins (99.5%, 69.0% against 98.0%, 63.5%), holds the first minute's two lines (45.3%, 2.4%), costs a block a count (P1) and is fed by no card laid before it (LN44) | The patch's `driveCounts` (`fires`, `edges`, `built`, `raisers`), `drivePer` and `driveBase` play each alternative. One M a thing is the one to take if A3 sizes the meadow again |
| A Lampstone beside the course is not counted | Count it | 13.12: 69.5% against 69.0%, the same order line. A count that holds no block is free | The patch's `driveBeside` |
| Drive Home keeps its name | *Crosscut*, the story's offer | The owner names the card by it; code and pictures name it; the story says "kept until the mechanic stage changes its rule", and leaves the name to this stage | Rename it with the rest in T4's round |
| The starter keeps its ten cards | Swap a card for a fourth built thing | The starter already holds the things the scaler counts (two that stay, and the Lampstone for the Work it is laid), and four blocks cannot hold more with a row | A3 sets the starter |
| A Lampstone leaves its block after its Work in every place | The meadow only (as built) | 13.12: laid in 96.0% of the Old Country's fights against 25.4%, and in 80.2% of the caves' against 58.4%; health a fight not worse. The read: laid in at most 1.2% by any player, and by the owner twice in 40 Works | `lampFree` asking the place again (the patch's `lampFreeAll` false) |
| The dark never hides the order of a foe's moves | Show every foe's first move as well (the read's change 3) | The read's check: a foe that repeats its moves opens on its first, so the listed order answers the first turn; showing the move too takes away what a counting player reads | Drop rule `light.order`; or A1 adds the first move shown |
| The first hand stays at two built things in every place | Three below the meadow; a wall dealt first below the meadow | 13.12: three deals the bare starter its whole count (89.0% of Hard runs won with no card taken); a wall first moves Hard by about 14 points, and LN45 (2) gives A4 the choice between the opening hand and the fights' first moves | The patch's `firstHandBy` and `firstWallFrom`; A2 and A4 hold the numbers |
| Round 3 is measured on the built module and not in `sim.ts` | Port the Cairn, Drive Home and the snap into the simulation | The simulation is two stages behind the module, and the question is about a card only the module has. The read's own tool was there to use | `synthesis/r3/run.sh` |
| The strong player's leaf is mended for every measure | Measure with the read's player as it stands | 13.12: as built the mend moves nothing (64.0%, 63.5%); without it a light that stands stalls 40 runs of 200 and a drafted wall reads as a trap | The patch's `standCap` 0 |
| Nothing of the module or the pack is changed by this stage | Build the rule here | The stage's work is the document; T4 builds and proves it, and the lane's whole loop stays as T5 left it | T4's next round |

### Round 2's

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A wall at no health lies flat and keeps its block | It leaves the course (round 1); or its block may be laid over | 13.2: the wall that leaves left nothing built in about 12% of the meadow's turns after every other change; laid over, the count leaned on flat walls (13.10) | Fork F9; `--set wallKeeps=false` or `wallOpen=true` |
| A fight's first hand holds up to two built things | None (round 1); one; all | 13.2: without it a player who does not dig reads 11% to 17%; with it 0.0% and 5.5% | Fork F7; `--set setFirst=0` |
| The starter's third Brace is a Lampstone | Round 1's starter; a Hone; a second wall | 13.2 and 13.10: a Hone is not laid at stone; two walls double the meadow's fights | A3 sets the starter; `--set starter=...` |
| On the meadow an unlit foe's hits pass Guard, and a night thing shies from a light | Unread intents only (round 1); a light that weakens what it lights (the caves' rule again); reach by light | 13.5: the dark cost 1.7 health a several-foe fight and now costs 5.5; a light is laid in 15.8% of them against 0.8% | Fork F8; `--set fellDark=unread;fellLight=read` |
| The course is four, five, six blocks | Four, four, five (round 1) | 13.6: 97.5% won against 97.0%; order worth health in the caves in 74.1% of turns against 58.9%; the beam finds the row in 83.9% of turns against 88.1% | Fork F5; `--set saltCourse=4;hallCourse=5` |
| The caves' and the Old Country's foes are resized for the longer course (1.25 of their health, 1.2 of their hits) | Leave them | Round 1 did the same for the meadow on four blocks; unresized, every deck won every fight of both places at 6 seeds | `--set resize=false` |
| A spike's ring is carried to the act's count; one noise a Work | Its own fight only (round 1); two a Work; its number | 13.3: the loudest of five settings at which no deck does worse with its spike than without | Fork F1; `--mode bill` reads all five |
| Struck Lode's ring is its ore: one noise a Work | Its number (round 1); a ring and its ore both heard | 13.3: its deck cleared 25% of the caves' acts by its number, 0% at two a Work, 80% at one | `--set lodeNoise=count` or `ore` |
| The forge's draft price is a plain seam's ore for a tier; the act's count steps every twelve noise | Dearer or cheaper; round 1's six | 13.4: at these two numbers no act's best player is the one that takes no ore, and in the caves and the Old Country it is not the one that takes all | Fork F10; `--set forgeCost=...;actStep=...` |
| The ladder's top is 24 and the dig column is 1, 2, 3, 4, 7 | 20, and 1, 1, 2, 3, 5 (round 1) | LN20 (7) asks for the jump. The dig column was changed so that the dig's price is its noise and not four fires of a Pick; it was not measured apart from the rest | A3 sets both; `--set top=20;dig=1,1,2,3,5` |
| The meadow's mason holds one wall fewer and a second Topple | Round 1's two walls and one Topple | With walls that keep their block it cleared half its meadow acts on three walls, and two thirds to five sixths on two | A3 writes the decks |
| The simulation's leaf was mended in two places, and holds the cap of eight | Leave round 1's | 13.1: it held damage back with a spike standing; a course reached nine | `--set leafR2=false;cap=99` |
| Round 1's outputs are kept beside round 2's, and `--r1` plays round 1 | Overwrite them | The brief asks for the numbers beside the last round's | — |
| The stricter count of 13.2 is reported and not taken as the measure | Take it as the line | LN20 names the referee's count, and a flat wall holds its block and fires at that Work | Read 13.2's bullet on the stricter count as the result: the meadow then owes a thing that stays standing |

## 19. Open, worst first

### From round 4

1. **The routes measure counts one arranged route, where LN62 asks for more than one** (8, 13.13). Drive Home is
   arranged and its own route at the tool's own seed. Cairns take it over the line, Hones only with the leaf's term,
   and walls leave it on the line, where the tool reads it self-starting. Among filler it reads self-starting at four
   of the tool's seeds 1 to 12 (13.13; A3's, LN63). Temper and the other three spikes still read the Works that pass
   and start by themselves, so the pool has no second arranged route. LN44 places the two more routes at A3, and LN62
   lets this round change nothing else.
2. **Hard is harder for the best play.** The bare starter wins 34.0% of 500 confirm runs against 68.6% as built,
   and the best drafted deck 62.2% against 77.8%. The first hand that holds every built thing below the meadow reads
   63.0% and 74.0% to 77.0% on the dev pool (13.13). A2 tunes Hard after it (LN52), and A4 chooses (LN45 (2)).
3. **Drive Home still deals about 61% of the strong player's damage** (65% as built), and the best lift a drafted
   card gives is a card that guards. Whether the card now feels arranged is the owner's to say: no person has played
   it.
4. **The order line's margin is the mended leaf's** (13.13). With the leaf T4 builds it reads 46.2%, 46.9% and 45.9%
   on three pools. With the leaf as built it reads 45.3%, 44.8% and 43.7%, 44.1% over the three, under the line of
   44.8%. T4 round 3 built the leaf (6.1). T5 round 6 read the line on confirm seeds 100 to 299 with the leaf as T4
   built it (LN65): 45.9% on Hard and 49.1% at Regular. It holds, and the first foes stay as they are.
5. **Act 1 was about a point harder for the strong player on seeds not used to size it** (T5 round 6 sized the Ice
   Cave: the Thaw at 0.9 of its health, 98.7% against 98.1% on 4,000 unseen confirm seeds, 13.13), and 8 and 12 points easier
   for the shipped newcomer and expert (63.0% and 69.8% against 54.6% and 58.2%). On the 500 confirm seeds the Tor
   was sized on the strong player clears it in 98.2% against 99.4%. On 1,000 confirm seeds not used (500 to 1499) it
   clears it in 97.7% against 98.9%, 19 seeds lost and 7 gained, most of the losses at the Ice Cave (13.13). A3 sizes
   the meadow for the shipped players.
6. **A light in the Old Country is laid and buys nothing measured**, under either leaf (13.12). Whether its dark
   should cost something a light answers is the referee's reading 5.
7. **`light.order` and the Lampstone beside the row are on no screen and in no line of the text game** (asks
   `T3-moves-order`, `T3-lamp-beside`, `T3-text-moves`). T4 round 3 put the order in the text game (content
   `movesShown`, LN67); the plate and the Lampstone beside the row still wait on `T3-moves-order` and
   `T3-lamp-beside`.
8. **The story's section 12 still makes a prop from wood**, and its pack holds none. The mechanic follows the
   story's 6.2. The story owes the line.

### From round 3

*As round 3 left them. Round 4 answers 2 and 8, and reads 3, 4 and 6 again (above); 1, 5, 7, 9, 10 and 11 stand.
T4 round 3 built 1's mend (6.1, `STAND_CAP` in `mechanics/course/value.ts`).*

1. **The reference player cannot be read under round 3's rules until `value` is mended** (6.1, 11, 13.12). With a
   light standing in every fight below the meadow, the built leaf stalls the strong player in 38 runs of 200 and it
   wins 46.0% where the mended one wins 65.5%. T4 mends it first. Every gate after it reads that player.
2. **The bare starter still wins Hard about two runs in three with no card taken** (66.4% [62.1, 70.4] on 500
   confirm seeds). The starter holds the built things the scaler counts (two that stay), so the rule changed what the height
   comes from and not how high the bare starter gets. Three drafted decks beat it by 6 to 11 points. How hard Hard is
   against a player who drafts is A2's and A3's, and LN56 says which player.
3. **The first minute's order line holds by half a point on Hard** (45.3% against a line of 44.8%; 47.9% as built),
   and the first fight with the bare starter fell from 45.9% to 33.7%. T7's slice opens on that fight. If T4's build
   reads under the line, the measured ways up are in 13.12: the mended leaf reads 47.9%, and 3M a thing reads 48.2%
   at 19 points of Hard. The cheaper way is A3's: first foes that ask for an order (LN27's own words).
4. **Act 1 is 8 to 10 points easier for the shipped newcomer and expert** (64.6% and 66.0% cleared against 54.6% and
   58.2%). The owner called Act 1's curve right as it stands (LN43). It is not harder for one who knows the game.
   A3 sizes the meadow's foes against it.
5. **The first Work is not answered** (LN52, not taken; 2.12). 60% of the health the owner lost came there. Two
   forms are measured in 13.12 for A2 and A4: a wall dealt first below the meadow (about 14 points of Hard) and three
   built things (about 20, and the bare starter's whole count).
6. **A light in the Old Country is laid, and is not shown to pay a player who counts** (13.12). The read's seat that
   does not count is the evidence that it pays a person. Rule `light.order` is unbuilt and unread by a person.
7. **The owner's own line is not measured** (a wide row, Temper and Struck Lode behind Drive Home). Under the rule a
   prop feeds Drive Home only when something is built on its block, which is what LN44 asked. No player here can
   play that deck (LN58): A3 shows it by whole runs of a player that can.
8. **Drive Home's share of the damage dealt was not read** under the rule (the read: about 70% of the owner's).
9. **LN44's two more routes are not written.** A3 raises them, each with partners of its own.
10. **Two places where this file disagrees with itself, or with the pack, are not touched**: a prop offered on the
    meadow (section 3 against 13.6; ask `T7-prop-on-fell`), and the forge working a second piece in one visit (4.2
    against the module; ask `T7-forge-one-piece`). LN38 and LN40 place them at A1.
11. **`sim.ts` is two stages behind the module** and was not brought up to it. Sections 13.1 to 13.11 are a record of
    round 2's rules.

### From round 2 and the stages after it, as they stood

1. **The contract is built and wired.** X4 and X4b (`yard/packages/core/src/mechanic.ts`;
   `docs/yard/harness/X4-contract.md`) are on the trunk, and both modules state every member delve leans on (16.1).
   With the modules' value at the leaf the reference player digs: at dev seed 0 it touched the seam in 52.5% of
   `seam-pay`'s 80 fights (23.75% in part, 28.75% whole), against 12.5% before. The forks are measured on that player.
   What the contract still lacks: a count of a card's tier for core's operations (the course needs none), an
   operation that mends an enemy (promise 17's bucket, the pack's dew, waits on it: ask `T4-mend-enemy`), and a core path for
   `won-fight`'s other arm (ask `T4-won-fight`). The text game marks every stone card "+", because core calls any tier
   above wood upgraded (ask `T4-tier-word`).
2. **A light on the meadow is laid, and is not shown to pay** (13.5). The dark has a cost and a light is laid in a real
   share of several-foe fights. Against the same deck with the Lampstone never laid, laying it is about even for a
   player who does not dig (3 against 3.4 health against three wolves) and worse for the simulation's
   digger (16.8 against 9.4). Part of that is this file's player, which builds a wall and a light in one
   turn. Part may be the rule: a light holds a block for a fight that lasts four turns. Fork `fell-light` (F8)
   measures two bolder arms against two controls on the real module (16.4).
3. **By the stricter count the meadow's walls lie flat** (13.2). The referee's count is under LN20's line. Counting a
   flat wall as not standing it is 30.4% for the starter. Nothing on the meadow stays standing through a hit of
   eighteen. LN23 (1) takes the stricter count as the line: fork `fell-turn` measures it on the real module, beside
   the order share, against a five-block meadow, a first hand of one or none, and a flat wall that leaves or is open.
4. **A spike's bill is still the smaller half** (13.3). Carried to the act's count it is paid and it is not a trap,
   and it is about a noise level at the act's boss and a few health. Twice as loud costs two decks their acts. So the
   noise has little room between too quiet and a trap. Fork `spike-bill` (LN23 (3)) measures a setting between,
   one and a half noise a Work, and a cost of another kind: a spike that keeps two blocks.
5. **The caves asks for more than the meadow's forge gives, and the Lode deck is too weak in the Old Country** (13.4). The
   meadow's players forge 1.61 to 5.43 tiers, and a deck with six cards forged clears 57.5% of the
   caves' acts against 93.8% with all. So the dig on the meadow is under-priced by the next act and nearly
   every ore is worth taking. The Lode deck clears 5% of the Old Country's acts with its spike. A3 and A4.
6. **The decks are past the foes in the caves and the Old Country.** The searching player wins 97.3% overall, above the
   line `verdict.blind` sets, so no win rate here measures balance. The meadow is no longer won every time
   (95.2%), which is why its starter arms can now show a spike winning a fight.
7. **A prop has no cost** (13.6). It is laid in nine fights of ten, and in the Old Country it takes the course to the cap of
   eight in 54.6% of fights, with ten cards drawn. A3 prices it; the graphics lane measures the screen
   (`T3-course-screen-r2`).
8. **No run puts the five drafts, or the course and Dusk, on the same fights** (LN19; the referee's reading 7).
   "The other way" says what a round on Dusk would owe.
9. **Temper is the steepest spike.** In the example a stone Pick hits for 44 on turn 5. A tier past the top adds 10,
   and nothing caps it. A3 and A6 own the number.
10. **The screen is not drawn** with the course on it (`T3-course-screen`, `T3-course-screen-r2`).
11. **Not simulated:** rewards, keepsakes, the house, the run layer, and a deck carried across a seam.
12. **"The lampstone lantern"** (4.3) sits beside As We Descend's Lantern on the list, as two referees noted. The
    name is the story's.
