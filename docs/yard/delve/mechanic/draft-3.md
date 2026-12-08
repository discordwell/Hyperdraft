# The face: draft-3 of delve's mechanic

Stage T3 (mechanic), round 1, draft-3, 2026-12-08. A blind draft: it owes nothing to the bench (LN10) and starts, as
LN19 asks, from material as the scarce thing. The game is *The Buried Sun* (`docs/yard/delve/story/synthesis.md`).
The throwaway simulation is `docs/yard/delve/mechanic/draft-3/sim.py`; its outputs sit beside it.

## On one page

- **What is scarce in a turn.** Stone come loose: the hand only cuts the face beside Wren, everything that strikes,
  holds or lights is made from what came loose this turn, and what is not made crumbles at the turn's end.
- **The turn.** Draw five tools. Cut the face with them, one cell at a time, where you choose; what you cut, and the
  loose stone that falls when you undercut it, lands in the heap. Make from the heap: blows, a drystone wall, a
  whetstone, a light, a prop, or ore packed for Keld. End the turn: the rest crumbles, and the enemies act.
- **There is no energy.** No card hits, blocks or draws. A card is a tool, and a tool cuts.
- **The face is the fight's quarry.** Four columns deep and three rows high, cut from Wren's side. Only a block with an
  open side can be cut. When the front column is gone, Wren steps in and a riper column comes in at the back.
- **The risk module is noise.** Falls, ringing ore and breached hollows are heard. Past each line, something is told
  coming, and it comes at the next turn's start. Noise never touches the face, the heap or what was dug.
- **Growth multiplies.** A turn strikes for (blocks loose) times (worth plus edge). Tools' bite raises the first,
  ripeness and whetstones the second. Three archetypes (edge, bite, wall), each with a spike that stays and fires every
  turn.
- **Size.** L, by the research's grid row; most of the L is the panel and its cell targets (section 10).
- **Measured** (section 13). 20 fights × 20 seeds × 4 players, on the dev pool and again on the confirm pool. The
  searching player wins 98% to 99%, greedy 78%, random 36%; the search won 81 to 84 paired fights greedy lost, and
  lost 1. A turn offers a median of 10 first cuts, and greedy's pick is the search's in 22% to 28% of turns. Power in
  elite and boss fights grows a median 2.3× to 2.4× from the first third to the last, and each archetype's spike lifts
  it (to 2.8× to 3.8× on the starter).

## 1. What is scarce, and why the turn is not a reference turn

What is scarce in a turn is stone come loose: the hand only cuts the face beside you, everything that strikes, holds
or lights is made from what came loose this turn, and what you do not make crumbles at the turn's end.

The reference game's turn spends a pool (energy) on cards against shown intents. Here the cards spend nothing and do
nothing to an enemy. The pool does not exist until you cut it out of the face, and its size and kind depend on where
you cut: which blocks have an open side now, which loose stone hangs over a cell you could open, which ore lies one cut
behind a slab you would rather not take. Research finding 2 says a turn reads as new when it changes what is scarce;
this one makes the scarce thing a place in the rock.

## 2. The face

The face is drawn in code as a cross-section of blocks beside Wren, in the row the style left free for the turn
(LN16 (4)), in the print's finish: each block a carved, inked face whose material reads at a glance (LN16 (1)).

**Shape.** Four columns deep (column 0 at Wren's side, column 3 deepest) and three rows high (row 0 the floor, row 2
the roof). Twelve cells, the research's fight-screen count (finding 12).

**Blocks, by act.** The kinds stay the same; their names and colours are the place's (story 5.2, 5.3).

| Kind | The Fell | The Salt | The Noon Hall | Holds or falls | Strikes for | Lays as wall |
|---|---|---|---|---|---|---|
| stone | slate | salt-block | gem-rock | holds | 1 + edge | 3 |
| loose | scree | brine crust | glass sand | falls when the cell under it opens | 1 + edge | 2 |
| ore | bluesilver | salt-iron | roots-metal | holds; rings when cut | 3, 4, 5 by act, + edge; riper columns more | does not lay |
| lampstone | lampstone | lampstone | lampstone | holds | 2 + edge | does not lay |
| hollow | a pocket in the slate | a pocket in the crust | a pocket in the gem-rock | breaks open when a side opens | — | — |

**Exposure.** A block can be cut when one of its four sides is open. Wren's side counts as open, so the front column is
always in reach. The roof above row 2 and the floor below row 0 are rock.

**Falls.** After a cut, loose stone with an open cell under it falls and comes loose into the heap, in a stated order:
columns front to back, rows upward, repeated until nothing moves. Hard blocks never fall. A fall is heard (section 5),
unless a prop stands in that column.

**Hollows.** A hollow whose side opens breaks open. Something asleep in it wakes and comes in at the next turn's start,
and acts the turn after (L117). It is heard.

**The advance.** When the front column has no block left, Wren steps into it: the face moves one column toward her, and
a new column comes in at the back. New columns are laid from the fight's seed, one riper than the last (more ore and
lampstone, ore worth one more every fourth column), and the next one is shown before it comes. The face never runs
out, so no fight ends because the stone did. Digging on is how a fight gets richer: the story's ripening (5.1), as a
rule.

**The heap.** What a cut takes and what falls lands in the heap. You make from it whenever you like during your turn.
At the turn's end, what is left crumbles.

**The seam.** Every face lays a seam: three ore blocks in one row, from column 2 into the first column to come. It is
the fight's optional objective, and it always pays: when all three seam blocks go home in the pack (section 4), Keld
gets them and a seam's bonus at the fight's end. A seam block rings twice as loud as other ore.

## 3. The hand: tools that cut

Five cards a turn, drawn from the deck, discarded at the turn's end. Every card is played on one exposed cell.

| Shape | What it takes | Each tier of the tool |
|---|---|---|
| Pick | the cell | one more block behind it in the same row |
| Wedge | the cell and the block behind it | one more behind |
| Bar | the cell, and every block above it in its column comes down (loose or not; heard) | one more block behind the cell |
| Chisel | one hard block, twice over (two of it in the heap) | one more copy |

**Tiers** are the material ladder Keld forges (story 5.3): slate (0), bluesilver (1), salt-iron (2), roots-metal (3).
A roots-metal tool cuts as salt-iron, and everything it takes comes loose twice over. That is the ladder's last jump
(research finding 11; the story's screen list, the founder's row 15).

**Riders** ride on a cut, and change what you make this turn: *Trowel* (stone lays one more wall), *Blade* (every
block you strike lands one more), *Hone* (a whetstone takes one stone, not two).

**Stays.** A spike card cuts, then stays beside Wren for the fight and fires at every turn's start (section 8).

**The starter** is ten cards: five Picks, two Wedges, a Bar, a Chisel and a Trowel, all slate.

## 4. Making: what the heap becomes

Any time during your turn, any number of times, from what is in the heap. No make asks for a list.

| Make | Takes | Does | Stands? |
|---|---|---|---|
| **Strike** (an edge) | any blocks | each lands its worth plus your edge on one enemy | no |
| **Drystone wall** | stone (3 each), loose (2 each) | wall: takes what is aimed at Wren, before her health | yes, until hit away |
| **Whetstone** | two stone | edge +1, from the next turn on | yes, for the fight |
| **Light** (lampstone) | one lampstone | the act's light (section 6) | Act 1 stands until spent |
| **Prop** | one stone | falls in its column are not heard | yes, for the fight |
| **Pack** | ore | goes home for Keld's forge; the seam pays when all of it is packed | — |
| **Temper** | two ore | a tool in your hand goes up a tier for the fight | the card, for the fight |

The **wall** is the chassis's Block under this world's word, and it does not clear at the turn's start. The research
flags "Block 5" as the wrong word in a world of blocks; here the wall is a thing you see built. A blow *over the wall*
(a wolf's leap, an eel up through the crust, a roof coming in) ignores it.

**Rival uses.** Every block in the heap has more than one use, and the uses pull against each other: a slate is a
blow now, a course of wall now, half a whetstone for every later turn, or a prop that quiets the next fall. Ore is the
best blow, or Keld's material for the run, or a better tool this fight. This is the craft reader's test for crafting
that is a decision (rival use, a cost in tempo, a value that depends on the state).

### The built things the story names (synthesis §13), placed

| Story's thing | Here | Made from |
|---|---|---|
| a drystone wall | the Drystone wall make: stands, takes what is aimed at Wren | stone and loose from the heap |
| lampstone | the Light make: set down, it does the act's light job (section 6) | a lampstone block |
| a pail of daylight | taken, never made: a Noonman who falls drops his pail into the pack. Uncovered in a fight, it turns everything the dark woke (risen stones, the Great Tor's hand, the Salt's sleepers) back to stone: each skips its next two moves. Spent. | Stowe's people |
| a whetstone | the Whetstone make: every block you strike lands one more, from the next turn | two stone |
| a prop | the Prop make: holds the roof, so falls in its column make no noise | one stone |

### What is made from what was found (between fights)

Ore and lampstone packed in fights, and what the layer's veins gave, go home in the pack (story 6.3). At the Hanging
House, Keld makes from them (story 6.2): **edges** from ore (new tools and tiers: a pick, a wedge, a bar, a chisel, one
tier up each time, roots-metal last); **lights** from lampstone (a *Lamp* card: cut, and set a light without a
lampstone in the heap); **props and walls** from slate (a *Trowel*, a *Prop* card: cut, and set a prop free). Every
making shows the card it makes before taking (L118). What a making costs, in numbers, is A3's.

The four things raised on the house (story 6.2) read on the face: the **lampstone lantern** shows two columns ahead
instead of one; the **larder** and **Tansy's shelves** stay the run's; the **workbench** lets Keld temper as well as
make, so one tool a visit starts the next fight a tier up.

## 5. The risk module: noise

The story's "noise billed later" (6.1), inside a fight. It is the `risk` role of the contract.

- **What it reads.** The face's public events of the turn: a fall not under a prop (1), ore cut (1; a seam block 2), a
  hollow broken open (2). The layer's noise (cells opened this act) sets where a fight's count starts, so a sweeper's
  fights tell their first arrival sooner.
- **What it does.** At the turn's end, for each line the count has passed, it tells an arrival: the act's night thing
  is shown waiting at the edge of the light. At the next turn's start the arrival comes in; it acts the turn after.
- **What it never does.** It writes none of the face's state: not the cells, the heap, the wall, the edge, the lights,
  the props or the seam's progress. It takes nothing dug. It bills only at a later turn's start (L62, DESIGN 6.1).
- **No clock.** No number is shown and nothing counts down. Arrivals come around a turn, with a tell (L75). The count
  moves only by what you cut.

## 6. Light and the dark, act by act

The story names what the dark does in each act (5.3); a lampstone set down answers it.

| Act | What the dark does | A lampstone set down |
|---|---|---|
| 1, the Fell | Night things walk at the edge of the light; an arrival's move cannot be read until it is lit | stands; the next arrival is turned back at the light's edge, and the light is spent |
| 2, the Salt | What the sun no longer lights wakes hungry | the thing it falls on goes back to sleep: it skips its next move |
| 3, the Noon Hall | Nothing casts a shadow, so no move shows | the thing it falls on gets its shadow back: its moves show for the fight |

A light is never a timer. Light is spent in every act, and lampstone in the heap is always also a blow.

## 7. Enemies and the face

The chassis's intents stay shown (L8), except where the act's dark hides them (section 6). Some moves reach the face.

- **The roof comes in** (the Ridge Stone, the Great Tor): the open cells of the front two columns fill with loose
  stone, and the blow comes down over the wall. The drifts you cut close, but the stone that filled them is loose: one
  undercut brings it all down.
- **Over the wall** (wolves leap, salt-eels come up through the crust, the serpent, the First Thing, Maren, Stowe):
  the blow ignores the wall. Each act has a kind that passes the turtle (research finding 9).
- **Calls** (the Noon Captain, Maren's second, the steward, Maren, Stowe) bring help that comes in at the next turn's
  start.
- **Mending** (cage-tenders) heals the largest thing in the room.
- **The pieces of the morning at the last fight** (story 7.4): *dew*, the tenders stop mending him; *song*, the
  household does not come to his side (his calls and noise's arrivals bring no one); *colour*, his moves show for the
  whole fight, as a lampstone would; *warmth*, his first blow lands on nothing.

## 8. Growth that multiplies, archetypes, spikes

A turn strikes for roughly **(blocks loose) × (worth + edge)**. Each factor has its own systems:

| Growth system | What grows | Where it comes from | Scope |
|---|---|---|---|
| **Bite** | blocks loose a turn | tool tiers from Keld's forge; tempering; bars and falls; Deep Drift | run and fight |
| **Ripeness** | worth a block | every advance brings a riper column: more ore and lampstone, ore worth up a step every fourth column | fight |
| **Edge** | what each struck block adds | whetstones, Blades, Strop | fight |
| **Wall** | a second damage channel | Rampart turns the standing wall into blows every turn | fight |
| The deck, keepsakes, the house | all of the above | rewards, Tansy, Keld, the boss's keepsakes | run |

Bite times (ripeness plus edge) is a product: twice the blocks, each landing twice as much, strike four times as
hard. The simulation shows the product in its power column (section 13).

**Archetypes, and one unconditional spike each.** A spike cuts like a pick, then stays beside Wren for the fight and
fires at every turn's start with no further act, adding to a scaling stat or a per-turn resource (DESIGN 5.5's
"spike in every deck").

| Archetype | Plays | Its spike | What the spike does every turn |
|---|---|---|---|
| **Edge** (Keld's line) | whetstones, Blades, Hone; strikes with ore | **Strop** | edge +1 |
| **Bite** (the digger's line) | wedges, bars, chisels, falls, props | **Deep Drift** | the deepest exposed blocks come loose into the heap: 1 the first turn, 2 the next, then 3, and on |
| **Wall** (the builder's line) | Trowels, walls, props | **Rampart** | the wall grows by 2, then 4, then 6; at each turn's end every enemy takes half the wall |

No spike has a condition or a cap. What restrains them is the turn they cost (a spike cut is a weaker cut) and what
the enemies bring as the fight runs on (noise).

## 9. The contract (DESIGN 6.1; design-generic A.2)

Two modules. `face` has the role `defining`; `noise` has the role `risk`. `secondWay` is not declared: a fight ends
when the room is beaten.

**`face`, defining.**

- **State** (plain JSON): the twelve cells (kind, worth, seam mark), the index of the next column, the advance count,
  the heap, the wall, the edge and the edge waiting for the next turn, the props by column, the standing lights, the
  turn's riders, the cards that stay, the seam cut and the seam packed.
- **init** lays the face from the encounter's data (`EncounterDef.mech.face`: the act's table of kinds, the seam's row,
  what the layer's cell was) on a key of the fight's seed, so the same seed lays the same face and the same columns to
  come.
- **legal**: a cut is `{ t: "mech", id: "face", payload: { card, cell } }` for each hand card and each cell it can cut
  (a chisel only hard blocks); a make is `{ payload: { make, n, target } }` for what the heap allows. `canPlay` says no
  card plays without a cell.
- **apply** cuts, settles (falls, breaches, the advance, in the stated order), and makes.
- **hooks**: `turnStart` (the waiting edge lands; Stays fire), `turnEnd` (the heap crumbles; riders clear),
  `enemyDefeated` (a Noonman's pail goes to the pack). A chassis arrival passes a hook that lets an Act 1 light turn it
  back.
- **won**: false. **progress**: the seam's blocks packed over its size; nothing an enemy does lowers it.
- **vocabulary**: operations cut (by shape), fall, breach, advance, strike, wall, whet, light, prop, pack, temper,
  fill (the roof's move); counts: the heap by kind, edge, wall, lights, props, the seam; conditions: exposed, loose,
  ripe. **rules**: one entry each (face.exposed, face.fall, face.advance, face.crumble, make.*, light.fell,
  light.salt, light.hall), each with its example.
- **observe**: the face, the next column, the heap, edge, wall, lights, props. Nothing hidden but columns beyond the
  next. **narrate**: the face as three rows of letters, front first; the heap as a list. **features** (the leaf's
  terms): worth in reach, worth one cut away, loose stone over an exposed cell, heap worth, edge, wall, lights, noise
  made this turn. **frameTags**: fall, advance, breach, seam, roof.

**`noise`, risk.** State: the count, the next line, the arrivals told. `turnEnd` reads the face's events of the turn;
`turnStart` bills: the told arrivals enter through the chassis's arrival. It writes none of the face's state and bills
only at a later turn's start (L62). The simulation keeps them apart the same way: `Noise` reads `St.ev` and calls the
chassis's `arrive`.

**What goes in `plan.ts`.** The mechanic's id `face`; the risk module `noise`; archetypes edge, bite, wall; growth
systems bite, ripeness, edge, wall-as-damage, the deck, keepsakes, the house; the spikes Strop, Deep Drift, Rampart;
promises: "the heap crumbles at the turn's end", "a fall comes loose into the heap", "a whetstone sets the edge from
the next turn", "noise bills at a later turn's start and takes nothing dug", "a light stands until it turns an arrival
back" (Act 1), "the seam pays when it is all packed", "the face never runs out".

## 10. What it costs the engine

Each part carries its size from `docs/yard/delve/research/engine-costs.md` §3.

| Part | The research's row | Size there | Why this size here |
|---|---|---|---|
| The face: twelve cells, exposure, falls, the advance, cell targets | A row or grid of places | Row M; grid **L** | A grid. It is a panel, not a stage: no figure stands on it, so the side-view stage stays, but plays gain a cell target (they aim only at enemies today, R55) and the search's branching becomes cards × exposed cells. The panel can share the run layer's cross-section, already a dig grid of blocks drawn in code (LN16 (1)). |
| The heap, made from and crumbled each turn; ore packed out | A resource gathered in a fight, spent in it or carried out | S to M; carried out M | Counters by kind in the module; the pack is the run's stock |
| The wall | — (it is not a structure) | S | Block that does not clear. Enemies never aim at it, so the structures row (M to L) is not needed |
| Edge, whetstones, props, riders, Stays | A card that stays in play (Habits) | S | Counters and statics in the module |
| Temper | Cards changed in a fight | M | An encounter overlay of a card's tier |
| Lights by act | Light that hides intents, per enemy | S to M | Act 1's turn-back is a hook on arrival; Act 2's sleep skips a move; Act 3 hides intents per enemy and lights one |
| Noise and its arrivals | Waves on a schedule, made by rule | S to M | A count and a generated arrival |
| The roof's fill | — | S | One op the module lends to intents |
| Keld's forge between fights | Cards made or changed between fights | M | The house's screen, already the run layer's |

**Total: L**, the face's grid. The bots: a hand of five on a dozen cells gave a median of 10 distinct first cuts in the
simulation (section 13), inside the range today's search already meets (plays at the root median 6, p90 13; research
finding 10), and the simulation's search used the same beam of 10.

## 11. The copy checks (research §2), a line each

1. **Slay the Spire's turn.** Not energy against intents: there is no energy, no card touches an enemy, and remove the
   face and no card does anything.
2. **Four Dollars' symbols.** No rule completes a typed list: cards carry no kind, every make takes any number of one
   property, and nothing fills across turns (the heap crumbles).
3. **Play or spend** (finding 1's softer risk). No card is spent for a kind; every card has one use, to cut.
4. **Backpack Hero** (slots acting on neighbours). No slots, no neighbour effects; a whetstone sets every blow, not the
   tool beside it.
5. **The founder's crafting grid, the cube's exposure rule.** No recipe shape; exposure is any open side in a side
   section, not the cube's top-plus-two-sides.
6. **Puzzle Quest** (falls on a grid). No match and no random refill: the next column is laid by the seed and shown
   before it comes; falls only bring stone loose to Wren.
7. **Deep Rock Galactic's board game** (a hit split between mining and fighting). The nearest neighbour; there a hit can
   strike, here no cut strikes, so the split happens in the heap.
8. **The bench (LN10), another yard sketch.** Cards never stand in the face; nothing costs width, and order does not
   fire anything.

## 12. A whole fight, turn by turn

*The Ridge Stone*, Act 1's elite (75 health), played by the searching player with the Act 1 deck (the starter and one
Blade), on the dev pool's seed 1000059. The face is printed roof first, then the middle row, then the floor; the left
column is the front, beside Wren. S slate, L scree (loose), a number bluesilver ore of that worth, `*` a seam block, G
lampstone, H a hollow, `.` open. Every step below is what `python3 sim.py --example` prints
(`draft-3/example.txt`).

**Turn 1.** Wren 70, no wall, edge 1. The Ridge Stone shows *the roof comes in, 6*. Hand: Pick ×2, Pick with Blade,
Pick with Trowel, Wedge.

```
L S S  L
3 S 3* 3*
S S S  L
```

- Wedge on the front floor: two slates (the front one and the one behind).
- Pick on the front middle: the ore comes out and the scree over it falls. The front column is empty, so Wren steps
  in and a new column comes in at the back, carrying the seam's third block.
- Pick on the next floor slate; Pick with Blade on a floor scree.
- Pick with Trowel on the seam block in the middle row: its scree falls too.
- The heap: three slate, three scree, one ore, one seam ore. **Made:** a whetstone (two slate), the seam ore packed,
  and a strike of the rest: five blocks worth 7, each landing one more for the edge and one more for the Blade: 17.
  The Ridge Stone is at 58.
- The roof comes in over the wall: Wren 64. The open floor cells of the front two columns fill with scree. The fall
  and the rings brought the noise past its first line: a wolf is told at the edge of the light.

**Turn 2.** Edge 2 (the whetstone set). The wolf comes in and will act next turn. The Ridge Stone shows *attack 15*.
Hand: Bar, Chisel, Pick ×2, Wedge.

```
S S  . S
S 3* . 3*
L L  . S
```

- Chisel the seam block in the middle row: it comes out twice over, the seam block and a second ore.
- Bar the back floor slate: everything above it comes down, the last seam block and a slate.
- Wedge the two scree the roof left; Pick the front middle and roof slates. Wren steps in again.
- **Made:** a second whetstone; both seam blocks packed, so the whole seam goes home to Keld; a strike of five blocks
  for 17, which kills the wolf before it acts (14) and puts 3 on the Ridge Stone.
- No wall: the Ridge Stone lands 15. Wren 49. Ore rang twice as loud for the seam, but the count did not pass its next
  line.

**Turn 3.** Edge 3. The Ridge Stone (55) shows *attack 12*. Hand: Bar, Pick ×3, Wedge. The front of the face is dug
out:

```
S . . S
. . . S
. . . L
```

- Pick the last front slate: three empty columns, so Wren steps three columns in. The new rock is riper: ore worth 4
  and 5, and a lampstone.
- Bar the front floor scree: the two slates above come down. Wren steps in again.
- Wedge the 4 ore and the slate behind it; Pick the 5 ore (its scree falls); Pick the lampstone.
- **Made:** a drystone wall of four slate (12), against the shown 12; a strike of five blocks worth 13 at edge 3: 28.
  The Ridge Stone is at 27.
- The blow lands on the wall and takes it down. Wren 49. Noise passes its next line: another wolf is told.

**Turn 4.** The Ridge Stone (27) shows *the roof comes in, 6*; a wolf comes in. Hand: Chisel, Pick, Pick with Blade,
Pick with Trowel, Wedge.

- Chisel a slate (two in the heap), Wedge two roof slates, Pick a floor slate (Wren steps three columns in again),
  Pick with Blade a slate (the scree above falls), Pick with Trowel a roof slate.
- **Made:** a strike of eight blocks at edge 3 plus the Blade: 40. The Ridge Stone falls before the roof comes in;
  the wolf is left at 1.

**Turn 5.** The first cut steps Wren into a column whose floor is a hollow; it breaks open and something wakes in it.
One blow ends the wolf, and the fight. (The planner spent the stone left over on a wall, a prop and a light.)

**The fight in numbers.** Five turns, 21 health lost. Strikes of 17, 17, 28, 40 as two whetstones set and the face grew
riper. The whole seam went home. Two arrivals came; one more was told and never came. Wren stepped in twelve times.

## 13. The simulation

`docs/yard/delve/mechanic/draft-3/sim.py`, Python 3, one process. `python3 sim.py --pool dev` prints the report;
`--pool confirm` reruns it on the other pool; `--example` prints section 12. Outputs: `results-dev.json`,
`results-confirm.json`, `example.txt`.

**Population.** 20 fights from the story (Act 1: six hallway fights, the Ridge Stone, the Great Tor; Act 2: four, the
Salt Serpent, Maren; Act 3: three, the First Thing, Stowe's Steward, Aldous Stowe), each played on 20 seeds by 4
players: 1,600 fights on the yard's dev pool (seeds 1000003 to 1000136, the first 20 of `packages/sim/src/seeds.ts`),
then 1,600 more on the confirm pool's first 20 (2000003 to 2000136). Every fight starts at 70 health with its act's
fixed deck: Act 1 the starter and a Blade; Act 2 bluesilver tools; Act 3 salt-iron tools and one roots-metal pick. The
same fight and seed lay the same face, deal the same shuffles and start the enemies at the same place in their
patterns for every player. Draft numbers throughout. About 110 seconds a pool on this machine.

**Players.**

- **random**: a random card on a random exposed cell; a random make; random targets.
- **greedy**: each card, in hand order, on the cell that brings the most worth loose now; makes: wall what is shown
  coming, strike the rest, kill first. It builds nothing that pays only later (no whetstone, prop or pack).
- **one-ply**: each card, in hand order, on the cell with the best value after that one cut, counting the face left
  behind; makes weighed in full against the enemy turn.
- **search**: a beam of 10 (today's search keeps the same beam) over the whole turn: every order of the hand's cards,
  every exposed cell, stopping anywhere; each line ends in its best make, weighed against the enemy turn and the face
  left behind.

**Results** (dev pool / confirm pool where two figures are given; dev alone where one).

| Measure | random | greedy | one-ply | search |
|---|---|---|---|---|
| Won, of 400 fights | 36.0% / 35.7% | 78.2% / 78.0% | 94.3% / 95.3% | **98.3% / 98.8%** |
| Won: hallway, elite, boss | 47, 24, 5% | 93, 56, 43% | 100, 94, 70% | 100, 100, 88% |
| Turns to win, median: hallway, elite, boss | 7, 8, 11 | 7, 10, 13 | 3, 5, 6 | 3, 4, 6 |
| Health lost of 70, median | 70 / 70 | 29.5 / 34 | 22 / 23 | **14 / 14** |
| Growth in elite and boss fights: a turn's power over the last third against the first third, median | 2.16 / 2.18 | 1.53 / 1.43 | 2.49 / 2.44 | 2.41 / 2.34 |
| Elite and boss fights whose growth is 2× or more | 59% / 61% | 19% / 16% | 74% / 74% | 77% / 66% |
| The best turn's power over the act's median enemy health, median | 2.35 / 2.39 | 1.80 / 1.85 | 2.25 / 2.25 | 2.51 / 2.40 |
| Whetstones a fight | 5.9 | 0 | 3.8 | 3.8 |
| Arrivals billed a fight | 2.2 | 4.4 | 1.9 | 2.1 |
| Seam packed whole | 36% | 0% | 7% | 9% |

*Power* is what the heap would strike for if all of it were struck, plus Rampart's blows: the engine, not the
allocation. A fight's last turn strikes only what is left, so damage dealt reads lower at the end; on damage dealt the
search's growth is 2.46 / 2.47.

**Paired, the same fight and seed.** The search won where greedy lost in 81 (dev) and 84 (confirm) of 400 fights;
greedy won where the search lost in 1 and 1. The search lost a median 10 and 8 less health.

**Does a turn hold a choice?** Over the search's 1,090 / 1,098 turns: a median of 10 distinct first cuts (cards that
differ, times cells); the search's first cut was the one greedy would take in 22% / 28% of turns; the best line beat
the best line that starts with any other cut by under 5% in 17% / 15% of turns, and by a median 31% / 35%. The search
made, by share of its turns: strike 99.7%, whetstone 47%, wall 15%, light 14%, pack 14%, prop 7% (greedy: strike 99%,
wall 85%, light 50%).

**Does a spike go off?** The searching player on Act 1's elite and boss, 20 seeds each (40 fights an arm), with the
starter alone (five Picks, two Wedges, a Bar, a Chisel, a Trowel) and with the starter plus one spike:

| Arm | Growth, median | Fights at 2× or more | Best turn's power | Turns to win | Health lost |
|---|---|---|---|---|---|
| starter alone | 2.46 / 2.30 | 73% / 73% | 3.12 / 3.10 | 5 / 5 | 33 / 28.5 |
| + Strop (edge) | 3.68 / 2.85 | 95% / 95% | 3.92 / 3.67 | 4 / 4 | 30.5 / 22 |
| + Deep Drift (bite) | 3.79 / 3.51 | 95% / 98% | 4.03 / 4.32 | 4 / 4 | 29.5 / 27 |
| + Rampart (wall) | 2.98 / 2.76 | 80% / 78% | 3.40 / 3.45 | 5 / 5 | 31.5 / 26.5 |

With each act's own deck on all seven elites and bosses (140 fights an arm), growth goes from 2.41 / 2.34 alone to
2.94 / 2.73 with Strop, 3.22 / 2.98 with Deep Drift and 2.59 / 2.48 with Rampart. The growth line a spike must clear
is set from controls that are not run yet (`bold.spike-proved` in `yard/harness/targets.ts` waits on Z2), so this
draft claims the lift, not a pass.

**What the numbers say.**

- The searching player beats greedy by a clear margin: about 20 points of wins, 81 to 84 fights won where greedy lost,
  1 the other way, and half the health lost. Greedy loses most of Acts 2 and 3's elites and bosses because it never
  invests: no whetstone, so no growth (1.4 to 1.5).
- One-ply sits near the search on wins. Most of the lift over greedy comes from weighing the makes (whetstones,
  walls against the forecast, packing). The order of the cuts adds the rest: 8 points of health lost and 18 points of
  boss wins.
- Every spike lifts growth on both pools. Deep Drift and Strop lift it most; Rampart least on this measure, because
  its blows come from a wall the expert rarely lays (open, below).
- The expert walls on 15% of its turns. Health is not carried between fights here, so racing pays; whether the wall
  earns its place is a T5 measure (section 15).

**What the simulation leaves out.** Tempering; pails of daylight; hidden intents (Act 1's unlit arrivals, Act 3's
glare: Act 3's light is modelled as its target landing 30% less, since the sim's players see every intent); the
pieces of the morning; keepsakes; health carried across fights; the run layer and the house. Sleepers and noise bring
the act's one night thing (a wolf, an eel, one of the household).

**What the simulation changed in the design while it was written.**

1. An edge that multiplied the heap's whole worth ended Act 1 fights in one or two turns, and the random player won
   19 of 20. The edge now adds to each struck block.
2. A whetstone that set the edge at once made whetting on turn one the only play. It now sets the edge from the next
   turn on.
3. A seam that paid when cut was completed in 99% to 100% of fights by every player, random included: no choice. It
   now pays when all of it goes home in the pack. The search packs it whole in 9% of fights: 15% of hallways, no boss.
4. The planner never spent a lampstone on Act 1's light mid-fight until the light was valued at the arrival it turns
   back; it now turns back 0.1 arrivals a fight over all acts (only Act 1's light turns arrivals back).

## 14. How it sits in the run

- **The layer's cell is the fight's face.** Wren digs a cell of the act's cross-section (story 6.1); the fight in it is
  fought against that cell's rock. A vein cell lays a richer face and a longer seam; plain ground a poorer one.
- **The layer's noise starts the fight's count.** A sweeper's fights tell their first arrival sooner; a diver's start
  quiet. The fight's own noise bills inside the fight.
- **The pack** carries ore and lampstone out of fights and the layer, to Keld (story 6.2, 6.3). Nothing in the pack is
  ever lost (L62).
- **The house's raised things** read on the face (section 4).
- **The kit's jobs at the last fight** take one thing each off Stowe's side (section 7; story 7.4).
- **Rests.** Rest is the house's bunk and costs food (story 6.2); the face asks nothing more of it.

## 15. Forks left for T5

| Fork | Measure, and direction, named before measuring |
|---|---|
| Does the wall earn its place? | With health carried over an act: the share of the expert's turns that lay wall; it should rise above the simulation's figure once health is scarce across fights |
| The seam's pay | The share of fights in which the expert packs the whole seam; a middle share (packed when safe, struck when not) is the aim |
| Ripeness against lingering | Whether a turtle (wall up, dig on) gains more from riper columns than noise costs it; noise should win in boss fights |
| Temper in the turn | The share of turns with two ore in the heap and a tool in hand that temper; above zero, or the make is cut |

## 16. Decided in this seat

Each choice can be undone; the last column says how.

| Choice | Alternative | Why this one | How to overrule it |
|---|---|---|---|
| No energy: the hand only cuts, and every effect is made from the heap | Energy kept, with cutting as a layer | Copy check 1: energy against intents as the main choice is the reference turn (research finding 2) | Give cards a strike or wall face of their own |
| The heap crumbles at the turn's end | Some of it carries | It is what makes the turn's stone scarce (LN19's "making takes it") | A keepsake or house thing that carries N blocks |
| An edge adds to each struck block, and a whetstone sets it from the next turn | An edge that multiplies the heap; a whetstone at once | The sim's first passes: fights ended in one or two turns, random won 19 of 20, and turn-one whetting was the only play (§13) | Change the make's rule; rerun the sim |
| The seam pays only when all of it is packed | It pays when cut | Paid on cutting, every player completed it in 99% to 100% of fights (§13) | Pay on cutting; then lay the seam off the face's natural path |
| The wall is Block that stands across turns, with a kind that passes it in every act | Block that clears; a structure with health | The story's drystone wall stands; standing Block is S where a structure is M to L (§10) | Clear it at the turn's start |
| The face never runs out (the advance) | A fixed face that runs dry | A face that runs dry is a clock (L75); the advance carries ripeness | Fix the face's size and cut the advance |
| Three archetypes, with light a verb of every deck | A fourth, a light archetype | Light's job changes by act (§6), so a light deck would be uneven across acts | Add a lamp archetype with a spike that sets a light each turn |
| In-fight noise bills in the fight; the layer's noise only sets where the count starts | Fight noise added to the act's count | The cheapest form that keeps "greed costs later" inside one fight (L62) | Add the fight's noise to the act's count |
| `secondWay` not declared | The seam as a second way through | The seam is an objective that pays, not a win | Declare it, with the ways-through gate |
| The sim and its outputs sit in `docs/yard/delve/mechanic/draft-3/` | The scratchpad | The judges rerun it from the lane | Move the folder |

