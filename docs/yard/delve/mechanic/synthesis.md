# The course: delve's mechanic, decided

Stage T3 (mechanic) of *The Buried Sun* (working id `delve`), round 2, the revise, 2026-12-08. Round 1's synthesis
stands as the base, by the maintainer's judgment of it (LN20): the course, built from five drafts (`draft-1.md` to
`draft-4.md`, `draft-codex.md` beside this file) and three judges. This round changes what that judgment, the
referee's findings and the stage's verdict name, and nothing else. Each change is measured in the simulation
(`synthesis/sim.ts`, section 13) and reported beside the last round's number.

Section 14 says what was taken from each draft. Section 15 says where the judges disagreed and how to overrule.
"The other way" keeps Dusk, the alternative the theme stop names.

Stage T4 read sections 6, 16, 17 and 19 against the contract as built and wrote them in its names (LN23 (4)), and
corrected the words the T3 referee's finding 5 names (LN23 (5)). Every rule and number is round 2's, with two layers on
top, each marked where it lands:

- **The forks T5 round 1 closed** (`yard/games/delve/bible/forks.json`, `settled`): a drystone wall at no health goes to
  the discard pile (fell-turn); a hit on Wren meets her Guard first, then her walls (walls); on the Fell a Lampstone
  keeps its block only for the Work it is laid, then stands beside the course and still lights (fell-light); a tier at
  the forge costs 3, 4 or 6 ore of the place's metal (dig-price).
- **The Fell's first minute, T5 round 2** (LN27): the starter holds a Cairn and Drive Home where its two Braces were,
  and a wolf struck in the open snaps back. Fork fell-turn's two lines hold on the real module: order beats a random
  order in 46.8% of the Fell's turns, and a budget turn could stand in for 3.4% (the run's `results/T5/r2/p0/fixer.md`).

Every number of a card, a foe or a tier in this file is a draft number, set so the simulation's players spread. A3,
A4 and A6 set the game's. No target's number is written here: targets live in `yard/harness/targets.ts`.

## On one page

- **What is scarce.** Room on the course, a row of blocks: four on the Fell, five in the Salt, six in the Noon Hall.
  Wren draws two more cards than the course has blocks, every thing she builds keeps its block for the fight, and a
  card is worth what its place in the row lets it do.
- **The turn.** Draw. Lay cards into the free blocks, in the order you choose; a card takes as many blocks as its
  width. Press **Work**: the row fires once, left to right, and a card changes the cards to its right. Then the foes
  act on what they showed.
- **What stays.** A built thing (a drystone wall, a cairn, a hone) stands in its block for the fight and fires at
  every Work. A drystone wall knocked to no health goes to the discard pile and frees its block (T5 r1). On the Fell a
  lampstone stands beside the course after the Work it is laid (T5 r1). When nothing is left free, a card may be laid
  over a thing that stands, which goes to the discard pile (T5 r3). Every fight's first hand holds two built things,
  so every fight opens on what to build and where.
- **The spike.** Each archetype has one card that stands, fires at every Work with no further act, and adds one to
  its own number with no top. It also **rings** at every Work, and the ring goes on to the act's count.
- **The dig.** The last block faces the fight's ore seam. A pick laid there digs instead of hitting. Ore goes to the
  pack, is never taken back, and buys tiers at the forge. Digging is heard.
- **The noise** is the risk module. It counts what was heard, shows what the next mark would wake before you commit,
  tells an arrival at the next turn's start and brings it in around a turn later. Each arrival of a fight is heavier
  than the last. What was dug and what was rung is billed in the act's later fights too. It never touches the course.
- **The dark.** Each place's dark does one thing and a light answers it. On the Fell a foe behind the front strikes
  past Guard, and a night thing shies from a light set down.
- **The ladder.** Keld raises a card a tier with ore: slate, bluesilver, salt-iron, roots-metal. The last step is a
  jump: twice the tier before. Position raises tiers inside a fight too, so a forged card and a well-laid row multiply.
- **How it differs.** There is no energy and no card is played alone. A turn is one arrangement, worked at once.

## What round 2 changed

Each row is one thing the maintainer's judgment of round 1 asked for (LN20), what was changed for it, and its measure
beside the last round's. The sections named hold the rule and the numbers.

| LN20 | What changed | Measured: round 1, then round 2 | Where |
|---|---|---|---|
| (1) The first minute | The starter's third Brace is a Lampstone. A wall knocked flat keeps its block and stands again. A fight's first hand holds two built things. | The share of the Fell's turns a sequenced budget turn could stand in for, the referee's count and player: the starter 18.9% then **1.4%**; the Fell's four decks 16.3% then **2.8%**. First turns that build: 52% then 87%. For a player who never digs: 0.0% and 5.5%. Counting a flat wall as not standing: 30.4% and 28.3%, which is said plainly in 13.2. | 2.5, 2.12, 3, 13.2 |
| (2) The row grows | Four, five, six blocks by place, where round 1 had four, four, five. The Fell holds no prop. | Won by the searching player: 97.0% then 97.5%. Order worth 5 health in the Salt: 58.9% then 74.1%. The beam finds a row within 5 health of the best: 88.1% then 83.9% of turns. A prop on the Fell: 88.1% of fights won without it, 100.0% with. | 2.1, 7, 13.6 |
| (3) A spike's own bill | A spike's ring goes on to the act's count. Struck Lode's ring is its ore falling: one noise a Work, not its number. Every spike's upside is as it was. | Health an act the ring woke, over a silent spike, for the three quiet spikes: -1.0 to +1.1 then +0.0 to +3.4, and the act's boss fought at noise level 2.15 to 3.75 against 1.43 to 2.75 without the spike. At two noise a Work two decks lose acts to their own spike. The Lode deck with its spike in the Salt: 25% of acts then 80% (40% with a Pick). | 2.10, 8, 13.3 |
| (4) The dig's payoff | The forge is played in the act in order: a plain seam's ore for one tier. The dig column takes a plain seam in two fires. The act's count steps every twelve noise. | The Fell's digger with no forge clears 12.5% of acts; with it 41.3%; never digging 86.3%. A deck that arrives in the Salt with nothing forged clears 8.8% of its acts; with every card forged, 93.8%. Across the two acts every digging player beats the one that never digs (0.11 to 0.16 against 0.08). **The best takes 89% of the Fell's ore (44% to 94% is inside the noise), 66% of the Salt's and 61% of the Hall's, and leaves the rest when hurt.** | 2.7, 4.2, 13.4 |
| (5) Light on the Fell | A hit out of the Fell's dark passes Guard. A night thing in the dark shies from a light set down and loses its next move. | What the dark costs the starter in a several-foe fight, with a dark that only hides intents and then as decided: 1.7 health then 5.5. A light laid by the searching player: 0.8% of those fights then **15.8%** (42.5% against three wolves; 21.7% to 31.7% with the Fell's decks). Whether laying it pays is not shown: 13.5. | 2.8, 2.11, 13.5 |
| (6) Findings 4 to 7 | Three open rules written and promised (a thing on the face, Struck Lode's ore, a wall fired twice). The probes carry their comparator and unit, with a fairer reading beside each. `noise` has its `check`, `tuning` and `rules`. Glare is Dazzle, Ring the Vein is Burst the Vein, Hungry is Ravenous, and the story says "a hone". | Order beats a random order of the same cards by 5 health: 31.6%, 66.1%, 86.8% of turns by place, beside 47.3%, 74.3%, 89.8% against the worst order. | 3, 6.2, 13.7, 16.2 |
| (7) The ladder's last step | Roots-metal is 24, not 20. | The step from salt-iron: 1.67 times then 2 times, where each step before it is 1.5 to 1.67. | 2.7 |
| (8) The three limits | Each kept with its job and number for A3, and the cost looked for in its place. | The cap of eight: 54.6% of the Hall's fights end at it. Struck Lode's one ore a Work: without it, 65 ore a fight against 17. One arrival a Work: a limit on the bill. | 8.1 |
| The contract's eight | Section 6.4 gave each its smallest signature for X4's builder. It now gives each as built. | Round 2's three new rules fit inside three of the eight. | 6.4 |

Two defects of round 1's simulation were found and mended, and both moved numbers: its leaf held damage back while a
spike stood, and it did not hold the cap of eight (13.1).

## The other way: Dusk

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
four blocks on the Fell, five in the Salt, six in the Noon Hall, so the row grows at each seam between acts (13.6).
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

A card may read what stands to its left (Topple throws down the walls to its left; Drive Home hits once more for each
fire before it this Work, T5 r2). No card changes a card to its left. "Fires twice" means the whole card happens twice
in its block before the Work moves on.

### 2.5 Built things

A card that **stands** is built when the Work reaches it. It keeps its block for the rest of the fight, and its block
cannot be laid in unless the course is full (2.2). It fires at every Work. Every built thing stands until the fight ends: a lampstone, a hone, a
cairn, a spike. A drystone wall whose health is gone goes to the discard pile and frees its block (fork fell-turn, T5
r1); Topple throws one down for its health. A spike that is a wall (Raise the Fold) whose health is gone **lies flat**:
it takes no hits, it still keeps its block, and it mends at the next Work and stands again. On the Fell a lampstone
keeps its block only for the Work it is laid, then stands beside the course and still lights (fork fell-light, T5 r1).

Round 1 took a broken wall off the course. With that rule nothing stood in a fifth of the Fell's turns (13.2).

### 2.6 Used up

A used-up card leaves the fight when it fires. A prop and a pail of daylight are used up.

### 2.7 Tiers

Every card has a tier, its material. Its numbers come from its tier.

| Tier | Magnitude M | Step in M | Dig D |
|---|---|---|---|
| bare | 3 | | 1 |
| slate | 5 | 1.67 times | 2 |
| bluesilver | 8 | 1.6 times | 3 |
| salt-iron | 12 | 1.5 times | 4 |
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
(their hits strike walls twice as hard) and some **reach** (their hits pass the walls). A hit out of the Fell's dark
passes Guard (2.11). Wren's hits strike the **front** foe unless the card says otherwise. Some foes leave **rime**:
the rightmost free blocks are frozen through her next turn.

**A snap** (T5 r2; T5 r3 promise 24). A foe that snaps (the Fell's wolves and the Great Tor), struck by a card laid
this Work while no wall stands on the course, snaps back at Wren at once for its number. The snap meets her Guard, even
from the dark, and its Rise does not add to it. A wall laid to the left of the hits stands before they land, so it
turns every snap. A foe the hit fells or turns to stone does not snap, and neither does one struck by a thing that
stood before this Work: the snap asks for the order of the row laid. Light the Room and Struck Lode, standing, strike
every foe at every Work; when that drew a snap from each, their decks cleared 1 Fell act in 20 (T5 r3).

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
| The Fell | bluesilver | 4 |
| The Salt | salt-iron | 6 |
| The Noon Hall (the Roots) | roots-metal | 8 |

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
  (2.11). On the Fell it comes in behind the front, so it comes in unread unless a light stands. In the Noon Hall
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

Each place's dark does one thing (story 5.3), and a light set down answers it. A lampstone standing in the course
lights every foe.

| Place | The dark here | Unlit | Lit |
|---|---|---|---|
| The Fell | the night that stayed | The front foe stands in the splinter's light. Every foe behind it **strikes unseen**: it shows an unread intent (a dashed stamp), and its hits pass Wren's Guard. Walls still stand in the way. | Its intent shows and Guard meets its hits. A **night thing** standing in the dark when a light is first set down, or coming in to a standing light, **shies**: it loses its next move. Each shies once. |
| The Salt | the road's dark | the old sea's things are **Ravenous**: each hit deals more | a thing a light falls on goes back to sleep: not Ravenous |
| The Noon Hall | the glare: nothing casts a shadow | no foe's intent shows | its intent shows |

**Night things** are what the dark woke: the Fell's risen stones, wolves, bears and ice-cave things, and the Salt's
old sea things. Stowe's people, his tenders and the heat-hungry are not. A pail of daylight turns only night things
to stone, only night things go Ravenous, and only night things shy.

Round 1's dark on the Fell hid intents and did no more. It cost about one health a fight and nobody laid a light
against it. What the dark costs now and how often a light is laid are in 13.5.

### 2.12 The draw

At the start of each turn Wren draws two more cards than the course has blocks. When the draw pile runs out, the
discard pile is shuffled in. Nothing stays in the hand between turns.

**The first hand.** A fight's first hand holds Wren's built things first: up to two of the cards that stand are
drawn before the rest, in the order the shuffle gave them. A spike stands, so it counts as one of them (section 8). So every fight opens on the course's own question: what
to build, and where it will stand for the fight.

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
| Lampstone | 1 | stands | Every foe is lit. On the Fell a night thing in the dark loses its next move when this light first reaches it, and after this Work the Lampstone moves off the course and keeps shining beside it. |
| Cairn | 1 | stands | Every card to its right gains a tier. (T5 r2, the starter's.) |
| Drive Home | 1 | edge | Hit M, plus M for each card or built thing that fired before it this Work (a card that fires twice counts twice). (T5 r2, the starter's; its words counted cards until T5 r3.) |
| Hone | 1 | stands | The next card gains a tier. |
| Topple | 1 | move | Throw down every drystone wall to the left: hit the front foe for their health. They go to the discard pile and their blocks are free. |
| Dazzle | 1 | move | Hit every lit foe M+1. |
| Pail of Daylight | 1 | move, used up | Every night thing turns to stone for a turn (it loses its next move) and takes 10. |
| Muffle | 1 | move | Digs to the right make no noise this Work. |
| Burst the Vein | 1 | move | Hit every foe 1 for each ore dug this fight. |
| Temper | 1 | spike, stands | At each Work: Temper +1. Every edge to its right (a Pick, Mattock, Sledge, Chisel or Drive Home, named so on the card) fires that many tiers higher. Rings. |
| Raise the Fold | 1 | spike, stands | Stands as a wall with health 2M. At each Work: Fold +1; every wall mends 4 more for each point of Fold and hits the front foe for what it mends. Rings. |
| Light the Room | 1 | spike, stands | Every foe is lit. At each Work: Shine +1, and every foe takes 5 for each point of Shine. Rings. |
| Struck Lode | 1 | spike, stands | At each Work: Lode +1; every foe takes 3 for each point of Lode, and it shakes one ore loose, Wren's when the fight is won. While it stands, every ore dug from the seam also hits every foe for 3. Its ring is that ore falling. |

Three rules the first round's text left open, now written (the referee's finding 4):

- **A thing on the last block** covers the face (2.9).
- **Struck Lode's ore** is ore dug, though not the seam's. It is heard as ore is (one noise, which a Muffle to its
  left quiets), and that noise is the spike's ring: it makes no other. It goes on to the act's count, and Burst the
  Vein counts it. It is not the seam's ore, so `progress` (6.1) does not read it.
- **A wall fired twice in the Work it is built** stands on the first fire and mends on the second.

Three names changed, each for a word that meant two things (finding 7). The card Glare is **Dazzle**: "the glare" is
the Noon Hall's dark. Ring the Vein is **Burst the Vein**: it makes no ring, and a ring is a spike's noise. The
Salt's status Hungry is **Ravenous**: the heat-hungry of the Noon Hall never were Hungry.

**The starter.** Two Picks, a Mattock, a Chisel, a Swing Through, a Read the Grain, a Cairn, a Drive Home, a
Drystone Wall and a Lampstone, all slate: ten cards on a four-block course, six drawn a turn. Four change the cards to
their right (the Cairn every Work it stands), one reads what fired to its left, one is two blocks wide, and three
stand. The first hand of every fight holds two of the three built things (2.12), so the first turn of the first fight
asks all of it: which cards get the four blocks, in which order, and whether a block goes to something that stays.
Round 1's starter had a third Brace where the Lampstone is; T5 round 2 put the Cairn and Drive Home where the two
Braces were (LN27). Wren's defence on the Fell is now built, not played: a wall, the light, and the Cairn's tiers on
what she hits with. The Fell's wolves snap back when struck in the open (promise 24), so the first fight asks for the
wall before the hits. The drafts round 2 measured and their numbers are in the run's `results/T5/r2/p0/fixer.md`.

**The pool, and the tier a found card comes at (T5 r4).** Every kind can be offered as a reward. The starter's kinds
were rarity "starter", which no reward offers, so a run could take no second wall, Swing Through or Read the Grain and
no Brace, and the mason and edge plans of section 8 could not be built (looker-rules R1). They are now common (Pick,
Mattock, Chisel, Brace, Drystone Wall, Lampstone) or uncommon (Drive Home, Swing Through, Read the Grain, Cairn). A
found card comes at the starter's tier, slate, and one tier more when the act's chance upgrades it: offers were bare,
a tier below the same card in the starter, and nothing said so (R2; core `foundTier`).

**The Fell's foes, sized (T5 r3, LN32 (1)).** With the new starter the Fell was a walkover: every fight won, 8.2 health
a fight, the first fight won on turn 1 in 27 of 100. Now every Fell foe but the boss has 1.3 of its health; the
risen stone, the Noonmen, the bear and the ice-cave thing (named the Thaw in T5 r4) strike 1.2 as hard (a wolf's bite stays a first fight's);
Wolves at the Fold has a third wolf, which comes in on turn 2 or at once when the first two fall; and the Great Tor
strikes 1.5 as hard and snaps for 6, so the boss asks for the first fight's order again. The drafts and their numbers
are in the run's `results/T5/r3/p0/fixer.md`.

## 4. What is built in a fight, and what is made from what was found

### 4.1 The built things, by the story's names (story section 13)

| The bench's thing (LN10) | This world's | In the course | Made from |
|---|---|---|---|
| a wall with health | **Drystone Wall** | Stands with health; mends each time it fires after; hits on Wren meet her Guard first, then it. At no health it goes to the discard pile. Topple throws it down for its health. | slate, salt-block |
| a torch that lights hidden intents | **Lampstone** | Stands; every foe is lit, with the place's meaning (2.11). On the Fell, night things in the dark shy from it. | lampstone |
| (a stronger light) | **Pail of Daylight** | Used up: every night thing turns to stone for a turn and takes damage. | taken from Stowe's people, never made |
| a furnace that improves the card beside it | **Hone** | Stands; the next card gains a tier. Laid once, it decides where every later edge wants to go. | slate, quartz |
| (the story's prop) | **Set a Prop** | Used up: the course gains a block for this fight. A prop holds the roof, so the room is wider. | slate |

The card and the built thing are named **Hone**, and the story's document now says "a hone" too (it said "a
whetstone" in three places: "Whetstone" is a Backpack Hero item on the "Belongs to one game" list, and it does this
job there). None of the built things burns.
Each is drawn as stacked blocks (style packet, section 6).

### 4.2 Keld's forge: what is made from what was dug

Keld works one whole piece at a time. She shows what it will be before she takes it (L118). The same piece has rival
uses, and there is no recipe and no list of parts (LN3).

| A piece of | Can become, one of |
|---|---|
| ore (bluesilver, salt-iron, roots-metal) | an edge at that metal's tier (a Pick, a Mattock, a Chisel); or one tier on any card, up to that metal's tier (the upgrade) |
| lampstone | a Lampstone card; or stock toward the lampstone lantern |
| slate, salt-block | a Drystone Wall, a Set a Prop or a Hone; or stock toward what is raised on the house |

What a making costs in pieces is A3's. The simulation plays the upgrade at a draft price: **the ore of one plain
seam of the place raises one card one tier**, up to the place's metal (4 ore on the Fell, 6 in the Salt, 8 in the
Roots). What that makes the dig worth is in 13.4. Roots-metal comes only from the Roots' seams, so the ladder's jump
waits behind the deepest and loudest digging. So ore keeps the metal of the seam it came from (Struck Lode's loose ore
too): bluesilver carried down to the Hall still raises a card only to bluesilver, at the Fell's price. A tier is paid
in the lowest metal at or past it that the pack holds a price of. The upgrade is the tier: any card anywhere shows its next tier's
face (L118).

### 4.3 The house, rests, and the four raised things

- **What makes rests scarce: bread.** A rest at the bunk eats one bread from the pack. Amos sends one loaf down the
  chain as each act opens; the rest are found in the layer's cells and in some fights' rewards. There is no count of
  rests.
- **The four raised things (story 6.2).** One is raised each act, from what was dug.

| Raised thing | What it does |
|---|---|
| The lampstone lantern | The splinter's light reaches one cell further from the tunnel, and the rim of a fight shows the next two things the noise would wake. |
| The larder | A rest restores more, and bread keeps. |
| The workbench | Keld works two pieces a visit. |
| Tansy's shelves | Her counter shows more goods, and one card removal an act is free. |

## 5. The theme's four verbs (LN4)

| Verb | In the story | In the mechanic | On the screen |
|---|---|---|---|
| Dig | Wren's own tunnels down; every cell opened is heard below | The seam's face is the course's last block: a pick there digs, and digging is heard. The ore buys tiers at the forge. A strong player takes part of a seam and leaves part (13.4). The Lode archetype digs as its plan. | The vein crops out of the floor at the course's far end; a dug block is a block taken out; the noise as rings on the face |
| Craft | Keld makes edges, lights and props from what was dug | The ladder's tiers, bought with ore between fights and played in the simulation (13.4); a piece's rival uses at the forge; the hone, which sets an edge on the card after it | Material reads by the block: a card's face shows its tier's mark |
| Build | The Hanging House, raised one thing an act; walls and props in a fight | Every built thing keeps its block for the fight: a wall while it has health, a cairn, a hone, a spike; on the Fell a lampstone stands beside the course. Every fight's first hand holds two of them (2.12). The Mason archetype builds as its plan. | Stacked blocks standing on their block of the course; a flat spike-wall lies in its block |
| Survive the night | One night above for the whole run; below, each place's own dark | What the dark of the place does (2.11): on the Fell it strikes past Guard, and a light makes night things shy. What the noise wakes. Light as a block spent. | What stands past the light is printed in the dark's ink with a moonlight rim; an unread intent is a dashed stamp |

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
| `init(es, run)` | Runs after the fight's first shuffle. It reads the place from the case's data, the length from the place, and the seam from the case or the place's plain seam. Nothing is built. Every foe is lit for the fight when the run holds the case's `litWhen` flag (the kit's colour). The first hand: up to `firstHand` cards that stand (a spike among them) move to the top of the draw pile, in the shuffle's order. Only their order changes: the chassis stops a fight whose `init` changes the pile's cards (X4b). |
| `run` | `run.init` is `{ ore: {} }`: the pack's ore by metal, keyed by the metal's tier. `run.close` adds the fight's seam ore dug and Struck Lode's loose ore, both as the seam's metal. That is the pack's ore, and it is never taken back. `run.close` runs as a fight is won: a lost fight ends the run. |
| `endTurn` | A turn's one action is the end-turn payload: the row, as `uid@block` pairs from block 0, left to right (`"12@0,15@1"`). `""` lays nothing. Laying and lifting are the client's staging, not state. `none` is `""`. `menu` and `search.seeds` are `""` and every row of one card. `search.grow` adds one card to the right of a row, so the turn search grows rows from left to right under its beam. `problem` refuses a row whose cards do not fit touching free blocks inside the course, or that lays a block twice. `name` names a row, and `cards` lists its cards. |
| `canPlay` | Refuses every card. No card is played alone. |
| `hooks.turnStart` | Rime thaws. On the Fell, a night thing that has just come in to a standing light shies once. In the Salt, unlit night things are Ravenous (the pack's `ravenous` status, set by the course), and lit ones are not. |
| `hooks.turnEnd(es, s, { payload })` | The row is laid and worked once, from left to right (2.3). The Work is `work` in `mechanics/course/work.ts`: one pure function of the course's state, the row, and a port onto the fight. On the Fell, when a light is first set down, each night thing behind the front that has not shied shies as the light is built, before the cards to its right fire (T5 r1). The course's public events go out through `emitMech(es, "course", ev, n)`: `built`, `dug`, `quiet`, `rang`, `walled`, `flat`, `stood`, `mended`, `toppled`, `widened`, `rimed`, `shied`, `stoned` (`COURSE_EVENTS` in `types.ts`). `noise` hears `dug` and `rang`. |
| `beforeBlock(es, s, { amount, attack, flags, source })` | Returns `{ pass, block }`. Guard takes a hit first, then the walls, the standing wall nearest the foes first (fork walls, T5 r1). A foe's hit words are `flags` on its `attack` operation: `batter` strikes walls twice as hard, `reach` passes them, and `rime` or `rime:N` freezes the rightmost free blocks. A drystone wall at no health goes to the discard pile; a spike that is a wall lies flat. On the Fell, a hit from an unlit foe behind the front returns `block: false`: it passes Guard. |
| `draw(es, s, chassis)` | The course's blocks plus two, plus any extra the chassis gives over its own draw. |
| `intentHidden(es, s, enemy)` | True on the Fell for an unlit foe behind the front, and in the Noon Hall for any unlit foe. |
| `progress(es, s)` | The seam's ore dug this fight over the seam's ore at the start, at most 1. Struck Lode's loose ore is not the seam's, so it is not read. Nothing a foe or the noise does lowers it. `mechanic.contract`'s probe fails a progress that falls. |
| `observe(es, s)` | Each block: what stands there, rime, a wall's health or that it lies flat, a spike's number. The seam's ore and metal, and which cards in hand reach it. Lit or unlit, for each foe. It hides nothing: the hidden parts of a fight are the draw pile and unread intents, and both are the chassis's. |
| `narrate(view, words)` | The text game's lines, one a block: "3: Pick at salt-iron, hits the Shell-Beast for 12". |
| `rules` | One `MechRule` (`{ id, text }`) for each rule: `course.work-order` (exact), `course.width`, `course.next` (exact), `course.tier` (stacks), `course.stands`, `course.wall-flat`, `course.spike` (stacks), `course.walls-first` (exact), `course.face`, `course.face-covered`, `course.draw`, `course.first-hand` (exact), `course.used-up`, `light.fell` (exact: unlit when it acts), `light.fell-shy`, `light.salt`, `light.hall`. `MechRule` carries no marks. A rule's `stacks` mark is a promise row of `plan.ts` (DESIGN 3.5), and A1 writes `rules.json` from them. Each rule's example is its promise's test (16.2). |
| `value(es, s)` (X4b) | The course's fight state at the search's leaf, in Wren's health: ore at what the forge turns it into, and what stands at what it yields past the leaf. It is sized from the rules, never from a win rate. The check is by behaviour: with it the searching player digs the Fell's seam in every fight of `course.test`'s example, and without it never; beside the noise's `value` it takes part of a seam and holds back the dig that would wake the dark (`noise.test`). Forks `seam-pay` and `dig-price` measure the share. |
| `cardText(game, def, tier)` (X4b) | A card's words at a tier, built from its ops, opening with its width ("Width 2."), its only cost. The chassis words a card from its face's operations, and a course card has none. |
| `hub` (X4b) | Keld's forge (promise 23). `hub.menu(game, run, r)` offers `raise:<uid>` ("Forge Mattock #3 to bluesilver", with the card's words a tier up), best first, for each card the course lays whose words change a tier up and whose next tier the pack's ore can pay: a tier is paid in a metal at or past it, the lowest the pack holds a price of, and the price is `forgeOre` of that metal's place. It offers nothing when nothing can be taken. `hub.apply(sim, r, payload)` raises the card a tier with core's `raiseTier` and spends that metal's ore. The board and the reward screen after every fight won list it (T5 r1). |
| `run.carried` | The pack's ore by metal on the run line, beside the gold ("ore: 5 bluesilver"). |
| `hitWords(game, flag)` | A foe's hit words as its intent shows them: "reaches past your walls", "batters your walls twice as hard", "rimes 2 blocks of the course". |
| `endTurn.read` | A row typed in its name's words ("Work: Pick #1 on 1, Chisel #4 on 2", in any order) read back to its payload. |
| `tell(ev, words)` (X4b) | The course's words for its events in the narration, in place of the chassis's plain line ("course: built."). |
| `enemyOp` (X4b) | Rime as a foe's own operation, `{ op: "mech", id: "course", ev: "rime", n }`, so a foe's move can be rime alone. The probe pack's foes carry rime on a hit's flag; the course reads both. |

The card data's operations take the place of A.2's `vocabulary` (`CourseOp` in `types.ts`). Operations: hit, hit for
a count, guard, gain a tier, fire twice, widen, muffle, topple, turn to stone, light, Temper's tiers, the Fold's
mend, loose ore, ore that hits. Selectors: next and to the right (`Where`); the front foe, the farthest foe, every
foe, every lit foe, every night thing (`Who`). Counts: the ore dug this fight, a spike's own number.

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
| 1 | A hit on Wren, met by the module before Guard | `beforeBlock(es, s, { amount, attack, flags, source }) => { pass, block }`. `flags` sit on an enemy's `attack` operation; the engine carries them and never reads them. The `hit` event's `taken` is what the module took, and the forecast subtracts it. | Walls take the hit; `batter` and `reach` are flags; the Fell's dark returns `block: false`. |
| 2 | The row as the turn, listed and grown by the module | `endTurn`: `none`, `menu`, `problem`, `name`, `cards`, `search.seeds` and `search.grow`. The leaf scores every seed, then grows the best under the search's beam. | A row grown one card at a time, from left to right; `problem` refuses a row that does not fit. |
| 3 | The draw set by the module, and the first hand | `draw(es, s, chassis) => n`. `init` runs after the first shuffle and may order the draw pile, never change it. | Two more than the course's blocks; up to two built things drawn first. |
| 4 | State in the run, what a fight adds as it closes, and the forge | `run.init`, and `run.close(es, s, r) => r` as a fight is won. Between fights, X4b's `hub.menu` and `hub.apply`. | The pack's ore; the act's count, kept with its act; the forge (promise 23). |
| 5 | An arrival the module owns, which the cleared-room rule leaves alone | No engine path. `addEnemy` in the risk module's `turnStart` makes the arrival just in (rule 54), and the cleared-room rule reads only the case's waves. X4b's `addEnemy` option `hp` gives its weight. | The noise keeps its told list, shows the tell through `observe`, and brings the arrival in at its level. |
| 6 | An intent hidden for one enemy | `intentHidden(es, s, enemy)`, read at each site that read `hideIntents` | The Fell's back rank and the Noon Hall's unlit foes. |
| 7 | A tier on the card instance | `CardInstance.tier` (0 as made) and `Tuning.topTier`. X4b adds `Tuning.starterTier`, a `tier` on a run's starting cards, and `raiseTier(sim, uid)`. | The material: 0 bare, 1 slate, 2 bluesilver, 3 salt-iron, 4 roots-metal. The starter is slate. "Gains a tier" is an offset inside one Work, not a tier. |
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
  foe a pail turns to stone.
- **`addEnemy(es, enemy, { ..., hp })`**: an arrival's weight in health.
- **`mech?`** on a card, a case and an enemy: the modules' content data.
- **`Tuning.starterTier`**: the starter at slate.
- **`unusedParts(game)`**: a fight screen with no energy, Drunk, spend limit or steps (the pack gives no energy and a
  spend limit of 0); and a case with no step (`beats: []`), won by clearing the room (rule 181). Every fight of the
  pack has none.

## 7. Growth systems that multiply (L9)

Five systems grow a run. The first four multiply each other inside one Work.

1. **The course's length.** More blocks is more cards fired a turn. The row is a block longer at each seam between
   acts: four on the Fell, five in the Salt, six in the Noon Hall. Props in a fight and keepsakes add more, up to
   eight. The draw grows with it, so blocks stay the scarce thing at every length (13.6).
2. **The ladder.** Keld raises a card a tier with ore. A tier is a step on M, and the last step is a jump: twice the
   tier before it (2.7).
3. **The row.** Swing Through doubles the next card. Read the Grain raises every card to its right a tier. A Hone
   and a Chisel raise the next card. Read the Grain is worth the number of cards to its right times a tier step, so
   it grows with systems 1 and 2 at once.
4. **What stands.** A hone, a wall and above all a spike act at every Work. A spike's number rises by one each Work
   with no top, and Swing Through before a spike raises it by two.
5. **Keepsakes and the house.** A keepsake changes the course (one block more; the first block fires twice; a hone
   stands in the first block at each fight's start; the face digs one more). The house raises one thing an act (4.3).

**The product, worked.** A Pick hits M. Slate: 5. With Temper at 4 and a Chisel before it, it fires five tiers
higher, two past roots-metal: 44. Swing Through before it fires it twice: 88. In the example fight (section 9) the
starter's own slate Pick fires at 34 twice on turn 4 and at 44 on turn 5. A Mattock in its place hits 2 × 44 + 2 = 90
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
| **Lamplight** | A lampstone and Dazzle; pails against night things | **Light the Room** | Shine +1: every foe is lit and takes the pulse, which grows with Shine | A block for the fight; a ring a Work, carried |
| **Lode** | Dig the seam; Muffle the noise; Burst the Vein hits for the ore dug | **Struck Lode** | Lode +1: every foe takes 3 a point of Lode, and one ore is shaken loose into the pack | A block for the fight; its ring is that ore, heard as ore and carried |

Round 1 had the ring heard in its own fight only, and Struck Lode ringing as loud as its number. Measured over an act
(13.3), the first cost next to nothing and the second was a trap for its own deck. Carried to the act's count, one
noise a Work is the loudest of five settings at which no deck does worse with its spike than without. Every spike's
upside is as round 1 had it.

A spike is a built thing, so the first hand's rule deals it (2.12). A deck with two built things or fewer opens
every fight with its spike in hand. A third built thing in the deck dilutes that: then the first hand holds the
first two the shuffle gave.

The run's own spike is the ladder's last step: salt-iron to roots-metal is a jump, twice the tier before (2.7).

### 8.1 The three limits kept, each with its job and its number (LN20 (8); for A3)

DESIGN 5.5 removes a cap by default at A3 and reads no reason. These three stand in this file. Each is handed to A3
with its number, its job, the cost that was looked for in its place, and what the simulation says.

| The limit | Its number | Its job | A cost in its place | What the simulation says |
|---|---|---|---|---|
| The course holds at most eight blocks | 8 | Eight block faces fit the floor beside the figures at the smaller screen, and a row of nine is the founder's own row ("Belongs to one game"). | A long course is not free as it is: the draw is two more than its blocks, so each block is one more card to place and one more on the screen. What lacks a cost is the prop, which is laid in 87.2% to 88.5% of fights that hold one. A price on the prop is A3's (a rarer card, or a ring); it would not replace the cap, whose job is the screen. | With six blocks in the Hall, 54.6% of its fights end at eight (a prop fired twice). The cap cut a block in at most 0.2% of a player's Hall fights: the players do not set a prop that would add nothing. Without the cap round 1's simulation reached nine. |
| Struck Lode shakes loose one ore a Work while its number grows | 1 ore a Work | The forge counts its price in seams: a plain seam is 4 to 8 ore and one tier. | Tried: as much ore as its number, each ore heard as ore, so that its noise would be its price. | The Lode deck on the Salt's and the Hall's elites and bosses took 65 ore a fight that way against 17 with the limit, and won 91.3% against 87.5%. The noise does not price it: that is about eight tiers from one fight. The limit stays. What grows with no top is its damage. |
| One Work wakes one arrival, however many marks it passed | 1 arrival a Work | The stage holds three figures. Under a tell a mark, a trace of round 1 had five eels in the room by turn 9. | It already has one: the marks are not lost, they are the arrival's level, so a loud Work brings a heavier thing. It limits the dark's bill, not the player. | Arrivals a fight for the searching player are under one in every table of section 13. |

## 9. The example fight, as decided

### 9.1 The first fight, on the real module (T5 r3)

Wolves at the Fold with the bare starter, Regular, the run seed 1000290, played by the reference player through the
engine's own step; the text game's lines, cut. Two starving wolves of 20 health, each snapping back 6 at a hit while
no wall stands; a third comes in on turn 2, or at once when the first two fall. The front wolf stands in the
splinter's light; the one behind it is in the dark. The first hand: the Drystone Wall, the Cairn, Drive Home, two Picks
and the Mattock.

| Turn | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|
| 1 | 1 Cairn, 2 Drystone Wall, 3 Drive Home | The Cairn stands; every card to its right gains a tier. The wall stands at bluesilver with health 16, before any hit, so no wolf snaps. Drive Home fires at bluesilver after two fires: 24, and the front wolf falls. | The second wolf bites for 8; the wall takes it. The third wolf comes in. |
| 2 | 3 Swing Through, 4 Drive Home | The Cairn and the wall fire again; the wall mends 8. Swing Through makes Drive Home fire twice at bluesilver: 32 after three fires, then 40 after four. Both wolves fall. | Won on turn 2, Wren at 70 of 70. |

The same hand in another order: two Picks, Drive Home, and the wall last fells the front wolf too, but costs 12 in the
Work alone: two snaps of 6 at hits in the open, with no tier from the Cairn. `session forecast` says so before it is
paid for.

### 9.2 The Great Tor, in the simulation (round 2's rules)

The rules have moved since this was traced (the starter's Braces, a drystone wall that lies flat; T5 r1 to r3), so it
is the simulation's play and not the module's. The Fell's boss, the Great Tor, fight 7 of the simulation, with 130 health. Wren has 70 health and the starter plus
one card found in the act, Temper. The course is four blocks; she draws six. The seam is bluesilver, 4 ore. Played by
the simulation's searching player on the eighth dev seed: `sim.ts --trace 7 --deck starter+temper --seed 7` prints
it, and `synthesis/example.txt` is that print. (Round 1's example, under round 1's rules, is `example-r1.txt`:
`sim.ts --r1 --trace 7 --deck starter+temper --seed 5`.)

| Turn | Shown | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|---|
| 1 | The Tor: hit 18. The first hand holds two built things: the Lampstone and Temper | 1 Temper, 2 Pick, 3 Chisel, 4 Brace | Temper stands: Temper 1, and it rings. The Pick and the Chisel fire at bluesilver: 8 and 8. The Chisel raises the Brace next to it a tier: Guard 9. The Lampstone stays in hand: one foe stands in the splinter's light already. | 18, less the Guard: Wren 61. |
| 2 | The Tor: guard 10, rise 2 | 2 Drystone Wall, 3 Swing Through, 4 Pick | Temper 2. The wall stands with health 10. The Pick is on the face and fires twice at salt-iron: the first fire digs the seam dry, 4 ore; the second hits for 12. The rim had shown the dig's price: something heavier than a first arrival. | The Tor guards and rises. It is at 102. |
| 3 | The Tor: batter 13. A tell: a starving wolf at noise level 2, around turn 4 | 3 Chisel, 4 Pick | Temper 3. The wall mends to 15. The Chisel fires at roots-metal, 24, of which 14 pass the Tor's guard. The Pick next to it fires a tier past the top: 34. | The batter strikes the wall double and knocks it flat; 5 pass. Wren 56. The wall keeps its block. |
| 4 | The Tor: 11 twice. The wolf is in, behind the Tor, unread | 3 Swing Through, 4 Pick | Temper 4. The flat wall mends and stands with 5. The Pick fires twice a tier past the top, 34 and 34: the Tor, at 54, falls on the second. | The wolf came in this turn and does not act. |
| 5 | The wolf, now the front foe: hit 10 | 4 Pick | Temper 5. The wall mends to 10. The slate Pick fires two tiers past the top, 44: the wolf falls. | — |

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
  counted those turns in round 1: 16.5% of the Fell's, 18.9% with the bare starter. Round 2 was asked to bring the
  Fell under LN20's line and does: **1.4% for the starter and 2.8% for the Fell's decks**, by the
  referee's count and player (3.6%, 1.1% and 0.6% by place for the searching player over the
  twenty fights). 13.2 says what moved it and where the count is generous.
- **The two older probes, with what they compare** (13.7). The order of the chosen cards beats the worst order of the
  same cards by 5 of Wren's health or more in 47.3%, 74.3% and 89.8% of turns on the Fell, in
  the Salt and in the Hall, and beats an order taken at random by that much in 31.6%, 66.1%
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
- **The founder.** No nine-slot row (the cap is eight), no recipe grid, no square textures: the blocks are the
  print's carved faces, and the tier names are this world's. The founder's light is numbered levels that rule where
  things appear; here a foe is lit or unlit (the list's own generic words), a light makes a night thing shy once, and
  it costs a block. Round 2's new words (Dazzle, Burst the Vein, Ravenous, shy, the first hand) were searched in the
  "Belongs to one game" list: none is on it.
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

## 12. The run around it (story sections 6 and 7.4; LN19)

- **Your own tunnels down, noise billed later.** The run layer is the story's: Wren digs cells beside her tunnels.
  Each cell opened adds to the act's count, the same count the fight's seam feeds. So the run's greed and the fight's
  greed are one bill, paid in later fights as heavier arrivals and never in the haul. A diver reaches the boss with a
  light pack and quiet fights. A sweeper finds more and fights heavier.
- **What the cells give the course.** Ore, lampstone and stone for Keld (4.2), bread for rests (4.3), pails of
  daylight from Stowe's people, keepsakes. A vein's cell lays a longer seam in the fight dug beside it (2.9).
- **What the ore buys, and when.** Keld raises a card a tier for the ore of a plain seam. The ore dug on the Fell is
  paid for on the Fell, in noise, and pays in the Salt, in tiers: a deck that arrives there with nothing forged
  clears few of its acts (13.4). So how much of each seam to take is the run's standing question: the best of the
  simulation's players takes most of the Fell's ore, about two thirds of the Salt's and the Hall's, and less when
  she is hurt.
- **The home.** Keld's forge, the bunk, Tansy's counter, and one raised thing an act (4.3).
- **The kit at the last fight (story 7.4).** Stowe mends from his tenders, calls his household, stands in the glare,
  and strikes one great blow in four. Each piece takes one of these off: **dew**, his tenders stop mending him;
  **song**, his call brings no one; **colour**, every foe is lit as if a lampstone stood, and it takes no block;
  **warmth**, his first blow does nothing. A thin kit is a harder fight to the same ending. Measured in 13.8.

## 13. The simulation

`synthesis/sim.ts` plays the rules of section 2 with the cards of section 3. It began as draft-1's simulation and was
round 1's. Round 2's outputs are beside it: `results-r2.json` (every table below) and `example.txt` (section 9).
Round 1's are kept: `results-r1.json` and `example-r1.txt`. `sim.ts --r1` plays round 1's rules and prints round 1's
example byte for byte, so every number of the last round can be run again beside this one's.

### 13.1 What it plays

- **Twenty fights**, draft-1's: seven on the Fell, seven in the Salt, six in the Noon Hall; three elites and three
  bosses among them. draft-1 sized the Fell's foes for three blocks, the Salt's for four and the Hall's for five.
  Round 1 put the Fell on four blocks and gave its foes 1.3 of their health and 1.25 of their hits. Round 2 puts the
  Salt on five and the Hall on six and gives their foes 1.25 of their health and 1.2 of their hits, for the same
  reason. Stowe is fought with dew, song and colour, except in 13.8.
- **Decks.** The starter of section 3. One deck an archetype for each place: the place's base and what that
  archetype would have taken by then. The starter's Lampstone is carried into the later bases in place of a Brace.
  The Salt's and the Hall's decks carry their spike; the Fell's do not. The Fell's mason holds one wall fewer and a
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
  last, since a wall no longer leaves; a thing built on the face is charged the seam it covers; and the Fell's dark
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
populations: the Fell's seven fights, the bare starter on 25 dev seeds and the Fell's four decks on 13. The first row is
round 1's rules, run again by `--r1`: it gives the referee's 18.9% for the starter, and 16.3% for the decks where the
referee's 12 seeds gave 16.5%. Each later row adds one change.

| Rules | Leaf player, the starter | Leaf player, the four decks | Searching player, the starter | Searching player, the four decks | First turns that build (searching, starter) |
|---|---|---|---|---|---|
| Round 1 | 18.9% | 16.3% | 21.7% | 17.1% | 52% |
| + the starter's third Brace is a Lampstone | 16.5% | 14.5% | 19.8% | 17.0% | 50% |
| + a hit out of the Fell's dark passes Guard | 13.6% | 14.4% | 18.0% | 16.8% | 50% |
| + a night thing in the dark shies from a light | 11.8% | 13.7% | 16.7% | 15.7% | 51% |
| + a wall keeps its block | 4.7% | 5.8% | 7.1% | 7.2% | 50% |
| + the first hand holds two built things: **round 2** | 1.4% | 2.8% | 2.7% | 3.0% | 87% |

- **It is under LN20's line.** 1.4% of the starter's turns and 2.8% of the decks', for the referee's player, against 18.9% and 16.3%.
- **What moved it.** The wall that keeps its block took it from about 12% to about 5%: under round 1 a broken wall left the course, and most plain turns were in one-foe fights after it broke. The first hand took it the rest of the way, and took the share of first turns that build from 52% to 87%. The Lampstone, the dark and the shying moved it a few points each.
- **It does not lean on the dig.** A dig on the face counts against a budget turn, and the simulation's player digs in nine fights of ten. A player who never digs for ore reads 0.0% and 5.5% (leaf), 0.0% and 4.6% (searching). Without the first-hand rule the same player reads 13.6% and 17.0%: that rule is what makes the reading hold for a player who leaves the seam alone.
- **A stricter count, said plainly.** On the Fell a slate wall has 10 health against hits of 8 to 18, so it lies flat at the start of most turns and stands again when the Work reaches it. Counting a flat wall as not standing, the share is 30.4% and 28.3% for the leaf player (37.1% and 31.4% searching). The referee's count reads what is built on the course, and a flat wall is: it holds its block, so the turn is laid on three blocks, and it fires at that Work. Both counts are in `results-r2.json`. If the stricter one is the line, the Fell needs a thing that stays standing, and a wall is not it at these numbers (section 19).
- **The cost.** The Fell is harder for a player who digs: the starter wins 89.1% of its Fell fights and loses 18.8 health a fight, where round 1's won them all and lost 8.3. A player who never digs still wins 100.0% and loses 7.1. The digger's fights are 6.4 turns where round 1's were 4.71; the fights of the player who does not dig are 4.36.
- **The first fight.** Two wolves, the bare starter, the searching player: 76% of first turns build (48% under round 1), and every first turn lays a card that changes the card to its right or is two blocks wide.

### 13.3 The spikes, and a spike's own bill (LN20 (3))

**The arms** (the searching player; dev pool, then confirm pool). "Growth" is DESIGN 5.5's: damage a turn over the
last third of a fight against the first third, the median over fights of three turns or more whose first third
dealt damage. "Best turn" is a fight's best turn over the place's median foe health.

The starter plus one spike, on the Fell's elite and boss, 80 fights an arm:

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

Each archetype's deck with its spike, and with a Pick in the spike's place, on the Salt's and the Hall's elites and
bosses, 160 fights an arm (dev / confirm):

| Deck | Won, a Pick for the spike | Won, with the spike | Growth, Pick then spike | Health lost, Pick then spike | Health lost to arrivals, Pick then spike | Round 1: won, Pick then spike |
|---|---|---|---|---|---|---|
| Edge | 81.3% / 76.3% | 99.4% / 100.0% | 1.17, 2.46 / 1.23, 2.69 | 40.4, 22.3 / 43.4, 22 | 2.5, 0.3 / 2.5, 0 | 86.3%, 100.0% |
| Mason | 82.5% / 78.1% | 100.0% / 100.0% | 1.6, 3.24 / 1.76, 3.35 | 39.5, 11.1 / 40.4, 15.4 | 4.3, 0 / 4.5, 0 | 78.1%, 100.0% |
| Lamplight | 77.5% / 74.4% | 95.0% / 95.6% | 1.4, 3 / 1.22, 3.06 | 51, 35.1 / 50.1, 37.5 | 0.5, 0 / 0.9, 0.1 | 70.0%, 96.3% |
| Lode | 74.4% / 68.8% | 89.4% / 87.5% | 1.39, 2.57 / 1.39, 2.39 | 52.9, 46.5 / 54.6, 50.8 | 1.5, 1.7 / 2.8, 2.8 | 73.8%, 75.0% |

- **Every spike goes off, and now a starter arm can show a win.** The starter alone wins 58.8% of the Fell's elite and boss (56.3% on the confirm pool); with any one spike it wins 100.0% to 100.0%. Growth goes from 0.85 to between 2.91 and 4.25. Round 1's starter arms all won, so they could show growth and nothing else.
- **Every spike's upside is as it was.** No spike's text lost anything. Struck Lode's noise fell from its number to one a Work; its damage and its ore are unchanged. Its growth reads lower than round 1's because fewer things come to be hit: 2.06 arrivals a fight against 3, and it hits every foe in the room.

**A spike's own bill, in the act in order** (the leaf player with ore at 4 health; the forge on; each act's seven
fights with one deck; 20 dev seeds an arm). Three decks an arm: with its spike, with a Pick in the spike's place, and
with the spike made silent. "What the ring woke" is the health lost to arrivals with the ring less the same with the
silent spike. "Lift" is acts cleared with the spike less with a Pick. "The ring's cost" is acts cleared with the
silent spike less with the ringing one. On the Fell the deck is the starter plus the one spike.

The Fell (the starter plus one spike): acts cleared with the spike (with it silent), then what the ring woke in health an act, then the noise level at the act's boss.

| Ring | Temper | Raise the Fold | Light the Room | Struck Lode |
|---|---|---|---|---|
| Round 1: one a Work, its own fight | 100% (100%); +0.5; 1.2 | 100% (100%); +0.2; 1 | 100% (100%); +0.0; 1.05 | 85% (100%); +7.2; 1.55 |
| **One a Work, carried (decided)** | 100% (100%); +2.7; 2.15 | 100% (100%); +0.5; 2.35 | 100% (100%); +0.0; 2.4 | 100% (100%); +0.0; 2.9 |
| Two a Work, carried | 100% (100%); +7.4; 3 | 100% (100%); +1.5; 3.75 | 100% (100%); +0.0; 3.65 | 25% (100%); +42.4; 6.84 |
| As loud as its number, its own fight | 90% (100%); +8.4; 1.15 | 100% (100%); +0.5; 1 | 100% (100%); +0.0; 1.05 | 85% (100%); +7.2; 1.55 |
| As loud as its number, carried | 85% (100%); +12.9; 3.15 | 65% (100%); +146.6; 4.25 | 100% (100%); +0.0; 4.2 | 5% (100%); +73.6; 4.79 |

With a Pick in the spike's place: Temper 25% of acts, level 1.43, Raise the Fold 25% of acts, level 1.43, Light the Room 25% of acts, level 1.43, Struck Lode 25% of acts, level 1.43.

The Salt: acts cleared with the spike (with it silent), then what the ring woke in health an act, then the noise level at the act's boss.

| Ring | Edge | Mason | Lamplight | Lode |
|---|---|---|---|---|
| Round 1: one a Work, its own fight | 100% (100%); +0.2; 2.15 | 100% (100%); -1.0; 2.2 | 95% (90%); +0.2; 1.55 | 25% (80%); +16.3; 1.5 |
| **One a Work, carried (decided)** | 100% (100%); +1.8; 3.25 | 100% (100%); +1.3; 3.75 | 95% (90%); +1.0; 2.85 | 80% (80%); +0.0; 3.1 |
| Two a Work, carried | 95% (100%); +11.2; 4.2 | 100% (100%); +4.1; 5.55 | 80% (90%); +11.6; 4.11 | 0% (80%); +55.8; 4 |
| As loud as its number, its own fight | 100% (100%); +3.2; 2.25 | 55% (100%); +44.3; 2.1 | 50% (90%); +29.4; 1.67 | 25% (80%); +16.3; 1.5 |
| As loud as its number, carried | 95% (100%); +10.8; 4 | 0% (100%); +181.4; 7 | 30% (90%); +38.1; 4.69 | 0% (80%); +35.8; 5.57 |

With a Pick in the spike's place: edge 10% of acts, level 2.05, mason 20% of acts, level 2.06, lamplight 20% of acts, level 1.85, lode 40% of acts, level 1.

The Noon Hall: acts cleared with the spike (with it silent), then what the ring woke in health an act, then the noise level at the act's boss.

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
- **Two a Work is past the edge.** Mason clears 45% of the Hall's acts against 95% with a silent spike, and Lamplight 15% against 45%. As loud as its number is past it by more. So one noise a Work, carried, is the loudest of the five settings at which no deck does worse with its spike than without, which is fork F1's direction. A setting between one and two (a shorter step of the act's count for rings) is the fork's next reading.
- **Struck Lode's +0.0 in the decided rows compares its rule with itself.** The simulation's silent arm silences a
  spike's ring. Struck Lode's ring is the ore it shakes loose, and that ore stays heard in the silent arm, so the
  two arms are the same rule. Its bill is not measured here. T4's fork `spike-bill` (16.4) measures it against a
  truly silent arm, its loose ore unheard (`tuning.mech.course.lodeHeard` false).
- **Struck Lode is no longer a trap.** Ringing by its number, its deck cleared 25% of the Salt's acts against 40% with a Pick in its place. With a ring and its ore both heard, two a Work, it cleared 0% (the two-a-Work row). With its ring being its ore, one a Work, it clears 80%. On the Fell the starter with it clears 100% against 85%. In the Hall the Lode deck clears 5% with it and 5% without: that deck's fault is not its spike (13.4).
- **The bill is still the smaller half.** A spike's own cost is its block for the fight, on a course where walls now keep their blocks too, and a noise level at the act's boss. Measured in health it is small beside the lift, in every arm. A louder ring costs acts. A cost of another kind is not found here (section 19).

### 13.4 The dig, the forge and the act's count (LN20 (4))

**An act in order, with the forge** (the leaf player; each act's seven fights in order with one deck; health carried,
a quarter of it healed between fights; the act's count carried, a level every twelve noise; between fights the ore of
one plain seam raises one card one tier, the card that does most with it first; 80 acts a cell). The player is the
same in every row but for what it holds an ore to be worth.

The Fell:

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

The Salt:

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

The Noon Hall:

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

Round 1's act had no forge, carried only what was dug and stepped a level every six noise. It read, digging then not: the Fell 42.5% and 100.0%, the Salt 57.5% and 75.0%, the Hall 45.0% and 57.5%.

**What the last act's ore is worth in this one.** An act's deck lists the tier each card has by then. A player who forged
less arrives with fewer cards at that tier. The Salt's and the Hall's acts in order, with so many cards at their listed
tier and the rest a tier lower (the forge's first choices first; the same player, ore at 4 health; 80 acts a cell):

| Cards at their listed tier | The Salt: acts cleared | The Noon Hall: acts cleared |
|---|---|---|
| 0 | 8.8% | 3.8% |
| 2 | 15.0% | 17.5% |
| 4 | 26.3% | 20.0% |
| 6 | 57.5% | 38.8% |
| every card | 93.8% | 58.8% |

Put together: the Fell's acts cleared under each policy, times the Salt's acts cleared at the tiers that policy forged on
the Fell (read off the table above, a straight line between its rows):

| The player holds | The Fell cleared | Tiers forged on the Fell | The Salt cleared at those tiers | Both |
|---|---|---|---|---|
| never digs for ore | 86.3% | 0.03 | 8.9% | 0.077 |
| ore at 1 health | 82.5% | 1.61 | 13.8% | 0.114 |
| ore at 2 health | 78.8% | 2.74 | 19.2% | 0.151 |
| ore at 4 health (round 1's digger) | 41.3% | 4.38 | 32.2% | 0.133 |
| ore at 8 health | 31.3% | 5.43 | 48.6% | 0.152 |
| ore at 4, less as her health falls | 55.0% | 3.84 | 25.4% | 0.140 |
| ore at 8, less as her health falls | 37.5% | 5.09 | 43.3% | 0.162 |

- **The dig now pays, and the choice is how much of it.** Across the two acts every player that digs does better than the one that never does: 0.11 to 0.16 against 0.08. Inside the Fell each ore costs acts, from 86.3% cleared with none dug down to 31.3%; in the Salt each tier forged buys them back, from 8.8% with nothing forged to 57.5% with six cards. The best of the seven holds ore at 8, less as her health falls: it takes 89% of the Fell's seam ore, digs in 93% of its fights, and what it leaves it leaves when her health is low.
- **The share, said with its noise.** At 80 acts a cell, players that take from 44% to 94% of the Fell's ore are within 0.03 of the best. So on the Fell a strong player takes at least about half of the ore and may take nearly all; it refuses most when hurt. In the Salt and the Hall, read inside the act, the best takes about two thirds (next bullet). In no act is the best player the one that takes none, and in the Salt and the Hall it is not the one that takes all.
- **In the Salt and the Hall the dig pays inside the act too.** The Salt's best player holds ore at 2 health: 97.5% of acts against 92.5% never digging, taking 66% of the ore. The Hall's holds ore at 4, less as her health falls: 61.3% against 55.0%, taking 61%. In both, ore at 8 health is too greedy: 77.5% and 47.5%.
- **The forge is what makes it pay.** With no forge the Fell's digger clears 12.5% of its acts; with it, 41.3%. The Salt's: 70.0% and 93.8%. Round 1 read the dig with no forge, so it could only lose.
- **The Lode deck, read again.** Digging is its plan, and it is the deck that gains most from the forge in the Salt: 75% of acts when it does not dig for ore, 95% at its best price. It is the weakest deck of the four in the Salt in most rows, and in the Hall it clears 15% of acts at best. Its spike is no longer what holds it down (13.3). Its payoff is: Burst the Vein hits for the ore dug this fight, which is six to eight in a plain seam. A3 owes the Lode deck a payoff that grows.
- **The Salt asks for more than the Fell's forge gives.** At a seam a tier the Fell's players forge between 1.61 and 5.43 tiers. The Salt's deck lists about ten cards a tier up, and clears 15.0% of acts with two of them forged, 57.5% with six and 93.8% with all. So at these numbers the best run still reaches the Salt under-forged, and that is why digging nearly everything is not punished more. Either the forge is cheaper or the next act's foes are smaller. A3 and A4 own both numbers; fork F10 holds the measure.

**The dig inside one fight, with and without its noise** (the leaf player, 1,600 fights a row; round 1's beside it):

| | Fights with a dig | Ore a fight | Arrivals a fight | Health lost to arrivals | Health lost | Won |
|---|---|---|---|---|---|---|
| As decided | 93.6% (81.3%) | 6.03 (4.89) | 0.53 (0.56) | 0.8 (1.5) | 22.1 (19.5) | 95.2% (96.7%) |
| Digging makes no noise | 97.4% (93.3%) | 6.37 (6.03) | 0.07 (0.1) | 0 (0) | 20.8 (18.9) | 97.4% (99.1%) |
| As decided, a player who gives ore no value | 13.3% (10.8%) | 1.25 (1.2) | 0.12 (0.28) | 0.1 (0.7) | 18.3 (17.2) | 97.9% (98.1%) |

### 13.5 Light on the Fell (LN20 (5))

The Fell's three several-foe fights (two wolves, two Noonmen, three wolves), 40 dev seeds a deck, the searching player.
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
| Two Noonmen | 0.0% | 11.4 | 11.6 | 0.0% | 2.5, 2.5 |
| Three wolves | 42.5% | 16.8 | 9.4 | 37.5% | 3, 3.4 |
| All three | 15.8% | 9.8 | 7.3 | 13.3% | 1.9, 2 |

- **The dark costs something now.** The starter loses 9.8 health a several-foe fight in the dark and 4.3 with every foe lit for nothing: 5.5 health a fight, 4.7 of it to hits that passed Guard. With a dark that only hides intents, as round 1's did, the same two numbers are 6 and 4.3; the referee measured that gap at 1.0 to 1.5.
- **A light is laid in a real share.** In 15.8% of the starter's several-foe fights and 21.7% to 31.7% of the decks', against 0.8% when the dark only hides intents (the referee counted 0 of 175 under round 1's rules). Against three wolves it is laid in 42.5% of fights, on the first turn. Against two Noonmen it is not laid: they are Stowe's people and do not shy.
- **Laying it is not yet shown to pay.** For a player who never digs, the three-wolf fight costs 3 health with the light laid in 37.5% of fights and 3.4 with it never laid: about even. For the simulation's digger it costs 16.8 against 9.4: this player builds the wall and the light on the same turn, fights on two blocks, and stays long enough for what its digging woke to come in. So the light is laid and has a job, and the measure does not yet say that laying it is right. That is open (section 19, fork F8).

### 13.6 The course's length, and a prop in a fight (LN20 (2))

Four, five, six blocks by place against round 1's four, four, five, everything else as decided. Where the course is a
block longer than draft-1 sized the foes for, the foes have 1.25 of their health and 1.2 of their hits, as round 1 did
for the Fell. 20 fights × 4 decks × 10 dev seeds a player and setting.

| | The Salt: four blocks | The Salt: five | The Noon Hall: five | The Noon Hall: six |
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

- **The longer course holds.** The searching player wins 97.0% of the twenty fights on four, four, five and 97.5% on four, five, six. The Fell is four blocks in both, so nothing here changes the Fell.
- **It plays less like a budget turn, not more.** In the Salt the order of the same cards is worth 5 health or more in 74.1% of turns on five blocks against 58.9% on four.
- **The engine's shape of search still finds the row, a little less often.** A beam of 10 finds a row within 5 health of the best of every arrangement in 83.9% of turns against 88.1%, valuing a median of 131 leaves a turn against 91 (253 against 181 at the 90th percentile).
- **The Hall sits at the cap.** At six blocks, 54.6% of the Hall's fights end with eight blocks: a prop that a Swing Through fires twice. That turn draws ten cards. Whether the screen holds ten is the graphics lane's to measure (ask `T3-course-screen-r2`).
- **So the row grows at each seam**: four, five, six. The player feels it between acts, as the sketch had it.

**A prop inside a fight** (the searching player; each deck with its prop and with a Pick in the prop's place; 12 dev
seeds a deck):

| | Won | Health lost | Turns | A prop is laid | The course at the end, mean and longest |
|---|---|---|---|---|---|
| The Fell: the starter plus a Pick | 88.1% | 19.4 | 6.14 | 0.0% | 4, 4 |
| The Fell: the starter plus a prop | 100.0% | 6.1 | 4.29 | 95.2% | 5.42, 6 |
| The Fell: the starter plus two props | 100.0% | 5.6 | 3.61 | 98.8% | 6.52, 8 |
| Salt: the four decks, a Pick for the prop | 97.6% | 18 | 4.98 | 0.0% | 5, 5 |
| Salt: the four decks, with the prop | 100.0% | 13.1 | 4.35 | 87.2% | 6.15, 7 |
| Hall: the four decks, a Pick for the prop | 89.9% | 35 | 5.19 | 0.0% | 6, 6 |
| Hall: the four decks, with the prop | 97.6% | 29.2 | 4.43 | 88.5% | 7.43, 8 |

- **A prop on the Fell breaks it.** The starter with one wins 100.0% of the Fell's fights and loses 6.1 health a fight, against 88.1% and 19.4 with a Pick in its place. So the Fell stays at four blocks and its pool holds no prop: the row first grows at the Salt.
- **A prop is laid whenever it is held**: in 87.2% of the Salt's fights and 88.5% of the Hall's. It costs a card and one block for one turn and pays for the rest of the fight. That is not a choice yet. A3 prices it.

### 13.7 The players, and the copy probes

20 fights × 4 decks × 20 dev seeds: 1,600 fights a player, each fight alone at the place's full health. Round 1's
number is in brackets.

| | Random | Greedy | Beam of 10 | Leaf | Searching |
|---|---|---|---|---|---|
| Fights won, all 1,600 | 48.1% (57.6%) | 79.1% (81.9%) | 92.4% (93.9%) | 95.2% (96.7%) | 97.3% (98.2%) |
| ordinary (1,120) | 62.7% (72.2%) | 94.2% (91.2%) | 99.0% (98.2%) | 99.1% (98.2%) | 99.8% (99.3%) |
| elite (240) | 20.0% (32.9%) | 56.7% (74.6%) | 88.8% (88.8%) | 93.3% (94.2%) | 97.1% (96.7%) |
| boss (240) | 7.9% (13.8%) | 30.8% (46.3%) | 65.0% (79.2%) | 78.8% (92.1%) | 85.8% (94.6%) |
| the Fell, the Salt, the Hall | 48.2, 56.1, 38.5% (73.0, 54.3, 43.3) | 77.7, 88.2, 70.0% (88.0, 84.6, 71.7) | 88.8, 98.0, 90.0% (97.3, 94.6, 89.2) | 91.1, 99.6, 94.8% (100.0, 97.3, 92.1) | 95.2, 100.0, 96.7% (100.0, 99.3, 94.8) |
| Health lost a fight | 57.6 (52.3) | 37.5 (35) | 25.8 (23.6) | 22.1 (19.5) | 18.7 (16.7) |
| Turns a fight | 7.06 (7.07) | 5.57 (6.02) | 4.86 (5.18) | 4.62 (4.88) | 4.7 (4.98) |
| Things built a fight | 3.56 (3.65) | 2.36 (3.33) | 2.25 (2.7) | 2.22 (2.46) | 2.22 (2.54) |
| Fights with a dig; ore a fight | 57.9%; 3.46 (69.4%; 3.77) | 98.6%; 6.41 (96.0%; 5.9) | 95.6%; 6.21 (90.1%; 5.58) | 93.6%; 6.03 (81.3%; 4.89) | 93.9%; 6.3 (88.4%; 5.56) |
| Arrivals a fight; told and never came | 0.65; 0.33 (0.94; 0.39) | 0.8; 0.67 (0.91; 0.76) | 0.62; 0.86 (0.76; 0.86) | 0.53; 0.86 (0.56; 0.86) | 0.52; 0.94 (0.52; 0.99) |
| Health lost to arrivals a fight | 3.9 (5.9) | 3 (4.5) | 1.2 (2.4) | 0.8 (1.5) | 0.4 (0.4) |
| Position cards that did nothing, a fight | 1.32 (1.65) | 0.78 (0.86) | 0.32 (0.32) | 0.27 (0.19) | 0.28 (0.26) |
| Turns a budget turn could stand in for: the Fell, the Salt, the Hall | 2.6, 0.9, 0.7% | 2.0, 0.8, 0.4% | 2.9, 0.9, 0.5% | 3.3, 0.9, 0.9% | 3.6, 1.1, 0.6% |

- **Play is rewarded.** The searching player wins 18 points more of its fights than the greedy one and 49 more than the random one, and loses half the health greedy loses. Among bosses the three are 8%, 31% and 86%.
- **The Fell is no longer won every time.** The searching player wins 95.2% of the Fell's fights and 70% of the Great Tor, where round 1's won all of both. Its 97.3% overall is still above the line `verdict.blind` sets, so no balance is read from it. What is decided rests on arms with against without and on the probes.
- **The engine's own shape of search plays it.** The beam of 10 wins 92.4%. Over the leaf player's 7,391 turns it valued a median of 131 leaves (254 at the 90th percentile, 458 at most) and found a row within 5 health of the best of every arrangement in 83.7% of them (round 1, on shorter courses: 99 leaves, 87.1%). Distinct arrangements a turn ran a median of 1,138, and 30% of turns reached the list's cap of 6,000, where the searching player takes the beam's best rows as well.
- **Blocks are what binds.** On 79.7% of the searching player's turns every free block was filled and cards were left in hand. The hand never ran short of the blocks, for any player.
- **Each deck has its own largest damage channel** (the searching player): Edge 100% tools; Mason 78.6% walls; Lamplight 63.1% light; Lode 50.1% ore. It won 99.3%, 95.3%, 98.8% and 96.0% with them.

**The copy probes, with their comparator and their unit** (the referee's finding 5). The searching player's turns.
The unit is the leaf's: 2 is one point of Wren's health and 1 is one point of a foe's. A gap counts at 10 or more:
5 of Wren's health, or 10 of a foe's, which is two slate Picks.

| By place | Turns | The chosen order beats the **worst** order of the same cards by that much | ...beats an order **taken at random** by that much | A player who values each card alone lays another set | ...and that set's best row is worse by that much | A sequenced budget turn could stand in (the referee's count) |
|---|---|---|---|---|---|---|
| The Fell, four blocks | 3,001 | 47.3% (56.7%) | 31.6% | 71.3% (79.9%) | 22.1% (37.5%) | 3.6% |
| The Salt, five blocks | 2,420 | 74.3% (60.2%) | 66.1% | 81.2% (71.9%) | 48.3% (34.5%) | 1.1% |
| The Noon Hall, six blocks | 2,102 | 89.8% (83.8%) | 86.8% | 88.9% (84.7%) | 62.7% (52.5%) | 0.6% |

- **What each column compares.** The first is against the worst order, so it is an upper reading; the second is the
  fair one. The "another set" player values each card alone and ignores order, so it lays no position card for what it
  does to its neighbour: the reference game's own player orders cards and plays doublers, and is stronger than this
  comparator. The last column is the referee's count, which asks the question of a player who does order cards.
- **Round 1's numbers in brackets are not like for like.** They were read with a leaf that held damage back while a spike stood (13.1), on courses of four, four and five, with walls that left. The Fell's order share fell from 56.7% to 47.3%: a wall that keeps its block leaves three blocks to order, not four. The first-minute measure of 13.2, not this one, is what round 2 moved on the Fell.

### 13.8 The kit at the last fight

Aldous Stowe with each kit, each archetype's Hall deck, 12 dev seeds a cell, the searching player. Fights won of 12
(round 1's in brackets):

| Kit (with the pin) | Edge | Mason | Lamplight | Lode |
|---|---|---|---|---|
| the pin alone | 10 (12) | 12 (12) | 10 (12) | 0 (0) |
| dew, song | 11 (12) | 12 (12) | 10 (12) | 5 (1) |
| colour, warmth | 12 (12) | 12 (12) | 12 (11) | 10 (8) |
| dew, colour | 12 (12) | 12 (12) | 10 (10) | 8 (9) |
| dew, song, colour | 12 (12) | 12 (12) | 10 (11) | 9 (9) |
| song, colour, warmth | 12 (12) | 12 (12) | 12 (11) | 11 (9) |
| dew, song, colour, warmth | 12 (12) | 12 (12) | 12 (11) | 11 (10) |

Each piece does its job in the rules. With the foes resized for six blocks and the ladder's jump, three decks of four
now move with the kit, where round 1 had one. Mason still wins every fight at every kit: A4 sizes Stowe against the
bold build.

### 13.9 The Fell on three blocks and on four

Round 1 measured this and it stands: with the same decks and foes, order was worth health in 31.1% of the Fell's
turns on three blocks and 51.1% on four, under round 1's rules and leaf (`results-r1.json`, `fell`). It was not run
again. The Fell is four blocks.

### 13.10 Tried in round 2 and not taken

Each was run on the Fell's fights, 10 to 14 dev seeds, before the settled rules. The numbers are in the run's notes
(`T3-r2p0-revise.md`), not in `results-r2.json`.

| Tried | What it read | Why it was not taken |
|---|---|---|
| A starter with two walls, one Brace and a Lampstone, walls leaving as in round 1 | The referee's count: 2% to 3% for the starter, 6% to 7% for the decks | Fights doubled in length: the Great Tor took 14 turns where it had taken 9. A turtle. |
| A wall that mends twice its magnitude | The count under 1% | 14 turns a fight, and one-turn players ran out the turn limit |
| A Hone in the starter in place of the Lampstone | The count about as with the Lampstone | At slate a Hone is worth a tier, 3 on a Pick, for a block: nobody laid it on the Fell |
| A flat wall whose block may be laid over | The Fell's mason cleared every act | The count then leaned on flat walls: counting them as not standing it read 22% to 31% |
| One built thing in the first hand, not two | 9% to 12% for a player who does not dig | Over LN20's line for that player |
| Every built thing in the first hand | Not run on the settled rules | A mason's first hand would hold nothing to work |
| The first hand's rule with walls that leave | 15% to 26% | The wall that keeps its block is what the count needs |
| The leaf pricing none of the Fell's dark ahead of time | A light laid in 8% of the starter's several-foe fights, not 16% | It changes how often a light is laid, not whether laying it pays (13.5) |

### 13.11 What it cannot say

- **No run.** Rewards, keepsakes, the house and the run layer are not played. The forge is played inside one act
  with one rule of spending. 13.4's two acts are joined by arithmetic, not by a run that carries a deck across the
  seam.
- **The numbers are a draft's.** The decks are still past the foes in the Salt and the Hall for three decks of four,
  and the searching player's win rate is above the line `verdict.blind` sets. No win rate here measures balance.
- **The players are the simulation's.** The leaf is this file's, and it misjudges at least one thing: it builds a wall
  and a light on the same turn in a three-wolf fight (13.5). A2 writes the pilot's.
- **The dig's policies are seven fixed prices of an ore.** None plans across acts. "The share a strong player takes"
  is the best of the seven, not an optimum.
- **Unread intents** are planned against the pattern's mean. A person who counts a foe's cycle reads more.
- **The act in order** ran at 80 acts a cell, and the bill at 20 acts an arm: differences under about ten points
  between two cells of the bill are inside the noise.

## 14. What was taken from each draft, and what was dropped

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
- **The Fell's course** was three blocks, as the sketch had it. It is four (13.9): on three, the Fell was where the
  turn sat nearest the reference turn. Round 2 lets the row grow from there, as the sketch said: five in the Salt,
  six in the Hall.
- **A tell for every mark** is now one arrival a Work, heavier by the noise level, so loud play brings weight and
  not a crowd onto a stage that crowds at three figures.
- **Ore at a fight's-end hook** is now a reward paid as the fight closes, which the chassis already has.
- **Its two hooks outside the contract** were not named as gaps. They are asks now (6.4).
- **The ladder's low steps.** Its table (3, 5, 7, 10, 18) made a tier worth 2 on the Fell, so a Hone or a Read the
  Grain never paid for its block in the first act, where the owner plays first. The steps are now about half again
  each, and round 2 made the last one a jump, as draft-1's was (2.7).

### draft-2, Dusk

Taken:

- **The price shown before it is paid.** The rim shows what the next mark would wake before Work is pressed.
- **Noise billed in later fights**, and its statement of what the noise never writes.
- **Each thing the dark sends is stronger than the one before**: the noise level.
- **The Fold Wall's shape**: every wall grows and strikes for it. It is Raise the Fold here.
- **Song shortens Stowe's call**; the lantern shows further ahead.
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
  proof; the Fell's opening; `progress`; the hooks; the dig's price.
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

T4 builds the mechanic in the gameplay lane on the contract (X4, and X4b's members, section 6). Its architect split the build into six units with no shared path (`results/T4/r1/p0/architect.md`
in the run). Paths are under `yard/games/delve/` unless they say otherwise.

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

**The probe pack** is at this file's draft numbers. It holds section 3's twenty cards and one junk card, the starter,
the simulation's seventeen foes and twenty fights (each fight with its place and the kind the noise sends), three
acts on the chassis's board in place of the run layer, the statuses `rise` and `ravenous`, and the kit's four pieces
as flags. Its economy gives no energy and its tuning no spend limit, every fight is won by clearing the room (no
step), the starter is slate (`starterTier`), and Wren has 70 health. It replaces nothing of A3's.

**X4b, wired** (round 2, LN26). Each part is core's member or verb, and each example that waited on one is its test:

- **`value`**: the course prices ore and what stands, the noise a told arrival (6.1, 6.2). `course.test`: the
  searching player digs the seam in each of three Fell fights with it, and never without it. `noise.test`: beside the
  noise's value it digs every Fell fight and holds back the dig that would pass a mark, which it takes without it.
- **`hub` and `raiseTier`**: the forge (promise 23), stepped on the board as the action `mech:course:raise:<uid>`.
- **`hesitate`**: a night thing that shies and a foe a pail turns to stone lose their next move (promise 21; the
  Pail in `game.test`).
- **`addEnemy`'s `hp`**: an arrival comes in at its weight (promise 9).
- **`cardText` and `tell`**: every screen, the text game and the wiki read a card's course words at its tier; the
  narration prints the modules' own words for their events.
- **`mech?` on content**, **`starterTier`**, **`unusedParts`** and **a case with no step**: in the pack as section 6
  says.

### 16.2 The promises, and the test that proves each

Each promise's example is a test in `yard/games/delve/test/` whose title starts `promise N:`. `test/promises.test.ts`
holds that every promise from 1 to 26 is named by a test or an `it.todo`. An example is written as a function of the
thing it tests (for example `promise18(w: WorkFn)`), so a deliberate break's test runs the same example on a planted
copy and expects it to fail (16.3). A waiting example is an `it.todo` that says what it waits on. The promises are
`PROMISES` in `bible/plan.ts`, in this order. Promises 18 to 23 are round 2's, and 13, 14 and 15 changed in it. T5
round 1's closed forks rewrote 5, 6, 18 and 23; T5 round 2 added 24 and 25; T5 round 3 rewrote 5 and 24 and added 26; T5 round 4 widened 3's words.

| # | Promise | Its proof | Its test, and what waits |
|---|---|---|---|
| 1 | The course fires from left to right, laid cards and built things alike. | The same two cards in the two orders give different numbers; the events come in block order. | `work.test`; `course.test`, the order of a turn end's events through the engine |
| 2 | A card's width is its only cost; there is no energy. | A Mattock is refused without two touching free blocks; `canPlay` is false for every card; the observation has no energy. | `row.test`, the Mattock; `course.test`, `canPlay` and the fight's screen (`unused`: energy, Drunk, the spend limit) |
| 3 | "Next" is the block after a card's last block; an empty next block does nothing, and the forecast says so. So does a word for every block to the right with nothing there (Temper: no edge there), and so do the cards a fight's end leaves unfired (T5 r4). | Swing Through in the last free block: no second fire, and the block's forecast reads nothing. A Read the Grain and a Temper on the last block say so. | `work.test`; `probes-r4.test` |
| 4 | "Gains a tier" lasts this Work, stacks, and has no top. | Read the Grain, then Swing Through before a Chisel (or a Hone), then a roots-metal Pick: it fires three tiers past the top; at the next Work it fires at its own tier. A `stacks` entry. | `work.test` |
| 5 | A built thing keeps its block for the fight and fires at every Work, unless a card is laid over it on a full course; on the Fell a Lampstone keeps its block only for the Work it is laid, then stands beside the course and still lights. | A Hone laid on turn 1: its block is not free on turn 2, and the card after it fires a tier up on both turns. | `work.test` |
| 6 | Hits on Wren meet her Guard first, then her walls, the nearest the foes first; batter doubles on walls; reach passes them. | Three hits, one of each kind, against two walls and Guard, with the forecast matching each. | `course.test` |
| 7 | The face is the last block; a digging card there digs if its tier reaches the seam and otherwise does as written; ore is paid as the fight closes and never taken back. | A slate Pick on the Fell's face digs; a bare one hits. A prop moves the face. The pack holds the ore after the fight. | `work.test`, the dig and the prop; `course.test`, the ore in `run.mech.course` |
| 8 | Noise bills at a later turn's start: a tell at the next start, an arrival around a turn later, which acts a turn after it comes. | A dig of three on turn 1: nothing comes in turn 1; the tell shows at turn 2's start; the arrival is in at turn 3's or 4's start and does not act that turn. | `noise.test` |
| 9 | One Work wakes one arrival, at the fight's noise level, and the rim shows it before Work. | A dig of six: one tell, one arrival at level two, and the rim's forecast (core's `endTurnPlan`) named it. | `noise.test`, with the arrival at 26 health |
| 10 | A won fight cancels what the noise had told; a written arrival still comes (rule 180). | Two fights that end with one told arrival each: a noise one, a written one. | `noise.test`, the noise one; the pack's tests, the written wave |
| 11 | `noise` writes none of `course`'s state, and charges once. | 6.3's tests: the course's JSON before and after a bill, and a planted write stopped by L62. A test of the pair of modules, not a rule entry. | `noise.test`, on a stub course; `pair.test`, on the real pair |
| 12 | A spike stands, fires at every Work with no further act, adds one to a number with no top, and rings. | Each spike on the bare starter for forty Works: its number is forty. Swing Through before it adds two. Each Work has its ring. A `stacks` entry. | `work.test` |
| 13 | The draw is two more than the course's blocks. | Hands of six, seven and eight on four, five and six blocks; a prop set on one turn makes the next hand one larger. | `course.test` |
| 14 | Each place's dark does one thing, and a lampstone lights every foe. | One example a place. The twins test: an unread intent is the same hidden pick before and after it is lit. | `course.test` |
| 15 | Everything heard goes on to the act's count: what was dug and what a spike rang. | Two fights in a row: the second opens a noise level higher after twelve ore dug, and the same after twelve rings. | `noise.test` |
| 16 | `progress` never falls. | A flat wall and an arrival leave it where it was. `mechanic.contract`'s probe reads it too. | `course.test` |
| 17 | Each piece of the morning takes one thing off Stowe's side. | Four examples on the last fight. | `kit.test`. A piece the chassis cannot say is an `it.todo` with its reason. |
| 18 | A drystone wall at no health goes to the discard pile and frees its block; a spike that is a wall lies flat, keeps its block, takes no hit, and stands again when it next fires. | A drystone wall hit past its health leaves and its block is free; a Fold hit past its health lies flat, its block stays taken, and at the next Work it stands again. Topple to the right of a drystone wall frees its block. | `work.test`, the Work's part and the Topple; `course.test`, the hit's part (`beforeBlock`) |
| 19 | A thing built on the last block covers the face. | A wall on the Fell's fourth block: a Pick cannot be laid there, and no card digs. A prop moves the face past it, and a Pick on the fifth block digs. (Topple throws down walls to its left, so it cannot clear the last block; promise 18 shows it freeing a block.) | `work.test`, the dig; `row.test`, the laying |
| 20 | A fight's first hand holds up to two built things, in the shuffle's order. | A deck with a wall and a lampstone opens with both in every one of twenty shuffles; a deck with four built things opens with the first two the shuffle gave. An `exact` entry. | `course.test` |
| 21 | On the Fell a foe that stands unlit when it acts strikes past Guard, not past walls; a night thing in the dark shies once when a set-down light first falls on it. | Two wolves and Guard 9: the back wolf's hit lands whole, and lands on a wall when one stands. A Lampstone laid: the back wolf loses its move and its next hit meets Guard. A second light does not make it shy again. A Noonman does not shy. | `course.test`, with the back wolf's bite lost |
| 22 | Struck Lode's ore is ore dug and not the seam's, and its ring is that ore falling. | It makes one noise a Work, a Muffle to its left quiets it, Burst the Vein counts the ore, and `progress` does not move. | `work.test` |
| 23 | At the forge less ore than one plain seam holds raises one card one tier, up to the place's metal (3, 4 or 6 ore of its metal, fork dig-price). | On the Fell four ore raise a slate Pick to bluesilver and a second four do nothing to it. Ore keeps its metal (4.2): a Salt fight pays salt-iron, six of it buy a tier and five do not, and eight bluesilver ore in the Hall raise nothing past bluesilver. Rubble is never offered. The module's `hub`, not a rule of the fight. | `course.test`: the menu by metal, and the raise stepped on the board; `pack.test`, Rubble; `forks.test`, the forge between an act's fights |

| 24 | A foe that snaps, struck by a card laid this Work while no wall stands on the course, snaps back at Wren at once for its number, which meets her Guard; a wall laid to the left of the hits turns every snap. | Two Picks then a wall against a wolf that snaps: two snaps; the wall first: none. A foe the hit fells, or turns to stone, does not snap. On the pack's fight 1 the snaps are the engine's own hits on Wren. | `first-minute.test` |
| 25 | Drive Home hits for its size once, and once more for each fire before it this Work: a card fired twice counts twice, and so does a thing standing to its left. | Alone: M. Third in a row: 3M. After Swing Through on a Pick and a Brace: 5M. After a standing Cairn: 2M at a tier up. | `first-minute.test` |
| 26 | A full course always leaves a way to clear a block: when no block is free, a card may be laid over a thing that stands, which goes to the discard pile. | Four things filling the Fell's four blocks: every block may be laid over, a Pick laid on the Cairn's block sends the Cairn to the discard pile and fires there; with rime on two blocks only the built blocks open; with a block free none does. The Salt's first fight with the four spikes and eight more kinds, which never ended, ends inside the turn cap. | `probes-r3.test`, LN32 (2) |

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
| A hit out of the dark that passes a wall, or a Noonman that shies | Promise 21's example | `course.test` |
| A first hand of three built things | Promise 20's example | `course.test` |
| Temper raising an edge to its left (a third way left, beside a word and "next") | The left-untouched example, on a planted copy of the Work | `work.test` |
| An arrival's level that forgets the level the act's count opened the fight at | The opened-and-marked example (2.10) | `noise.test` |
| A shy the chassis never hears (round 1's stand-in `hesitate`): the night thing still acts | Promise 21's example, the back wolf's bite lost | `course.test` |
| An arrival brought in at its content's health, not its weight | Promise 9's weight example | `noise.test` |
| The pack's ore as one count, so Fell ore buys roots-metal in the Hall | Promise 23's example by metal | `course.test` |
| The forge priced and capped by the Fell in every act, or the Hall's stopped at salt-iron; Rubble offered | Promise 23's examples by metal; the Rubble example | `course.test`, `pack.test` |
| A card's words that stop saying what it does (Sledge's every foe, Brace's +1, Dazzle's lit, Read the Grain's and Muffle's "to the right", Topple's "to the left", a spike's per point), or read the default tuning, not the game's | The table of section 3 at slate; the variant's magnitude in a Pick's words | `course.test` |
| A light worth nothing on the Fell, ore at the Fell's price everywhere, no draw share in the ore's price, no cap on the horizon | The value's examples by term | `course.test` |
| "Shied" said for a foe that lost no move | A Pail and a Lampstone in one Work | `course.test` |
| dig-price's policies that never reach the player; acts that never forge, play the unraised deck, or spend ore twice; unpaired policies; the forge's last offer taken | The examples on `playUnits` (the greedy player) and the act's record of each forge | `forks.test` |

### 16.4 Forks for T5

`bible/forks.json` holds the forks. Each has the measure that settles it, its direction, its player, its population
and its arms, written before anything is measured. None is a win rate alone. An arm's `sets` are content paths, as a
variant file writes them (core `variant.ts`), so a fork kept open becomes a variant by copying its arm's `sets`. The
probes stage runs the file's `job` (`harness/jobs/T5.job.ts`), which prints its bill first: 26 arms at 20 dev seeds,
40 for `fell-light`. The file is the source, and the table below says each fork in short.

The first arm of each fork is `as-decided`, with no `sets`. The player is the reference player: the engine's
searching player (`makeBot` `t2` at the expert's weights), whose leaf adds the modules' `value`. LN23
reshaped round 2's ten forks: F5 (the Fell), F7 and F9 are read together on the Fell, F1 and F8 gained arms, and the
switches are the modules' tuning.

| Fork | Round 2's | Its other arms | Measure | Direction | Waits on |
|---|---|---|---|---|---|
| `fell-turn` | F5 on the Fell, F7, F9; LN23 (1) | `fell-five-blocks` (`lengths` 5, 5, 6); `first-hand-one` and `first-hand-none` (`firstHand` 1, 0); `flat-wall-leaves` and `flat-wall-open` (`wallFlat`) | On the Fell's seven fights, with the bare starter and the Fell's four decks, under one leaf: (a) the share of turns where the chosen order beats an order of the same cards taken at random by 5 of Wren's health; (b) the share of turns a sequenced budget turn could stand in for, a flat wall not counted as standing; (c) the mean of free blocks at a turn's start | (a) higher, and not below round 1's 44.8% (LN23); (b) under 8% (LN20). Of the arms that hold both, the one with the highest (a). (c) is reported, not judged. | — |
| `fell-light` | F8; LN23 (2) | `lamp-free` (`lampFree`: on the Fell a Lampstone holds its block only for the turn it is laid, then stands beside the course); `lit-takes-a-tier` (`litTier` 1: a hit on a lit foe fires a tier higher) | In the Fell's three several-foe fights, for the reference player held to never laying a wall and a light in one turn: health lost a fight with the deck as it is, against the same deck and draws with its Lampstone never laid, and against a Brace in the Lampstone's slot; beside each, the share of fights a light is laid in | Lower with the light than in both controls. Of those arms, the one where a light is laid most. | — |
| `spike-bill` | F1; LN23 (3) | `ring-and-a-half` (a ring is one and a half noise: noise `ring` 15); `spike-two-blocks` (`spikeWidth` 2: a spike keeps two blocks, a cost of another kind) | Over the Fell's act in order, for each spike: health lost to arrivals an act with the starter and the spike, less the same with a Pick in its place; beside it, acts cleared with the spike less with the Pick. For Struck Lode, also against its loose ore truly silent (`lodeHeard` false). | Above zero is the bill being real, and acts cleared with the spike stay at or above the Pick's. Of the arms that hold both for all four spikes, the largest bill (P1). | — |
| `walls` | F2 | `guard-first` (`wallsFirst` false) | Over the twenty fights and their place's four decks: the share of turns a wall stands; the mean turns of the mason deck's fights; the share of each deck's fights that build a wall | Walls built in more decks' fights than the mason's, with the mason's fights no longer | — |
| `won-fight` | F3 | None. Its other arm, a cleared room bringing in what the noise told, needs a core path: the chassis ends a cleared room (rule 180) before a module can bring an arrival in. | Over the twenty fights: the share of digs made on the turn that wins the fight; health lost to arrivals for each ore dug | Fewer digs on a winning turn, while a fight with a spike standing can still end | A core path for its other arm |
| `seam-pay` | F4 | `pays-whole` (`seamPays` "whole") | Over the twenty fights: the share of fights the seam is dug in part, whole, and not at all | A middle share for each: a dig that is sometimes right | — |
| `course-length` | F5 in the Salt and the Hall | `four-four-five` (`lengths`), with the Salt's and the Hall's foes at draft-1's size beside it, as the simulation's `foeScale` plays them on four and five blocks (`sizeSets` in `content/foes.ts` gives the content paths; a test holds every arm's foes to the size its lengths give). Round 2's three-four-five is four-four-five on these fights, and the Fell's length is `fell-turn`'s, so it has no arm. | By place, on the Salt's seven and the Hall's six fights: the share of turns a sequenced budget turn could stand in for; the share where the chosen order beats a random order by 5 of Wren's health; the cards drawn a turn; the share of turns the row is within 5 health of the best row a beam four times as wide finds | Lower on the first, higher on the second, with no more cards a turn than the screen holds (ask `T3-course-screen-r2`) and the beam's share not falling | — |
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
| Growth systems | `plan.growth`: the five of section 7. |
| Archetypes | `plan.archetypes`: `edge`, `mason`, `lamplight`, `lode`. A card's archetype is its `mech.course.arch`: core's `Archetype` names only the first game's. |
| The hub's places | `plan.hub`: the bunk, the forge, the counter, the thing raised on the house. The forge's price is `forgeOre` in the course's tuning. |
| Promises | `plan.promises`: the twenty-three of 16.2, from `PROMISES` (promise N is `PROMISES[N - 1]`). |
| Counts | `plan.counts`: three acts, three places, the people and the bosses as `bible/story.ts` names them, four archetypes, four spikes, one seam a fight, twenty-three promises. The pool's, the relics' and the encounters' counts are the harness's content plan (`content.counts` in `yard/harness/targets.ts`). A3 writes the game's into the plan when it writes the pool. |
| Spikes | Not a field of `Plan`. The four are the cards of kind `spike` in `mechanics/course/kinds.ts`, each with its archetype. |
| The risk resource | Not a field. Noise, its marks, the noise level and the act's count are `noise`'s state (6.2). |
| Damage channels and statuses | Not fields. The channels (tools, walls, light, ore) are read from the cards' ops. The pack's statuses are `rise` and `ravenous`. Guard is the chassis's Block; Stone and Shy are its Hesitate; Rime and Lit are the course's state. |

No identifier carries the title or the hook (LN12): the modules are `course` and `noise`.

## 18. Decided in this seat

Each can be undone. Section 15 holds the seven that answer a judge. Round 1's choices that still stand are in
`results/T3/r1/p0/synthesis.md` in the run. These are round 2's.

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A wall at no health lies flat and keeps its block | It leaves the course (round 1); or its block may be laid over | 13.2: the wall that leaves left nothing built in about 12% of the Fell's turns after every other change; laid over, the count leaned on flat walls (13.10) | Fork F9; `--set wallKeeps=false` or `wallOpen=true` |
| A fight's first hand holds up to two built things | None (round 1); one; all | 13.2: without it a player who does not dig reads 11% to 17%; with it 0.0% and 5.5% | Fork F7; `--set setFirst=0` |
| The starter's third Brace is a Lampstone | Round 1's starter; a Hone; a second wall | 13.2 and 13.10: a Hone is not laid at slate; two walls double the Fell's fights | A3 sets the starter; `--set starter=...` |
| On the Fell an unlit foe's hits pass Guard, and a night thing shies from a light | Unread intents only (round 1); a light that weakens what it lights (the Salt's rule again); reach by light | 13.5: the dark cost 1.7 health a several-foe fight and now costs 5.5; a light is laid in 15.8% of them against 0.8% | Fork F8; `--set fellDark=unread;fellLight=read` |
| The course is four, five, six blocks | Four, four, five (round 1) | 13.6: 97.5% won against 97.0%; order worth health in the Salt in 74.1% of turns against 58.9%; the beam finds the row in 83.9% of turns against 88.1% | Fork F5; `--set saltCourse=4;hallCourse=5` |
| The Salt's and the Hall's foes are resized for the longer course (1.25 of their health, 1.2 of their hits) | Leave them | Round 1 did the same for the Fell on four blocks; unresized, every deck won every fight of both places at 6 seeds | `--set resize=false` |
| A spike's ring is carried to the act's count; one noise a Work | Its own fight only (round 1); two a Work; its number | 13.3: the loudest of five settings at which no deck does worse with its spike than without | Fork F1; `--mode bill` reads all five |
| Struck Lode's ring is its ore: one noise a Work | Its number (round 1); a ring and its ore both heard | 13.3: its deck cleared 25% of the Salt's acts by its number, 0% at two a Work, 80% at one | `--set lodeNoise=count` or `ore` |
| The forge's draft price is a plain seam's ore for a tier; the act's count steps every twelve noise | Dearer or cheaper; round 1's six | 13.4: at these two numbers no act's best player is the one that takes no ore, and in the Salt and the Hall it is not the one that takes all | Fork F10; `--set forgeCost=...;actStep=...` |
| The ladder's top is 24 and the dig column is 1, 2, 3, 4, 7 | 20, and 1, 1, 2, 3, 5 (round 1) | LN20 (7) asks for the jump. The dig column was changed so that the dig's price is its noise and not four fires of a Pick; it was not measured apart from the rest | A3 sets both; `--set top=20;dig=1,1,2,3,5` |
| The Fell's mason holds one wall fewer and a second Topple | Round 1's two walls and one Topple | With walls that keep their block it cleared half its Fell acts on three walls, and two thirds to five sixths on two | A3 writes the decks |
| The simulation's leaf was mended in two places, and holds the cap of eight | Leave round 1's | 13.1: it held damage back with a spike standing; a course reached nine | `--set leafR2=false;cap=99` |
| Round 1's outputs are kept beside round 2's, and `--r1` plays round 1 | Overwrite them | The brief asks for the numbers beside the last round's | — |
| The stricter count of 13.2 is reported and not taken as the measure | Take it as the line | LN20 names the referee's count, and a flat wall holds its block and fires at that Work | Read 13.2's bullet on the stricter count as the result: the Fell then owes a thing that stays standing |

## 19. Open, worst first

1. **The contract is built and wired.** X4 and X4b (`yard/packages/core/src/mechanic.ts`;
   `docs/yard/harness/X4-contract.md`) are on the trunk, and both modules state every member delve leans on (16.1).
   With the modules' value at the leaf the reference player digs: at dev seed 0 it touched the seam in 52.5% of
   `seam-pay`'s 80 fights (23.75% in part, 28.75% whole), against 12.5% before. The forks are measured on that player.
   What the contract still lacks: a count of a card's tier for core's operations (the course needs none), an
   operation that mends an enemy (promise 17's dew waits on it: ask `T4-mend-enemy`), and a core path for
   `won-fight`'s other arm (ask `T4-won-fight`). The text game marks every slate card "+", because core calls any tier
   above bare upgraded (ask `T4-tier-word`).
2. **A light on the Fell is laid, and is not shown to pay** (13.5). The dark has a cost and a light is laid in a real
   share of several-foe fights. Against the same deck with the Lampstone never laid, laying it is about even for a
   player who does not dig (3 against 3.4 health against three wolves) and worse for the simulation's
   digger (16.8 against 9.4). Part of that is this file's player, which builds a wall and a light in one
   turn. Part may be the rule: a light holds a block for a fight that lasts four turns. Fork `fell-light` (F8)
   measures two bolder arms against two controls on the real module (16.4).
3. **By the stricter count the Fell's walls lie flat** (13.2). The referee's count is under LN20's line. Counting a
   flat wall as not standing it is 30.4% for the starter. Nothing on the Fell stays standing through a hit of
   eighteen. LN23 (1) takes the stricter count as the line: fork `fell-turn` measures it on the real module, beside
   the order share, against a five-block Fell, a first hand of one or none, and a flat wall that leaves or is open.
4. **A spike's bill is still the smaller half** (13.3). Carried to the act's count it is paid and it is not a trap,
   and it is about a noise level at the act's boss and a few health. Twice as loud costs two decks their acts. So the
   noise has little room between too quiet and a trap. Fork `spike-bill` (LN23 (3)) measures a setting between,
   one and a half noise a Work, and a cost of another kind: a spike that keeps two blocks.
5. **The Salt asks for more than the Fell's forge gives, and the Lode deck is too weak in the Hall** (13.4). The
   Fell's players forge 1.61 to 5.43 tiers, and a deck with six cards forged clears 57.5% of the
   Salt's acts against 93.8% with all. So the dig on the Fell is under-priced by the next act and nearly
   every ore is worth taking. The Lode deck clears 5% of the Hall's acts with its spike. A3 and A4.
6. **The decks are past the foes in the Salt and the Hall.** The searching player wins 97.3% overall, above the
   line `verdict.blind` sets, so no win rate here measures balance. The Fell is no longer won every time
   (95.2%), which is why its starter arms can now show a spike winning a fight.
7. **A prop has no cost** (13.6). It is laid in nine fights of ten, and in the Hall it takes the course to the cap of
   eight in 54.6% of fights, with ten cards drawn. A3 prices it; the graphics lane measures the screen
   (`T3-course-screen-r2`).
8. **No run puts the five drafts, or the course and Dusk, on the same fights** (LN19; the referee's reading 7).
   "The other way" says what a round on Dusk would owe.
9. **Temper is the steepest spike.** In the example a slate Pick hits for 44 on turn 5. A tier past the top adds 10,
   and nothing caps it. A3 and A6 own the number.
10. **The screen is not drawn** with the course on it (`T3-course-screen`, `T3-course-screen-r2`).
11. **Not simulated:** rewards, keepsakes, the house, the run layer, and a deck carried across a seam.
12. **"The lampstone lantern"** (4.3) sits beside As We Descend's Lantern on the list, as two referees noted. The
    name is the story's.
