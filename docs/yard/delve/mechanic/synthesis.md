# The course: delve's mechanic, decided

Stage T3 (mechanic) of *The Buried Sun* (working id `delve`), round 1, the synthesis, 2026-12-08. It is built from
five drafts (`draft-1.md` to `draft-4.md`, `draft-codex.md` beside this file), three judges (the run's
`results/T3/r1/p0/judge-*.md`) and a simulation of the result (`synthesis/sim.ts`, outputs beside it; section 13).

The base is draft-1's course, the maintainer's bench worked out (LN10). Its faults are mended with parts of the other
four. Section 14 says what was taken and what was dropped. Section 15 says where the judges disagreed, what was
decided, and how to overrule it.

Every number of a card, a foe or a tier in this file is a draft number, set so the simulation's players spread. A3,
A4 and A6 set the game's. No target's number is written here: targets live in `yard/harness/targets.ts`.

## On one page

- **What is scarce.** Room on the course, a row of four blocks (five in the Noon Hall). Wren draws two more cards
  than the course has blocks, every thing she builds keeps its block for the fight, and a card is worth what its
  place in the row lets it do.
- **The turn.** Draw. Lay cards into the free blocks, in the order you choose; a card takes as many blocks as its
  width. Press **Work**: the row fires once, left to right, and a card changes the cards to its right. Then the foes
  act on what they showed.
- **What stays.** A built thing (a drystone wall, a lampstone, a hone) stands in its block for the fight and fires at
  every Work. Each is one block fewer, so one card fewer, every turn after.
- **The spike.** Each archetype has one card that stands, fires at every Work with no further act, and adds one to
  its own number with no top. It also **rings** at every Work: the dark hears it.
- **The dig.** The last block faces the fight's ore seam. A pick laid there digs instead of hitting. Ore goes to the
  pack and is never taken back. Digging is heard.
- **The noise** is the risk module. It counts what was heard, shows what the next mark would wake before you commit,
  tells an arrival at the next turn's start and brings it in around a turn later. Each arrival of a fight is heavier
  than the last. What was dug is also billed in the act's later fights. It never touches the course.
- **The ladder.** Keld raises a card a tier with ore: slate, bluesilver, salt-iron, roots-metal. The last step is the
  largest. Position raises tiers inside a fight too, so a forged card and a well-laid row multiply.
- **How it differs.** There is no energy and no card is played alone. A turn is one arrangement, worked at once.

## 1. What is scarce, in one sentence

Each turn, room on the course is scarce: Wren holds more cards than the course has free blocks, every built thing
keeps a block for itself, and a card is worth what its place in the row lets it do.

## 2. The rules, as a player reads them

### 2.1 The course

The course is a row of blocks along the floor, from Wren's feet toward what she fights. The place sets its length:
four blocks on the Fell and in the Salt, five in the Noon Hall. A prop set in a fight and some keepsakes add
blocks. The course holds at most eight. The cap has a job: eight block faces fit the floor at the smaller screen
beside the figures, and a row of nine would read as the founder's own row (the "Belongs to one game" list).

### 2.2 Laying

Lay a card from the hand into free blocks. A card takes as many touching blocks as its **width** (1, 2 or 3). Width
is its only cost. A block is free when nothing stands in it and rime does not cover it. Any card may go in any free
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
cannot be laid in. It fires at every Work. A wall stands until its health is gone. A lampstone, a hone and a spike
stand until the fight ends.

### 2.6 Used up

A used-up card leaves the fight when it fires. A prop and a pail of daylight are used up.

### 2.7 Tiers

Every card has a tier, its material. Its numbers come from its tier.

| Tier | Magnitude M | Dig D |
|---|---|---|
| bare | 3 | 1 |
| slate | 5 | 1 |
| bluesilver | 8 | 2 |
| salt-iron | 12 | 3 |
| roots-metal | 20 | 5 |
| each tier above | +10 | +2 |

"Gains a tier" raises a card for this Work only. A card raised past roots-metal keeps going. There is no top.

Each step is about half again, so a tier gained by position is worth a block from the Fell on. The last forged step
is still the largest, twice the one before.

### 2.8 Guard, walls and the foes' turn

Foes show their intents at the start of Wren's turn, unless the place's dark hides them (2.11). After the Work each
foe acts on its intent, front to back. A hit on Wren strikes her walls first, the wall nearest the foes first. What
passes them strikes her Guard. What passes that strikes her. Guard goes at the start of her next turn. A wall keeps
its health. A foe never chooses between Wren and a wall: walls stand in the way. Some foes **batter** (their hits
strike walls twice as hard) and some **reach** (their hits pass the walls). Wren's hits strike the **front** foe
unless the card says otherwise. Some foes leave **rime**: the rightmost free blocks are frozen through her next turn.

### 2.9 The seam and ore

Every fight has an ore seam: the optional objective, and it always pays. While the seam holds ore, the course's last
block is its **face**. A card that digs (a pick, a mattock), laid on the face, digs instead of hitting: it takes ore
by its tier (D), up to what the seam holds. Ore goes to the pack as the fight closes and is never taken back. A card
digs a seam only when its tier is no more than one below the seam's metal. A card that cannot dig does as written.
When a prop adds a block, the face moves to the new last block.

| Place | The seam's metal | Ore in a plain cell's seam |
|---|---|---|
| The Fell | bluesilver | 4 |
| The Salt | salt-iron | 6 |
| The Noon Hall (the Roots) | roots-metal | 8 |

The layer's cell sets the seam (draft-3's "the layer's cell is the fight's face"): a fight dug into beside a vein has
a longer seam, and plain ground has the place's plain one.

### 2.10 Noise

- **What is heard.** Each ore dug makes one noise, unless a Muffle to its left quiets it. A spike rings one noise at
  every Work it fires; Struck Lode rings as loud as its number (section 8).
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
- **The act's count.** What was dug goes on: each ore dug in a fight and each cell opened in the layer adds to one
  count for the act (a vein's cell, two). Each later fight of the act opens at the noise level that count has
  reached, with a tell on its first turn. A spike's ring is heard in its own fight only. The count starts again at
  each seam between acts and shows no number.
- **Never taken back.** The noise takes nothing dug, built, laid or drawn.

### 2.11 Light, by place

Each place's dark does one thing (story 5.3). A lampstone standing in the course lights every foe.

| Place | The dark here | Unlit | Lit |
|---|---|---|---|
| The Fell | the night that stayed | the front foe stands in the splinter's light; every foe behind it shows an unread intent (a dashed stamp) | its intent shows |
| The Salt | the road's dark | the old sea's things are Hungry: each hit deals more | a thing a light falls on goes back to sleep: no hunger |
| The Noon Hall | the glare: nothing casts a shadow | no foe's intent shows | its intent shows |

**Night things** are what the dark woke: the Fell's risen stones, wolves, bears and ice-cave things, and the Salt's
old sea things. Stowe's people, his tenders and the heat-hungry are not. A pail of daylight turns only night things
to stone, and only night things go Hungry.

### 2.12 The draw

At the start of each turn Wren draws two more cards than the course has blocks. When the draw pile runs out, the
discard pile is shuffled in. Nothing stays in the hand between turns.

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
| Drystone Wall | 1 | stands | Stands with health 2M. At each later Work it mends M. Hits on Wren strike walls first. |
| Lampstone | 1 | stands | Every foe is lit. |
| Hone | 1 | stands | The next card gains a tier. |
| Topple | 1 | move | Throw down every drystone wall to the left: hit the front foe for their health. |
| Glare | 1 | move | Hit every lit foe M+1. |
| Pail of Daylight | 1 | move, used up | Every night thing turns to stone for a turn (it loses its next move) and takes 10. |
| Muffle | 1 | move | Digs to the right make no noise this Work. |
| Ring the Vein | 1 | move | Hit every foe for the ore dug this fight. |
| Temper | 1 | spike, stands | At each Work: Temper +1. Every edge fires that many tiers higher. Rings. |
| Raise the Fold | 1 | spike, stands | Stands as a wall with health 2M. At each Work: Fold +1; every wall mends 4 more for each point of Fold and hits the front foe for what it mends. Knocked flat, it keeps its block and is laid again. Rings. |
| Light the Room | 1 | spike, stands | Every foe is lit. At each Work: Shine +1, and every foe takes 5 for each point of Shine. Rings. |
| Struck Lode | 1 | spike, stands | At each Work: Lode +1; every foe takes 3 for each point of Lode, and one ore falls to the pack. While it stands, every ore dug from the seam also hits every foe for 3. It rings as loud as its number. |

**The starter.** Two Picks, a Chisel, a Mattock, three Braces, a Swing Through, a Read the Grain and a Drystone
Wall, all slate: ten cards on a four-block course, six drawn a turn. Half of it has a width above one, a position
word, or stands. Its first hand asks the mechanic's questions: which cards get the four blocks, in which order, and
whether a block goes to something that stays.

## 4. What is built in a fight, and what is made from what was found

### 4.1 The built things, by the story's names (story section 13)

| The bench's thing (LN10) | This world's | In the course | Made from |
|---|---|---|---|
| a wall with health | **Drystone Wall** | Stands with health; mends at each later Work; hits on Wren strike it first. Topple throws it down for its health. | slate, salt-block |
| a torch that lights hidden intents | **Lampstone** | Stands; every foe is lit, with the place's meaning (2.11). | lampstone |
| (a stronger light) | **Pail of Daylight** | Used up: every night thing turns to stone for a turn and takes damage. | taken from Stowe's people, never made |
| a furnace that improves the card beside it | **Hone** | Stands; the next card gains a tier. Laid once, it decides where every later edge wants to go. | slate, quartz |
| (the story's prop) | **Set a Prop** | Used up: the course gains a block for this fight. A prop holds the roof, so the room is wider. | slate |

The story's word for the hone is "a whetstone". The card and the built thing are named **Hone**: "Whetstone" is a
Backpack Hero item on the "Belongs to one game" list, and it does this job there. None of the built things burns.
Each is drawn as stacked blocks (style packet, section 6).

### 4.2 Keld's forge: what is made from what was dug

Keld works one whole piece at a time. She shows what it will be before she takes it (L118). The same piece has rival
uses, and there is no recipe and no list of parts (LN3).

| A piece of | Can become, one of |
|---|---|
| ore (bluesilver, salt-iron, roots-metal) | an edge at that metal's tier (a Pick, a Mattock, a Chisel); or one tier on any card, up to that metal's tier (the upgrade) |
| lampstone | a Lampstone card; or stock toward the lampstone lantern |
| slate, salt-block | a Drystone Wall, a Set a Prop or a Hone; or stock toward what is raised on the house |

What a making costs in pieces is A3's. Roots-metal comes only from the Roots' seams, so the ladder's last and largest
step waits behind the deepest and loudest digging. The upgrade is the tier: any card anywhere shows its next tier's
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
| Dig | Wren's own tunnels down; every cell opened is heard below | The seam's face is the course's last block: a pick there digs, and digging is heard. The Lode archetype digs as its plan. | The vein crops out of the floor at the course's far end; a dug block is a block taken out; the noise as rings on the face |
| Craft | Keld makes edges, lights and props from what was dug | The ladder's tiers; a piece's rival uses at the forge; the hone, which sets an edge on the card after it | Material reads by the block: a card's face shows its tier's mark |
| Build | The Hanging House, raised one thing an act; walls and props in a fight | Every built thing keeps a block for the fight: a wall, a lampstone, a hone, a spike. The Mason archetype builds as its plan. | Stacked blocks standing on their block of the course |
| Survive the night | One night above for the whole run; below, each place's own dark | What the dark of the place does to intents and hits (2.11), what the noise wakes, and light as a block spent | What stands past the light is printed in the dark's ink with a moonlight rim; an unread intent is a dashed stamp |

## 6. The contract with the engine (DESIGN 6.1; design-generic A.2)

Two modules. `course` has the role `defining`. `noise` has the role `risk`. They are apart: each has its own state,
and `noise` writes none of `course`'s.

### 6.1 `course`, the defining module

| Member | What it is |
|---|---|
| `check` | Card data `CardDef.mech.course`: width, kind (edge, move, stands, spike), digs, used up. Encounter data `EncounterDef.mech.course`: the seam (metal, ore) and any change to the course's length. Faults: a width no course of the game fits; a card that changes a card to its left; a spike with a top, a condition or no ring; a block that asks for a kind of card. |
| `tuning` | The tier table (M, D), the course's length by place, the cap of eight, the draw's two over. |
| `init` | Blocks from the place, keepsakes and the house. Nothing built. The seam from the encounter. The four spike numbers at nothing. |
| `legal` | None inside the turn. The turn's one action is `endTurn`, and its payload `mech.course` is the row: a list of (card, first block). Laying and lifting are the client's staging, not state. |
| `canPlay` | False for every card: no card is played alone. |
| `apply` | The row is checked (each card's width fits free blocks; no block twice) and resolved once, left to right. It emits `fired`, `built`, `dug` (ore, muffled or not), `rang`, `fell`, `widened`. |
| `hooks` | `turnStart`: rime thaws. `turnEnd`: the Work, before the foes act. Beyond the contract's five hooks it needs a step in the damage on Wren, before Guard, where walls take a hit, with two flags on a hit (batter, reach). These are asks to the harness (6.4). |
| `won`, `secondWay` | Never; false. The seam is an objective that pays, not a way out. |
| `progress` | Ore dug this fight over the seam's ore at the start, at most 1. Nothing a foe or the noise does lowers it. |
| `vocabulary` | Operations: hit, guard, dig, stand, mend, throw down, fire twice, gain a tier, widen, light, turn to stone. Selectors: next, to the right, the front foe, the farthest foe, every foe, every lit foe, walls to the left. Counts: free blocks, built things, ore dug this fight, Temper, Fold, Shine, Lode. Conditions: on the face, lit, a night thing, reaches the seam. One op it lends to intents: rime. |
| `rules` | One entry each, with its example: `course.work-order` (exact), `course.width`, `course.next` (exact), `course.tier` (stacks), `course.stands`, `course.spike` (stacks), `course.walls-first` (exact), `course.face`, `course.draw`, `course.used-up`, `light.fell`, `light.salt`, `light.hall`. |
| `observe` | Each block: what stands there, rime, a wall's health, a spike's number. The seam's ore and metal, and which cards in hand reach it. Lit, per foe. The module hides nothing: the hidden parts of a fight are the draw pile and unread intents, both the chassis's. |
| `narrate` | A line a block for the text game: "3: Pick at salt-iron, hits the Shell-Beast for 10". |
| `features` | Course length, free blocks, built things by kind, each spike's number, walls' health, mean edge tier in hand, position cards in hand, ore dug, ore left and whether the hand reaches it. |
| `frameTags` | built, spike-fired, dug, wall-broke, rime, widened, big-row. |

### 6.2 `noise`, the risk module

| Member | What it is |
|---|---|
| State | The fight's noise, its marks (the noise level), whether a tell is owed, the arrivals told (each with its turn and its level), and the keys of what it has already charged. In the run: the act's count. |
| `init` | The noise level from the act's count. If it is one or more, a tell is owed on the first turn. |
| `legal`, `apply`, `canPlay` | None. It has no action and gates no play. |
| `hooks` | `turnEnd`, after the course's Work: it reads the Work's public events (`dug` not muffled, `rang`), adds the noise, counts the marks passed and owes a tell. `turnStart`, before the course's: a told arrival whose turn has come enters through the chassis's arrival and is just in; an owed tell is shown and becomes a told arrival. At the fight's close: what was dug is added to the act's count. |
| Writes | Its own state, and arrivals through the chassis. Nothing else. |
| Never writes | A block, a laid card, a built thing, a wall's health, a tier, a spike's number, the seam, the ore dug, the pack, the hand, the piles, Wren's health. The kinds it brings carry no rime, the one intent that takes blocks. |
| `won`, `progress` | False; 0. |
| `vocabulary` | noise, mark, heard, tell, arrival, noise level. It gives cards no operation. |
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
  `noise`. Rime does take blocks, so no kind the noise brings may carry it. A lint for A4 holds that.

### 6.4 What the contract lacks, as asks to the harness

`packages/core/src/mechanic.ts` (X4) is not built, and its hook list is `turnStart`, `turnEnd`, `cardPlayed`,
`cardDrawn`, `enemyDefeated`. Delve is its first client. These are filed as asks, `T3-contract` in the run's
`asks.jsonl`:

1. A step in the damage on the player, before Block, where a module may take the hit (walls), and two flags on a hit
   (batter, reach). The forecast and Tier 0's fold follow it.
2. The end-turn payload offered to the turn search by the module: rows built from left to right under a beam, each
   valued by the leaf, as the first game's spend is chosen at the leaf.
3. The turn's draw set by a module (two more than the course's blocks).
4. A module's state in the run (the act's count), and a reward a module adds as the fight closes (ore to the pack).
5. An arrival a module adds that the cleared-room rule (rule 180) neither waits for nor brings in.
6. An intent hidden for one enemy, where `hideIntents` hides all.
7. A tier on the card instance in place of `upgraded`.
8. A fixed order between two modules' hooks: the Work, then the noise reads it; at the next start, the noise bills,
   then the course's start.

## 7. Growth systems that multiply (L9)

Five systems grow a run. The first four multiply each other inside one Work.

1. **The course's length.** More blocks is more cards fired a turn. It grows in the Noon Hall, by props in a fight
   and by keepsakes. The draw grows with it, so blocks stay the scarce thing at every length.
2. **The ladder.** Keld raises a card a tier with ore. A tier is a step on M, and the last step is the largest.
3. **The row.** Swing Through doubles the next card. Read the Grain raises every card to its right a tier. A Hone
   and a Chisel raise the next card. Read the Grain is worth the number of cards to its right times a tier step, so
   it grows with systems 1 and 2 at once.
4. **What stands.** A hone, a wall and above all a spike act at every Work. A spike's number rises by one each Work
   with no top, and Swing Through before a spike raises it by two.
5. **Keepsakes and the house.** A keepsake changes the course (one block more; the first block fires twice; a hone
   stands in the first block at each fight's start; the face digs one more). The house raises one thing an act (4.3).

**The product, worked.** A Mattock hits 2M+2. Slate: 12. With Temper at 4 it fires four tiers higher, one past
roots-metal: 2 × 30 + 2 = 62. Swing Through before it fires it twice: 124. The example fight's last turn does exactly
that with the starter's own slate Mattock (section 9). Forged to bluesilver first, it would start a tier higher
still: 82 a fire. Each system makes the others worth more: length times tier times the row's doubling times the
spike's count.

## 8. Archetypes and their spikes (L124, P1)

Each archetype has one spike. A spike **stands** in a block for the fight. It **fires at every Work with no further
act** by the player and **adds one to its own number, which has no top** (DESIGN 5.5's shape). Each carries a cost
of its own that lasts, in two parts: it keeps a block every turn, and it **rings** at every Work, so the dark keeps
sending heavier things for as long as it stands (P1). Three ring one noise a Work. Struck Lode, the greedy one, rings
as loud as its number. How loud a ring should be is fork F1, and 13.3 gives its first reading.

| Archetype | Plan | Its spike | What it adds at every Work | Its own cost |
|---|---|---|---|---|
| **Edge** | High-tier edges behind Read the Grain, a Hone and Swing Through | **Temper** | Temper +1: every edge fires that many tiers higher, for the rest of the fight | A block for the fight; a ring a Work; edges have no defence of their own |
| **Mason** | Walls that take the hits and mend; Topple throws them | **Raise the Fold** | Fold +1: every wall mends more and hits the front foe for what it mends | A block for the fight; a ring a Work; every wall keeps a block too |
| **Lamplight** | A lampstone and Glare; pails against night things | **Light the Room** | Shine +1: every foe is lit and takes the pulse, which grows with Shine | A block for the fight; a ring a Work |
| **Lode** | Dig every seam; Muffle the noise; Ring the Vein hits for the ore dug | **Struck Lode** | Lode +1: every foe takes 3 a point of Lode, and one ore falls to the pack | A block for the fight; it rings as loud as its number, the loudest of the four |

The run's own spike is the ladder's last step: salt-iron to roots-metal is the largest step, twice the one before.

**The measures are in section 13.3.**

## 9. The example fight, as decided

The Fell's boss, the Great Tor, fight 7 of the simulation, with 130 health. Wren has 70 health and the starter plus
one card found in the act, Temper. The course is four blocks; she draws six. The seam is bluesilver, 4 ore. Played by
the simulation's searching player on the sixth dev seed: `sim.ts --trace 7 --deck starter+temper --seed 5` prints
it, and `synthesis/example.txt` is that print.

| Turn | Shown | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|---|
| 1 | The Tor: hit 18 | 1 Brace, 2 Swing Through, 3 Drystone Wall, 4 Pick | Guard 6. Swing Through fires the wall twice: it stands with health 10 and mends 5. The Pick is on the seam's face and digs: 1 ore. | The hit breaks the wall (15); the Guard takes the other 3. Wren 70. |
| 2 | The Tor: guard 10, rise 2 | 1 Temper, 2–3 Mattock, 4 Chisel | Temper stands: Temper 1, and it rings. The Mattock, two blocks wide, fires at bluesilver: 18. The Chisel fires at bluesilver: 8. Nothing is next to it, so its tier goes nowhere. | The Tor guards and rises. It is at 104. |
| 3 | The Tor: batter 13 | 2 Swing Through, 3 Chisel, 4 Drystone Wall | Temper 2. The Chisel fires twice at salt-iron: 12 and 12, of which 14 pass the Tor's guard. Each fire raises the wall next to it a tier, so the slate wall stands as salt-iron, health 24. The noise reaches its first mark. | The batter strikes the wall double and breaks it; 1 passes. Wren 69. |
| 4 | The Tor: 11 twice. A tell: a starving wolf, around turn 6 | 2 Read the Grain, 3 Brace, 4 Pick | Temper 3. Read the Grain raises the two cards to its right: Guard 9, and the Pick on the face digs the seam dry, 3 ore. The rim had shown the dig's price: one more wolf, heavier. | 22, less the Guard: Wren 56. |
| 5 | The Tor: hit 20. Told: a wolf, and a wolf at noise level 2, both around turn 6 | 2 Swing Through, 3–4 Mattock | Temper 4. The slate Mattock fires twice, a tier past roots-metal, 62 and 62: the Tor, at 90, falls on the second. | — |

Won in five turns. Wren lost 14 of 70. Four ore go to the pack, and the act's count rises by those four. The fight
made 8 noise: 4 rings and 4 ore. Two wolves were told and neither came, because the room was cleared first. Damage
by turn: 0, 26, 14, 0, 90.

What each turn asked: which four of six cards get the blocks; whether a block goes to a wall the Tor will break;
whether the face goes to a hit or to the dig, with its price shown; and where the Swing Through goes. On turn 1 its
best use was a wall. On turn 3 it was a Chisel beside a wall. On turn 5 it was the kill.

The starter alone wins this fight too, slowly: section 13.3 has both arms.

## 10. The copy checks (research section 2; LN2, LN3)

- **Slay the Spire: is "play cards for energy against shown intents" still the main decision, with this as a layer?**
  No energy exists and no card is played alone. The main decision is which cards get the free blocks, in which
  order, and whether a block goes to something that stays for the fight. Intents are still shown and still matter.
  The simulation asks the question of the play, by place (13.2). A player who treats blocks as energy (each card
  valued alone, the best set whose widths fit, order ignored) lays a different set from the searching player in
  79.9% of turns on the Fell, 71.9% in the Salt and 84.7% in the Noon Hall. The order of the chosen cards is worth
  5 health or more in 56.7%, 60.2% and 83.8% of turns. The sketch gave the Fell three blocks. With the same decks
  and foes, order was worth that much in 31.1% of the Fell's turns on three blocks and 51.1% on four: the first act
  was where the turn sat nearest the reference turn, so the Fell's course is four blocks (13.6).
- **Four Dollars: does any rule complete a typed list by matching cards? Is every card play-or-spend?** No block asks
  for a kind. The seam is a count of ore, taken a dig at a time and paid as it is taken; nothing waits on its being
  finished. Keld works one piece of one material. No card is spent for a symbol: a pick on the face digs because of
  where it is.
- **Backpack Hero, the nearest shipped slot game.** The same: position decides power, and a line that fires in order.
  Different: its bag persists and shows the whole inventory; the course is empty at each fight's start, filled from a
  drawn hand and cleared every turn but for what was built in this fight. Its items pay energy; the course has none.
  Its grid has two dimensions and each item names its reach; the course is one row with two position words. Its
  whetstone is the nearest single piece, so this one is a Hone with one direction. The likeness is named, not hidden.
- **The founder.** No nine-slot row (the cap is eight), no recipe grid, no square textures: the blocks are the
  print's carved faces, and the tier names are this world's.
- **Other games of this yard.** Four Dollars spends energy and fills a case's steps with symbols. This turn has
  neither.

## 11. What it costs to build, and the player it needs

| Part | engine-costs row | Size | What core gains |
|---|---|---|---|
| The course: blocks, the row as the end-turn payload, left-to-right resolution, next and to the right | A row of places where things are put and stay | **M** | The module's state; the payload; two selectors; the board in the view and the text game. |
| Built things and spikes, firing at each Work | Habits (cards that stay) | **S** | Module state that fires in the resolution loop; four numbers with no top. |
| Walls taking hits before Guard | Structures with their own health | **M**, not L | One step before Block that asks the module. No new unit kind, no target choice. Batter and reach are flags on a hit. |
| Width as cost, no energy | A resource gathered in a fight (its cost line) | **S to M** | `CardFace.cost` reads as width, so the deck lab's "never play" mask still works: a width no course fits. |
| Tiers and "gains a tier" | Cards changed in a fight, and between fights | **M** | A tier on the card instance in place of `upgraded`; numbers rendered by tier; a tier offset per block in the resolution. |
| The seam, ore to the pack | A resource carried out | **M** | A run stock (the pack), a schema step; ore paid as the fight closes. |
| Noise, tells and arrivals | Waves on a schedule (generated) | **S to M** | A generator in the risk module; the rest exists (rules 176 to 182). |
| Light by place | Light that hides intents (per enemy) | **S to M** | The per-enemy hidden flag at the five sites that read `hideIntents`; Hungry is a static by place. |
| Keld's forge | Cards made between fights | **M** | A screen of Study's shape. |

**In all: several M units and no L part**, on top of X4 and X3, which every draft needed.

**The player.** The Work is one deterministic resolution of a public row, so a turn is one end-turn payload. Position
words point only right, so what a prefix of the row fires is final, and the row can be searched from left to right
under the engine's own beam. The simulation measures that player (13.2): a beam of 10 values a median of 99
leaves a turn (196 at the 90th percentile), finds a row within 5 health of the best of every arrangement in 87.1% of
turns, and wins 93.9% of the fights against 96.7% for a player that tries every arrangement. A built thing's
worth is in later turns, so the leaf needs a price for a standing thing, as `habitSamples` prices a Habit today.
A2's first behaviour test is that the pilot lays a spike in an elite or boss fight where it plainly pays, and does
not in a fight that ends in two turns.

## 12. The run around it (story sections 6 and 7.4; LN19)

- **Your own tunnels down, noise billed later.** The run layer is the story's: Wren digs cells beside her tunnels.
  Each cell opened adds to the act's count, the same count the fight's seam feeds. So the run's greed and the fight's
  greed are one bill, paid in later fights as heavier arrivals and never in the haul. A diver reaches the boss with a
  light pack and quiet fights. A sweeper finds more and fights heavier.
- **What the cells give the course.** Ore, lampstone and stone for Keld (4.2), bread for rests (4.3), pails of
  daylight from Stowe's people, keepsakes. A vein's cell lays a longer seam in the fight dug beside it (2.9).
- **The home.** Keld's forge, the bunk, Tansy's counter, and one raised thing an act (4.3).
- **The kit at the last fight (story 7.4).** Stowe mends from his tenders, calls his household, stands in the glare,
  and strikes one great blow in four. Each piece takes one of these off: **dew**, his tenders stop mending him;
  **song**, his call brings no one; **colour**, every foe is lit as if a lampstone stood, and it takes no block;
  **warmth**, his first blow does nothing. A thin kit is a harder fight to the same ending. Measured in 13.5.

## 13. The simulation

`synthesis/sim.ts` plays the rules of section 2 with the cards of section 3. It began as draft-1's simulation.
Its outputs are beside it: `results.json` (every table below) and `example.txt` (section 9).

### 13.1 What it plays

- **Twenty fights**, draft-1's: seven on the Fell, seven in the Salt, six in the Noon Hall; three elites and three
  bosses among them. The Salt's and the Hall's foes are at draft-1's numbers. The Fell's were sized for three
  blocks, so on four they have 1.3 of their health and 1.25 of their hits. Stowe is fought with dew, song and
  colour, except in 13.5.
- **Decks.** The starter of section 3. One deck an archetype for each place: the place's base and what that
  archetype would have taken by then. The Salt's and the Hall's decks carry their spike; the Fell's do not.
- **Five players**, on the same fights and seeds:
  - *random* lays each card in a shuffled order, four times in five, in a random place it fits;
  - *greedy* lays one card at a time where the turn's leaf rises most;
  - *beam* builds the row from left to right under a beam of 10, each partial row valued by the leaf: the engine's
    shape of search;
  - *leaf* values every distinct arrangement of the turn by the leaf, with no rollouts;
  - *searching* takes the leaf's best five and rolls each out six times to the fight's end, on hidden parts
    re-drawn as the player could know them.
- **The leaf** works the row on a copy, plays the foes' turn as Wren can read it, and scores: her health; the
  fight's length times the foes' rising hits (a hit is worth the turns it saves); ore at 4 health an ore; what is
  told against; what stands for what it yields less what its block would have done.
- **Population.** Dev seeds for everything, and the confirm pool once, for the spike arms. One thread, holding one
  slot of the machine's worker lock; `results.json` took 774 seconds on 2026-12-08. From `yard/`:
  `node ../docs/yard/delve/mechanic/synthesis/sim.ts --mode fell:25,spikes:40,spikes@confirm:40,starter:25,table:20,silent:20,chain:20,kit:12,grid:12`
  rebuilds it.

### 13.2 The players, and what the course shows

20 fights × 4 decks × 20 dev seeds: 1,600 fights a player, each fight alone at the place's full health.

| | Random | Greedy | Beam of 10 | Leaf | Searching |
|---|---|---|---|---|---|
| Fights won, all 1,600 | 57.6% | 81.9% | 93.9% | 96.7% | 98.2% |
| ordinary (1,120) | 72.2% | 91.2% | 98.2% | 98.2% | 99.3% |
| elite (240) | 32.9% | 74.6% | 88.8% | 94.2% | 96.7% |
| boss (240) | 13.8% | 46.3% | 79.2% | 92.1% | 94.6% |
| the Fell, the Salt, the Hall | 73.0, 54.3, 43.3% | 88.0, 84.6, 71.7% | 97.3, 94.6, 89.2% | 100, 97.3, 92.1% | 100, 99.3, 94.8% |
| Health lost a fight | 52.3 | 35.0 | 23.6 | 19.5 | 16.7 |
| Turns a fight | 7.1 | 6.0 | 5.2 | 4.9 | 5.0 |
| Things built a fight | 3.6 | 3.3 | 2.7 | 2.5 | 2.5 |
| Fights with a dig; ore a fight | 69.4%; 3.8 | 96.0%; 5.9 | 90.1%; 5.6 | 81.3%; 4.9 | 88.4%; 5.6 |
| Arrivals a fight; told and never came | 0.94; 0.39 | 0.91; 0.76 | 0.76; 0.86 | 0.56; 0.86 | 0.52; 0.99 |
| Health lost to arrivals a fight | 5.9 | 4.5 | 2.4 | 1.5 | 0.4 |
| Position cards that did nothing, a fight | 1.65 | 0.86 | 0.32 | 0.19 | 0.26 |

- **Play is rewarded.** The searching player wins 16 points more of its fights than the greedy one and 41 more than
  the random one, and loses under half the health greedy loses. Among bosses the spread is 14%, 46% and 95%.
- **The searching player's 98.2% is above the line `verdict.blind` sets**, so its win rate is a blind reading and
  nothing here is decided from it. It wins every fight on the Fell. The foes are draft-1's and the decks are past
  them (13.3). What is decided rests on the probes below and on arms with against without.
- **The engine's own shape of search plays it.** The beam of 10 wins 93.9%. Over the leaf player's 7,814 turns it
  valued a median of 99 leaves (196 at the 90th percentile, 465 at most) and found a row within 5 health of the best
  of every arrangement in 87.1% of them. Rollouts add 1.5 points to the leaf player's wins, 2.5 among bosses.
  Distinct arrangements a turn ran a median of 594, and 13% of turns reached the cap of 6,000: the beam, not a full
  list, is how the row is searched.
- **Order and place are the decision** (the searching player's 7,972 turns). The same cards in the same blocks, in
  their worst order, are worth 5 health or more less in **66.4%** of turns. A player who values each card alone and
  lays the best set whose widths fit lays a different set in **78.6%**, and its best arrangement is worse by 5 health
  or more in 41.1%.

| By place | Turns | Order is worth 5 health or more | A blocks-as-energy player lays another set | ...and is worse by 5 health or more |
|---|---|---|---|---|
| The Fell, four blocks | 2,670 | 56.7% | 79.9% | 37.5% |
| The Salt, four blocks | 2,820 | 60.2% | 71.9% | 34.5% |
| The Noon Hall, five blocks | 2,482 | 83.8% | 84.7% | 52.5% |

- **The starter on the Fell** (the Fell's 7 fights × 25 dev seeds, the starter alone, the searching player). The
  starter as decided: order is worth 5 health or more in 65.2% of 824 turns, a blocks-as-energy player lays another
  set in 87.0%, and it won 175 of 175 fights. draft-1's starter under the same rules: 52.1%, 83.0%, and 150 of 175.
- **Blocks are what binds.** On 75.7% of the searching player's turns every free block was filled and cards were left
  in hand. The hand never ran short of the blocks, for any player.
- **Each deck has its own largest damage channel** (the searching player): Edge 100% tools; Mason 84.4% walls;
  Lamplight 71.0% light; Lode 63.6% ore. It won 100%, 100%, 99.3% and 93.5% with them.

### 13.3 The spikes

**The arms** (the searching player; dev pool, then confirm pool). "Growth" is DESIGN 5.5's: damage a turn over the
last third of a fight against the first third, the median over fights of three turns or more whose first third
dealt damage. "Best turn" is a fight's best turn over the place's median foe health.

The starter plus one spike, on the Fell's elite and boss, 80 fights an arm. Every arm wins every fight, the starter
alone included, so these arms say nothing about wins: read growth, length and health.

| Arm | Growth | Fights at twice or more | Best turn | Turns | Health lost | Arrivals a fight |
|---|---|---|---|---|---|---|
| the starter alone | 0.97 / 0.87 | 5.0% / 6.3% | 1.04 / 1.04 | 7.8 / 7.9 | 20.3 / 18.5 | 0.01 / 0.00 |
| + Temper | 5.30 / 5.59 | 94.8% / 98.2% | 3.57 / 3.39 | 5.5 / 5.3 | 13.7 / 14.1 | 0.89 / 0.79 |
| + Raise the Fold | 4.10 / 4.00 | 80.8% / 83.7% | 2.22 / 2.17 | 4.8 / 4.8 | 1.6 / 1.5 | 0.90 / 0.85 |
| + Light the Room | 4.33 / 5.07 | 92.0% / 96.3% | 2.22 / 2.09 | 5.4 / 5.4 | 9.2 / 9.6 | 1.08 / 1.06 |
| + Struck Lode | 6.30 / 4.93 | 98.7% / 97.5% | 2.91 / 2.87 | 6.9 / 6.9 | 18.4 / 17.3 | 3.00 / 2.99 |

Each archetype's deck with its spike, and with a Pick in the spike's place, on the Salt's and the Hall's elites and
bosses, 160 fights an arm:

| Deck | Won, a Pick for the spike | Won, with the spike | Growth, Pick then spike | Health lost, Pick then spike | Arrivals a fight, Pick then spike |
|---|---|---|---|---|---|
| Edge | 86.3% / 80.6% | 100% / 100% | 1.33, 3.82 / 1.38, 4.04 | 36.9, 19.9 / 39.3, 21.0 | 0.34, 0.61 / 0.44, 0.82 |
| Mason | 78.1% / 78.1% | 100% / 100% | 2.80, 6.67 / 2.78, 6.50 | 32.0, 12.1 / 30.7, 10.8 | 0.34, 1.03 / 0.31, 1.00 |
| Lamplight | 70.0% / 73.1% | 96.3% / 96.3% | 1.28, 3.59 / 1.37, 3.32 | 49.8, 28.3 / 48.6, 27.6 | 0.35, 1.61 / 0.38, 1.63 |
| Lode | 73.8% / 70.0% | 75.0% / 76.9% | 1.52, 4.20 / 1.50, 4.31 | 49.5, 56.1 / 54.4, 52.7 | 0.14, 2.56 / 0.11, 2.70 |

- **Every spike goes off.** On the starter, growth goes from about 1 to between 4.0 and 6.3, on both pools, and the
  fight is one to three turns shorter. In its own deck each spike lifts growth by two to three times. Whether each
  clears the line of `bold.spike-proved` is the harness's reading, against controls not run yet; this file claims
  the lift.
- **Three spikes buy wins in their decks.** Edge, Mason and Lamplight win 14 to 26 points more of the Salt's and the
  Hall's elites and bosses with their spike than with a Pick in its place. Those arms sit at or near the ceiling, so
  the size of the lift is capped by the foes, not measured.
- **Their bill is light at one noise a Work.** About one arrival a fight came, and the searching player lost next to
  no health to it. In these arms a spike costs its block and little else. That is the case for a louder ring. Fork
  F1 holds it.
- **Struck Lode is the ring by number, live.** It lifts growth as much as any, puts about twelve more ore in the
  pack, and brings 2.6 arrivals a fight. The searching player wins no more with it than without, and loses 6 to 7
  health a fight to what it wakes. The leaf player, which looks one turn ahead, wins less with it: 56.3% against
  75.0% on the dev pool, 47.5% against 68.8% on the confirm pool. It is a win-more card with a steep cost of its own
  (P1), and at these numbers its cost is the larger.

**The ring, read from a grid** (`results.json`, `grid`; the leaf player, 12 dev seeds; 24 fights a starter arm, 48
a deck arm). Two ring rules, two weights of arrival, two sizes of payoff. Won, with a Pick for the spike and then
with the spike:

| Ring | An arrival's level adds | Fold step, pulse | Mason | Lamplight | Lode |
|---|---|---|---|---|---|
| as loud as its number | 30% health, 2 a hit | 2, 3 | 75%, 35% | 69%, 31% | 79%, 62% |
| as loud as its number | 30% health, 2 a hit | 4, 5 | 75%, 92% | 69%, 65% | 79%, 62% |
| as loud as its number | 15% health, 1 a hit | 2, 3 | 75%, 65% | 67%, 67% | 79%, 79% |
| as loud as its number | 15% health, 1 a hit | 4, 5 | 75%, 98% | 67%, 92% | 79%, 79% |
| one noise a Work | 30% health, 2 a hit | 2, 3 | 75%, 98% | 69%, 98% | 79%, 62% |
| one noise a Work | 30% health, 2 a hit | 4, 5 | 75%, 100% | 69%, 98% | 79%, 62% |
| one noise a Work | 15% health, 1 a hit | 2, 3 | 75%, 98% | 67%, 96% | 79%, 79% |
| one noise a Work | 15% health, 1 a hit | 4, 5 | 75%, 100% | 67%, 96% | 79%, 79% |

The sixth row is what this file decided. The Edge deck won 98% against 81% in every row.

- **Ringing as loud as its number**, Mason won less with its spike than without in two rows of four, and Lamplight
  won less or no more in three. Both decks were better off by that ring in one row only: the larger payoff against
  the lighter arrival.
- **Ringing one noise a Work**, Mason and Lamplight won 96% to 100% in every row.
- **Struck Lode rings by its number whatever the row says**, so its column moves only with the arrival's weight: at
  the heavier weight its deck wins less with it.
- **What the grid does not show.** The starter arms are all at the ceiling in this grid, so it says nothing of a
  spike on a starter. An earlier grid, on three blocks and before the Fell's foes were resized, had the starter with
  Temper winning less by its number than the starter alone; that run is not in `results.json` and is not relied on.

So a spike rings one noise a Work, the larger payoffs are kept, and Struck Lode alone rings by its number.

### 13.4 The dig, and the act's count

**The dig with and without its noise** (the leaf player, 1,600 fights a row):

| | Fights with a dig | Ore a fight | Arrivals a fight | Health lost to arrivals | Health lost | Won |
|---|---|---|---|---|---|---|
| As decided | 81.3% | 4.9 | 0.56 | 1.5 | 19.5 | 96.7% |
| Digging makes no noise | 93.3% | 6.0 | 0.10 | 0 | 18.9 | 99.1% |
| As decided, a player who gives ore no value | 10.8% | 1.2 | 0.28 | 0.7 | 17.2 | 98.1% |

The noise holds the dig back: without it the same player digs in 12 points more of its fights. Inside one fight the
dig is cheap: against a player who never digs for ore it costs 2.3 health and 1.4 points of wins a fight, for 3.7
ore. And 20.6% of the leaf player's digging turns are the winning turn, when nothing told can come.

**An act in order** (the leaf player; each act's seven fights in order with one deck; health carried, a quarter of
it healed between fights; the act's count carried; no forge, no rewards; 80 acts a cell):

| Act | Player | Acts cleared | Reached the boss | Ore an act | Arrivals a fight | Health lost to arrivals an act |
|---|---|---|---|---|---|---|
| The Fell | digs (ore at 4 health) | 42.5% | 93.8% | 14.8 | 0.50 | 26.6 |
| The Fell | gives ore no value | 100% | 100% | 0 | 0 | 0 |
| The Salt | digs | 57.5% | 73.8% | 30.1 | 1.23 | 17.0 |
| The Salt | gives ore no value | 75.0% | 91.3% | 10.2 | 0.41 | 8.8 |
| The Noon Hall | digs | 45.0% | 51.3% | 25.2 | 1.13 | 16.2 |
| The Noon Hall | gives ore no value | 57.5% | 65.0% | 4.2 | 0.16 | 0.5 |

Carried through an act, the dig is not cheap. A player that digs every seam it can clears 12 to 58 points fewer of
its acts than one that never digs for ore, and loses a fifth to two fifths of a health bar to arrivals alone. So the
bill a won fight cancels is paid later, as the story has it (story 6.1), and at these draft numbers it is too steep
on the Fell. The player here cannot hold back: it prices an ore the same in a lost position as in a won one. How
many ore an arrival's level costs is A4's number, and fork F3 reads the choice.

### 13.5 The kit at the last fight

Aldous Stowe with each kit, each archetype's Hall deck, 12 dev seeds a cell, the searching player. Fights won of 12:

| Kit (with the pin) | Edge | Mason | Lamplight | Lode |
|---|---|---|---|---|
| the pin alone | 12 | 12 | 12 | 0 |
| dew, song | 12 | 12 | 12 | 1 |
| colour, warmth | 12 | 12 | 11 | 8 |
| dew, colour | 12 | 12 | 10 | 9 |
| dew, song, colour | 12 | 12 | 11 | 9 |
| song, colour, warmth | 12 | 12 | 11 | 9 |
| dew, song, colour, warmth | 12 | 12 | 11 | 10 |

Each piece does its job in the rules. Only the Lode deck's fight moves with the kit: it holds no lampstone, so it
needs colour to read Stowe in the glare. Edge and Mason win every fight at every kit: at draft-1's numbers Stowe is
too weak for a deck with a spike. A4 sizes him against the bold build.

### 13.6 The Fell on three blocks and on four

LN10's sketch and draft-1 gave the Fell three blocks. On three, the Fell was where the turn sat nearest the
reference turn, and LN2 is the owner's row. The Fell's 7 fights × 5 decks (the starter and the Fell's four) × 25 dev
seeds, 875 fights a setting, the searching player:

| Setting | Turns | Order is worth 5 health or more | A blocks-as-energy player lays another set | ...and is worse by 5 health or more | Arrangements a turn, median and 90th percentile |
|---|---|---|---|---|---|
| Three blocks, draft-1's foes | 5,909 | 31.1% | 62.7% | 17.2% | 51, 136 |
| Four blocks, draft-1's foes | 3,490 | 51.1% | 77.4% | 33.2% | 208, 627 |
| Four blocks, the Fell's foes resized | 4,185 | 58.4% | 81.1% | 40.2% | 303, 627 |

With the same decks and the same foes, a fourth block takes the share of turns where order is worth health from a
third to a half, and doubles the share where treating blocks as energy costs health. So the Fell's course is four
blocks. The Salt stays at four and the Hall at five, as measured in 13.2; no other lengths were tried. Fork F5 holds
the sketch's three and a wider four, five, six.

The cost: the Fell is easy. With draft-1's foes on four blocks the searching player lost 3.2 health a fight; with
the foes resized, 8.8, and it still won all 875. A4 sizes the Fell's foes for four blocks.

### 13.7 What it cannot say

- **No run.** The forge, rewards, keepsakes, the house and the run layer are not played. 13.4's act is seven fights
  in a row with a fixed deck.
- **The numbers are a draft's.** The decks are past the foes. The reference player wins every fight on the Fell and
  nearly every fight elsewhere, so no win rate here measures balance, and the starter arms cannot show a spike
  winning a fight the starter loses.
- **The players are the simulation's.** The leaf is this file's. A2 writes the pilot's.
- **The grid** ran at 12 seeds.
- **Unread intents** are planned against the pattern's mean. A person who counts a foe's cycle reads more.

## 14. What was taken from each draft, and what was dropped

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
  has the new one, and 13.2 its Fell probes beside the old one's.
- **The Fell's course** was three blocks, as the sketch had it. It is four (13.6): on three, the Fell was where the
  turn sat nearest the reference turn.
- **A tell for every mark** is now one arrival a Work, heavier by the noise level, so loud play brings weight and
  not a crowd onto a stage that crowds at three figures.
- **Ore at a fight's-end hook** is now a reward paid as the fight closes, which the chassis already has.
- **Its two hooks outside the contract** were not named as gaps. They are asks now (6.4).
- **The ladder's low steps.** Its table (3, 5, 7, 10, 18) made a tier worth 2 on the Fell, so a Hone or a Read the
  Grain never paid for its block in the first act, where the owner plays first. The steps are now about half again
  each (2.7).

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
- **The wall that is never worn**, the spike that lives off the deck, and "whetstone".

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
- **The kit measured by build** (13.5), and **ablation as the form of a proof** (the silent dig, 13.4).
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
- The dig is not free: what was dug is billed in the act's later fights (2.10), and 13.4 measures that bill.
- Written arrivals still follow rule 180.

*To overrule:* fork F3 (16.4).

**3. A tier on each card, against the buildable judge's note that one tier on Wren's edge is the cheaper ladder.**
Position raises a card's tier, the forge's upgrade is a card's tier, and a card's face shows its material. It costs
M where the other costs S. *To overrule:* one tier on the edge; "gains a tier" then becomes a plain number.

**4. The spike's bill is noise, not health.** The bold judge took draft-codex's rising bill; the rows judge dropped
noise as a loan of health. Both are kept: the bill lasts and grows, in the story's own currency.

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

1. **The Work** as one pure function of the course's state and a row, with the tier table: promises 1 to 7.
2. **`noise`**, with the test of 6.3: promises 8 to 11 and 15.
3. **The spikes**: promise 12, each of the four on a bare starter.
4. **The text game's lines**: a block, a tell, the price at the rim.
5. **A probe pack** at these draft numbers: the twenty cards of section 3, the starter, the Fell's foes of the
   simulation, three fights. It replaces nothing of A3's.
6. **`forks.json`** from 16.4, before anything is measured.

X4 lands first, with the asks of 6.4. If ask 1 (the step before Block) is late, T4 builds without walls and marks
promise 6 as waiting; nothing else waits on it.

### 16.2 The promises, and the test that proves each

Each is one executable example in the module's `rules`, unless it says otherwise.

| # | Promise | Its proof |
|---|---|---|
| 1 | The course fires from left to right, laid cards and built things alike. | The same two cards in the two orders give different numbers; the events come in block order. |
| 2 | A card's width is its only cost; there is no energy. | A Mattock is refused without two touching free blocks; `canPlay` is false for every card; the observation has no energy. |
| 3 | "Next" is the block after a card's last block; an empty next block does nothing, and the forecast says so. | Swing Through in the last free block: no second fire, and the block's forecast reads nothing. |
| 4 | "Gains a tier" lasts this Work, stacks, and has no top. | A Hone, Read the Grain and a Chisel before a roots-metal Pick: it fires three tiers past the top; at the next Work it fires at its own tier. A `stacks` entry. |
| 5 | A built thing keeps its block for the fight and fires at every Work. | A Hone laid on turn 1: its block is not free on turn 2, and the card after it fires a tier up on both turns. |
| 6 | Hits on Wren strike walls first, the nearest the foes first, then Guard; batter doubles on walls; reach passes them. | Three hits, one of each kind, against two walls and Guard, with the forecast matching each. |
| 7 | The face is the last block; a digging card there digs if its tier reaches the seam and otherwise does as written; ore is paid as the fight closes and never taken back. | A slate Pick on the Fell's face digs; on the Salt's it hits. A prop moves the face. The pack holds the ore after the fight. |
| 8 | Noise bills at a later turn's start: a tell at the next start, an arrival around a turn later, which acts a turn after it comes. | A dig of three on turn 1: nothing comes in turn 1; the tell shows at turn 2's start; the arrival is in at turn 3's or 4's start and does not act that turn. |
| 9 | One Work wakes one arrival, at the fight's noise level, and the rim shows it before Work. | A dig of six: one tell, one arrival at level two, and the rim's forecast named it. |
| 10 | A won fight cancels what the noise had told; a written arrival still comes (rule 180). | Two fights that end with one told arrival each: a noise one, a written one. |
| 11 | `noise` writes none of `course`'s state, and charges once. | 6.3's two tests. A test of the pair of modules, not a rule entry. |
| 12 | A spike stands, fires at every Work with no further act, adds one to a number with no top, and rings. | Each spike on the bare starter for forty Works: its number is forty. Swing Through before it adds two. Each Work has its ring. A `stacks` entry. |
| 13 | The draw is two more than the course's blocks. | Hands of six and seven on four and five blocks; a prop set on one turn makes the next hand one larger. |
| 14 | Each place's dark does one thing, and a lampstone lights every foe. | One example a place. The twins test: an unread intent is the same hidden pick before and after it is lit. |
| 15 | What was dug goes on to the act's count; a spike's ring does not. | Two fights in a row: the second opens at a higher noise level after a dig, and at the same level after a ring. |
| 16 | `progress` never falls. | A broken wall and an arrival leave it where it was. `mechanic:check` reads it. |
| 17 | Each piece of the morning takes one thing off Stowe's side. | Four examples on the last fight. |

A4 adds two lints of its own: no kind the noise brings has a rime intent (6.3), and no foe mends more in a turn
than the place's starter can deal (the stall lint, draft-2's).

### 16.3 The deliberate breaks

T4 makes each break, and shows the check that catches it.

| Break | Caught by |
|---|---|
| `noise` freezes a block when it bills | 6.3's JSON test; the lint on the module's writes |
| `progress` counts built things standing | `mechanic:check`: it falls when a foe breaks a wall |
| A card that changes the card to its left | `course.check` (position points right); promise 1's order example |
| A spike with a top (Temper stops at three) or marked used up | the spike's shape in data and the cap finder (DESIGN 5.5) |
| A spike with no ring | `course.check`: every spike carries its bill |
| An arrival brought in by the Work that made its noise | promise 8's example |
| An arrival that acts the turn it comes in | the chassis default's example (L117) |
| A block that takes only edges | `course.check` (no block asks for a kind, LN3) |
| `observe` showing an unlit foe's intent | the twins test |
| A noise kind with a rime intent | A4's lint |
| A card wider than any course, outside the lab's mask | `course.check` |

### 16.4 Forks for T5

Each has its measure and its direction. None is a win rate alone. The first option is what this file decided.

| Fork | Options | Measure, for the reference player | Direction |
|---|---|---|---|
| F1 `ring` | A spike rings one noise a Work; or as much as its number | In elite and boss fights with a spike standing: the share of health lost that arrivals took, and wins with the spike against wins with a Pick in its place | The loudest ring at which every archetype's deck still wins more with its spike than without |
| F2 `walls` | Walls take a hit before Guard; or Guard first | The share of turns a wall stands; the length of a wall deck's fights | Walls used in more builds than Mason's, with no longer fights |
| F3 `won-fight` | A win cancels what the noise told; or a cleared room brings it in | The share of digs made on a winning turn; health lost to arrivals for each ore | Fewer free digs, while a spike's fight can still end |
| F4 `seam-pay` | The seam pays by the ore; or only when dug whole | The share of fights the seam is dug in part, whole and not at all | A middle share for each: a dig that is sometimes right |
| F5 `course-length` | Four blocks on the Fell and in the Salt, five in the Hall; or three, four, five (the sketch's); or four, five, six | By place: the share of turns a blocks-as-energy player lays another set, and the share where order is worth health; the cards on screen a turn | Higher on both, with no more cards a turn than the screen and the search hold |
| F6 `draw` | Two more than the course's blocks; or a fixed five | The share of turns the blocks bind against the share the hand runs short | Blocks bind in most turns at every length |

## 17. What `plan.ts` holds

T4 writes the plan as data from this section. The harness reads it at `yard/games/delve/plan.ts`
(`harness/cmd/check.ts`), while the game's own `brief.md` says `bible/plan.ts`: ask `T3-plan-path` settles which.

| Part | Value |
|---|---|
| The mechanic | `course`, role `defining`; `secondWay: false` |
| The risk module | `noise`, role `risk`; its resource is noise (marks, the noise level, the act's count) |
| Archetypes | `edge`, `mason`, `lamplight`, `lode` |
| Growth systems | the course's length; the ladder; the row; what stands; keepsakes and the house |
| Spikes | Temper (`edge`), Raise the Fold (`mason`), Light the Room (`lamplight`), Struck Lode (`lode`) |
| Damage channels | tools (hits by tier); walls (a wall's mend as a hit, Topple); light (the pulse, Glare, the pail); ore (the lode, Ring the Vein) |
| Statuses | Guard, Rise, Hungry, Stone, Rime, Lit |
| The hub's places | the bunk, the forge, the counter, the place raised on the house |
| Counts | one pool; three acts; one seam a fight; the pool's and the rewards' counts are the harness's content plan's |
| Promises | the seventeen of 16.2 |

No identifier carries the title or the hook (LN12): the modules are `course` and `noise`.

## 18. Decided in this seat

Each can be undone. Section 15 holds the seven that answer a judge; these are the rest.

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A spike rings one noise a Work | It rings as loud as its number | 13.3's grid: by its number, Mason and Lamplight each won less with their spike than with a Pick in two rows of four; at one a Work both won 96% to 100% in every row | Fork F1; `sim.ts --ring count` |
| Struck Lode gives one ore a Work and rings by its number | It gives as much ore as its number | A trace of the first wording put 116 to 148 ore in the pack from one boss fight, against 6 from a seam | Change the card; rerun the arms |
| One arrival a Work, heavier by the noise level | A tell for every mark (draft-1) | A trace under the old rule: five eels in the room by turn 9. The stage crowded at three figures (packet, section 7) | A tell a mark, in `noise` |
| A spike's ring stays in its fight; only digging goes to the act's count | Every noise goes on | The story's count is of what was dug (story 6.1). Not measured | Carry rings too, and rerun 13.4's act |
| The Fell's course is four blocks | Three, as LN10's sketch and draft-1 had it | 13.6: with the same decks and foes, order is worth health in 51.1% of the Fell's turns on four blocks and 31.1% on three; LN2 is the owner's row | Fork F5; `--mode fell` in `sim.ts` reads both |
| The ladder is 3, 5, 8, 12, 20 and 10 a tier above | draft-1's 3, 5, 7, 10, 18 and 8 above | On draft-1's table a tier was worth 2 on the Fell, so no position card paid for its block in the first act | A3 sets the ladder |
| The starter of section 3 | draft-1's; or one with a Hone | 13.2's Fell probes for both starters. A Hone and a wall on three blocks left one free block, and a one-turn player built both | A3 sets the starter |
| The simulation's foes are draft-1's, with the Fell's resized for four blocks (1.3 of their health, 1.25 of their hits) | Leave the Fell's as they were; or scale every foe up | 13.6: on four blocks with draft-1's foes the Fell cost 3.2 health a fight. A quarter more health on every foe was tried on three blocks and the Fell's decks, which hold no spike, lost the Great Tor | `fellFoeHp`, `fellFoeHit`, `--foe-hp` in `sim.ts` |
| The simulation's leaf was rewritten | draft-1's leaf | draft-1's leaf braced and built for twenty turns while the Tor rose, and lost with the bare starter; with a term for the fight's length and a price on a held block it won nine spot fights of nine | The leaf is A2's; this one is the simulation's |
| No `plan.ts` is written by this stage | Write `bible/plan.ts` now | The brief gives the synthesis the document only, and the checks read another path (section 17) | Ask `T3-plan-path` |
| The simulation held one slot of the worker lock and waited its turn | Run it outside the lock | The machine's eight slots were held by another run's lab jobs for most of the stage | — |

## 19. Open, worst first

1. **The contract is not built.** `packages/core/src/mechanic.ts` (X4) does not exist, and its hook list lacks
   eight things this mechanic needs (6.4; ask `T3-contract`). T4 cannot build the module until it lands.
2. **The decks are past the foes, and that weakens two readings here.** The reference player wins every fight on the
   Fell and 98.2% overall, above the line `verdict.blind` sets. So the starter arms cannot show a spike winning a
   fight the starter loses, and the grid cannot show what a loud ring does to a spike on a starter. Stowe falls to
   Edge and Mason at every kit. A4 sizes foes against the bold build; until then no win rate here measures balance.
3. **How loud a spike should be (fork F1).** At one noise a Work the three spikes cost their block and little else:
   the searching player lost next to no health to what they woke. By its number, two decks won less with their
   spike in half the grid's rows, and Struck Lode, which does ring by its number, buys no wins. The setting between
   the two is not found.
4. **The act's count is too steep on the Fell at these numbers** (13.4). A player that digs every seam clears 42.5%
   of its Fell acts; one that never digs for ore clears them all. The count's step is A4's number. No player that
   can hold back has read it.
5. **The course's lengths were measured only where it mattered most.** Four blocks on the Fell is measured against
   three (13.6). Four in the Salt and five in the Hall are draft-1's, measured as they stand; no wider course was
   tried, and with four blocks in both of the first two places the course no longer widens at the Salt.
6. **Temper is the steepest spike.** In the example a slate Mattock hits for 62, twice, on turn 5. A tier past the
   top adds 10, and nothing caps it. A3 and A6 own the number.
7. **The screen is not drawn.** A course of up to eight blocks with built things, laid cards and the rim's price has
   never been composed or measured for busyness (ask `T3-course-screen`).
8. **The story's document says "a whetstone"** (story section 13). The card and the built thing are Hone. The
   story's data file holds neither word.
9. **Not simulated:** the forge, rewards, keepsakes, the house and the run layer.
10. **`plan.ts` has no agreed path** (ask `T3-plan-path`), and no stage's text says who writes it. Section 17 hands
    it to T4.
