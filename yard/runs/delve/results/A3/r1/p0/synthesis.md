# A3 r1 p0: synthesis, the pool decided

Seat `synthesis`, stage A3 (the pool) of `delve`, round 1, part 0, shape `several`. Lane: `yard-trunk-lanes/gameplay`
at `f364e58e6`. This seat changed one file there, `yard/games/delve/bible/plan.ts` (section 13). Notes:
`run/notes/A3-r1p0-synthesis.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p0/synthesis/`.

**Every number in this report is a draft number.** Each follows the course's ladder (M and D by tier: wood 3/1,
stone 5/2, bluesilver 8/3, lake-iron 12/4, roots-metal 24/7, then +12/+3 a tier) and errs high, so tuning comes down
from strong. No target's number is written here: targets are named by their key in `yard/harness/targets.ts`.
`rise(n)` is n(n+1)/2: 1, 3, 6, 10, 15. ★ marks an effect shape the engine lacks; section 12 gives each.

## 0. The pool on one page

- **Size.** 100 reward cards (39 common, 40 uncommon, 21 rare), the starter's 6 kinds outside the offers, 54
  keepsakes (17 common, 16 uncommon, 9 rare, 10 boss, 2 at Tansy's counter), 5 statuses. The target
  `content.counts` reads about 100 cards and 50 to 60 relics: both inside it.
- **Six archetypes, six roads, six partner sets.** Each road's scaler reads a count the player lays:
  - cairn: Drive Home reads the Cairns standing;
  - mason: Raise the Fold reads the walls standing, from the second;
  - edge (the smith): Temper reads the worked edges to its right;
  - lamplight: Light the Room reads the other lights set this fight, from the second;
  - lode: Burst the Vein reads the ore dug this fight;
  - quarry: Feather and Plug doubles the Cracks on every foe.
- **Base.** Draft-1's structure (six roads, the quarry, Cracks that never fall), with draft-2's buildable shapes and
  its plain words, and seven grafts from the codex draft. Section 1 says what came from where.
- **The owner's named cards.** Temper stands on its block for the fight and lifts only the edges to its right, with
  no wait (LN138, LN145 to LN149). The cairn road gets five Cairn kinds, a footing, three payloads, a cash-in and two
  lifters (LN136, LN143, LN144, LN150). Raise the Fold keeps its numbers until its decks are measured (LN140). Light
  the Room stands and lifts the cards to its right by the lights the player sets (LN78, LN82, LN87, LN88, LN91).
- **The bold list is in whole** (section 3). **Ten caps are removed** (section 2). **Every cluster the sameness judge
  named is merged**, and each gap is filled with a card that does something else (section 4).

## 1. From the drafts and the judges

### 1.1 Taken and dropped

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-1 | Six archetypes and the quarry; Cracks that never fall; the status table; 77 of its 95 cards: Drive Home, Waymark, Standing Stone, Capstone, Landslide, Counting Stones; Turf Wall, Buttress, Gatepost, Rebuild, Raise a Course, Behind the Wall; Temper on its block; Hone kept for the fight, Keld's Mark, Adze, Hatchet, Crowbar; Light the Room's shape, Glowworm Jar, Moonstone, Mirror Stone, Lamp in the Eyes, Bright as Noon, Night Eyes; thirteen lode cards; nine quarry cards; 24 neutral cards; 35 keepsakes; offers; the engine shape list; the best decks | Sameness's 24 merged items and Edge Guard, Spare Pick (section 4). Lay a Stone: one act with Set the Foot, which needs no card that is not a card (decision 11). Two-hand Hammer and Shelter of Stones: one act each with draft-2's Hammer and Stand Behind the Stones. Bell Pit and Second Look: the engine cannot (section 3). Mortar as a status: core refuses the behaviour, and its cluster merged into Buttress. Temper halved before measure (B1). "Up to the eight" (B8); Surveyor's Chain: one act with Stone Annex. Heft: it is Rise. Heavy Head, Cart Rails, Mason's Level: each made a card's face false (T9). |
| draft-2 | Temper with no wait; Light the Room counting from the second; 18 cards: Heaped Cairn (its Capstone, renamed), Guide Stone, Stand Behind the Stones, Read the Stones; Gate Hurdle, Rampart, Pen Them In; Hammer, Edge on Edge, Keld's Heirloom, Auger; Lamp Niche, Cast the Light; Shake Loose; Shim, Long Shift, Find the Grain, Brace the Door; 14 keepsakes; the bench's stock; the plan's shape; the client-line rule; the plain words and renamed openings | Its 23 merged items and Spade, Plug and Feathers. Crumble: one damage-over-time status, Cracks, carries the build (decision 4). Lens Stone (B4). Wake the Lights: nothing beside the course in this pool fires a hit, so it would refire nothing. Heft on Drive Home (now true as Rise, B2). Pry Bar, Crack Their Shell, Rope and Pulley, Shove: core verbs; draft-1's Break Guard and Hook hold those answers. Glare: a retired word. |
| draft-codex | No eight-block cap (B8); the distinct-reward draw (B12); 4 cards: Set the Foot as a footing (B15), Draw the Edge, Staggered Stones, Leave a Gap; Stone Annex, Bellows Chain, Dovetail Gauge, Toll Jar, Rings of Felt; the readings table (its section "Readings the built set owes"), crediting ticks by stack lots, the named examples; keepsake words from typed data | The expression language (buildable: one typed op family at a time instead). The flash count and its Light the Room (two readings of one card). Stonebite (Cracks carries). The Guard staple on 23 cards. Narrow conditions ("if touching", "to its left", "just right of a move"). Once-a-fight keepsakes on scaling sources (B13). Temper's wait. The Chisel losing its tier (B14). The progressive noise bill and the repeat surcharge: rules of the noise and the foes, A1's and A4's. The second first choice: core's. Spring the Lintel: merged into Topple. |

One card is this seat's own: Fault Line, which fills Cleave Line's gap (section 4).

### 1.2 Where the judges disagree

| Question | Judges | Decided | How to overrule |
|---|---|---|---|
| Which draft is the base | bold and sameness: draft-1; buildable and true-text: draft-2 | draft-1's structure with draft-2's shapes and words | Swap the base: take draft-2's five roads and Crumble |
| Drive Home's hits | bold B2: separate hits; buildable: one hit, measure first | Separate hits (B2 is on the list taken whole) | Drop B2 and every "Rise on each hit" claim for Drive Home and Landslide |
| Temper's step | bold: 2, then 1 as an arm; drafts 1 and 2: halve now | Per 2 as the first arm, per 1 as the second (B1) | Set `temperPer` 1 alone |
| The damage-over-time status | bold and sameness: Cracks; buildable: Crumble is cheaper | Cracks, never falling, priced in `course/value.ts` | Give Cracks core's `afterHurt` tick |
| Light the Room | bold B3: draft-1's lift; true-text T6, T7: say where it lifts | It stands and lifts the cards to its right | Make it `litTier` on lit foes and keep "every hit" |
| Rampart, Throw the Coping, Spring the Lintel, Stone Rain | bold takes them; sameness merges them | Merged (the brief's merge rule; none is on the B-list) | Restore any one as a separate card |

## 2. Caps removed

1. The course's eight blocks (`cap: 8`; `widen`'s clip in `work.ts`; Set a Prop; "up to the eight"; the client's
   `fightLayout` cap).
2. The hand's ten cards (`economy.handCap`).
3. Temper's wait in the Work it is set (`temperSet: "fewer"`).
4. One Temper counts, the largest (`edgeTiers`): every Temper standing lifts.
5. One Raise the Fold counts, the largest (`foldNow`): every Fold standing counts and rings.
6. Flat numbers where peers scale: Burst the Vein's 1 an ore, False Dawn's 10, Tailings Heap's 2 an ore, Light the
   Room's 5 a Shine, every flat status stack a card gives. Each is sized by M.
7. Hone's tier for one Work: kept for the fight.
8. The leaf's `EDGES_A_WORK` 2 and `WORKED_A_ROW` 3 (`course/value.ts`): the course's length.
9. Plays a turn, 30 (`economy.playsPerTurn`): lifted. It comes back only for a true infinite that `pnpm sim:loops`
   finds.
10. Once a fight on a scaling source, and narrow conditions on a payoff: none is in the pool.

Limits that stay, each the owner's or another module's, not a card's: Struck Lode as built (LN80); the Fold's count
from the second wall, an arranged threshold (LN140); the seam's ore, the fight's objective, which the lode's cards pass;
the forge's metal, which Keld's Old Apron passes; one arrival a Work (the noise's rule, A1 and A4); the first hand's two
built things (A2's deal, LN52, LN66).

## 3. The bold list, item by item

| Item | In the pool as |
|---|---|
| B1 Temper | Stands on its block for the fight. Every edge to its right fires `temperPer × rise(k)` tiers higher, k the worked edges to its right. No wait. Arm 1 `temperPer` 2, arm 2 `temperPer` 1, measured side by side; 2 stays unless the measuring player still takes Temper on every offer with the block paid. |
| B2 Drive Home | 1 + rise(c) separate hits of M, each on the front foe as it stands, so a hit that fells moves the rest on. Each hit by a laid card draws a snap from a foe that snaps. Landslide and Hail of Stones hit the same way. |
| B3 Light the Room | Stands on its block. Its count is the other lights set this fight, from the second. It does nothing alone; at height it lifts the cards to its right rise(L − 1) tiers. |
| B4 Lens Stone | Not taken: as written, it is one shape with B3 (the item's own words). |
| B5 Lamp in the Eyes | `hitPer(front, lights, M)`. |
| B6 Cracks' standing appliers | Quarryman's Bar: Cracks M on each foe an edge to its right strikes this Work. Brittle Ground: Cracks 1 for each hit a card to its right lands. Cracks never fall; Feather and Plug doubles. If it breaks the game, the lever is its ring. |
| B7 Every count is read | Each new count gets a `course:` word in `course/scales.ts` and a leaf term in `course/value.ts`. A thing that grows its own number is stated `turns`. `EDGES_A_WORK` becomes the course's length. |
| B8 No eight-block cap | Cap 1 above. The client's course and hand lay out at any length (lane: `client/table.tsx`, in the gameplay lanes since LN162). If the shell cannot draw it, the author files an ask then. |
| B9 Size by M | Cap 6 above. |
| B10 Every scaler can be found | The first morning lays out three of the six scalers by the run's key, and each fight's offer holds one card of the seed's road: both core's (asks `A3-seeds`, `A3-offer-lean`). Until they land, the three seeds as built stand. |
| B11 One keepsake a road lifts its rule, with a price | Cairn-Builder's Mallet, Mason's Plumb, Keld's Stamp, Ever-Lit Stone, Bottomless Sack, Splitting Wedges (section 9). |
| B12 The distinct-reward draw | The course draws one card more each turn for every four different found cards in the deck as the fight opens, the first-morning card included. Lane: the course's `draw`. |
| B13 Once a fight on a scaling source | No codex keepsake of that kind is taken. The once-a-fight keepsakes kept soften a cost (Felt Boots, Pocket Mirror). |
| B14 The Chisel keeps its tier | As built. |
| B15 Drive Home counts every Cairn standing | As built, plus footings made this Work (Set the Foot; Dovetail Gauge counts each twice). |

Not built as written, with the engine's reason: Bell Pit (the course cannot hear a mark inside the Work) and Second
Look (core pauses only in a card's own slot). Neither is a bold item.

## 4. Sameness: clusters merged, gaps filled

Heft and Sure Hand are Rise: Wren's hit bonus is Rise, which core's `gainGrit` gives (3.1).

| Cluster | Lives | Goes |
|---|---|---|
| D1-1 | Buttress | Mortar Up, the status Mortar, Lime Mortar |
| D1-2, C-9 | Topple | Throw the Coping, Spring the Lintel |
| D1-3, D2-1 | Landslide (one name for Cairnfall) | Stone Rain, Scree |
| D1-4 | Cairn | Leaning Stack |
| D1-5 | Drystone Wall | draft-1's Rampart |
| D1-6 | Keld's Mark | Quench, Quenching Pail, Set the Edge |
| D1-7 | Bright as Noon | Foxfire |
| D1-8 | Run the Crack | Hairline |
| D1-9 | Plug Drill | Cleave Line |
| D1-10 | Follow the Vein | Gad, Tap the Seam |
| D1-11 | Keld's Commission | Ore in the Pocket |
| D1-12 | Tinker's Kit | Tinker's Pack, Tinker's Trick |
| D1-13 | Cairn-Builder's Mallet | Pocket Cairn, Cornerstone |
| D1-14, D2-13 | Ever-Lit Stone | Glass Lens, Spare Lampstone, Glow Moss, Hanging Hook |
| D1-15 | Bottomless Sack | Dowsing Rod, Seam Sense |
| D1-16 | Sacking Cloth | Quiet Pack, Wool in the Ears |
| D1-17, D2-19, C-26 | Pack Saddle | Bone Dice, Keen Eye, Tansy's Ledger (draft-2), Fair Weights, Tansy's Measure |
| D1-18, D2-14 | Keld's File | Ore Scales, Keld's Tongs (draft-2), Keld's Scale |
| D1-19 | Glass of Glowworms | Lampstone Dust, Scarecrow |
| D2-2 | Gate Hurdle | Bramble Hedge, Palisade |
| D2-3 | Raise a Course (one name for Mortar) | Shoulder Stones |
| D2-4 | Topple | Knock Through |
| D2-5, D2-11 | Spit on Your Hands, giving Rise | Get a Grip, Steady Hands, Duck Down, Mark the Spot |
| D2-9 | Burst the Vein | Bring the Seam Down |
| D2-10 | Shake Loose | Pocket the Nugget |
| D2-12 | Plumb Line (one name for Plumb Bob) | Chalk Line |
| D2-15 | Ore Sack (draft-2's: a fight won with nothing arrived) | Tally Stick, draft-1's Ore Sack (a harder fight already pays ore, LN118) |
| D2-16 | Hobnail Boots | Deep Pockets, Knapsack |
| D2-17, D2-18 | Set Aside, Dig In | Keep It Close, Saddlebag, Hunker, Leather Apron (draft-2) |
| D2-20 | Sun-Stone | Brow Lamp, Deep Lamp |

D2-6, D2-7 and D2-8: neither member is in the pool. D1-20, D2-21 and C-32: Heft and Sure Hand are Rise. The codex
clusters C-1 to C-31 merge with the codex cards not taken; of their survivors the pool holds Drive Home, Temper, Staggered Stones, Draw the
Edge, Topple, Muffle, Struck Lode, Burst the Vein, Swing Through, Set a Prop, Set the Foot and Stone Annex. Starter
kinds under new names go: Edge Guard, Spare Pick, Spade, Plug and Feathers, Ram the Wedge, Corner Tap.

**Gaps filled with cards that do something else:** Rampart (draft-2's: its mends are Guard too), Staggered Stones
(every wall to its right fires again), Fault Line (a fallen foe's Cracks go to the front foe), Find the Grain
(Undermined on every foe), Brace the Door (Guard by the foes), Draw the Edge (a worked edge fires twice), Pen Them In
(Blinded by the walls), and the keepsakes Tinker's Box, Stonemason's Gloves, Heavy Hammer, Toll Jar, Rings of Felt and
Lucky Coin.

## 5. Statuses

| Status | On | Core behaviour | Ticks | Rule (draft) | Put on by | Read by |
|---|---|---|---|---|---|---|
| Rise (kept) | foes and Wren | `hitBonus` | never | each hit of its owner deals 1 more a stack, for the fight | foes' moves; Spit on Your Hands; Heavy Gloves, Trophy Tooth, Stonemason's Gloves | every hit: Drive Home, Landslide, Hammer, Hail of Stones, the Fold's strikes; Take Down a Peg strips it |
| Ravenous (kept) | foes | `hitBonus` | never; the course sets it | as built | the caves' dark | every light |
| **Cracks** | foes | `overTime` | **never** | its owner loses its Cracks in health as its turn starts; Guard does not stop it; it never falls by itself | Wedge, Plug Drill, Quarryman's Bar, Brittle Ground, Fault Line; Bag of Wedges, Cracked Bell | Feather and Plug, Split the Stone, Shatter, Run the Crack, Hold the Split, Every Weak Spot; Splitting Wedges |
| **Undermined** | foes | `takesMore` | `sideEnd`, spares fresh | hits on it deal half again, for as many of its turns as its stacks | Adze, Sap, Find the Grain; Cold Chisel, Every Colour of Stone | every hit; Every Weak Spot, Tinker's Box |
| **Blinded** | foes | `dealsLess` | `sideEnd`, spares fresh | its hits deal a third less, for as many of its turns as its stacks | Moonstone, Bright as Noon, Gate Hurdle, Pen Them In; Glass of Glowworms | every hit it makes; Every Weak Spot, Tinker's Box |

No status ends with the turn it is put on (L116). The leaf prices each one: Undermined and Blinded take core's
classic ids (`exposed`, `shaken`), which the leaf already reads; Rise on Wren and Cracks (whose classic price stops at
the foe's life) are priced in `course/value.ts`. Each note says the amount, when it falls and whether Guard stops it,
built from the tuning (T11).

## 6. The starter, the first morning, the bench and the offers

- **Starter** as LN109 built it: three Picks, a Mattock, a Chisel, three Braces, a Drystone Wall, a Lampstone, all
  stone; Rubble on Hard. The six kinds take rarity `starter`, so no reward offers them (LN77).
- **First morning:** three of six scalers by the run's key (B10, ask `A3-seeds`); Drive Home, Raise the Fold and
  Temper until then.
- **Keld's bench:** a Cairn, a Drystone Wall or a Lampstone, the three standing kinds a road counts.
- **Offers (draft):** a plain fight C 5500, U 3700, R 800; a harder fight C 3000, U 5000, R 2000 and one keepsake of
  two (`eliteRelicOffer` 1); a boss offers rares only and one of three boss keepsakes; `rarePity` start 0, +100 a
  common shown, back to 0 when a rare is shown (B5.14-rarity-boss); `upgradedOfferByAct` 0, 2500, 5000; Tansy shows
  three cards and two keepsakes. An act shows about fifteen cards for at most five taken.

## 7. Rules the course changes

- No top to the course or the hand (caps 1 and 2); a prop always adds a block.
- Temper (B1) and Light the Room (B3) keep their blocks for the fight; the Lampstone and Glowworm Jar still go beside
  the course after their Work, and a light beside the course still counts (★S10).
- Every Fold and every Temper standing counts (caps 4 and 5).
- The Fold's count and Topple's throw read "walls": every card that feeds `wall`. Tailings Heap and the Fold do not
  feed it.
- Drive Home's hits are separate (B2); a footing counts as a Cairn for its Work (B15).
- The distinct-reward draw (B12).
- Plays a turn lifted (cap 9).

## 8. The cards

Columns: W is width, the only cost. Kind: `edge`, `move`, `stands` (keeps its block), `beside` (goes beside the course
after its Work), `spike`. R is rarity. Every number is draft. "For" names the decks the dud census reads it in (LN79).

### 8.1 Cairn (12)

| Card | W | Kind | R | Effect | ★ | For |
|---|---|---|---|---|---|---|
| Drive Home | 1 | move | U, seed | `hitStanding(front, M, cairn, base 1)`: 1 + rise(c) separate hits of M, each on the front foe as it stands | S22 | cairn |
| Cairn | 1 | stands, feeds cairn | U | `tier(right, 1)` as built; the bench makes it | | cairn |
| Waymark | 1 | stands, feeds cairn | C | `light`: a Cairn that lights every foe and counts as a light | S10 | cairn; bridge to lamplight |
| Standing Stone | 1 | stands, feeds cairn | U | `guard(M)` at every Work | | cairn |
| Heaped Cairn | 1 | stands, feeds cairn ×2 | U | `tier(next, 1)`; counts as two Cairns | S10 | cairn |
| Guide Stone | 1 | stands, feeds cairn | R | `twice(next)` | | cairn |
| Set the Foot | 1 | move, footing cairn | C | counts as a Cairn for the Work it is laid in | S14 | cairn |
| Capstone | 1 | stands, not a Cairn | R | `tierPer(right, cairn, 1)`: every card to its right fires a tier higher for each Cairn standing | S11 | cairn |
| Landslide | 1 | move | R | `topple(cairn, every, rise hits of 2M)`: throws down every Cairn standing; every foe takes rise(c) separate hits of 2M; the Cairns go to the discard pile and free their blocks | S23 | cairn |
| Stand Behind the Stones | 1 | move | C | `guardRise(M, cairn, base 1)`: Guard M × (1 + rise(c)) | S13 | cairn |
| Counting Stones | 1 | move | U | `drawNext(per cairn)`: a card more next turn for each Cairn standing | S34 | cairn |
| Read the Stones | 1 | move | U | `tierPer(next, cairn, 1)` | S11 | cairn |

### 8.2 Mason (12)

| Card | W | Kind | R | Effect | ★ | For |
|---|---|---|---|---|---|---|
| Raise the Fold | 1 | spike, wall | R, seed | as built: `foldMend(front, wall, from 2)`, `wall(2M, M)`, ring; every Fold standing counts | E9 | mason |
| Turf Wall | 1 | stands, feeds wall | C | `wall(M, M)`; at no health it lies flat, keeps its block and stands again at its next fire | S16 | mason |
| Gate Hurdle | 1 | stands, feeds wall | U | `wall(M+2, M)`; a foe whose hit it takes is Blinded 1 | S16 | mason |
| Rampart | 1 | stands, feeds wall | R | `wall(3M, M)`; Wren gains Guard equal to each of its mends | S16 | mason (LN141) |
| Buttress | 1 | stands, not a wall | U | `mendWalls(right, M)` at every Work | S17 | mason |
| Gatepost | 1 | stands, not a wall | C | `unbatter(right)`: batter on the walls to its right is a plain hit | S19 | mason; answer |
| Topple | 1 | move | C | as built: throws down every wall to its left, but not the Fold, for their health | | mason |
| Rebuild | 1 | move | U | `rebuild(wall, next)`: a wall from the discard pile stands on the next free block | S20 | mason |
| Raise a Course | 1 | move | U | `mendWalls(all, own)`: every wall mends its own mend now | S17 | mason |
| Behind the Wall | 1 | move | C | `guardFrom(frontWall)`: Guard equal to the health of the wall nearest the foes | S18 | mason (LN141) |
| Staggered Stones | 2 | move | U | `refire(right, wall)`, `noise(1)`: every wall to its right fires again this Work | S21, S42 | mason |
| Pen Them In | 1 | move | U | `statusPer(every, blinded, wall, 1)` | S2 | mason |

### 8.3 Edge, the smith (11)

| Card | W | Kind | R | Effect | ★ | For |
|---|---|---|---|---|---|---|
| Temper | 1 | spike, stands | R, seed | `edgeTier(right, worked)`: every edge to its right fires `temperPer` × rise(k) tiers higher, k the worked edges to its right; rings when set and in each Work it lifts; every Temper standing lifts | E9 | edge |
| Hone | 1 | move | C | `tierKeep(next, 1)`: the next card gains a tier for the fight; an edge it lifts above stone is worked | S15 | edge |
| Keld's Mark | 1 | move | R | `worked(laid)`, `noise(2)`: every edge laid this Work is worked | S15, S42 | edge |
| Draw the Edge | 1 | move | C | `tier(next, 1)`, `twiceIf(next, worked)` | S15 | edge |
| Adze | 1 | edge, digs 1 | C | `hit(front, M)`, `status(front, undermined, 1)` | S1 | edge, quarry |
| Hatchet | 1 | edge | C | `hit(farthest, 2M)` | | edge |
| Hammer | 1 | edge | U | `hit(front, M)`, `hit(front, M)` | | edge, Rise |
| Crowbar | 2 | edge | U | `hit(front, 3M)` with overflow to the next foe | S38 | edge, any |
| Sledge | 3 | edge | U | as built: `hit(every, 2M+2)` | | edge, any |
| Edge on Edge | 1 | move | R | `timesPer(next, worked)`: the next edge fires once more for each worked edge laid this Work | S15 | edge |
| Keld's Heirloom | 1 | edge, digs 1 | R | `hit(front, M)`; when the forge raises it, it rises two tiers | S45 | edge |

### 8.4 Lamplight (11)

| Card | W | Kind | R | Effect | ★ | For |
|---|---|---|---|---|---|---|
| Light the Room | 1 | spike, stands | R | `light`, `tierPer(right, lights, rise, from 2)`: every card to its right fires rise(L − 1) tiers higher, L the other lights set this fight; ring at every Work; grows by nothing | S10, S11 | lamplight |
| Glowworm Jar | 1 | beside | C | `light`, `drawNext(1)` when built | S34 | lamplight |
| Moonstone | 1 | stands | U | `light`, `status(front, blinded, 1)` at every Work | S1 | lamplight |
| Lamp Niche | 1 | stands | C | `light`, `tier(next, 1)` | | lamplight |
| Mirror Stone | 1 | stands, not a light | R | `countDouble(lights)`: every light counts twice | S12 | lamplight |
| Dazzle | 1 | move | C | as built: `hit(lit, M+1)` | | lamplight |
| Lamp in the Eyes | 1 | move | C | `hitPer(front, lights, M)` (B5) | S15b | lamplight |
| Bright as Noon | 1 | move | U | `statusPer(every, blinded, lights, 1)` | S2 | lamplight |
| Cast the Light | 1 | move | U | `spread(next)`: the next card's hits strike every foe | S35 | lamplight, cairn |
| False Dawn | 1 | move, used up | U | `stone(night, 2M)` | | lamplight |
| Night Eyes | 1 | move | C | `reveal`: every foe's next move shows this turn | S39 | any; the dark |

### 8.5 Lode (15)

| Card | W | Kind | R | Effect | ★ | For |
|---|---|---|---|---|---|---|
| Burst the Vein | 1 | move | C | `hitPer(every, oreDug, M)`: one hit on every foe of M for each ore dug this fight | S15b | lode |
| Struck Lode | 1 | spike | R | as built (LN80) | | lode; a player ahead |
| Muffle | 1 | move | C | as built: `muffle(right)` | | lode |
| Auger | 1 | edge, digs 2, deep | U | `hit(front, M)`; on the face digs from a seam of any metal | S30 | lode, edge |
| Follow the Vein | 1 | move | C | `faceAt(next)`: the next card digs as if on the face | S25 | lode |
| Hammer and Gad | 2 | move | U | `dig(all)`: digs every ore left in the seam, each heard | S26 | lode |
| Dowsing | 1 | move | C | `seamAdd(D)` | S27 | lode |
| Ore Cart | 1 | stands | U | `oreExtra(1)`: each seam ore dug puts one more in the pack, unheard and not counted as dug | S28 | lode |
| Mother Lode | 1 | stands | R | `oreCountsTwice`: each seam ore counts twice for ore dug | S29 | lode |
| Tailings Heap | 1 | stands, not a wall for the count | C | `wall(health M an ore dug this fight, mend 0)` | S16 | lode |
| Deep Echo | 1 | move | U | `repeat(next, marks)`: the next card fires once more each time the dark has heard you this fight | S36 | lode |
| Ambush | 1 | move | C | `hit(arrived, 3M)` | S44 | lode, any |
| Hush | 1 | move | C | `hush(3)` | S43 | lode, any |
| Pay Dirt | 1 | move | R | `spendOre(2, hit(every, 5M))`; with no ore, nothing | S45 | lode; a player ahead |
| Shake Loose | 1 | move | U | `loose(2)` as built | | lode |

### 8.6 Quarry (10)

| Card | W | Kind | R | Effect | ★ | For |
|---|---|---|---|---|---|---|
| Feather and Plug | 2 | move | R | `double(every, cracks)`, `noise(3)` | S4, S42 | quarry |
| Wedge | 1 | move | C | `status(front, cracks, M)` | S1 | quarry |
| Plug Drill | 1 | edge, digs 1 | C | `hit(front, M)`; on the face it digs and every foe gains Cracks D | S31 | quarry, lode |
| Quarryman's Bar | 1 | stands | U | each foe an edge to its right strikes this Work gains Cracks M (B6) | S8 | quarry, edge |
| Brittle Ground | 1 | stands | R | each hit a card to its right lands gives its foe Cracks 1 (B6) | S8 | quarry, Rise |
| Split the Stone | 1 | move | U | `tick(every, cracks)` | S3 | quarry |
| Shatter | 1 | move | U | `hitStatus(front, cracks, 2, clear)`: one hit for twice its Cracks; its Cracks go | S6 | quarry |
| Run the Crack | 1 | move | U | `copyStatus(front, every, cracks)` | S5 | quarry |
| Hold the Split | 1 | move | C | `guardPer(cracks of front, 1)` | S13 | quarry |
| Fault Line | 1 | stands | U | when a foe with Cracks falls, the front foe gains its Cracks | S8 | quarry |

### 8.7 Neutral (29)

| Card | W | Kind | R | Effect | ★ |
|---|---|---|---|---|---|
| Swing Through | 1 | move | U | as built: `twice(next)` | |
| Read the Grain | 1 | move | U | as built: `tier(right, 1)` | |
| Shim | 1 | move | C | `tier(next, 2)` | |
| Set a Prop | 1 | move, used up | U | `widen(1)`, `noise(1)` | S42 |
| Double Shift | 2 | move | R | `twice(right)`, `noise(3)` | S42 |
| Long Shift | 1 | move, used up | R | `again`: after this Work, everything standing fires once more | S32 |
| Leave a Gap | 2 | move | R | `acrossGap`: the first card past an empty block to its right fires twice, a tier higher for each empty block between | S33 |
| Tinker's Kit | 1 | move | R | `tierPer(right, kinds, 1)`: a tier for each of a Cairn, a wall, an Edge, a light and a Cracks card laid or standing this Work (L28) | S11 |
| Wheelbarrow | 1 | move | C | `returnNext(next)` | S34 |
| Set Aside | 1 | move | C | `keep(2)` | S34 |
| Second Wind | 1 | move | C | `drawNext(2)` | S34 |
| Spit on Your Hands | 1 | move | C | `status(self, rise, M)` | S1 |
| Hail of Stones | 1 | move | U | `hits(front, 2, times M)` | S37 |
| Dig In | 1 | move | C | `guard(M)`, `guardStays` | S41 |
| Counterweight | 1 | move | U | `hitGuard(front, spend)` (ask `A3-block-strip`) | S8 |
| Get Behind the Wall | 1 | move | C | `reachToWalls` | S41 |
| Salt the Blocks | 1 | move | C | `thaw` | S40 |
| Take Down a Peg | 1 | move | C | `strip(front, rise)` | S8 |
| Break Guard | 1 | move | C | `strip(front, guard)`, `hit(front, M)` (ask `A3-block-strip`) | S8 |
| Hook | 1 | move | C | `pull(farthest)` (ask `A3-move-foe`) | S39 |
| Sap | 1 | move | U | `status(front, undermined, 3)` | S1 |
| Find the Grain | 1 | move | U | `status(every, undermined, 1)` | S1 |
| Every Weak Spot | 1 | move | U | `hitPerStatuses(front, 2M)` (L28) | S7 |
| Brace the Door | 2 | move | U | `guardPer(foes, M)` | S13 |
| Cave-In | 3 | move, used up | R | `hit(every, 5M)`, `stone(every, 0)`, `noise(3)` | S42 |
| Lucky Find | 1 | move | C | `hit(front, M)`, `oreOnFall(1)` | S45 |
| Keld's Commission | 1 | move, used up | U | `forgeFree(1)` | S45 |
| Crust of Bread | 1 | move, used up | U | `mend(2M)` | S45 |
| Clear the Rubble | 1 | move | C | `exhaustJunk(draw)` | S45 |

Answers priced low (width is the price): Salt the Blocks, Take Down a Peg, Break Guard, Hook, Get Behind the Wall,
Gatepost, Ambush, Hush, Night Eyes and Clear the Rubble each answer one strategy at one block, common; Crowbar is
general removal at two; Sledge and Cave-In sweep at three.

## 9. Keepsakes (54)

Words come from the data the module reads (T10), held by a test that plays each and reads its words, until the
harness renders them (ask `A3-relic-words`). None contradicts a card's face (T9). "core" is a core passive today;
"course@", "noise@" and "run@" name the point where a module reads the keepsake by id.

| R | Keepsake | Effect (draft) |
|---|---|---|
| C | Felt Boots | noise@mark: the first time the dark hears you each fight, nothing wakes |
| C | Bread Crock | core caseClosed: mend 4 |
| C | Sheepskin Vest | core encounterStart: Guard 10 |
| C | Hard Hat | course@foeHit: on the meadow an unlit foe's hits meet Guard |
| C | Salt Pouch | course@rime: rime freezes one block fewer |
| C | Bag of Wedges | core encounterStart: every foe gains Cracks 4 |
| C | Heavy Gloves | core encounterStart: Wren gains Rise 2 |
| C | Pick Strap | course@dig: each dig on the face also shakes 1 ore loose |
| C | Ore Sack | course@close: a fight won with nothing arrived pays 2 ore more |
| C | Keld's File | course@forge: raising an edge costs 1 ore less |
| C | Keld's Good Stone | course@bench: the bench's card comes a tier up |
| C | Leather Apron | course@snap: a snap deals half |
| C | Notched Stick | run@actOpen: one bread more as each act opens (waits on ask `A1-bread`) |
| C | Pocket Mirror | course: the first foe each fight whose move is hidden shows it |
| C | Cold Chisel | core encounterStart: every foe is Undermined 1 |
| C | Hobnail Boots | course@firstHand: one card more on each fight's first turn |
| C | Lucky Stone | run@offer: the first card offer after a harder fight holds a rare (ask `A3-run-keepsakes`) |
| U | Rope and Bell | noise@arrivalFelled: 1 ore of the place's metal |
| U | Sacking Cloth | noise@actCount: a spike's ring is not carried to the act's count |
| U | Loud Hammer | noise@mark: Guard 10 each time the dark hears you |
| U | Cracked Bell | noise@mark: every foe gains Cracks 5 |
| U | Glass of Glowworms | core encounterStart: every foe is Blinded 1 |
| U | Every Colour of Stone | course@status: a foe holding Cracks and Blinded is Undermined too |
| U | Pack Saddle | core economy: `offerSize` +1 |
| U | Tansy's Ledger | run@door: one removal an act costs nothing (ask `A3-run-keepsakes`) |
| U | Keld's Tongs | course@bench: the bench makes two cards a visit |
| U | Iron Ration | run@rest: a rest mends half again (ask `A3-run-keepsakes`) |
| U | Plumb Line | course@workStart: the card on block 1 fires a tier higher |
| U | Mossy Cairn | course: a Cairn on the last block leaves the face open |
| U | Trophy Tooth | core enemyDefeated: Wren gains Rise 1 |
| U | Listening Stick | noise: the rim shows the next two arrivals, each a level lower |
| U | Toll Jar | noise@arrivalFelled: 4 gold for each level it carried |
| U | Rings of Felt | noise: in a Work with a Muffle laid, no spike's ring is heard |
| R | Cairn-Builder's Mallet | course@fightStart: a Cairn stands on block 1 and holds it (B11) |
| R | Shepherd's Crook | course@fightStart: a Drystone Wall stands on block 1 |
| R | Ever-Lit Stone | course@fightStart: a light stands beside the course and counts; it rings at every Work (B11) |
| R | Splitting Wedges | course@turnStart: every foe with Cracks loses its Cracks in health as your turn starts too; each Work with a Cracks card laid rings once (B11) |
| R | Echo Stone | course@workStart: every card fires a tier higher for each time the dark has heard you this fight |
| R | Keld's Stamp | course: your Picks are worked and no longer dig (B11) |
| R | Dovetail Gauge | course: a footing counts as two Cairns |
| R | Tinker's Box | course@workStart: every card fires a tier higher for each different status on the front foe |
| R | Stonemason's Gloves | course: Wren has Rise 1 more for each Cairn standing |
| B | Keld's Old Apron | course@forge: the forge raises a card past its ore's metal, at twice the price |
| B | Heavy Pack | two cards more each turn; a Rubble joins the deck after each fight won |
| B | Mason's Plumb | Raise the Fold counts from the first wall; each Fold rings twice (B11) |
| B | Bottomless Sack | every seam holds twice its ore; every fight opens a noise level higher (B11) |
| B | Night's Bargain | every card fires a tier higher; every arrival comes two levels higher |
| B | Sun-Stone | every foe is lit in every fight; every foe starts each fight with Rise 1 |
| B | Stone Annex | the course is two blocks longer in every fight; each Work that builds a new thing rings once |
| B | Bellows Chain | each Work a Temper lifts a worked edge, that edge fires again; each repeat rings |
| B | Double Hook | block 1 fires twice; every Work makes 1 noise |
| B | Heavy Hammer | every edge fires a tier higher; the forge's prices are half again |
| Tansy | Pedlar's Scale | Tansy's prices are a quarter less (ask `A3-run-keepsakes`) |
| Tansy | Lucky Coin | core caseClosed: each fight won pays 10 gold more |

The risk keepsakes (B1.4-risk-relics) raise the noise's upside or soften its cost: Felt Boots, Ore Sack, Rope and
Bell, Sacking Cloth, Loud Hammer, Cracked Bell, Listening Stick, Toll Jar, Rings of Felt, Echo Stone. Keepsakes that push
one status: Heavy Gloves, Bag of Wedges, Cold Chisel, Glass of Glowworms (L28); what pays for variety: Every Colour of
Stone, Tinker's Box, and the cards Tinker's Kit and Every Weak Spot.

## 10. Routes and the best decks

### 10.1 The routes

Heights are hand arithmetic from the ladder against the King's health as the pack sizes him, not a measure.

| Road | Scaler | Count | Partners of its kind | Partners outside its kind (`T5-p34-kind`) | With filler | Arranged (draft, by hand) | Its own cost |
|---|---|---|---|---|---|---|---|
| Cairn | Drive Home | Cairns standing, footings this Work | Cairn, Waymark, Standing Stone, Heaped Cairn, Guide Stone, Set the Foot | Capstone, Read the Stones, Spit on Your Hands, Counting Stones, Swing Through; Stonemason's Gloves | one hit of M | four Cairn counts and Capstone, a roots Drive Home at tier 8: 11 hits of 72, about 790; Guide Stone doubles it | a block a Cairn for the fight; no defence in a Cairn but Standing Stone; each hit draws a snap where no wall stands |
| Mason | Raise the Fold | walls standing, from the second | Drystone Wall (bench), Turf Wall, Gate Hurdle, Rampart | Buttress, Raise a Course, Staggered Stones, Rebuild, Pen Them In; Mason's Plumb | no step with the one wall | a roots Fold and four walls: 6 × 24 more mend each, about 600 a Work; Staggered Stones fires them again | a block a wall; a ring a Work; batter and reach |
| Edge | Temper | worked edges to its right | edges forged above stone | Hone, Keld's Mark, Draw the Edge, Edge on Edge; Keld's Stamp, Bellows Chain | nothing | four worked edges to its right, per 2: 20 tiers each, about 1,250 a Work; per 1, about half | Temper's block for the fight; ore; edges give no defence |
| Lamplight | Light the Room | other lights set this fight, from the second | Lampstone (bench), Glowworm Jar, Moonstone, Lamp Niche, Waymark | Mirror Stone, Lamp in the Eyes, Dazzle, Cast the Light; Ever-Lit Stone | nothing with the one Lampstone | five other lights: 10 tiers on every card to its right; a lake-iron Lamp in the Eyes about 790 | a block each light in its Work; its own block; a ring a Work |
| Lode | Burst the Vein | ore dug this fight | the diggers on the face (Auger, Plug Drill, the starter's), Follow the Vein, Hammer and Gad, Dowsing, Shake Loose, Struck Lode | Mother Lode, Ore Cart, Deep Echo, Muffle; Bottomless Sack | the seam's ore × M: 20 to every foe on the meadow | a vein of 12 with Dowsing, counted twice: 24 ore, a roots Burst about 576 to every foe; behind Deep Echo at four marks, five fires | every ore heard: heavier arrivals and the act's count |
| Quarry | Feather and Plug | Cracks on foes | Wedge, Plug Drill, Quarryman's Bar, Brittle Ground | Split the Stone, Shatter, Run the Crack, Fault Line, Swing Through; Splitting Wedges | M Cracks a Work | two lake-iron Wedges, Swing Through, Feather and Plug: 72 Cracks on Work 1, 144 on Work 2, ticking every foe turn | three rings a doubling; nothing until it doubles |

The six partner sets share no card a road needs. Bridges feed two roads and are built after the six read apart
(buildable): Waymark (cairn and lamplight), Adze (edge and quarry), Plug Drill (lode and quarry), Auger (lode and
edge), Quarryman's Bar (edge and quarry). `bold.routes` reads them first.

**Burst the Vein's count, decided now.** If `pnpm discover:routes` reads it as self-starting or pool-fed (the
starter's Picks dig), its count becomes the ore dug beyond the seam's own (Dowsing, Mother Lode's second count, Hammer
and Gad, loose ore): a count the player arranges, never a cap.

**Two winning builds that ride different routes.** The cairn road's largest channel is Drive Home's hits on the
front foe. The quarry's is Cracks ticking at the foes' turn starts, which is no card's hit and passes Guard. The
mason's walls striking as they mend is a third.

### 10.2 More than one decision, late too (LN136, LN137)

- **Cairn:** which Cairn kind where (Guide Stone just before the payload, Waymark in the dark, Standing Stone when the
  hits come); a Cairn for the fight or a footing for this Work; which payload (Drive Home, its hits moving on as foes
  fall; Landslide on a full room; Stand Behind the Stones when the intents are large); when to spend the count and
  build again; Capstone's block against a fifth Cairn.
- **Mason:** which wall answers which foe (batter, reach, bite); Raise a Course or Staggered Stones; Topple, then
  Rebuild.
- **Edge:** where Temper stands (an edge to its left gets nothing); which edge to Hone; whether a worked edge digs or
  strikes.
- **Lamplight:** lights to the left of Light the Room, payloads to its right; when a light's block is worth more than
  a hit.
- **Lode:** how much of the seam to take against the noise.
- **Quarry:** when to double, when to cash with Shatter or Split the Stone, and when to spread with Run the Crack.

### 10.3 Each archetype's best deck

The run's end in the Old Country (six blocks, eight drawn, before the distinct-reward draw), after Tansy's removals.
Forge order last. No two share more than the starter's kept cards and Swing Through.

| Road | Deck | Forge first | Keepsakes |
|---|---|---|---|
| Cairn (18) | Drive Home ×2, Cairn ×2, Waymark, Standing Stone, Heaped Cairn, Guide Stone, Capstone, Set the Foot, Landslide, Counting Stones, Stand Behind the Stones, Spit on Your Hands, Swing Through, Mattock, Brace ×2. Removed: Pick ×3, Chisel, Brace, Drystone Wall, Lampstone | Drive Home, then the Mattock for ore, then the second Drive Home | Cairn-Builder's Mallet, Stonemason's Gloves, Dovetail Gauge |
| Mason (18) | Raise the Fold, Drystone Wall ×3, Turf Wall, Gate Hurdle, Rampart, Buttress, Gatepost, Raise a Course, Staggered Stones, Rebuild, Topple, Behind the Wall, Set a Prop, Mattock, Brace ×2. Removed: Pick ×3, Chisel, Brace, Lampstone | the Fold, then the walls | Shepherd's Crook, Mason's Plumb, Stone Annex |
| Edge (15) | Temper, Pick ×3, Mattock, Chisel, Hammer, Hatchet, Crowbar, Hone, Draw the Edge, Edge on Edge, Keld's Heirloom, Keld's Mark, Brace. Removed: Brace ×2, Drystone Wall, Lampstone | every edge to bluesilver, then the Picks up | Keld's Stamp, Keld's File, Bellows Chain |
| Lamplight (17) | Light the Room, Mirror Stone, Lampstone ×2, Glowworm Jar ×2, Moonstone, Lamp Niche, Lamp in the Eyes ×2, Dazzle, Bright as Noon, Cast the Light, Night Eyes, Mattock, Brace ×2. Removed: Pick ×3, Chisel, Brace, Drystone Wall | the two Lamp in the Eyes | Ever-Lit Stone, Glass of Glowworms, Sun-Stone |
| Lode (18) | Burst the Vein ×2, Mother Lode, Hammer and Gad, Auger, Follow the Vein, Dowsing, Ore Cart, Deep Echo, Tailings Heap, Struck Lode, Shake Loose, Muffle, Pay Dirt, Mattock, Brace ×2, Lampstone. Removed: Pick ×3, Chisel, Brace, Drystone Wall | Burst first, then the diggers to the seam's metal | Bottomless Sack, Rope and Bell, Echo Stone |
| Quarry (18) | Wedge ×3, Feather and Plug ×2, Run the Crack, Split the Stone, Shatter, Quarryman's Bar, Brittle Ground, Fault Line, Plug Drill, Hold the Split, Swing Through, Brace ×2, Drystone Wall, Lampstone. Removed: Pick ×3, Mattock, Chisel, Brace | the Wedges | Bag of Wedges, Splitting Wedges, Cracked Bell |

### 10.4 The most broken lines, for the measures to read first

1. Feather and Plug twice behind Swing Through: Cracks double each Work on every foe. Its price is six rings.
2. Light the Room with Mirror Stone: five lights count ten, rise(9) is 45 tiers to its right.
3. Deep Echo behind a doubled Burst the Vein in a loud vein.
4. Two Tempers (now adding) with Keld's Mark and Bellows Chain.
5. Guide Stone before Drive Home with Spit on Your Hands: 22 hits, each with Rise M.
6. Two Folds (now adding) with Staggered Stones and Rampart: strikes and Guard twice.
7. Leave a Gap with Stone Annex: wide gaps on a long course.
8. Echo Stone in a loud lode or quarry deck: the noise pays.
9. Hone on one card each Work of a long boss fight, with no top.
10. Long Shift on a full course of walls under the Fold.

`bold.far-stronger` reads Guide Stone, Mirror Stone, Spit on Your Hands and Capstone with nothing arranged, in the
starter as dealt and in random drafts. `fights.every-fight-ends` reads Turf Wall, Rampart, Dig In and Set Aside.

## 11. Words the authors hold

These are the true-text judge's rules T1 to T16, kept whole:

- Kind rules go to keywords with the full sentence in the tooltip ("Stays.", "Leaves its block after its Work.",
  "Light.", "Digs N.", "Wall N, +M a fire.", "Noise N.", "Gone after it fires.", "Counts as a Cairn"). What stays or
  leaves stays a word on the face (T1). The Fold's fresh strike goes to rule `course.fold-strike`, so its face holds
  its numbers in 40 words.
- Every edge wears "Edge" and the edge glyph; Temper says "edges to its right"; the client drops its hand-written edge
  names (T2). "Worked" is a keyword taught on Temper's first showing: an edge forged above stone, or made worked by a
  card or keepsake (T3).
- The counted word is "wall" and "Cairn"; Capstone, Buttress, Gatepost, Tailings Heap and the Fold say they are not
  counted; Topple says "but not Raise the Fold" (T4).
- Each card says how many hits it makes: Drive Home and Landslide "N hits of M"; Burst the Vein "once for each ore"
  (T5).
- A standing lifter says "to its right" (T6). A light's condition "lit" on a card that is a light is "every foe"
  (T7). A number from another card or the fight is said as a rule, never printed at this card's tier (T8).
- No keepsake makes a face false (T9); keepsake words come from data (T10); status notes from the tuning (T11).
- Lights and walls that stay do not look like those that leave: their own glyph once laid and their own first word
  (T12): Light the Room and Moonstone against the Lampstone and Glowworm Jar; Turf Wall against the Drystone Wall.
- No workshop word: "move", "stands", "spike", "road's kind", "mark" (say "each time the dark hears you") (T13).
- A digger that also acts on the face says so on its own face (Plug Drill, Auger) (T14). The `stone` op gets words
  that are not False Dawn's, and no "takes 0" (T15). No "Glare" (T16).
- Names (LN7): every card, keepsake and status name of the pool was searched in research.md's "Belongs to one game"
  list (the list is in this seat's scratch, `belongs.txt`). None is on it; "Hammer" meets only Monster Train's
  "Railforger's Hammer".

## 12. For the contract seat

### 12.1 The list by kind

- **Edges (8):** Adze, Hatchet, Hammer, Crowbar, Sledge, Keld's Heirloom, Auger, Plug Drill.
- **Spikes (4):** Raise the Fold, Temper, Light the Room, Struck Lode.
- **Things that stay (21):** Cairn, Waymark, Standing Stone, Heaped Cairn, Guide Stone, Capstone; Turf Wall, Gate
  Hurdle, Rampart, Buttress, Gatepost; Moonstone, Lamp Niche, Mirror Stone, Glowworm Jar (beside); Ore Cart, Mother
  Lode, Tailings Heap; Quarryman's Bar, Brittle Ground, Fault Line.
- **Moves (67):** the rest of section 8.
- **Keepsakes (54):** core passives (9): Bread Crock, Sheepskin Vest, Bag of Wedges, Heavy Gloves, Cold Chisel,
  Glass of Glowworms, Pack Saddle, Trophy Tooth, Lucky Coin. Noise hooks (8): Felt Boots, Rope and Bell, Sacking
  Cloth, Loud Hammer, Cracked Bell, Listening Stick, Toll Jar, Rings of Felt. Run hooks (5), each waiting on an ask:
  Lucky Stone, Tansy's Ledger, Iron Ration, Pedlar's Scale (`A3-run-keepsakes`), Notched Stick (`A1-bread`). Course
  hooks (32): the rest of section 9.
- **Statuses (5):** section 5.
- **On today's ops (18):** Cairn, Waymark, Standing Stone, Guide Stone, Raise the Fold, Topple, Hatchet, Hammer,
  Sledge, Lamp Niche, Dazzle, False Dawn, Muffle, Struck Lode, Shake Loose, Swing Through, Read the Grain, Shim. Build
  these first.

### 12.2 New effect shapes

Each needs a type in `mechanics/types.ts`, a parse case in `course/data.ts`, a Work case, words, a forecast through
the dry-run port, a leaf price in `course/value.ts`, a `scales` word where it reads a count, the client's line and
glyph (LN107: a missing line blanks the page), and a test.

| # | Shape | Cards |
|---|---|---|
| S1 | `{op:"status"; who: Who \| "self"; status; stacks: Size}`, port `status(unit, id, n)` over core `applyStatus`, modelled in the dry run | Wedge, Adze, Sap, Find the Grain, Spit on Your Hands, Moonstone, Plug Drill |
| S2 | `{op:"statusPer"; who; status; count; per}` | Bright as Noon, Pen Them In |
| S3 | `{op:"tick"; who; status}` over `loseHp(..., by)` with the card as source | Split the Stone |
| S4 | `{op:"double"; who; status}` | Feather and Plug |
| S5 | `{op:"copyStatus"; from:"front"; to:"every"; status}` | Run the Crack |
| S6 | `{op:"hitStatus"; who; status; per; clear}` | Shatter |
| S7 | `{op:"hitPerStatuses"; who; size}` | Every Weak Spot |
| S8 | `{op:"strip"; who; what:"rise" \| "guard"}` (guard: ask `A3-block-strip`); `{op:"hitGuard"; who; spend}` (ask); a standing status rider: `{op:"statusOnHits"; at:"right"; by:"edge" \| "hit"; status; stacks}`; `{op:"carryStatus"; status; on:"fall"; to:"front"}` | Take Down a Peg, Break Guard, Counterweight, Quarryman's Bar, Brittle Ground, Fault Line |
| S10 | `FeedKind` gains `light`, counted on the course and beside it this fight; `feeds` weight 2 | Waymark, Light the Room, Heaped Cairn |
| S11 | `{op:"tierPer"; at:"right" \| "next"; count; per: number \| "rise"; from?}` | Capstone, Read the Stones, Light the Room, Tinker's Kit |
| S12 | `{op:"countDouble"; count:"lights"}` | Mirror Stone |
| S13 | `{op:"guardPer"; count; size}`, `{op:"guardRise"; count; size; base}` | Hold the Split, Brace the Door, Stand Behind the Stones |
| S14 | `CourseCardData.footing?: FeedKind`: a move that counts as one for its Work | Set the Foot; Dovetail Gauge |
| S15 | `{op:"worked"; at:"laid"}`, `{op:"tierKeep"; at:"next"; n}`, `{op:"timesPer"; at:"next"; count:"worked"}`, `{op:"twiceIf"; at:"next"; if:"worked"}`; S15b `hitPer.per` as a Size and the counts `lights`, `marks`, `foes`, `statuses`, `kinds`, cracks of front | Keld's Mark, Hone, Edge on Edge, Draw the Edge; Burst the Vein, Lamp in the Eyes |
| S16 | `WallData.fall?: "leaves" \| "flat"`, `bites?: {status; stacks}`, `guards?: true`, `healthPer?: {count; per: Size}` | Turf Wall, Gate Hurdle, Rampart, Tailings Heap |
| S17 | `{op:"mendWalls"; at:"right" \| "all"; size: Size \| "own"}` | Buttress, Raise a Course |
| S18 | `{op:"guardFrom"; what:"frontWall"}` | Behind the Wall |
| S19 | `{op:"unbatter"; at:"right"}` | Gatepost |
| S20 | `{op:"rebuild"; kind:"wall"; at:"next"}` | Rebuild |
| S21 | `{op:"refire"; at:"right"; kind:"wall"}` | Staggered Stones |
| S22 | `hitStanding` strikes `times` times, each on the front foe as it stands (B2) | Drive Home |
| S23 | `topple` widened: `{kind; who; pay: "health" \| {rise: Size}}` | Landslide (Topple stays `wall`, `health`) |
| S24 | a built thing with no card at a fight's start: core `createCard` with a lifetime, never joining the deck | Cairn-Builder's Mallet, Shepherd's Crook |
| S25 to S31 | `faceAt(next)`, `dig(all)`, `seamAdd(Size)`, `oreExtra(n)`, `oreCountsTwice`, `deep` on a digger, `onFace: CourseOp[]` | Follow the Vein, Hammer and Gad, Dowsing, Ore Cart, Mother Lode, Auger, Plug Drill |
| S32 | `{op:"again"}` | Long Shift |
| S33 | `{op:"acrossGap"}` | Leave a Gap |
| S34 | `drawNext(n \| {per: count})`, `keep(n)`, `returnNext(next)`; `drawNext` when built | Counting Stones, Glowworm Jar, Second Wind, Set Aside, Wheelbarrow |
| S35 | `{op:"spread"; at:"next"}` | Cast the Light |
| S36 | `{op:"repeat"; at:"next"; count:"marks"}`, the port reading the noise's marks | Deep Echo; Echo Stone |
| S37 | `{op:"hits"; who; size; times: Size \| number}` | Hail of Stones |
| S38 | `overflow` on a hit | Crowbar |
| S39 | `{op:"reveal"}` through `Mechanic.intentHidden`; `{op:"pull"; who:"farthest"}` (ask `A3-move-foe`) | Night Eyes; Hook |
| S40 | `{op:"thaw"}` | Salt the Blocks |
| S41 | `{op:"guardStays"}`, `{op:"reachToWalls"}` | Dig In, Get Behind the Wall |
| S42 | `{op:"noise"; n}`, heard as rings | Set a Prop, Staggered Stones, Double Shift, Keld's Mark, Feather and Plug, Cave-In |
| S43 | `{op:"hush"; n}` | Hush |
| S44 | `Who` gains `arrived`; the noise records each arrival's uid | Ambush |
| S45 | `oreOnFall(n)`, `forgeFree(n)`, `spendOre(n, ops)` (run ore written inside a fight, cloned in the dry run), `mend(Size)` (`healPlayer` and the hp event), `exhaustJunk(draw)`, card data `forgeStep: 2` | Lucky Find, Keld's Commission, Pay Dirt, Crust of Bread, Clear the Rubble, Keld's Heirloom |
| E9 | rules: no cap, `handCap` past ten, `temperSet` gone, Temper on its block lifting right, every Fold and Temper counting, Hone's kept tier, the distinct-reward draw, plays a turn lifted | the tuning and the course's `draw` |

### 12.3 The split: parts that share no file

The contract seat writes the shared files first, and no part writes them afterwards: every type in
`mechanics/types.ts`, every parse case in `course/data.ts`, the dispatch from `work.ts`, `course/words.ts`,
`course/value.ts` and the forecast to each family's file, every new word in `course/scales.ts`, the client's `opLine`
moved out of `client/table.tsx` into `client/ops/index.tsx` as a dispatch, the kinds registry (`course/kinds.ts`)
reading each part's file, the existing code of each family moved out of `work.ts` and `course/standing.ts` into its
family's file (the Fold's into `ops/walls.ts`, Temper's into `ops/edges.ts`, the fed count into `ops/counts.ts`), the
typed skeleton of every card, keepsake and status, `bible/plan.ts`'s promises (12.4), and one failing test for each new
shape. Each family's file then holds its ops' Work case, words, forecast and leaf price together.

| Part | Owns |
|---|---|
| P-counts | `mechanics/course/ops/counts.ts` (S10 to S14, the counts of S15b); `client/ops/counts.tsx`; `test/pool/counts.test.ts` |
| P-cairn | `content/pool/cairn.ts`; `ops/stones.ts` (S22, S23, S24); `client/ops/stones.tsx`; `test/pool/cairn.test.ts` |
| P-mason | `content/pool/mason.ts`; `ops/walls.ts` (S16 to S21, every Fold counting); `client/ops/walls.tsx`; `test/pool/mason.test.ts` |
| P-edge | `content/pool/edge.ts`; `ops/edges.ts` (S15, Temper on its block, every Temper counting, `forgeStep`); `client/ops/edges.tsx`; `test/pool/edge.test.ts` |
| P-lamplight | `content/pool/lamplight.ts`; `ops/lights.ts` (S35, S39's reveal); `client/ops/lights.tsx`; `test/pool/lamplight.test.ts` |
| P-lode | `content/pool/lode.ts`; `ops/dig.ts` (S25 to S31); `client/ops/dig.tsx`; `test/pool/lode.test.ts` |
| P-quarry | `content/pool/quarry.ts`; `test/pool/quarry.test.ts` |
| P-status | `content/statuses.ts`; `ops/status.ts` (S1 to S8, the leaf's status prices); `client/ops/status.tsx`; `test/pool/status.test.ts` |
| P-neutral | `content/pool/neutral.ts`; `ops/row.ts` (S32 to S34, S37, S38, S39's pull, S40, S41); `ops/run.ts` (S45 but `forgeStep`); `client/ops/row.tsx`; `test/pool/neutral.test.ts` |
| P-noise | `mechanics/noise/**`; `ops/noise.ts` (S36, S42 to S44); the noise keepsakes' hooks; `test/noise-pool.test.ts` |
| P-keepsakes | `content/keepsakes/**`; `mechanics/course/keepsakes.ts` (the course's hook points); `test/pool/keepsakes.test.ts` |
| P-rules | `course/tuning.ts`, `course/index.ts` (the draw), `content/index.ts` (economy), `content/seeds.ts`, `content/map.ts` (the bench), `client/table.tsx` (the course and hand at any length), `test/rules-pool.test.ts` |

### 12.4 Promises the parts change, each with its example test

Rewritten: 5 (Temper and Light the Room keep their blocks; the Lampstone and Glowworm Jar go beside), 12 (Light the
Room reads the lights and grows by nothing), 13 (the draw adds one for each four different found cards), 20 (Light
the Room is still dealt as any other card until measured, LN98), 25 (Drive Home's hits are separate; footings count),
28 (every Fold counts), 29 (Temper as B1), 33 (Light the Room as B3). Added, each with its example (L52-examples):
Cracks never fall and Undermined and Blinded last their stacks in turns; a light beside the course is counted; a
footing counts for its Work and a thing that counts two counts two; Landslide frees the blocks it throws down; no
reward offer holds a starter card; a boss offers rares only and the rare's chance rises; the course has no top.

## 13. The plan

Written in `yard/games/delve/bible/plan.ts`: `counts.archetypes` 6, `roads` 6, `spikes` 4, `seeds` 3, `cards` 100,
`relics` 54, `statuses` 5; `archetypes` gains `quarry`; `growth` names seven systems (the course's length with no top,
the ladder, the row, what each road counts, the statuses, the distinct-reward draw, keepsakes and the house). The
promises are not changed here: each changes with the build that makes it true (12.4).

Short of the pool's promise, with why: seeds read 3 fixed where the pool decides three of six by the run's key, until
ask `A3-seeds` lands.

Checked in the lane: `promises.test.ts`, `story.test.ts` and `scales.test.ts` pass (18 tests), `tsc` on the game is
clean, and `pnpm yard check --check mechanic.contract --game delve` passes (examined 9).

## 14. Asks

**Filed to the harness** (each line in `run/asks.jsonl`): `A3-block-strip` (a core verb that takes Guard off a foe or
off Wren), `A3-move-foe` (a core verb that moves a foe in the line), `A3-seeds` (a first choice of three from a list
by the run's key), `A3-offer-lean` (one card of each offer from the seed's archetype), `A3-run-keepsakes` (economy
fields for Lucky Stone, Tansy's Ledger, Iron Ration, Pedlar's Scale), `A3-relic-words` (keepsake words rendered from
typed data, read by `engine.text-from-data`), `A3-tick-credit` (a damage-over-time tick names its source), and
`A3-fit-partner` (the run policy's fit sees a card's partner, LN166 (2)). `T3-routes-tier` and `T5-census-smith` stay
open and bear on this pool.

**Answered:**

- `T5-pool-copies`: the starter's six kinds take rarity `starter`; the bench makes a Cairn, a Drystone Wall or a
  Lampstone; the offers hold the 100 cards of section 8, none a starter kind under a new name. Theory (LN86): a copy of
  a Brace cannot be better than the Braces it sits among, so it costs a deck place and gives nothing; a card that reads
  a count or moves the row is better wherever its partner is. The integrator's census reads each.
- `T5-p34-kind`: each road has partners outside its counted kind that multiply its scaler (10.1). Theory: a card
  outside the kind repays its deck place (14 to 15 points, LN104) only by multiplying the scaler's output: Rise on
  Drive Home's separate hits (B2), Capstone's and Read the Stones' tiers, Buttress's and Raise a Course's mends that
  the Fold strikes for, Hone's worked edge that Temper counts. Promise 34's words stand; its test is read with these
  partners.

**Left open for the integrator**, who measures them on the built pool: `T5-lightroom-want` (Light the Room as B3,
in the cairn deck with Waymark and in the edge deck beside two Picks, whole Hard runs) and `T5-first-minute` (the
second fight's decks: Drive Home with Set the Foot, the Fold with Turf Wall, Temper with Hone; the theory is that
Temper now lifts only to its right and Hone makes an edge worked within the fight, so the smith's order matters
before the forge).

## 15. Late notes

142 rows, LN1 to LN166, read at the start and again before this report. The rows placed at A3 and the rows on the
pool are taken in sections 1 to 14: LN30, LN43, LN44, LN51, LN53, LN58, LN63, LN70, LN73, LN75, LN77 to LN81, LN84 to
LN91, LN93, LN95 to LN105, LN109, LN110, LN113, LN135 to LN141, LN143 to LN147, LN149, LN150, LN159, LN166. The rest
are another stage's; the result lists each.

## 16. Decisions

| # | What | The alternative | Evidence | How to overrule |
|---|---|---|---|---|
| 1 | Draft-1's structure is the base | draft-2's five roads | bold and sameness rank draft-1 first; its three faults close with B3, B5, B6 | Take draft-2's roads and Crumble |
| 2 | Drive Home's hits are separate (B2) | one hit, as built | the bold list is taken whole; `work.ts` `hitStanding` | Drop B2 |
| 3 | Temper per 2, then per 1, measured | halve now | B1; LN138 "comes down or pays a cost" | `temperPer` 1 |
| 4 | Cracks, never falling | Crumble, falling one a tick | bold and sameness; L122 | Give Cracks `afterHurt` |
| 5 | Six archetypes | five | L122 asks a DoT that carries a build; inside the lode it would share the diggers, and routes that share partners are one | Move the quarry into the lode |
| 6 | Every Fold and every Temper counts | the largest counts | L125: no cap exists only to keep a card safe; neither scaler reaches height from copies, since each needs its partners; a second Fold was a dead block (LN111) | A cut through the tuning stage's proposal gate |
| 7 | Plays a turn lifted | 30 | A3.md: a true infinite is the one thing a cap may answer | The loop finder names one |
| 8 | Light the Room lifts to its right | every hit on lit foes | true-text T6 and T7: "lit" is always true, and a standing lifter cannot reach left in its first Work | `litTier` with "every hit" |
| 9 | Seeds three of six, built as three fixed until ask | three fixed for good | B10; core's first choice is one list | Close ask `A3-seeds` as declined |
| 10 | The bench makes Cairn, Drystone Wall or Lampstone | Cairn, wall or Hone | Hone is now a move and a partner; the Lampstone is a counted kind with no offer | Put Hone back on the bench |
| 11 | Set the Foot in place of Lay a Stone | both | one act (a Cairn count with no Cairn card); a footing needs no card that is not a card | Add Lay a Stone |
| 12 | Two of the four asks answered now; two left to the integrator | answer all four, or none | pool-copies and p34-kind ask for a design; lightroom-want and first-minute ask for a measured reading | Answer or leave them otherwise |
| 13 | Promises unchanged in the plan | rewrite them now | `engine.promise-examples` holds each promise to a test; a promise is true when its build lands | Rewrite them here |
| 14 | Status ids: classic where core's behaviour matches, delve's own with a leaf price otherwise | new ids and a harness ask for the leaf | the leaf reads the classic four (`eval.ts`); `course/value.ts` is the lane's | New ids everywhere |

## 17. Done, open, left

**Done.** One pool from three drafts and four judges: 100 cards, 54 keepsakes and 5 statuses as their effects; the
starter, the first morning, the bench and the offers; six roads, each with its scaler, partners, cost and best deck;
the bold list built in; ten caps removed; twenty-eight clusters merged and their gaps filled; the words the authors
hold; the contract seat's list by kind, new shapes and split; the plan written back; eight asks filed; two asks
answered.

**Open** (each waits on an ask before its band can be read):

1. `bold.routes` and `bold.spike-proved` cannot read the smith or a forged scaler at the tiers a run reaches (ask
   `T3-routes-tier`).
2. The quarry's damage share reads as nobody's until a tick names its source (ask `A3-tick-credit`).
3. The census and the growth measure read a card worth its partner as nothing (ask `A3-fit-partner`); the census
   cannot read the smith either way (ask `T5-census-smith`).

**Left.**

- No measure was run: every height is hand arithmetic, and every number is draft.
- The pool is unbuilt: the contract seat writes the skeletons and the authors the parts (section 12).
- `T5-lightroom-want` and `T5-first-minute` wait for the integrator's measure.
- Notched Stick waits on ask `A1-bread`; Break Guard, Counterweight and Hook on `A3-block-strip` and `A3-move-foe`;
  Lucky Stone, Tansy's Ledger, Iron Ration and Pedlar's Scale on `A3-run-keepsakes`.
- `pnpm sim:fit` runs again before any measure of a new card (LN166 (1)); Drive Home and its Cairns are measured as a
  pair (LN166 (2)).
