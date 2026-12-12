# A3 r1, draft-1: the pool of *The King Below* (delve), one set design

Seat `draft-1`, stage A3 (the pool), round 1, part 0, shape `several`. Blind: written without the other drafts.
Lane read: `yard-trunk-lanes/gameplay` at `f364e58e6`. No file in a lane was changed. Notes:
`run/notes/A3-r1p0-draft-1.md`.

**Every number in this report is a draft number.** Each follows the course's ladder (M and D by tier, 2.7 of
`docs/yard/delve/mechanic/synthesis.md`) and errs high, so tuning can come down from strong. No target's number is
written here as this seat's own: targets are named by their key in `yard/harness/targets.ts`.

## 0. The pool on one page

- **Size.** 95 reward cards (46 common, 33 uncommon, 16 rare, the three first-morning seeds among them), the
  starter's 6 kinds (kept out of the reward offers), 54 keepsakes (18 common, 16 uncommon, 10 rare, 7 boss, 3 at
  Tansy's counter) and 7 statuses (2 kept, 5 new). `content.counts` asks about 100 cards and 50 to 60 relics.
- **Six archetypes, six routes, no shared partners.** The three roads stay: the cairn road (Drive Home counts Cairns),
  the mason (Raise the Fold counts walls), the smith (Temper counts worked edges). Lamplight gets a route of its own
  (Light the Room counts the lights you set). Lode gets two counts the game already keeps (ore dug, the fight's noise
  marks). A sixth archetype, the **quarry**, carries a damage-over-time status, **Cracks**, as L122 asks.
- **The owner's three named cards.**
  - *Temper* (LN138, LN145, LN147, LN149): it keeps its block for the fight, as a Cairn does, and lifts only the edges
    to its right, by half its old step. Its idea stays (LN146): a one-time power-up of the attack cards the run
    starts with.
  - *The Cairn and Drive Home* (LN136, LN143, LN144, LN150): the cairn road gets more than one thing to decide and
    something to do late. Cairns of four kinds, three payloads with different shapes, a cash-in (Landslide) that
    spends the count, a draw engine (Counting Stones), and a rare that makes every card a payload (Capstone).
  - *Raise the Fold* (LN140): its numbers do not move. It is measured in the decks built for it first.
- **Light the Room** (LN78, LN87, LN88, ask `T5-lightroom-want`) stops growing by itself. It reads the other lights
  you set this fight and makes every hit on a lit foe fire tiers higher. So it multiplies the hits a cairn or smith
  deck already makes, which is what repays its deck place.
- **No copies of the starter in the offers** (ask `T5-pool-copies`, LN77). The starter's six kinds are rarity
  `starter`. A road's own kind still comes: Keld's bench makes a Drystone Wall, a Cairn or a Hone, and the offers
  hold other walls, other Cairns, other lights and other edges.
- **Keepsakes** are read by the modules by their id, the third game's pattern (`yard/games/beast/content/relics.ts`,
  core `RelicDef.says`). The pack has none today (ask `G2-keepsakes`).
- **What the engine lacks** is in section 10: about forty operation shapes and fields for the course, one status
  behaviour for core, and ten named points where the course reads a keepsake.

## 1. How effects are written here

Each card is its course data (`CourseCardData` in `yard/games/delve/mechanics/types.ts`): its width, its kind
(`edge`, `move`, `stands`, `spike`), `beside`, `digs`, `usedUp`, `feeds`, `wall`, `spike`, and its ops in order.

- Sizes are the course's `Size`: `M` is `{m: 1, plus: 0}`, `2M+2` is `{m: 2, plus: 2}`. M and D are read at the tier
  the card fires at.
- `rise(n)` is n(n+1)/2: 1, 3, 6, 10, 15 (rule `course.count`).
- Counts a card reads: `cairns` and `walls` (things of that kind standing, as `FeedKind` reads them), `worked`
  (worked edges laid this Work, standing.ts `isWorked`), `oreDug` (the seam's and the loose this fight), and four
  new ones: `lights` (cards with a `light` op built this fight), `marks` (the fight's noise marks passed), `edges`
  (edges laid this Work), `cracks(foe)` (that foe's Cracks).
- An op or field marked **★** is one the course does not have yet. Section 10 gives each its type and the cards that
  need it. Everything unmarked is in `CourseOp` today.
- A keepsake read by the course is written `course@<point>: <ops>`; one written in core's own passives is written
  `core: <trigger> → <op>` (`Trigger`, `StaticMod` in `yard/packages/core/src/ops.ts`).

## 2. Statuses

L27 asks for buffs and debuffs, each with cards that apply it or read it. L116 says a status that ends with the turn
it is applied in is weak. L122 asks for a damage-over-time status strong enough to carry a build. Core's four
behaviours (`yard/packages/core/src/statuses.ts`) carry five of the seven; Mortar needs a behaviour core leaves to
the module.

| Status | On | Core behaviour | Ticks | What it does | Applied by | Read by |
|---|---|---|---|---|---|---|
| Rise (kept) | foes | `hitBonus` | never | each of its owner's hits deals 1 more a stack | foes' moves; arrivals' levels | Take Down a Peg (strips it) |
| Ravenous (kept) | foes | `hitBonus` | never (the course sets it) | the caves' dark on an unlit night thing | the course | every light |
| **Cracks** (new) | foes | `overTime` | **never** | its owner loses its Cracks in health as its turn starts; Guard does not stop it; it never falls by itself | Wedge, Hairline, Cleave Line, Plug Drill, Quarryman's Bar, Brittle Ground; keepsakes Bag of Wedges, Cracked Bell | Split the Stone, Feather and Plug, Run the Crack, Shatter, Hold the Split, Every Weak Spot; keepsakes Splitting Wedges, Every Colour of Stone |
| **Undermined** (new) | foes | `takesMore` (3/2) | `sideEnd`, `sparesFresh`: one stack a turn | hits on it deal half again, for as many of its turns as it has stacks | Sap, Adze; keepsake Every Colour of Stone | Every Weak Spot |
| **Blinded** (new) | foes | `dealsLess` (2/3) | `sideEnd`, `sparesFresh` | its hits deal a third less, for as many of its turns as it has stacks | Foxfire, Moonstone, Bright as Noon; keepsakes Glass of Glowworms, Lampstone Dust | Every Weak Spot |
| **Heft** (new) | Wren | `hitBonus` | never | each hit her cards land deals 1 more a stack, for the fight | Spit on Your Hands; keepsakes Heavy Gloves, Heavy Head | every card that hits more than once: Drive Home (1 + rise(c) hits), Hail of Stones (M hits), Two-hand Hammer, Stone Rain, each wall's strike under the Fold |
| **Mortar** (new) | Wren | ★`moduleRead` (core does nothing; the course reads it) | never | each wall mends this much more each time it fires | Mortar Up; keepsake Lime Mortar | every wall; under Raise the Fold each wall strikes for what it mends, so Mortar is struck again by every wall at every Work |

Why these and not others:

- **Cracks never falls.** Fights are short (the fitted pilot's median fight ends by turn 2, A2's `sim:ends`), so a
  damage over time that falls by one a turn never carries anything. One that stays is a real channel, and its
  multipliers (Feather and Plug doubles it, Split the Stone ticks it now, Swing Through fires an applier twice, the
  ladder sizes every applier by M) make it carry a build. It does not grow by itself: only a card adds to it.
- **Undermined and Blinded last as many turns as their stacks**, so L116's weak status (gone with the turn) cannot
  happen, and a second application lengthens the first.
- **The names** avoid the reference game's set (Strength, Vulnerable, Weak, Poison: research.md "Belongs to one
  game") and avoid looking like a card: the status is Blinded, not Dazzled, because the card Dazzle applies nothing
  (B5.29-look-alike).

## 3. The starter and the first morning

**The starter stays as LN109 built it** (LN77: weak basic attacks and blocks any deck could hold): three Picks, a
Mattock, a Chisel, three Braces, a Drystone Wall and a Lampstone, all stone, and Rubble on Hard. It teaches every
mechanic action in the first fight: the Chisel changes the card to its right; the wall and the Lampstone stand; the
Picks and the Mattock dig on the face; the Braces guard; and on the meadow a wall laid to the left of the hits turns
the wolves' snaps.

| Starter kind | W | Course data (unchanged) | Rarity in this pool |
|---|---|---|---|
| Pick | 1 | edge, digs 1: `hit(front, M)` | `starter` (no reward offers it) |
| Mattock | 2 | edge, digs 2: `hit(front, 2M+2)` | `starter` |
| Chisel | 1 | edge: `hit(farthest, M)`, `tier(next, 1)` | `starter` |
| Brace | 1 | move: `guard(M+1)` | `starter` |
| Drystone Wall | 1 | stands, feeds `wall`, `wall(health 2M, mend M)` | `starter`; Keld's bench makes it from stone |
| Lampstone | 1 | stands, beside: `light` | `starter` |

The six leave the reward offers because a copy of a Brace cannot be better than the cards it sits among (LN77), and
the T5 r9 census read most of them at -10 to -17 points on two roads (ask `T5-pool-copies`). T5 r4 had made them
offered because a run could not get a second wall; now the bench makes walls and Cairns, and the offers hold other
walls (Turf Wall, Palisade, Rampart), other Cairns, other lights and other edges.

**The first morning stays as promise 31 says**: Keld offers Drive Home, Raise the Fold and Temper, and Wren takes
one. Each is its road's scaler and none of its partners.

## 4. The cards

The tables give width (W), kind, rarity (C, U, R), the course data and what the card is for. "Seed" marks a
first-morning card.

### 4.1 The cairn road (11): stones that stand, and what you do with them

The count is the Cairns standing (`feeds: "cairn"`). The road's height is Drive Home behind three or four Cairns; its
late game is the choice of payload, and when to spend the count.

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Cairn | 1 | stands, feeds cairn | U | `tier(right, 1)` | the plain Cairn, as built; the bench makes it |
| Waymark | 1 | stands, feeds cairn | C | `light` | a Cairn that lights and keeps its block: answers the dark for the cairn deck and is a light for Light the Room |
| Leaning Stack | 1 | stands, feeds cairn, ★`fragile` | C | `tier(right, 2)` | two tiers to its right, but it falls to the discard pile the first time a hit passes Wren's Guard: a Cairn that asks you to defend it |
| Standing Stone | 1 | stands, feeds cairn | U | `guard(M)` at every Work | a Cairn that guards: the cairn deck's defence that also counts |
| Lay a Stone | 1 | move | C | ★`build(cairn, next)` | builds a Cairn that is no card on the next free block, for the fight; two blocks for one Cairn, again each time it is drawn |
| Capstone | 1 | stands (no Cairn) | R | ★`tierPer(laid, cairns, 1)` | every card laid this Work fires a tier higher for each Cairn standing: every card becomes a payload. It is no Cairn and does nothing alone |
| Drive Home | 1 | move | U, seed | `hitStanding(front, M, cairns, base 1)` | as built: 1 + rise(c) hits of M |
| Stone Rain | 2 | move | U | ★`cairnsStrike(every)` | each Cairn standing strikes every foe for its own M: the cairn deck's answer to a room of several |
| Landslide | 1 | move | R | ★`topple(cairn, every, rise × 2M)` | throws down every Cairn standing: every foe takes rise(c) × 2M; the Cairns go to the discard pile and free their blocks. The cash-in: the whole count spent, built again later |
| Shelter of Stones | 1 | move | C | `guard(M)`, ★`guardPer(cairns, M)` | Guard M, and M more for each Cairn standing |
| Counting Stones | 1 | move | U | ★`drawNext(per cairns, 1)` | draw a card more next turn for each Cairn standing: a full course of Cairns feeds a fuller hand |

What the cairn road decides now, late as early (LN136, LN137): which Cairn kinds to build where (the Leaning Stack
next to the payload, the Waymark where the dark is, the Standing Stone where the hits come); which payload this Work
(Drive Home on one foe, Stone Rain on many, Shelter when the intents are large); when to spend the count with
Landslide and build again; and whether Capstone's block is worth more than a fifth Cairn's.

### 4.2 The mason (12): walls that mend and strike

The count is the drystone walls standing, from the second (`feeds: "wall"`, rule `course.fold-strike`). Raise the
Fold's numbers do not move here (LN140).

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Raise the Fold | 1 | spike, wall | R, seed | as built: `foldMend(front, walls, from 2)`, `wall(2M, M)` | the mason's scaler |
| Turf Wall | 1 | stands, feeds wall | C | `wall(M, M)`, ★`fall: flat` | at no health it lies flat, keeps its block and stands again at its next fire, where a drystone wall leaves: the wall that outlasts batter |
| Palisade | 1 | stands, feeds wall | U | `wall(2M, M)`, ★`thorns(M)` | a foe whose hit strikes it takes M |
| Rampart | 2 | stands, feeds wall ★weight 2 | R | `wall(4M, 2M)` | counts as two walls; two blocks |
| Buttress | 1 | stands (no wall) | U | ★`mendWalls(right, M)` at every Work | every wall to its right mends M more; under the Fold that is M more struck by each |
| Gatepost | 1 | stands (no wall) | C | ★`unbatter(right)` | batter strikes the walls to its right as a plain hit: cheap counterplay to battering foes |
| Topple | 1 | move | C | `topple(front)` as built | throws down the walls to its left for their health |
| Rebuild | 1 | move | U | ★`rebuild(wall, next)` | a drystone wall from the discard pile is built on the next free block; under the Fold it strikes as it stands. Topple, then Rebuild |
| Raise a Course | 1 | move | U | ★`mendWalls(all, own)` | every wall mends its own mend now; under the Fold each strikes for it |
| Mortar Up | 1 | move | C | ★`status(self, mortar, M)` | gain Mortar M for the fight |
| Throw the Coping | 1 | move | U | ★`wallsStrike(front, half, spend)` | every wall hits the front foe for half its health and loses that much: wall health spent as blows |
| Behind the Wall | 1 | move | C | ★`guardFrom(frontWall)` | Guard equal to the health of the wall nearest the foes |

### 4.3 The smith (10): worked edges in a row

The count is the worked edges (above the starter's tier) laid to Temper's right.

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Temper | 1 | spike, **stands on its block** | R, seed | ★`edgeTier(right, worked, rise × 1)`; spike `{grows: 0, ring: "ring"}` | every edge to its right fires rise(k) tiers higher, k the worked edges to its right; it keeps its block for the fight (LN147). Two Tempers do not add up |
| Quench | 1 | move | C | ★`worked(next)` | the next edge counts as worked this Work |
| Hone | 1 | move | C | ★`tierKeep(next, 1)` | the next card gains a tier and keeps it for the rest of the fight; a honed stone edge is worked from then on. The bench makes it |
| Adze | 1 | edge, digs 1 | C | `hit(front, M)`, ★`status(front, undermined, 1)` | an edge that opens the front foe to the cards after it |
| Hatchet | 1 | edge | C | `hit(farthest, 2M)` | a thrown edge for the back of the room |
| Edge Guard | 1 | edge | C | `hit(front, M)`, `guard(M)` | an edge that guards: defence in a row of edges |
| Two-hand Hammer | 2 | edge | U | ★`hits(front, 2M, times 2)` | two hits: Heft counts twice |
| Crowbar | 2 | edge | U | `hit(front, 3M)` ★`overflow` | what passes the front foe's health hits the next foe: general removal |
| Sledge | 3 | edge | U | `hit(every, 2M+2)` as built | every foe |
| Keld's Mark | 1 | move | R | ★`worked(laid)`, ★`noise(2)` | every edge laid this Work counts as worked; it rings twice. With Temper it makes the starter's stone edges count, for a price |

### 4.4 Lamplight (10): lights set down, and hits on what they show

The count is the lights set down this fight (`lights`: each card with a `light` op that has been built this fight,
and each light a keepsake sets).

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Light the Room | 1 | spike, beside | R | `light`, ★`litTier(lights, rise, self: false)`; spike `{grows: 0, ring: "ring"}` | every foe is lit; while it stands, every hit on a lit foe fires rise(L) tiers higher, L the other lights set this fight. It rings at every Work |
| Glowworm Jar | 1 | stands, beside | C | `light`, ★`drawNext(1)` when built | a light that also draws a card next turn |
| Moonstone | 1 | stands (keeps its block) | U | `light`, ★`status(front, blinded, 1)` at every Work | a light that holds a block and keeps blinding |
| Mirror Stone | 1 | stands (no light) | R | ★`countDouble(lights)` | every light set this fight counts twice for what counts lights |
| Dazzle | 1 | move | C | `hit(lit, M+1)` as built | hit every lit foe |
| Lamp in the Eyes | 1 | move | C | ★`hitIf(front, lit, 3M, else M)` | a big hit on a lit front foe |
| Bright as Noon | 1 | move | U | ★`statusPer(lit, blinded, lights, 1)` | every lit foe is Blinded one turn for each light set this fight |
| Foxfire | 1 | move, used up | C | ★`status(every, blinded, 2)` | every foe Blinded two turns |
| False Dawn | 1 | move, used up | U | `stone(night, 2M)` (was a flat 10) | every night thing loses its next move and takes 2M |
| Night Eyes | 1 | move | C | ★`reveal` | every foe's next move shows this turn: the cheap answer to a hidden intent that is no light (LN43, LN53) |

### 4.5 Lode (15): dig deep, loud, and live off it

Two counts the game already keeps: `oreDug` and `marks`. Struck Lode stays exactly as it is (LN80).

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Burst the Vein | 1 | move | C | `hitPer(every, oreDug, ★per M)` | every foe takes M for each ore dug this fight (was 1 an ore) |
| Struck Lode | 1 | spike, stands | R | as built (LN80) | weak in a fight, a source of ore for a player who is ahead |
| Muffle | 1 | move | C | `muffle(right)` as built | digs to its right are quiet |
| Gad | 1 | edge, digs 2 | C | ★`dig(1, any)` | digs D from the seam wherever it is laid; on the face it digs 2D |
| Follow the Vein | 1 | move | C | ★`faceAt(next)` | the next card digs as if it stood on the face |
| Hammer and Gad | 2 | move | U | ★`dig(all, any)` | digs out every ore left in the seam at once, each heard |
| Dowsing | 1 | move | C | ★`seamAdd(D)` | the seam holds D more ore |
| Ore Cart | 1 | stands | U | ★`oreExtra(1)` | each seam ore dug while it stands puts one more ore in the pack; that ore is not heard and not counted as dug |
| Mother Lode | 1 | stands | R | ★`oreCountsTwice` | each seam ore dug counts twice for what counts ore dug (Burst the Vein, Tailings Heap) |
| Tailings Heap | 1 | stands (no drystone) | C | `wall(★health 2 × oreDug, mend 0)` | a wall as tall as what was dug |
| Deep Echo | 1 | move | U | ★`repeat(next, marks)` | the next card fires once more for each mark the fight has passed: noise as a doubler |
| Bell Pit | 1 | stands | U | ★`onMark(every, 2M)` | each time the fight passes a mark, every foe takes 2M |
| Ambush | 1 | move | C | `hit(★arrived, 3M)` | every foe that came in this fight takes 3M: cheap counterplay to the noise's arrivals |
| Hush | 1 | move | C | ★`hush(3)` | the fight's noise falls by 3; marks passed stay passed |
| Pay Dirt | 1 | move | R | ★`spendOre(2, [hit(every, 5M)])` | pay 2 ore from the pack and every foe takes 5M; with no ore, nothing. A play for a player who is ahead (LN81) |

### 4.6 The quarry (11): Cracks that never close

The count is a foe's Cracks. The quarry is quiet until it doubles.

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Wedge | 1 | move | C | ★`status(front, cracks, M)` | the plain applier |
| Hairline | 2 | move | C | ★`status(every, cracks, M)` | every foe |
| Cleave Line | 2 | edge, digs 2 | C | `hit(front, M)`, ★`status(back, cracks, M)` | hit the front foe, crack every foe behind it |
| Plug Drill | 1 | edge, digs 1 | C | `hit(front, M)`; ★on the face: `dig` and `status(every, cracks, D)` | a digger whose dig cracks the room |
| Quarryman's Bar | 1 | stands | U | ★`status(front, cracks, M)` at every Work | a standing applier |
| Brittle Ground | 1 | stands | R | ★`onHit: status(that foe, cracks, 1)` | each hit a card lands cracks its foe 1 more: multi-hit cards become appliers |
| Split the Stone | 1 | move | U | ★`tick(every, cracks)` | every cracked foe loses its Cracks in health now |
| Shatter | 1 | move | U | ★`hitStatus(front, cracks, 2, clear)` | hit the front foe for twice its Cracks, as a hit (Undermined and Heft count); its Cracks go to nothing |
| Run the Crack | 1 | move | U | ★`copyStatus(front → every, cracks)` | every other foe gains the front foe's Cracks |
| Feather and Plug | 2 | move | R | ★`double(every, cracks)`, ★`noise(3)` | doubles every foe's Cracks; it rings three times. The quarry's spike, and its price is the noise |
| Hold the Split | 1 | move | C | ★`guardPer(cracks(front), 1)` | Guard equal to the front foe's Cracks |

### 4.7 Neutral (26): the row, the hand, answers

| Card | W | Kind | R | Course data | What it is for |
|---|---|---|---|---|---|
| Swing Through | 1 | move | U | `twice(next)` as built | |
| Read the Grain | 1 | move | U | `tier(right, 1)` as built | |
| Set a Prop | 1 | move, used up | U | `widen(1)`, ★`noise(1)` | the prop's price that 8.1 asked for: propping the roof is heard |
| Double Shift | 2 | move | R | `twice(right)`, ★`noise(3)` | every card to its right fires twice; it rings three times |
| Tinker's Kit | 1 | move | R | ★`tierPer(right, kindsLaid, 1)` | every card to its right fires a tier higher for each kind (edge, move, stands, spike) laid this Work: pays for variety (L28) |
| Wheelbarrow | 1 | move | C | ★`returnNext(next)` | the next card comes back to the hand next turn |
| Set Aside | 1 | move | C | ★`keep(2)` | up to two cards left in hand stay for next turn |
| Second Wind | 1 | move | C | ★`drawNext(2)` | draw two more next turn |
| Second Look | 1 | move | C | ★`scry(3)` | look at the top three of the draw pile; put any of them at the bottom |
| Spit on Your Hands | 1 | move | C | ★`status(self, heft, M)` | gain Heft M for the fight |
| Hail of Stones | 1 | move | U | ★`hits(front, 2, times M)` | M hits of 2: Heft counts M times |
| Dig In | 1 | move | C | `guard(M)`, ★`guardStays` | this Guard lasts through the next turn too |
| Counterweight | 1 | move | U | ★`hitGuard(front, spend)` | hit the front foe for Wren's Guard; the Guard goes |
| Get Behind the Wall | 1 | move | C | ★`reachToWalls` | this turn, hits that reach meet the walls: counterplay to reach |
| Salt the Blocks | 1 | move | C | ★`thaw` | rime leaves every block: counterplay to rime |
| Take Down a Peg | 1 | move | C | ★`strip(front, rise)` | the front foe loses all its Rise: counterplay to a foe that grows |
| Break Guard | 1 | move | C | ★`strip(front, guard)`, `hit(front, M)` | the front foe loses its Guard, then takes M |
| Hook | 1 | move | C | ★`pull(farthest)` | the farthest foe comes to the front: counterplay to a caller at the back |
| Sap | 1 | move | U | ★`status(front, undermined, 3)` | three turns of half again |
| Every Weak Spot | 1 | move | U | ★`hitPerStatuses(front, 2M)` | hit the front foe 2M for each different status it holds: pays for mixing statuses (L28) |
| Cave-In | 3 | move, used up | R | `hit(every, 5M)`, `stone(every, 0)`, ★`noise(3)` | the sweeper: dearest in width, used up and loud |
| Lucky Find | 1 | move | C | `hit(front, M)`, ★`oreOnFall(1)` | 1 ore of the place's metal if it fells the foe |
| Ore in the Pocket | 1 | move, used up | C | ★`orePocket(1)` | 1 ore of the place's metal when the fight is won |
| Keld's Commission | 1 | move, used up | U | ★`forgeFree(1)` | the forge raises one card a tier free after this fight |
| Crust of Bread | 1 | move, used up | U | ★`mend(2M)` | Wren mends 2M |
| Clear the Rubble | 1 | move | C | ★`exhaustJunk(draw)` | every Rubble in hand leaves the fight; draw as many next turn: Hard's answer |

### 4.8 Rarity and offers (economy, draft)

- `offerOdds`: plain fight C 55%, U 37%, R 8%; harder fight C 30%, U 50%, R 20%; boss: rares only (B5.14-rarity-boss).
- `rarePity`: each common shown raises the next rare's chance by 1 point, back to the start when a rare is shown
  (`content.rare-pity`).
- `upgradedOfferByAct`: 0%, 25%, 50%: a card found a tier up in the caves and the Old Country. A found bluesilver
  edge is worked, so the smith finds partners as the run goes.
- `eliteRelicOffer`: 1 (a vein's fight pays a keepsake, as map 12.1 says), from two shown. A boss offers one of three
  boss keepsakes. A cache in a cell holds one common or uncommon keepsake (A1's map decides where).

**Offers exceed what can be taken, act by act.** An act's map is six rows and the boss. A path meets about four
fights with an offer and the boss: five offers of three cards, about fifteen cards shown, at most five taken. The
first morning shows three and gives one. The bench makes one of three. Tansy shows three cards. Keepsakes: a vein
shows two and gives one, the boss shows three and gives one.

## 5. Keepsakes (54)

The course reads each by its id at a named point (section 10.3). Words come from `RelicDef.says`, written by the
authors, never here. Core passives are used where core already says the thing.

### 5.1 Common (18)

| Keepsake | Effect | For |
|---|---|---|
| Felt Boots | `noise@mark`: the first mark of each fight wakes nothing | the risk's cost (B1.4-risk-relics) |
| Bread Crock | `core: caseClosed → heal 4` | all |
| Sheepskin Vest | `core: encounterStart → block 10` | the first Work's hits (LN45 (2), LN52) |
| Hard Hat | `course@foeHit`: on the meadow an unlit foe's hits meet Guard | the meadow's dark |
| Salt Pouch | `course@rime`: rime freezes one block fewer | rime |
| Lime Mortar | `core: encounterStart → applyStatus(player, mortar, 3)` | mason |
| Bag of Wedges | `core: encounterStart → applyStatus(allEnemies, cracks, 4)` | quarry |
| Heavy Gloves | `core: encounterStart → applyStatus(player, heft, 2)` | multi-hit decks |
| Spare Lampstone | `course@firstHand`: a temporary Lampstone joins the first hand | lamplight, the dark |
| Pocket Cairn | `course@firstHand`: a Cairn in the deck comes first among the built things | cairn road |
| Pick Strap | `course@dig`: a card on the face digs D more | lode, the forge |
| Ore Sack | `course@close`: a harder fight pays 2 ore more | the forge |
| Lucky Stone | `run@offer`: the first card offer after a harder fight holds a rare | rarity |
| Keld's File | `course@forge`: raising a stone edge costs 1 ore less | smith |
| Keld's Good Stone | `course@bench`: the bench makes its card a tier up | cairn road, mason |
| Leather Apron | `course@snap`: a snap deals half | the meadow |
| Bone Dice | `run@door`: Tansy's counter shows one card more | all |
| Notched Stick | `run@actOpen`: one bread more as each act opens (A4's bread, ask `A1-bread`) | rests |

### 5.2 Uncommon (16)

| Keepsake | Effect | For |
|---|---|---|
| Rope and Bell | `noise@arrivalFelled`: 1 ore of the place's metal | the risk's upside |
| Sacking Cloth | `noise@actCount`: a spike's ring is not carried to the act's count | the risk's cost |
| Ore Scales | `course@forge`: each ore counts half again, rounded down | the forge |
| Quiet Pack | `noise@actCount`: a fight won adds nothing (cells still do) | the risk's cost |
| Loud Hammer | `noise@mark`: Wren gains Guard 10 | the risk's upside |
| Cracked Bell | `noise@mark`: every foe gains Cracks 5 | quarry and lode together |
| Glass of Glowworms | `core: encounterStart → applyStatus(allEnemies, blinded, 1)` | all |
| Every Colour of Stone | `course@status`: a foe holding two of Cracks, Undermined and Blinded is Undermined too | variety (L28) |
| Pack Saddle | `core: static economy offerSize +1` | all |
| Tansy's Ledger | `run@door`: one removal an act costs nothing | thin decks, the smith |
| Keld's Tongs | `course@bench`: the bench makes two cards a visit | cairn road, mason |
| Knapsack | `course@draw`: one card more each turn | all |
| Iron Ration | `run@rest`: a rest mends half again | all |
| Plumb Line | `course@workStart`: the card laid on block 1 fires a tier higher | the first place (LN89, LN90) |
| Cart Rails | `noise@heard`: ore shaken loose (Struck Lode, Ore Cart) is not heard | lode |
| Mason's Level | `course@build`: a wall stands with M more health | mason |

### 5.3 Rare (10): each lifts one constraint, so a player who finds it goes all in (L21)

| Keepsake | Effect | The constraint it lifts |
|---|---|---|
| Cairn-Builder's Mallet | `course@fightStart`: ★`build(cairn, block 1)` | the Work spent on the first Cairn |
| Shepherd's Crook | `course@fightStart`: ★`build(wall, block 1)` | the Work spent on the first wall |
| Quenching Pail | `course@workStart`: the first edge laid each Work counts as worked | the ore for one step of Temper's count |
| Ever-Lit Stone | `course@fightStart`: a light is set beside the course and counts for `lights` | the block spent on the first light |
| Glass Lens | `course@count`: `lights` starts at 1 | one light's deck place |
| Dowsing Rod | `course@fightStart`: the seam holds half again its ore | the seam's size, the lode's limit |
| Splitting Wedges | `core: turnStart` reading: Cracks also tick as Wren's turn starts | half the quarry's ticks |
| Heavy Head | `course@status`: Heft gained is doubled | the size of Heft |
| Echo Stone | `course@workStart`: every card fires a tier higher for each mark the fight has passed | noise as pure upside (B1.4-risk-relics) |
| Tinker's Pack | `course@workStart`: every card fires a tier higher for each road's kind in play (a Cairn standing, a drystone wall standing, a worked edge laid, a light set, a cracked foe) | what pays for variety (L28) |

### 5.4 Boss (7): power with its own price

| Keepsake | Effect | Its price |
|---|---|---|
| Surveyor's Chain | the course is a block longer in every place (up to the eight) | every fight opens a noise level higher |
| Keld's Old Apron | the forge raises a card past its ore's metal | at twice the price |
| Deep Lamp | every foe is lit in every fight | no light you set counts for `lights` |
| Heavy Pack | two cards more each turn | a Rubble joins the deck after each fight won |
| Mason's Plumb | every Raise the Fold standing counts (two Folds add up) | each Fold rings twice |
| Bottomless Sack | every seam holds twice its ore | every ore dug makes 2 noise |
| Night's Bargain | every card fires a tier higher | every arrival comes two levels higher |

### 5.5 At Tansy's counter (3)

| Keepsake | Effect |
|---|---|
| Pedlar's Scale | Tansy's prices are a quarter less |
| Spare Pick | a bluesilver Pick joins the deck: a worked edge bought with gold |
| Lampstone Dust | a Lampstone set down Blinds every foe 1 |

## 6. Each archetype at its strongest

Each deck is the run's end, in the Old Country (six blocks, eight cards drawn). Tiers are what the forge has made by
then. The heights are worked by hand from the ladder (stone 5, bluesilver 8, lake-iron 12, roots-metal 24, then 12 a
tier) against the King's 750 health as the pack sizes him. They are a design's arithmetic, not a measure.

### 6.1 The routes

| Archetype | Scaler | Count the game keeps | What the player arranges | Alone, or beside the starter | Arranged | What arranging costs |
|---|---|---|---|---|---|---|
| Cairn road | Drive Home | Cairns standing | Cairns of four kinds built, Capstone, Drive Home raised | M, one hit (the starter holds no Cairn) | four Cairns and Capstone, a roots Drive Home: tier 12, 11 hits, about 1,320 a fire | a block a Cairn for the fight; no defence but Standing Stone and Shelter; a Leaning Stack falls |
| Mason | Raise the Fold | drystone walls standing, from the second | walls built and kept up; Rampart; Mortar | with the starter's one wall, no step | a roots Fold, a Rampart and three walls: weight 5, ten steps, five strikers of about 250 a Work, about 1,250 | a block a wall; a ring a Work; batter and reach |
| Smith | Temper | worked edges to its right | edges forged, honed or quenched, laid to Temper's right | nothing with stone edges | a Chisel, two Picks and a Mattock worked: ten tiers, about 670 a Work | Temper's block for the fight; ore; edges have no defence |
| Lamplight | Light the Room | lights set this fight | five light cards; Mirror Stone | one tier with the starter's Lampstone | five lights: fifteen tiers on every hit on a lit foe; two Dazzles at roots strike every foe for about 205 each | a block for each light in its Work, two keep theirs; a ring a Work |
| Lode | Burst the Vein; Deep Echo | ore dug; marks passed | diggers, Dowsing, Mother Lode; loud Works | the seam's ore times M, about 40 to every foe at stone in the Old Country | a vein's seam of 12 dug whole by Hammer and Gad, counted twice by Mother Lode: 24, a roots Burst 576 to every foe; behind Deep Echo at four marks, five fires | the noise: one arrival a Work, four levels heavier; the act's count |
| Quarry | Feather and Plug; Split the Stone | a foe's Cracks | appliers, then doubling, then ticking | M Cracks a Work | Work 1: two lake-iron Wedges, Swing Through, Feather and Plug: 96 Cracks; Work 2: 480 | three noise a doubling; nothing until it doubles |

No two routes need the same partners: Cairns, walls, worked edges, light cards, diggers and appliers are six sets.
Waymark is a Cairn and a light, so a cairn deck may take Light the Room; it is one partner shared, not a route.

### 6.2 The best decks, card by card

**Cairn road** (18 and Rubble): Drive Home ×2 (roots-metal, lake-iron), Cairn ×2, Leaning Stack, Waymark, Standing
Stone, Capstone, Lay a Stone, Counting Stones, Landslide, Light the Room, Swing Through, Shelter of Stones, Mattock
(lake-iron, the digger), Brace ×2, Lampstone. Removed at Tansy: Pick ×3, Chisel, Brace, Drystone Wall. Forge order:
Drive Home first, the Mattock for ore, then the second Drive Home.

**Mason** (18): Raise the Fold (roots-metal), Drystone Wall ×3 (the starter's and two from the bench; one lake-iron),
Rampart, Turf Wall, Palisade, Buttress, Gatepost, Mortar Up, Raise a Course, Rebuild, Topple, Set a Prop, Brace ×2,
Lampstone, Mattock (lake-iron). Removed: Pick ×3, Chisel, Brace. Forge order: the Fold to roots-metal first (its M is
every step), then the walls.

**Smith** (13): Temper, Pick ×2 (lake-iron, roots-metal), Mattock (lake-iron), Chisel (bluesilver), Two-hand Hammer
(bluesilver), Hatchet (bluesilver), Hone, Quench, Keld's Mark, Spit on Your Hands, Brace, Lampstone. Removed: Pick,
Brace ×2, Drystone Wall. Forge order: every edge to bluesilver first (each one a step), then the Picks up.

**Lamplight** (17): Light the Room, Mirror Stone, Lampstone, Glowworm Jar ×2, Moonstone, Waymark, Dazzle ×2
(lake-iron, roots-metal), Lamp in the Eyes (lake-iron), Bright as Noon, Foxfire, Swing Through, Read the Grain,
Brace ×2, Mattock. Removed: Pick ×3, Chisel, Brace, Drystone Wall. Forge order: the Dazzles, then Lamp in the Eyes.

**Lode** (17): Burst the Vein ×2 (roots-metal, lake-iron), Mother Lode, Hammer and Gad, Gad (lake-iron), Follow the
Vein, Deep Echo, Bell Pit, Ore Cart, Dowsing, Pay Dirt, Tailings Heap, Struck Lode, Mattock (roots-metal), Brace ×2,
Lampstone. Removed: Pick ×3, Chisel, Brace, Drystone Wall. Forge order: Burst first; the lode makes the most ore, so
it raises most.

**Quarry** (17): Wedge ×3 (roots-metal, lake-iron ×2), Hairline, Feather and Plug ×2, Split the Stone, Quarryman's
Bar, Brittle Ground, Shatter, Swing Through, Plug Drill, Hold the Split, Brace ×2, Drystone Wall, Lampstone. Removed:
Pick ×3, Mattock, Chisel, Brace. Forge order: the Wedges.

No archetype is there to be the weak one: each best deck reaches the King's health in one or two Works at height.

## 7. Systems that multiply

Five growth systems from the plan, and statuses as a sixth:

1. **The course's length**: Set a Prop, Surveyor's Chain. Every block is one more card fired and one more of a road's
   kind standing.
2. **The ladder**: the forge; found cards a tier up; Keld's Commission, Ore in the Pocket, Pay Dirt's ore.
3. **The row**: next and to the right. Swing Through, Read the Grain, Hone (kept for the fight), Double Shift (every
   card to the right twice), Deep Echo (once more a mark), Tinker's Kit.
4. **What a route counts**: Cairns, walls, worked edges, lights (each a rise), ore dug and marks (linear, no rise),
   Cracks (doubled).
5. **Keepsakes and the house**: section 5.
6. **Statuses**: Heft adds to every hit, so it multiplies with every card that hits more than once; Undermined
   multiplies every hit by half again; Cracks is a channel of its own that Feather and Plug doubles.

**Cards that multiply a stat without naming it** (L35): damage is multiplied by Swing Through, Double Shift, Deep
Echo, Capstone, Light the Room, Undermined (Sap, Adze), Echo Stone, Night's Bargain, Tinker's Kit and Read the Grain,
none of which names damage. Hits are multiplied by Drive Home's count, Hail of Stones' M, Two-hand Hammer and Stone
Rain, each of which multiplies Heft.

**Two winning builds whose largest damage channel differs:**

- **The cairn road**: Drive Home's many hits on one foe. Its largest channel is a card's hits.
- **The quarry**: Cracks ticking as the foes' turns start. Its largest channel is no card's hit at all, and Guard
  does not stop it.
- The mason (walls' strikes as they mend) and the lode (every-foe hits repeated by noise) are two more.

## 8. Rules the pool keeps

### 8.1 Caps

No cap is added. The limits that stand, each with its job (synthesis 8.1):

| Limit | Job | Kept because |
|---|---|---|
| The course holds at most eight blocks | the screen: eight block faces fit beside the figures at 1024 wide | its job is the screen, not safety; Surveyor's Chain and props run into it |
| Struck Lode shakes one ore loose a Work | the forge's price is counted in seams | the owner's verdict: Struck Lode stays as it is (LN80) |
| One Work wakes one arrival | the stage holds three figures | its marks still become the arrival's level, so a loud Work costs more |
| Two Folds do not add up; two Tempers do not | the count is the kind, not copies of the scaler | Mason's Plumb lifts it for the Fold, as a boss keepsake with a price |
| A seam holds its ore | the fight's objective | Dowsing, Dowsing Rod, Mother Lode, Bottomless Sack and Deep Echo each go past it |

Removed: Burst the Vein's flat 1 an ore becomes M an ore; False Dawn's flat 10 becomes 2M; Hone's one block of
reach becomes a tier kept for the fight. The plays-a-turn limit (30) is the only stop for loops.

### 8.2 Power with a price

Each compounding payoff carries a cost of its own: Landslide spends the whole count; Leaning Stack falls; Temper
holds its block; Light the Room and the Fold ring at every Work; Feather and Plug, Double Shift, Keld's Mark and
Cave-In ring three or two times; Hammer and Gad digs the whole seam, every ore heard; Pay Dirt spends ore the forge
wanted; Mother Lode doubles the count but not the ore, so its noise is the seam's whole noise; Throw the Coping
spends wall health. Risk cards sit above their width's curve: Deep Echo (a Swing Through that grows with noise),
Bell Pit, Double Shift.

### 8.3 Answers priced low

Width is the price.

| Answer | To | Width, rarity |
|---|---|---|
| Salt the Blocks; Take Down a Peg; Break Guard; Hook; Get Behind the Wall; Gatepost; Ambush; Hush; Night Eyes; Clear the Rubble | one strategy each: rime, Rise, Guard, a caller at the back, reach, batter, arrivals, noise, a hidden intent, Hard's Rubble | 1, common |
| Crowbar; Two-hand Hammer | general removal | 2, uncommon |
| Sledge; Cave-In | sweepers | 3, uncommon and rare |

### 8.4 The mechanic in the pool

| Action | Cards that reward it |
|---|---|
| Lay in order, the next block | Chisel, Swing Through, Hone, Quench, Follow the Vein, Deep Echo, Wheelbarrow, Lay a Stone, Rebuild |
| Lay in order, to the right | Read the Grain, Cairn, Leaning Stack, Temper, Buttress, Gatepost, Double Shift, Tinker's Kit |
| Build (stands) | four Cairns, four walls, Capstone, Buttress, Gatepost, Moonstone, Mirror Stone, Quarryman's Bar, Brittle Ground, Ore Cart, Mother Lode, Bell Pit, Tailings Heap |
| Lay over on a full course | Topple and Rebuild, Landslide (frees every Cairn's block) |
| Dig on the face | Pick, Mattock, Gad, Plug Drill, Cleave Line, Follow the Vein, Mother Lode, Ore Cart, Burst the Vein, Pick Strap |
| Set a light | Lampstone, Glowworm Jar, Moonstone, Waymark, Light the Room; paid by Dazzle, Lamp in the Eyes, Bright as Noon |
| Guard | Brace, Dig In, Edge Guard, Shelter of Stones, Behind the Wall, Standing Stone, Hold the Split, Counterweight |
| Noise, the risk | Deep Echo, Bell Pit, Ambush, Hush, Double Shift, Feather and Plug, Keld's Mark, Cave-In, Set a Prop; keepsakes in 5 |
| The forge, between fights | Temper, Hone, Keld's Commission, Ore in the Pocket, Pay Dirt, Ore Cart, Struck Lode; Keld's File, Ore Scales, Keld's Old Apron |

### 8.5 Names

Every name is in this world's talk and was checked against research.md's "Belongs to one game". Left out on purpose:
"anvil" (the founder's upgrade mark), "prospector" (too close for a mining game), "spoil" (Mystic Vale), "whetstone"
(Backpack Hero), "glowstone" (the founder), "Glare" (round 2 retired it as a word that meant two things), "Grit" (the
first game's status), and the reference game's status set. "Mortar" and "tinker" are on the voice page's list of the
period's words, as names. A keyword is taught by the card that first carries it: the starter teaches wall, light,
edge and Guard; each status is taught by its first applier.

## 9. What this pool answers, with the theory to test

| Row or ask | What the pool does | Theory (LN86) | How to test it |
|---|---|---|---|
| LN138, LN145, LN147, LN149, LN139 (Temper) | Temper keeps its block for the fight and lifts only the edges to its right, rise(k) tiers a step where it was 2 × rise(k) | Temper was taken on 343 of 343 offers at +73 health an act (LN166) because it gave a large lift for no place. A block for the fight is a Cairn's price (LN147); half the step halves its lift past roots-metal, where a tier is 12 | the census and `discover:strength` with the fitted measuring player, after a refit (LN166 (1)); Temper's take rate and its health an act over a skip, beside the Cairn's |
| LN146 (Temper's idea kept) | it still raises the starter's own edges once they are worked | the idea is the one-time power-up of the attack cards a run starts with; only its size and its place change | the smith's whole Hard runs still win |
| LN136, LN137, LN143, LN144, LN150 (the Cairn, Drive Home) | Cairns of four kinds; Stone Rain, Shelter of Stones and Drive Home as three payloads; Landslide as a cash-in; Counting Stones; Capstone | stacking was one decision (lay a Cairn) repeated, and Drive Home the only use of the count. Several uses of the count, and a reason to spend it, make each Work a choice; late in a run the Cairns are standing and the choice is among payloads and the cash-in | count the distinct cards the measuring player lays in the cairn deck's Act 3 Works, and the share of Works that lay something other than Cairn plus Drive Home |
| LN140, LN141 (Raise the Fold) | its numbers do not move; Throw the Coping and Counterweight are new cards that turn defence into blows, each measured as a scaler | defence that strikes pays twice for one place (LN141) | the mason's decks in whole runs before any of its numbers move |
| LN78, LN82, LN87, LN91, LN88, ask `T5-lightroom-want` | Light the Room reads the other lights set this fight and lifts every hit on a lit foe | it was weak because it grew by one a Work from nothing over fights of 2.7 to 4 Works, and lifted no other card, so it could not repay a deck place (14 to 15 points, LN104). Now its worth is the deck's own hits | whole Hard runs: the cairn road with Light the Room and a Waymark against the same deck with two Picks; the smith with Light the Room and the starter's Lampstone against a Pick |
| ask `T5-pool-copies`, LN77 | the starter's six kinds leave the offers; the road's kinds come from the bench and from other cards of each kind | a copy cannot be better than the cards it sits among | the census on the new offers: no card under the line for every deck it is meant for |
| ask `T5-p34-kind`, LN84 | each road has rewards outside its kind that lift it: the cairn road Capstone, Counting Stones, Shelter of Stones, Landslide, Light the Room; the mason Mortar Up, Buttress, Raise a Course, Rebuild, Throw the Coping; the smith Quench, Hone, Keld's Mark, Spit on Your Hands | before, each scaler multiplied only its own kind, so any other card was a deck place it could not repay. These cards raise what the scaler multiplies (the count's uses, the walls' mend, the edges' tier), so they repay the place | promise 34 as written, in whole runs, with these cards as the rewards |
| ask `T5-first-minute`, LN30, LN65, LN110 | Temper now must stand left of what it lifts; the commons the first fight offers read where they stand (Leaning Stack, Waymark, Lay a Stone, Turf Wall, Quench, Hone, Adze, Follow the Vein, Wedge) | the order line needs cards whose worth depends on their place; the smith's second-fight turns were the bare starter's, since Temper lifted from beside the course | fork `fell-turn`'s runner on the second fight's deck under the new Temper, and on that deck with its first common |
| LN44, LN51, LN58, LN63 | six routes, each needing its own partners; Drive Home's count stays Cairns | | `discover:routes` on seeds 1 to 12, read at the tiers a run reaches once ask `T3-routes-tier` lands |
| LN159 (card words) | each card is one or two ops; a rule every card of a kind follows belongs to the keyword | Raise the Fold (79 words), Temper (78) and Light the Room (67) carried their kind's rules on their face | `content.card-words` on the built pool |
| LN166 | every new or renamed card needs `pnpm sim:fit` again before any measure; a card worth its partner is measured as a pair | one fitted weight per card reads nothing for a card it has never seen | the authors' checklist |
| LN113 | the first hand dealing the Fold first is held as data; nothing here moves on it | | |

**The four asks stay open.** A blind draft does not change the pool. Each is answered by the stage when the pool is
built and measured (section 12, decisions).

## 10. What the engine cannot express yet

### 10.1 New ops and fields for `course` (`yard/games/delve/mechanics/types.ts`)

Each needs a parse case in `course/data.ts`, a Work case in `course/work.ts`, a forecast line, words in
`course/words.ts`, a `scales` word where it reads a count (LN57), a leaf price in `course/value.ts`, and a test.

| Shape (★) | Cards |
|---|---|
| `{op: "status"; who: Who \| "self"; status: StatusKey; stacks: Size}` and the port member `applyStatus(target, status, n)` | Wedge, Hairline, Cleave Line, Plug Drill, Quarryman's Bar, Adze, Sap, Foxfire, Moonstone, Spit on Your Hands, Mortar Up |
| `{op: "statusPer"; who; status; count: CourseCount; per: number}` | Bright as Noon |
| `{op: "tick"; who; status}`; port `loseHealth(foe, n)` (not a hit) | Split the Stone |
| `{op: "double"; who; status}` | Feather and Plug |
| `{op: "copyStatus"; from: "front"; to: "every"; status}` | Run the Crack |
| `{op: "hitStatus"; who; status; per: number; clear: boolean}` | Shatter |
| `{op: "hitPerStatuses"; who; size: Size}` | Every Weak Spot |
| `onHit: CourseOp[]` on a thing that stands | Brittle Ground |
| `{op: "guardPer"; count: CourseCount; size: Size}` | Shelter of Stones, Hold the Split |
| `{op: "build"; kind: FeedKind; at: "next" \| number}` (a built thing that is no card) | Lay a Stone; keepsakes Cairn-Builder's Mallet, Shepherd's Crook |
| `{op: "rebuild"; kind: FeedKind; at: "next"}` (from the discard pile) | Rebuild |
| `topple` widened: `{op: "topple"; kind: FeedKind; who; pay: "health" \| {rise: Size}}` | Landslide (Topple stays `{kind: "wall", pay: "health"}`) |
| `{op: "cairnsStrike"; who}` | Stone Rain |
| `{op: "tierPer"; at: "laid" \| "right"; count: CourseCount \| "kindsLaid"; per: number}` | Capstone, Tinker's Kit |
| `{op: "litTier"; count: "lights"; shape: "rise"; self: false}` | Light the Room |
| `{op: "countDouble"; count: "lights"}` | Mirror Stone |
| `{op: "tierKeep"; at: "next"; n: number}` (an instance's tier for the fight) | Hone |
| `{op: "worked"; at: "next" \| "laid"}` | Quench, Keld's Mark; keepsake Quenching Pail |
| `edgeTier` widened: `{op: "edgeTier"; at: "right"; count: "worked"; per: number}`, Temper without `beside` | Temper |
| `{op: "mendWalls"; at: "right" \| "all"; size: Size \| "own"}` | Buttress, Raise a Course |
| `{op: "wallsStrike"; who; share: "half"; spend: true}` | Throw the Coping |
| `{op: "guardFrom"; what: "frontWall"}` | Behind the Wall |
| `{op: "unbatter"; at: "right"}` | Gatepost |
| `WallData.fall?: "discard" \| "flat"`; `WallData.thorns?: Size`; `WallData.healthPer?: {count: CourseCount; per: number}`; `feedsWeight?: number` | Turf Wall, Palisade, Tailings Heap, Rampart |
| `CourseCardData.fragile?: true` | Leaning Stack |
| `{op: "dig"; n: number \| "all"; where: "any"}`; `{op: "faceAt"; at: "next"}`; `{op: "seamAdd"; size: Size}`; `{op: "oreExtra"; n}`; `{op: "oreCountsTwice"}` | Gad, Hammer and Gad, Follow the Vein, Dowsing, Ore Cart, Mother Lode; Plug Drill's face rule |
| `{op: "noise"; n}` (heard as rings); `{op: "hush"; n}` | Set a Prop, Double Shift, Feather and Plug, Keld's Mark, Cave-In; Hush |
| `{op: "repeat"; at: "next"; count: "marks"}`; `onMark: CourseOp[]` | Deep Echo; Bell Pit |
| `{op: "spendOre"; n; then: CourseOp[]}` | Pay Dirt |
| `{op: "drawNext"; n: number \| {per: CourseCount}}`; `{op: "keep"; n}`; `{op: "returnNext"; at: "next"}`; `{op: "scry"; n}` | Counting Stones, Glowworm Jar, Second Wind; Set Aside; Wheelbarrow; Second Look |
| `{op: "hits"; who; size: Size; times: Size \| number}` | Hail of Stones, Two-hand Hammer |
| `{op: "hitGuard"; who; spend: true}`; `{op: "guardStays"}`; `{op: "reachToWalls"}` | Counterweight, Dig In, Get Behind the Wall |
| `{op: "thaw"}`; `{op: "strip"; who; what: "rise" \| "guard"}`; `{op: "pull"; who: "farthest"}`; `{op: "reveal"}` | Salt the Blocks, Take Down a Peg, Break Guard, Hook, Night Eyes |
| `overflow` on a hit; `{op: "hitIf"; who; if: "lit"; size; else: Size}` | Crowbar; Lamp in the Eyes |
| `{op: "oreOnFall"; n}`; `{op: "orePocket"; n}`; `{op: "forgeFree"; n}`; `{op: "mend"; size}`; `{op: "exhaustJunk"; draw: true}` | Lucky Find, Ore in the Pocket, Keld's Commission, Crust of Bread, Clear the Rubble |
| `hitPer.per` as a `Size` | Burst the Vein |
| `Who` gains `"back"`, `"arrived"`, `"unread"`; `CourseCount` gains `lights`, `marks`, `edges`, `cracks(front)` | the cards above |

### 10.2 Core

- **A status behaviour core leaves to a module** (`moduleRead`: core neither adds, multiplies nor ticks it, and a
  module reads its stacks). Mortar needs it. The alternative is Mortar as course state, not a status.
- **Cracks with `overTime` and `never`**: `statusTableFaults` allows it; confirm that core runs a foe's `overTime` as
  the foes' turn starts, and that a card's hit through the course's port counts Wren's `hitBonus` statuses (Heft) as
  the attacker's.

### 10.3 Named points where the course or the noise reads a keepsake

`fightStart`, `firstHand`, `workStart`, `draw`, `dig`, `rime`, `snap`, `foeHit` (the meadow's dark), `build`,
`mark`, `arrivalFelled`, `actCount`, `heard`, `close`, `forge`, `bench`; and outside the modules, the run's `offer`,
`door`, `rest` and `actOpen` (A1's and A4's). Each keepsake's module reads `run.relics` by id, as the third game's
pen does (`hasTrophy`).

### 10.4 Promises and rules the pool changes

Promises 5 (Temper keeps its block), 12 (Light the Room no longer adds one to its number), 20 (Temper is dealt as a
built thing that keeps its block), 29 (Temper's rule) and 33 (Light the Room's rule), and the rules
`course.stands`, `course.spike`, `course.temper-row` and `noise.heard` (the new rings). Each new op family needs a
promise and its example (`engine.promise-examples`): Cracks never falls; a status that lasts its stacks in turns;
Light the Room's count; a Cairn that is no card; Landslide spends the count.

## 11. The most broken things a player could do with this pool, worst first

1. **Feather and Plug with Swing Through, and a second Feather and Plug.** Cracks never fall, and each doubling
   doubles everything already there: Work 1 makes 96 on the King from two lake-iron Wedges, Work 2 makes 480, and it
   compounds across every foe in the room. Its price is six noise a doubled fire.
2. **Light the Room with Mirror Stone.** Five lights count ten: rise(10) is 55 tiers on every hit on a lit foe. A
   stone Dazzle hits every foe for about 650.
3. **Deep Echo behind Burst the Vein, with Mother Lode and Hammer and Gad.** A vein's seam dug whole is twelve noise,
   four marks: Burst fires five times at 576 to every foe, about 2,900 each. The bill is one arrival a Work four levels heavy, and the act's
   count.
4. **Capstone and four Cairns behind Drive Home, with Light the Room.** Tier 15, eleven hits: about 1,700 a fire, two
   fires with Swing Through.
5. **Double Shift in front of a full course.** Every card to its right fires twice: two Drive Homes, every wall mends
   twice under the Fold, every Wedge twice.
6. **Hone on the same card every Work of a long fight.** Each tier is kept, with no top: in a boss fight of six Works
   a Drive Home or a Burst climbs six tiers past where the forge left it.
7. **Raise the Fold with a Rampart and Mortar.** Weight five is ten steps of the Fold's roots M, and Mortar is struck
   again by each wall at every Work.
8. **Echo Stone with a loud lode or quarry deck.** Every card a tier higher for each mark, so the noise that should
   punish the player pays them.
9. **Lay a Stone and Counting Stones.** Cairns that are no card refill the count each fight, and the full course
   draws the hand that builds more.
10. **Landslide with Lay a Stone and Counting Stones.** Spend four Cairns for rise(4) × 2M to every foe (480 each
    from a roots-metal Landslide), then stand Cairns that are no card again within two Works.
11. **Temper with Keld's Mark.** Every edge laid counts as worked, so the starter's three Picks and its Chisel to
    Temper's right are four steps (10 tiers) for one rare card's play and two rings.
12. **Pay Dirt with Ore Cart and Rope and Bell.** The lode makes more ore than the forge needs and spends it as 5M
    to every foe.
13. **Brittle Ground with Hail of Stones at roots-metal.** 24 hits, 24 Cracks a play, before Feather and Plug.
14. **Night's Bargain with Ambush and Bell Pit.** Every card a tier higher; arrivals two levels heavier are what
    Ambush and Bell Pit feed on.
15. **Surveyor's Chain with the mason or the cairn road.** One block more is one wall or Cairn more in every count.

The list is long, so the pool is not tame.

## 12. Late notes, decisions, open, left

### Late notes

The file held 142 rows, LN1 to LN166, at my last read (LN166 was added at 13:33, as this seat started). Rows placed at
A3, and the rows the brief names for this stage, are taken as section 9 says. Every row is listed in the result.

### Decisions

- **Temper keeps its block for the fight and lifts by rise(k), half its old step.** The alternative was a smaller
  lift from beside the course. The evidence: LN147 prices it against a Cairn's place; LN166 reads it taken 343 of 343
  at +73 an act. Overrule by giving Temper `beside` back and `per: 2`.
- **Light the Room reads lights and lifts hits on lit foes.** The alternative was a damage of its own per light. The
  evidence: the ask wants the cairn road and the smith to want it; only a lift of their own hits does that. Overrule
  by making its op `hitPer(lit, lights, M)`.
- **A sixth archetype, the quarry, for Cracks.** The alternative was Cracks inside the lode. The evidence: L122 asks a
  damage over time that carries a build; inside the lode it would share the diggers as partners, and routes that share
  partners are one. Overrule by moving the quarry's cards to the lode.
- **The starter's six kinds leave the offers.** The alternative was offering them at a lower weight. The evidence:
  ask `T5-pool-copies` and LN77. Overrule by setting their rarity back to common.
- **The starter stays as LN109 built it.** The alternative was a positional card in the starter for the first minute.
  The evidence: LN77 and LN109's plain starter, and LN110 reads the first minute on the second fight's deck. Overrule
  by putting Hone or Leaning Stack in for a Brace.
- **The four asks are left open, not answered, by this draft.** The alternative was answering each with this report.
  The evidence: nothing in the game changes until the pool is built, and a closed ask would stop the stage that
  measures it. Overrule by answering each with `pnpm yard ask --answer` naming this report.
- **Mortar is a status core leaves to the module.** The alternative is Mortar as course state. Overrule by keeping it
  in `enc.mech.course`.

### Open, worst first

1. Feather and Plug may be past breaking the game a little (section 11, item 1): its first measure decides whether
   the doubling stays or becomes an add of the front foe's Cracks.
2. Burst the Vein at M an ore may read as riding the starter's diggers in `discover:routes`, since the Picks dig. If
   it does, its count becomes the ore dug by cards other than the starter's.
3. Mirror Stone doubling a rise may be the pool's one card far stronger than the rest (`bold.far-stronger`).
4. Each new status has its own plain applier (Wedge, Sap, Foxfire, Spit on Your Hands, Mortar Up), and a sameness
   critic may read "apply a status to one target" as one card. They are kept apart because the statuses do different
   things; a merge would leave a status with no applier.

### Left

- Every number is draft and unmeasured: no census, routes, strength or growth measure was run by this seat.
- About forty course shapes, one core behaviour and the keepsake points (section 10) wait on the authors.
- Asks `T5-pool-copies`, `T5-first-minute`, `T5-lightroom-want` and `T5-p34-kind` are answered by design here and
  stay open until the pool is built and measured.
- Bread and the house (Notched Stick, Iron Ration) wait on A4 (ask `A1-bread`).
- The fit must run again for every new card before any measure (LN166).
