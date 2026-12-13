# A3 r1, draft-2: the pool

Seat `draft-2`, stage A3 (the pool) of `delve`, round 1, one blind draft of several. It changes no code. Lane read:
`yard-trunk-lanes/gameplay` at `f364e58e6`. Notes: `run/notes/A3-r1p0-draft-2.md`. Late notes read to LN166.

Every number below is a draft number, marked by the word draft where it first appears in a table head. Tuning comes
later and tunes down. M and D are a card's magnitude and dig at the tier it fires (synthesis 2.7: wood 3/1, stone 5/2,
bluesilver 8/3, lake-iron 12/4, roots-metal 24/7, then +10/+2 a tier). "The rise" of a count k is k(k+1)/2.

## The design in one paragraph

Five archetypes, five roads, each road a scaler that reads a count of a kind the player lays, and no two roads share
a partner kind: the **cairn road** counts Cairns standing (Drive Home), the **mason** counts walls standing (Raise the
Fold), the **smith** counts worked edges to Temper's right (Temper, which now keeps its block like a Cairn), the
**lamplight road** counts lights set (Light the Room, rebuilt as the road's scaler, which gives Crumble, the game's
damage-over-time status), and the **lode** counts ore dug this fight (Bring the Seam Down). Four statuses join the
foes' two: Heft (Wren's hits deal more, which multiplies with multi-hit cards), Crumble (damage over time), Cleft
(foes take more) and Cowed (foes deal less), each lasting past the turn it is put on. The starter's kinds stop being
offered as rewards; Keld's bench makes them. 98 reward cards, 52 keepsakes, 6 statuses. Each road gets a late
decision: the cairn road can cash its Cairns in (Cairnfall), defend with them, or compress them (Capstone).

## 1. The pool at a glance

| | Common | Uncommon | Rare | Total |
|---|---|---|---|---|
| Cairn road | 4 | 8 | 2 | 14 |
| Mason | 5 | 6 | 2 | 13 |
| Smith | 6 | 5 | 3 | 14 |
| Lamplight road | 6 | 5 | 3 | 14 |
| Lode | 7 | 5 | 2 | 14 |
| Neutral | 14 | 13 | 2 | 29 |
| **Reward cards** | **42** | **42** | **14** | **98** |

Keepsakes: 16 common, 18 uncommon, 9 rare, 6 boss, 3 the trader's: 52. Statuses: 6 (Rise and Ravenous as built, and
Heft, Crumble, Cleft, Cowed). The starter's 10 cards and Hard's Rubble are not reward cards. `content.counts` reads
"about 100 reward cards, 50 to 60 relics": both are inside it.

**Not offered as rewards** (rarity `starter`): Pick, Mattock, Chisel, Brace, Drystone Wall, Lampstone. Keld's bench
(the map's `bench` stop) makes a Cairn, a Drystone Wall or a Lampstone. This answers ask `T5-pool-copies`: an offer
never holds a copy of a starter card, so every card taken differs from the cards it sits among (LN77).

## 2. What changes in the pack as it stands

| Thing | As built | This draft | Why (rows) |
|---|---|---|---|
| Temper | Set beside the course after its Work; every edge laid fires `2 x rise(k)` tiers higher, k the worked edges laid anywhere; one step fewer in its set Work | **Stands on its block for the fight** (no `beside`). Every edge **to its right** fires `rise(k)` tiers higher, k the worked edges to its right (`temperPer` 1, draft). No wait in the Work it is set (`temperSet` goes). Rings in each Work it raises an edge. Two do not add up. | LN138, LN145, LN147, LN149: it now pays a place as a Cairn does, and its size comes down. LN146: its idea stays (it lifts the starter's own edges). Its words fall from 78 to about 25 (LN159). |
| Light the Room | Spike, beside; Shine +1 a Work, every foe takes 5 a point | Spike, beside, a light. **As each Work starts, every lit foe gains Crumble: M for each step of the other lights standing, from the second.** It grows by nothing and counts lights. Rings each Work. | LN78, LN82, LN83, LN87, LN88, LN91, LN102; ask `T5-lightroom-want`; LN44 (it no longer grows by waiting); L122 (the DoT that carries a build) |
| Lampstone | Light; beside after its Work | The same, and it is a **light** (feeds the count `light`, counted beside the course too) | The lamplight road's kind |
| Hone | Stands; the next card gains a tier (fit reads it at -13.6) | Stands; the next card gains **a tier for each worked edge laid this Work** | LN88: it held a block for one tier; now the smith's standing reader |
| Burst the Vein | Every foe 1 per ore dug | Every foe **M/2** per ore dug | No small flat number where peers scale |
| False Dawn | Night things lose a move and take 10 | Take **2M** | The same |
| Drystone Wall, Lampstone, Pick, Mattock, Chisel, Brace | Offered as commons | Starter only; wall and Lampstone made at the bench | `T5-pool-copies`, LN77 |
| Keld's bench | Cairn, Drystone Wall or Hone | Cairn, Drystone Wall or Lampstone (a standing kind of three roads) | The bench is where a road's kind is made (12.1) |
| First morning | Drive Home, Raise the Fold, Temper | **Three of the five scalers**, drawn by the run's key: Drive Home, Raise the Fold, Temper, Light the Room, Bring the Seam Down | Every archetype reachable at its strongest; L34 (Temper taken 343 of 343, LN166) |
| Economy | No keepsakes; `rarePity` 0, 0; `eliteRelicOffer` 0 | Keepsakes as section 7; `rarePity` -500, +100 (draft); a boss offers rares only; a harder fight offers one keepsake (`eliteRelicOffer` 1) | B5.14-rarity-boss, LN45 (3), ask G2-keepsakes |
| Each fight's offer | Three cards by the odds | Three cards by the odds, **one of them from the archetype of the first-morning card** (draft; a core field, section 11) | A road's kind is 7 cards of 98: without the lean, an offer of three holds one about 1 time in 5 |

Raise the Fold keeps its rules and numbers (LN140: measured in the decks built for it before its numbers move). Only
its words are cut: "A wall that stands. While it stands, every wall mends M more for each step of the walls from the
second, and strikes the front foe for what it mends." The rule every wall follows (Guard first, then walls; flat;
rings) goes to the keyword's tooltip (LN159). Struck Lode stays exactly as built (LN80, LN81, LN103).

## 3. Statuses (L27, L116, L122)

| Status | On | Core behaviour | Ticks | What it does (draft factors are core's: 3/2 and 2/3) | Put on by | Read by |
|---|---|---|---|---|---|---|
| **Heft** | Wren | `hitBonus` | never | Each of her hits deals 1 more a point, for the fight | Get a Grip, Lean on the Stones, Steady Hands, Roused; Leather Grips, Trophy Tooth, Stonemason's Gloves | Every multi-hit: Drive Home, Scree, Cairnfall, Hammer, the Fold's wall strikes, Hanging Lamp, Sledge and Hammer and Tongs (one hit a foe) |
| **Crumble** | a foe | `overTime` | `afterHurt` | It loses health equal to its Crumble as its turn starts, then one Crumble. Guard does not stop it | Light the Room, Shine Dust, Grey Light, Rub Dirt In, Grit in the Air; Cracked Bell, Echo Stone | Daybreak (it takes its Crumble now), Bring It Down (twice its Crumble), Find Every Crack |
| **Cleft** | a foe | `takesMore` | `sideEnd`, spares fresh | Hits on it deal half again | Adze, Crack Their Shell, Find the Grain, Mark the Spot; Cold Chisel | Every hit; Find Every Crack, Tinker's Box |
| **Cowed** | a foe | `dealsLess` | `sideEnd`, spares fresh | Its hits deal a third less | Bruise, Glare, Pen Them In, Gate Hurdle; Scarecrow | Every hit it makes; Find Every Crack, Tinker's Box |
| Rise | a foe | `hitBonus` | never | As built | the foes | Knock the Wind Out takes it off; Find Every Crack counts it |
| Ravenous | a foe | `hitBonus` | never | As built (the caves' dark) | the course | a light takes it off |

**L116.** No status ends with the turn it is put on. Cleft and Cowed spare a fresh application, so one stack put on
in a Work covers that foes' turn and the next; appliers give 1 or 2. Crumble falls by one a tick, so n stacks deal
n(n+1)/2 over n turns.

**L122.** Crumble carries a build: Light the Room with four other lights gives every lit foe 6M Crumble each Work
(48 at bluesilver), and Daybreak makes the stack strike twice in a Work. Section 9 works the lamplight road whose
largest channel is Crumble.

**L28, what pays for variety.** Find Every Crack hits for each different status on the front foe; Tinker's Trick
lifts the row a tier for each different road's kind on the course; the rare keepsake Tinker's Box lifts every card a
tier for each different status on the front foe. The common keepsakes push one status each (Leather Grips, Cold
Chisel, Scarecrow, Cracked Bell).

## 4. The five roads (LN44, B5.24-routes, LN73, LN136, LN137)

A road is a scaler and the count the player arranges to feed it. Each count is a kind the player lays; none grows
with the Works that pass; none pays for being laid last. The partner kinds are separate, so the routes measure reads
five routes. Four bridge cards feed two kinds (Sighting Cairn, Boundary Stones, Lantern Wall, Seam Lamp); no road
needs one.

| Road | Scaler | The count | Partners the player arranges (named) | Alone (seed with the starter) | Arranged height, worked (draft) | Its own cost |
|---|---|---|---|---|---|---|
| **Cairn** | Drive Home | Cairn-kind standing (Capstone counts two) | Cairn, Shelter Stones, Sighting Cairn, Capstone, Tottering Cairn, Guide Stone, Boundary Stones; outside the kind: Get a Grip, Lean on the Stones, Read the Stones, Swing Through | 1 hit of M (stone 5) | Old Country, roots Drive Home: Cairn, Cairn, Guide Stone, Drive Home: 7 hits at tier 6 (44) = 308, fired twice = 616 a Work | A block a Cairn for the fight, no defence in a Cairn; a Cairn on the last block covers the face |
| **Mason** | Raise the Fold | wall-kind standing, from the second | Buttress, Tumbledown Wall, Bramble Hedge, Overhang, Rampart, Gate Hurdle; outside the kind: Mortar, Corner Post, Shoulder Stones | the Fold and the starter's wall: no step | Bluesilver Fold and three walls: about 220 a Work (synthesis 7); each Mortar adds a mend and a strike for every wall | A block a wall; a ring a Work, carried; batter, reach |
| **Smith** | Temper | worked edges to Temper's right | Every edge the forge raises; Adze, Wedge, Pry Bar, Hammer, Splitting Maul, Auger, Spade, Keld's Heirloom, Hammer and Tongs, Sledge; outside the kind: Set the Edge, Hone, Edge on Edge | nothing (no worked edge) | Caves, Temper on block 1, two worked Picks and a stone Mattock: 3 tiers, 118 a Work; Old Country, four worked edges: 10 tiers, about 540 | Now a block for the fight; the ore; a ring each Work it raises; edges have no defence |
| **Lamplight** | Light the Room | lights standing, on the course or beside it, other than itself, from the second | Lampstone (bench), Glow Jar, Hanging Lamp, Lamp Niche, Lens Stone, Sighting Cairn, Lantern Wall, Seam Lamp; outside the kind: Daybreak, Wake the Lights, Shine Dust | 0 (one other light) | Bluesilver, four other lights: 48 Crumble to every lit foe a Work; stacked over Works 2 to 5 about 240 to every foe; roots-metal three times that | A block for its Work; a ring every Work, carried; each light a block for a Work |
| **Lode** | Bring the Seam Down | ore dug this fight, the seam's and the loose | Diggers on the face (the starter's Picks, Wedge, Auger, Plug and Feathers, Spade, Keld's Heirloom), Follow the Vein, Shake Loose, Struck Lode, Tap the Seam; outside: Muffle, Spoil Heap | the meadow's 4 ore: one hit of 20 | Old Country vein (12 ore) and two Follow the Veins: 20 ore, one hit of 480 at roots-metal; Burst the Vein 240 to every foe | Every ore is a noise: 20 ore is six marks, a heavy arrival every Work; the face takes a block each Work |

**Never at its height alone.** Each scaler with the starter and nothing arranged reads at or below a Pick: Drive Home
M, the Fold no step, Temper nothing, Light the Room nothing, Bring the Seam Down 20 on the meadow (where the Mattock
on the face buys it with two blocks and a Work). The heights need three or more cards of the kind, or a Work of
digging, which is the arranging.

**Two winning builds whose largest channel differs.** The cairn road's damage is Drive Home's hits; the lamplight
road's is Crumble's ticks, which are no hit at all. The mason's is its walls' strikes. Section 9 names each deck.

### 4.1 More than one decision, late too (LN136, LN137, LN143, LN144)

The owner found stacking Cairns one-dimensional, most of all late. Drive Home stays as accepted (LN73). The road gains
choices that compete for its last free blocks, so a full course of Cairns is a question each Work:

- **Cairnfall** (rare): throw every Cairn down for rise(n) hits of M on every foe, and free their blocks. Late, with
  arrivals coming every Work, the player chooses between the count and a sweep, then builds again.
- **Stand Behind the Stones**: Guard from the count, `M x (1 + rise(c))`. Each Work: hit with the count or hold with it.
- **Capstone**: counts two Cairns in one block, so the late course has room for a payoff beside Drive Home.
- **Guide Stone**: a Cairn that doubles the next card. It must stand right before Drive Home, so where it goes decides
  every later row.
- **Tottering Cairn**: hits every foe as it falls, so laying over it on a full course (rule `course.full`) pays.
- **Sighting Cairn**: a Cairn that is a light. In the Old Country's dark it decides whether the road needs a Lampstone.

Each other road gets the same: the mason chooses which wall (batter, reach, bite, Guard) and whether to Mortar or
Topple; the smith where Temper stands (an edge left of it is not lifted), what goes left of it (a Brace, a light), and
whether a worked Pick digs or hits; the lamplight road when to set a light and when to cash its stacks with Daybreak;
the lode how much of a seam to take against the noise, which is the theme's standing question.

## 5. The cards

Notation. Kind: `edge`, `move`, `stands`, `spike`; `feeds X` is the count a thing joins while it stands; `beside`
moves it off its block after its Work; `used up` leaves the fight. Ops are the course's (`mechanics/types.ts`
`CourseOp`); an op with `*` is new (section 11). "For": the decks it is meant for, which the dud census reads (LN79).
Width is the only cost.

### 5.1 Cairn road (14)

| # | Card | Rarity | W | Kind | Ops (draft) | For |
|---|---|---|---|---|---|---|
| 1 | Drive Home | U, seed | 1 | move | hitStanding(front, M, count cairn, base 1): 1, 2, 4, 7, 11 hits for 0 to 4 Cairns (unchanged) | cairn |
| 2 | Cairn | U | 1 | stands, feeds cairn | tier(right, 1) (unchanged) | cairn, any |
| 3 | Shelter Stones | C | 1 | stands, feeds cairn | guard(M) at each Work | cairn |
| 4 | Sighting Cairn | U | 1 | stands, feeds cairn and light* | light | cairn, lamplight |
| 5 | Capstone | U | 1 | stands, feeds cairn x2* | tier(next, 1) | cairn |
| 6 | Tottering Cairn | C | 1 | stands, feeds cairn | onFall*: hit(every, M) | cairn |
| 7 | Guide Stone | R | 1 | stands, feeds cairn | twice(next) | cairn |
| 8 | Boundary Stones | U | 1 | stands, feeds cairn and wall* | wall {health 2M, mend M} | cairn, mason |
| 9 | Cairnfall | R | 1 | move | fell*(cairn, every, M): throw down every Cairn on the course; every foe takes rise(n) hits of M; their blocks are free | cairn |
| 10 | Stand Behind the Stones | C | 1 | move | guardRise*(M, count cairn, base 1) | cairn |
| 11 | Scree | U | 2 | move | hitStanding(every, M/2, count cairn, base 0) | cairn |
| 12 | Read the Stones | U | 1 | move | tierPer*(next, count cairn): a tier a Cairn standing | cairn |
| 13 | Get a Grip | C | 1 | move | gain*(Heft, M/5, at least 1); tier(next, 1) | cairn, any multi-hit |
| 14 | Lean on the Stones | U | 1 | move | gainPer*(Heft, 1 for each Cairn standing) | cairn |

### 5.2 Mason (13)

| # | Card | Rarity | W | Kind | Ops (draft) | For |
|---|---|---|---|---|---|---|
| 15 | Raise the Fold | R, seed | 1 | spike, wall | foldMend (unchanged; words cut, section 2) | mason |
| 16 | Buttress | C | 1 | stands, feeds wall | wall {2M, M}, steady*: batter strikes it as a plain hit | mason |
| 17 | Tumbledown Wall | C | 1 | stands, feeds wall | wall {M, M}; onFall*: hit(front, 2M) | mason |
| 18 | Bramble Hedge | C | 1 | stands, feeds wall | wall {M+2, M}, bites*: a foe whose hit it takes takes M | mason |
| 19 | Overhang | U | 1 | stands, feeds wall | wall {2M, M}, catches*: a hit that reaches strikes it | mason |
| 20 | Rampart | R | 1 | stands, feeds wall | wall {3M, M}, guards*: Wren gains Guard equal to each mend | mason (LN141: measured with care) |
| 21 | Corner Post | U | 1 | stands | wallsRight*(M): every wall to its right mends M more at each Work | mason |
| 22 | Mortar | C | 1 | move | mend*: every wall standing mends now (under the Fold, with its step, and strikes) | mason |
| 23 | Topple | C | 1 | move | topple(front) (unchanged) | mason |
| 24 | Knock Through | U | 1 | move | topple(every) | mason |
| 25 | Shoulder Stones | U | 2 | move | strike*: every wall standing strikes the front foe for its mend, without mending | mason before its Fold |
| 26 | Pen Them In | U | 1 | move | statusPer*(every, Cowed, 1 for each wall standing) | mason |
| 27 | Gate Hurdle | U | 1 | stands, feeds wall | wall {M+2, M}, bites*: a foe whose hit it takes is Cowed 1 | mason |

### 5.3 Smith (14)

| # | Card | Rarity | W | Kind | Ops (draft) | For |
|---|---|---|---|---|---|---|
| 28 | Temper | R, seed | 1 | spike, stands (no `beside`) | edgeTier(worked, right): every edge to its right fires rise(k) tiers higher, k the worked edges to its right | smith |
| 29 | Sledge | U | 3 | edge | hit(every, 2M+2) (unchanged) | smith, any |
| 30 | Adze | C | 1 | edge | hit(front, M); status*(front, Cleft, 1) | smith |
| 31 | Wedge | C | 1 | edge, digs 1, alsoHits* | hit(front, M); on the face it digs D and hits | smith, lode |
| 32 | Pry Bar | C | 2 | edge | strip*(front, guard); hit(front, 2M) | smith, any |
| 33 | Hammer | U | 1 | edge | hit(front, M); hit(front, M) | smith, Heft |
| 34 | Splitting Maul | U | 2 | edge | hit(front, 3M), carry*: what fells the front foe goes on to the next | smith, any |
| 35 | Auger | U | 1 | edge, digs 2, deep* | hit(front, M); on the face it digs 2D from any seam whatever its metal | smith, lode |
| 36 | Set the Edge | C | 1 | move | asWorked*(next): the next edge counts as worked this Work | smith |
| 37 | Hone | C | 1 | stands | tierPer*(next, count worked) | smith |
| 38 | Edge on Edge | R | 1 | move | timesPer*(next): the next edge fires once more for each worked edge laid this Work | smith |
| 39 | Spade | C | 1 | edge, digs 1 | hit(front, M); guard(M) | smith, lode |
| 40 | Keld's Heirloom | R | 1 | edge, digs 1, forgeStep* 2 | hit(front, M); each forge act raises it two tiers | smith |
| 41 | Hammer and Tongs | U | 2 | edge | hit(every, M); guard(M) | smith |

### 5.4 Lamplight road (14)

| # | Card | Rarity | W | Kind | Ops (draft) | For |
|---|---|---|---|---|---|---|
| 42 | Light the Room | R, seed | 1 | spike, beside, feeds light* | light; crumbleRise*(lit, M, count light, from 2): as each Work starts every lit foe gains Crumble M x rise(l - 1), l the other lights | lamplight |
| 43 | Glow Jar | C | 1 | stands, feeds light | light; guard(M) at each Work | lamplight |
| 44 | Hanging Lamp | C | 1 | stands, feeds light | light; hit(lit, M/2) at each Work | lamplight |
| 45 | Lamp Niche | C | 1 | stands, feeds light | light; tier(next, 1) | lamplight, any |
| 46 | Lens Stone | R | 1 | stands, feeds light | light; litTier*: every hit on a lit foe fires a tier higher while it stands | lamplight, cairn, smith |
| 47 | Shine Dust | C | 1 | move | status*(lit, Crumble, M) | lamplight |
| 48 | Dazzle | C | 1 | move | hit(lit, M+1) (unchanged) | lamplight |
| 49 | False Dawn | U | 1 | move, used up | stone(night, 2M) (was 10 flat) | lamplight, meadow and caves |
| 50 | Glare | C | 1 | move | status*(lit, Cowed, 2) | lamplight, any |
| 51 | Daybreak | R | 1 | move | tick*(lit): every lit foe takes its Crumble now; its Crumble does not fall | lamplight |
| 52 | Cast the Light | U | 1 | move | spread*(next): the next card's hits strike every lit foe | lamplight, cairn |
| 53 | Wake the Lights | U | 1 | move | refire*(beside): every thing beside the course fires again now | lamplight |
| 54 | Lantern Wall | U | 1 | stands, feeds wall and light | wall {2M, M}; light | lamplight, mason |
| 55 | Grey Light | U | 1 | move | hit(night, 2M); status*(night, Crumble, M) | lamplight, meadow and caves |

### 5.5 Lode (14)

| # | Card | Rarity | W | Kind | Ops (draft) | For |
|---|---|---|---|---|---|---|
| 56 | Struck Lode | R | 1 | spike | as built (LN80) | lode, a player ahead |
| 57 | Bring the Seam Down | R, seed | 1 | move | hitOnce*(front, M x ore dug this fight): one hit | lode |
| 58 | Burst the Vein | C | 1 | move | hitPer(every, oreDug, per M/2*) | lode |
| 59 | Muffle | C | 1 | move | muffle(right) (unchanged) | lode, smith |
| 60 | Follow the Vein | C | 1 | move | seam*(D + 2): the seam gains ore | lode |
| 61 | Plug and Feathers | U | 1 | move, digs 3 | hit(front, 2M); on the face it digs 3D | lode |
| 62 | Tap the Seam | C | 1 | move | digAt*(next): the next card digs where it stands, as on the face | lode |
| 63 | Shake Loose | U | 1 | move | loose(2): ore dug, heard, paid as the fight closes | lode, smith |
| 64 | Spoil Heap | C | 1 | stands | guardPer*(oreDug, M/5 an ore) at each Work | lode |
| 65 | Roused | U | 1 | move | gainPer*(Heft, 1 for each mark of noise this fight) | lode, cairn |
| 66 | Ambush | C | 1 | move | hit(newest*, 3M): the arrival that came in last | lode, any long fight |
| 67 | Ore Shower | U | 1 | move | oreHits(every, M/2*) this Work: each ore dug to its right hits every foe | lode |
| 68 | Seam Lamp | U | 1 | stands, feeds light | light; muffle(right) at each Work | lode, lamplight |
| 69 | Grit in the Air | C | 1 | move | statusPer*(every, Crumble, 1 for each ore dug this fight) | lode, lamplight |

### 5.6 Neutral (29)

| # | Card | Rarity | W | Kind | Ops (draft) | For |
|---|---|---|---|---|---|---|
| 70 | Swing Through | U | 1 | move | twice(next) (unchanged) | any |
| 71 | Read the Grain | U | 1 | move | tier(right, 1) (unchanged) | any |
| 72 | Set a Prop | U | 1 | move, used up | widen(1) (unchanged) | any |
| 73 | Twice Over | R | 3 | move | twice(right): every card to its right fires twice | any; widest decks |
| 74 | Long Shift | R | 1 | move, used up | again*: after this Work the course fires once more with nothing laid | mason, cairn, lamplight |
| 75 | Shim | C | 1 | move | tier(next, 2) | any |
| 76 | Tinker's Trick | U | 1 | move | tierPer*(right, count kinds): a tier for each different road's kind on the course this Work | mixed decks |
| 77 | Keep It Close | U | 1 | move | keep*(1): one card left in hand stays into the next turn | any |
| 78 | Duck Down | C | 1 | move | guard(M); tier(next, 1) | any |
| 79 | Brace the Door | U | 2 | move | guardPer*(M, count foes) | any, several-foe fights |
| 80 | Hunker | C | 1 | move | guard(M); holdGuard*: her Guard does not fall at the next turn's start | any |
| 81 | Eyes Open | C | 1 | move | guard(M+1); guardSeen*: this turn hits from the dark meet Guard | any, the meadow |
| 82 | Knock the Wind Out | C | 1 | move | hit(front, M); strip*(front, rise) | any |
| 83 | Thaw-stone | C | 1 | stands | noRime*: no block freezes while it stands | any, the meadow and caves |
| 84 | Crack Their Shell | C | 1 | move | strip*(front, guard); status*(front, Cleft, 1) | any |
| 85 | Bruise | C | 1 | move | status*(front, Cowed, 2); guard(M) | any |
| 86 | Find the Grain | U | 1 | move | status*(every, Cleft, 1) | any |
| 87 | Rub Dirt In | C | 1 | move | hit(front, M); status*(front, Crumble, M) | any, lamplight |
| 88 | Find Every Crack | U | 1 | move | hitPer(front, statuses*, 2M): for each different status on it | mixed decks |
| 89 | Bring It Down | U | 1 | move | hitPer(front, crumble*, 2): twice its Crumble | lamplight, any Crumble |
| 90 | Bite of Bread | U | 1 | move, used up | heal*(M) | any |
| 91 | Pocket the Nugget | C | 1 | move | ore*(2): two ore of the place's metal as the fight is won; not heard | smith, a player ahead |
| 92 | Hush | U | 1 | move | hush*: the fight's noise falls by one mark | lode, any long fight |
| 93 | Steady Hands | C | 1 | move | guard(M); gain*(Heft, M/5, at least 1) | any multi-hit |
| 94 | Rope and Pulley | U | 1 | move | pull*: the farthest foe comes to the front | cairn, smith |
| 95 | Shove | C | 1 | move | hit(front, M); push*: the front foe goes to the back | any |
| 96 | Mark the Spot | C | 1 | move | status*(front, Cleft, 1); tier(next, 1) | any |
| 97 | Lure | U | 1 | move | lure*: the next told arrival comes in now, a level lower | lode, any long fight |
| 98 | Sling Stone | C | 1 | move | hit(farthest, 2M) | any |

**What "one card" means here.** Two cards are one when they share their kind, their ops, each op's selector and what
each op reads or puts on, with only the numbers different. No two rows above do. Families that read a count share an
op and differ in the count (Stand Behind the Stones reads Cairns, Brace the Door reads foes); the four that put a
status on with a hit put on different statuses. A reader that holds this reading stricter can merge Rub Dirt In into
Adze's family first.

**Rares have shapes of their own.** Capstone and Guide Stone change how the count is made; Cairnfall spends it;
Rampart turns mends into Guard; Edge on Edge turns the count into fires; Keld's Heirloom changes the forge; Lens Stone
lifts by light; Daybreak works the stack again; Bring the Seam Down is one hit by ore; Twice Over doubles a whole
side; Long Shift is a second Work. None is a common's shape with larger numbers.

## 6. The starter, the seeds, the bench and the forge

- **Starter**: as LN109 set it, unchanged: three Picks, a Mattock, a Chisel, three Braces, a Drystone Wall, a
  Lampstone, all stone. It teaches the mechanic in the first fight: dig (a Pick on the face), position (the Chisel's
  next), build (the wall, which turns a wolf's snap), light (the Lampstone, which makes night things shy) and Guard.
  Weak basics that any deck holds (LN77).
- **First morning**: Keld lays out three of the five scalers, drawn by the run's key. Each is its road's scaler and
  nothing more (round 6's rule kept).
- **Keld's bench** (a map stop): one of a Cairn, a Drystone Wall or a Lampstone, the player's choice or none.
- **The forge** (after every fight won): as built. Keld's Heirloom rises two tiers an act.
- **The means that lessens a larger deck's cost (LN77)**: every built thing leaves the draw for the fight, so a deck
  of standing things thins as it builds; Tansy's removals; Deep Pockets and Saddlebag (keepsakes); Keep It Close.

## 7. Keepsakes (52)

Engine: `core` is expressible now with core passives (`ops.ts` triggers and statics); `course` needs the relic data
of section 11. Rows: L21 (a constraint of the course removed), B1.4 (the noise's upside raised or its cost softened),
L28 (variety), LN77, LN45 (3), LN53.

| # | Keepsake | Rarity | What it does (draft) | Engine | Row |
|---|---|---|---|---|---|
| K1 | Thick Coat | C | Wren starts each fight with Guard 6 | core: encounterStart block | |
| K2 | Heel of Bread | C | After each fight won, Wren mends 4 | core: caseClosed heal | |
| K3 | Keen Eye | C | Each card offer shows one card more | core: economy offerSize +1 | |
| K4 | Leather Grips | C | Wren starts each fight with Heft 1 | core: encounterStart applyStatus | L28 |
| K5 | Cold Chisel | C | Every foe starts each fight Cleft 1 | core | L28 |
| K6 | Scarecrow | C | Every foe starts each fight Cowed 1 | core | L28 |
| K7 | Cracked Bell | C | Every foe starts each fight with Crumble 3 | core | L28 |
| K8 | Quiet Boots | C | The first ore dug each fight makes no noise | course | B1.4 |
| K9 | Lucky Nugget | C | Each arrival felled pays 1 ore of the place's metal | course | B1.4 |
| K10 | Warm Mittens | C | Rime freezes one block fewer | course | L21 |
| K11 | Chalk Line | C | The card on the last block fires a tier higher | course | |
| K12 | Plumb Bob | C | The card on block 1 fires a tier higher | course | |
| K13 | Tally Stick | C | A harder fight pays 2 ore more | course | LN45 (3) |
| K14 | Hobnail Boots | C | Wren draws a card more on each fight's first turn | core: encounterStart draw (or the module's `draw`) | LN52 |
| K15 | Lamp Glass | C | A light makes night things shy in every place | course | LN53 |
| K16 | Pocket Mirror | C | The first unread foe each fight shows its next move | course: intentHidden | LN53 |
| K17 | Spare Lampstone | U | A Lampstone stands beside the course as each fight opens; it is a light | course | LN53, LN30 |
| K18 | Mossy Cairn | U | A Cairn on the last block does not cover the seam's face | course | L21 |
| K19 | Lime Mortar | U | A drystone wall at no health lies flat and keeps its block, and stands again at its next fire | course | L21 |
| K20 | Keld's Tongs | U | At the forge an edge's tier costs half the ore, rounded up | course: hub | L21 |
| K21 | Glow Moss | U | Every Lampstone counts as two lights | course | L21 |
| K22 | Deep Bit | U | Every card that digs digs any seam whatever its metal | course | L21, LN30 |
| K23 | Wool in the Ears | U | A spike's ring is not carried to the act's count | noise | B1.4 |
| K24 | Keld's Scale | U | At the forge every 2 ore count as 3 | course: hub | B1.4 |
| K25 | Deep Pockets | U | Wren draws a card more each turn | core: drawPerTurn (or the module's `draw`) | LN77 |
| K26 | Old Level | U | Every thing that stands fires a tier higher | course | |
| K27 | Sturdy Prop | U | Set a Prop adds two blocks | course | L21 |
| K28 | Trophy Tooth | U | Each foe felled gives Wren Heft 1 for the fight | core: enemyDefeated applyStatus | |
| K29 | Listening Stick | U | The rim shows the next two arrivals, and each comes a level lower | noise | B1.4 |
| K30 | Ore Sack | U | A fight won with nothing arrived pays 2 ore more | course | B1.4 |
| K31 | Echo Stone | U | Each mark of noise gives every foe Crumble 2 | course and noise | B1.4, L28 |
| K32 | Tansy's Favour | U | One removal an act at the door costs nothing | economy (new field) | LN77 |
| K33 | Leather Apron | U | Wren keeps up to 5 Guard into the next turn | course | |
| K34 | Brow Lamp | U | The front two foes are lit in every fight | course | LN53 |
| K35 | Cornerstone | R | A Cairn stands on block 1 as each fight opens (no card; it counts and lifts) | course | L21 |
| K36 | Sheepfold | R | A drystone wall stands on block 1 as each fight opens | course | L21 |
| K37 | Keld's Stamp | R | Every Pick counts as worked | course | L21 |
| K38 | Hanging Hook | R | Light the Room counts the other lights from the first | course | L21 |
| K39 | Seam Sense | R | Every seam holds half again its ore | course | L21, B1.4 |
| K40 | Tinker's Box | R | Every card fires a tier higher for each different status on the front foe | course | L28 |
| K41 | Double Bit | R | A card that digs on the face also does its ops | course | L21 |
| K42 | Shepherd's Crook | R | Two Raise the Folds add up | course | L21 |
| K43 | Stonemason's Gloves | R | Wren has Heft 1 more for each Cairn standing | course | |
| K44 | Prop Beam | boss | The course is a block longer in every place; Wren draws a card fewer | course | |
| K45 | Double Hook | boss | Block 1 fires twice; every Work makes 1 noise | course and noise | |
| K46 | Heavy Hammer | boss | Every edge fires a tier higher; the forge's prices are half again | course | |
| K47 | Bottomless Sack | boss | Ore paid as a fight closes is doubled; the bunk is shut to her | course and map | |
| K48 | Stone Heart | boss | Wren's health is 20 more; she mends nothing after a fight | economy | |
| K49 | Sun-Stone | boss | Every foe is lit in every fight; every foe starts each fight with Rise 1 | course and core | LN53 |
| K50 | Saddlebag | trader | The rightmost card left in hand stays into the next turn | core: endOfTurnKeep | LN77 |
| K51 | Lucky Coin | trader | Each fight won pays 10 gold more | core: caseClosed reward gold | LN28 (gold's use) |
| K52 | Tansy's Ledger | trader | The door offers one card and one keepsake more | economy (new field) | |

Boss keepsakes carry a price of their own (P1). The risk keepsakes (K8, K9, K23, K24, K29, K30, K31, K39) raise the
noise's upside or soften its cost (B1.4-risk-relics). Each road has a keepsake that lifts one of its constraints so a
player who finds it goes all in (L21): Cornerstone and Mossy Cairn, Sheepfold, Lime Mortar and Shepherd's Crook,
Keld's Stamp and Keld's Tongs, Hanging Hook and Glow Moss, Deep Bit, Seam Sense and Double Bit.

## 8. The run's offers (B5.14, LN45 (3))

| Where | Offered | Taken | Draft |
|---|---|---|---|
| A plain fight | 3 cards (one of the first-morning card's archetype) | 1 or none | odds C 6000, U 3500, R 500, rare pity -500 rising 100 a common |
| A harder fight | 3 cards at the elite's odds, its ore (as built), 1 keepsake | 1 card or none, the keepsake or none | odds C 4000, U 4500, R 1500 |
| A boss | 3 rare cards; 3 keepsakes of the boss's own | 1 of each or none | rares only |
| Keld's bench | a Cairn, a Drystone Wall, a Lampstone | 1 or none | |
| Tansy's door | 5 cards, 2 keepsakes, a removal | as gold allows | |

An act's path meets about four fights and a boss, so it shows about 15 cards and 3 to 5 keepsakes for at most 5
cards and 2 to 3 keepsakes taken. Offers exceed what can be taken in every act.

## 9. Each archetype at its strongest

Each deck below is the run's deck at the Old Country, with Tansy's removals taken. The starter's kept cards come
first. Forged tiers are what an act-3 run reaches with its ore.

| Road | Deck, card by card (draft) | What it does |
|---|---|---|
| **Cairn** | Pick, Pick, Mattock, Chisel, Brace, Lampstone; Drive Home (seed), Drive Home, Cairn, Cairn, Capstone, Guide Stone, Sighting Cairn, Shelter Stones, Cairnfall, Stand Behind the Stones, Get a Grip, Swing Through (18). Forge: both Drive Homes to roots-metal, Capstone and Cairnfall up. Keepsakes: Cornerstone, Mossy Cairn, Stonemason's Gloves | Work 1 lays Cairns (Cornerstone stands already). From Work 2 Guide Stone and Drive Home fire 616 a Work; Cairnfall sweeps when arrivals stack; Stand Behind the Stones when the Mason batters |
| **Mason** | Pick, Mattock, Brace, Drystone Wall, Lampstone; Raise the Fold, Buttress, Buttress, Overhang, Rampart, Gate Hurdle, Corner Post, Mortar, Mortar, Topple, Shoulder Stones, Lantern Wall (17). Forge: the Fold first, then walls. Keepsakes: Sheepfold, Lime Mortar, Old Level | The Fold and four walls strike about 220 a Work; each Mortar is a second strike; Rampart's mends are Guard |
| **Smith** | Pick, Pick, Pick, Mattock, Chisel; Temper, Set the Edge, Hone, Hammer, Auger, Splitting Maul, Keld's Heirloom, Edge on Edge, Sledge (14). Forge: every edge. Keepsakes: Keld's Tongs, Keld's Stamp, Heavy Hammer | Temper on block 1, four worked edges to its right: 10 tiers each, about 540 a Work; Edge on Edge fires a lake-iron Mattock four times |
| **Lamplight** | Pick, Mattock, Brace, Lampstone; Light the Room, Lampstone (bench), Glow Jar, Hanging Lamp, Hanging Lamp, Lamp Niche, Lens Stone, Shine Dust, Daybreak, Wake the Lights, Glare, Dazzle (16). Forge: Light the Room to roots-metal. Keepsakes: Spare Lampstone, Glow Moss, Hanging Hook | Lights accumulate one or two a Work; by Work 3 every foe gains 6M Crumble a Work (144 at roots-metal); Daybreak and Wake the Lights make a Work's stack strike twice |
| **Lode** | Pick, Pick, Mattock, Brace, Lampstone; Bring the Seam Down, Struck Lode, Auger, Plug and Feathers, Wedge, Follow the Vein, Follow the Vein, Tap the Seam, Muffle, Spoil Heap, Burst the Vein, Hush (17). Forge: the diggers first (the seam's metal), then Bring the Seam Down. Keepsakes: Deep Bit, Seam Sense, Wool in the Ears | Works 1 and 2 dig 15 to 20 ore behind Muffles and Spoil Heap's Guard; Work 3 brings it down for 360 to 480, Burst the Vein sweeps |

## 10. The rules this pool keeps

- **No cap for safety.** No condition switches growth off above a size, nothing is once a fight on a scaling
  source, and no flat number sits where peers scale (Burst the Vein and False Dawn now scale with M). The four limits
  of synthesis 8.1, each kept with its job: the course's eight blocks (the screen holds eight faces; not a growth
  cap); Struck Lode's one ore a Work (LN80 keeps it as built); one arrival a Work (a limit on the dark, not on the
  player); two Folds and two Tempers do not add up (the count is the kind, not the copies, so three scalers alone stay
  under the line). Shepherd's Crook lifts the Fold's limit for a player who finds it (L21).
- **Power with a price (P1).** Cairns and Temper hold blocks; the Fold, Temper and Light the Room ring and the ring is
  carried; the lode's count is noise. Risk-resource cards sit above the curve of their width: Plug and Feathers digs
  3D for one block, Shake Loose is two ore for one block, Roused turns marks into Heft.
- **Answers priced low.** One strategy's answer is one cheap block; general removal is dearer; a sweep is dearest.

| Against | The answer | Price |
|---|---|---|
| batter | Buttress | C, 1 block |
| reach | Overhang | U, 1 block |
| rime | Thaw-stone, Warm Mittens | C, 1 block |
| a snap | a wall laid left of the hits (the starter's) | 1 block |
| Rise | Knock the Wind Out | C, 1 block |
| a foe's Guard | Crack Their Shell; Pry Bar | C, 1 block; C, 2 blocks |
| hidden intent | Lampstone (starter); Eyes Open; Spare Lampstone | 1 block for a Work; C; U keepsake |
| night things | False Dawn | U, used up |
| arrivals | Ambush, Hush, Lure, Muffle | C or U, 1 block |
| one large foe | Splitting Maul; Cleft | U, 2 blocks |
| a room of foes | Sledge, Scree, Hammer and Tongs; Cairnfall | U, 3 or 2 blocks; R, spends the count |

- **The mechanic in the pool.** Each action of the course has cards that reward it: position (Shim, Duck Down, Mark the
  Spot, Read the Grain, Swing Through, Twice Over, Guide Stone, Read the Stones), building (every Cairn and wall, Hone,
  Corner Post, Thaw-stone), digging (the lode, Wedge, Auger, Spade, Keld's Heirloom), the light (the lamplight road,
  Eyes Open), laying over a thing on a full course (Tottering Cairn, Tumbledown Wall), widening (Set a Prop, Sturdy
  Prop, Prop Beam), the forge (the smith, Keld's Tongs, Keld's Scale), the noise (Roused, Echo Stone, Lucky Nugget).
- **Names in the game's own talk.** Trade words of a lone builder, a smith, a trader and an old digger: cairn,
  mortar, tinker, seam, vein, face, prop, hone, plug and feathers, spoil heap, rime. Checked against research.md's
  "Belongs to one game": no Slay the Spire status word (Heft, Crumble, Cleft, Cowed are ours), no whetstone, anvil or
  flame (the world has none; Quench became Set the Edge). Two names were changed to keep openings apart for
  `page.look-alike`: "Lampstone Dust" is Shine Dust, and the Lamplighter's card is Wake the Lights. "Rubble Wall"
  became Tumbledown Wall, since Rubble is Hard's junk.

## 11. What the engine cannot express yet

The course's ops (`types.ts` `CourseOp`) express 26 of the 98 cards as written. The rest need these, grouped by the
unit that would build them. Each names its first card.

| # | Needs | Shape (smallest) | First card |
|---|---|---|---|
| 1 | Foes gain a status | `{ op: "status", who, status, stacks: Size }` | Adze |
| 2 | Wren gains a status | `{ op: "gain", status, stacks: Size }` | Get a Grip |
| 3 | Statuses by a count | `{ op: "statusPer" \| "gainPer", ..., count }` | Pen Them In, Lean on the Stones |
| 4 | Crumble ticks now | `{ op: "tick", who }` | Daybreak |
| 5 | A foe loses its Guard or Rise | `{ op: "strip", who, what: "guard" \| "rise" }` | Pry Bar |
| 6 | The count `light`, read on the course and beside it | `FeedKind` gains `light`; `fedCount` reads beside for it | Light the Room |
| 7 | A thing feeds two kinds, or counts two | `feeds: FeedKind \| FeedKind[]`, `weight?: 2` | Sighting Cairn, Capstone |
| 8 | Counts for hits, tiers and Guard | `tierPer`, `guardPer`, `guardRise`, `hitOnce` with `count` in FeedKind, `worked`, `oreDug`, `marks`, `foes`, `statuses`, `crumble`, `kinds`; `hitPer`'s `per` a Size | Read the Stones |
| 9 | Light the Room's Crumble by the lights | `{ op: "crumbleRise", who, size, count: "light", from }` | Light the Room |
| 10 | A built thing's last act | `onFall: CourseOp[]` (broken, thrown down, laid over) | Tottering Cairn |
| 11 | Walls of more kinds | `wall.steady`, `wall.catches`, `wall.bites: Size \| status`, `wall.guards` | Buttress |
| 12 | Throw down a kind for its count | `{ op: "fell", kind, who, size }` | Cairnfall |
| 13 | Walls mend or strike now; walls to the right mend more | `{ op: "mend" }`, `{ op: "strike" }`, `{ op: "wallsRight", size }` | Mortar |
| 14 | Things beside fire again; a second Work | `{ op: "refire", what: "beside" }`, `{ op: "again" }` | Wake the Lights, Long Shift |
| 15 | The row: worked, fires by count, spread, lit tier | `asWorked`, `timesPer`, `spread`, `litTier` | Set the Edge |
| 16 | The dig | `digs` with `deep` and `alsoHits`; `{ op: "digAt", at }`; `{ op: "seam", n }`; `ore` (paid unheard) | Auger |
| 17 | Overkill carries | `hit.carry` | Splitting Maul |
| 18 | Guard kept, Guard against the dark | `holdGuard`, `guardSeen` | Hunker |
| 19 | Foes reordered; the newest arrival | `pull`, `push`; `Who` gains `newest` | Rope and Pulley |
| 20 | The noise from a card | `hush`, `lure` (a word to the noise module through the course) | Hush |
| 21 | No rime while it stands; keep a card; heal | `noRime`, `keep`, `heal` | Thaw-stone |
| 22 | The forge raises two tiers | card data `forgeStep` | Keld's Heirloom |
| 23 | **Keepsakes the course reads** | `RelicDef.mech` (core `MechData`), and the course reading the run's keepsakes at a fight's start, at each Work and at its close: `startsWith`, `len`, `fireTwice`, `tierAt`, `countsAs`, `faceKeep`, `flatKeeps`, `forge`, `oreWorth`, `ringQuiet`, `arrivalOre`, `deep`, `seamMore`, `addsUp` | Cornerstone |
| 24 | The first morning draws three of five | `firstChoice: { at, cards, pick: 3 }` by the run's key | the seeds |
| 25 | An offer leans to the road | `Economy.offerLean`: one card of each fight's offer from the first-morning card's archetype | every offer |

Items 1 to 22 are the course module's (the gameplay lane). Items 23 to 25 are core's, an ask to the harness each: no
such ask is filed by this seat, because a blind draft lands nothing; the seat that lands the pool files them. Every
new op also needs its line in the client's `table.tsx` `opLine`, or a hand that holds the card goes blank (LN107,
B5.29-renders).

## 12. The plan as this draft would write it (`bible/plan.ts`)

- `counts`: `archetypes: 5`, `roads: 5`, `spikes: 4` (the Fold, Temper, Light the Room, Struck Lode), `seeds: 3` of 5,
  and A3's own: reward cards 98, keepsakes 52, statuses 6.
- `growth` gains "the statuses: Heft on every hit, Cleft on every hit taken, Crumble at every foe's turn"; the roads'
  line names five counts.
- `archetypes` stays the five; each now holds a road.
- Promises rewritten: 5 (Temper keeps its block; Light the Room and lights go beside); 12 (Light the Room counts
  lights; Struck Lode grows); 29 (Temper: every edge to its right fires rise(k) tiers higher, k the worked edges to its
  right; it keeps its block; two do not add up); 31 (three of five); 33 (Light the Room's Crumble by the lights).
- Promises added: 35, a status lasts past the turn it is put on; 36, a light beside the course is still a light the
  lamplight road counts; 37, Capstone counts two Cairns and a bridge counts for both its kinds; 38, Cairnfall frees
  the blocks it throws down; 39, no reward offer holds a starter card; 40, a boss offers rare cards only, and the rare
  chance rises with each offer that holds none.
- `unfired`: none by design.
- Each owner number this draft builds (none of the owner's is a card number) keeps its dated comment where it lives.

## 13. The asks this stage must close

This seat answers none with `pnpm yard ask`: a blind draft lands nothing, and an ask answered by a design the
synthesis may not take would close on a promise. The seat that lands the pool answers each with what it built. How
this draft answers each:

- **T5-pool-copies.** No starter card is offered (rarity `starter`); the bench makes a wall, a Lampstone or a Cairn;
  each road has seven kind cards that differ from the starter's, and 29 neutral cards differ from it too. Theory
  (LN86): a copy of a Brace can never be better than the Braces it sits among, so it costs the deck place and gives
  nothing; a card that reads a count or moves the row is better than a plain card wherever its partner is.
- **T5-first-minute.** The second fight's deck is the starter with a seed and one reward. Under this pool every seed
  is positional (Temper now lifts only to its right, so its place matters as soon as one edge is worked), and most
  commons are positional (Set the Edge, Shim, Duck Down, Mark the Spot, Lamp Niche, Get a Grip, Read the Stones).
  Theory: the line fails because 10 of 12 cards are plain; with the seed and a positional first reward, 5 of 12 care
  for their place (with the Chisel, the wall and the Lampstone). Probe to run before any ruling: `first-minute.ts`
  `SECOND_FIGHT_DECKS` with Drive Home and a Cairn, the Fold and a Buttress, Temper and Set the Edge. If it stays under
  44.8%, the ruling this draft asks is that the line be read on the deck at the meadow's boss (starter, seed, three
  rewards), since LN109's plain starter is the owner's design (LN77).
- **T5-lightroom-want.** Light the Room is rebuilt as the lamplight road's scaler (section 2). Theory for the cairn
  road and the smith: both hit one foe at a time and lose Act 3's several-foe fights (King's Folk, the Menders,
  lamp-eaters), and Light the Room's Crumble strikes every lit foe without a block after its Work. Arranged means
  lights: Sighting Cairn makes the cairn road's own Cairns lights, and Lamp Niche and Lens Stone sit left of the
  smith's edges. Its far-stronger risk with nothing arranged is nil (one other light gives no step).
- **T5-p34-kind.** Each road has partners outside its counted kind that lift it by multiplying its scaler: the cairn
  road Heft (Get a Grip, Lean on the Stones multiply Drive Home's hits), Read the Stones and Swing Through; the mason
  Mortar, Corner Post and Shoulder Stones (more mends, more strikes); the smith Set the Edge, Hone and Edge on Edge.
  Theory: a card outside the kind cannot pay back a deck place (14 to 15 points, LN104) when it adds a small channel
  of its own, and can when it multiplies the scaler's output. So promise 34's words can stand as written; the probe
  is promise 34's own test with these partners.

## 14. The owner's rows for this stage, as this draft takes them

| Row | How |
|---|---|
| L52, L102, B5.21-card-words, LN159 | Every card is ops; text is rendered. Temper's words fall from 78 to about 25, the Fold's from 79 to about 30, Light the Room's from 67 to about 30; a kind's rule goes to its keyword's tooltip |
| L122 | Crumble, and the lamplight road built on it; Heft with the multi-hit cards; two builds whose largest channel differs |
| L124, bold.spike-proved | Each road's spike is proved with its partners (section 4); the ladder's jump stays |
| P6 | Each card names the decks it is for; the fire census is the landing seat's gate |
| P8 | No owner number of a card; the dated comments of LN109, LN117 and the forks stay where they live |
| B5.14-rarity-boss | Boss offers rares only; rare pity -500, +100 |
| B5.24-routes, LN44, LN63 | Five arranged routes, each count a kind laid, none at its height alone |
| LN70 | No card carries a deck with nothing arranged: the scalers read at or under a Pick alone; the riskiest with nothing arranged are named under Done and open |
| B5.27-map-made | The map is as A1 built it; this pool adds the bench's three kinds and the harder fight's keepsake |
| L52-examples | Each added promise (35 to 40) needs its example test, the landing seat's |
| LN73, LN75, LN77, LN84 | The rival roads stand; copies are not asked to lift a road; the starter stays weak; partners outside the kind lift each road |
| LN78, LN79, LN80, LN81, LN85, LN86, LN87, LN88 | Light the Room rebuilt from its tested cause (its count grew by waiting and its block cost more than it gave); Struck Lode as built; every card names its decks, so the dud census reads each in the deck it is for |
| LN89, LN90 | The players' play (a lifter first) is A2's and as built; Read the Stones and Guide Stone are new lifters the leaf must place first, which the landing seat's behaviour tests hold |
| LN106, LN107, B5.29-page-says, B5.29-renders, B5.29-look-alike | Every new op needs its `opLine` (section 11); names changed so two cards do not open alike |
| B5.29-fights-end | Every defence in the pool has a price; walls that mend for ever are as built (LN55 is A1's) and nothing here adds a stall: Hunker keeps Guard one turn, Rampart's Guard falls each turn |
| B5.29-wins-through, B5.29-growth-use | Measures with the measuring player after `pnpm sim:fit` (LN166) |
| LN135 | The course, the dig, the light and the roads stand as they are; the pool adds to them |
| LN136, LN137, LN143, LN144 | Section 4.1: the cairn road's late decisions; every road's |
| LN138, LN139, LN145, LN146, LN147, LN149, LN150 | Temper keeps a block like a Cairn and its lift halves; it still lifts the starter's own edges |
| LN140, LN141 | The Fold's numbers unchanged until measured in its decks; Rampart, which also pays twice, is named for the same care |

## 15. The most broken things a player could do with this pool, worst first

1. **Guide Stone, Twice Over and Drive Home on a widened course.** Old Country with a prop (7 blocks): Cairn, Cairn,
   Guide Stone, Twice Over (3 blocks), Drive Home. Count 3, Drive Home at roots-metal plus 2 tiers (44): 7 hits, fired
   three times (two "fires twice" add): 924 a Work, 1,000 with Heft. The King (600) falls on the second Work.
2. **Edge on Edge under Temper.** Temper, Edge on Edge, a lake-iron Mattock, two worked Picks: k 3, 6 tiers; the Mattock
   (tier 9, 74) fires four times for 600 and the Picks 128: about 730 a Work in the Old Country.
3. **Light the Room with Glow Moss, Spare Lampstone and Hanging Hook.** Three keepsakes make the count start at once:
   by Work 2 five lights, 15 steps, 360 Crumble a Work at roots-metal to every foe, and Daybreak doubles the stack.
4. **Bring the Seam Down after a vein and two Follow the Veins, behind Swing Through.** 20 ore at roots-metal, 480,
   twice: 960 in one Work, paid with six marks of noise the boss's room never sees if he falls first.
5. **Keld's Stamp and Temper.** Every Pick worked: the starter's three Picks are the count with no ore spent.
6. **Cornerstone and Capstone.** The count starts at three on the first Work: Drive Home 7 hits from Work 1.
7. **Mortar loops under the Fold.** Each Mortar is a mend and a strike for every wall; Swing Through before one
   Mortar and a second Mortar make four mend rounds in a Work, about 1,000 from a bluesilver Fold and four walls.
8. **Rampart under the Fold.** Every mend is Guard too; a wall deck that cannot be hurt while it strikes.
9. **Cast the Light before Drive Home.** Eleven hits to every lit foe: a sweep with the cairn road's single-target hit.
10. **Cairnfall, then build again with Tottering Cairns and a prop.** A sweep every second Work in a long fight.
11. **Lens Stone with Read the Grain and Temper.** Lit foes take every edge one tier higher on top of Temper's lift.
12. **Heft from Roused and Trophy Tooth with Scree.** Late in a loud fight, Heft 8 on rise(c) hits to every foe.
13. **Echo Stone with a deliberately loud lode deck.** Every mark gives every foe Crumble 2: the noise pays for itself.
14. **Keep It Close holding Twice Over or Cairnfall** for the one Work that ends a boss.
15. **Hunker and Leather Apron behind Brace the Door.** Guard carried from turn to turn in a several-foe fight.
16. **Shepherd's Crook and two Folds.** The step doubles; the mason with four walls doubles its strikes.
17. **Shake Loose with Struck Lode and Burst the Vein.** Loose ore is counted, paid and swept, without a seam.
18. **Bottomless Sack with Pocket the Nugget.** Ore doubled: the smith forges every edge to the place's metal an act early.

The list is long, and every entry is arranged: none of the eighteen is reached by one card with the starter.

## 16. Decisions where the owner would have been asked

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Temper keeps its block and lifts only edges to its right, at `rise(k)` | Keep it beside and cut its size only; or keep `2 x rise(k)` with the block | LN147 names the Cairn's place as the price Temper lacks; at equal investment in the caves, `rise(k)` with the block reads 118 a Work against the cairn road's 122, where the built rule reads 238 on the same four blocks and 292 with the fifth block its `beside` frees (section 4) | Set `temperPer` 2: the block alone stays |
| Light the Room is the lamplight road's scaler, beside the course, counting lights for Crumble | Keep it as built and retune its Shine; or make it a standing `litTier` | It grew by waiting (LN44) and was a dud in every road but the mason (T5 r9); a count of lights is a kind the player lays; Crumble answers L122 | Keep its built ops; Lens Stone carries `litTier` |
| Four statuses on core's four behaviours, Cowed at core's 2/3 | Statuses of new behaviours | Core already has the behaviours and factors; L116's fault is duration, which "spares fresh" mends | Change `exposedBps` or `shakenBps` in the content's tuning |
| Starter kinds are not rewards | Keep them offered | T5-pool-copies: a third of offers were copies | Set their rarities back to common |
| Three of five on the first morning | The three as built | Two archetypes otherwise reach their scaler only as a rare | Set `pick` to the list's length |
| One card of each offer leans to the road | Plain odds | 7 kind cards in 98: an offer of three holds one about 1 time in 5 | Drop `offerLean` |
| 98 cards and 52 keepsakes | A smaller pool | `content.counts`; a smaller pool would share structures | Cut the neutral commons first |
| The four asks are left open for the landing seat | Answer them from the draft | A draft that the synthesis may not take lands nothing | Answer each with this report's section 13 |
| The harness needs of section 11 (items 23 to 25) are not filed as asks | File them now | Three blind drafts filing their own core needs would fill the ask list with needs of pools never built | The landing seat files the ones its pool keeps |

## Done and open

**Done.** One complete blind pool design: 98 reward cards in five roads and neutral, 52 keepsakes, 6 statuses, the
starter, the seeds, the bench, the offers and the economy; each road's scaler, count, partners, height and cost; each
archetype's best deck; the rules kept; what the engine lacks; the plan's changes; how each of the four asks would be
answered; and the list of broken things.

**Open.** Nothing here is measured: every height above is worked by hand from the tier table, not played. Before any
number is trusted, the landing seat builds the pool, runs `pnpm sim:fit` (LN166), measures each road with its
partners by the measuring player, and reads the band checks (`balance.growth-pays`, `bold.far-stronger`,
`bold.routes`, `bold.spike-proved`, `content.card-words`, `content.dud-census`). The riskiest with nothing arranged
are Twice Over, Lens Stone (the meadow's front foe is always lit) and Hunker.
