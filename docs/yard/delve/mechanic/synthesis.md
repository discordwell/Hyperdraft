# The course: delve's mechanic, decided

Stage T3 (mechanic) of *The Buried Sun* (working id `delve`), round 2, the revise, 2026-12-08. Round 1's synthesis
stands as the base, by the maintainer's judgment of it (LN20): the course, built from five drafts (`draft-1.md` to
`draft-4.md`, `draft-codex.md` beside this file) and three judges. This round changes what that judgment, the
referee's findings and the stage's verdict name, and nothing else. Each change is measured in the simulation
(`synthesis/sim.ts`, section 13) and reported beside the last round's number.

Section 14 says what was taken from each draft. Section 15 says where the judges disagreed and how to overrule.
"The other way" keeps Dusk, the alternative the theme stop names.

Every number of a card, a foe or a tier in this file is a draft number, set so the simulation's players spread. A3,
A4 and A6 set the game's. No target's number is written here: targets live in `yard/harness/targets.ts`.

## On one page

- **What is scarce.** Room on the course, a row of blocks: four on the Fell, five in the Salt, six in the Noon Hall.
  Wren draws two more cards than the course has blocks, every thing she builds keeps its block for the fight, and a
  card is worth what its place in the row lets it do.
- **The turn.** Draw. Lay cards into the free blocks, in the order you choose; a card takes as many blocks as its
  width. Press **Work**: the row fires once, left to right, and a card changes the cards to its right. Then the foes
  act on what they showed.
- **What stays.** A built thing (a drystone wall, a lampstone, a hone) stands in its block for the fight and fires at
  every Work. A wall knocked flat keeps its block and stands again. Every fight's first hand holds two built things,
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
| The contract's eight | Section 6.4 gives each with what the chassis does today, its smallest signature, another game's use and its example. | Round 2's three new rules fit inside three of the eight. | 6.4 |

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
is its only cost. A block is free when nothing is built in it (a flat wall still keeps its block) and rime does not
cover it. Any card may go in any free
block: no block asks for a kind of card. Until Work is pressed a laid card can be lifted back, and nothing is spent.

### 2.3 Work

Press Work and the course fires from left to right. Each laid card fires once in its block. So does every built
thing, the one laid this turn included. A card fires at its **tier** (2.7), raised by anything to its left that
raised it. After the Work, laid cards go to the discard pile, cards marked **used up** leave the fight, built things
stay, and every card still in the hand goes to the discard pile.

Before Work is pressed, each block shows what will fire there and at which tier, the seam's face shows what a dig
would take, and the rim of the light shows what the noise of this row would wake (2.10). The Work is public and has
no chance in it, so what is shown is what happens.

### 2.4 Position, in two words

- **Next**: the block just right of this card's last block. If nothing is there, the effect does nothing, and the
  block says so before Work.
- **To the right**: every block right of this card.

A card may read what stands to its left (Topple throws down the walls to its left). No card changes a card to its
left. "Fires twice" means the whole card happens twice in its block before the Work moves on.

### 2.5 Built things

A card that **stands** is built when the Work reaches it. It keeps its block for the rest of the fight, and its block
cannot be laid in. It fires at every Work. Every built thing stands until the fight ends: a lampstone, a hone, a
spike, and a wall too. A wall whose health is gone **lies flat**: it takes no hits, it still keeps its block, and it
mends at the next Work and stands again. Only Topple takes a wall off the course.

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
place's own edge take a plain seam, or one Mattock on the face: the dig's price is its noise, not the hits it gave
up. Its last step is the steepest too.

### 2.8 Guard, walls and the foes' turn

Foes show their intents at the start of Wren's turn, unless the place's dark hides them (2.11). After the Work each
foe acts on its intent, front to back. A hit on Wren strikes her walls first, the standing wall nearest the foes
first. What passes them strikes her Guard. What passes that strikes her. Guard goes at the start of her next turn. A
wall keeps its health. A foe never chooses between Wren and a wall: walls stand in the way. Some foes **batter**
(their hits strike walls twice as hard) and some **reach** (their hits pass the walls). A hit out of the Fell's dark
passes Guard (2.11). Wren's hits strike the **front** foe unless the card says otherwise. Some foes leave **rime**:
the rightmost free blocks are frozen through her next turn.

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
  (the start of the turn after the tell, or the one after that) one thing of the place comes in. It shows its intent
  at once and first acts in the foes' turn after the turn it came in (L117).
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
drawn before the rest, in the order the shuffle gave them. So every fight opens on the course's own question: what
to build, and where it will stand for the fight.

### 2.13 The end of a fight

The fight is won when every foe in the room is down and no written arrival is still to come. It is lost when Wren's
health reaches nothing. The course never ends a fight by itself (`secondWay` is false).

## 3. The cards

The pool's kinds, at the card's tier (M and D from 2.7). The simulation plays these twenty. A3 writes the pool;
these are its seeds.

| Card | Width | Kind | Text |
|---|---|---|---|
| Pick | 1 | edge, digs | Hit M. On the seam's face, dig D. |
| Mattock | 2 | edge, digs | Hit 2M+2. On the seam's face, dig 2D. |
| Sledge | 3 | edge | Hit every foe 2M+2. |
| Chisel | 1 | edge | Hit the farthest foe M. The next card gains a tier. |
| Brace | 1 | move | Guard M+1. |
| Swing Through | 1 | move | The next card fires twice. |
| Read the Grain | 1 | move | Every card to the right gains a tier. |
| Set a Prop | 1 | move, used up | The course gains a block for this fight. |
| Drystone Wall | 1 | stands | When it first fires it stands with health 2M. Each time it fires after that, in the same Work or a later one, it mends M. Hits on Wren strike walls first. At no health it lies flat and keeps its block. |
| Lampstone | 1 | stands | Every foe is lit. |
| Hone | 1 | stands | The next card gains a tier. |
| Topple | 1 | move | Throw down every drystone wall to the left: hit the front foe for their health. They go to the discard pile and their blocks are free. |
| Dazzle | 1 | move | Hit every lit foe M+1. |
| Pail of Daylight | 1 | move, used up | Every night thing turns to stone for a turn (it loses its next move) and takes 10. |
| Muffle | 1 | move | Digs to the right make no noise this Work. |
| Burst the Vein | 1 | move | Hit every foe for the ore dug this fight. |
| Temper | 1 | spike, stands | At each Work: Temper +1. Every edge fires that many tiers higher. Rings. |
| Raise the Fold | 1 | spike, stands | Stands as a wall with health 2M. At each Work: Fold +1; every wall mends 4 more for each point of Fold and hits the front foe for what it mends. Rings. |
| Light the Room | 1 | spike, stands | Every foe is lit. At each Work: Shine +1, and every foe takes 5 for each point of Shine. Rings. |
| Struck Lode | 1 | spike, stands | At each Work: Lode +1; every foe takes 3 for each point of Lode, and one ore is shaken loose into the pack. While it stands, every ore dug from the seam also hits every foe for 3. Its ring is that ore falling. |

Three rules the first round's text left open, now written (the referee's finding 4):

- **A thing on the last block** covers the face (2.9).
- **Struck Lode's ore** is ore dug, though not the seam's. It is heard as ore is (one noise, which a Muffle to its
  left quiets), and that noise is the spike's ring: it makes no other. It goes on to the act's count, and Burst the
  Vein counts it. It is not the seam's ore, so `progress` (6.1) does not read it.
- **A wall fired twice in the Work it is built** stands on the first fire and mends on the second.

Three names changed, each for a word that meant two things (finding 7). The card Glare is **Dazzle**: "the glare" is
the Noon Hall's dark. Ring the Vein is **Burst the Vein**: it makes no ring, and a ring is a spike's noise. The
Salt's status Hungry is **Ravenous**: the heat-hungry of the Noon Hall never were Hungry.

**The starter.** Two Picks, a Mattock, a Chisel, a Swing Through, a Read the Grain, two Braces, a Drystone Wall and
a Lampstone, all slate: ten cards on a four-block course, six drawn a turn. Three change the card to their right, one
is two blocks wide, and two stand. The first hand of every fight holds the wall and the lampstone (2.12), so the
first turn of the first fight asks all of it: which cards get the four blocks, in which order, and whether a block
goes to something that stays. Round 1's starter had a third Brace where the Lampstone is. What the change did is
measured in 13.2.

## 4. What is built in a fight, and what is made from what was found

### 4.1 The built things, by the story's names (story section 13)

| The bench's thing (LN10) | This world's | In the course | Made from |
|---|---|---|---|
| a wall with health | **Drystone Wall** | Stands with health; mends each time it fires after; hits on Wren strike it first. At no health it lies flat and keeps its block. Topple throws it down for its health. | slate, salt-block |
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
waits behind the deepest and loudest digging. The upgrade is the tier: any card anywhere shows its next tier's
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
| Build | The Hanging House, raised one thing an act; walls and props in a fight | Every built thing keeps its block for the fight: a wall, a lampstone, a hone, a spike. Every fight's first hand holds two of them (2.12). The Mason archetype builds as its plan. | Stacked blocks standing on their block of the course; a flat wall lies in its block |
| Survive the night | One night above for the whole run; below, each place's own dark | What the dark of the place does (2.11): on the Fell it strikes past Guard, and a light makes night things shy. What the noise wakes. Light as a block spent. | What stands past the light is printed in the dark's ink with a moonlight rim; an unread intent is a dashed stamp |

## 6. The contract with the engine (DESIGN 6.1; design-generic A.2)

Two modules. `course` has the role `defining`. `noise` has the role `risk`. They are apart: each has its own state,
and `noise` writes none of `course`'s.

### 6.1 `course`, the defining module

| Member | What it is |
|---|---|
| `check` | Card data `CardDef.mech.course`: width, kind (edge, move, stands, spike), digs, used up. Encounter data `EncounterDef.mech.course`: the seam (metal, ore) and any change to the course's length. Faults: a width no course of the game fits; a card that changes a card to its left; a spike with a top, a condition or no ring; a block that asks for a kind of card; a built thing that leaves its block by any way but Topple. |
| `tuning` | The tier table (M, D), the course's length by place, the cap of eight, the draw's two over, the first hand's two. |
| `init` | Blocks from the place, keepsakes and the house. Nothing built. The seam from the encounter. The four spike numbers at nothing. |
| `legal` | None inside the turn. The turn's one action is `endTurn`, and its payload `mech.course` is the row: a list of (card, first block). Laying and lifting are the client's staging, not state. |
| `canPlay` | False for every card: no card is played alone. |
| `apply` | The row is checked (each card's width fits free blocks; no block twice) and resolved once, left to right. It emits `fired`, `built`, `dug` (ore, muffled or not), `rang`, `fell`, `widened`, `shied`. |
| `hooks` | `turnStart`: rime thaws. `turnEnd`: the Work, before the foes act. Beyond the contract's five hooks it needs the eight things of 6.4. |
| `won`, `secondWay` | Never; false. The seam is an objective that pays, not a way out. |
| `progress` | The seam's ore dug this fight over the seam's ore at the start, at most 1. Nothing a foe or the noise does lowers it. Struck Lode's loose ore is not the seam's and is not read. |
| `vocabulary` | Operations: hit, guard, dig, stand, mend, throw down, fire twice, gain a tier, widen, light, turn to stone. Selectors: next, to the right, the front foe, the farthest foe, every foe, every lit foe, walls to the left. Counts: free blocks, built things, ore dug this fight, Temper, Fold, Shine, Lode. Conditions: on the face, lit, a night thing, reaches the seam. One op it lends to intents: rime. |
| `rules` | One entry each, with its example: `course.work-order` (exact), `course.width`, `course.next` (exact), `course.tier` (stacks), `course.stands`, `course.wall-flat`, `course.spike` (stacks), `course.walls-first` (exact), `course.face`, `course.face-covered`, `course.draw`, `course.first-hand` (exact), `course.used-up`, `light.fell` (exact: unlit when it acts), `light.fell-shy`, `light.salt`, `light.hall`. |
| `observe` | Each block: what stands there, rime, a wall's health or that it lies flat, a spike's number. The seam's ore and metal, and which cards in hand reach it. Lit, per foe. The module hides nothing: the hidden parts of a fight are the draw pile and unread intents, both the chassis's. |
| `narrate` | A line a block for the text game: "3: Pick at salt-iron, hits the Shell-Beast for 12". |
| `features` | Course length, free blocks, built things by kind, each spike's number, walls' health, mean edge tier in hand, position cards in hand, ore dug, ore left and whether the hand reaches it, foes standing unlit. |
| `frameTags` | built, spike-fired, dug, wall-flat, rime, widened, shied, big-row. |

### 6.2 `noise`, the risk module

| Member | What it is |
|---|---|
| State | The fight's noise, its marks (the noise level), whether a tell is owed, the arrivals told (each with its turn and its level), and the keys of what it has already charged. In the run: the act's count. |
| `check` | Encounter data `EncounterDef.mech.noise`: the kind the place sends. Faults: a kind it sends that carries a rime intent (rime takes blocks, `course`'s limit); a kind with no picture of its own; a tuning that lets an arrival act the turn it comes in. |
| `tuning` | The step of a mark (3 noise). The act's step (12 noise a level, a draft). What a level adds to an arrival (three tenths of its health, 2 to each hit, drafts). The tell's delay (one or two turns). What a cell opened adds to the act's count (1; a vein's cell, 2). |
| `init` | The noise level from the act's count. If it is one or more, a tell is owed on the first turn. |
| `legal`, `apply`, `canPlay` | None. It has no action and gates no play. |
| `hooks` | `turnEnd`, after the course's Work: it reads the Work's public events (`dug` not muffled, `rang`), adds the noise, counts the marks passed and owes a tell. `turnStart`, before the course's: a told arrival whose turn has come enters through the chassis's arrival and is just in; an owed tell is shown and becomes a told arrival. At the fight's close: what was dug and what was rung is added to the act's count. |
| Writes | Its own state, and arrivals through the chassis. Nothing else. |
| Never writes | A block, a laid card, a built thing, a wall's health, a tier, a spike's number, the seam, the ore dug, the pack, the hand, the piles, Wren's health. The kinds it brings carry no rime, the one intent that takes blocks. |
| `won`, `progress` | False; 0. |
| `vocabulary` | noise, mark, heard, tell, arrival, noise level. It gives cards no operation. |
| `rules` | `noise.heard` (what makes noise, and what a Muffle quiets), `noise.mark`, `noise.bill` (exact: a tell at the next turn's start; the arrival in at the start of the turn after that or the one after; it first acts in the foes' turn after the turn it came in), `noise.one-a-work`, `noise.level` (stacks), `noise.won`, `noise.act-count`. Each with its example. |
| `observe` | The rings on the seam's face (no number), the tell, the arrivals told (kind and weight), and the price: what the next mark would wake. |
| `narrate` | "Something stirs past the light." |
| `features` | Noise to the next mark, the noise level, the weight of what is told, the act's count. |
| `frameTags` | heard, told, arrived, never-came. |

### 6.3 The gate's third part, by structure and by test

- **By structure.** `noise` holds no reference to `course`'s state. It reads two public events and one number of the
  run. Its one output is an arrival, at a later turn's start, never in the Work that made the noise.
- **By test** (draft-codex's): on a live fight, take `course`'s state as JSON and the set of rows it would accept;
  run `noise`'s bill; compare. Both are unchanged. A second test replays a turn and reads that nothing is charged
  twice (the keys).
- **The bill never lands on the limit.** Blocks are `course`'s limit. An arrival is a foe of the place with shown
  intents, and a hit on Wren meets her walls as any hit does: that is the chassis's damage step, not a write by
  `noise`. Rime does take blocks, so no kind the noise brings may carry it: `noise.check` holds that.
- **Round 2's two rules run the other way.** A light makes an arrival shy, and a spike's ring goes on to the act's
  count. In the first, `course` changes a foe's next move through the chassis. In the second, `noise` reads one more
  public event of `course`. Neither is a write by `noise` to `course`.

### 6.4 The eight things the contract lacks, each with its smallest signature

`packages/core/src/mechanic.ts` (X4) is being built, and design-generic A.2 gives it five hooks: `turnStart`,
`turnEnd`, `cardPlayed`, `cardDrawn`, `enemyDefeated`. Delve is its first client. Each of the eight below says what it
is, where the chassis does the nearest thing today, the smallest signature that serves `course` and `noise`, what
another game would use it for, and the example that proves it. They are the ask `T3-contract`. Round 2 adds no
ninth: its three new rules each fit inside one of the eight, and each is marked *round 2*.

**1. A hit on the player, met by a module before Block.**

- *Today.* `dealHit` (`engine/damage.ts`) computes the hit, then Block absorbs it (rule 72), then health is lost.
- *Needed.* Walls take a hit before Guard does. Two kinds of hit differ on walls. *Round 2:* a hit out of the Fell's
  dark skips Guard.

```ts
type PlayerHit = { readonly amount: number; readonly by: EnemyUid | null; readonly tags: readonly string[] };
type PlayerHitAnswer = { readonly pass: number; readonly block: boolean };
// in Mechanic.hooks:
readonly playerHit?: (es: EncSim, s: S, hit: PlayerHit) => PlayerHitAnswer;
```

- `tags` are words the content puts on an intent's damage part (`batter`, `reach`). The chassis carries them and
  never reads them. `pass` is what goes on, from 0 to `amount`. `block: false` sends it past Block.
- It is called in `dealHit` after `computeHit` and before Block, only when the target is the player. The forecast
  and Tier 0's fold already call `dealHit` on a copy, so they follow with no second path.
- *Another game:* a bodyguard, a parry, a ward that eats the first hit.
- *Example:* three hits, one plain, one `batter`, one `reach`, against two walls and Guard; then one from an unlit
  foe against Guard alone.

**2. The end-turn payload, offered to the turn search by the module.**

- *Today.* `endTurn` carries `spend` and `optionalFirst` (`actions.ts`), and the first game's spend is chosen at the
  leaf. A.2 already gives `endTurn` a `mech` record.
- *Needed.* The row is the whole turn, and only the module can list rows.

```ts
readonly plans?: (es: EncSim, s: S, value: (payload: Json) => number, width: number) => readonly Json[];
readonly accepts?: (es: EncSim, s: S, payload: Json) => Fault | null;
// and the hook takes its payload:
turnEnd: (es: EncSim, s: S, payload: Json | undefined) => void;
```

- `plans` returns at most `width` payloads for this module's entry of `endTurn.mech`, best first. `value` is the
  search's own leaf, which the module may call on a part-built payload: `course` builds rows from left to right under
  a beam of `width`. `accepts` lets `step` refuse a row that does not fit.
- *Another game:* the first game's spend, a set of cards; any turn that ends on a chosen arrangement.
- *Example:* the same hand's two orders give two payloads with different values, and the search returns the better.

**3. The turn's draw, set by a module.**

- *Today.* `tuning.draw` plus `drawPerTurn` statics (`engine/turn.ts`).
- *Needed.* Two more cards than the course has blocks, which changes inside a fight. *Round 2:* the first hand
  holds up to two built things.

```ts
readonly draw?: (es: EncSim, s: S, base: number) => number;
readonly opening?: (es: EncSim, s: S, pile: readonly CardUid[]) => readonly CardUid[];
```

- `draw` gives the cards drawn at this turn's start. `opening` is called once, after the fight's first shuffle, and
  returns the same cards in the order they will be drawn. The chassis checks it is the same set.
- *Another game:* a hand that grows with a resource; a card that is always in the first hand.
- *Example:* hands of six, seven and eight on four, five and six blocks; a prop makes the next hand one larger; a
  deck of two built things opens with both.

**4. A module's state in the run, what it adds as a fight closes, and its act between fights.**

- *Today.* A module's `S` lives in the encounter. Rewards are the chassis's (`run/rewards.ts`).
- *Needed.* The act's count outlives a fight. Ore goes to the pack as a fight closes. *Round 2:* the forge spends
  ore between fights.

```ts
readonly initRun?: (game: Game) => R;                       // plain JSON, in the save: RunState.mech[id]
readonly actStarted?: (r: R) => R;                          // the act's count starts again
readonly closed?: (es: EncSim, s: S, r: R, outcome: "victory" | "loss") => { readonly run: R; readonly rewards: readonly Reward[] };
readonly hub?: {
  readonly legal: (run: RunState, r: R) => readonly MechAction[];
  readonly apply: (run: RunState, r: R, a: MechAction) => R;
};
```

- `init` already receives the run and reads `RunState.mech[id]` from it.
- *Another game:* a reputation that carries between fights; a workshop.
- *Example:* two fights in a row: the second opens a noise level higher after twelve noise; the pack holds the ore;
  the forge takes a seam's ore and a card comes back a tier higher.

**5. An arrival a module owns, which the cleared-room rule leaves alone.**

- *Today.* Waves are written in the encounter. A room with no enemy brings the next wave in at once, and an elite's
  last wave comes again (`engine/waves.ts` `checkCleared`, rules 180 to 182).
- *Needed.* The noise tells an arrival for a later turn. A cleared room neither waits for it nor brings it in early:
  the fight is won and it never comes.

```ts
// on EncSim:
tellArrival(owner: MechanicId, enemy: EnemyId, due: number, scale?: { readonly healthBps: number; readonly hit: number }): void;
```

- The tell shows from the next turn's start, as rule 179's does. The enemy comes in at the start of turn `due`,
  shows its intent at once and acts a turn later (L117). `checkCleared` does not count it. When the fight ends, each
  one still told is dropped with a `neverCame` event. `scale` is the noise level's weight.
- *Another game:* an alarm that calls guards; a timer the player can beat.
- *Example:* two fights that each end with one arrival told: one told by a module (it never comes), one written as
  a wave (it comes, rule 180).

**6. An intent hidden for one enemy.**

- *Today.* The static `hideIntents` hides every intent. It is read in `observe.ts`, `plan.ts`,
  `engine/public-sample.ts`, `engine/forecast.ts` and `text/render.ts`.
- *Needed.* On the Fell only the foes behind the front are unread, and a light shows them.

```ts
readonly hidesIntent?: (es: EncSim, s: S, enemy: EnemyUid) => boolean;
```

- Each of the five sites reads one helper: hidden when the static is on or any module says so for that enemy.
- *Another game:* fog over the back row; a disguise on one enemy.
- *Example:* the twins test for one enemy: its unread intent is the same hidden pick before and after it is lit.

**7. A level on the card instance, in place of `upgraded`.**

- *Today.* `CardInstance.upgraded: boolean`, once (rule 11); a card has two faces (`content.ts`).
- *Needed.* A card has a tier from 0 to 4, raised at the forge, and its numbers come from the tier.

```ts
// state.ts
type CardInstance = { /* as now, less upgraded */ readonly level: number };
// content.ts: how high a game's cards are forged; the first game's is 1
readonly levels: number;
// a count any effect may read, so a number is the module's table at the card's level:
{ readonly count: "cardLevel" }
```

- The first game reads `level > 0` where it read `upgraded`. `CardOffer` and the `cardUpgraded` event carry the
  level. "Gains a tier" is not a level: it is an offset inside one Work, in `course`'s own state.
- *Another game:* any with more than one upgrade a card.
- *Example:* a Pick forged twice hits for its third tier's magnitude; the first game's digest is unchanged.

**8. A fixed order between two modules, and one reading what the other did.**

- *Today.* One module, so no order.
- *Needed.* At a turn's end the Work fires, then the noise reads it. At the next start the noise bills, then the
  course thaws and the draw follows. *Round 2:* the noise reads `rang` as well as `dug`.

```ts
// Game.mechanics is a list. turnEnd hooks run in its order; turnStart hooks run in the reverse order.
// A module's public events go in the log:
{ readonly e: "mech"; readonly id: MechanicId; readonly name: string; readonly data: Json }
// and a hook may read those of this step:
turnEnd: (es: EncSim, s: S, payload: Json | undefined, heard: readonly MechEvent[]) => void;
```

- Delve lists `course`, then `noise`. The order is a rule entry, marked exact, with an example.
- *Another game:* any with a risk module that reacts to the defining one.
- *Example:* a dig of three on turn 1: nothing comes in turn 1, the tell shows at turn 2's start, and the course's
  `turnStart` sees the arrival already in.

One thing needs no ask: "loses its next move" (a pail, a night thing that shies) is the chassis's Hesitate, the one
replacement intent it has (`ops.ts`, rule 57).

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

The Fell's boss, the Great Tor, fight 7 of the simulation, with 130 health. Wren has 70 health and the starter plus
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
| Tiers and "gains a tier" | Cards changed in a fight, and between fights | **M** | A level on the card instance in place of `upgraded` (6.4, the seventh); numbers rendered by tier; a tier offset per block in the resolution. |
| The seam, ore to the pack, the forge | A resource carried out; cards made between fights | **M** | A module's state in the run, a reward as the fight closes and an act at the hub (6.4, the fourth); a screen of Study's shape. |
| Noise, tells and arrivals, the act's count | Waves on a schedule (generated) | **S to M** | A generator in the risk module and an arrival the cleared-room rule leaves alone (6.4, the fifth); the rest exists (rules 176 to 182). |
| Light by place; shying | Light that hides intents (per enemy) | **S to M** | The per-enemy hidden flag at the five sites that read `hideIntents` (6.4, the sixth); Ravenous is a static by place; shying is the chassis's Hesitate. |
| The draw and the first hand | (none) | **S** | Two small hooks on the draw (6.4, the third). |

**In all: several M units and no L part**, on top of X4 and X3, which every draft needed. Round 2 adds two S parts
(the flat wall, the first hand) and no M.

**The player.** The Work is one deterministic resolution of a public row, so a turn is one end-turn payload. Position
words point only right, so what a prefix of the row fires is final, and the row can be searched from left to right
under the engine's own beam. The simulation measures that player (13.7): on courses of four, five and six blocks a
beam of 10 values a median of 131 leaves a turn (254 at the 90th percentile), finds a row within 5
health of the best of every arrangement in 83.7% of turns, and wins 92.4% of the fights against 97.3% for
the searching player. A built thing's worth is in later turns, so the leaf needs a price for a standing thing, as
`habitSamples` prices a Habit today, and that price must not fall when the row hits harder: round 1's simulation
made that mistake (13.1). A2's first behaviour tests: the pilot lays a spike in an elite or boss fight where it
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

*To overrule:* fork F3 (16.4).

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

## 16. What the next stage builds, and how each promise is proved

### 16.1 What T4 builds first

In this order, each with its examples before the next begins:

1. **The Work** as one pure function of the course's state and a row, with the tier table: promises 1 to 7, 18
   and 19.
2. **`noise`**, with the test of 6.3: promises 8 to 11 and 15.
3. **The spikes**: promise 12, each of the four on a bare starter.
4. **The dark and the light of each place**: promises 14 and 21.
5. **The text game's lines**: a block, a tell, the price at the rim.
6. **A probe pack** at these draft numbers: the twenty cards of section 3, the starter, the Fell's foes of the
   simulation, three fights. It replaces nothing of A3's.
7. **`forks.json`** from 16.4, before anything is measured.

X4 lands first, with the eight things of 6.4. If the first (the step before Block) is late, T4 builds without walls
and marks promises 6, 18 and 21 as waiting; nothing else waits on it.

### 16.2 The promises, and the test that proves each

Each is one executable example in the module's `rules`, unless it says otherwise. Promises 18 to 23 are round 2's,
and 13, 14 and 15 changed in it.

| # | Promise | Its proof |
|---|---|---|
| 1 | The course fires from left to right, laid cards and built things alike. | The same two cards in the two orders give different numbers; the events come in block order. |
| 2 | A card's width is its only cost; there is no energy. | A Mattock is refused without two touching free blocks; `canPlay` is false for every card; the observation has no energy. |
| 3 | "Next" is the block after a card's last block; an empty next block does nothing, and the forecast says so. | Swing Through in the last free block: no second fire, and the block's forecast reads nothing. |
| 4 | "Gains a tier" lasts this Work, stacks, and has no top. | A Hone, Read the Grain and a Chisel before a roots-metal Pick: it fires three tiers past the top; at the next Work it fires at its own tier. A `stacks` entry. |
| 5 | A built thing keeps its block for the fight and fires at every Work. | A Hone laid on turn 1: its block is not free on turn 2, and the card after it fires a tier up on both turns. |
| 6 | Hits on Wren strike walls first, the nearest the foes first, then Guard; batter doubles on walls; reach passes them. | Three hits, one of each kind, against two walls and Guard, with the forecast matching each. |
| 7 | The face is the last block; a digging card there digs if its tier reaches the seam and otherwise does as written; ore is paid as the fight closes and never taken back. | A slate Pick on the Fell's face digs; a bare one hits. A prop moves the face. The pack holds the ore after the fight. |
| 8 | Noise bills at a later turn's start: a tell at the next start, an arrival around a turn later, which acts a turn after it comes. | A dig of three on turn 1: nothing comes in turn 1; the tell shows at turn 2's start; the arrival is in at turn 3's or 4's start and does not act that turn. |
| 9 | One Work wakes one arrival, at the fight's noise level, and the rim shows it before Work. | A dig of six: one tell, one arrival at level two, and the rim's forecast named it. |
| 10 | A won fight cancels what the noise had told; a written arrival still comes (rule 180). | Two fights that end with one told arrival each: a noise one, a written one. |
| 11 | `noise` writes none of `course`'s state, and charges once. | 6.3's two tests. A test of the pair of modules, not a rule entry. |
| 12 | A spike stands, fires at every Work with no further act, adds one to a number with no top, and rings. | Each spike on the bare starter for forty Works: its number is forty. Swing Through before it adds two. Each Work has its ring. A `stacks` entry. |
| 13 | The draw is two more than the course's blocks. | Hands of six, seven and eight on four, five and six blocks; a prop set on one turn makes the next hand one larger. |
| 14 | Each place's dark does one thing, and a lampstone lights every foe. | One example a place. The twins test: an unread intent is the same hidden pick before and after it is lit. |
| 15 | Everything heard goes on to the act's count: what was dug and what a spike rang. | Two fights in a row: the second opens a noise level higher after twelve ore dug, and the same after twelve rings. |
| 16 | `progress` never falls. | A flat wall and an arrival leave it where it was. `mechanic:check` reads it. |
| 17 | Each piece of the morning takes one thing off Stowe's side. | Four examples on the last fight. |
| 18 | A wall at no health lies flat, keeps its block, takes no hit, and stands again when it next fires. | A slate wall hit for 12: it lies flat, its block stays taken, the rest of the hit meets Guard; at the next Work it stands with health 5. Topple to its right frees the block. |
| 19 | A thing built on the last block covers the face. | A wall on the Fell's fourth block: a Pick cannot be laid there, and no card digs. A Topple takes the wall off and the next Pick there digs. |
| 20 | A fight's first hand holds up to two built things, in the shuffle's order. | A deck with a wall and a lampstone opens with both in every one of twenty shuffles; a deck with four built things opens with the first two the shuffle gave. An `exact` entry. |
| 21 | On the Fell a foe that stands unlit when it acts strikes past Guard, not past walls; a night thing in the dark shies once when a set-down light first falls on it. | Two wolves and Guard 9: the back wolf's hit lands whole, and lands on a wall when one stands. A Lampstone laid: the back wolf loses its move and its next hit meets Guard. A second light does not make it shy again. A Noonman does not shy. |
| 22 | Struck Lode's ore is ore dug and not the seam's, and its ring is that ore falling. | It makes one noise a Work, a Muffle to its left quiets it, Burst the Vein counts the ore, and `progress` does not move. |
| 23 | At the forge the ore of one plain seam raises one card one tier, up to the place's metal. | On the Fell four ore raise a slate Pick to bluesilver and a second four do nothing to it. The module's `hub`, not a rule of the fight. |

A4 adds two lints of its own: no kind the noise brings has a rime intent (`noise.check`, 6.2), and no foe mends more
in a turn than the place's starter can deal (the stall lint, draft-2's).

### 16.3 The deliberate breaks

T4 makes each break, and shows the check that catches it.

| Break | Caught by |
|---|---|
| `noise` freezes a block when it bills | 6.3's JSON test; the lint on the module's writes |
| `progress` counts built things standing | `mechanic:check`: it falls when a foe knocks a wall flat |
| A card that changes the card to its left | `course.check` (position points right); promise 1's order example |
| A spike with a top (Temper stops at three) or marked used up | the spike's shape in data and the cap finder (DESIGN 5.5) |
| A spike with no ring | `course.check`: every spike carries its bill |
| A ring that is not carried to the act's count | promise 15's example |
| An arrival brought in by the Work that made its noise | promise 8's example |
| An arrival that acts the turn it comes in | the chassis default's example (L117) |
| A block that takes only edges | `course.check` (no block asks for a kind, LN3) |
| `observe` showing an unlit foe's intent | the twins test |
| A noise kind with a rime intent | `noise.check` |
| A card wider than any course, outside the lab's mask | `course.check` |
| A wall that leaves the course when its health is gone | promise 18's example; `course.check` (a built thing leaves only by Topple) |
| A dig through a wall built on the face | promise 19's example |
| A hit out of the dark that passes a wall, or a Noonman that shies | promise 21's example |
| A first hand of three built things | promise 20's example |

### 16.4 Forks for T5

Each has its measure and its direction. None is a win rate alone. The first option is what this file decided, and
13 has each one's first reading.

| Fork | Options | Measure, for the reference player | Direction |
|---|---|---|---|
| F1 `ring` | A spike rings one noise a Work, carried to the act's count; or heard in its own fight only (round 1); or as loud as its number | Over an act in order: the health lost to arrivals with the spike less the same with a Pick in its place, beside the acts cleared with it less without | The loudest ring at which every archetype's deck still clears more acts with its spike than without |
| F2 `walls` | Walls take a hit before Guard; or Guard first | The share of turns a wall stands; the length of a wall deck's fights | Walls used in more builds than Mason's, with no longer fights |
| F3 `won-fight` | A win cancels what the noise told; or a cleared room brings it in | The share of digs made on a winning turn; health lost to arrivals for each ore | Fewer free digs, while a spike's fight can still end |
| F4 `seam-pay` | The seam pays by the ore; or only when dug whole | The share of fights the seam is dug in part, whole and not at all | A middle share for each: a dig that is sometimes right |
| F5 `course-length` | Four, five, six blocks by place; or four, four, five (round 1); or three, four, five (the sketch's) | By place: the share of turns a sequenced budget turn could stand in for; the share where order is worth health; the cards on screen a turn; whether the beam still finds the row | Lower on the first, higher on the second, with no more cards a turn than the screen and the search hold |
| F6 `draw` | Two more than the course's blocks; or a fixed five | The share of turns the blocks bind against the share the hand runs short | Blocks bind in most turns at every length |
| F7 `first-hand` | The first hand holds up to two built things; or one; or none (round 1); or every one | On the Fell, for a player who does not dig: the share of turns a sequenced budget turn could stand in for; the share of first turns that build | The fewest built things that keep the first under LN20's line |
| F8 `fell-dark` | Unlit foes strike past Guard and night things shy from a light; or one of the two; or neither (round 1) | In the Fell's several-foe fights: the share where a light is laid, and the health lost with it laid against the same deck with it never laid | A light laid in a real share, and paying when it is |
| F9 `wall-flat` | A flat wall keeps its block; or its block may be laid over; or it leaves the course (round 1) | The share of the Fell's turns with nothing built on the course; the length of a wall deck's fights; the Fell's mason's acts cleared | The first under LN20's line with no longer fights |
| F10 `dig-price` | A plain seam's ore for a tier and an act's step of twelve noise; or dearer; or cheaper | The share of each act's seam ore the best of the dig's policies takes, and the acts it clears against never digging | A share strictly between none and all in every act |

## 17. What `plan.ts` holds

T4 writes the plan as data from this section. The harness reads it at `yard/games/delve/plan.ts`
(`harness/cmd/check.ts`), while the game's own `brief.md` says `bible/plan.ts`: ask `T3-plan-path` settles which.

| Part | Value |
|---|---|
| The mechanic | `course`, role `defining`; `secondWay: false` |
| The risk module | `noise`, role `risk`; its resource is noise (marks, the noise level, the act's count) |
| Archetypes | `edge`, `mason`, `lamplight`, `lode` |
| Growth systems | the course's length (four, five, six by place, and props); the ladder; the row; what stands; keepsakes and the house |
| Spikes | Temper (`edge`), Raise the Fold (`mason`), Light the Room (`lamplight`), Struck Lode (`lode`) |
| Damage channels | tools (hits by tier); walls (a wall's mend as a hit, Topple); light (the pulse, Dazzle, the pail); ore (the lode, Burst the Vein) |
| Statuses | Guard, Rise, Ravenous, Stone, Shy, Rime, Lit |
| The hub's places | the bunk, the forge (a plain seam's ore for a tier, a draft), the counter, the place raised on the house |
| Counts | one pool; three acts; one seam a fight; the pool's and the rewards' counts are the harness's content plan's |
| Promises | the twenty-three of 16.2 |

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

1. **The contract is not built.** `packages/core/src/mechanic.ts` (X4) does not exist in this lane, and the eight
   things of 6.4 are asks (`T3-contract`). T4 cannot build the module until it lands. By the gate's first words the
   contract is mapped and its gaps are written to be built from; it does not fit yet.
2. **A light on the Fell is laid, and is not shown to pay** (13.5). The dark has a cost and a light is laid in a real
   share of several-foe fights. Against the same deck with the Lampstone never laid, laying it is about even for a
   player who does not dig (3 against 3.4 health against three wolves) and worse for the simulation's
   digger (16.8 against 9.4). Part of that is this file's player, which builds a wall and a light in one
   turn. Part may be the rule: a light holds a block for a fight that lasts four turns. Fork F8.
3. **By the stricter count the Fell's walls lie flat** (13.2). The referee's count is under LN20's line. Counting a
   flat wall as not standing it is 30.4% for the starter. Nothing on the Fell stays standing through a hit of
   eighteen. If that is the line, the starter owes a thing that does.
4. **A spike's bill is still the smaller half** (13.3). Carried to the act's count it is paid and it is not a trap,
   and it is about a noise level at the act's boss and a few health. Twice as loud costs two decks their acts. So the
   noise has little room between too quiet and a trap; a cost of another kind was not looked for.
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
12. **`plan.ts` has no agreed path** (ask `T3-plan-path`). Section 17 hands it to T4.
13. **"The lampstone lantern"** (4.3) sits beside As We Descend's Lantern on the list, as two referees noted. The
    name is the story's.
