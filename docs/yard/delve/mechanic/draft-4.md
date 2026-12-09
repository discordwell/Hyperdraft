# Ground: holding the room

Stage T3 (mechanic) of *The Buried Sun* (working id `delve`), round 1, draft-4. LN19 gave this draft its starting
point: what is scarce is ground, a small field of cells between Wren and what comes, where placed blocks and light
decide where it can come from and what her cards reach. The draft keeps that starting point. Section 11 says what it
changed on the way and why.

The throwaway simulation is `draft-4/sim.py` beside this file (standard library, one process, about 35 seconds).
In `draft-4/`, `python3 sim.py` writes `results.json`, and `python3 sim.py --trace "The Frozen Spring" --deck example
--seed 0` replays section 5's fight. Every number in this file is the simulation's, at draft numbers, with its population.

## 1. What is scarce in a turn

**Ground: the free paces of floor between Wren and the nearest thing that has come out of the dark, because every
card she plays is set down on a pace of its own, every block she raises keeps its pace for the fight, and every
creature that comes closer takes the paces behind it.**

There is no energy. A turn's budget is the floor Wren holds, and both sides change it inside the turn: a kill or a
shove opens ground for the next card, a wall holds the line but keeps its pace, a creature that drops through a seam
behind the line takes it away.

## 2. The turn, in one paragraph

Every fight is a room seen from the side: Wren stands at the back, at the mouth of her own tunnel, and four paces of
floor run from her to the mouth of the dark. She draws five cards and sets them down one at a time, each on a free
pace of her ground, and each acts from where it is set: a pick strikes the nearest creature in front of it, a chisel
thrown from far back hits harder for every open pace it crosses, a wall or a lampstone stays on its pace. When she
ends the turn, the dark moves: each creature steps toward her until something is in its reach, then strikes the first
thing standing in front of it, a block or Wren. Arrivals come in at the mouth or up through seams in the roof and
floor, wherever the dark still touches the room. Light shuts the seams it falls on and, on the Fell, no night thing
steps into it. So the decision of a turn is a line: which cards, on which paces, in what order, given that each kill
moves the line and each block holds it.

## 3. The rules

These are the rules the simulation plays. Numbers in brackets are draft numbers for A3 and A4.

### 3.1 The room

- A fight's room is a row of paces numbered from Wren's (pace 0) to the last (pace 4 in Act 1). Past the last pace is
  the mouth: the dark the fight's arrivals come out of.
- A pace holds at most one thing that stands: a creature or a block. Wren's pace holds only Wren.
- Some paces have a seam in the roof or the floor, named by the fight. A seam is a way in.
- A fight may have a vein in its roof over one pace: bluesilver ore, slate or lampstone.
- The room is drawn on the side-view stage the client has: each pace is a spot on the picture (`Mark`), and the
  blocks are drawn in code as the packet's stacked blocks.

### 3.2 Ground

- **Wren's ground is every pace from hers up to the nearest creature, not including it.** With no creature in the
  room, her ground is the whole room.
- A pace of her ground is **free** if no block stands on it and no card has been set on it this turn.
- Ground changes inside a turn. Kill the nearest creature and the ground runs on to the next one. Shove it back and the
  pace it left is free.

### 3.3 Setting cards

- Wren sets a card on a free pace of her ground. That is the card's whole cost. A pace takes one card a turn, her own
  pace included.
- The card acts from its pace when it is set, and goes to the discard at the turn's end. A block's card stays with its
  block; it goes to the discard when the block breaks.
- What she does not set is discarded at the turn's end. She draws five at each turn's start [5].
- Nothing is built on the last pace, the mouth's lip: the dark keeps its way in.

### 3.4 Tools and what they reach

- **Pick** [6]: strikes the nearest creature in front of its pace, at any distance. Wren strikes over her own walls
  (the Fell's fold walls are waist-high).
- **Maul** [12]: strikes only a creature on the very next pace.
- **Twin Pick** [4, twice].
- **Chisel**, thrown [3, +2 for each free pace it crosses]: set it far back and first, before other cards fill the
  paces it would cross.
- **Lob** [8]: over the nearest creature, to the one behind it.
- **Shove** [2]: set on the pace right in front of a creature, it pushes that creature one pace back. If the pace behind
  is taken, or is past the last pace, the creature takes 3 more instead.
- **Guard** [5]: the chassis's Block, renamed because "block" is this world's word for a block. It takes the next
  strikes on Wren until her next turn.
- **Edge** (a status): +1 to every tool strike for each point. **Whetstone**: a tool set on a pace next to a whetstone
  strikes for 3 more.

### 3.5 Blocks: the built things of a fight

Every built thing is a block set on a pace. A creature cannot pass a block: it strikes the block until it breaks.

| Block | Made from | Health | What it does |
|---|---|---|---|
| **Drystone wall** | slate, salt-block | [8 slate, 14 drystone] | Holds its pace. Has **cut** [1, 2]: a creature that strikes it takes that much. Wren strikes over it. **Topple**, set on the pace behind it, drops it on the pace in front: the creature there takes the wall's health, and the wall is gone. |
| **Lampstone** | lampstone | [3, bright 5] | Lights its pace and the pace each side [one; bright two]. Light does what the act says (3.6). |
| **Whetstone** | slate, quartz | [3] | A tool set next to it strikes for [3] more. |
| **Prop** | slate | [9] | A slate block on a slate post. Holds a pace; shuts a seam above or below it. |
| **Pail of daylight** | taken from Stowe's people, never made | — | Not a block: set on a pace and spent. Every night thing within two paces takes [12] (the Great Tor twice that); anything else [4]. A Noonman drops his pail when he falls. |

Light passes a drystone wall (it is laid without mortar). Light does not stop Wren's strikes and walls do not stop
light.

### 3.6 Light, act by act

The splinter lights Wren's pace and the next. A lampstone adds its own light.

| Act | The dark does | Light does |
|---|---|---|
| 1, the Fell | Night things (risen stones, thawers, the Ridge Stone, the Great Tor) come at the edge of the light, and what stands past the light shows its strike as `?` | No night thing steps into a lit pace. No arrival comes in through a lit seam. Animals (wolves, bears, gnawers) and Stowe's men walk into light. |
| 2, the Salt | The old sea's things wake in the dark | What the light falls on goes still: no creature steps into a lit pace. No arrival comes in through a lit seam. |
| 3, the Noon Hall | The glare: nothing casts a shadow, so every strike shows as `?` and a wall gives no cover from Stowe | Only a lampstone's coloured light shows a strike. Light shuts no seam; only a block does. The kit's colour gives the shadows back (3.10). |

**Daylight's reach** is every lit pace and one pace past the light's edge, toward the mouth: where the night things
stand looking in. **Stone** (a status) is what daylight does there: a creature with Stone takes that much at the start
of every dark's turn, and Stone does not fade. **Gleam** puts [3] Stone on everything in daylight's reach.

### 3.7 The dark's turn

1. Each creature with Stone takes its Stone.
2. Each creature acts, nearest to Wren first. With nothing in its reach, it steps toward Wren as far as its speed
   allows [1 pace; wolves and eels 2], into free floor it may enter. Then, if something is in its reach, it strikes
   the first standing thing in front of it: a block, or Wren. Other creatures do not stop a strike. Reach is [1] for
   most, [2] for risen stones, the Ridge Stone and the household, [3] for thawers; the Great Tor and Stowe strike the first standing
   thing at any distance. A gnawer and the Ridge Stone strike blocks for double.
3. Arrivals come in. Each shows its strike and acts at the next dark's turn, not this one (L117).

**Ways in.** An arrival comes in at its own opening if that way is open: the mouth puts it on the last pace; a seam
puts it on the seam's pace, if that pace is free and, in Acts 1 and 2, unlit. If its way is shut, the dark finds
another: the mouth, then the open seam nearest the mouth. With every way shut it waits in the mouth and tries again at
the next dark's turn.

**The press.** When the mouth's pace is taken, a crowd in the mouth pushes the file in front of it one pace toward
Wren, if the pace ahead of the file is open floor. Light does not stop a press: the crowd behind does not care. A block
stops it, and nothing is pushed into the pace beside Wren. Nothing pushes what fills the throat (an immobile boss).

**No clock (L75).** Each fight's arrivals are a written plan, as Inscryption writes its turn plans (siege R84): who
comes, from where, around which turn. A planned turn moves by one either way by the seed, so no rule fires on an
announced turn. The tell is the arrival strip, the turn before. Nothing counts down on screen. The night is the run's
(story 5.3), not a fight's.

### 3.8 The fight's vein: digging, and the noise (the risk module)

- A tool set on the vein's pace may dig the vein instead of striking. That is the fight's optional step, and it always
  pays at once (B 5.14): slate gives a Slate Wall card into the hand now, lampstone gives a Lampstone card now,
  bluesilver goes to the pack for Keld.
- The dug vein leaves the roof open over that pace: a new way in.
- Its ringing is **noise**: an arrival of the fight's noise kind (a risen stone on the Fell, a wolf in the folds, an
  eel in the Salt) is billed around two turns later, with its tell the turn before.
- **The run layer's noise** is the same module. Each cell Wren opens in an act's layer (story 6.1) adds to one count
  for the act; at each later fight's start the count adds arrivals to the plan, at the mouth, around the middle of the
  fight, each with its tell. The count starts again at each seam.
- The noise module writes only the chassis's arrival plan (`WaveDef`s). It never reads or writes a pace, a block, the
  light or the ground, and it never takes the haul. It bills at a later turn's start. That holds L62 by structure
  (DESIGN 6.1).

### 3.9 How a fight ends

A fight is won when its plan is spent, the mouth is empty, nothing billed is still to come and the room is clear; a
boss fight when the boss falls. It is lost when Wren's health reaches 0. **`secondWay` is false**: holding ground is how
Wren fights, not a second way through. A sealed room would be a turtle that wins by itself (research finding 9).

### 3.10 The last fight and the kit

Stowe stands before the cage on the last pace and strikes the first standing thing at any distance. A cage-tender
stands at the cage beside him, never leaves it, and mends him [8 a turn]. The household comes to the glare [every second turn] through a roof seam.
Each piece of the morning takes one of these off his side (story 7.4):

| Piece | Takes off Stowe's side |
|---|---|
| door (the pin, every run) | why the fight can end |
| dew | the tenders' mending |
| song | the household coming to his side |
| colour | the glare: strikes show, Wren's light works as in any place, and a wall covers her again |
| warmth | his first heavy blow [15 or more], once |

## 4. What the engine must carry

Sizes and rows are engine-costs §3's. S is under about 300 changed lines, M 300 to 1,500, L more.

| Part | engine-costs row | Size | What it needs |
|---|---|---|---|
| The room, ground, setting a card on a pace | A row of places where things are put and stay | **M** | The module's state (paces, what stands where, seams, the vein); a play whose target is a pace (`play.target` is an enemy uid or null today); selectors "this pace", "the next pace", "nearest creature in front"; a count of free paces. The side-view stage already stands things at `Mark`s. |
| Creatures with a pace, stepping | (the same row; movement is not costed there) | **M** | Each enemy's pace in module state, keyed by uid; a step intent beside the chassis's attack; the stage moves a figure to a `Mark` as it moves the hero today. |
| Blocks with health that take strikes | Structures with their own health, in a fight | **M to L** | Blocks live in the module, so `UnitRef` does not grow; but an enemy's strike must land on a block (`attack` always hits the player today), cut must answer it, and the forecast and Tier 0's fold must show both. That is the L part. |
| Light that hides a strike, per creature | Light that hides intents (per enemy) | **S to M** | A per-enemy hidden flag read where the five sites read `hideIntents` today, set from the module's light. |
| Arrivals at an opening, the press | Waves on a schedule | **S to M** | `WaveDef`s exist; the module chooses the pace an arrival enters and runs the press. |
| Noise (the risk module) | A resource gathered in a fight | **S to M** | A counter, and arrivals added to the plan at a later turn's start. |
| Cards made in the fight (a dug vein's slate or lampstone) | Cards made in a fight | **S** | `addCard` is allowed on cards. |

**In all: L** (the sum lands at about 2,500 to 3,500 changed lines, at the rows' middles), most of it the room and the
blocks as strike targets. It needs X4's contract and X3's word table (Guard for Block, the statuses' names), as every
T3 draft does.

**What it costs the search, measured.** The simulation's searching player is a model of the chassis's T2: one turn,
a beam of 10, every prefix scored after playing the dark's turn out, hidden strikes at their mean. Over 3,337 of its
decisions (4 decks, 19 fights, dev seeds 0 to 4), plays at the root ran median 6, p90 9, highest 18; leaves valued a
decision ran median 24, p90 61, highest 159; and beam 10's best line was worse than beam 50's in 1.9% of decisions.
The first game's own probe, on its own turns, measured median 6 and p90 13 plays at the root, median 47 and p90 159
leaves, and 8.8% worse (research finding 12). A room of five paces keeps the search where it is today; a grid would
not.

### 4.1 The contract (DESIGN 6.1, G A.2)

| Member | Ground (`defining`) | Noise (`risk`) |
|---|---|---|
| `init` | The fight's room: its length, seams, vein; creatures' paces from the plan's first arrivals. | The act's count, and the arrivals it adds to this fight's plan. |
| `legal` | Every (card, free pace) pair whose card acts from there, and a tool on the vein's pace to dig. | — (it has no action) |
| `apply` | Resolves the card from its pace: strike the nearest creature, throw, shove, topple, set a block, gleam, dig. | — |
| `hooks` | `turnStart`: the spikes (Edge, Course, Ripening). `turnEnd`: free the paces. `enemyDefeated`: the ground runs on; a Noonman's pail. Needs one hook the contract does not list yet: the enemy's turn, to step creatures and land strikes on blocks. | `turnStart`: bill what is due. |
| `won` | Always false (`secondWay: false`). | false |
| `progress` | Arrivals beaten over arrivals planned: it never falls. | 0 |
| `vocabulary` | Ops: set block, strike nearest, throw, shove, topple, gleam, dig. Selectors: this pace, next pace, nearest creature, daylight's reach. Counts: free paces, walls, lit paces. Conditions: in the light, cornered (ground of one). | Op: bill an arrival. |
| `observe` | The room: each pace's contents, seams, the vein, the light, free ground, each creature's strike or `?`. | The tell only (the count shows no number). |
| `narrate` | One line a room: `Wren · · lamp · stone 24 (?) · mouth`. | "Your pick rings on it." |
| `features` | Free ground, distance to the nearest creature, walls' health and cut, lit paces, creatures in daylight's reach, open seams, Edge, Course, Stone. | Billed arrivals to come. |
| `frameTags` | cornered, seam-open, press, dug, toppled. | billed |

The risk module writes none of the defining module's state or limits (L62): it only adds `WaveDef`s, which the
chassis owns and the ground module places.

## 5. An example fight, turn by turn

*The Frozen Spring* (Act 1, day 7): "The Fell's spring, frozen to the bottom, and things moving in it." The room runs
from pace 0 to pace 4, with floor seams at paces 2 and 3 and a lampstone vein in the roof at pace 3. Wren has 60
health and a deck of 12: the starter (4 Pick, 3 Guard, Shove, Slate Wall, Lampstone) with a Chisel and a Drystone
Wall from earlier fights. Two kinds of creature: the **thawer**, a night thing of the ice (26 health, strikes 10 at reach
3), and the **gnawer**, an animal (16 health, strikes 10 at reach 1, double on blocks). This is the searching player's
fight on seed 0; the plan for this seed brings a second thawer around turn 4 and a second gnawer around turn 5.

| Turn | The room at the turn's start (Wren on 0) | Ground | What Wren sets, and why | The dark's turn | Health |
|---|---|---|---|---|---|
| 1 | gnawer 16 on 2 (through its seam), thawer 26 on 4 (unlit: `?`) | 0, 1 | Slate Wall on 1, to hold the gnawer off. Pick from 0: gnawer 10. | The gnawer gnaws the wall down (double on blocks) and takes its cut: 9. With the wall gone the thawer steps to 3, has Wren in reach, and strikes her for 10. | 50 |
| 2 | gnawer 9 on 2, thawer 26 on 3 | 0, 1 | Pick from 0 and Pick from 1 kill the gnawer: the ground runs on to pace 2. Shove from 2 pushes the thawer back to 4 (24): pace 3 is free. Drystone Wall on 3. Four cards, because each kill and shove opened the next pace. | The thawer strikes the wall (4 left) and takes its cut (22). | 50 |
| 3 | thawer 22 on 4, wall 4 on 3 | 0, 1, 2 | Pick from 0 and Pick from 1, over the wall: thawer 10. Two Guards and the Shove stay in the hand: the wall stands between. | The thawer breaks the wall and takes its cut (8). | 50 |
| 4 | thawer 8 on 4; tell: a thawer at the mouth | 0 to 3 | Chisel from 0 crosses three free paces: 9, and the thawer falls. The room is empty and the vein is in reach: a Pick on 3 digs it. A Lampstone card comes into her hand, the roof over 3 is open now, and its ringing is billed. She sets that Lampstone on 1: it lights 0 to 2 and shuts the floor seam at 2. | The second thawer comes in on 4. | 50 |
| 5 | thawer 26 on 4; tell: a gnawer up at 3 | 0, 2, 3 (the lamp holds 1) | Chisel from 0 crosses paces 2 and 3: 7 (19). Pick from 2: 13. Shove from 3 cannot push it past the last pace: 5 (8). | The thawer smashes the lampstone, the first thing in its reach. The gnawer comes up at 3, outside the light. | 50 |
| 6 | gnawer 16 on 3, thawer 8 on 4; tell: a stone at the mouth (the vein's noise) | 0, 1, 2 | Three Picks from 0, 1 and 2 kill the gnawer: the ground runs on to 3. Lampstone on 3 lights the thawer: its strike shows. | The thawer smashes that lampstone too. The noise's risen stone reaches the mouth, the press pushes the thawer to 3, and the stone stands on 4. | 50 |
| 7 | thawer 8 on 3, stone 24 on 4 | 0, 1, 2 | Drystone Wall on 2, to take the stone's blows. Picks from 0 and 1 kill the thawer: the ground runs on to 3. | The stone (reach 2) strikes the wall (3 left) and takes its cut (22). | 50 |
| 8 | stone 22 on 4, wall 3 on 2 | 0, 1, 3 | Chisel from 0 crosses paces 1 and 3 (the wall's pace is not free): 7 (15). Pick from 1: 9. Shove from 3: it cannot go back past the mouth, so 5 (4). | The stone breaks the wall and takes its cut (2). | 50 |
| 9 | stone 2 on 4 | 0 to 3 | Drystone Wall on 1. (A Pick would end it too.) | The stone strikes the wall and its cut finishes it. The plan is spent and the room is clear. | 50 |

Won in 9 turns with 50 health; 97 damage from tools and 11 from the walls' cut. At the start of turns 1, 2, 5, 7 and 8
Wren held more cards she could use than free paces: ground bound the turn. The vein paid a Lampstone and cost one more
risen stone.

## 6. Growth: systems that multiply, and a spike for each archetype

### 6.1 The archetypes are Keld's three makings

The story's smith makes "edges from ore, lights from lampstone, props from slate" (story 6.2). Those are the three
archetypes, so a deck's identity is what Wren dug and what Keld made of it.

| Archetype | Plan | Its own damage channel | Its spike (unconditional, every turn, no further act) |
|---|---|---|---|
| **Edges** | Many tool strikes from the right paces | Tool strikes: (tier + Edge + whetstone) x hits | **Temper**: at each turn's start, Edge +2. |
| **Walls** (props and walls) | Hold the line, hit over it, let the walls do the work | Cut (retaliation), toppled health | **Coursing**: at each turn's start, Course +2 (every wall's cut, now and later; a broken wall loses none of it), every wall +4 health, and every wall cuts what stands at it. With no wall standing, a slate wall rises on the free pace nearest the line. |
| **Lights** | Hold night things at the light's edge and turn them to stone | Stone (damage over time that does not fade) | **Ripening**: at each turn's start, the splinter's light reaches one pace further, and everything in daylight's reach gains 2 Stone. |

### 6.2 Growth systems, and how they multiply

Five ways to grow across the run (L9):

1. **Ground held.** The defining mechanic's own payoff: how many cards act each turn. Grown by the house's lampstone
   lantern (the splinter lights one pace more), keepsakes (a room one pace deeper), and every light, wall and shove in
   the deck.
2. **The material ladder.** A tool's base strike by tier: [bluesilver 6, salt-iron 9, roots-metal 15]. Roots-metal is
   found only in the Roots (story 5.3), and its jump is the largest, the genre's gem-tier spike (finding 11).
3. **Fight stats that grow every turn.** Edge (tools), Course (walls), Stone (lights): what the spikes and their cards
   raise.
4. **The deck.** Rewards, and what Keld makes from the pack: tools, lights, props and walls as new cards.
5. **Keepsakes and the house.** The house's four raised things (story 6.2): the **lampstone lantern** (one pace more of
   the splinter's light in every fight), the **larder** (a rest restores more), the **workbench** (Keld makes one more
   card a visit), **Tansy's shelves** (a wider stock).

Ground snowballs, as the genre does (L133): ground held lets more cards act, more cards kill sooner, and each kill
runs the ground on to the next creature. Losing it runs the other way, which is why a cornered turn is the danger.

They multiply. A turn's damage from tools is about (cards set, which ground bounds) x (tier + Edge + whetstone) x
hits. A wall build's is (cut + Course) x the strikes landing on walls, plus whatever health a topple drops. A light
build's is Stone x the creatures in daylight's reach x the turns they stand there, and Ripening grows both the reach
and the Stone. Ground sits in every one of those products, because it bounds how many cards act.

### 6.3 The spikes, measured

The starter deck plus one spike card, against the starter alone, in the three elite and boss fights (The Ridge Stone,
The Noon Captain, The Great Tor), 10 dev seeds each, the searching player. "Growth" is DESIGN 5.5's measure: damage a
turn over the last third of a fight against the first third, median over fights.

| Deck | Won | Health lost (mean) | Growth | Best turn (median) |
|---|---|---|---|---|
| starter | 60.0% | 32.2 | 0.80 | 18 |
| starter + Temper | 93.3% | 19.7 | 1.76 | 32.5 |
| starter + Coursing | 83.3% | 15.0 | 1.70 | 24.5 |
| starter + Ripening | 86.7% | 16.8 | 1.31 | 24 |
| walls deck | 50.0% | 37.0 | 0.86 | 20 |
| walls deck + Coursing | 93.3% | 10.9 | 1.85 | 31 |
| lights deck | 63.3% | 27.4 | 1.07 | 20 |
| lights deck + Ripening | 93.3% | 8.7 | 1.29 | 26 |
| edges deck | 96.7% | 19.7 | 0.90 | 30 |
| edges deck + Temper | 96.7% | 17.0 | 1.05 | 37 |

Each spike lifts the starter's growth above the starter's own. Whether each clears the growth line is read against
`targets.ts` by the harness; this file names no line. No spike carries a cap.

### 6.4 Payoffs that compound, and what each costs (P1)

| Payoff | Upside | Its own cost |
|---|---|---|
| Topple | A wall's whole health as one blow; with Coursing, the big turn | The wall is gone, and the line it held with it |
| Digging the vein | Coin, ore for the ladder, or a card now | A pace this turn, a new way in, and an arrival billed later |
| Chisel | Grows with every open pace it crosses | Open floor is floor creatures can walk into |
| Coursing's risen wall | A free wall each turn none stands | It takes the pace nearest the line: one card fewer |

## 7. The copy checks (research §2)

- **Slay the Spire's turn** (play cards for energy against shown intents as the main decision): there is no energy.
  The budget is the free floor, which the board sets and both sides change inside the turn, and the decision is which
  card on which pace, in what order. Intents still show (L8). The ablation that moves the result most is lifting the
  pace rule, not anything about intents (section 10.2).
- **Four Dollars' symbols** (a rule completes a typed list by matching cards): no rule reads a card's type to fill a
  list. There are no steps and no symbols. Keld makes from material in the pack, by what was dug, with no recipe grid.
- **Every card play-or-spend?** No. Every card is set for its own effect. One choice spends a tool's strike on the
  vein instead of a creature; nothing else has a second use.
- **Backpack Hero** (slots whose pieces act on their neighbours): only the whetstone and Topple act on a neighbouring
  pace. The room belongs to the creatures as much as to Wren, its size is set each turn by where they stand, and
  nothing chains along it.
- **Into the Breach**, the nearest board game: Wren has no units to move, a fight has no fixed turn count, and threats
  come through openings that light and blocks shut, not by pushing units into each other.
- **LN2 and LN3**: the turn plays unlike Spire's, and no rule completes a typed list by playing matching cards.

## 8. The built things of a fight, and what is made from what was found

- **In a fight**: the drystone wall, the lampstone, the whetstone, the prop and the pail of daylight (3.5), each the
  story's own word (story 13). Every one stands on a pace, so every one costs ground for as long as it stands: a
  structure is one card fewer each turn, and that is its price.
- **From the room's vein**: slate becomes a Slate Wall card in Wren's hand that turn; lampstone becomes a Lampstone
  card; ore goes to the pack.
- **Between fights**: Keld makes from the pack. Ore makes edges (a tool, or a tool's next tier on the ladder);
  lampstone makes lights; slate and salt-block make props and walls. What a making costs, in what, is A3's.
- **The home**: each act Wren raises one of four things on the Hanging House (6.2). The lantern feeds the defining
  mechanic directly: with it, the starter deck's searching player won 98.9% of the 19 fights and lost 5.6 health a
  fight, against 93.7% and 10.8 without (190 fights each).

### 8.1 The theme's four verbs (LN4), in this world's words

| Verb | In the story | In the mechanic | On screen (the packet) |
|---|---|---|---|
| Dig | Wren's own tunnels down; every cell opened is heard below | The room's vein: a tool's strike spent on it pays, opens the roof, and is billed in noise | A dug cell is a block taken out; the noise as rose rings |
| Craft | Keld makes edges, lights and props from what was dug | The three archetypes; the ladder's tiers; a vein's slate or lampstone becomes a card in the fight | Material reads by the block; the ladder on a shelf by the forge |
| Build | The Hanging House raised one thing an act; walls and props in a fight | Every built thing is a block on a pace, paid for in ground | Stacked blocks in the print's finish |
| Survive the night | One night above for the whole run; below, each place's own dark | The dark's turn, its ways in, and light that bars, stills or shows | Light as rings of ink; what stands past it printed in the dark's ink with a moonlight rim |

## 9. Fit to the story's run layer and its last fight

- **Your own tunnels down, noise billed later** (story 6.1): the run layer's noise is this mechanic's risk module
  (3.8). A diver reaches the boss with quiet fights; a sweeper fights heavier rooms, more crowded mouths and more
  presses.
- **Light spent in every act** (story 5.3): on the Fell it holds the night back and shows what comes; in the Salt it
  stills what it touches; in the Hall it is the coloured light that shows a strike.
- **Daylight turns what the dark woke back to stone** (*The Dropped Pail*, the Great Tor): Stone and the pail.
- **The kit's jobs at the last fight** (3.10), measured on Stowe with Wren at [90] health and each built deck with its
  spike, 10 dev seeds:

| Kit (with the pin) | Edges + Temper | Walls + Coursing | Lights + Ripening |
|---|---|---|---|
| dew, song | 60% | 0% | 0% |
| colour, warmth | 50% | 70% | 20% |
| dew, colour | 50% | 60% | 10% |
| dew, song, colour | 100% | 100% | 100% |
| song, colour, warmth | 100% | 100% | 100% |

  A thin kit is a harder fight to the same ending, and which pieces matter depends on the build: a wall build wants
  colour (so walls cover), a light build wants song and colour. At these draft numbers a two-piece kit is too hard for
  the wall and light builds: A4 sizes Stowe (open item 2).

## 10. The simulation

### 10.1 What it is

- **Fights**: the story's 18 Act 1 fights (its three cold opens, its ten pool fights, both elites, the midpoint, the
  late case and the boss), *Salt-Eels* from Act 2, and, for the kit only, *Aldous Stowe*. Each is written as the room,
  the seams, the vein and a plan of arrivals, from the story's own opening lines.
- **Population**: every fight starts at 60 health with the named deck: no run, no rewards between fights. 19 fights x
  10 dev seeds (0 to 9 of this simulation; a seed keys the shuffle and the arrival jitter) = 190 fights for each
  player and deck.
- **Players**. Random: a uniform pick among the legal plays and ending the turn. Greedy: the play with the best
  immediate gain (damage dealt, a kill, guard against what will strike), until none gains. Search: section 4's model
  of T2.
- **Decks**: the starter (10 cards) and three built decks, each the starter plus six cards of its archetype.

### 10.2 Results

| Player / deck | Won | Health lost, mean | Lost, median of wins (p90) | Turns | Cards set a turn | Free ground at turn start | Turns where ground bound | Plays at the root, mean (p90) | Dug the vein |
|---|---|---|---|---|---|---|---|---|---|
| random / starter | 1.6% | 59.7 | 35 (35) | 9.1 | 1.31 | 1.89 | 83.9% | 4.3 (7) | 27.9% |
| greedy / starter | 68.9% | 31.1 | 11 (45) | 8.8 | 2.45 | 2.39 | 63.3% | 5.2 (8) | 23.7% |
| search / starter | 93.7% | 10.8 | 0 (22) | 9.2 | 2.66 | 2.62 | 59.8% | 5.9 (9) | 18.9% |
| random / edges | 10.0% | 56.3 | 30 (57) | 8.4 | 1.49 | 1.91 | 93.8% | 5.7 (9) | 32.6% |
| greedy / edges | 89.5% | 17.6 | 10 (33) | 7.2 | 2.49 | 2.54 | 76.0% | 6.9 (12) | 50.0% |
| search / edges | 99.5% | 7.2 | 0 (22) | 7.0 | 2.57 | 2.75 | 76.4% | 7.7 (12) | 54.7% |
| random / walls | 2.1% | 59.3 | 30 (30) | 9.8 | 1.23 | 1.84 | 74.0% | 3.9 (6) | 22.1% |
| greedy / walls | 80.5% | 24.8 | 11 (40) | 11.4 | 2.12 | 2.00 | 73.6% | 4.4 (7) | 11.1% |
| search / walls | 92.1% | 11.0 | 0 (22) | 10.1 | 2.35 | 2.39 | 65.4% | 5.4 (8) | 11.1% |
| random / lights | 7.9% | 57.6 | 39 (49) | 9.6 | 1.35 | 1.91 | 87.4% | 4.7 (7) | 26.8% |
| greedy / lights | 66.3% | 37.3 | 24 (53) | 9.2 | 2.10 | 2.12 | 79.1% | 5.1 (8) | 8.9% |
| search / lights | 94.2% | 9.7 | 0 (23) | 9.5 | 2.19 | 2.50 | 71.0% | 6.0 (9) | 23.7% |

"Ground bound" counts the turns where the hand held more different cards with a legal play than there were free
paces. Damage by channel for the searching player: edges 97% tools; walls 67% tools, 19% topple, 11% cut; lights 52%
tools, 44% Stone; starter 92% tools. The largest channel differs between builds, as DESIGN 5.5 asks.

By band, searching player, starter deck: Act 1's ordinary fights 100% won, 7.3 health lost; the elites 90%, 18.4;
the Great Tor 0%; *Salt-Eels* 100%. With a built deck the Tor falls 90% of the time to edges and 20% to lights.

**Ablations** (the searching player; won, health lost a fight; 190 fights each):

| Change | Starter | Walls | Lights |
|---|---|---|---|
| none (this draft) | 93.7%, 10.8 | 92.1%, 11.0 | 94.2%, 9.7 |
| ground unbound: a pace takes any number of cards a turn | 94.7%, 4.0 | 97.9%, 4.0 | 98.4%, 2.6 |
| two cards at Wren's feet | 94.7%, 6.6 | 97.4%, 6.3 | 98.4%, 4.0 |
| a hand of six | 94.7%, 8.0 | 95.3%, 6.7 | 97.4%, 4.9 |
| no light (it shuts no seam and hides nothing) | 90.0%, 14.1 | 90.5%, 12.8 | 92.1%, 11.2 |
| walls stop Wren's strikes (the rule first tried) | 93.7%, 10.8 | 92.1%, 11.5 | 94.2%, 9.8 |
| no press | 93.7%, 11.7 | 93.2%, 11.1 | 95.3%, 8.5 |
| no digging | 93.7%, 11.1 | 92.1%, 11.0 | 94.2%, 9.4 |
| digging is silent (no noise) | 93.7%, 10.7 (dug 59.5%) | 92.1%, 10.8 (dug 37.4%) | 94.2%, 9.4 (dug 48.9%) |
| the house's lantern | 98.9%, 5.6 | — | 99.5%, 3.4 |
| a room one pace deeper | 94.2%, 5.9 | — | 97.9%, 2.9 |

What they say:

- **Ground is the scarce thing.** Lifting the one-card-a-pace rule cuts the health a fight costs by 2.7 times for
  the starter (10.8 to 4.0), more than any other change.
- **Skill pays (L49).** Random wins 2% with the starter, greedy 69%, search 94%; greedy loses three times the
  health. Greedy loses most where a crowd must be held off before it arrives: *Wolves at the Fold* and *The Noon
  Captain* 0% (search 100% and 80%), *The Ridge Stone* 30% (100%), *The Shepherds' Hut* 40% (100%).
- **Light earns its place.** Without it the starter loses 3.3 more health a fight and 3.7 points of wins.
- **The noise holds the dig back.** With noise the searching player digs in 19% of fights; with a silent dig, 60%.
  Forbidding the dig moves the health lost by 0.3. So the vein's pay and its bill sit close together, finding 10's
  wide window rather than a coin flip; T5 reads how close (section 13).
- **The press** decides where a crowd comes in more than how much it hurts: without it, crowds wait and then come up
  the seams nearer Wren, and the starter loses 0.9 more health a fight.

### 10.3 What the simulation does not show

- It plays fights, not runs: no rewards, no healing, no act growth, no death spiral across fights.
- The searching player looks one turn ahead. The engine's T2 does too; a run-level player would weigh the vein's pay
  against the run.
- The decks and enemies are draft numbers sized in this simulation, not A3's pool or A4's enemies. The Great Tor and
  Stowe are sized so a built deck with its spike beats them often, the starter seldom.
- It does not model the Salt's or the Hall's own creatures beyond *Salt-Eels* and Stowe's fight.

## 11. Where this draft left its starting point, and why

- **The field is a row, not a grid.** A row of five paces with seams above and below gives "where it can come from"
  (mouth, roof, floor) at the row's engine size (M, not L) and the search's cost of today (section 4). A grid would
  need a new stage and multiply the leaves (finding 12).
- **One card a pace, Wren's own included.** Two at her feet softened the lock of being cornered, but then ground
  barely bound (lifting it moved wins by 1 point). With one, it binds (section 10.2), and the cornered turn is the
  danger a player must play around.
- **Wren strikes over her walls.** First tried: a wall stops her strikes too. That made walls a mode that switched
  fighting off, and the wall build stood apart from every other card. The ablation now costs nothing either way, so
  the simpler and more readable rule stays.
- **Light bars night things; it does not only show them.** First tried: night things walked into light and only took a
  little Stone there, so light decided little about ground. Light they will not step into makes ground the thing light
  buys, which is the story's line ("Keep a light by you"). Without light the starter now loses 3.3 more health a
  fight (section 10.2).
- **The press, and light does not stop it.** Without a press, arrivals came one at a time and died at the door. With a
  press that light stopped, a crippled creature held at the light's edge plugged the mouth and stalled the fight for
  good; the simulation's own player found it.
- **Nothing is built on the mouth's pace.** A wall there sealed the room; the simulation found that first.
- **Tools reach the nearest creature at any distance.** With a pick's reach of two paces, only the two paces behind
  the line could strike, so ground past them bought nothing and a turn capped at two strikes. Reach now belongs to a
  few cards (the Maul, Shove, Topple), and the free floor itself is the budget.
- **A creature steps, then strikes, in one turn.** When it could only do one or the other, every creature gave Wren a
  free turn as it came into reach, and the searching player took almost no damage anywhere.
- **Nothing pushes what fills the throat.** The press first moved the Great Tor out of the throat.

## 12. Promises (the examples T4 owes)

1. A card is set on a free pace of Wren's ground; a pace takes one card a turn, her own included.
2. The nearest creature bounds the ground; a kill or a shove opens it mid-turn.
3. A block holds its pace for the fight; a creature cannot pass it and strikes it first.
4. Wren strikes over her own walls; a wall's cut answers every strike on it.
5. Nothing is built on the last pace.
6. On the Fell, no night thing steps into light, and nothing comes in through a lit seam; in the Salt, no creature
   steps into light; in the Hall, light shuts nothing.
7. A crowd in the mouth presses the file in; light does not stop the press; nothing is pushed into the pace beside
   Wren.
8. An arrival shows its strike and acts a turn later (L117); its turn moves by one either way (L75).
9. Digging the vein pays at once, opens a way in, and bills an arrival around two turns later with a tell; the noise
   never touches the room (L62).
10. Each spike fires at every turn's start with no further act.

## 13. Forks for T5 (each with what settles it)

| Fork | Options | What settles it |
|---|---|---|
| Wren's feet | one card, two cards | The death-spiral probe (finding 8) on whole runs, and the share of turns cornered. |
| The hand | five, six | Turns where ground binds (it must stay the binding limit) against decisions a turn. |
| Room length by act | 4, 5 paces | Plays at the root and the screen's 12-place budget, per act. |
| How loud a vein is | one arrival, two | The share of dig choices whose two sides are close in value (finding 10). |
| The press | on, off | The turtle and stall probes of A5. |

## 14. Decided in this seat

| Choice | The alternative | Why this | How to overrule |
|---|---|---|---|
| A row of paces with seams | A grid of cells | Engine M against L, today's search cost, the side-view stage | Ask for the grid; section 4's rows then cost L and a new stage |
| One card a pace, Wren's own included | Two at her feet | Ground binds only with one (10.2) | Set `FEET = 2` in the simulation and the rule |
| Wren strikes over her walls | Walls stop her strikes | The ablation is even; the rule is simpler and keeps walls in every build | Flip `wallsshut` |
| Draft numbers sized here | A3's and A4's | No pool or enemies exist yet | A3 and A4 replace every bracketed number |
| `secondWay: false` | A sealed room wins | A turtle must not win by itself | Declare it true and add the sealing rule |
