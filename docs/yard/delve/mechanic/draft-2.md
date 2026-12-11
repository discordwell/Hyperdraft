# The course, with three engines: draft-2 of round 5

Stage T3 (mechanic) of *The King Below* (working id `delve`), round 5, draft-2, written blind on 2026-12-10. It
replaces round 1's draft-2 (Dusk) at this path; Dusk is in git at `ba18543e0` and in the synthesis's "The other way".

The owner sent the run back (LN44, LN70): Drive Home "just kind of scales by itself", and the player should have more
than one way to break the game, each one arranged. LN71 sets this round's work: raise the mason's route and Temper's
route until each wins whole runs on Hard in the strongest player's hands, change Drive Home's count so that a run is
won without it and a deck not built round it does not get most of its damage from it, print each route's share of
the damage, and leave every other rule as it stands. LN48 and LN50 keep the course's rules and the new world's names.

So this draft is the course as it stands (`synthesis.md` sections 2 to 6) with **one new rule for three cards**. It
says what is not reached as plainly as what is.

## On one page

- **What is scarce.** Room on the course: Wren holds more cards than the course has free blocks, every built thing
  keeps a block for the fight, and a card is worth what its place in the row lets it do.
- **The turn.** Draw two more cards than the course has blocks. Lay cards into free blocks in the order you choose; a
  card takes as many blocks as its width. Press **Work**: the row fires once, left to right, and a card changes the
  cards to its right. Then the foes act on what they showed.
- **The new rule: each engine counts one kind of built thing.** Three cards grow, and each counts its own kind of
  thing standing on the course, with the same rising count: one, two, three, four of them make **1, 3, 6, 10**.
  - **Drive Home** counts **Cairns**. It hits M times that count, never under M.
  - **Raise the Fold** counts **drystone walls**. Every drystone wall mends 2M more for each point, and strikes the
    front foe for what it mends.
  - **Temper** counts **itself and every Hone**. Every edge to its right fires 2 tiers higher for each point.
- **What it fixes.** A wall, a hone or a spike no longer feeds Drive Home, so a mason's or an edge deck's damage is
  its own. A spike no longer grows by the Works that pass, so it pays the Work it is arranged, in a short fight, and
  does not grow by itself in a long one.
- **What it costs.** The bare starter wins no run on Hard. The first minute's order line falls under its line. Temper
  still reads on the line among filler and wins no run. Section 12 has every number; section 15 the open items.

## 1. What is scarce, in one sentence

Each turn, room on the course is scarce: Wren holds more cards than the course has free blocks, every built thing
keeps a block for itself, and a card is worth what its place in the row lets it do.

## 2. The rules, as a player reads them

Every rule of `synthesis.md` section 2 stands. In short:

- **The course** is a row of blocks: four on the meadow, five in the caves, six in the Old Country; a prop adds one,
  up to eight (2.1).
- **Laying.** A card takes touching free blocks equal to its width, its only cost. No energy. A laid card can be
  lifted until Work is pressed (2.2). A full course may be laid over (rule `course.full`).
- **Work** fires every laid card and every built thing once, left to right. **Next** is the block after a card;
  **to the right** is every block after it. No card changes a card to its left (2.3, 2.4).
- **Built things** keep their block for the fight and fire at every Work. A drystone wall at no health goes to the
  discard pile. A Lampstone leaves its block after its Work and still lights from beside the course (2.5).
- **Tiers.** Wood, stone, bluesilver, lake-iron, roots-metal: M is 3, 5, 8, 12, 24, and 10 more a tier past the top.
  "Gains a tier" lasts the Work and has no top (2.7).
- **Guard, walls, the foes' turn**, the snap, the seam and its face, ore, the noise and its bill, light by place,
  the draw and the first hand, and the end of a fight: as written in 2.8 to 2.13.

### 2.1 The new rule: the rising count of one kind

Three cards read a count. Each counts one kind of thing **standing on the course** as it fires (built, on a block,
not flat; a thing built to its left in the same Work counts, one to its right does not yet). The count becomes a
number by one shape, the one round 4 gave Drive Home: **n things make n(n+1)/2**, so 1, 3, 6, 10, 15. One is nothing
much, and each one more is worth more than the last.

| Card | Counts | Its number does | Copies |
|---|---|---|---|
| **Drive Home** (move, the starter's) | Cairns standing | Hit the front foe M times the number, never under M. A Cairn to its left also raises its tier, as any card's. | Each copy hits |
| **Raise the Fold** (spike, rare) | Drystone walls standing (not Folds) | Every drystone wall mends 2M more a point, M at the Fold's own tier, and strikes the front foe for what it mends. A drystone wall that first stands this Work stands with that much more and strikes for it. The Fold is a wall: it mends M and takes hits, and does not strike. | Folds do not add up: the walls take the largest |
| **Temper** (spike, rare) | Itself and every Hone standing | Every edge to its right fires 2 tiers higher a point. | Tempers do not add up: an edge takes the largest |

What each card counts is a kind the player must draft and then build, a block each, on a course where blocks are the
scarce thing. That is LN44's "its count comes from something the player must build or choose (a kind of card, things
standing on the course)". No count reads a card laid before it, a Work that passed, or another engine's things.

**Light the Room and Struck Lode stand as they are** (LN71: "every other rule left as it stands"): their number still
rises by one at every Work. Section 15 says what that leaves.

### 2.2 Why one kind each

Round 4 counted every thing standing. Every archetype builds things (walls, hones, every spike), so every deck fed
Drive Home, and in T5 round 6 every one of five winning runs was a Drive Home run at 69 to 91% of the damage, while a
mason deck and a Temper deck each got most of their damage from it too. One kind each breaks that link: what a mason
builds feeds the Fold, what an edge deck builds feeds Temper, and only Cairns feed Drive Home.

### 2.3 Why the spikes stop growing by the Work

As built, Temper and the Fold add one to their number at every Work. Measured both ways, that one fact gives both
faults the owner and the harness named:

- In the routes measure's long fights (read to turn 9 at ten times the health) a number that rises every Work
  multiplies by itself: Temper reads 8.07 alone and the Fold 5.15, both **self-starting** (round 4's `p5` reading).
- In real fights, which last 2 to 5 Works, the same number never gets high: the strong player wins 3.5% of Hard runs
  drafting Temper, and the mason deck takes twice as much of its damage from Drive Home as from its walls and Fold
  (12.2, as built).

A number set by what is built pays the Work it is arranged and does not grow by itself in a long fight. That is why
the rule is static. The spike keeps its block, its ring at every Work (rule kept, LN71), and a number with no top
(another wall or Hone always adds more).

### 2.4 Three smaller changes inside the Fold and Temper

- **A wall first standing strikes.** As built a wall strikes only from its second fire, so a mason spent a fight's
  first Work building and took the full first hit. With it the mason deck wins 6.5% of drafted runs against 2.0%, and
  clears Act 2 in 58.5% against 33.5% (12.2).
- **The Fold strikes through drystone walls, not through itself, and Folds do not add up.** Otherwise three Folds are
  three walls and their own partners, and the measure, which reads a scaler at up to three copies, would read them as
  starting by themselves. This was reasoned, not measured.
- **Tempers do not add up.** Measured: two Tempers that add up read 2.86 alone, over the line (12.1).

### 2.5 The meadow, sized again

With Drive Home counting Cairns, the bare starter's Drive Home is M, a Pick that cannot dig. The strong player's Act 1
with the bare starter falls from 98% to 66%, mostly at the Great Tor. LN43 forbids that. The meadow's foes but the boss
are sized at 0.85 of their place's health and 1.0 of its hits (round 4: 1.0 and 1.15; the wolf's bite was already
1.0), and the Great Tor at 0.8 of its health and 1.1 of its hits (round 4: 0.95 and 1.25). The bare starter then clears
Act 1 in 97.5% of 200 dev runs (sizes tried: 12.4).

## 3. The cards

Every kind of `synthesis.md` section 3 stands, at its width and words, but for three rows:

| Card | Width | Kind | Text (M and D from the card's tier) |
|---|---|---|---|
| Drive Home | 1 | move | Hit the front foe M for the first Cairn standing on the course, and for each Cairn after it M more than for the one before: 1, 3, 6, 10 times M. Never less than M. |
| Raise the Fold | 1 | spike, stands | Stands as a wall with health 2M. At each Work: its number is 1, 3, 6, 10 for 1, 2, 3, 4 drystone walls standing. Every drystone wall mends 2M more for each point and hits the front foe for what it mends; a drystone wall that first stands this Work stands with that much more and hits for it. Two Folds do not add up. Rings. |
| Temper | 1 | spike, stands | At each Work: its number is 1, 3, 6, 10 for itself and 1, 2, 3 Hones standing. Every edge to its right (Pick, Mattock, Sledge, Chisel) fires 2 tiers higher for each point. Two Tempers do not add up. Rings. |

The names stand (LN48, LN50; story section 12): Drive Home keeps the owner's word for it, and the story's *Crosscut*
waits if a later stage wants it changed. A **Hone** is "a hone", a **Cairn** a stack of stones that lifts every card
to its right, a **fold** a sheep pen of drystone.

**The starter** stands: two Picks, a Mattock, a Chisel, a Swing Through, a Read the Grain, a Cairn, a Drive Home, a
Drystone Wall and a Lampstone, all stone. It holds a seed of each of the three engines (one Cairn, one wall, four
edges) and none of their height. Drive Home in the starter is M at a tier up behind the Cairn. Its height is the
second and third Cairn, which the starter does not hold.

## 4. Growth systems that multiply, and the routes they give

Five systems grow a run; the first four multiply inside one Work (synthesis section 7, kept):

1. **The course's length**: four, five, six blocks by place, props in a fight. More blocks hold more engine and more
   payload.
2. **The ladder**: forged tiers, the last step a jump. Every engine multiplies by M at its card's tier.
3. **The row**: Swing Through (fires the next card twice), Read the Grain and a Cairn (every card to the right gains a
   tier), a Hone and a Chisel (the next card).
4. **What stands, counted by kind** (this draft): Cairns, drystone walls, Hones, each read by its own engine with the
   rising count.
5. **Keepsakes and the house** (4.3 of the synthesis).

| Route | Scaler | What grows | What the player arranges | What breaks a little once arranged | Its cost of its own (P1) |
|---|---|---|---|---|---|
| **The cairn** (starter's seed) | Drive Home | The Cairns standing; its tier | Two or three more Cairns drafted, laid left of Drive Home; a Swing Through before it; Drive Home forged | Three Cairns and a forged Drive Home: 6M at three tiers up, 6 x 34 = 204 at bluesilver, twice with a Swing Through | Each Cairn keeps a block on a four-to-six-block course; with one Cairn it is a Pick that cannot dig |
| **The mason** | Raise the Fold | The drystone walls standing; the Fold's tier | Two or three more walls drafted and built; the Fold forged | Three lake-iron walls and a lake-iron Fold: every wall right of the Fold strikes for 156 a Work (11.2) | The Fold and every wall keep a block; a batterer knocks the count down; reach passes walls; the Fold rings |
| **The edge** | Temper | The Hones standing; the edges' forged tiers | Two Hones drafted and built left of the edges; forged Mattocks and a Sledge to Temper's right | Two Hones: every edge 12 tiers higher, a bluesilver Pick at 124 | Temper and each Hone keep a block, leaving one or two for edges; Temper rings |
| **Lamplight, lode** (as they stand) | Light the Room, Struck Lode | Their number, every Work | Nothing: they rise by themselves | As built | A block and a ring (LN71 leaves them) |

The three routes need different partners (Cairns, walls, Hones), so two strong decks do not look alike, and none
feeds another: the harness's measure keeps them apart (12.1).

## 5. The theme's four verbs, and what is built and made (LN4)

| Verb | In the mechanic |
|---|---|
| Dig | The seam's face is the course's last block; a pick there digs, the ore buys tiers at Keld's forge, and digging is heard (2.9, 2.10 of the synthesis). |
| Craft | The ladder: Keld raises a card a tier for ore of the place's metal. Each engine's height is a forged tier times its count. |
| Build | Every engine counts a kind of built thing on the course. Three walls standing is the mason's engine; three cairns, Drive Home's; Temper and two hones, the edge deck's. |
| Survive the night | Each place's dark and the light that answers it (synthesis 2.11). |

**The built things of a fight**, by the story's names (story section 12): the **Drystone Wall** (stands with health,
mends; the mason's count), the **Lampstone** (lights every foe; a night thing on the meadow shies), the **Cairn** (lifts
every card to its right; Drive Home's count), the **Hone** (sets an edge on the next card; Temper's count), **Set a
Prop** (one block more for the fight), and the four spikes. **What is made from what was found** (story 6.2): ore
becomes edges and tiers; lampstone becomes Lampstones and False Dawns; stone becomes walls, cairns, hones and props.
Each engine's partners are made from stone, so the house's stone has rival uses: a wall, a cairn or a hone.

## 6. Hidden intent, and the answer the player can see (B5.23-hidden)

Kept from the synthesis (2.11, round 3's rule `light.order`; LN53, LN67):

- **On the meadow** a foe behind the front shows an unread intent, and its hit passes Guard. The answers the player
  sees and chooses: a **Lampstone** laid (every foe lit; a night thing shies and loses its next move), a **wall** laid
  before the hits (walls still stand in the way), and the **order of its moves**, listed on its plate lit or not, with a
  foe that repeats its moves opening on the first.
- **In the Old Country** no unlit foe's intent shows. The same Lampstone, the lamp-thief's sack at the King, and the
  listed order answer it.
- **In the caves** nothing is hidden; the dark makes night things Ravenous, and a light settles them.

Nothing is hidden where no answer is on the screen. This draft adds no hidden thing.

## 7. The run's map (story section 6.1; `MapRules` in `yard/packages/core/src/content.ts`)

The story's run is travelled down a cross-section of blocks, three ways on from Wren's own tunnels, the rock to either
side shut (LN28, LN46). As `MapRules`, the same for every act:

| Kind (`StopKind`) | Its word | Does | Weight | Shown before it is chosen |
|---|---|---|---|---|
| `fight` | "A fight" | `{ does: "fight", tier: "normal" }`, a case of the act | 6 | Eyes in a hollow behind the face |
| `vein` | "Beside a vein" | `{ does: "fight", tier: "elite" }`: a harder fight with a vein's longer seam | 2 | A glint of ore and more eyes; marked harder, and its pay named (LN46) |
| `find` | "A find" | `{ does: "fight", tier: "normal", cases: [the act's find scenes] }`: a scene with no foe that pays ore, stone, lampstone or bread to the pack | 2 | The corner of a chest |
| `person` | (the pool piece's name) | `{ does: "fight", tier: "normal", cases: [the act's pool scenes] }`, `named` | 1 | A lamp |
| `last` | "The bottom" (Act 1), "The door" (Act 2), "The King's hall" (Act 3) | the act's boss, straight to its fight with its own opening (WORDS.md rule 8) | | The boss's cell, bottom middle |

- **Rows and widths.** 5 rows before the last fight; each row 3 wide, the three ways on (`width: [3, 3]`).
- **Spacing.** `first`: plain fights only. `from`: `vein` from row 1, so a harder fight is on offer in Act 1 for the
  player who wants a rare before the boss. `notTwice`: `vein`. `through`: row 2 holds the midpoint scene and row 4 the
  late scene (story 6.1: the spine is set by depth). `beforeLast`: any kind, since every service is at the house.
  A `find` scene with no foe needs the chassis to close a case that holds none; until it does, a find is a pool scene.
- **Services** (B5.14-office): rest, the forge, Tansy's counter and the thing built on the house are at the house, up
  the shaft, in every act, each costing the outing it takes, never a stop of the map.
- **A harder fight pays more, and the pay is the reason** (LN45 (3)). A `vein` fight's seam holds half again a plain
  seam's ore, and its reward is offered at the elite's odds, where the rares are three times as likely. The rares are
  the engines (Temper, the Fold, Light the Room, Struck Lode), so the harder way is how a player reaches an engine
  before Act 1's boss. Its price is the vein's noise and the elite's foes. No timer: nothing counts down on the map.
  The half again is a draft number; A1 and A4 set the pay.

## 8. What it costs to build

From `docs/yard/delve/research/engine-costs.md`, the course's rows stand (synthesis section 11): a row of places that
stay, **M**; habits, **S**; structures with health, **M**; width as cost, **S to M**; tiers, **M**; the seam and the
forge, **M**; waves by noise, **S to M**; light per enemy, **S to M**; the draw, **S**. Several M units and no L part.

This draft adds **S** inside the module and nothing to the contract:

| Change | Where | Size |
|---|---|---|
| A count of one card kind standing, and the rising shape | `mechanics/course/standing.ts` (one function beside `standingCount`) | S |
| The count named on a card's data: `hitStanding` and a spike's `spike` name the kind they count, in place of `grows`, for Drive Home, Temper and the Fold; Light the Room and Struck Lode keep `grows` | `mechanics/types.ts`, `course/data.ts` (`parseCardData`), `course/kinds.ts` | S |
| The Fold's and Temper's "do not add up", the Fold's first-stand strike, its per point in M | `course/work.ts` (`wallFires`, `edgeTiers`) | S |
| The leaf prices each spike at its count now, and Temper's edges by the ladder's climb | `course/value.ts` (`opYield`) | S |
| `scales` states the new words: "Cairns standing", "drystone walls standing", "Hones standing" | `course/scales.ts` | S |
| The meadow's sizes | `content/foes.ts` `FELL_SIZE` | data |

The probe of all of it is `draft2.patch` in this draft's scratch folder (12.6), 359 lines against the lane.

## 9. The contract, and the gate's three parts

- **The module's contract fits** (`docs/yard/harness/X4-contract.md`). No member is added or changed in shape: the
  counts are the module's data and its `work`; `scales` states three new words; `value` prices them inside its own
  member; `cardText` words the three cards from their data.
- **Three or more growth systems**: five (section 4), of which the course's length, the ladder, the row and what stands
  multiply inside one Work.
- **The risk module writes none of the defining module's state**: `noise` is untouched. It hears `rang` from the two
  spikes as before.

## 10. The copy checks (research section 2; LN2, LN3)

- **Slay the Spire: is "play cards for energy against shown intents" the main decision?** No: there is no energy and
  no card is played alone; the decision is which cards get the free blocks, in which order, and which kind of thing
  stands. A budget turn could stand in for 4.2% of the meadow's turns (12.4), under the 8% line.
- **Four Dollars: does a rule complete a typed list by matching cards?** No: each engine counts how many of one kind
  stand, a number with no end, and nothing waits on a list being filled.
- **Backpack Hero, the nearest slot game**: position decides power in both; here the bag is empty each fight, one row,
  two position words, and a count of a kind standing, where its items each name their own reach.
- **The founder**: no nine-slot row (the cap is eight), no recipe grid; every name is this world's (story section 10).
- **Other games of this yard**: no energy and no symbols.

## 11. The example fight, turn by turn

### 11.1 The first fight, bare starter

Wolves at the Door on Hard, run seed 1000290, the strong player, the bare starter, as decided (`example-d3-fight1.txt`
in the scratch folder; the engine's own lines, cut). Two starving wolves; a third comes in on turn 2. The first hand
holds the Cairn and the Drystone Wall (built things first).

| Turn | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|
| 1 | Cairn, Drystone Wall, Mattock on the face | The Cairn stands. The wall stands at bluesilver, health 16. The Mattock digs 4 ore. | Both wolves bite the wall, 8 and 8; it breaks and goes to the discard pile. The third wolf comes in. |
| 2 | Lampstone, Swing Through, Pick | The Lampstone lights every foe: the two wolves behind shy and lose their next move. The Pick fires twice at bluesilver, 8 and 8: the front wolf falls, snapping 6 at the first hit (no wall stands). | Both shy. |
| 3 | Drystone Wall, Mattock | The wall stands again; the Mattock hits 18 and a wolf falls. | The last wolf bites the wall. A fourth comes in and shies. |
| 4 | Drive Home, Pick | The wall mends 8. Drive Home counts one Cairn: M at bluesilver, 8. The Pick hits 8; the wolf falls. | |
| 5 | Mattock | 18: the last wolf falls. | Won on turn 5, Wren at 64 of 70. |

With one Cairn, Drive Home is a plain hit. The first fight is won by the order of a wall, a light and the edges.

### 11.2 The mason route going off

The Thing in the Lake (the Lake Serpent, Act 2's elite) on Hard, run seed 1000010, the 10th fight of a run given the
Fold and two walls at its start (`example-d3-serpent.txt`). The Fold is lake-iron, the walls lake-iron, a five-block
course.

| Turn | Laid | What the Work did |
|---|---|---|
| 1 | Drystone Wall, Raise the Fold, Drive Home, Mattock on the face | The wall stands. The Fold stands; one wall standing, its number is 1. Drive Home hits 5. The Mattock digs 6 ore. The Serpent guards and rises. |
| 2 | Swing Through, Drystone Wall (block 4), Drystone Wall (block 5) | The first wall mends 36 and strikes 36. The Swing Through fires the second wall twice: it stands and strikes 24, then mends and strikes 36. The third wall stands and strikes 24. An eel comes in, heavier for the noise. |
| 3 | (nothing laid) | The wall left of the Fold mends and strikes 36 (the Fold's number is read when it fires). The Fold fires with three walls standing: its number is 6, 2M at lake-iron a point, 144 more. The two walls to its right mend 156 each and strike for it: the Serpent falls, then the eel. Won on turn 3 at 70 of 70. |

Turn 3 is the route arranged: three walls drafted, built and standing, the Fold forged, and nothing laid at all. Where
the walls stand matters too: a wall left of the Fold fires before the Fold reads its count.

## 12. The simulation

The draft is measured on the lane's own module in a scratch copy with switches added (12.6), not on a separate toy:
the course's rules are what T4 built, so a toy would have measured something else. Three players play the same
fights: **random rows**, the sim's **greedy** players (the newcomer and the expert), and the **searching** player (the
strong player of the balance read: the engine's T2 at beam 60, ore priced at three times, `notes/delve-balance/drive.ts`).
Hard, dev seeds 0 to 199 unless named. Every job held its slots of the worker lock.

### 12.1 Each scaler three ways: the harness's routes measure

`pnpm discover:routes` (`packages/discover/bin/routes.ts --runs 0`), the lab's pilot t2 on the six bosses and elites,
48 fights an arm, read to turn 9 at ten times the health; growth is damage a turn over turns 7 to 9 against the base's
over turns 1 to 3; the line is `routes.line` in `yard/harness/targets.ts`; 90% intervals by resampling fights; the
tool's seed 1. "Alone" is the starter less its scalers and the scaler, at up to three copies while under the line;
"filler" is the same with three random pool cards, four draws; "partners" the best set the tool's search finds.

| Scaler | Reads | Alone | Among filler | With its partners | Partners without it | Verdict |
|---|---|---|---|---|---|---|
| Drive Home | Cairns standing | 1.08 [0.98, 1.19], three copies | 1.18 [1.11, 1.24] | 13.77: Cairn, Cairn, Cairn | 1.03 | **arranged** |
| Raise the Fold | drystone walls standing | 1.21 [1.14, 1.30] | 1.97 [1.79, 2.16] | 14.41: three walls | 0.62 | **arranged** |
| Temper | itself and Hones standing | 2.23 [1.94, 2.52] | **2.51 [2.33, 2.68]** | 12.66: Hone, Sledge, Set a Prop | 1.85 | **self-starting, on the line** |
| Light the Room (as built) | turns | 5.85 | 6.04 | 18.49 | 9.06 | self-starting |
| Struck Lode (as built) | turns | 3.56 | 3.71 | 11.43 | 5.85 | self-starting |

**Separate arranged routes: 2**, Drive Home's and the Fold's, with different partners (`routes.count` asks for more
than one). Round 4 as decided read 1: Drive Home 2.12 / 2.20 / 16.81; Temper 8.07 / 8.87; the Fold 5.15 / 5.51.

Temper was read at three settings:

| Temper | Alone | Filler | Partners | Verdict | Whole runs, given Temper and two Hones: Act 1, Act 2, won |
|---|---|---|---|---|---|
| 1 tier a point, counting itself | 1.02 | 1.19 | none found (1.01) | rides Struck Lode: no route | 43.0%, 0%, 0% |
| **2 tiers a point, counting itself (decided)** | 2.23 | 2.51 | 12.66 | self-starting by 0.01 among filler | 78.0%, 25.0%, 0% |
| 2 tiers a point, adding up (two copies read) | 2.86 | 2.51 | 12.66 | self-starting | 75%, 25%, 0% (100 runs) |

Its filler draws hold no Hone at the tool's seed: the 2.51 is Temper's own two tiers on an edge-heavy draw (Picks
and Mattocks). Without counting itself the searching player never lays it, and the deck loses Act 1 (37% to 47% of
100 runs at 3 and 4 tiers a point).

### 12.2 Whole runs: each route's wins and share of the damage

The searching player drafts by a want list and forges in a stated order (the routes' lists: the cairn
`cairn:3`, forge Drive Home first; the mason `fold:1,wall:3`, forge the Fold and walls first; the edge
`temper:2,hone:3`, forge the edges first; the bare starter takes nothing and forges the edges first). "Given" starts
the run with the route's key cards (two Cairns; the Fold and two walls; Temper and two Hones). Shares are of the
health taken off foes, by the card that fired the hit; a route's share is its cards' (the cairn: Drive Home; the
mason: walls and the Fold; the edge: the four edges).

| Deck | Won | Act 1 | Act 2 | Drive Home's share, all runs / runs won | Its own route's share, all runs / runs won |
|---|---|---|---|---|---|
| The bare starter | 0.0% (0) | 97.5% | 0.5% | 9% / - | edges 91% |
| The cairn, drafted | **16.0%** (32) | 97.5% | 70.0% | 52% / 58% | (Drive Home) |
| The mason, drafted | **6.5%** (13) | 95.5% | 58.5% | 6% / **4%** | 37% / **55%** |
| The edge, drafted | 0.0% (0) | 87.5% | 13.0% | 7% / - | 93% / - |
| The cairn, given | 24.5% (49) | 99.0% | 84.5% | 59% / 61% | |
| The mason, given | 4.5% (9) | 84.5% | 76.5% | 4% / 3% | 61% / 58% |
| The edge, given | 0.0% (0) | 78.0% | 25.0% | 5% / - | 95% / - |

The same player, lists and seeds on the lane's game as built (the bare starter forging Drive Home first, its best line):

| Deck, as built | Won | Act 1 | Act 2 | Drive Home's share, all runs / runs won | The deck's own route's share, all runs / runs won |
|---|---|---|---|---|---|
| The bare starter | 33.5% (67) | 98.5% | 88.0% | 61% / 61% | edges 39% |
| The cairn, drafted | 36.0% (72) | 99.5% | 94.5% | 63% / 64% | |
| The mason, drafted | 28.5% (57) | 99.5% | 72.5% | 43% / **45%** | 22% / **19%** |
| The edge, drafted | 3.5% (7) | 95.0% | 63.0% | 48% / 52% | 52% / 48% |
| The cairn, given | 31.5% (63) | 99.0% | 94.5% | 65% | |
| The mason, given | 6.5% (13) | 100% | 55.0% | 33% | 39% |
| The edge, given | 3.5% (7) | 84.0% | 50.5% | 47% | 53% |

As built, the mason list wins 28.5%, but its wins take 45% of their damage from Drive Home and 19% from the walls and
the Fold: it is a Drive Home deck that holds walls. This draft's mason wins less often on its own damage.

What LN71 asks, read off the table:

- **A run is won without Drive Home**: yes. The mason's 13 drafted wins took 4% of their damage from it, 55% from the
  walls and the Fold.
- **A deck not built round it does not get most of its damage from it**: yes. Outside the cairn route Drive Home deals
  4% to 9% of every deck's damage, against 33% to 61% as built.
- **Each route's share printed**: above.
- **The mason's route wins whole runs on Hard**: in 6.5% of drafted runs, on its own damage. As built the mason list
  won 28.5%, on Drive Home's. This draft's cairn route wins 16%.
- **Temper's route wins whole runs**: **no**. None of 800 Temper runs won (drafted and given, at one and at two tiers a
  point; as built 3.5%).

### 12.3 Where each route dies

Runs lost, by the fight they ended at (the largest four):

| Deck | Lost | Where |
|---|---|---|
| The mason, given | 191 | Lamp-eaters 131, the Ice Cave 16, the Great Tor 15, the King 10 |
| The mason, drafted | 187 | Lamp-eaters 85, the Mason 55, the King 14, the Great Tor 7 |
| The edge, given | 200 | the Mason 69, the Great Tor 32, Lamp-eaters 28, the Thing in the Lake 18 |
| The edge, drafted | 200 | the Mason 109, the Great Tor 23, the Thing in the Lake 17, Lamp-eaters 13 |
| The cairn, drafted | 168 | the Mason 46, the Menders' Yard 41, Lamp-eaters 30, the Shield-bearer 27 |
| The bare starter | 200 | the Mason 168, the Thing in the Lake 19 |

- **The mason's counters.** The lamp-eaters reach past walls and kill from full health in two or three Works, before
  the walls stand; the Mason batters walls twice as hard. Every run meets both. The given mason reaches the lamp-eaters
  at 70 of 70 and loses there.
- **The edge deck on the meadow.** Temper and two Hones take three of the meadow's four blocks, leaving one for an
  edge, and the first hand deals Hones in place of the Cairn and the wall.

The first hand's rule (built things first, synthesis 2.12) feeds the cairn and the mason their engine on turn 1 and
deals the edge deck two Hones and no wall. That rule is A2's to measure (LN66) and is left as it stands.

### 12.4 Act 1, the first minute, and the other players

| | As built | This draft |
|---|---|---|
| The searching player, bare starter: Act 1 cleared (200 dev) | 98.5% (round 4: 98.2% on 500 confirm seeds) | 97.5% |
| The greedy expert as shipped: Act 1 cleared (200 dev) | 69.5% | 88.0% |
| The greedy newcomer as shipped: Act 1 cleared (200 dev) | 68.0% | 74.5% |
| Random rows: Act 1 cleared (200 dev) | 0% | 0% |
| The first minute (fork fell-turn's runner, 20 dev seeds): order beats a random order | 46.2% | **35.4%**, under LN30's line |
| A budget turn could stand in | 4.6% | 4.2% |
| The Great Tor won by the reference player with the bare starter | 70% | 40% |

The meadow's sizes tried, the searching player's Act 1 with the bare starter (100 dev runs): round 4's 66%; foes 0.9 /
1.1, Tor 0.85 / 1.2: 77%; **0.85 / 1.0, Tor 0.8 / 1.1: 97%**; 0.75 / 1.0, Tor 0.7 / 1.1: 100%.

The order line fell because Drive Home no longer cares where the wall stands: round 4's row "Cairn, wall, Drive
Home" doubled Drive Home, and now only the Cairn to its left counts. The order the first foes ask for (a wall before
the hits, against the snap) still holds.

### 12.5 Tried and not taken

| Tried | What it read | Why not |
|---|---|---|
| Drive Home counting itself and the Cairns (the starter at 3M) | The bare starter wins 43% (100 runs); forging Drive Home first stays the one line | The scaler stays free; LN71 |
| The spikes adding their partners to their number at every Work (`accrue`) | The mason 5%, the edge 0% drafted; the Fold with the starter's wall grows by itself as built | Self-starting by the starter's wall |
| The leaf looking at partners still in the deck (weight a half) | Given Temper: Act 1 8%; given the Fold: 22% | The player builds and never hits |
| Temper and the Fold not ringing (a control, the Fold at 1M a point) | The given mason's Act 1 72% to 100%, Act 2 16% to 23% | The ring is a rule LN71 keeps |
| The Fold at 1M a point; at 3M and 4M | Given mason Act 2 16%; 56% and 64% at Act 1 82% to 84% | 2M is the most measured arranged (filler 1.94 at 2M) |
| Temper at 3 and 4 tiers a point, adding up | Given: Act 2 46% and 61%, won 1% and 4% | Read self-starting at 2 tiers already |

### 12.6 How to run it again

All in this seat's scratch folder,
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T3/r5/p0/draft-2/`:
`probe/README.md`, `probe/draft2.patch` (the switches on the lane at `b466a9722`; every default is the module as
built), `probe/run-d3.sh` (every number above), and `out/` (runs, the routes reports, the traces). The scripts:
`run.sh`, `pol.sh`, `given.sh`, `routes.sh`, `dmg.py`, `taken.py`; in the copy, `probe/fm.ts`, `probe/trace2.ts`.

## 13. What it fits in the run (story sections 6 and 7.4)

- **Your own tunnels down, noise billed later**: kept. The harder way (`vein`) is louder and pays an elite's offer,
  where the engines are.
- **The forge**: each engine's height is a forged tier times its count, so Keld's raise is the run's choice of engine:
  Drive Home, the Fold or the edges.
- **The kit at the last fight**: kept as the synthesis has it (A4's).

## 14. What was carried from round 4, what was dropped, and why

| Round 4 | Here | Why |
|---|---|---|
| The course, every rule of section 2, the names | Carried | LN48, LN50, LN71 |
| Drive Home's rising count, 1, 3, 6, 10 | Carried, on Cairns only | LN44: a kind of card the player builds; LN71: no deck not built round it gets most of its damage from it |
| Drive Home counting every thing standing | Dropped | Every deck fed it (T5 r6: five of five wins its) |
| Temper and the Fold adding one at every Work | Dropped for those two | Self-starting in the measure, losing in whole runs (2.3) |
| Light the Room and Struck Lode adding one at every Work | Carried | LN71 |
| The meadow's sizes | Changed (2.5) | LN43 with the new count |
| The leaf's term for Drive Home | Carried, reading Cairns | The player must price a Cairn built for a Drive Home to come |
| The first hand, the light, the ring, the noise | Carried | LN71; LN66 places the first hand at A2 |

## 15. Open, worst first

1. **Temper's route wins no run**, and reads self-starting by 0.01 among filler (2.51 [2.33, 2.68]). At one tier a
   point it is arranged and dead; at two it is on the line and dead in whole runs. Its causes measured: it and two Hones
   take three of the meadow's four blocks, the first hand deals the Hones and not the wall, and the searching player
   lays Temper only when it pays at once.
2. **The first minute's order line falls under LN30's line**: 35.4% against 44.8% (as built 46.2%), 20 dev seeds.
3. **Hard is harder for the best play, and the mason wins less often than as built**: the best drafted deck wins 16%
   (the cairn), against 33.5% to 36.0% as built. The mason wins 6.5% on its own damage, against 28.5% as built on Drive
   Home's; it dies at the Lamp-eaters and the Mason.
4. **Act 1 is easier for the shipped greedy players** at the resized meadow (expert 88.0% against 69.5%; newcomer
   74.5% against 68.0%), with the searching player's at 97.5%.
5. **Light the Room and Struck Lode still start by themselves** (LN71 leaves them). The same count would read
   Lampstones standing beside the course and ore dug; not measured.
6. **No confirm seeds**: every whole-run number is on dev seeds 0 to 199 (Temper's and the meadow's on 100). The sizes
   were found on dev seeds, so they confirm nothing.
