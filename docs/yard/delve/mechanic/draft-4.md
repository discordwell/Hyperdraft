# Three stacks: each route counts its own kind

Stage T3 (mechanic) of *The King Below* (working id `delve`), round 5, draft-4, 2026-12-10. Written blind, without the
other drafts. It replaces round 1's draft-4 (*Ground*), which stays in the history.

**Why this round runs.** The owner sent the run back (LN44, LN70). Drive Home "just kind of scales by itself", and
there must be more than one way to break the game, each one arranged. LN71 puts it in this stage's terms: raise the
mason's route and Temper's route until each wins whole runs on Hard in the strongest player's hands; change Drive
Home's count so that a run is won without it and a deck not built round it does not get most of its damage from it;
prove it in whole runs with each route's share of the damage printed; leave every other rule as it stands. LN48 and
LN50 keep the course's rules and the new world's names.

**The idea.** Each route's scaler counts one kind of card that the player chooses and that holds a block. No two routes
count the same kind:

- Drive Home counts **Cairns**.
- Raise the Fold counts **drystone walls**.
- Temper counts the **Chisels** laid to its right.

The starter holds one of each kind. Turns add nothing to any of the three counts.

Every number below comes from runs of the real module in a patched scratch copy (section 12), and each is given with
its population. No target's number is written here as this draft's own: the growth line is `routes.line` in
`yard/harness/targets.ts`.

## On one page

- **What is scarce.** Room on the course (section 1).
- **The turn.** Draw two more cards than the course has blocks. Lay cards into free blocks in the order you choose, each
  taking its width. Press **Work**: the row fires once, left to right. Then the foes act. Built things keep their
  block and fire at every Work. There is no energy, and no card is played alone.
- **Drive Home** (the starter's card) hits M, then M more for the first Cairn standing, 2M more for the second and 3M
  more for the third. That gives M, 2M, 4M, 7M and 11M. Walls, hones and spikes no longer feed it.
- **Raise the Fold** (the mason's spike) gives every wall a bonus while a Fold stands. Each wall mends 32 more for the
  second drystone wall standing, 64 more for the third and 96 more for the fourth. That gives 0, 32, 96 and 192 for one
  to four drystone walls. Each wall strikes the front foe for what it mends. The Fold no longer grows with the Works,
  and two Folds do not add.
- **Temper** (the edge's spike) gives every edge to its right a tier bonus. The bonus is 3 for the first Chisel laid
  to its right this Work, 6 more for the second and 9 more for the third: 3, 9 and 18. Temper no longer grows with the
  Works.
- **The opening choice.** On the first morning Keld offers the three routes' seeds: a Cairn; a Raise the Fold with a
  Drystone Wall; a Temper with a Chisel.
- **What it buys** (200 confirm runs a deck, Hard, the strong player; section 12):
  - The bare starter no longer wins by itself: 60.5% as built, 14.0% here.
  - The Cairn route wins 73.5%, the Chisel-Temper route 22.0% and the mason 17.0%.
  - In the Temper's and the mason's wins Drive Home deals 17% and 22% of the damage. As built it dealt 44 to 65% in
    every winning deck.
  - A run is won with Drive Home never laid: 7.0% of Temper runs and 2.5% of mason runs.
  - By the routes measure Drive Home and the Fold are two separate arranged routes. Temper reads dead (3.5).
- **What it costs.** The mason and the Temper decks win less than as built, where Drive Home rode them (47.5% and
  62.0%). This is the first open item (15).
- **Left as they stand** (LN71). Light the Room and Struck Lode still grow with the Works that pass, and the measure
  reads both as starting by themselves (3.5).

## 1. What is scarce, in one sentence

Each turn, room on the course is scarce: Wren holds more cards than the course has free blocks, every built thing keeps
its block for the fight, and each route's count is a kind of card that takes a block, so a route is paid for in blocks.

## 2. The turn, as a player reads it

Every rule of the course stands as the mechanic's document gives it (`synthesis.md`, section 2; LN48, LN50, LN71).
This section gives the turn in full so the draft reads alone, and marks the three rules this round changes.

1. **The course.** A row of blocks along the floor, from Wren's feet toward what she fights. It has four blocks on the
   meadow, five in the caves and six in the Old Country. A prop adds a block for the fight, and the course holds at
   most eight.
2. **The draw.** Wren draws two more cards than the course has blocks. Nothing stays in the hand. A fight's first hand
   holds up to two of the deck's built things, in the shuffle's order.
3. **Laying.** Lay cards into free blocks in the order you choose. A card takes as many touching blocks as its width
   (1, 2 or 3). Width is its only cost. A laid card can be lifted until Work is pressed. When no block is free, a card
   may be laid over a thing that stands, which goes to the discard pile.
4. **Work.** The row fires once, left to right: each laid card, and each thing built earlier in the fight. A card fires
   at its tier (its material), raised this Work by what lies to its left. The rules use two position words, and no card
   points left: **next** is the block after a card, and **to the right** is every block after it.
5. **Built things stay.** A drystone wall, a cairn, a hone and a spike are built when the Work reaches them. Each keeps
   its block for the fight and fires at every Work. A lampstone keeps its block only for the Work it is laid, then
   shines beside the course. A drystone wall at no health goes to the discard pile, and a spike that is a wall lies
   flat.
6. **The foes' turn.** Foes act on the intents they showed. A hit meets Wren's Guard, then her walls, the wall nearest
   the foes first. Some hits batter walls, some reach past them, and some leave rime on the rightmost free blocks. A
   wolf or the Great Tor struck by a card laid this Work while no wall stands snaps back at once.
7. **The seam.** The last block faces the fight's ore seam. A pick or mattock laid there digs instead of hitting. Ore
   goes to the pack and buys tiers at the forge. Digging is heard.
8. **Noise.** Each ore dug and each ring of a spike is heard. Every third noise is a mark. A mark tells an arrival at
   the next turn's start and brings it in about a turn later, heavier with each mark. What a fight heard goes on to the
   act's count, so the act's later fights open louder.
9. **The dark and the light.** Each place's dark does one thing, and a lampstone set down answers it (section 9).

**What this round changes: what three scalers count.**

| Card | As built (round 4) | Draft-4 |
|---|---|---|
| **Drive Home** (the starter's, a move) | Hits M × n(n+1)/2, never under M; n is every thing standing on the course | Hits M × (1 + n(n+1)/2); n is the **Cairns** standing on the course |
| **Raise the Fold** (the mason's spike) | Stands as a wall. Its number rises by one at each Work. Every wall mends 4 more for each point, summed over Folds, and strikes the front foe for what it mends | Stands as a wall. Its number is the **drystone walls** standing. While a Fold stands, every wall mends 32 × d(d−1)/2 more and strikes the front foe for what it mends. Folds do not add to each other, and turns add nothing |
| **Temper** (the edge's spike) | Stands. Its number rises by one at each Work, and every edge to its right fires that many tiers higher | Stands. Its number this Work is 3 × c(c+1)/2, where c is the **Chisels** laid to its right this Work. Every edge to its right fires that many tiers higher, and turns add nothing |

Light the Room and Struck Lode keep their rules (LN71: every other rule stands). Section 3.5 says what that leaves.

## 3. The routes: what each scaler counts, and what the player arranges

DESIGN 5.24 sets the test (the owner, LN44). A scaler reaches its height only with the partners it names. It never gets
there with any cards beside it, by being laid last, or by the Works passing. The course makes that cheap to state:
every route's partners are one kind of card, and the kinds do not overlap.

| Route | Scaler | Its count | What the player arranges | What it costs |
|---|---|---|---|---|
| **The cairn stack** (the starter's) | Drive Home | Cairns standing: M × (1 + n(n+1)/2) | Draft Cairns (uncommon) and stand them to Drive Home's left early. Each Cairn also raises every card to its right a tier. Keep a block for Drive Home | Every Cairn holds a block for the fight; on the meadow three Cairns leave one block |
| **The wall line** (the mason) | Raise the Fold | Drystone walls standing while a Fold stands: each wall mends and strikes 32 × d(d−1)/2 more | Draft drystone walls (common) and keep them standing, since a battered wall goes to the discard pile. Topple them for their health when the row needs it | Every wall and the Fold hold blocks. Walls do nothing against a hit that reaches past them. The Fold rings |
| **The tempered edge** (the edge) | Temper | Chisels laid to its right this Work: the edges to its right fire 3 × c(c+1)/2 tiers higher | Draft Chisels (common). Stand Temper on the left, then lay Chisels and other edges to its right in the same Work | Temper holds a block and rings. A Chisel is a weak hit of its own |

### 3.1 Drive Home counts Cairns

- **Why Cairns.** The starter holds one. Round 4 counted every thing standing, so every route fed Drive Home: the
  mason's walls, the edge's Hones and the spikes themselves. As built, the strong player's winning decks of every kind
  got 44 to 65% of their damage from it (12.2). A count of one kind feeds only the deck that drafts that kind.
- **Why this shape.** The starter's own Cairn makes Drive Home a hit of 2M and no more. The second, third and fourth
  Cairn add 2M, 3M and 4M. Round 4's lesson stands: each next step is worth more than the last. The starter's free
  part is 2M where round 4's was 3M. The shape (n+1)(n+2)/2 gives 3M with one Cairn; it was measured and not taken
  (12.3).
- **What it costs the bare starter.** The bare starter wins 14.0% of Hard runs, against 60.5% as built with the same
  forge list. That is LN51's finding answered: the best player no longer wins by taking no card. The starter still
  clears Act 1 in 100% of those runs (LN43: Act 1 is not made harder for one who knows the game).
- **Its height.** With four Cairns to its left, a stone Drive Home fires four tiers up at 11M: 11 × 34 = 374. A Swing
  Through before it fires it twice. The cairn stack is the strongest route measured, at 73.5%.

### 3.2 Raise the Fold counts drystone walls

- **The rule.** Raise the Fold stands as a wall with health 2M and rings at every Work, as built. Its number is the
  drystone walls standing. While a Fold stands, every wall (the Fold among them) mends 32 more for the second drystone
  wall, 64 more for the third and 96 more for the fourth, and strikes the front foe for what it mends. A second Fold is
  one more wall to strike with, never a second bonus. The Works that pass add nothing.
- **Why drystone walls and not every wall.** The routes measure reads a scaler alone with up to three copies of itself
  added. If the count included Folds, three Folds would be their own partners.
- **Why the first drystone wall pays nothing.** The starter holds one. A shape that pays for it (32, 96, 192) wins
  34.0% of whole runs, twice the decided shape. But the measure reads that shape as starting by itself: alone 4.34
  times the base and 6.38 among filler. The Fold and the starter's wall would reach the line with nothing arranged,
  which is the owner's fault exactly. The decided shape reads arranged (3.5). The whole-run cost is open item 1.
- **Its height.** In section 6, three drystone walls and the Fold strike 104, 104, 108 and 108 in one Work, with nothing
  laid. A wall's health grows by what it mends with no top, so Topple throws a wall line down for hundreds.
- **What beats it.** Hits that reach past walls (the lamp-eaters, the Mason's spear, the King's great blow) and hits
  that batter them (the Great Tor). Its runs end most often at the lamp-eaters (63 of 166 losses) and at the Tor (38).

### 3.3 Temper counts the Chisels laid to its right

- **The rule.** Temper stands and rings, as built. As it fires, its number is set to 3 for the first Chisel laid to its
  right, 6 more for the second and 9 more for the third. Every edge to its right (a Pick, Mattock, Sledge or Chisel)
  fires that many tiers higher. The Works that pass add nothing.
- **Why Chisels.** The starter holds one, so Temper with the starter alone gives +3 to the edges after it, and only
  when the Chisel lands there. Chisels are common and one block wide. They never stand, and each raises the next card a
  tier. A Chisel route fills the row, not the course.
- **Why not Hones** (a Hone stands, and the next card gains a tier). Temper growing by one at each Work for each Hone
  standing is the cleanest count by the measure, since the starter holds no Hone. In whole runs it lost. A Temper and
  two Hones hold three of four or five blocks for the fight, and the deck lays one card a Work. Four Hone forms were
  measured: on the course or beside it, and growing or set each Work. Each won 0 to 14% (12.3).
- **Why not every edge to its right.** The starter holds four edges, so that count feeds itself. It won 17%.
- **Its height.** Take Temper, Chisel, Chisel, Mattock on a five-block course at bluesilver. The Chisels and the Mattock
  fire nine tiers up, and the second Chisel raises the Mattock one more. The Mattock hits 2 × 104 + 2 = 210.

### 3.4 Why blocks keep the decks apart

Each route's partners take blocks: Cairns and walls for the fight, Chisels for their Work. The course has four, five or
six blocks. A deck that drafts two routes' partners fills the course with neither at its height. So two strong decks do
not look alike. The winning decks measured drafted Cairns and Swing Throughs, or walls and Topple, or Chisels. None of
the three spends its blocks on another route's kind.

### 3.5 What the routes measure reads, and what is left as it stands

`pnpm discover:routes` is the harness's routes measure, run here under the rule with a stand-in for `scales` (12.4). It
reads each scaler three ways: alone (the starter less its scalers, plus the scaler at up to three copies), with the
partners it finds, and among filler drawn at random. The results, at the tool's own seed:

- **Drive Home is arranged.** Alone 1.81 times the base, among filler 1.58, and 15.05 with three Cairns. Its partners
  without it read 1.03.
- **Raise the Fold is arranged, at the line.** Alone 1.18, among filler 2.27 with an interval to 2.55, and 25.23 with
  three drystone walls.
- **Temper reads dead.** Alone 1.34, among filler 1.43, and the tool's partner search found no set that lifts it. In
  whole runs its Chisels deal half the damage and it wins 22.0%. Either the lab's pilot does not stand Temper left of
  the Chisels inside one Work, or the tool's shortlist misses Chisels. This draft did not find which (open item 3).
- **Two separate arranged routes clear the line**, where round 4 read one. `routes.count` asks for more than one.

Light the Room and Struck Lode keep their rules (LN71: every other rule left as it stands). Both still grow with the
Works that pass, and the measure reads both as starting by themselves: Light the Room alone 5.81 times the base and
Struck Lode alone 3.68. Each would take the same treatment in one line. Light the Room's shine would count the
Lampstones shining beside the course. Struck Lode's number would be the ore dug this fight. That is the pool stage's
work (LN63) or a later round's.

## 4. The cards

Every other card is as section 3 of the mechanic's document gives it. M is the magnitude of the card's tier: wood 3,
stone 5, bluesilver 8, lake-iron 12, roots-metal 24, then 10 more for each tier after that.

| Card | Width | Kind | Text |
|---|---|---|---|
| Drive Home | 1 | move | Hit the front foe M, then M more for the first Cairn standing on the course, 2M more for the second, 3M more for the third, and so on. |
| Raise the Fold | 1 | spike, stands as a wall | Health 2M. Rings at every Work. While it stands, every wall mends 32 more for the second drystone wall standing, 64 more for the third, 96 more for the fourth, and so on, and strikes the front foe for what it mends. |
| Temper | 1 | spike, stands | Rings at every Work. Every edge to its right fires 3 tiers higher for the first Chisel laid to its right this Work, 6 more for the second, 9 more for the third. |
| Cairn | 1 | stands | Every card to its right gains a tier. Unchanged; it is now Drive Home's count. |
| Drystone Wall | 1 | stands | Unchanged; it is now the Fold's count. |
| Chisel | 1 | edge | Hit the farthest foe M. The next card gains a tier. Unchanged; it is now Temper's count. |
| Hone | 1 | stands | The next card gains a tier. Unchanged; it no longer feeds Drive Home. |

**The starter is unchanged:** two Picks, a Mattock, a Chisel, a Swing Through, a Read the Grain, a Cairn, a Drive Home,
a Drystone Wall and a Lampstone, all stone. It holds one card of each route's partner kind and one scaler. LN50 asks
the starter's scaler to change as LN44 asks; that change is Drive Home's count.

**Names.** Every name is the story's (its section 12), and this draft adds no word. *Drive Home* keeps its name. The
story offers *Crosscut* if a later stage wants the old name gone.

## 5. Growth systems that multiply (L9), and the routes they give

1. **The course's length.** Four, five and six blocks by place; a prop adds one for the fight; keepsakes add more, up to
   eight. Every route's count is bounded by blocks, so length raises each route's height.
2. **The ladder.** Keld raises a card a tier with ore, and the last step (lake-iron to roots-metal) is a jump. Every
   route's hit is sized by M at its tier.
3. **The row.** Swing Through fires the next card twice. Read the Grain raises every card to its right. A Cairn, a Hone
   and a Chisel raise what comes after them.
4. **The three stacks.** Cairns for Drive Home, drystone walls for the Fold, Chisels for Temper. Each rises with its
   count, and the first step pays least. None rises with the Works.
5. **Keepsakes and the house** (the mechanic's document, sections 4.3 and 7).

**They multiply inside one Work.**

- **The cairn stack.** Four Cairns on a six-block course (length) raise Drive Home four tiers (row) and give it 11M
  (stack). Forged once to bluesilver (ladder), it fires at tier six, roots-metal plus 20: 11 × 44 = 484. After a Swing
  Through it fires twice, for 968.
- **The wall line.** A lake-iron wall (ladder) mends 12 + 96 with three drystone walls standing (stack). After a Swing
  Through it fires twice (row): 216 in one Work from one wall.
- **The tempered edge.** Temper, Chisel, Chisel, Mattock (length five) fires the Mattock ten tiers up.

| Route | The scaler | What grows with a count the game keeps | What the player arranges to feed it | Its height alone or among any cards? |
|---|---|---|---|---|
| Cairn stack | Drive Home | Cairns standing | Cairns drafted and stood to its left, with a block kept for Drive Home | No. The starter's Cairn gives 2M. Measure: alone 1.81, filler 1.58 |
| Wall line | Raise the Fold | Drystone walls standing | Walls drafted and kept standing; Topple | No. The starter's wall gives nothing. Measure: alone 1.18, filler 2.27 (at the line) |
| Tempered edge | Temper | Chisels laid to its right this Work | Chisels drafted, Temper stood on the left | No. The starter's Chisel gives +3 to the edges after it. Measure: dead (3.5) |

## 6. The example fight, turn by turn

**The setup.** The fight is the Mason, Act 2's boss: 300 health; he calls his watch, guards and rises, spears past
walls and batters walls. It is played on Hard with the mason's deck at bluesilver: the starter plus a Raise the Fold,
two more Drystone Walls, a Topple and a Brace. The player is the searching player (beam 60), on the real module under
this draft's rule, fight seed 2. The full print is in the seat's scratch folder (`out/trace-mason2-2.txt`). Seeds 3
and 4 are won on turn 3. Seed 1 is won on turn 17, after the Mason broke the walls twice.

| Turn | Laid, left to right | What the Work did | The foes' turn |
|---|---|---|---|
| 1 | 1 Drystone Wall, 2 Drystone Wall, 3 Mattock (two blocks), 5 Chisel | Two walls stand. The Mattock hits 18 and the Chisel 8. | The Mason strikes 14 and 14. Wren 52. |
| 2 | 3 Cairn, 4 Pick, 5 Raise the Fold | The walls mend 8 each; no Fold stands yet. The Cairn stands, and the Pick fires a tier up for 12. The Fold is built a tier up and rings. Two drystone walls now stand, so the bonus is 32. | A Stair Watch arrives. |
| 3 | 4 Drystone Wall | Each wall mends 8 + 32 and strikes for 40. The third drystone wall is built a tier up; the bonus is now 96. The Fold mends 12 + 96 and strikes 108. | The Mason guards 24 and rises 3. The watch's hit is taken by the walls. |
| 4 | nothing | The walls strike 104, 104 and 108: the Mason falls. The Fold strikes the watch for 108, and it falls. | Won on turn 4, Wren 52, healed to 64. What the dark had told never came. |

**What each turn asked.** Turn 1: whether the hand's two walls take blocks before the Fold is drawn. Turn 2: where the
Fold goes, since the Cairn to its left raises it a tier. Turn 3: whether the free block holds a third wall or a hit.
That third wall is the step that pays 64 more on every wall. On turn 4 the row was empty: the wall line works by itself
once arranged. That is the route's height, and its cost is four of five blocks held.

## 7. The built things of a fight, and what is made from what was found

The story's section 12 names the built things, and each has a block on the course. This round gives three of them a
second job: each is a route's count.

| Built thing | On the course | The route that counts it | Made from (Keld) |
|---|---|---|---|
| **Cairn** | Stands; every card to its right fires a tier higher | Drive Home's: each Cairn standing raises Drive Home's hit, and its tier if it stands to Drive Home's left | stone |
| **Drystone Wall** | Stands with health 2M; takes hits after Guard; mends at every later Work | The mason's: each drystone wall standing raises what every wall mends and strikes for while a Fold stands | stone |
| **Raise the Fold** | Stands as a wall and rings | The mason's scaler | stone |
| **Temper** | Stands and rings | The edge's scaler, which reads the Chisels laid to its right | ore |
| **Hone** | Stands; the next card fires a tier higher | none: it feeds no scaler now, and stays the edge deck's raiser | stone |
| **Lampstone** | Keeps its block for the Work it is laid, then shines beside the course and lights every foe | none (Light the Room keeps its turns) | lampstone |
| **Set a Prop**, **False Dawn** | Used up | none | stone; lampstone |

**What is made from what was dug** (story 6.2; no recipe and no typed list, LN3). Keld works one piece at a time and
shows what it will be before she takes it.

- **Ore** becomes an edge at its metal's tier, or one tier on any card up to that metal. This is the ladder, and it is
  what Temper's edges and Drive Home's tier are raised with.
- **Stone** becomes a wall, a cairn, a hone or a prop. Two routes' partners (Cairns and walls) are stone, so the forge
  is where a player who has chosen a route turns what was dug into its next partner.
- **Lampstone** becomes a Lampstone or a False Dawn.

Prices are A3's. The forge's raise costs 3, 4 or 6 ore of the place's metal, as built (fork dig-price).

**The opening choice** (story 6.2: "I got these out from under it. Take one."). On the first morning Keld offers three
things and Wren takes one. The story left what they are to the mechanic. Here they are the routes' seeds:

- a **Cairn**, for Drive Home, which is already in the deck;
- a **Raise the Fold with a Drystone Wall**: a fold is a pen of drystone;
- a **Temper with a Chisel**.

Taking one does not lock the run, since the other routes' cards still come as rewards. The choice makes each route
reachable in every run, where the two spikes are rare and a run that never saw one could not ride it. Every route run
in section 12 starts from its seed.

## 8. The run on its map

The story's run goes down one layer an act, a cross-section of blocks dug cell by cell (story 6.1). In the harness's
shape (`MapRules`, `yard/packages/core/src/content.ts`) that is a map of branching paths:

- a row is a depth band of the layer, and a stop is a cell the lamp shows;
- from a cell, the three ways on are the cells below-left, below and below-right;
- the rock to either side is shut (LN46);
- climbing back up one's own tunnels is drawn, not chosen: it is how a stop of the house is reached.

| Kind (its id) | The player's word | What it does | Weight | Where |
|---|---|---|---|---|
| `hollow` | Eyes in the dark | a plain fight of the act's pool | 6 | every row |
| `vein` | Ore, and more eyes | a harder fight (tier `elite`) beside a vein; `named`, so the stop names what it pays | 2 | from row 2; never twice in a row |
| `find` | Something left here | a scene from the act's own pool (`cases`): the story's no-fight pieces, such as Keld's Cottage or A Lampstone Seam | 1 | from row 1 |
| `bunk` | Back to the house to sleep | `rest`: the bunk, which eats a loaf from the pack | 1 | from row 2; never twice in a row |
| `forge` | Back to Keld | `study`, which the game words as Keld's making: one thing made, or one card raised | 1 | from row 1; never twice in a row |
| `door` | Tansy at the door | `fence`: trade, and one card taken out | 1 | from row 1; never twice in a row |
| (the core's `last`) | **The way down** | the act's boss | | alone, after the last row |

- **Rows and widths.** Eleven rows an act, each three or four cells wide (`rows: 11`, `width: [3, 4]`). The story's
  days order depth bands, not digs (story 6.1). Its cold open is day 1 and its boss day 12, so row 0 is the cold open
  and the boss follows row 10.
- **Spacing the story needs.**
  - Row 0 holds the act's three cold opens and nothing else (`first: ["hollow"]`, filled from the spine's three).
  - Rows 5 and 9 are the midpoint and the late scene. Every path runs through them (`through: { 5: "hollow", 9:
    "hollow" }`), each being the spine's own fight.
  - The row before the boss holds only the house's three stops (`beforeLast: ["bunk", "forge", "door"]`), so every run
    meets the boss having chosen one of them.
- **The house's services are scarce and timed** (B5.14-office). Each is a stop, so each is taken in place of a fight,
  the same way in every act. The forge's raise after every fight won stays as built (T5 r1; LN28): it spends only that
  fight's ore. The `forge` stop is Keld's making, the rival use of a piece (section 4.2 of the mechanic's document).
- **A harder fight pays more** (LN45 (3)). A `vein` fight is an elite of the place. Its seam is twice the plain one
  (8, 12 and 16 ore), its card offer is one rarity up, and it gives a keepsake. It is louder too: its cell adds two to
  the act's count, where a plain cell adds one (the run layer's bill, story 6.1). The stop names its pay before it is
  chosen (`named`), and the map draws more eyes in its dark (LN46).
- **Fighting every foe is a full way through, with no bonus** (L76). No path needs an optional fight to reach the boss.
  A plain fight pays a plain fight's pay, and nothing counts the fights taken.

## 9. Hidden intent, and the answer the player has (B5.23-hidden)

The dark hides a foe's next move in two places and nowhere else. Each place's answer is on the screen, and each is the
player's choice.

| Where | What is hidden | The answer the player sees | The answer the player chooses |
|---|---|---|---|
| The meadow | the next move of each foe behind the front; the front foe stands in Wren's lamp | the foe's plate lists its moves in order, lit or not, and a foe that repeats its moves opens on the first (rule `light.order`); a row that lays its walls first turns a hit whichever move it is | a Lampstone, which the starter holds: one block for one Work, then every foe is lit for the fight, and a night thing in the dark loses its next move |
| The Old Country | the next move of every unlit foe | the same plate | a Lampstone; Light the Room; the lamp-thief's sack at the King |
| The caves | nothing: their dark makes night things Ravenous | | a light settles them |

Six of the pack's foes pick their moves at random: the wolf, the risen stone, the Thaw, the eel, the crawler and the
lamp-eater (T5 r6 F9). For those, the plate says the move is drawn, and the only answer is a light. That is the cost the
owner felt on first turns (LN45 (2), LN53). This draft keeps the rule as it stands (LN71) and names the answers. On the
meadow the answer is the starter's own Lampstone, or a wall laid before the hits. In the Old Country it is a light. When
no light is in the hand, the hiding has no answer that turn. A4's first-turn work (LN45 (2), LN52) is where that gets
paid down.

## 10. The copy checks (research section 2)

- **Slay the Spire: is "play cards for energy against shown intents" still the main decision?** No. There is no energy,
  and no card is played alone. The turn is one row, laid into the free blocks in an order and worked at once. Each
  route's count is a kind of card holding a block, so the main decision is which blocks go to things that stay and
  which to the cards that fire. The reference game's turn holds no such choice.
- **Four Dollars: does a rule complete a typed list by playing matching cards?** No. Each count is how many things of
  one kind stand now, or lie to Temper's right in this Work. Nothing is filled, completed or spent, and a Cairn counts
  the moment it stands.
- **Backpack Hero, the nearest slot game (finding 2).** As there, position decides power and a row fires in order. Here
  the row is one line with two position words. It is laid fresh from a drawn hand each turn and keeps only what was
  built this fight, and its pieces cost blocks, not energy.
- **The other games of this yard.** Four Dollars spends energy and fills a case's steps. Neither is here.

## 11. What it costs to build, and the gate's three parts

**Engine size.** The course is several M units and no L part, as section 11 of the mechanic's document prices it from
`docs/yard/delve/research/engine-costs.md`:

- "a row of places where things are put and stay": M;
- "structures with their own health": M in a fight;
- "light that hides intents" per enemy: S to M;
- "waves on a schedule": S to M.

This round adds **S**. The three counts are the course's own state (what stands on it, of which kind, and what lies to
a card's right in the Work). Each is read where the Work fires the scaler, priced at the leaf and stated in `scales`.
No core member changes. No new screen part is needed beyond the number on the Fold and on Temper, which a spike's plate
already shows.

**The gate** (`yard/harness/graph.ts`, T3):

| Part | Where it is met |
|---|---|
| The module's contract fits (`docs/yard/harness/X4-contract.md`) | Each count is the course's own state, read in its own Work (`work`), priced in its own `value` and stated in its own `scales`: "Cairns standing on the course", "drystone walls standing on the course", "Chisels laid to its right this Work". No member the contract lacks is needed. The module's own `check` changes with the rule: today it refuses a spike whose `grows` is under one. A spike's number may now come from a count of a kind. |
| Three or more growth systems that multiply | Section 5: five systems, four of which multiply inside one Work. |
| The risk module writes none of the defining module's state | Unchanged. `noise` reads the course's `dug` and `rang` events and writes nothing of the course. This round touches no line of `noise`. |

## 12. The simulation

### 12.1 What it plays, and its populations

The comparison runs the real module, not a new model of it. It is a copy of the lane's `yard/` in the seat's scratch
folder (`pnpm yard stage scratch T3 --game delve --round r5 --part p0 --seat draft-4` prints the folder). The copy has:

- one switch per rule of this draft in `mechanics/course/tuning.ts`: `driveCount`, `driveShape`, `foldCounts`,
  `foldPer`, `foldFirstPays`, `temperGrows`, `temperPer`, `firstPays`, `temperBeside`, and the player's `temperLeaf`;
- the counts in `course/standing.ts`, the Work in `work.ts`, and the leaf's price for each count in `value.ts`;
- `notes/delve-balance/drive.ts` changed to record each hit under the card that fired it.

The scripts are in `probe/` there (`arm.sh`, `batch1.sh` to `batch17.sh`, `final.sh`, `final2.sh`, `sum.py`,
`fights.ts`, `trace2.ts`, `scales.ts`, `routes.sh`). The runs are in `out/runs/`, one JSON line a run.

- **Whole runs.** The player is the balance read's strong player (`drive.ts`: the engine's searching player at beam 60,
  with ore priced at three times its leaf price). Runs are on Hard, with a take list and a forge list for each deck.
  Exploration used dev seeds 0 to 99 or 0 to 199; the decided rule and its controls used confirm seeds 0 to 199. Every
  job held its slots of the worker lock. Intervals are 95% Wilson.
- **A route's seed.** A route's deck starts with its seed (`--start`), the opening choice of section 7.
- **The forge list matters more than any rule here.** The balance read's list raises edges before the wall. With that
  list, every deck that adds a card reaches the Mason with a stone wall. Adding a Pick to the bare starter took it from
  42% to 7%, and a Temper that was never laid took it to 6%. With the wall raised early, the bare starter wins 60.5% as
  built, where the read's list gave 33.5%. Every number below uses a wall-early list. This finding is about the
  reference player, and it goes to A2 (LN56).

### 12.2 Whole runs: each route, and its share of the damage

Each row is 200 runs on confirm seeds 0 to 199, Hard, played by the strong player. A route's share counts the health
taken off foes, credited to the card that fired the hit. Drive Home's route is Drive Home alone. The mason's route is
the drystone walls, the Fold and Topple. The edges are the Picks, Mattocks, Sledges and Chisels.

| Deck (take list; seed) | Rules | Won [95%] | Act 1 | Act 2 | Drive Home's share, all runs / in wins / most in one win | Its own route's share in wins |
|---|---|---|---|---|---|---|
| The bare starter (none) | as built | 60.5% [53.6, 67.0] | 100% | 95.0% | 63% / 63% / 72% | |
| The bare starter (none) | **draft-4** | **14.0%** [9.9, 19.5] | 100% | 53.0% | 52% / 49% / 57% | |
| Cairn route (cairn ×4, brace ×2, swing; a Cairn) | as built | 69.5% [62.8, 75.5] | 99.5% | 98.5% | 65% / 65% / 76% | Drive Home 65% |
| Cairn route | **draft-4** | **73.5%** [67.0, 79.1] | 99.5% | 97.0% | 62% / 62% / 78% | Drive Home 62% |
| Mason (wall ×5, brace ×2, topple; the Fold) | as built | 47.5% [40.7, 54.4] | 99.5% | 89.5% | 44% / 44% / 65% | mason 34% |
| Mason (the Fold and a wall) | **draft-4** | **17.0%** [12.4, 22.8] | 73.5% | 63.0% | 25% / 22% / 42% | **mason 58%** |
| Mason, the first wall paying (32, 96, 192; not taken, 3.2) | draft-4 variant | 34.0% [27.8, 40.8] | 96.0% | 93.5% | 22% / 21% / 35% | mason 57% |
| Temper (brace ×2, pick ×2; Temper) | as built | 62.0% [55.1, 68.4] | 98.0% | 96.0% | 51% / 51% / 64% | edges 49% |
| Temper (chisel ×4, brace ×2, swing; Temper and a Chisel) | **draft-4** | **22.0%** [16.8, 28.2] | 93.0% | 72.5% | 22% / 17% / 36% | **edges 83%** |

**A run is won without Drive Home.** These arms have Drive Home in the deck but never laid (the tuning's `dead`):

| Deck | Won [95%] | Act 1 | Its own route's share in wins |
|---|---|---|---|
| Temper (seed Temper) | 7.0% [4.2, 11.4] | 64.5% | edges 100% |
| Mason (decided Fold; seed the Fold) | 2.5% [1.1, 5.7] | 33.5% | mason 72% |
| Mason (first wall paying) | 11.0% [7.4, 16.1] | 81.0% | mason 72% |

**What the table says.**

- **Drive Home's count changed as LN71 asks.** In the Temper and mason decks it deals 17 to 22% of the damage in their
  wins, and their own route deals 58 to 83%. As built, Drive Home dealt 44 to 65% in every deck. The bare starter, which
  is the deck built round it, no longer wins by itself.
- **Every route wins whole runs on Hard**, and runs are won with Drive Home never laid.
- **Not met: "raised".** The mason and the Temper decks win less than as built (17.0% against 47.5%, 22.0% against
  62.0%). As built they won because Drive Home counted their walls, their Temper and their Hones. Cut apart, their own
  power is what is left. It is the first open item.
- **The cairn stack is the strongest route by far**, at 73.5%. LN44's "two strong decks do not look alike" holds in what
  each deck drafts. It does not hold in how often each wins.
- **Act 1** (LN43): the bare starter clears it in 100% of runs under both rules. The mason deck seeded with a Fold
  clears it in 73.5%: the Fold pays nothing until a second drystone wall stands, and the Great Tor batters walls.

### 12.3 What was tried and not taken

Each row is 100 or 200 runs on dev seeds, Hard, played by the strong player.

| What | Arm | Won | Why it was not taken |
|---|---|---|---|
| Drive Home on Cairns, (n+1)(n+2)/2 (3M with the starter's Cairn) | bare / Cairn route / mason (F 16) / Temper (every edge, ×2) | 61% / 78% / 49% / 42% | Drive Home stays free: the bare starter wins 61% and gets 62% of its damage from Drive Home. That is LN51's solved state again |
| Drive Home on Cairns, 1 + n(n+1)/2: **taken** | bare / Cairn route | 15% / 77% | |
| The Fold, every drystone wall paying (d(d+1)/2), F 4, 10, 16 (tri shape) | mason | 20.5%, 32.0%, 34.5% | self-starting by the measure (3.2) |
| The Fold, F 24 and 32 (plus shape) | mason | 37%, 39% | the same |
| The Fold, the first drystone wall free, F 32 and 48: **taken at 32** | mason | 17%, 20% | |
| The Fold, linear in drystone walls, F 4 and 8 | mason | 19.5%, 24.0% | weaker than rising, and self-starting |
| Temper grows one a Work for each Hone standing | Temper | 0 to 8% | the course fills: Temper and two Hones hold three blocks |
| Temper set each Work to H(H+1)/2 for H Hones | Temper | 0% | the same |
| Temper beside the course after its Work (as a Lampstone), Hones | Temper | 0 to 14% | the same, less so |
| Temper set by the edges to its right, less one; every edge; ×2 | Temper | 29% (tri); 28%, 42% (tri); 17% (plus) | the starter's four edges feed it |
| Temper set by the Chisels to its right, ×1, ×2, ×3 (tri) | Temper | 21%, 25%, — | |
| Temper set by the Chisels, ×3: **taken**; ×2 | Temper | 22%, 10% (plus) | |
| The Chisel count with the first Chisel free, ×3 and ×5 | Temper | 8%, 9% | |
| The leaf's term for Temper's edges (the player) | as built, Temper alone | 17% against 25% without | made the player worse; not used in any reported row |
| Temper never laid; Temper with no ring | starter + Temper | 6%; 3% | its cost was the forge list, not its ring (12.1) |

### 12.4 The routes measure: each scaler alone, with partners, and among filler

The measure is `pnpm discover:routes --game delve --scales <stand-in> --runs 0 --workers 2`. It runs the lab's pilot
on the six bosses and elites, on Hard, 48 fights an arm, at the tool's own seed. Each figure is growth: damage a turn
over turns 7 to 9 against the base's damage a turn over turns 1 to 3 (the base reads 23.7). The interval is 90%. The
line is `routes.line`.

| Scaler | Reads | Alone | Among filler | With its partners (named) | Partners without it | Verdict |
|---|---|---|---|---|---|---|
| Drive Home | Cairns standing | 1.81 [1.69, 1.94], 3 copies added | 1.58 [1.52, 1.64] | 15.05 (Cairn, Cairn, Cairn) | 1.03 | **arranged** |
| Raise the Fold, decided | drystone walls standing | 1.18 [1.05, 1.31], 2 copies added | 2.27 [1.99, 2.55] | 25.23 (three Drystone Walls) | 0.80 | **arranged, at the line** |
| Raise the Fold, first wall paying | the same | 4.34 [4.11, 4.56] | 6.38 [5.82, 6.96] | 41.63 | 0.80 | self-starting |
| Temper | Chisels laid to its right | 1.34 [1.23, 1.44] | 1.43 [1.36, 1.51] | none found | 1.29 | dead |
| Light the Room (as built) | turns | 5.81 | 6.13 | 11.77 (Struck Lode) | 3.68 | self-starting |
| Struck Lode (as built) | turns | 3.68 | 3.78 | 11.77 (Light the Room) | 5.81 | self-starting |
| Burst the Vein, Topple | ore dug; walls' health to its left | 1.26, 1.28 | 1.35, 1.38 | none found | | dead |

- **Two separate arranged routes clear the line: Drive Home's and the Fold's.** Round 4 read one, and `routes.count`
  asks for more than one.
- **How the decided rule was read.** It was read in two runs that differ only in Temper's first step and the Fold's.
  The Fold's row comes from the run with the first drystone wall free. Drive Home's and Temper's rows come from the run
  with the first step paying. Drive Home's readings are identical in both runs. Light the Room and Struck Lode are the
  same in both.
- **One seed only.** Round 4's referee found that the filler reading turns at some of the tool's seeds 1 to 12. This
  draft read only the tool's own seed, and the Fold's filler interval reaches 2.55 (open item 4).

### 12.5 A random, a greedy and a searching player on the same fights

The population is the pack's twenty fights, each at its place's health and tier (stone, bluesilver, lake-iron), with
two fight seeds each, on Hard, under the decided rule: 40 fights a deck and player. The decks read each scaler three
ways:

- **alone**: the starter, plus the scaler where it is not the starter's;
- **with partners**: Drive Home with two Cairns and a Swing Through; the Fold with two walls and a Topple; Temper with
  two Chisels and a Swing Through;
- **among filler**: three cards drawn at random from the pool.

The "late" column is damage a turn over turns 4 to 6, and the share is the route's share of the health taken off foes.

| Deck | Random: won / its share | Greedy: won / lost / early / late / its share | Searching, beam 10: the same |
|---|---|---|---|
| Drive Home alone (the starter) | 5% / 34% | 87.5% / 28.8 / 51.5 / 40.3 / 39% | identical to greedy |
| Drive Home with partners | 5% / 34% | 92.5% / 29.9 / 58.7 / 53.3 / 50% | identical |
| Drive Home among filler | 2.5% / 17% | 87.5% / 31.5 / 48.5 / 53.4 / 30% | identical |
| Fold alone | 0% / 16% | 92.5% / 23.2 / 45.4 / 52.7 / 13% | identical |
| Fold with partners | 0% / 15% | 92.5% / 16.6 / 47.9 / 57.9 / **41%** | identical |
| Fold among filler | 5% / 30% | 87.5% / 28.8 / 46.4 / 57.5 / 11% | identical |
| Temper alone | 0% / 73% | 87.5% / 32.8 / 47.7 / 43.9 / 65% | identical |
| Temper with partners | 2.5% / 70% | 82.5% / 36.8 / 50.6 / 42.8 / 72% | identical |
| Temper among filler | 5% / 56% | 85.0% / 34.6 / 49.9 / 45.3 / 60% | identical |

- **The greedy and the searching player chose the same row in every turn of this population.** A turn here is one
  action (the row), and at beam 10 the search's extra depth adds nothing. The strong player of 12.2 (beam 60, ore
  priced) is the searching player that differs.
- **The wide searching player (beam 60) on the same 40 fights a deck** wins more with every deck's partners: Drive Home
  100% (90.0% alone, 90.0% among filler), the Fold 100% (90.0%, 92.5%), Temper 97.5% (87.5%, 90.0%). Its damage a turn
  over turns 4 to 6 with partners is 80.0, 58.1 and 99.3, against 52.3 for the starter. With partners it lost 20.0,
  12.0 and 13.8 health a fight, against 20.3 for the starter. Each route's share: Drive Home 55% with partners, 27%
  among filler; the Fold 41% and 13%; Temper's edges 90% and 70%.
- **Each scaler's share is highest with its partners and low among filler.** Drive Home 50% with partners against 30%
  among filler; the Fold 41% against 11%. Temper's share is the edges', which the starter is made of, so it reads high
  everywhere. The measure of 12.4 is the one that separates it.
- **Random play loses** with every deck, 0 to 5%. Arranging is what the routes ask.

## 13. What round 4 left, what this draft carries, and what it drops

| Round 4 (its result, `run/results/T3/r4/`) | Here | Why |
|---|---|---|
| Every rule of the course, the noise, the light, the draw, the first hand, the foes' sizes | Carried whole | LN48, LN50, LN71 |
| Drive Home counts every thing standing, n(n+1)/2 | Dropped: it counts Cairns, 1 + n(n+1)/2 | every route fed it (12.2); LN71 |
| Drive Home is no edge | Carried | Temper must not feed it |
| The leaf's term for Drive Home's count (`DRIVE_TERM`, a quarter) | Carried, reading Cairns | it is the player, not a rule |
| Temper and the Fold grow one a Work | Dropped: each counts its kind | LN44: a lasting effect that grows by itself is the fault |
| The opening choice left to "keepsakes" | Changed: the three routes' seeds | each route reachable in every run |
| The meadow's sizes (`FELL_SIZE`) | Carried unchanged | the bare starter clears Act 1 in 100% of runs |
| LN52's first hand | Carried as built (two built things) | A2's (LN66) |

## 14. Decided in this seat

Each choice can be undone. The switch for each is named in 12.1.

| Choice | The alternative | The evidence | How to overrule |
|---|---|---|---|
| Drive Home counts Cairns, 1 + n(n+1)/2 | (n+1)(n+2)/2, so 3M with the starter's Cairn | the bare starter at 15% against 61%; Drive Home's free part halved; the route at 77% either way | `driveShape` tri |
| The Fold counts drystone walls; the first one pays nothing (F 32) | the first pays (34% of runs) | the measure reads the paying shape self-starting (alone 4.34) | `foldFirstPays` true |
| Temper counts the Chisels laid to its right (×3) | Hones; every edge to its right | Hones lost every run form (0 to 14%); every edge feeds on the starter | `temperGrows` |
| Light the Room and Struck Lode left as they stand | the same treatment (lights shining; ore dug) | LN71 | a round on them |
| The opening choice is the three routes' seeds | keepsakes (A3's list) | rare spikes otherwise never reach a run | story 6.2's three things |
| The run's map shape (11 rows, widths 3 to 4, six stop kinds) | the lead board as built | the story's run is a cross-section dug downward (story 6.1, LN46) | A1's |
| No change to the meadow's sizes | resize the meadow | Act 1 100% for the bare starter | `FELL_SIZE` |

## 15. Open, worst first

1. **The mason and the Temper routes win less than as built** (17.0% and 22.0% against 47.5% and 62.0%), and the cairn
   stack wins 73.5%. As built they won with Drive Home riding them. The levers measured are the Fold's first step (34%
   if it pays, but then it starts by itself) and the opening seed. The levers not measured are a Temper that reads
   Chisels laid anywhere in the Work, larger steps, and a pool that offers the walls and Chisels these routes need
   (A3).
2. **Light the Room and Struck Lode still start by themselves** (LN71 left them). The treatment for each is one line
   (3.5).
3. **Temper reads dead by the routes measure** while it wins runs with its Chisels. It is either the lab's pilot or the
   tool's shortlist; not found.
4. **The Fold's filler reading is at the line** (2.27, interval to 2.55) at the tool's own seed. Seeds 1 to 12 were not
   read.
5. **The forge list decides the strong player's runs more than any rule here** (12.1): from 33.5% to 60.5% for the bare
   starter as built. This goes to A2 (LN56).
6. **The mason's Act 1** is 73.5% cleared: the Fold pays nothing until a second drystone wall stands.
