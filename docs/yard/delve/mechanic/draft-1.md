# The course, with three roads to break it: draft-1 of round 5

Stage T3 (mechanic) of *The King Below* (working id `delve`), round 5, draft-1, 2026-12-10. The owner sent the run
back to this stage (LN44, LN70): one card, Drive Home, scaled by itself and carried every strong run, and a player
should break the game "a little", in more than one way, each way arranged. The maintainer's reading (LN71) asks this
round to raise the mason's road and Temper's road until each wins whole runs on Hard for the strongest player, and to
change Drive Home's count so that a run is won without it and a deck not built round it does not get most of its
damage from it, every other rule as it stands.

This draft keeps the course whole (LN48, LN50: "the mechanic stands"): the turn, the blocks, width as cost, the Work,
the tiers, the seam, the noise, the dark, the forge. It changes three cards: what each counts, and where Temper stands.
Nothing else in the rules changes.

**The one idea.** Every road is a kind of thing Wren builds, and its scaler reads how many of that kind stand. Drive
Home reads the **Cairns** standing; Raise the Fold reads the **drystone walls** standing; Temper reads the **Hones**
standing. Each count rises (one, then three, then six), so the first of a kind pays little and the third pays a great
deal; each thing counted holds a block of the course for the fight, so every road is paid for in the one thing a turn
is short of. No count grows by itself with the Works that pass, and no card pays for being laid last. The starter holds
one Cairn and one wall and no Hone, so it seeds two roads and walks none of them.

**What it measures** (section 13, on the real module). By the harness's routes measure, three arranged roads with
three different sets of partners, where as built there were none: Drive Home 1.81 alone, 1.58 among filler, 15.05
with three Cairns; Raise the Fold 1.70, 2.13, 8.79 with three walls; Temper 1.30, 1.39, 10.85 with three Hones (the
line is 2.5; alone, each is under it at every one of the tool's seeds 1 to 12; among filler, under it at 10, 11 and 10 of them, and over it only where the draw held the road's own kind). In whole runs on Hard the strong player wins 30.0% of runs on the Cairn road, 28.5% on the mason's, 4.5% on the smith's, and 0.5% with the bare starter (dev seeds; on confirm seeds 27.5%, 22.0%, 4.0% and 3.0%; as built the bare starter won 32.0%). Drive Home deals 19% of the
mason's damage and 32% of the smith's, where as built it dealt 36% and 42%, and in 52 of the mason's 57 wins it dealt
under a quarter. The costs: the smith is the weak road in whole runs, and the meadow's first-minute order line falls
to 40.5%, under its line (section 16).

Every number of a card, a foe or a tier here is a draft number. A3, A4 and A6 set the game's. No target's number is
written here: targets live in `yard/harness/targets.ts`.

## On one page

- **What is scarce.** Room on the course: four blocks on the meadow, five in the caves, six in the Old Country. Wren
  draws two more cards than the course has blocks, and every thing she builds keeps a block for the fight.
- **The turn.** Draw. Lay cards into free blocks, in the order you choose; a card takes as many blocks as its width.
  Press **Work**: the row fires once, left to right, and a card changes the cards to its right. Then the foes act.
- **Three roads, three kinds.** Cairns for Drive Home, walls for the Fold, Hones for Temper. A road's scaler is worth
  little with one of its kind standing and a great deal with three; each one built is a block given up for the fight.
- **The starter's card.** Drive Home hits M, and M more with one Cairn standing, 3M more with two, 6M more with three
  (2, 4, 7, 11 times M). With the starter's own Cairn it is a good hit, 2M, and a deck that does not raise Cairns never
  gets more from it.
- **The mason's road.** While Raise the Fold stands, every wall mends more at every Work (M with one drystone wall
  standing, 3M with two, 6M with three) and strikes the front foe for what it mends.
- **The smith's road.** Temper is set once, like a Lampstone: it holds a block for the Work it is set, then stands
  beside the course, and every edge on the course fires tiers higher: three with one Hone standing, nine with two,
  eighteen with three. Alone it gives nothing.
- **What stays as it is.** The seam and the dig, the noise and its bill, the dark and the light, the ladder of tiers,
  the forge, Light the Room and Struck Lode, the meadow's foes and the first hand.
- **How it differs.** No energy and no card played alone. A turn is one arrangement, worked at once; a road is an
  arrangement kept for the fight.

## 1. What is scarce, in one sentence

Each turn, room on the course is scarce: Wren holds more cards than the course has free blocks, every built thing
keeps a block for itself, and a road's height is how many of its own kind she has given blocks to.

## 2. The rules, as a player reads them

Sections 2.1 to 2.13 of the decided document (`docs/yard/delve/mechanic/synthesis.md`) stand word for word but where
this section says otherwise: the course, laying, Work, the two position words (next, to the right), built things,
used up, the tiers and their table, Guard and walls and the foes' turn, the snap, the seam and the face, the noise and
its bill, light by place, the draw and the first hand, and the end of a fight. They are not copied here. What follows
is what this draft changes.

### 2.1 What a card counts

A card that counts reads the course **as it fires**: a thing built to its left in the same Work counts, a thing laid
to its right in the same Work does not yet, a drystone wall at no health has left the course, and a Lampstone or a Temper
beside the course holds no block and is no road's kind.

**The rise.** A count n becomes n(n+1)/2: one is 1, two is 3, three is 6, four is 10. Every road uses it.

### 2.2 Drive Home, the starter's card (it replaces round 4's count)

> **Drive Home** (width 1, a move). Hit the front foe for M, and for M more for each step of the Cairns standing on
> the course: with c Cairns, (1 + c(c+1)/2) times M. One Cairn: 2M. Two: 4M. Three: 7M. Four: 11M.

- **It counts Cairns only.** Not walls, not Hones, not spikes, not what fired before it. A Cairn is a stack of stones
  that stands and raises every card to its right a tier, so a Cairn left of Drive Home raises its M as well as its
  count: the road multiplies with itself.
- **Its cost is its own (P1).** Each Cairn holds a block for the fight, gives no defence, and on the last block covers
  the seam's face. The starter's one Cairn gives it 2M: a good hit, no road.
- **Why this count** (LN44, LN71). Round 4 counted every thing standing, and the starter's own Cairn and wall paid it
  3M for nothing: in T5's sixth play round all five winning runs were its, at 69 to 91% of the damage. Counting one kind
  the starter holds one of takes the free part away and keeps the height for the player who builds it.

### 2.3 Raise the Fold, the mason's scaler (it replaces "Fold +1 at each Work")

> **Raise the Fold** (width 1, a spike that stands as a wall with health 2M; it rings). While it stands, every wall
> mends more at every Work: with w drystone walls standing, w(w+1)/2 times the Fold's M more. Every wall, the Fold
> among them, strikes the front foe for what it mends.

- **It counts drystone walls.** A wall is the mason's own thing: it takes the hits before Wren does (2.8 of the
  decided document) and mends at every Work after the first. The Fold makes each mend a blow.
- **Two Folds do not stack.** The walls mend by one Fold, the largest: a second Fold is a second wall that strikes,
  and no more. The count is the walls, not the Folds.
- **Its cost is its own.** Each wall holds a block for the fight; a battering foe strikes walls twice as hard and can
  knock a wall to the discard pile, which takes a step off the count; Topple throws the walls down for their health,
  which spends the count at once.

### 2.4 Temper, the smith's scaler (it replaces "Temper +1 at each Work")

> **Temper** (width 1, a spike; it rings in the Work it is set). It holds its block for the Work it is set, then
> stands beside the course for the fight, as a Lampstone does. While it stands, every edge on the course (a Pick, a
> Mattock, a Sledge or a Chisel) fires tiers higher: with h Hones standing, 3h(h+1)/2 tiers, three for each step of the
> rise. No Hone: nothing. One: three. Two: nine. Three: eighteen. Two Tempers do not stack: the larger counts.

- **It counts Hones, and nothing else.** A Hone stands on its block for the fight and raises the next card a tier;
  Temper counts how many stand. Alone Temper does nothing: the starter's edges are most of its damage, so any lift
  Temper gave by itself would read as a road that needs no arranging (13.6, step 9).
- **Position stays in the row, not in Temper.** Temper beside the course reaches every block, so where it was set
  does not matter after its Work; each Hone still raises only the card after it, so the smith's row is a Hone before
  the edge that most wants a tier, and a Swing Through on the widest edge.
- **Why beside the course, and why three tiers a step** (section 13.6). On the course, Temper kept a block for the
  fight that a block-short row could not spare: laid on the meadow it took the strong player's Act 1 from 88% (never
  laid) to 57%. And a tier past the top is ten, where Drive Home's count multiplies M, so at one tier a step a fully
  built smith hit a third as hard as a fully built cairn road from the same blocks.
- **Its cost is its own.** Each Hone holds a block for the fight; Temper holds one for a Work and rings once; edges
  have no defence of their own. Temper is rare.

### 2.5 What does not change

- **Light the Room and Struck Lode** keep their rules: each adds one to its number at every Work. LN71 leaves every
  other rule as it stands; section 16 (item 4) says what that leaves open.
- **Every spike rings** at every Work it fires, as before, and the ring goes on to the act's count (2.10 of the
  decided document). The Fold fires at every Work, so it rings at every Work; Temper fires only in the Work it is set
  (beside the course it fires no more, as a Lampstone does not), so it rings once. Neither grows by itself any more, so
  a ring is now the bill for standing, not for growing.
- **The meadow's foes, the first hand, the snap, the Lampstone's rule, the forge's prices**: as built.

## 3. The cards

The pool's kinds as built (`mechanics/course/kinds.ts`), with this draft's three changes marked. M and D come from
the card's tier (2.7 of the decided document).

| Card | Width | Kind | Text | This draft |
|---|---|---|---|---|
| Pick | 1 | edge, digs | Hit M. On the face it digs D ore instead. | |
| Mattock | 2 | edge, digs | Hit 2M+2. On the face it digs 2D ore instead. | |
| Sledge | 3 | edge | Hit every foe 2M+2. | |
| Chisel | 1 | edge | Hit the farthest foe M. The next card gains a tier. | |
| Brace | 1 | move | Guard M+1. | |
| Swing Through | 1 | move | The next card fires twice. | |
| Read the Grain | 1 | move | Every card to the right gains a tier. | |
| Set a Prop | 1 | move, used up | The course gains a block for the fight. | |
| Drystone Wall | 1 | stands | Health 2M; mends M at every later fire; hits meet Guard, then walls. | **the Fold's count** |
| Lampstone | 1 | stands | Every foe is lit; after its Work it stands beside the course. | |
| Cairn | 1 | stands | Every card to its right gains a tier. | **Drive Home's count** |
| Hone | 1 | stands | The next card gains a tier. | **Temper's count** |
| **Drive Home** | 1 | move | Hit (1 + c(c+1)/2) times M, c the Cairns standing. | **changed** |
| Topple | 1 | move | Throw down every drystone wall to its left; hit the front foe for their health. | |
| Dazzle | 1 | move | Hit every lit foe M+1. | |
| False Dawn | 1 | move, used up | Every night thing stops still for a turn and takes 10. | |
| Muffle | 1 | move | Digs to the right make no noise this Work. | |
| Burst the Vein | 1 | move | Hit every foe 1 for each ore dug this fight. | |
| **Temper** | 1 | spike, set beside | Holds its block for the Work it is set, then stands beside the course; every edge on the course fires 3h(h+1)/2 tiers higher, h the Hones standing (nothing alone). Rings when set. | **changed** |
| **Raise the Fold** | 1 | spike, a wall | While it stands every wall mends w(w+1)/2 times its M more, w the drystone walls standing, and strikes the front foe for its mend. Rings. | **changed** |
| Light the Room | 1 | spike, stands | Every foe is lit. At each Work: Shine +1, and every foe takes 5 for each point. Rings. | |
| Struck Lode | 1 | spike, stands | At each Work: Lode +1; every foe takes 3 a point; one ore shaken loose. | |

**The starter** is as built: two Picks, a Mattock, a Chisel, a Swing Through, a Read the Grain, a Cairn, a Drive
Home, a Drystone Wall and a Lampstone, all stone. It holds one Cairn (a step of Drive Home's road), one wall (a step of
the mason's), no Hone, and neither rare scaler. Its Drive Home is a 2M hit. LN50 asks the stage to change the starter's
scaler, and that is the change: its count.

**Where a road starts.** Raise the Fold and Temper are rare: a plain fight's offer holds a rare now and then, a vein's
(an elite's) more often, and every boss's offer holds one (`offerOdds` in `content/index.ts`). So the mason's and the
smith's roads are usually found at the end of Act 1 and built in Act 2; the Cairn road is open from the first fight,
because its card is in the starter, and is slow, because a Cairn is uncommon.

## 4. What is built in a fight, and what is made from what was found

Each road is one of the story's built things (story section 12; the bench's sketch, LN10: "every structure is one
action fewer each turn"). The three roads count three of them, and no road counts another's.

| The story's thing | In the course | The road that counts it | Made by Keld from (story 6.2) |
|---|---|---|---|
| **Cairn**, a stack of stones | Stands; every card to its right gains a tier | **Drive Home** | stone |
| **Drystone Wall** | Stands with health 2M; mends M at every later fire; hits on Wren meet Guard, then the walls; at no health it goes to the discard pile | **Raise the Fold** | stone |
| **Hone** | Stands; the next card gains a tier | **Temper** | stone |
| **Lampstone** | Lights every foe; keeps its block for the Work it is laid, then stands beside the course | none: the light answers the dark (section 9) | lampstone |
| **False Dawn** | Used up: every night thing stops still for a turn and takes 10 | none | lampstone, by Keld |
| **Set a Prop** | Used up: the course gains a block for the fight | every road: a block more for its kind | stone |
| **Raise the Fold** | Stands as a wall; while it stands, the walls' mends strike | itself, the mason's scaler | (a rare find) |
| **Temper** | Set for a Work, then stands beside the course | itself, the smith's scaler | (a rare find) |

**What is made from what was found** (story 6.2, unchanged, no recipe and no list of parts, LN3): ore of a metal makes
an edge at that metal's tier, or raises any card a tier up to that metal; lampstone makes a Lampstone or a False Dawn;
stone makes a wall, a cairn, a hone or a prop. So the three roads are fed from one pile: the stone a player digs is
spent on the kind of thing their road counts. What Keld charges is A1's (the forge's `hub` makes only raises today).

## 5. The theme's four verbs (LN4)

| Verb | In the story | In the mechanic | On the screen |
|---|---|---|---|
| Dig | Wren's own shaft and tunnels down; the King hears every block she takes out | The seam's face is the course's last block: a pick there digs, digging is heard, and the ore buys tiers at the forge. Unchanged. | The row's last block carries the seam |
| Craft | Keld makes edges, lights and the things that stand from what was dug | The forge's tiers, and the stone that becomes a wall, a cairn or a hone: the stone a player digs is spent on the kind their road counts | A card's frame is its metal |
| Build | The house, one thing an act; walls, cairns, hones and props in a fight | **Every road is a kind built.** A road's scaler counts its kind standing, and each one built is a block given up for the fight | A cairn, a wall or a hone stands on its block |
| Survive the night | On the meadow every fight is a night | The dark of each place and the light that answers it (section 9). The mason's road is the one that survives by building: its walls are its blows | The dark drawn by its rule; a shut eye is a hidden intent |

## 6. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

The two modules stand as built: `course` (defining) and `noise` (risk), each with its own state.

### 6.1 `course`: what changes

| Member or part | As built | This draft |
|---|---|---|
| Drive Home's op `hitStanding` | `standingCount`: every thing standing; `risingTimes(n)` = n(n+1)/2, never under 1 | The op gains a count: `{ op: "hitStanding", count: "cairns", base: 1 }`. Hits (base + rise(Cairns standing)) sizes. `course/standing.ts` gains one counter per road, read by the Work, the leaf and the words from that one file. |
| Temper's op `edgeTier` | its spike number `n`, +1 a Work, to edges to its right | `{ op: "edgeTier", count: "hones", per: 3, at: "course", once: true }`: 3 x rise(Hones standing) tiers to every edge on the course; one Temper, the largest, however many stand. Temper's card data gains `beside: true`: after the Work it is set it moves beside the course (`at` -1), as the Lampstone does under `lampFree`, and holds no block. "Course" is a third reach beside next and to the right; it points at no card to the left of a card on the course, since Temper is not on it. |
| The Fold's op `foldMend` | `per` 4 times its spike number | `{ op: "foldMend", count: "walls", per: "m", once: true }`: rise(drystone walls standing) times the Fold's own M; one Fold's mend, the largest, however many stand. Every wall strikes for its whole mend while a Fold stands, as built. |
| `SpikeData` | `{ grows: 1, ring }`; `check` faults a spike whose growth is under one | Temper and the Fold carry `{ grows: 0, ring: "ring" }` beside a counted op. `check` faults a spike that neither grows nor counts, and one that does both. Light the Room and Struck Lode keep `grows: 1`. |
| `scales` (LN57) | Drive Home: `course:things standing on the course`; Temper and the Fold: `turns` | Drive Home `course:Cairns standing on the course`; Temper `course:Hones standing on the course`; the Fold `course:drystone walls standing on the course`. Light the Room and Struck Lode stay `turns`. |
| `value` (the leaf; the player, not a rule) | `STAND_CAP` 0.5; `DRIVE_TERM` 0.25 on things standing | `DRIVE_TERM` reads the Cairns. Temper beside the course is priced by the tiers it gives the edges a Work lays on the course (at the place's tier, a tier past the top being 10); a Hone or a wall standing before its scaler stands is priced by what it adds to that scaler, at a quarter weight and the share of turns the deck draws the scaler (the same shape as `DRIVE_TERM`). Section 13.6 (step 7) says why the strong player needed it. |
| `cardText` | | Each changed card says its count in plain words (section 3). |

No member is added to the contract, and none is asked of the harness: the three counts are reads of the course's own
`built` list, which the Work already keeps.

### 6.2 `noise`: nothing changes

It hears `dug` and `rang` as before. The Fold rings at every Work; Temper in the Work it is set.

### 6.3 The gate's third part

The risk module writes none of the defining module's state, by structure, by the engine's L62 guard and by promise 11,
all as built: this draft touches nothing of `noise`, and adds no state anywhere.

## 7. Growth systems that multiply, and the roads they give (L9)

Five systems grow a run, as in the decided document: **the course's length** (four, five, six blocks; props up to
eight), **the ladder** (wood, stone, bluesilver, lake-iron, roots-metal, the last step a jump), **the row** (Swing
Through doubles the next card; Read the Grain, a Cairn, a Hone and a Chisel raise tiers), **what stands** (this draft's
three counts), and **keepsakes and the house**. Inside one Work the first four multiply: a longer course holds more of
a kind and more payload, a tier raises the M every road multiplies, the row doubles and raises, and the count rises
with every one of its kind.

Each road names its scaler (what grows with a count the game keeps) and what the player arranges to feed it.

| Road | Scaler | The count the game keeps | What the player arranges | Its height, worked | What it costs |
|---|---|---|---|---|---|
| **The cairn road** | Drive Home | Cairns standing on the course | Cairns, built left of where Drive Home is laid; a Swing Through before it; Drive Home raised at the forge | Three Cairns left of a stone Drive Home: it fires three tiers up, at roots-metal (24), seven times: 168. With a Swing Through, twice. Forged to bluesilver first, 238 a fire. | Three blocks for the fight with no defence in them; one left on the meadow for Drive Home itself |
| **The mason** | Raise the Fold | drystone walls standing | Walls, built and kept standing; the Fold; nothing that throws them down unless the fight is ending | The Fold and three stone walls: every wall mends M + 6M = 35 and strikes for it, four walls, 140 a Work, and each wall stands taller for it | Four blocks for the fight; a batterer knocks walls down and the count with them |
| **The smith** | Temper | Hones standing | Temper set (one Work's block), Hones built, a Hone before the edge that most wants a tier, a Swing Through on the widest edge | Temper and two Hones: every edge fires nine tiers up, a stone Pick at 84, a stone Mattock at 170, a Sledge 170 to every foe; a Hone before it, ten more | Two blocks for the fight and one for a Work; edges only, no defence |
| Lamplight, Lode | Light the Room, Struck Lode | the Works that pass (as built) | (they start by themselves) | as built | as built: a block and a ring |

**Each road needs different partners**, so two strong decks do not look alike: Cairns, walls, Hones. No road counts
another road's kind, and no road's partner is another's scaler.

**None reaches its height alone or beside any cards.** The starter seeds one Cairn and one wall and no Hone, so each
scaler alone is at its first step or below it (Temper alone gives nothing); filler drawn at random holds a road's kind only by chance, and one of a kind is the
rise's smallest step. Section 13 reads it three ways for each road, by the harness's measure and by this draft's own
simulation.

**What breaks the game a little.** Each road, once arranged, turns a block-short row into blows that end the Act 2 boss in
two to four Works (8.2; section 13.4 reads how often a strong player gets there in whole runs). The roads stay alive with no top: a
prop adds a block for another of the kind, and the forge raises the M every road multiplies.

### 7.1 Keepsakes that let a player go all in, and what pays for variety

The fifth system's keepsakes (decided document section 7) are where a road's constraint is lifted, so a player who
finds one leans in (L21). This draft names one a road; A3 writes the list and its numbers.

| Keepsake (draft) | The constraint it removes | The road it lifts |
|---|---|---|
| A cairn stands on the first block as each fight opens | the Works spent building the first Cairn | the cairn road |
| A wall stands on the first block as each fight opens | the same, for the first wall | the mason |
| Hones beside the forge: the first Hone laid each fight moves beside the course after its Work and still counts | a Hone's block for the fight | the smith |
| A Fold's ring is not carried to the act's count | the spike's bill in later fights (the noise is the risk module) | the mason, and every spike (B1.4-risk-relics: it softens the risk's cost) |
| The rim shows the next two things the noise would wake, and each ore dug while a road's scaler stands is worth half again at the forge | the price of digging | every road (B1.4-risk-relics: it raises the risk's upside) |

**What pays for variety** (L28). The keepsakes push one road each, so one draft keepsake pays for mixing them: every
card fires a tier higher for each different kind standing on the course (a Cairn, a wall, a Hone, a spike: up to four).
It rewards a row that holds a little of every road, and it is the one count in this draft that no single road feeds.

**Stacking pays** (L26). Every count rises: the second of a kind adds twice what the first did, the third three times.
Two Swing Throughs already make three fires (T5 round 6). Doing a thing twice is worth more than twice doing it once.

## 8. The example fight, turn by turn

Both fights are played on the real module under this draft's rule (section 13.1 says how), by the reference player
(the engine's searching player, a beam of 60) on Hard, and told in the engine's own lines, cut to the course's.

### 8.1 The first fight: Wolves at the Door, the bare starter

Two starving wolves of 16 health; a third comes in on turn 2 or as the first two fall; a wolf struck in the open by a
card laid this Work snaps back 6 while no wall stands. The front wolf is lit by Wren's lamp; the one behind is in the
dark. The seam is bluesilver, 4 ore. Wren has 70 health. Seed 1.

| Turn | Hand | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|---|
| 1 | Cairn, Drystone Wall, Read the Grain, Rubble, Pick, Pick | 1 Cairn, 2 Wall, 3 Read the Grain, 4 Pick (on the face) | The Cairn stands; every card to its right gains a tier. The wall stands at bluesilver with 16 health, before anything is struck, so no wolf can snap. Read the Grain raises the Pick a second tier: at lake-iron it reaches the bluesilver seam and digs all 4 ore. The dig is heard. | Wolf 2 bites 8: the wall takes it. Wolf 1 gathers. Wolf 3 comes in. A tell: something stirs. |
| 2 | Chisel, Drive Home, Lampstone, Swing Through, Mattock, Pick | 3 Swing Through, 4 Drive Home | The Cairn and the wall fire; the wall mends 8. Drive Home fires twice a tier up: one Cairn standing makes it 2M, 16 at bluesilver, a wolf each. | Wolf 3 bites the wall. The noise's arrival, a fourth wolf, comes in. |
| 3 | Read the Grain, Pick, Rubble, Drive Home, Mattock, Lampstone | 3 Drive Home, 4 Pick | Drive Home hits 16: wolf 3 falls. The Pick hits wolf 4 for 8. | Wolf 4 has just come in and does not act. |
| 4 | Pick, Chisel, Swing Through, Lampstone, Rubble, Mattock | 3 Pick | The Pick hits 8: wolf 4 falls. | Won on turn 4, Wren at 70 of 70, 4 ore in the pack. |

What the turn asked: which two of four blocks go to things that stay; that the wall stands before the first hit
(the snap); where the Cairn stands (leftmost, so it raises everything); whether the face goes to the dig, with its
noise shown before Work. Drive Home is a good hit and nothing more: 2M with the starter's one Cairn. Under round 4's
count it would have been 3M with the Cairn and the wall standing, for nothing the player built.

### 8.2 A road at its height: the mason at the Act 2 boss

The Mason (375 health; "Spear" reaches past walls, 14 twice; "Call the Watch"; "Stand", 24 Guard and 3 Rise;
"Break", 26 that batters walls twice as hard). The deck is the starter at bluesilver with a Raise the Fold, two more
walls and a Brace: three walls is three steps of the Fold's count. Five blocks. Wren at 70. Seed 2.

| Turn | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|
| 1 | 1 Wall, 2 Wall, 3 Mattock (2 blocks), 5 Chisel | Two walls stand (16 health each). The Mattock hits 18, the Chisel 8. | Spear: 28 passes the walls. Wren 42. |
| 2 | 3 Raise the Fold, 4 Swing Through, 5 Wall | The walls mend 8. The Fold stands and rings. The third wall stands, then fires again (Swing Through): with three drystone walls standing it mends 8 + 6 x 8 = 56, and strikes the Mason for 56. | The Mason calls a Stair Watch. |
| 3 | 4 Swing Through | Every wall mends 56 and strikes for it: the two walls, the Fold, and the last wall twice. 280. | Stand: 24 Guard, 3 Rise. The Watch strikes a wall. |
| 4 | (nothing laid) | The walls strike again: the Mason falls on the second, the Watch on the next two. | Won on turn 4, Wren at 42, healed to 54. |

What made it: three walls standing (the count, six steps of M) and the Fold. What it cost: four of five blocks for
the fight, two Works laying walls while the Mason's Spear went past them, and a ring at every Work. The same boss,
the same seed and five blocks, played by the other two roads at their height (section 13.4 has whole runs):
Drive Home with three Cairns standing hits 238 twice on turn 2 (seed 1); Temper set on turn 1 with one Hone standing,
then a second Hone on turn 2, gives a bluesilver Mattock ten tiers (two Hones are nine, the Hone before it one more)
for 210 and a Chisel 94, and the Mason falls on turn 3 (seed 1; the smith wins 4 of the 6 seeds traced).

## 9. Hidden intent, and the answer the player can see (B5.23-hidden)

The dark hides a foe's next move in two places only, and in each the player holds an answer he can see before he
commits and choose to pay for.

| Where | What is hidden | The answers on the screen | What the answer costs |
|---|---|---|---|
| The meadow | The next move of each foe behind the front (the front foe stands in the light of Wren's lamp). Its hits also pass Guard. | **A light**: a Lampstone, which the starter holds and the first hand deals as a built thing, lights every foe for the fight, and a night thing in the dark loses its next move when the light first reaches it. **A wall**: walls stand in the way of every hit, seen or not. **The order**: a foe's plate lists its moves in order, lit or not, and a foe that repeats its moves opens on the first (`light.order`). | The Lampstone's block for the Work it is laid; a wall's block for the fight. |
| The Old Country | Every unlit foe's next move. | **A light**, as above, or the lamp-thief's sack at the King. **The order**, as above. | The same. |

The caves hide nothing: their dark makes unlit night things Ravenous, and a light settles them. Nowhere does the dark
hide the order of a foe's moves, and a foe that picks its move at random says so on its plate: against that foe the
answer is the light, not counting. No part of this draft changes the dark: the three roads are read on fights whose
dark is as built.

**How much is hidden, and how often the answer is used** (B5.23-hidden; measured before this round, and unchanged by
it). On the meadow every foe behind the front is hidden, in the Old Country every unlit foe: in the owner's runs every
point of the 249 health he lost in the last act came from foes he could not read, 189 of them on a first turn (the
balance read, LN53). The answer is used: the reference player lays a
light in 61.3% of the meadow's several-foe fights (T5 round 6, fork fell-light) and, with the leaf T4 built, in 70.8%
of the Old Country's fights and 68.9% of the caves' (the decided document, 13.13). This draft's smith and cairn roads
hold no light of their own, so a deck that rides them still carries the starter's Lampstone, dealt by the first hand.

## 10. The copy checks (research.md section 2; LN2, LN3)

- **Slay the Spire: is "play cards for energy against shown intents" the main decision, with this as a layer?** No.
  There is no energy and no card is played alone. A turn is one row laid into free blocks and worked at once, left to
  right; the decision is which cards get the blocks, in which order, and which blocks go to things that stay for the
  fight. This draft makes that last part the whole of each road: a road's height is how many of its own kind the
  player has built and where. The order of a row beats an order taken at random by 5 health in 40.5% of the
  meadow's turns on Hard, and a sequenced budget turn could stand in for 4.2% (section 13.5, confirm seeds; the fork's lines are at
  least 44.8% and under 8%: the second holds, the first does not, section 16 item 3). Against the reference game's
  turn the budget line is the copy check, and it holds.
- **Four Dollars: does a rule complete a typed list by matching cards?** No. Each road counts one kind of built thing
  (Cairns, drystone walls, Hones), and the count pays at every number, from one: nothing waits on a list being
  finished, and no block asks for a kind of card. Counting a kind is what LN44 names as allowed ("a kind of card,
  things standing on the course").
- **Backpack Hero, the nearest slot game.** As before: position decides power, and the row fires in order. Its bag
  persists and its items pay energy; the course empties at each fight's start but for what is built in the fight, and
  it has no energy. Its whetstone is the nearest single piece to the Hone; here the Hone raises only the next card, and
  Temper counts how many were laid. The likeness is named.
- **The founder.** No nine-slot row (the cap is eight), no recipe grid, none of its textures, names or interface. The
  three kinds the roads count are this world's built things (story section 12): a cairn, a drystone wall, a hone.
- **Other games of this yard.** Four Dollars spends energy and fills a case's steps with symbols. This turn has
  neither.

## 11. What it costs to build, and the player it needs

The course as built stands: the engine-costs rows and sizes of the decided document (synthesis section 11) are
unchanged, **several M units and no L part**. This draft adds:

| Part | engine-costs row | Size | What changes |
|---|---|---|---|
| Three counts of a built kind, read as a card fires | A row of places where things are put and stay (counts of placed things) | **S** | One function a road in `course/standing.ts`, beside `standingCount`; the three ops read it (`hitStanding`, `edgeTier`, `foldMend`). No new state: the course already keeps what is built. |
| Temper beside the course, reaching every block | The same row (a reach "course"; the Lampstone's move beside it) | **S** | One more reach word; the Lampstone's `lampFree` step applied to a card that says `beside`. |
| The leaf's price of a partner before its scaler stands | (the leaf) | **S** | One term in `value.ts` beside `DRIVE_TERM`, for the Fold and Temper. The player, not a rule. |
| The words | | **S** | `cardText` and `scales` say each road's count. |

No core member is added. The contract's `scales` (LN57) states the three new counts in the module's words.

## 12. The run on its map (story section 6; `MapRules` in `yard/packages/core/src/content.ts`)

The story's run is travelled down: each outing Wren digs one cell next to a tunnel she has dug, left, right or down,
and the rock everywhere else stays shut (story 6.1, LN46). That is a map of branching paths read from the top: each
row is a band of depth, each stop a cell her lamp shows beside her tunnels, and the bottom row's middle cell is the
boss. Nothing appears or decays: the act's ground is fixed when it opens, and its shape is the record of the run.

| Stop (its `StopKind`) | Its word on the map | What it does (`StopDoes`) | Weight |
|---|---|---|---|
| `hollow` | "Eyes in a hollow" | a plain fight of the act (`fight`, normal) | 5 |
| `vein` | "A vein, and something guarding it" | a harder fight (`fight`, elite), shown as harder and **named with what it pays** before it is chosen (`named`) | 2 |
| `bunk` | "Up to the house: the bunk" | rest (`rest`): eat a loaf, mend health | 1 |
| `forge` | "Up to the house: Keld's bench" | Keld makes one card from stone: a Cairn, a drystone wall or a Hone, the player's choice (`study`) | 1 |
| `door` | "Up to the house: Tansy at the door" | trade and one card removed (`fence`) | 1 |
| the last | "The bottom of the hole" (Act 1), "The foot of the stair" (Act 2), "The King's hall" (Act 3) | the act's boss (`LAST_STOP`), straight to its fight with its own opening | |

- **Rows and widths.** Six rows before the last fight in every act, two to three stops a row (`rows: 6`,
  `width: [2, 3]`): the three ways on are left, right and down, and an edge of the layer leaves two.
- **Spacing the story needs.** The first row holds only hollows (the first night is a fight: Wolves at the Door).
  The row before the last fight holds the bunk (a rest before the boss). The vein, the bunk, the forge and the door are
  never met twice in a row along a path. A vein stands from row 2, the three house stops from row 1. Row 3 is a
  `through` row of one hollow in every act: the middle band's scene plays there on every path (story 6.1, "the
  first time you reach the middle band, its midpoint plays").
- **The house is one home, reached as a stop** (B5.14-office). Going up the shaft costs nothing in steps, but each
  visit takes the place of a fight on that row: the player times the rest, the bench and the trade, each at the cost
  of an encounter, offered the same way in every act. Raising a card a tier stays where T5 put it, after every fight
  won (LN28): its scarcity is the ore. The bench is where a road's kind is made, so a player who has found Temper or
  the Fold can buy the Hones or walls it counts at the cost of a fight.
- **A harder fight pays more, and shows it** (LN45 (3); the gate `fights.harder-pays`). A vein's fight pays, beside a
  plain fight's reward: its seam whole and half again as long (more ore for the forge), a card offer at the elite's
  odds (a road's scaler is rare, so this is where a road is found), and a keepsake. It is louder too: opening a vein's
  cell adds two to the act's count where a hollow adds one (2.10), so the noise bills it in the act's later fights.
  The map names the pay; the noise it costs is the rim's, shown in the fight.

The amounts are A1's and A4's; the story asks only that the richer way reads as the louder one.

## 13. The simulation

### 13.1 How it was measured

Nothing of the game was changed. Every number below is the real module as T4 round 3 built it, in a scratch copy of
the gameplay lane's `yard/` with switches added (the seat's scratch folder; `pnpm yard stage scratch T3 --game delve
--round r5 --part p0 --seat draft-1` prints it):

- `out/probe-r5.diff`: the switches, each off by default so the copy plays as built, laid over the course's tuning
  from the environment (`T3R5_COURSE`, a JSON object of keys). The decided rule is `out/H.json`:
  `{"driveCounts":"cairns","driveBase":1,"foldCounts":"walls","foldByM":true,"foldStrikes":true,"foldOnce":true,"temperCounts":"hones","temperBeside":true,"temperPer":3,"temperSelf":0,"temperOnce":true,"routeTerm":0.25}`.
  The probe's last two keys are the player's, not the rules' (6.1).
- **The routes measure** is the harness's own (`pnpm discover:routes`), unchanged: the lab's pilot on the game's six
  bosses and elites on Hard, 48 fights an arm, each read to turn 9 with ten times the health, against `routes.line`
  in `yard/harness/targets.ts`. The module states `scales` (6.1), so no stand-in is read. Run at the tool's seeds 1 to
  12, which change only the filler it draws.
- **The strong player's whole runs** are the balance read's (`notes/delve-balance/drive.ts`: the engine's searching
  player, a beam of 60, ore priced at three times the leaf's price, Hard, the forge taken in a stated order), with one
  addition: each hit is recorded under the card that fired it, so each road's share of the health taken off foes is
  read. A road's deck is a draft list: the strong player takes the first offered card it wants. "After the scaler"
  (`hone^temper:3`) means a partner is taken only once the scaler is held, as a player who knows the road drafts.
- **The first minute** is fork `fell-turn`'s own runner (`fm.ts` of round 4) on Hard.
- **The three players on the same fights** are this draft's throwaway (`probe/players3.ts`): every fight of the pack
  alone at its place's full health, on Hard, played by the engine's random player, its greedy player (one play at a
  time by the leaf) and its searching player (T2), with each road's deck three ways.
- **The examples** are `probe/trace5.ts`: one fight, the reference player, the engine's own lines.
- Dev seeds for the work; confirm seeds for the decided rule; no frozen seed. Every job held its slots of the
  machine's worker lock.

### 13.2 Three players on the same fights (the throwaway)

Every fight of the pack (twenty: seven on the meadow, seven in the caves, six in the Old Country) played alone at the
place's full health (70, 80, 90) on Hard, six dev seeds each, by three players: **random** (the engine's random
player), **greedy** (the searching player with a beam of one: the row is grown a card at a time keeping only the best
by the leaf) and **search** (a beam of 60, the strong player's). The decks are the starter at the place's tier (stone,
bluesilver, lake-iron) with each road three ways: **alone** (the starter and the road's scaler; Drive Home is the
starter's own), **with partners** (two more of its kind: two Cairns, two drystone walls, two Hones), and **among random
cards** (two cards drawn from the pool's cards that are no road's scaler or partner). 120 fights a row, 3,600 in all,
under this draft's rule and as built. "Health" is what a fight cost; "Drive Home" is its share of the health taken off
foes.

| Deck | Search: won, health, turns | Greedy: won, health | Random: won | Drive Home's share (search) | As built (search): won, health; Drive Home's share |
|---|---|---|---|---|---|
| The starter | 95.0%, 21.1, 4.05 | 75.8%, 41.6 | 0.0% | 45.3% | 98.3%, 17.3; 57.7% |
| Cairn road alone | 93.3%, 21.0, 3.78 | 75.0%, 43.5 | 1.7% | 45.9% | 97.5%, 18.9; 59.6% |
| Cairn road, partners | **100%, 15.0, 2.80** | 83.3%, 39.9 | 1.7% | 63.2% | 100%, 15.0; 64.1% |
| Cairn road, random cards | 90.8%, 23.9, 3.56 | 75.8%, 42.9 | 0.8% | 36.1% | 95.8%, 21.4; 47.1% |
| Mason alone | 96.7%, 12.3, 3.91 | 82.5%, 30.8 | 10.8% | 39.0% | 100%, 7.0; 54.0% |
| Mason, partners | **98.3%, 8.1, 3.90** | 87.5%, 19.9 | 10.8% | **22.5%** | 100%, 6.2; **50.9%** |
| Mason, random cards | 95.0%, 13.2, 4.08 | 84.2%, 28.1 | 5.8% | 31.6% | 100%, 8.9; 45.8% |
| Smith alone | 90.8%, 24.2, 3.84 | 76.7%, 43.9 | 0.0% | 42.7% | 98.3%, 16.5; 55.9% |
| Smith, partners | **93.3%, 23.8, 3.57** | 63.3%, 48.4 | 0.8% | **18.8%** | 97.5%, 20.9; **61.2%** |
| Smith, random cards | 88.3%, 28.2, 3.96 | 74.2%, 46.2 | 1.7% | 34.4% | 98.3%, 21.6; 41.4% |

- **Skill pays.** Over the same fights the random player wins 0 to 11%, the greedy one 63 to 88%, the searching one
  88 to 100%.
- **Each road asks for its partners.** For the searching player, a road with its partners costs less health and fewer
  turns than the same road alone, and the road among random cards is no better than alone (Cairn road 15.0 against
  21.0 and 23.9; mason 8.1 against 12.3 and 13.2; smith 23.8 against 24.2 and 28.2).
- **The smith gains least here, and why.** Fights alone at full health end in about four turns, and two Hones are two
  of the road's three steps; its height shows in long fights (13.3, 8.2) and in whole runs (13.4). The greedy player
  plays the smith worse with its partners than alone: building Hones pays a Work later, and a beam of one does not see
  it.
- **Drive Home no longer carries a deck not built round it.** As built it dealt 51% of the mason's damage and 61% of
  the smith's with their partners; under this draft 22.5% and 18.8%.

### 13.3 Each road three ways, by the harness's measure

`pnpm discover:routes` under this draft's rule, the tool's seed 1 (growth: damage a turn over turns 7 to 9 against the
base's over turns 1 to 3; the base is the starter less its scalers; the line is `routes.line`; intervals are the
tool's 90%):

| Scaler | It reads | Alone | Among filler | With partners (the tool's search) | Partners without it | Verdict |
|---|---|---|---|---|---|---|
| Drive Home | Cairns standing | 1.81 [1.69, 1.94], three copies added | 1.58 | **15.05**: Cairn, Cairn, Cairn | 1.03 | **arranged** |
| Raise the Fold | drystone walls standing | 1.70, three copies added | 2.13 [1.99, 2.27] | **8.79**: wall, wall, wall | 0.80 | **arranged** |
| Temper | Hones standing | 1.30, three copies added | 1.39 | **10.85**: Hone, Hone, Hone | 1.06 | **arranged** |
| Light the Room | the Works that pass (as built) | 5.81 | 6.13 | 14.76 | 5.34 | self-starting (left as built, LN71) |
| Struck Lode | the Works that pass (as built) | 3.68 | 3.78 | 11.77 | 5.81 | self-starting (left as built) |
| Burst the Vein, Topple | ore dug; walls' health | 1.26; 1.28 | 1.35; 1.38 | none found | | ride Struck Lode / dead, as built |

- **Three arranged roads, with three different sets of partners**, none of which is another road's scaler: Cairns,
  walls, Hones. As built the tool read 0 arranged roads; round 4, 1.
- **Under the line alone and among filler, over it with partners**, for each of the three.
- **At the tool's seeds 1 to 12** (which change only the filler drawn), the readings at all twelve (the partner search is the tool's at seed 1 only):

| Seed | Filler drawn (four draws of three) | Drive Home: alone, filler | Raise the Fold | Temper |
|---|---|---|---|---|
| 1 | Pick Pail Mattock; Pick Mattock Mattock; Mattock Swing Pick; Prop Prop wall | 1.81, 1.58 | 1.70, 2.13 | 1.30, 1.39 |
| 2 | Sledge Lamp Muffle; Brace Lamp Chisel; Lamp Lamp Swing; Muffle Swing Dazzle | 1.77, 1.41 | 1.71, 1.74 | 1.27, 1.25 |
| **3** | **Hone** Pail Mattock; **Cairn** Mattock **wall**; **Cairn** Brace Prop; Swing Dazzle Pail | 1.75, **2.50** | 1.71, **2.59** | 1.28, **2.54** |
| 4 | Muffle x3; Prop Pail Mattock; Prop Muffle Brace; Grain Mattock wall | 1.73, 1.48 | 1.70, 1.94 | 1.25, 1.26 |
| 5 | Mattock Brace Muffle; Cairn Lamp Prop; Brace Sledge Pail; Brace Swing Pail | 1.72, 2.06 | 1.68, 2.24 | 1.24, 1.71 |
| 6 | Pail wall Cairn; Prop Hone Brace; Lamp Pick Swing; wall Pail Swing | 1.72, 1.84 | 1.68, 2.32 | 1.25, 2.24 |
| **7** | **Hone** Chisel **Hone**; Pick Muffle wall; Swing Swing **Hone**; Cairn Lamp Pail | 1.71, 1.81 | 1.69, 2.04 | 1.26, **4.01** |
| 8 | Sledge Muffle Muffle; Lamp wall Lamp; Prop Sledge Brace; Sledge Hone Pick | 1.70, 1.51 | 1.70, 2.05 | 1.25, 2.25 |
| 9 | Hone Muffle Lamp; Muffle Swing Brace; Chisel Dazzle Chisel; Prop Muffle Chisel | 1.68, 1.42 | 1.68, 1.69 | 1.22, 1.90 |
| 10 | Pail Mattock Swing; Pick Lamp Lamp; Mattock Swing Prop; Swing Pick Brace | 1.69, 1.43 | 1.67, 1.63 | 1.23, 1.22 |
| 11 | Pick Prop Pick; Prop Pail Prop; Grain Brace Brace; Pick Dazzle Sledge | 1.73, 1.67 | 1.66, 1.94 | 1.22, 1.50 |
| 12 | wall Swing Cairn; Dazzle Chisel Chisel; Pick Muffle Chisel; Muffle Swing Prop | 1.75, 2.00 | 1.61, 2.14 | 1.23, 1.62 |
| Mean of the twelve | | 1.73, 1.73 | 1.68, 2.04 | 1.25, 1.91 |

  - **Alone**, each scaler is under the line at every seed.
  - **Among filler**, each is under it at 10, 11 and 10 of the twelve seeds, and over it only where the tool's filler
    drew that road's own kind: seed 3 drew a Hone, two Cairns and a wall, and all three read over it (Drive Home on it,
    2.50); seed 7 drew three Hones, two of them in one hand, and Temper read 4.01. A draw that holds two of a road's kind
    is that road arranged. The measure's filler is every card that is no scaler, so it can hold the partners: ask
    `T3-filler-partners` (section 16 item 2). Averaged over the twelve seeds' 48 draws, each reads under the line.

### 13.4 Whole runs on Hard, with each road's share of the damage (LN71)

The strong player, dev seeds 0 to 199 unless marked; confirm seeds 0 to 199 for the decided rule. Wins with their 95%
interval; Act 1 and Act 2 cleared; each road's share of the health taken off foes over all runs; and of the wins, how
many Drive Home dealt under a quarter and under half of the damage in.

| Deck (draft list; forge order) | Wins | Act 1 | Act 2 | Shares: Drive Home / edges / mason | Wins with Drive Home under 1/4, under 1/2 | As built, same list |
|---|---|---|---|---|---|---|
| The bare starter (takes nothing) | 0.5% [0.1, 2.8] | 96.5% | 37.0% | 51.8 / 48.2 / 0 | 0, 0 of 1 | 30.0% [21.9, 39.6] (100 runs); Drive Home 60.1% |
| **Cairn road**: Cairns, Drive Homes, Swing Throughs, a Brace; forge Drive Home first | **30.0% [24.1, 36.7]** | 97.5% | 86.5% | 71.3 / 28.7 / 0 | 0, 0 of 60 | 36.0% (100 runs, a Hone and Braces more); Drive Home 75.9% |
| **Mason**: the Fold when offered, walls, Braces; forge the Fold first | **28.5% [22.7, 35.1]** | 95.5% | 68.5% | 19.0 / 43.5 / 37.6 | **52, 57 of 57** | 45.0% [38.3, 51.9]; Drive Home 36.0%; 14 and 84 of 90 |
| **Smith**: Temper when offered, then Hones, Swing Throughs, a Sledge; a Brace; forge edges | **4.5% [2.4, 8.3]** | 88.0% | 30.0% | 31.8 / 68.2 / 0 | 1, 9 of 9 | 15.0% [10.7, 20.6]; Drive Home 42.1%; 0 and 22 of 30 |
| Smith, Temper in the starting deck | 0.0% [0.0, 1.9] | 53.0% | 16.5% | 23.8 / 76.2 / 0 | | |
| Smith, Hones taken before Temper is found | 1.0% [0.3, 3.6] | 79.5% | 24.5% | 28.7 / 71.3 / 0 | 0, 2 of 2 | |
| Mason, the Fold in the starting deck | 19.0% [14.2, 25.0] | 98.0% | 78.5% | 14.6 / 42.1 / 43.3 | 33, 38 of 38 | |
| Four kinds wanted at random a run | 1.0% [0.3, 3.6] | 86.0% | 19.0% | 44.4 / 46.8 / 2.5 | 0, 0 of 2 | |
| Confirm seeds: the Cairn road | 27.5% [21.8, 34.1] | 96.5% | 83.0% | 70.1 / 29.9 / 0 | 0, 0 of 55 | |
| Confirm seeds: the mason | 22.0% [16.8, 28.2] | 99.0% | 66.0% | 18.2 / 45.5 / 36.3 | 40, 44 of 44 | |
| Confirm seeds: the smith | 4.0% [2.0, 7.7] | 83.0% | 28.0% | 31.4 / 68.6 / 0 | 2, 8 of 8 | |
| Confirm seeds: the bare starter | 3.0% [1.4, 6.4] | 97.5% | 34.0% | 51.2 / 48.8 / 0 | 0, 6 of 6 | 32.0% [25.9, 38.8]; Act 1 98.5%; Drive Home 60.7% |

- **A run is won without Drive Home.** The mason wins 28.5% of runs, and in 52 of its 57 wins Drive Home dealt under a
  quarter of the damage. As built the same list won 45%, but only 14 of its 90 wins were Drive Home's under a quarter:
  the mason rode the starter's card.
- **A deck not built round Drive Home does not get most of its damage from it.** Its share is 19.0% of the mason's
  damage and 31.8% of the smith's, against 36.0% and 42.1% as built; in no win of either road did it deal half.
- **Each road wins whole runs, and the roads are not equal.** The cairn road and the mason win about three runs in
  ten; the smith about one in twenty. The cairn road is still the strongest, because its scaler is in every starter
  and forged first; it is now a road a player chooses (it needs two more Cairns, an uncommon card) and the bare
  starter that holds it wins 0.5%.
- **The smith is the weak road in whole runs, and the measure says it is not weak in long fights** (13.3: 10.85, the
  second highest). It comes online late: Temper is rare and alone it does nothing, so a run that finds it at the first
  boss builds its Hones in Act 2; with Temper in the starting deck the strong player sets it on the meadow, where its
  block for a Work and its slot in the first hand cost Act 1 (53%). Section 16 item 1 says what would raise it.
- **The bare starter no longer wins** (0.5%, 3.0% on confirm seeds). The cairn road and the mason beat it by 20 to 30
  points; the smith by a few (LN51 asked for two drafted decks that beat it).
- **Act 1 for one who knows the game** (LN43): 95.5 to 97.5% for the Cairn road and the mason on dev seeds and 96.5 to
  99.0% on confirm seeds, against 98.0% and 98.5% as built for the bare starter; 96.5% and 97.5% for the bare starter
  under this draft. The meadow is not resized.

### 13.5 The first minute (fork `fell-turn`'s lines; LN30)

Fork `fell-turn`'s own runner on Hard, the meadow's fights with the starter and the meadow's four decks:

| | Order beats a random order (at least 44.8%) | A budget turn could stand in (under 8%) | Fights won | The first fight's order share, the starter |
|---|---|---|---|---|
| As built, dev 20 seeds | 46.2% | 4.6% | 95.1% | 66.1% |
| This draft, dev 20 seeds | 41.6% | 4.1% | 92.9% | 61.5% |
| As built, confirm 100 seeds | 46.9% | 5.0% | 94.7% | 56.1% |
| This draft, confirm 100 seeds | **40.5%** | 4.2% | 93.1% | 54.4% |

- **The budget line holds; the order line does not.** By deck on confirm seeds: the starter 52.8% to 43.6%, the
  meadow's mason deck 44.9% to 34.2%, its lamplight deck 43.3% to 38.7%; the edge and lode decks barely move.
- **Why.** Round 4's Drive Home counted the wall, so "the wall before Drive Home" was an order a row had to keep; under
  this draft only "the Cairn before Drive Home" is, and the Cairn wants the leftmost block anyway. The snap still asks
  for the wall before the first hit. Section 16 item 3.

### 13.6 What was tried on the way, and why it was left

Each row is one step, read as whole runs of the strong player on Hard (dev seeds, 100 or 200 runs; wins with Act 1
and Act 2 cleared). "Drafted" takes the road's scaler when offered and its partners (after the scaler, where marked);
"started" puts the scaler in the starting deck, as a run that found it at the first reward.

| Step | What changed | What it read | Why it moved on |
|---|---|---|---|
| As built (round 4) | Drive Home counts every thing standing | bare starter 30% wins, Act 1 98%, Act 2 86%, Drive Home 60% of the damage; Drive Home drafted 36%; the mason drafted with Cairns 44%, Drive Home 54% of its damage; Temper drafted 0% | the fault LN44 names |
| 1 | Drive Home counts Cairns, n(n+1)/2 times M and never under M; the Fold rises in walls (4 a step); Temper rises in Hones (one tier a step) | bare starter: Act 1 64%, Act 2 0%; Drive Home drafted 14%; the mason 10%; Temper 0% and Act 1 21% | the starter's Drive Home became a Pick: the whole game had been sized round its free 3M |
| 2 | Drive Home's base: (1 + rise) times M, so the starter's Cairn makes it 2M | bare: Act 1 94%, Act 2 33%, 0% wins; Drive Home drafted 17% | Act 1 restored for one who knows the game; the bare starter no longer wins, which LN51 asked for |
| 3 | The Fold's step is its own M, not 4 | the mason started 36%, drafted 34% (both with Cairns taken) | the mason road wins runs |
| 4 | Hones move beside the course after their Work (as a Lampstone does) | routes measure, seed 1: Drive Home 1.81 / 1.58 / 15.05, the Fold 2.40 [2.11, 2.75] alone / 2.13 / 8.79, Temper 1.23 / 1.40 / 11.03: three arranged roads | a Hone beside the course is a dead card in any deck without Temper; not kept |
| 5 | The Fold does not strike, to take the Fold alone off the line | the mason started 7.5%, drafted 13% | too weak: the Fold's own strike is half the mason's road with one wall. Reverted |
| 6 | The Fold strikes, and two Folds do not stack (the largest Fold counts once); drafts take partners only after the scaler | the Fold alone 1.70 (3 copies), was 2.40; the mason drafted 28.5%, started 19%; Temper drafted 0.5% | the mason road holds; Temper does not |
| 7 | The leaf prices Temper by the edges a Work lays to its right | Temper started: Act 1 31.5% | the player now lays Temper, and Temper on the meadow costs a block for the fight: never laid, Temper started reads Act 1 88%; laid, 57% |
| 8 | Temper is set beside the course and tempers every edge on it | Temper alone, started: Act 1 97%, Act 2 53% (bare 37%), 0% wins | it no longer costs Act 1, but a fully built smith hit a third as hard as a fully built cairn road from the same blocks (a tier past the top is 10; Drive Home multiplies M) and lost the Act 2 boss in 4 of 5 traces |
| 9 | Temper gives two tiers a step: 2 alone, 6, 12, 20 | the smith wins the Act 2 boss in 5 of 6 traces; whole runs: drafted 8.0%, started 4.5% (Act 2 65%); routes measure, seed 1: Temper **self-starting**, 3.25 alone and 3.66 among filler | two tiers on every edge with no Hone is a lasting effect that pays alone: the starter's edges are most of its damage |
| **Decided** | Temper gives nothing alone and three tiers a step: 3, 9, 18; two Tempers do not stack | Temper 1.30 alone, 1.39 among filler, 10.85 with three Hones; the smith wins the Act 2 boss in 4 of 6 traces (8.2); whole runs in 13.4 | the smith is arranged; it is weaker in whole runs than at step 9 (4.5% against 8.0% drafted), which section 16 keeps open |

### 13.7 What it cannot say

- **No person has played this rule.** The whole runs are the strong player's; the owner's own runs were on round 4.
- **The smith's whole runs rest on a player that plans one Work.** It sets Temper and builds Hones only through the
  leaf's terms (6.1), which this draft wrote for the probe; A2 fits the leaf.
- **The forge's case** (LN58): the routes measure reads every card at the starter's tier. The whole runs forge, in a
  stated order, so a forged Drive Home, Fold or edge is in them; no table reads one forged copy alone.
- **The vein's pay and the house's services** (section 12) are not built, so no run here finds a road at a vein.
- **The pool is the pack's**: one partner kind a road. A3 writes the pool; a second kind a road (a card that counts as
  a Hone, a Cairn or a wall) is the first thing that would raise the smith and steady the cairn road's draws.

## 14. What this round replaces, what it carries, and what it drops

The last result is round 4's (`run/results/T3/r4/`), which the trunk holds as `synthesis.md` and T4 round 3 built.

| From round 4 | Carried, changed or dropped | Why |
|---|---|---|
| The course: blocks, width, the Work, next and to the right, built things, the full course, tiers, the seam and the face, the snap | carried whole | LN48, LN50, LN71: the rules stand |
| The noise, its marks, tells, arrivals, the act's count | carried whole | the same; the gate's third part is untouched |
| The dark by place, `light.order`, the Lampstone beside the course | carried whole | the same; section 9 names the answers |
| The meadow's sizes (`FELL_SIZE`), the first hand of two built things, the forge's prices | carried whole | LN71: every other rule as it stands. Section 13 reads Act 1 under this draft beside as built |
| Drive Home counts every thing standing, 1, 3, 6, 10 times M | **changed**: it counts Cairns, 2, 4, 7, 11 times M | LN44, LN71: the starter's own Cairn and wall paid it 3M for nothing, and it carried every winning run |
| Raise the Fold: Fold +1 at each Work, every wall mends 4 a point | **changed**: its count is the drystone walls standing, M a step of the rise; Folds do not stack | LN71 asks the mason's road raised, and the brief asks for no lasting effect that grows by itself |
| Temper: +1 at each Work, edges to its right | **changed**: set beside the course; three tiers a step of the rise in the Hones standing, nothing alone; every edge on the course | the same, and section 13.6's measures |
| Light the Room and Struck Lode grow by the Works | carried | LN71 names only the mason's and Temper's roads; section 16 says what it leaves open |
| The leaf's mend (`STAND_CAP`) and `DRIVE_TERM` | carried; `DRIVE_TERM` reads Cairns; one more term of the same shape for the Fold and Temper, and Temper priced by the edges it reaches | the player must play the roads for any whole-run measure to mean something (13.6) |
| Round 4's measures of Drive Home's old count (13.13 of the decided document) | dropped | they measure a count this draft replaces |
| "The other way: Dusk" | carried by reference (the decided document) | nothing in the owner's words touches it |
| The story's names (story section 12) | carried | LN50; this draft adds no name |

## 15. Decided in this seat

Each can be undone; the probe's switch for each is in `out/H.json` (13.1).

| Choice | The alternative | The evidence | How to overrule |
|---|---|---|---|
| Each road counts one kind of built thing: Cairns, drystone walls, Hones | One count (every thing standing) for every scaler, as round 4 had for Drive Home | One count joins the roads: the measure merges scalers that need the same partners (`SAME_PARTNERS`), and round 4's count was paid by the starter's own things | `driveCounts`, `foldCounts`, `temperCounts` |
| Drive Home hits (1 + rise) times M: the starter's Cairn makes it 2M | No base (M with one Cairn: a Pick); round 4's count; round 4's referee's "beyond the first two" | With no base the bare starter's Act 1 fell to 64% (13.6, step 1); with it, 96.5% against 98.0% as built | `driveBase` 0 |
| The Fold's step is its own M; it strikes; Folds do not stack | 4 a step as built; the Fold not striking; Folds stacking | 4 a step lost to the game's later sizes (step 1); not striking took the mason to 7.5 to 13% (step 5); stacking put the Fold alone on the line (2.40 [2.11, 2.75]) | `foldByM`, `foldStrikes`, `foldOnce` |
| Temper is set beside the course; nothing alone, three tiers a step; Tempers do not stack | On the course; one tier a step; two tiers a step with two alone (step 9); Hones beside the course instead | On the course it cost Act 1 31 points when laid; at one tier a step it lost the Act 2 boss 4 of 5; two tiers alone read self-starting (3.25, 3.66); Hones beside are dead cards without Temper (13.6) | `temperBeside`, `temperPer`, `temperSelf`, `temperOnce`, `honeBeside` |
| Light the Room and Struck Lode keep their rules | The same principle for them: Light the Room counting lights set, Struck Lode counting ore dug | LN71: every other rule as it stands. They still start by themselves (13.3) | Send them to this stage by name |
| The meadow's foes, the first hand and the forge's prices are as built | Resize the meadow for the new count, as round 4 did | Act 1 for one who knows the game holds without it (13.4) | `T3R5_FELL` in the probe |
| The first minute's order line is let fall to 40.5% on confirm seeds | Make Drive Home count walls too, which brings back one order constraint and joins the cairn road to the mason's | The cost is one constraint of the starter's first row (wall before Drive Home), and the meadow's mason deck (13.5) | `driveCounts` "standing" |
| Raise the Fold and Temper stay rare | Uncommon, so a road is found before the first boss | A road found at the first boss is built in Act 2, where blocks are five; the vein (section 12) is where a road is found sooner | `rarity` in `kinds.ts` |
| The leaf prices Temper by the edges it reaches, and partners before their scaler stands (the player, not a rule) | The leaf as built | Without it the strong player never sets Temper (13.6, step 7) and the road reads nothing in whole runs | `routeTerm` 0; the Temper price |
| The map's kinds, rows, widths and spacing as section 12 drafts them | The first game's lead board; a map with the house as no stop | The story's run is a dig down with three ways on (story 6.1); B5.14 asks the services be timed at an encounter's cost | A1 writes the map |

## 16. Open, worst first

1. **The smith wins few whole runs.** 4.5% on dev seeds and 4.0% on confirm seeds, against 30.0% and 28.5% for the
   other two roads, and against 15.0% as built (when Drive Home dealt 42% of its damage). LN71 asks it to win whole
   runs; it does, rarely. Its scaler is rare and alone gives nothing; its partners are drafted after it. What would
   raise it, in the order to try: the map's bench (section 12), where a Hone is made at the cost of a fight; a vein that
   offers a rare, so Temper is found in Act 1; a second kind that counts as a Hone; four tiers a step instead of three,
   read again against the measure's filler at every seed. Not this: any lift from Temper alone (13.6, step 9). Asks: none. Band: none (this draft's own).
2. **Among filler, each road reads over the line at the seeds whose draws hold its own kind** (at the tool's seeds 3 and 7 of 1 to 12: Drive Home 2.50, the Fold 2.59, Temper 2.54 and 4.01). The
   routes measure draws filler from every card that is not a scaler, so a draw can be a road's own partners; under a
   count of one kind that draw is the road arranged. Asks: `T3-filler-partners`. Band: `bold.spike-proved`.
3. **The first minute's order line falls under LN30's line**: 40.5% on confirm seeds against 46.9% as built, the
   budget line holding at 4.2%. LN65 gives T5 the first foes that ask for an order; a meadow foe that punishes Drive
   Home laid before the wall would restore the old constraint without a rule. Asks: none. Band: none.
4. **Light the Room and Struck Lode still start by themselves** (5.81 and 3.68 alone). LN71 leaves them; the brief's
   rule that no road reaches its height alone holds for the three roads this draft changes and not for these two. The
   same principle would make Light the Room count the lights set and Struck Lode the ore dug. Asks: none. Band:
   `bold.spike-proved`.
5. **The cairn road is still the strongest road** and its card is in every starter, so the measure's share by holding
   (`routes.one-route`, which counts a deck as riding a road when it holds its scaler and a partner) reads it in every
   deck that takes a Cairn. Ask `LN70-holder` (the harness's check of one ability far stronger than the rest) is the
   harness's. Asks: `LN70-holder`. Band: `bold.one-route`.
6. **The reference player's leaf terms for Temper and the partners are the probe's**, not built. Every smith number
   rests on them. Asks: none. Band: none.
7. **The map of section 12 is drafted, not built.** A1 builds it. Asks: none. Band: `fights.harder-pays`.

## 17. What T4 builds, if this draft is chosen

The three ops' counts and their words (6.1); `standing.ts`'s three counters; Temper's move beside the course and the
reach "course"; the Fold's "once"; `scales`; `check`'s spike rule; `value`'s terms. Promise 25 (Drive Home's count) is
rewritten to Cairns; two promises are added, one for each new count, each with a break: a Fold that grows by Works,
and a Temper that lifts edges with no Hone standing, must each fail its test.

