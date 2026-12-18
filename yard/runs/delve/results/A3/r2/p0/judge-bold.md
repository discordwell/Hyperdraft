# A3 r2 p0: judge-bold

Lens: bold. What could go off, and what is capped for no reason. Round r2 is a critics' revision, so there are no
drafts. I judge the pool as built in the gameplay lane at `deec99cd6`: `yard/games/delve/content/`, its two modules and
`yard/games/delve/bible/plan.ts`. Beside it are the gate's verdicts (`run/verdicts/A3.json`) and two fresh routes
readings of my own. I changed no file in the lane or in `run/lab/`. Notes: `run/notes/A3-r2p0-judge-bold.md`. Lane
paths below are from `yard/games/delve/` unless they say otherwise.

## 1. Ranking

There is one draft, the pool as built, so it ranks first of one. Section 7 gives what to take and what to drop, by
file and line.

Most of r1's bold list is built and holds:
- no top on the course, the hand or the plays;
- Temper's wait is gone, and every Temper and every Fold counts;
- numbers are sized by M;
- Hone keeps its tier for the fight;
- Drive Home's hits are separate;
- Light the Room's self-start is mended without cutting it (41.17 arranged at the head).

Three roads go off arranged at the head: the cairn's, the mason's and the lamplight's. Three do not: the edge's, the
lode's and the quarry's. Five faults hold the pool back:
1. Temper's count is the forge's work on the starter's own edges, and its step was halved instead of the count being
   arranged.
2. The quarry's real engine, Brittle Ground and Quarryman's Bar, starts alone, and the measure cannot see it. Four
   scalers ride it, and two more read as fed by the pool through it.
3. The lode's count stops when the seam is dug out, so only Struck Lode lifts it.
4. The first morning still names three fixed scalers, though core now draws three of a longer list.
5. Unused: three readers core offers (tick credit, Guard kept, Guard spent) and the plan's `kept`. Two built cards are
   duds because each holds a place its road does not count.

## 2. What I measured

The gate's routes reading is stale (`bold.stale-routes`: it read content 4f74a2a8, and the game's is d6dd3448), so
`bold.routes` and `bold.spike-proved` judged nothing. I read the routes measure again at the lane's head, on content
d6dd3448e131bf4a, into my own scratch. I changed nothing in the lane or in `run/lab/`.

- `pnpm discover:routes --game delve --runs 0`: the starter's tier, as the gate reads it.
- `pnpm discover:routes --game delve --runs 0 --tier 2`: the starter raised to tier 2 and every card added at it. Act
  2's boss decks hold tier 2 to 4 (`run/lab/strength-tiers.md`).

Both readings use Hard, the six bosses and elites, 48 fights an arm, the t2 pilot, and the line `routes.line`. The
readings took 65 and 60 minutes at 2 workers. No whole runs were read, so no share of wins.

| | At the starter's tier | At tier 2 |
|---|---|---|
| Separate arranged routes over the line | 3: Capstone + Landslide; Raise the Fold + Raise a Course; Light the Room | 4: the same three and Temper |
| Self-starting | Struck Lode | Struck Lode |
| Fed by the pool's cards | Run the Crack, Every Weak Spot | Edge on Edge |

Every scaler that is not dead at either tier. Columns: growth alone, with its partners, its partners without it,
among filler pooled, and the partners named.

| Scaler | Verdict, stone | Alone | Partners | Without it | Filler | Partners named, stone | Verdict, tier 2 | Partners | Without it | Filler |
|---|---|---|---|---|---|---|---|---|---|---|
| Struck Lode | self-starting | 5.19 | 31.52 | 6.67 | 6.21 | Burst the Vein, Spit on Your Hands, Find the Grain | self-starting | 25.69 | 6.29 | 4.53 |
| Run the Crack | pool-fed | 0.83 | 17.12 | 8.32 | 2.51 | Brittle Ground | rides | 14.22 | 7.67 (Quarryman's Bar) | 2.41 |
| Every Weak Spot | pool-fed | 1.36 | 14.78 | 7.54 | 2.60 | Brittle Ground, Adze, Moonstone | rides | 13.06 | 6.26 | 2.40 |
| Edge on Edge | dead | 0.83 | 0.83 | 0.89 | 2.01 | none | pool-fed | 12.29 | 6.48 (Spit on Your Hands) | 2.84 |
| Drive Home | rides | 0.92 | 26.60 | 7.68 | 2.19 | Heaped Cairn, Brittle Ground, Guide Stone | rides | 22.49 | 7.29 | 2.17 |
| Split the Stone | rides | 0.83 | 22.69 | 15.46 | 2.08 | Quarryman's Bar, Brittle Ground, Set a Prop | rides | 10.61 | 7.67 (Quarryman's Bar) | 2.04 |
| Tinker's Kit | rides | 0.87 | 15.27 | 5.88 | 2.18 | Guide Stone, Wedge, Wedge | rides | 11.98 | 4.11 | 2.34 |
| Feather and Plug | dead | 0.83 | 0.83 | 0.89 | 1.87 | none | rides | 21.11 | 11.89 (Quarryman's Bar, Brittle Ground) | 1.89 |
| Lamp in the Eyes | dead | 0.88 | 0.73 | 0.59 | 1.93 | Moonstone | rides | 7.78 | 6.71 (Glowworm Jar, Brittle Ground, Lamp Niche) | 1.90 |
| Burst the Vein | rides | 0.83 | 0.83 | 0.89 | 1.85 | none (beside Struck Lode 12.21) | rides | 0.83 | 0.84 (beside Struck Lode 10.40) | 1.84 |
| Light the Room | arranged | 0.81 | 41.17 | 0.78 | 2.20 | Glowworm Jar, Mirror Stone, Mirror Stone | arranged | 25.52 | 0.78 | 1.93 |
| Landslide | arranged | 0.83 | 10.62 | 0.64 | 2.17 | Heaped Cairn, Heaped Cairn, Guide Stone | arranged | 14.12 | 1.18 | 2.37 |
| Raise the Fold | arranged | 0.86 | 9.15 | 0.43 | 1.84 | Rampart, Rampart, Turf Wall | arranged | 9.50 | 0.25 | 2.21 |
| Capstone | arranged | 0.84 | 7.27 | 1.34 | 1.95 | Heaped Cairn, Guide Stone, Set a Prop | dead | 2.27 | 0.80 | 1.98 |
| Raise a Course | arranged | 0.79 | 3.33 | 1.61 | 1.82 | Raise the Fold, Rampart | arranged | 3.72 | 1.88 | 1.81 |
| Temper | dead | 0.83 | 0.83 | 0.89 | 1.87 | none | arranged | 3.93 | 0.86 (Plug Drill) | 0.91 |
| Deep Echo | rides | 0.83 | 0.83 | 0.89 | 1.90 | none (beside Struck Lode 5.63) | rides | 1.19 | 0.96 | 1.90 |

Dead at both tiers: Stand Behind the Stones, Buttress, Counting Stones, Brace the Door, Hold the Split, Bright as Day,
Pen Them In, Read the Stones, Shatter, Staggered Stones, Tailings Heap, Topple, Every Colour of Stone, Trophy Tooth.

Beside it, the gate's other readings I lean on:
- `balance.no-cruise`'s census, untrusted (player cause). Temper added to the starter wins 55% of Hard runs, with its
  later fights at 0.35 of its first. The starter alone wins 7%.
- `run/lab/census.md`: runs won over the dead card. Temper +50 points, Quarryman's Bar +35, Cairn +30, Spit on Your
  Hands +30, Brittle Ground +25.
- `run/lab/strength-tiers.md`: at tier 2, Temper +20.1 and Cairn +17.5.

## 3. Caps, in any spelling

Each cap below is in the built pool or its modules, with the card it sits on and my verdict. "Stays" means it has a
job that is not keeping a card safe (L125).

| Cap | Where | Sits on | Verdict |
|---|---|---|---|
| Temper's step halved, 2 to 1 | `yard/games/delve/mechanics/course/tuning.ts` L73 `temperPer: 1` | Temper | A size cut where the count is the fault. The fixer's own reading: halving took Temper at tier 2 only from +40.5 to +34.0 (run/results/A3/r1/p1/fixer.md section 5). The cause is the count (LN301, LN302). **Back to 2 once the count is arranged (R1).** |
| Ore Cart's ore "makes no noise and does not count as dug" | `mechanics/course/ops/dig.ts` `oreExtra` (L214 to L221), `riders` and `take` (L80 to L111) | Ore Cart | Its ore reaches the pack and nothing else, and the card holds a block for it. **Moved beside the course (R9).** |
| Long Shift used up | `content/pool/neutral.ts` L32 `usedUp: true` | Long Shift | Once a fight on a source that fires everything standing again. That is the one spelling of B13's cap left in the pool (r1 synthesis cap 10: "none is in the pool"). **Lift it and price it in noise (R11).** |
| The quarry's standing appliers state no count | `mechanics/course/ops/status.ts` L301 `scales: () => []` on `statusOnHits` | Quarryman's Bar, Brittle Ground | This caps the measure, not the card. Brittle Ground alone in the starter clears the line at 8.32 (section 2), yet no bold check can name it, so the riders and pool-fed readings land on the cards beside it. **State the word and arrange the count (R5).** |
| The forge's top tier | `content/index.ts` L115 `topTier: 4` | every card at the forge, the starter's edges most | **Stays.** It bounds what the forge does to the starter's own cards, the growth LN297 says no scaler should pay for. A tier gained in a Work still passes roots-metal (`magnitudePast`). |
| A raise no higher than the metal paid | `mechanics/course/forge.ts` `payWith` L102 | every card at the forge | **Stays:** each act's own gate, and Keld's Old Apron passes it (r1 synthesis 2). |
| Undermined and Blinded do not grow with stacks | `content/statuses.ts` L64 to L65 (core's factors; stacks count turns) | Adze, Sap, Find the Grain, Moonstone, Gate Hurdle, Pen Them In, Bright as Day, Cold Chisel, Glass of Glowworms, Every Colour of Stone | **Stays:** core's statuses, and L116 is met by `sparesFresh`. Every Weak Spot and Tinker's Box read the variety of statuses, not the stacks. |
| Tinker's Kit counts five kinds, from the third | `content/pool/neutral.ts` L40 `from: 3` | Tinker's Kit | **Stays:** L28's variety count. Its top is the five kinds it counts, and the threshold is arranged. Counted from the first, it won 22 of 24 fights in the starter (P-neutral's reading in the file's comment). |
| Every Weak Spot is bounded by the statuses there are | `content/pool/neutral.ts` L54 | Every Weak Spot | **Stays** (L28). |
| Set a Prop used up | `content/pool/neutral.ts` L24 | Set a Prop | **Stays** until LN303's measure. The row says the card is not touched before it. R12 mends the course instead. |
| Cave-In, False Dawn, Crust of Bread, Keld's Commission used up | `neutral.ts` L56, L60, L61; `lamplight.ts` L18 | those four | **Stay:** each is a sweep or a run resource, not a scaler. |
| Hold the Split: 1 Guard a Crack | `content/pool/quarry.ts` L43 | Hold the Split | **Stays:** its count is already sized by M (the referee's finding 9). |
| Struck Lode: 3 a point, 1 loose ore a Work | `content/pool/lode.ts` L20 to L23 | Struck Lode | **Stays (LN80).** The plan must name it in `kept` (R4). |
| The Fold counts from the second wall | `content/pool/mason.ts` `foldMend from: 2` | Raise the Fold | **Stays:** an arranged threshold, and Mason's Plumb lifts it (B11). |
| One arrival a Work | the noise | the noise | **Stays:** it caps a cost, not the player. |
| Two built things in the first hand | `tuning.ts` `firstHand: 2` | the deal | **Stays:** a deal, not a height. |
| Wren's Rise at the leaf, no more than the foes' health | `mechanics/course/ops/status.ts` L94 to L97 | the searching player | **Stays:** a price inside the player, not a rule. It mended a 70-Work stall (r1 fixer item 8). |

Checked and still removed, as r1 decided: the eight-block course (`cap: 0`), the hand's ten cards and the 30 plays
(`NO_TOP`, `content/index.ts` L56 to L57), Temper's wait (`temperSet: "whole"`), one Temper and one Fold counting
(`temperCopies` and `foldCopies` "add"), flat numbers where peers scale, Hone's one Work, and the leaf's
`EDGES_A_WORK`. None came back.

## 4. Scalers that start by themselves or ride, and the count to arrange

At the starter's tier, as the gate reads it, `bold.spike-proved` would fail on three cards: Struck Lode, Run the
Crack and Every Weak Spot. Two cards the measure cannot name feed most of what rides.

| Scaler | Reading | What feeds it | The count the player should arrange instead | Item |
|---|---|---|---|---|
| Struck Lode | Self-starting at both tiers: 5.19 alone, 20 of 24 filler hands start it | its own number (`turns`) | None. LN80 keeps it as built, so its fault is listed apart once the plan names it | R4 |
| Run the Crack | Fed by the pool at stone (filler 2.51); rides at tier 2 | Brittle Ground or Quarryman's Bar in a random hand: their Cracks are what it spreads | Cracks a quarry card starts. The appliers' hits count only on a foe already cracked | R5 |
| Every Weak Spot | Fed by the pool at stone (filler 2.60, 4 of 48 hands); rides at tier 2 | Brittle Ground's Cracks, with any other status, in a random hand | Read again after R5. If it is still fed by the pool, it counts the statuses from the second (`hitPerStatuses` gains `from: 2`) | R5, then the line |
| Edge on Edge | Fed by the pool at tier 2 (filler 2.84) | The forge: every raised starter edge is worked | The edges a card works. It reads Temper's count through one rule (`ops/edges.ts` `workedEdge`) | R1 |
| Brittle Ground | No scales word, so the measure cannot name it. Alone in the starter it clears the line at 8.32 (Run the Crack's "without it") | any hit to its right, which every starter deals | Hits on a foe already cracked, at 2M a hit | R5 |
| Quarryman's Bar | No scales word. Alone in the tier-2 starter it clears the line at 7.67 (Run the Crack's and Split the Stone's "without it") | any edge's hit to its right | The same | R5 |

**Riders whose own height is real.** Drive Home, Split the Stone, Feather and Plug, Lamp in the Eyes and Tinker's Kit
clear the line with partners that clear it without them. In each, the partner that does is Brittle Ground or
Quarryman's Bar, except Tinker's Kit at stone, where it is two Wedges and a Guide Stone. Wedges are a quarry card the
player takes, so that is the quarry's route working and not a fault. R5 changes the appliers alone, so none of the
riders' own numbers moves.

**Spit on Your Hands, read with no edit.** The measure does not name it a scaler. It sits in Struck Lode's and Edge on
Edge's partner sets, and it reads +30 points of runs won in the census and +21.7 in the starter, the top card
(`run/lab/strength.md`). Its Rise lands on every hit, the starter's included: the pattern of LN139 and LN297. It keeps
no place. Strength reads it 1.2 times the next card, under `strength.times`, with a resampled bound of 0.9, and L34
allows a few cards that every deck picks. So it stays. If the fitted player takes it on every offer after R5, it gets the same treatment as Temper:
a count the deck must arrange.

## 5. Roads with no arranged route

These are read at the starter's tier, as the gate reads them. Three of the six roads have no arranged route.

| Road | What the head reads | Item |
|---|---|---|
| Edge | Temper and Edge on Edge read dead: at stone no edge is worked. At tier 2 Temper is arranged with Plug Drill (3.93), and Edge on Edge is fed by the pool. The road's count comes from the forge, not from the deck. | R1, R2 |
| Lode | Burst the Vein names no partners of its own. It clears only beside Struck Lode (12.21), which starts by itself, and Deep Echo does the same (5.63). Tailings Heap is dead. The seam's 4 to 8 ore bounds the count once it is dug out. | R13 |
| Quarry | Feather and Plug, Shatter and Hold the Split read dead. Split the Stone rides, and Run the Crack is fed by the pool. Every lift in the road comes from Brittle Ground and Quarryman's Bar, which start alone. | R5, R6 |

The three roads that are arranged: the cairn's (Capstone and Landslide; Drive Home rides Brittle Ground), the mason's
(Raise the Fold and Raise a Course) and the lamplight's (Light the Room, 41.17 with Glowworm Jar and two Mirror
Stones). That is three separate routes against `routes.count`, so `bold.routes` passes at the head once it is read
fresh.

## 6. The bold list: exact edits

Each item is one edit, written so the revision can build it as it stands. Each gives its cost, its theory (LN86) and
the reading that tests it. Worst fault first. Every measure of a changed or new card follows `pnpm sim:fit` (LN166 (1)).

**R1. Temper counts the edges a card works, at its full step** (LN295, LN296, LN297, LN300, LN301, LN302; P1).
- Edit:
  - `yard/games/delve/mechanics/types.ts` L815: `temperBar: "worked" | "place" | "card"`.
  - `mechanics/course/standing.ts` `isWorked` (L34): under `"card"` an edge's tier alone works nothing (false).
  - `mechanics/course/ops/edges.ts` `workedNow` (L70): under `"card"` an edge with any tier kept for the fight (Hone)
    is worked, whatever that tier; Keld's Heirloom, a Keld's Mark in the Work and Keld's Stamp's Picks work it as now.
  - `mechanics/course/tuning.ts` L73 and L75: `temperPer: 2`, `temperBar: "card"`.
  - What reads the deck by `isWorked` follows: rule `course.first-hand` (Temper comes first where the deck holds a
    maker), the leaf's Temper term in `value.ts`, Temper's words, and promise 29 ("k(k+1) tiers", and its list of what
    works an edge).
- What stays: Temper keeps its block for the fight, no wait, every Temper adds. Its lift still lands on every edge to
  its right, the starter's Picks and Mattock included. That is LN146's idea: "a power-up for the attack cards the run
  starts with". Only its count changes.
- Cost: its block, as built, and a maker in the deck and in the Work (Hone, Keld's Mark, Keld's Heirloom, Keld's
  Stamp, and R2's Grindstone).
- Theory: one cause shows in two readings.
  - The census adds Temper to the starter, and it wins 55% of Hard runs against the starter's 7%. Its later fights
    cost 0.35 of its first, which is 0.17 of the starter's climb, under the line of `cruise.cost-share`
    (`run/verdicts/A3.json`, `balance.no-cruise`). The census reads it +50 points of runs won, against Cairn's +30
    and Raise the Fold's +10 (`run/lab/census.md`).
  - At tier 2 it is the top card, +20.1 (`run/lab/strength-tiers.md`).

  The forge works the starter's own five edges for free (LN301), so the count arrives with the raises and asks
  nothing of the deck. The routes measure does not show this fault. At the starter's tier Temper reads dead, with no
  edge worked. At tier 2 it reads 0.80 alone and is arranged with Plug Drill at 3.93, because its lift lands from the
  first Work and does not grow over the turns (section 2). Its fault is a large lift that the forge feeds, not growth.
  The step was not the cause either: halving it moved Temper only from +40.5 to +34.0 (r1 fixer, section 5). With the
  count arranged, its height comes back (the revise brief: such a card "keeps its height too and is made to need
  arranging").
- Test:
  - The census's Temper arm: its share of Hard runs won is within the interval of the other first choices' arms
    (LN302), not 55% against Cairn's 35%, and its cost curve sits over `cruise.cost-share`'s line.
  - `pnpm discover:routes --game delve --tier 2` and `--tier reached`: Temper reads arranged with Hone, Keld's Mark,
    Keld's Heirloom or R2's Grindstone, and dead without them. At tier 2 today it is arranged with Plug Drill alone.
  - The smith's best deck (`players/decks.ts`) wins whole Hard runs within the interval of the cairn's (LN167 R1).
  - LN167 R1 sets the default as the strongest setting at which `bold.far-stronger` passes, the fitted player stops
    taking Temper on every offer, and the smith's best deck is within that interval. So 2 stands where all three hold
    with the count arranged, and steps to 1 where one fails. Report each arm read.

**R2. A maker in a third shape for the smith: Grindstone** (LN190; follows R1).
- Edit: `content/pool/edge.ts`, a new kind `grindstone: { name: "Grindstone", width: 1, type: "skill", rarity:
  "uncommon", course: { kind: "stands", arch: "edge", ops: [{ op: "worked", at: "right" }] } }`. While it stands, every
  edge laid to its right is worked. `types.ts` L232 `worked` takes `at: "laid" | "right"`, and `ops/edges.ts`
  `workedNow` reads a standing Grindstone to the edge's left. Add it to the skeleton, the plan's counts, the art
  handoff, and the smith's best deck.
- Cost: a block for the fight, the Cairn's price (LN147). Keld's Mark pays two rings for one Work instead.
- Theory: under R1 the makers are Hone (a move, the next card), Keld's Mark (a move, the whole Work), Keld's Heirloom
  (an edge) and Keld's Stamp (a keepsake). The edge road is three strict cards short of LN190's floor (r1 integrator,
  section 6), and none of its makers stands. A standing maker gives the smith the Cairn's late decision: Grindstone,
  Temper and the edges, in that order, for the fight.
- Test: routes names it among Temper's partners, and the fire census plays it.

**R3. The first morning lays out three of the six scalers** (B10; LN362; r1 decision 9 built three fixed only until
ask `A3-seeds`, which harness HW-b closed at 34d565493).
- Edit:
  - `content/seeds.ts` L16 to L20: after the three seeds, add `{ road: "lamplight", cards: ["lightroom"] }`,
    `{ road: "lode", cards: ["burst"] }` and `{ road: "quarry", cards: ["featherplug"] }`.
  - `Seed.road` becomes `DelveArchetype` (`mechanics/types.ts` L62 `Road` holds three).
  - `content/index.ts` L154: `firstChoice: { at: "start", cards: SEEDS.flatMap((s) => s.cards).map(kindId), draw: 3 }`.
  - Promise 31: "On the first morning Keld offers three of the six roads' scalers, drawn by the run, and Wren takes
    one." Its test is `test/map.test.ts` L231.
- Cost: none to the player. A run may open without its favourite road.
- Theory: `balance.pool-seen` faults the opening, which shows Drive Home, Raise the Fold and Temper in 100% of runs
  against `pool.count-on-line`. The lamplight, lode and quarry scalers come only from offers (Light the Room and
  Feather and Plug are rares), so their roads seldom come together, and a road that never comes together never goes
  off and never fires (P6). Drawn three of six, each scaler shows in half the runs.
- Test: the named slot under its line in `pnpm discover:pool-seen`, and each road's seed in `players/` reaching its
  scaler.

**R4. Struck Lode in the plan's `kept`** (LN80, LN226).
- Edit: `yard/games/delve/bible/plan.ts`, beside `unfired` (L144): `kept: { delve_lode: "LN80" }`.
- Theory: LN226 asked for it, and the plan has no `kept`. So `bold.spike-proved` faults Struck Lode as self-starting:
  its number grows by `turns` (alone 5.19 at the head, section 2). LN80 keeps it as built, and `harness/checks/bold/kept.ts`
  lists such a fault apart only when the plan names the card.
- Test: `bold.spike-proved` lists Struck Lode apart with LN80.

**R5. The quarry's standing appliers are read as scalers, and start only on a foe already cracked** (B7, B6; L122;
L124; LN297; B5.24-routes).
- Edit:
  - `mechanics/course/ops/status.ts` L301, on `statusOnHits`: `scales: (op) => cracksScale(op.status)` in place of
    `scales: () => []`.
  - `statusOnHits` (types.ts L209) gains `from?: number`. A hit gives its foe Cracks only when the foe already holds
    at least `from` Cracks.
  - `content/pool/quarry.ts` L35 and L36: Quarryman's Bar and Brittle Ground each take `from: 1`, with `stacks: s(2)`
    in place of `s(1)`.
  - Words, Quarryman's Bar: "each foe already cracked that an edge to its right strikes this Work gains Cracks 2M".
    Brittle Ground's are the same with "a card" in place of "an edge".
- Cost: a Wedge, a Plug Drill, Bag of Wedges or Cracked Bell must start each foe, and an arrival comes in uncracked
  (Run the Crack and Fault Line carry it on). The starter alone starts nothing.
- Theory: Quarryman's Bar and Brittle Ground put on Cracks that never fall, at every Work, for each hit laid to their
  right. Every starter deals those hits. B6 gave them a position, and the starter's own attacks still feed it.
  Readings:
  - The census reads them among the strongest single cards: Quarryman's Bar +35 points of Hard runs won, Brittle
    Ground +25.
  - `discover:strength`'s random drafts read Brittle Ground +20.2.
  - At the head, each one alone in the starter clears the line: Brittle Ground at 8.32 (Run the Crack's partner set,
    without it), and Quarryman's Bar at 7.67 at tier 2 (Run the Crack's and Split the Stone's) (section 2).
  - Drive Home, Split the Stone, Feather and Plug and Lamp in the Eyes ride one or both. Run the Crack and Every Weak
    Spot read as fed by the pool through them. So `bold.spike-proved` fails on the cards beside them.
  - No bold check names either card, because neither states a scales word.

  So they are the self-starters the owner's row names: "a scaler that reaches its height with any cards beside it is a
  fault, and its fix is a count the player arranges, never a cap" (B5.24-routes). The count becomes the foe's own
  Cracks, from the first. The stacks double, so the height stays (P1).
- Test: routes lists both as arranged, partnered with Wedge or Plug Drill. Drive Home and Feather and Plug no longer
  ride them. The census's arm for each: under `cruise.wins-line`, as now (40% and 30%).

**R6. Ticks are credited to the cards that put them on** (L122; ask `A3-tick-credit`, which harness HW-b closed).
- Edit: `content/index.ts` tuning (L103 to L127): `tickCredit: "stacks"`.
- Theory: Cracks' ticks are nobody's damage without it. Every measure that credits damage by card misses the quarry:
  the strength measure's work, the census's damage by card, and the routes measure's share of wins. The r1 synthesis
  left this open as its item 2.
- Test: the strength measure's work table credits Wedge and Brittle Ground with health their Cracks took.

**R7. The census reads each road in the deck it is meant for** (LN79; `content.dud-census`'s
`content.census-route-unread` on Light the Room).
- Edit: `yard/games/delve/players/census.ts`, a new file:
  `export const censusRoutes`, one entry a road: `{ id: <the road>, cards: <its best deck's cards beyond the starter's> }`.
  The cards are `players/decks.ts` `BEST_DECKS[road].cards`, less the starter's (`STARTER`) copy by copy, as
  `bestDeckReach` reads the two, each by `kindId` (`packages/discover/src/census-read.ts` `CensusRoute`: a route's
  cards as its deck adds them to the starter, copies and all).
- Theory: the census reads every arranged payoff in the bare starter, where its count is nothing. Ten cards "play the
  same in every run" for that reason (`run/lab/census.md`), and Light the Room is faulted as unread. An arranged card
  can only be judged in its deck.
- Test: the census reads Light the Room, Moonstone, Ore Cart and Feather and Plug in their route decks.

**R8. Guard is kept and spent: Dig In and Counterweight enter, and Break Guard and Hook with them** (asks
`A3-guard-stays`, `A3-block-strip` and `A3-move-foe` closed; LN359; LN141).
- Edit:
  - `content/pool/neutral.ts`: write the four as decided in `content/pool/skeleton.ts` L164, L165, L170 and L171, on
    core's `keepsBlock`, `loseBlock` and `moveEnemy`.
  - Take them out of the plan's `unfired` (L145 to L148).
  - `ops/status.ts` `hitGuard`: `scales: () => [SCALES.guard]`, with a new word `guard: "course:Wren's Guard"` in
    `mechanics/course/scales.ts` `SCALES`.
- Cost: Counterweight spends the Guard it reads, so defence pays once and not twice (LN141). Dig In's kept Guard still
  lets foes in the dark through.
- Theory: the pool already makes Guard in quantity: Rampart's Guard on every mend, Stand Behind the Stones'
  1 + rise(c), Brace the Door's Guard for each foe, Behind the Wall, Loud Hammer and the Sheepskin Vest. Nothing cashes
  it. Counterweight is a seventh payoff that turns the mason's and the cairn's defence into a hit, with Dig In as the
  count's keeper.
- Test: routes reads Counterweight with its partners. `fights.every-fight-ends` reads Dig In. A kept Guard is no place
  to wait while the dark's hits pass it and arrivals grow (LN291).

**R9. Ore Cart stands beside the course** (LN85, LN88; `content.dud-census`).
- Edit: `content/pool/lode.ts` L28: `course: { kind: "stands", arch: "lode", beside: true, ops: [{ op: "oreExtra", n: 1 }] }`.
  It rides every dig from beside the course, as `riders` already reads every thing built. Its words follow the
  Lampstone's.
- Cost: its block for the Work it is laid in.
- Theory: the dud census reads it −1.45 fights a run, and −2.99 dealt as any other card. It holds a block for the
  fight and fires nothing there. The first-hand rule deals it first in 87% of fights. The ore it adds buys raises later,
  and the block it holds costs hits now (LN88). Beside the course it keeps the ore and gives the block back.
- Test: the census in the lode route deck (R7). Its pay above `census.pay-line`, the ore it buys counted (LN81).

**R10. Moonstone counts as two lights** (LN85, LN88; `content.dud-census`).
- Edit: `content/pool/lamplight.ts` L45: add `feeds: "light", feedsAs: 2`, as Heaped Cairn counts two Cairns
  (`ops/counts.ts` `feedWeight` reads it).
- Cost: as built, its block for the fight. Blinded 1 at every Work stays.
- Theory: the dud census reads it −2.90, −3.09 dealt as any other card, and −11.4 damage a turn up to turn 7. It is a
  light that holds a block where a hit would stand, while the Lampstone lights the room from beside the course. As two
  lights it moves Light the Room's L, Lamp in the Eyes and Bright as Day by two, and by four with Mirror Stone. So it
  pays its block only in a deck of lights, which is arranged.
- Test: the census in the lamplight route deck (R7), and routes naming it among Light the Room's partners.

**R11. Long Shift is not used up and rings twice** (B13; r1 synthesis cap 10; B1.4-risk-relics).
- Edit: `content/pool/neutral.ts` L32: `longshift: { name: "Long Shift", width: 1, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "again" }, { op: "noise", n: 2 }] } }`.
- Cost: two rings a play, the game's risk resource, as Keld's Mark pays. The card's one use goes.
- Theory: it fires everything standing once more. Under the Fold every wall mends and strikes twice; beside Struck
  Lode the spike grows twice. Once a fight is the cap B13 removed everywhere else. With it lifted, the late-run choice
  LN137 asks for appears: fire the board twice, or lay another card in its block.
- Test: the census, where it "feeds the run" at +1.00 used up, and `fights.every-fight-ends` with it in the mason's
  deck.

**R12. The course grows with the deck's breadth** (LN298, LN303; LN77; plan growth 1, "with no top").
- Edit:
  - `mechanics/course/tuning.ts`: a new key `widthPerFound`, beside `drawPerFound`.
  - `mechanics/course/index.ts` `openLength` (L67): the place's length plus one block for every `widthPerFound`
    different found cards in the deck as the fight opens, counted as `foundDraw` (L59) counts them.
  - A rule line beside `course.found-draw`.
  - Built at 0. Set to 5 where LN303's measure holds its theory, which the row orders first: the share of a hand a Work
    lays, by act, with and without a Set a Prop, and the Hard win rate of runs that never take one.
- Cost: a longer row asks more cards to fill it, and each card that fires is heard.
- Theory (LN303's, as the row writes it): a deck's cards and widths outgrow the course's blocks by Act 2, so a Work
  lays a falling share of the hand, and Set a Prop becomes close to required. The course is the plan's first growth
  system, yet it grows today only by Set a Prop or Stone Annex. Counting different cards, not copies, pays breadth.
- Test: that share by act, and Set a Prop's census pay falling toward a plain card's. `balance.taking-everything-loses`
  must still pass (LN324).

**R13. Mother Lode also fills the seam at every Work** (L124; B5.24-routes; B1.4-risk-relics).
- Edit: `content/pool/lode.ts` L29: `ops: [{ op: "oreTwice" }, { op: "seamAdd", d: 1 }]`. A thing that stands fires its
  ops at every Work, so the seam gains D at Mother Lode's tier each Work. Its words follow from the two ops.
- Cost: its block for the fight. More ore dug is more ore heard (`lodeHeard`), so the act's noise climbs and arrivals
  come sooner and heavier. That is the lode's own bill, paid in the game's risk resource.
- Theory: Burst the Vein's count is the ore dug beyond the seam's own this fight. The seam holds 4, 6 or 8 ore
  (`seamOre`) and is dug out in the first Works, so after that the count stops rising. That is why Burst reads no
  partner at either tier at the head (section 2). Its only lift is beside Struck Lode, whose loose ore rises at every
  Work by itself (kept, LN80). The seam is the fight's objective, and the limit stays. Dowsing passes it once a play;
  a standing maker passes it at every Work. Then the lode is a route a player arranges (Mother Lode, a digger, Burst
  the Vein) without Struck Lode.
- Test: routes reads Burst the Vein arranged with Mother Lode among its partners, and not among filler.

## 7. Take and drop, by line

The one draft is the pool as built. Lines are in the lane, from `yard/games/delve/`.

**Take (keep as built):**
- No top on the course, the hand or the plays: `mechanics/course/tuning.ts` L20 `cap: 0`; `content/index.ts` L56 to L57.
- Every Temper and every Fold counts: `tuning.ts` L84 to L85.
- Temper's block and no wait: `content/pool/edge.ts` L28; `tuning.ts` L80.
- Drive Home's separate hits: `mechanics/course/work.ts` L466 to L475.
- Cracks that never fall: `content/statuses.ts` L62.
- Feather and Plug's doubling, priced in rings: `content/pool/quarry.ts` L22 to L25.
- Mirror Stone doubling again for each copy: `content/pool/lamplight.ts` L50; `ops/counts.ts` `doubling`.
- Heaped Cairn counting two: `content/pool/cairn.ts` L32.
- Light the Room counting only the lights a deck sets: `content/pool/lamplight.ts` L34 to L40. This mended r1's
  self-start without cutting its height.
- Burst the Vein counting the ore beyond the seam's own: `content/pool/lode.ts` L18.
- Tinker's Kit from the third kind: `content/pool/neutral.ts` L40.
- The B11 keepsakes that lift a road's rule for a price: Cairn-Builder's Mallet, Mason's Plumb, Keld's Stamp, Ever-Lit
  Stone, Bottomless Sack, Splitting Wedges (`mechanics/course/keepsakes.ts` L553 onward).
- The distinct-reward draw: `content/index.ts` L124 `drawPerFound`.

**Drop or change:**
- `tuning.ts` L73 `temperPer: 1` and L75 `temperBar: "worked"` (R1).
- `content/seeds.ts` L16 to L20, three fixed seeds, and `content/index.ts` L154 (R3).
- `bible/plan.ts`: no `kept` (R4); `unfired` L145 to L148, four cards held for asks now closed (R8).
- `ops/status.ts` L301, `statusOnHits` stating no scales; `content/pool/quarry.ts` L35 to L36, the appliers fed by
  any hit (R5).
- `content/pool/edge.ts`: no standing maker for the smith (R2).
- `content/pool/lode.ts` L29, Mother Lode adding to no count once the seam is out (R13).
- `mechanics/course/index.ts` L67, the course's length fixed by place (R12, after LN303's measure).
- `content/index.ts` tuning without `tickCredit` (R6).
- `players/`: no `censusRoutes` (R7).
- `content/pool/lode.ts` L28, Ore Cart holding a block (R9).
- `content/pool/lamplight.ts` L45, Moonstone counting one light (R10).
- `content/pool/neutral.ts` L32, Long Shift used up (R11).

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The pool as built is the one draft, ranked alone | Rank r1's three drafts again | A critics' revision judges the built pool (the brief's task); r1 ranked the drafts | Read r1's ranking (`run/results/A3/r1/p0/judge-bold.md` section 1) |
| Temper's count becomes what a card works, with its step back to 2 under LN167 R1's three conditions (R1) | `temperBar` "place", or the step left at 1 | LN297 and LN302 ask for a count the deck goes out of its way for. "place" still counts the forged starter at the act's metal. The step cut moved Temper only from +40.5 to +34.0 (r1 fixer) | Keep `temperBar` "worked" and `temperPer` 1 |
| A new card, Grindstone (R2) | Leave the edge road with Hone, Keld's Mark, Keld's Heirloom and Keld's Stamp | LN190: the edge road is three strict makers short, and R1 makes the makers the road's whole count | Drop R2 |
| The quarry's appliers count only on a foe already cracked, at 2M (R5) | Only state their scales word and read them | Brittle Ground alone in the starter reads 8.32 and Quarryman's Bar 7.67 at tier 2. Four scalers ride them, and two more read as fed by the pool through them. B5.24-routes names the fix: a count arranged, never a cap. Stating the word alone would turn the riders into a `bold.spike-proved` fail on the appliers | State the word only, and read them first |
| Ore Cart moves beside the course (R9) | Count its ore as ore beyond the seam's own | That would make it Mother Lode plus ore in the pack: one card's job under two names (LN174) | Count its ore beyond, and give Mother Lode another job |
| Mother Lode also fills the seam at every Work (R13) | Change Burst the Vein's own count | Burst reads arranged nowhere at the head. Its count stops at the seam's ore, and the seam is the fight's objective, a limit that stays (r1 synthesis 2) | Give Burst the Vein a count the seam does not bound |
| Moonstone counts as two lights (R10) | A larger Blinded, or a second status | Its block is what it costs (the census: −11.4 damage a turn early). Two lights pay for the block only in a deck of lights, which is arranged | A different retune from the dud census's cause |
| R12 is built at 0 and set by LN303's measure | Set it to 5 now | LN303 orders the measure before any change. A switch built at 0 changes nothing until it is set | Set it without the measure, or drop R12 |
| I read the routes measure myself, into my scratch, at the starter's tier and at tier 2 | Leave it to the gate | The gate's reading was stale, so the bold checks judged nothing. A critic of this lens needs the reading the revision will meet | Read the gate's own run |
| I did not run my `--scales` probe of the appliers | Run it (about an hour more) | The partner readings already read each applier alone: Brittle Ground 8.32 at stone, Quarryman's Bar 7.67 at tier 2 | Run the probe, or read routes after R5 |
| No ask filed | File asks for R5's and R8's scales words | Both are in the gameplay lane's own files (`ops/status.ts`, `scales.ts`). The harness reads what the module states | File them, if the harness should state them |

## 9. Done and open

**Done.**
- I read the pool as built and every bold-lens verdict of the gate.
- I read the routes measure fresh at the lane's head, at the starter's tier and at tier 2, because the gate's reading
  was stale.
- I listed every cap in the pool, with the card it sits on and a verdict.
- I named each self-starter, each pool-fed scaler and each hidden rider, with the count the player should arrange
  instead, and each road with no arranged route.
- I wrote the bold list: thirteen exact edits (R1 to R13), each with its cost, theory and test.
- I gave what to take and what to drop, by file and line.

**Open, worst first.**
1. `bold.spike-proved` at the head fails on Struck Lode until R4 lands, and on Run the Crack and Every Weak Spot
   (fed by the pool) until R5 lands and is read.
2. The smith's road is read by the gate at the starter's tier, where Temper and Edge on Edge read dead. At tier 2 its
   count is the forge's. The gate reads the smith as runs play it only once ask `A3-scaler-as-run-plays` lands, or
   once it reads `--tier reached`. R1 is the pool's side of this.
3. `content.fire-census` (gate): 22 cards are never fired. Most are arranged payoffs that the fitted run policy never
   takes, because it weighs each card alone (ask `A3-fit-partner`). Through this lens, no payoff is made safer to
   answer it. R7 lets the census read them in their decks.
4. R5's count, R13's standing maker and R12's course are theories. Each is read only once it is built.

**Left.**
- R1 to R13 are unbuilt and unmeasured: the revision builds them and reads each test.
- The routes measure at --tier reached was not read; tier 2 was read in its place.
- Drive Home and the other scalers were read at the routes tool's seed 1 only; LN63's seeds 2 to 12 were not read.
- No whole runs were read, so no route's share of wins.
- The --scales probe of Quarryman's Bar and Brittle Ground was written in my scratch and not run.
