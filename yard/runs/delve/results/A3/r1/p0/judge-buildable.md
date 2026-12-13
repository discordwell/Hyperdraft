# A3 r1 p0: judge-buildable

Seat `judge-buildable`, stage A3 (the pool) of `delve`, round 1, part 0. Lens: what the engine can express and the
checks can prove. I read the three drafts against the gameplay lane at `f364e58e6` (the head the drafts read). I
changed no code and ran no sim, lab or gate. Notes: `run/notes/A3-r1p0-judge-buildable.md`.

Paths below are from the lane's root. `d1`, `d2` and `cx` are draft-1, draft-2 and draft-codex. A line number after a
draft is that draft's line in `run/results/A3/r1/p0/`.

## 0. Ranking

1. **draft-2.** It is the cheapest pool to build and to prove. About 27 of its 98 cards run on today's ops. Its four
   new statuses take core's four behaviours exactly, so they can use the four status ids the search's leaf already
   prices. Its engine list (d2 421-455) groups each need by the unit that builds it and names the first card for each
   need. It lists its new promises (d2 467-470), as `engine.promise-examples` asks. Three claims are wrong. It says
   Heft multiplies Drive Home. It calls stripping a foe's Guard and moving foes lane work (d2 430, 444), but both need
   a core verb. Its Light the Room `feeds light` on a spike, which the parser refuses.
2. **draft-1.** Its engine section (d1 523-589) is the most exact spec of the three: one typed shape per row, with
   the cards that need it. It also needs the most: 80 of its 95 cards need a new op or field. Three of its effects
   cannot be built as written: Mortar as a status (core refuses the behaviour), Second Look (a pause inside the Work),
   and Bell Pit (the course cannot hear the noise). It calls four run-level keepsake hooks A1's and A4's work, but they
   are core's. Its per-op checklist leaves out the client's line for each op, which is LN107's blank page. Its Heft
   claim is wrong in the same way as draft-2's.
3. **draft-codex.** It is the dearest to build. It replaces the op list with a selector and amount expression
   language (cx 405). It needs a contract member to render relics from data (cx 269, 407). It needs core intents for a
   repeat surcharge (cx 362), a second first-choice (cx 98) and a course wider than eight blocks on the shell (cx 100).
   Its `+` marks miss about 24 cards that need new ops: only about 12 of its 100 cards run today. Its prose cards are
   the most likely to break the card's 40-word budget. Its relics fire in narrow states that whole runs rarely reach.
   It has the best plan for proving a pool, though: the readings table (cx 366-382), credit for damage-over-time ticks
   by stack lots (cx 342) and the conditional-fit ask (cx 589). The synthesis should take those whatever pool it keeps.

## 1. The engine as it stands (what every draft is judged against)

| # | Fact | Where | What it means for the pool |
|---|---|---|---|
| E1 | The course has 15 ops, 5 target words, 2 fed kinds (`cairn`, `wall`) and 2 counts (`oreDug`, `own`). The parser refuses any op or field it does not know. | `mechanics/types.ts` 67, 77, 83, 89-137; `mechanics/course/data.ts` 25-47, 84 | Each new op needs a parser case, a Work case, words, a forecast through the dry-run port, a leaf price (`course/value.ts`), a `scales` word when it reads a count, a client line and glyph (`client/table.tsx` 1014), and a test. LN107 shows what a missing client line does: the page goes blank. |
| E2 | **Drive Home is one hit.** `hitStanding` strikes once per foe, for `times` sizes added together. | `mechanics/course/work.ts` 345-351 | A status that adds to each hit (Heft, Sure Hand) adds its stacks to Drive Home once. It does not add them per count. |
| E3 | `sizeAt` is `m*M + plus`, with no rounding. A size's `m` may be any number. | `mechanics/course/tiers.ts` 28-30; `data.ts` 50-52 | A size of M/2 at stone, where M is 5, is a hit of 2.5. |
| E4 | No course op puts on a status, and the port has no status member. Core exports `applyStatus`, `changeStacks` and `loseHp(es, unit, n, by)`. | `types.ts` 306-344; core `engine/statuses.ts` 26, 43; `engine/damage.ts` 130 | Statuses are lane work: one port member over a core verb. |
| E5 | The search's leaf prices statuses only under the classic ids `grit`, `exposed`, `shaken` and `bleeding`. It counts `bleeding` at most to the foe's remaining life in turns. Delve keeps the classic four in its table for this reason. | sim `eval.ts` 568-582; `content/statuses.ts` 5-8 | A status under a new id is worth nothing to the turn search unless `course/value.ts` prices it, so the harness players would never play its appliers (P6, LN90). Core's `statuses.ts` 119-124 says the client's chips and the wiki also read those four keys. |
| E6 | A damage-over-time tick carries no source: `bleed` calls `loseHp(es, unit, n)` with no `by`. | core `engine/statuses.ts` 94-104 | No reader can credit a tick to the card that put the status on. A route whose damage is ticks reads as nobody's damage. |
| E7 | `fedCount` counts only things on the course: `at >= 0`, not flat. `feeds` is one kind, allowed only on `stands`. A spike "counts" only through `foldMend` or `edgeTier`. | `mechanics/course/standing.ts` 22-24; `data.ts` 96-97, 115-118 | A light count that includes things beside the course, a card that feeds two kinds, a card that counts as two, and any new counting spike op are each a parser change and a `standing.ts` change. |
| E8 | **Temper on its block already works in the Work.** An on-block Temper lifts only the edges to its right and counts only the worked edges to its right. `temperPer` is 2. | `work.ts` 190-210; `course/tuning.ts` 67 | Keeping Temper on its block takes two data edits. The comment at `types.ts` 513 says "3 as decided". It is stale. |
| E9 | Core exports `drawCards`, `toDrawTop`, `healPlayer` (it writes no log), `createCard` (with a lifetime), `hesitate` and `addBlock`. `addBlock` refuses any n of 0 or less. No verb moves a foe in the line. A pause (scry) is allowed only in a card's own slot. | core `engine/zones.ts` 53, 137; `engine/damage.ts` 136-137, 160; `engine/lookup.ts` 75; `ops.ts` 313-327 | Draw, return, heal and a temporary card are lane work. Taking Guard off a foe or off Wren, moving a foe, and a pause inside the Work are core's. |
| E10 | The course's draw adds the chassis's change to the draw, so a `drawPerTurn` relic reaches it. The hand cap is 10, and the hand at eight blocks and ten cards already fails `screen.hand-veiled` (LN37 (5)). | `mechanics/course/index.ts` 493-496; `content/index.ts` 47 | Draw relics work today. More draw runs into the screen. |
| E11 | The pack has no relics, `eliteRelicOffer` is 0 and the trader has no relic slot. A module reads a relic by its id (beast's `hasTrophy`). A module relic's words are its hand-written `says`, and `engine.text-from-data` does not read `says`. | `content/index.ts` 60, 67, 112; `games/beast/mechanics/pen/index.ts` 32; `harness/checks/engine/text-from-data.check.ts` 6-7 | Every keepsake is new content. No check proves a module keepsake's words. |
| E12 | The noise hears the course's events at turn end, after the Work, and only in that direction. | core `mechanic.ts` 402-406; `mechanics/noise/index.ts` 28-29 | A card can ring (emit `rang` n times) or send an event that the noise hears. The course cannot act on a mark inside the Work. |
| E13 | Core already offers only rares from a boss, has rare pity, and has `upgradedOfferByAct` (a found card one tier up, so a found edge is worked). `FirstChoice` is one fixed list, and core's economy has no field that leans an offer toward a road. The only economy fields a relic may change are offerSize, studyUpgrades, leadLifespan, offDutyPerAct and healAfterCase. | core `run/economy.ts` 59-65; `run/rewards.ts` 115-118; `content.ts` 940, 955-960; `ops.ts` 426 | B5.14-rarity-boss needs only numbers. Choosing three of five seeds, a second first choice, an offer lean, and relics that change trader prices, rest healing or maximum health are core's. |
| E14 | What proof costs. The census plays every offered card. A2 priced 24 arms at about 145 thread-hours with the measuring player, at 109 thread-seconds a run against 1 for the job's pilot. Every new card needs `pnpm sim:fit` again (about 30 minutes on 6 workers). The fit prices each card alone. | `run/results/A2/r1/p1/solo.md` 168-169, 211, 275; LN166 | At about 100 offered cards the census is about four times A2's job: some 600 thread-hours with the measuring player (about 75 hours on 8 workers), or about 6 with the pilot. A card that does nothing alone reads as nothing to the fitted player. |

## 2. Buildable: effects the engine cannot express, with the op each needs

Grouped by who builds it. Cards are each draft's own names. "Lane" means the gameplay lane builds it, in delve's
modules, content and client. "Ask" means core or the shell must change, so it is an ask to the harness (LN17,
B5.18-harness-gap) and is never built by hand.

### 2.1 Lane, data only (no new op)

| Change | Edit | Drafts |
|---|---|---|
| Temper keeps its block | Delete `beside: true` from `temper` in `mechanics/course/kinds.ts`. Set `temperPer` 2 to 1 in `course/tuning.ts` 67. Keep `temperSet`; d2 46 drops it, so the synthesis decides. 25 test files name Temper, 47 lines of them with "beside": rewrite promises 5, 20 and 29. | all three |
| No starter card offered | In `kinds.ts`, set the rarity of pick, mattock, chisel, brace, wall and lamp to `"starter"`, and put the bench's three in the map content. | all three |
| Offers | `rarePity`, `eliteRelicOffer` and `upgradedOfferByAct` in `content/index.ts` 62-67. | all three |
| Cards on today's ops | d1: Waymark, Standing Stone, Hatchet, Edge Guard, False Dawn at 2M. d2: Shelter Stones, Guide Stone, Knock Through, Hammer, Spade, Hammer and Tongs, Twice Over, Shim, Duck Down, Sling Stone, Plug and Feathers, Shake Loose (today's `loose`), False Dawn at 2M. cx: Turn Them Back (`stone(every, 0)`), Hone. | about 5, 13 and 2 cards |

### 2.2 Lane, one op, field or port member each

| # | Need | Smallest shape | d1 | d2 | cx |
|---|---|---|---|---|---|
| 1 | A status on a foe or on Wren | `{op:"status", who, status, stacks: Size}` and `WorkPort.status(unit, id, n)` over core `applyStatus`. The dry-run port must model it, or the forecast says less than the step does (`page.says-true`). | Wedge, Hairline, Cleave Line, Plug Drill, Quarryman's Bar, Adze, Sap, Foxfire, Moonstone, Spit on Your Hands | Adze, Shine Dust, Glare, Rub Dirt In, Bruise, Find the Grain, Mark the Spot, Get a Grip, Steady Hands, Grey Light | Flat Mallet, Crooked Pick, Shelve the Blow, Turn the Lamp, Stone Dust, Mark the Cracks |
| 2 | A status by a count | `statusPer`, `gainPer` | Bright as Noon | Pen Them In, Lean on the Stones, Grit in the Air | Dustfall, Wash the Ore |
| 3 | A tick now | `tick` over `loseHp(..., by)` with the card as `by` | Split the Stone | Daybreak | Salt the Chippings |
| 4 | Arithmetic on a status | `double`, `copyStatus`, `hitStatus`, `hitPerStatuses` | Feather and Plug, Run the Crack, Shatter, Every Weak Spot | Find Every Crack, Bring It Down | Turn Over the Chips, Survey the Room |
| 5 | Rise taken off | `changeStacks` with a negative change | Take Down a Peg | Knock the Wind Out | Long Hook |
| 6 | New counts | `lights` (beside the course too, E7), `marks`, `edges`, `kinds`, `foes`, `statuses`, a foe's stacks; `hitPer.per` as a Size. Each count needs a `SCALES` word (`course/scales.ts` 13-25) and the plan's `scalesSaid` (`mechanic.scales-said`). | Light the Room, Mirror Stone, Tinker's Kit, Burst the Vein | Light the Room, Brace the Door, Tinker's Trick, Find Every Crack, Bring the Seam Down | Light the Room (flashes), Made to Fit |
| 7 | Wider feeds | `feeds: FeedKind \| FeedKind[]`, a weight of 2, and `light` as a fed kind | Rampart | Sighting Cairn, Capstone, Boundary Stones, Lantern Wall, Seam Lamp, the Lampstone | Dry Arch |
| 8 | Tiers, Guard or fires by a count | `tierPer`, `guardPer`, `guardRise`, `timesPer` | Capstone, Shelter of Stones, Hold the Split | Read the Stones, Hone, Stand Behind the Stones, Spoil Heap, Edge on Edge | Hold the Tongs, Dress the Joints |
| 9 | A tier lift on lit foes from a thing that stands | The Work already adds `t.litTier` on a lit foe (`work.ts` 181-184). Make it the sum of the standing things' lift. Add the op to the spike count check (`data.ts` 115). | Light the Room | Lens Stone | none |
| 10 | Worked now | `worked(next \| laid)` | Quench, Keld's Mark | Set the Edge | none |
| 11 | A tier kept for the fight | a tier for each instance this fight, kept in the course's state | Hone | none | none |
| 12 | A built thing's last act | `onFall: CourseOp[]` (broken, thrown down, laid over) | none | Tottering Cairn, Tumbledown Wall | Loose Stack |
| 13 | Walls of more kinds | in `beforeBlock`: flat per card, thorns or bites, plain against batter, catches reach, Guard from each mend, health by a count | Turf Wall, Palisade, Gatepost, Tailings Heap | Buttress, Bramble Hedge, Overhang, Rampart, Gate Hurdle | Sloping Wall, Stone Buckler, Low Sill |
| 14 | Walls act now | `mendWalls`, `mend`, `strike`, `wallsStrike`, `wallsRight` | Buttress, Raise a Course, Throw the Coping | Corner Post, Mortar, Shoulder Stones | Mortar Board, Tie the Wall, Staggered Stones, Spring the Lintel |
| 15 | Throw down a kind for its count | `topple` widened to any kind, paid by a rise | Landslide | Cairnfall | none |
| 16 | Separate strikes | `hits(who, size, times)`. Each strike draws a meadow snap while no wall stands (`work.ts` 168-179). | Hail of Stones, Two-hand Hammer | none | Forked Edge, Long Swing |
| 17 | Overkill carries on | a hit with `overflow`; `dealHit` returns what it dealt | Crowbar | Splitting Maul | none |
| 18 | The dig | dig anywhere, `faceAt`, `seamAdd`, `oreExtra`, `oreCountsTwice`, `deep`, `alsoHits` | Gad, Hammer and Gad, Follow the Vein, Dowsing, Ore Cart, Mother Lode, Plug Drill | Wedge, Auger, Follow the Vein, Tap the Seam, Ore Shower | Cut a New Face, Sound the Face, Bag the Chips |
| 19 | Draw, keep and return | through `Mechanic.draw` and `toDrawTop` | Counting Stones, Glowworm Jar, Second Wind, Set Aside, Wheelbarrow, Clear the Rubble | Keep It Close | Back Step, Fill the Hod, Wedge the Seam, Second Shift, Turn the Edge, Clear a Place |
| 20 | Guard kept, or Guard against the dark | `holdGuard`, `guardSeen`, `reachToWalls` | Dig In, Get Behind the Wall | Hunker, Eyes Open | Hold Fast |
| 21 | An intent shown | through `Mechanic.intentHidden` | Night Eyes | (keepsake Pocket Mirror) | none |
| 22 | Rime cleared or stopped | the course's own state | Salt the Blocks | Thaw-stone | Mind the Rime |
| 23 | The run's ore or the forge from a card | `orePocket`, `oreOnFall`, `forgeFree`, `forgeStep` through the module's run close and hub | Lucky Find, Ore in the Pocket, Keld's Commission | Pocket the Nugget, Keld's Heirloom | none |
| 24 | Wren mends | `healPlayer`; the caller emits the `hp` event | Crust of Bread | Bite of Bread | none |
| 25 | A card rings | emit `rang` n times | Set a Prop, Double Shift, Feather and Plug, Keld's Mark, Cave-In | none | every `ring+` card |
| 26 | A built thing that is no card | Mint a temporary card with core `createCard` and put it in the exhausted pile. `Built` needs a uid and a card (`types.ts` 210-230), and `Mechanic.standing` returns card uids. Test that it leaves at the fight's end and never joins the deck. | Lay a Stone; keepsakes Cairn-Builder's Mallet, Shepherd's Crook, Spare Lampstone | keepsakes Cornerstone, Sheepfold, Spare Lampstone | none |
| 27 | A count for this Work only, with nothing built | a footing count in the Work's journal | none | none | Set the Foot, Chalk Join, Dry Arch, Dovetail Gauge |
| 28 | A journal of flashes | a `flash` marker op and a count | none | none | Glass Seat, Turn the Lamp, Angled Glass, Tallow Spoon, Full Beam, Light the Room |
| 29 | A second pass of the Work, or the things beside fire again | `again`, `refire(beside)` | none | Long Shift, Wake the Lights | Night Trestle (relic) |
| 30 | Run ore spent inside a fight | Write the run's ore during a fight and clone it in the dry run. Today ore is paid only as a fight closes (`types.ts` 254-261). | Pay Dirt | none | none |

### 2.3 Lane, between the two modules

- **A card reads the noise's marks.** Give the port a member that reads the noise's state. The noise hears at turn
  end, so the marks count only earlier Works. d1 Deep Echo, keepsake Echo Stone; d2 Roused.
- **A card lowers or calls the noise.** A new course event that the noise hears. d1 Hush; d2 Hush, Lure.
- **Arrivals as a target.** The noise records each arrival's uid, and `Who` gains `arrived` or `newest`. d1 Ambush;
  d2 Ambush.
- **What happens at a mark or a tell.** The noise module does it in its own turn end and reads the relic by its id.
  d1 Felt Boots, Loud Hammer, Cracked Bell, Rope and Bell; d2 Listening Stick, Echo Stone; cx Tin Hood, Copper Ear,
  Trapdoor Key, Pack Frame.
- **Drop d1 Bell Pit (d1 211).** It is a card on the course that acts when the noise passes a mark. The noise would
  have to read the course's built list, which no contract member gives. Make it a keepsake, or cut it.

### 2.4 Core or shell: asks to the harness, never built by hand

| Need | Why it is core's | Cards |
|---|---|---|
| Take Block off a foe, or off Wren | `addBlock` refuses any n of 0 or less, and there is no other Block verb (E9) | d1 Break Guard, Counterweight; d2 Pry Bar, Crack Their Shell; cx Marl's Line, Hew Through, Cut the Rope, Dark Lens, Leave the Lamp Out. d2's item 5 (d2 430) calls this lane work. It is not. |
| Move a foe in the line | no verb (E9) | d1 Hook; d2 Rope and Pulley, Shove (d2 444 calls this lane work) |
| A pause inside the Work | a scry pauses only in a card's own slot (E9) | d1 Second Look: cut it |
| A status behaviour that core leaves to a module | `statusTableFaults` refuses a behaviour core does not know (core `statuses.ts` 110) | d1 Mortar (d1 71). Take d1's own fallback instead (d1 652): Mortar as course state, `enc.mech.course`. |
| A first choice of three from five, by the run's key; a second first choice after fight one, beside the morning's | `FirstChoice` is one fixed list (E13) | d2 54; cx 98 |
| An offer that leans toward the first card's road | no economy field (E13) | d2 56 |
| Run-level keepsakes: a rare in the next offer, the trader's stock and prices, a free removal, rest healing, maximum health, a relic's own act when taken | none of these is an economy field (E13). d1 578-581 calls them A1's and A4's work; they are core's. | d1 Lucky Stone, Bone Dice, Tansy's Ledger, Iron Ration, Pedlar's Scale, Spare Pick; d2 Tansy's Favour, Stone Heart, Tansy's Ledger; cx Tansy's Measure, Dried Pear, Bread Tin |
| A relic's words rendered from its data | `says` is written by hand, and no check reads it (E11) | every keepsake that a module reads, in all three drafts (cx 269, 407 asks for it) |
| A foe's repeated move costs it a hit; a foe held twice in a row costs Wren a hit | intents are core's | cx 362. This is also a rule change beyond the pool (LN55 is A1's). |
| A course wider than eight blocks | the cap of eight is the screen's (synthesis 8.1), and the shell and the client draw it | cx 100: G2's, not A3's |
| Credit for a tick | core's `bleed` passes no source (E6). The lane can do this instead: the course records each application by card, and `players/runs.ts` credits the ticks by lots (cx 342). | every damage-over-time route: d1's quarry, d2's lamplight, cx's lode |
| A fit that sees a card's partner | LN166 (2): one weight for each card | every card that does nothing alone (section 3, item 5); cx 589 words it |

## 3. Cards no test or example could prove as written

1. **The claim is false on the engine.** Heft or Sure Hand adds to Drive Home's hits once, not once a count (E2):
   d1 70, d2 67 and d2 498 (Get a Grip, Lean on the Stones), cx 110 ("repeated attacks retarget ... as Drive Home
   does") and cx 261. Take the example "Drive Home with 3 Cairns and Heft 2". The drafts expect 7 sizes of M plus 14.
   The engine deals 7 sizes of M plus 2. Scree (d2 150) has the same fault. **Fix:** drop the claim. Heft's partners
   are cards that strike separately: Hammer, Sledge (once per foe), the walls' strikes under the Fold, and op 16. To
   make the claim true, change `work.ts` 350 to strike `times` times. That also retargets after a kill and draws a
   snap for each strike, which is a large lift for Drive Home and a change to promise 25. Measure it first.
2. **No pause is possible.** d1 Second Look (d1 246).
3. **The parser or core refuses it as written.** d2 Light the Room is `feeds light` on a spike (d2 196; `data.ts` 97).
   d1's Mortar is a status (d1 71; core refuses it). M/2 and M/5 sizes give fractional numbers (E3): d2 50, 150, 152,
   198, 217, 223, 226, 257 and cx 129, 172, 196. **Fix:** floor `sizeAt` and give the text its rounding, or write halves as
   whole sizes.
4. **A damage-over-time route's share reads as nobody's damage** (E6). L122's build that a status carries, d1's quarry
   (d1 379), d2's lamplight (d2 99) and cx's Salt Dust (cx 342) cannot show their damage share in the routes or
   strength measures until ticks are credited.
5. **The fitted player sees nothing in a card that does nothing alone** (E14, LN166 (2)). Such a card is skipped, so
   it never fires in the T2 whole runs that `content.fire-census` (a gate) reads, and the census cannot read it. The
   drafts' own words mark some: d1 Capstone ("does nothing alone", d1 127) and Mirror Stone; every reader of a count or
   status with no applier dealt beside it (d1's quarry readers, d2's Daybreak, Bring It Down and Find Every Crack, cx's
   flash and footing readers). **Fix:** measure each in a deck that holds its partner, or get the conditional fit
   (section 2.4).
6. **Some relics fire only in states that whole runs rarely reach.** `sim:coverage` counts only whole runs, and lists
   sampled encounters' fires apart (`packages/sim/bin/coverage.ts` 7-11). A relic that never fires fails the fire
   census unless the plan names it in `unfired`. The riskiest are cx Blue Glass Bead, Marl's Riddle, Cable Hook,
   Copper Ear, Flint Bottle, Short Handle, Wellspring Mortar, Sand Glass, Parting Comb and Pack Frame (cx 294-315);
   d1 Every Colour of Stone and Heavy Head; d2 Tinker's Box.
7. **No check reads a module keepsake's words** (E11). Each needs a test that pins its `says` to the module's number,
   until the harness renders relic words from data.
8. **The card's word budget.** `cards.words` is 40 words. LN159 already finds 20 faces over it. cx's prose cards are
   at risk: in the draft's own effect cells, Salt the Chippings has 48 words (cx 232), Spring the Lintel 38 (cx 165),
   Turn the Edge 32 and Leave the Lamp Out 31. The median cell is 17 words in cx, against 4 in d1 and 8 in d2. This is a
   proxy for the face, not the face.
9. **A light-counting scaler is fed by the starter.** d1's Light the Room lifts hits by rise(L), L counted from the
   first other light (d1 183). The starter's Lampstone gives L of 1, and on the meadow the front foe is always lit
   (`work.ts` 141). So the routes measure reads it as rising with filler (`bold.spike-proved`). **Fix:** count from the
   second light, as d2 does (d2 47).

## 4. Draft by draft: what to take and what to drop

### draft-2 (first)

Take:
- The statuses (d2 63-76): Heft, Crumble, Cleft and Cowed are core's hitBonus, overTime with afterHurt, takesMore and
  dealsLess. Give them the classic ids in `content/statuses.ts`: `grit` named Heft, `bleeding` named Crumble,
  `exposed` named Cleft, `shaken` named Cowed. They replace the classic four, so the leaf (E5) prices them on the day
  they land.
- Temper (d2 46). Light the Room's count "from the second" (d2 47). Hone by worked edges (d2 49).
- The cards on today's ops (section 2.1), and Guide Stone (d2 146) and Seam Lamp (d2 227) above all: both are new play
  on current ops.
- The engine list (d2 421-455) as the build's spine, with its two corrections below. The client-line note (d2 453-455).
  The promises (d2 459-471).

Drop or fix:
- Heft as a Drive Home multiplier (d2 67, 498), and Scree's (d2 150) claim with it: section 3, item 1.
- `feeds light` on Light the Room (d2 196). It counts the other lights; it need not feed.
- Pry Bar, Crack Their Shell, Rope and Pulley and Shove (d2 181, 248, 258, 259) until the core verbs land, and correct
  items 5 and 19 (d2 430, 444) to say they are asks.
- Three of five seeds (d2 54) and the offer lean (d2 56) are asks. Until they land, keep the three seeds as built.
- The bridges (d2 96, 143, 147, 208, 227): `bold.routes` counts "two that need the same partners, or where one feeds
  the other" as one route. A card that feeds two kinds may merge two roads in the measure. Build them after the five
  roads read apart.
- Keepsakes K32, K48 and K52 (d2 327, 343, 347) wait on economy fields.

### draft-1 (second)

Take:
- The engine section (d1 523-589) as the shape reference: each shape typed, with its cards. Add the client's line
  and glyph to its per-op checklist (d1 525-526); LN107 is what leaving them out does.
- Temper (d1 21-23, 165). No starter cards offered (d1 31-33). Keepsakes read by their id (d1 34-35).
- Undermined, Blinded and Heft on the classic ids. Cracks (overTime, never falls; d1 67) is allowed by core, but the
  leaf counts `bleeding` at most to the foe's remaining life (E5), so a stack that never falls is underpriced by a
  factor of the foe's life. Price it in `course/value.ts`.
- Light the Room as a tier lift on lit foes (d1 183): the cheapest Light the Room to build (op 9), counted from the
  second light (section 3, item 9).
- Landslide, Counting Stones and Capstone as the cairn road's late choices (d1 130, 132, 127). All are lane work
  (ops 15, 19, 8).

Drop or fix:
- Mortar as a status (d1 71). Use its own fallback (d1 652).
- Second Look (d1 246), Break Guard, Counterweight and Hook (d1 254, 250, 255) until their core verbs land.
- Bell Pit (d1 211): section 2.3.
- Heft on Drive Home (d1 70).
- Keepsakes that hook the run (d1 301, 305, 321, 324, 360-361) are asks, not A1's or A4's work. Notched Stick waits on
  ask `A1-bread`.
- Pay Dirt (d1 214) needs run state written inside a fight (op 30). Defer it.

### draft-codex (third)

Take:
- The readings table (cx 366-382): for each check of this stage's gate, it gives the arms and controls that would prove
  the pool. It is the best part of any draft for this lens.
- Crediting ticks by stack lots (cx 342), the conditional-fit ask (cx 589) and the tier-fixture ask (cx 587), which is
  `T3-routes-tier`, already open.
- Footing as a count with nothing built (cx 114). It gives the cairn road a late choice with no phantom card (compare
  op 26).
- Temper (cx 115), the Fold kept exactly as built (cx 116), and statuses on core's four behaviours (cx 258-265; give
  them the classic ids as for d2).
- The first fight's fixed shuffle as an example test (cx 104-106), and the named examples (cx 388-394).

Drop or fix:
- The expression language (cx 405). It reworks the parser, `course/words.ts` (646 lines), the forecast, the leaf, the
  client's lines and the `scales` words that the routes measure groups by (`scales.ts` 6). Add typed ops one family at
  a time instead.
- The course wider than eight blocks (cx 100), the repeat and hesitation surcharges (cx 362), the progressive noise
  bill (cx 361), the second first choice and the second-fight hand (cx 98, 357, 408). Each is another lane's, or core's,
  or a rule outside the pool.
- The claim that Drive Home retargets (cx 110).
- The prose cards over the budget (section 3, item 8), and the narrow relics (section 3, item 6).
- Its `+` marks: about 24 unmarked cards need new ops (Shelve the Blow, Cut a Drain, Shore the Face, Pull the Screen,
  Stone Buckler, Forked Edge, Turn the Edge, Clean the Glass, Shutter, Night Glass, Fall of Light, Tallow Spoon, Chalk
  Glass, Sift the Chips, Wedge the Seam, Spoil Heap, Turn Over the Chips, Wash the Ore, Cut a New Face, Salt the
  Chippings, Peg the Door, Shore Up, Second Shift, Dry Arch). Do not size the work from them.
- The plain Chisel (cx 86). It is a data edit, but it rewrites every example that uses the Chisel's next tier, LN31's
  slice opening among them.

## 5. A build order that keeps each step provable

Whatever the synthesis keeps, land it in waves. After each wave, run `pnpm sim:fit`, then `pnpm sim:coverage`, then
the census, strength and routes measures. A wave that cannot be measured is not done.

1. **Data only** (section 2.1): Temper on its block, no starter cards offered, the offers' numbers, and the cards on
   today's ops. About 20 cards. All three drafts agree on this wave.
2. **Statuses**: op 1 and the port member, the classic ids, the leaf price for anything those ids misprice, and the
   tick ledger (E6). Then the statuses' appliers and readers.
3. **Counts and feeds**: ops 6 to 10, each count with its `SCALES` word and its `scalesSaid`, and a promise and its
   example (`engine.promise-examples`).
4. **The rest of the Work**: ops 11 to 30, one family a commit.
5. **Keepsakes**: core passives first (encounterStart, caseClosed, drawPerTurn, offerSize), which need no module code.
   Then the keepsakes the modules read, each with a test that pins its words.

On provability: the census at about 100 offered cards costs some 600 thread-hours with the measuring player (E14).
Read the whole pool with the job's pilot, as LN166 (4) allows. Spend the measuring player on the five road decks and
on the cards the pilot reads with opposite signs.

## 6. The four asks this stage must close, through this lens

I answer none of them: no pool is built yet, and the synthesis or the seat that lands the pool closes them. On what
each costs to build and prove:

- **T5-pool-copies.** Rarities and the bench, both data (section 2.1). All three drafts agree. It can land in wave 1.
- **T5-first-minute.** The runner and its decks are in the lane (`test/helpers/first-minute.ts`,
  `SECOND_FIGHT_DECKS`), so any draft's second-fight deck is a fixture edit. Temper on its block does not change the
  smith's turn by itself: at fight two no edge is worked unless the forge raised one (`standing.ts` `isWorked`), which
  is the cause the ask names.
- **T5-lightroom-want.** The cheapest Light the Room to prove is d1's lift on lit foes (op 9), counted from the second
  light (d2 47). d2's Crumble needs the status op and the light count first. cx's flash needs a journal and five new
  flash cards, and its worth lies in those cards.
- **T5-p34-kind.** The partners from outside the kind that multiply a scaler (d2 498: Read the Stones, Corner Post,
  Mortar, Set the Edge, Hone, Edge on Edge) are all lane ops, and promise 34's test exists. Heft is no such partner
  for Drive Home (section 3, item 1).

## 7. Late notes, decisions, open, left

**Late notes.** The file held 142 rows, LN1 to LN166, at my last read. The result lists each row. The rows placed at
A3, and the rows on the pool's rules, are taken as sections 1 to 6 use them. The rest are another stage's.

**Decisions.**

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Ranked by what runs on today's ops, what needs core, and what the checks can read; not by design merit | Rank cx first for its plan for proving a pool | The lens: what the engine can express and the checks can prove. Today's ops run about 27 of d2's cards, 15 of d1's and 12 of cx's. | Weigh the readings plan (cx 366-382) above the build cost |
| New statuses use the classic ids | New ids, plus a harness ask for the leaf to read the game's table | sim `eval.ts` 568-582 prices only the four classic keys | Keep the new ids and file the leaf ask |
| Drive Home stays one hit, and Heft is not its partner | Split it into `times` strikes | `work.ts` 345-351; a split also retargets and draws a snap for each strike | Change `work.ts` 350 and measure promise 25 again |
| I filed none of the asks section 2.4 names | File them now | No pool is chosen. Asks filed for pools that are never built would only pad the list (d2 570 gives the same reason). | `pnpm yard ask` with the rows of section 2.4 for the pool the synthesis keeps |
| I answered none of the four asks | Answer them with this report | A judge builds nothing, and an answer would close an ask on a design that may not land | Answer each from section 6 |

**Open, worst first.**

1. The routes measure reads every card at the starter's tier, so `bold.routes` and `bold.spike-proved` cannot read
   any draft's arranged heights at the tiers a run reaches (d1 374-379, d2 96-100, cx 346-350). This waits on ask
   `T3-routes-tier`.
2. The census cannot read the smith either way, so Temper's retune (all three drafts) cannot be judged a dud or not.
   This waits on ask `T5-census-smith`.

**Left.**

- No pool is built, and no measure was run: this seat judged designs against the code.
- The asks in section 2.4 are for the synthesis to file with the pool it keeps.
- Asks `T5-pool-copies`, `T5-first-minute`, `T5-lightroom-want` and `T5-p34-kind` are left for the synthesis or the seat
  that lands the pool.
- The comment at `mechanics/types.ts` 513 says `temperPer` is 3 as decided; the tuning holds 2. This is for the
  module's author.
- Ask `G2-keepsakes` waits on whichever keepsakes the pool keeps.
