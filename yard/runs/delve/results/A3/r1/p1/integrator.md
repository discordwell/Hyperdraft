# A3 r1 p1: integrator, the pool joined

Seat `integrator`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane `yard-trunk-lanes/gameplay`,
branch `yard/delve/A3`, from `f364e58e6`; head `8750004aa`. Notes: `run/notes/A3-r1p1-integrator.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/integrator/` (every log, probe and check output named below).

## 1. In short

- **Joined.** The contract and the twelve parts are committed one checkpoint each (`cc769c9f1` to `3f16355ab`). The
  joins their reports asked for follow in eight integrator checkpoints (`c03552cee` to `8750004aa`). Section 2 lists
  each join; section 9 lists the few left.
- **The pack.** 102 cards (the starter's 6 kinds, 36 common, 39 uncommon, 21 rare), 47 keepsakes, five statuses. Four
  cards and seven keepsakes wait on harness asks. They are held out of the pack and named in `plan.ts` `unfired`.
- **Loops.** `pnpm game --game delve` passes at the head (219.9 s). The delve suite is 1130 pass, 0 fail. The client is
  394 of 394. `mechanic.contract` passes. `pnpm sim:loops` found 0 loops, but the tool cannot see delve (ask
  `A1-loops-blind`).
- **Defects mended in the join:** eleven, each with a test that fails without its fix (section 3).
- **The gate's checks, run in the lane against the run folder.** These pass: `engine.text-from-data`,
  `engine.player-text-words`, `engine.promise-examples` (41), `content.owner-numbers`, `content.card-words`,
  `content.map-made`, `page.says-true`, `page.every-card-renders`, `content.rare-pity`, `players.growth-use` and the
  research lists. These fail: `content.fire-census` (gate: a harness gap, and 24 keepsakes never held in whole runs),
  `bold.spike-proved`, `bold.routes` and `bold.far-stronger` (bands). The census, the growth measure and
  `players.wins-through` were not read (section 5).

## 2. The joins

| Part's ask | Where | Done |
|---|---|---|
| P-roads 1 (S38 `toFell`) | `types.ts` WorkPort, `port.ts` | the real port reads health plus Guard; Crowbar's overflow reaches the game |
| P-roads 2 (`beyond` in the view) | `course/index.ts` observe | Burst the Vein's count is shown |
| P-roads 3 (forks temper-step) | `bible/forks.json` | the arm `whole` becomes `fewer`, job chunks renamed |
| P-roads 4 (rule words) | rule `course.count` | Drive Home's hits are separate, said in the rule |
| P-roads 5, F8 (relic word) | `content/words.ts` | `relic: "keepsake"` |
| P-rules 1 (rules.json) | `bible/rules.json` | synced; `course.found-draw`, `course.forge-more`, `noise.hush` added, with a new `noise-hush` example |
| P-rules 2, synthesis 12.4 (promises) | `bible/plan.ts` | 4, 5, 12, 13, 18, 20, 25, 28, 29, 32, 33 rewritten to the pool; 35 to 41 added, each with a test that names it |
| P-rules 3, LN166 (1) (fit) | `players/run-policy.json` | see section 5 |
| P-rules 5 (Kind's rarity comment) | `kinds.ts` | rewritten |
| P-counts 1, P-cairn 2 (a footing counts for Drive Home) | `work.ts` hitStanding | the count goes through `countOf` |
| P-counts 2, P-cairn 1 (count words) | `words.ts` fieldText | "It counts as a Cairn" on Waymark, Standing Stone, Guide Stone |
| P-counts 3, P-cairn 4 (face mark) | `client/table.tsx` faceLine | `fieldLine` drawn |
| P-counts 5, P-keepsakes (footing point) | `ops/counts.ts` footings | Dovetail Gauge weighs Set the Foot two |
| P-mason 1 (Rebuild "nothing") | `work.ts` nextEmpty | Rebuild is left out |
| P-mason 3 (counted word) | `FED_WORDS`, rules, promises, the Fold's chip | "wall" in place of "drystone wall" for the Fold's and Pen Them In's count |
| P-edge 2, 3 (worked) | rule `course.temper-row`, first hand | `workedRuleWords`, `workedCard` |
| P-edge 4 (Hone at the leaf) | `value.ts` poolTerms | a kept tier is priced |
| P-lamplight 1 (beside reach) | `work.ts` reach | a thing beside the course reaches every block to the right |
| P-lamplight 2 (Night Eyes) | `index.ts` intentHidden | `revealed` read |
| P-lamplight 3 (leaf term) | `value.ts` road loop | a light and Light the Room paid as a road's kind and scaler |
| P-lamplight 4 (leaf reach beside) | `ops/counts.ts` reachedAtLeaf | the whole row from beside |
| P-lode 1 (S31) | `work.ts` fire | `faceOps` fire after the dig (Plug Drill's Cracks) |
| P-lode 3 (lode term) | `value.ts` poolTerms | `LODE_TERM` 0.25 |
| P-lode 5 (row view's digger) | `index.ts` observe | `canDig` and `digsOf` read: the Auger, Keld's Stamp |
| P-lode open 2 (Ore Cart's ore at the leaf) | `value.ts` orePaid | `extra` paid |
| P-quarry 1 (Cracks at the leaf) | `value.ts` poolTerms | `statusAtLeaf` |
| P-quarry 2 (chips) | `client/glyphs.tsx`, `shape.tsx` | a Cracks glyph; Exposed and Shaken titled Undermined and Blinded |
| P-neutral (leaf), 3, 5 | `value.ts`, `ops/counts.ts`, skeleton | a block gained, a frozen block, a raise owed, the pack's ore priced; Tinker's Kit says "an edge" (48 to 35 words); Lucky Find's shape `hits` |
| P-noise 1, 2, left | `course/keepsakes.ts`, `words.ts`, `types.ts` | Rope and Bell's ore paid at the close; the noise op says the game's ring; COURSE_EVENTS' doc |
| P-keepsakes 4, 5 | `work.ts`, `index.ts`, `forecast.ts`, `ops/counts.ts` | `withHeld`, `keptRow`, `openFace`, `atWorkStart`; the found draw skips cards made for a fight |
| Light the Room's words | `ops/counts.ts` tierPer | "every card after it" once it goes beside |
| The two names with dropped words | skeleton, `lamplight.ts`, `neutral.ts` | Bright as Day, Sand the Blocks |
| Held-out things | skeleton `waits`, `plan.ts` `unfired`, `contract.test.ts` | Dig In, Keld's Tongs and Good Stone wait on their asks |

## 3. Defects mended in the join, each with a test that fails without its fix

1. **The fire census's Tier 0: "events do not add up after endTurn"** (5 problems). Heavy Pack's Rubble and the cards
   the keepsakes make for a fight joined the deck with no `cardGained` event. `course/keepsakes.ts` now emits it.
   Test: `test/pool/keepsakes.test.ts`, "a fight won holding Heavy Pack says each Rubble it makes".
2. **Rope and Bell paid no ore.** Test: "close: Rope and Bell's ore for each arrival felled is paid by the course's close".
3. **Dovetail Gauge did nothing.** Test: "footing (...): with Dovetail Gauge Set the Foot counts two Cairns for Drive Home".
4. **A card's noise words said the pack's ring.** Test: `test/pool/noise.test.ts`, "a card that rings 3 says the
   game's noise for them".
5. **The row view never offered the Auger on a seam its tier cannot reach,** and offered Keld's Stamp's Picks as
   diggers. Test: `test/pool/lode.test.ts`, "in the caves a stone Auger is offered on the face, and a stone Pick is not".
6. **The leaf priced nothing that eight pool cards buy** (LN90): Cracks on foes, the lode's count, a light while the
   deck holds Light the Room, Night Eyes' shown moves, a block gained, a frozen block, a raise owed, the pack's ore,
   Ore Cart's ore and Hone's kept tier. The searching player never laid Night Eyes, Set a Prop, Keld's Commission or
   Sand the Blocks, and spent Pay Dirt for free. Tests: `test/pool/leaf.test.ts` (8), each red with its term removed.
7. **Set the Foot's face showed only its width and tier, and feeders showed no Cairn mark.** Test:
   `client/test/pool-lines.test.tsx`, "a card that counts as a Cairn wears the Cairn's mark".
8. **Tinker's Kit said itself in 48 words.** Test: `test/pool/counts.test.ts`, the kinds' words.
9. **The map said "a relic"** (F8). Tests: `probes-findings.test.ts` F8, `map.test.ts`.
10. **Two decided names carried words the story dropped** ("Noon", "Salt"). Test: `pack.test.ts`, dropped words.
11. **The leaf's lamplight reach and the beside words.** Light the Room beside the course was priced at nothing and its
    words said "to the right". Test: `test/pool/lamplight.test.ts`, "Light the Room beside the course lifts every card
    laid".

The parts' tests that waited on a join now pass. These cover the overflow's port, the view's `beyond`, Rebuild's
narration, S31, a footing for Drive Home, Night Eyes in the dark, the reach from beside, and the keepsakes' Work
points.

## 4. The gate's words

- **No gating fault from the pack's tests and the modules' checks.** `pnpm game` passes, and `mechanic.contract`
  passes (examined 9).
- **The fire census** (`run/lab/coverage.json`: 3000 encounters and 300 runs each random and greedy, 500 turn-search
  runs; 0 problems after defect 1):
  - **Cards never played: all 102.** This is the census's own count. A card laid in an end-turn payload is counted as
    spent, never as played (`packages/sim/src/coverage.ts`). Every delve card is laid that way. Ask
    `A3-coverage-laid` (to harness). The runs spent 9 kinds and more.
  - **Keepsakes never fired in a whole run: 24.** Bread Crock, Sheepskin Vest, Salt Pouch, Bag of Wedges, Pick Strap,
    Keld's File, Leather Apron, Pocket Mirror, Sacking Cloth, Loud Hammer, Cracked Bell, Glass of Glowworms, Every
    Colour of Stone, Pack Saddle, Mossy Cairn, the Mallet, the Crook, Ever-Lit Stone, Splitting Wedges, Dovetail
    Gauge, Stonemason's Gloves, Keld's Old Apron, Double Hook, Lucky Coin. 22 of them fire in the sampled encounters.
    Bread Crock and Every Colour of Stone fire in neither, though `keepsakes.test.ts` plays both through the engine.
    Cause: a keepsake comes only from a harder fight (one), a boss and Tansy. The random and greedy runs end in Act 1,
    and the turn search won 1 of its 500 Regular runs. So whole runs hold few keepsakes. Nothing here is dead by
    design, so none is named in `unfired`.
  - Held out of the pack and named in `unfired` with their asks: Dig In, Counterweight, Break Guard, Hook, Notched
    Stick, Lucky Stone, Tansy's Ledger, Iron Ration, Pedlar's Scale, Keld's Tongs, Keld's Good Stone.
- **Caps.** Removed: 1 (the eight blocks: `cap` 0), 2 (the hand's ten), 3 (Temper's wait: `temperSet` whole), 4 and 5
  (every Temper and every Fold count: `temperCopies`, `foldCopies` add), 6 (flat numbers sized by M: Burst, False Dawn,
  Tailings Heap, the stacks), 7 (Hone keeps its tier), 8 (the leaf's edge counts: the course's length), 9 (plays a
  turn). Kept, each with what keeps it:
  - Struck Lode as built (LN80).
  - The Fold's count from the second wall (LN140).
  - The seam's ore, the forge's metal and one arrival a Work (the modules' rules).
  - The first hand's two built things (A2, LN52, LN66).
  - Tinker's Kit counted from the third kind. It is a count, not a cap: with the starter alone it read 22 of 24
    fights won (P-neutral).
  - Undermined and Blinded flat: they count turns.
  No cap is kept for a loop: the loop finder found none, but it cannot see delve (ask `A1-loops-blind`).
- **The bold list.**
  - Built: B1 Temper on its block, with its switches; B2 Drive Home's separate hits; B3 Light the Room, moved beside
    the course by LN167 R2's other way; B5 Lamp in the Eyes; B6 Quarryman's Bar and Brittle Ground, with Cracks that
    never fall; B7 every count read and priced at the leaf (joined here); B8 no block cap (the client lays out at any
    length); B9 size by M; B11's keepsakes with their prices, joined into the Work here; B12 the found draw; B14; B15
    footings counted (joined here).
  - Not built, B4: one shape with B3.
  - Not built, B10: waits on asks `A3-seeds` and `A3-offer-lean`.
  - Not built, B13: no once-a-fight scaling keepsake, by design.
- **The routes** (`run/lab/routes.md`, Hard, seed 1). One separate arranged route clears the line of 2.5: Capstone and
  Landslide with Guide Stone and Heaped Cairn. Arranging it costs a block for every Cairn, and Landslide spends them.
  The rest:

  | Scaler | Reading | Partners named | Growth with partners (without the scaler) |
  |---|---|---|---|
  | Burst the Vein | arranged | Shake Loose, Leave a Gap, Set a Prop | 15.54 (1.50) |
  | Raise the Fold | arranged | Raise a Course, Rampart, Gate Hurdle | 6.84 (0.60) |
  | Deep Echo | arranged | the Fold, Set a Prop, Leave a Gap | 5.63 |
  | Raise a Course | arranged | the Fold, Rampart | 3.50 |
  | Drive Home | rides | Heaped Cairn, Brittle Ground, Guide Stone | 27.25 (7.84 without it) |
  | Tinker's Kit, Split the Stone, Every Weak Spot | ride | partners that clear without them | - |
  | Light the Room | self-starting | alone 25.18 with 3 copies; filler 2.65 | - |
  | Struck Lode | self-starting | alone 5.78; filler 8.34 | - |
  | Run the Crack | pool-fed | filler 2.51 | - |

  Read dead (no partner set clears the line): Temper (at the starter's tier; ask `T3-routes-tier`), Feather and Plug,
  Stand Behind the Stones, Buttress, Counting Stones, Brace the Door, Edge on Edge, Hold the Split, Lamp in the Eyes,
  Read the Stones, Shatter, Staggered Stones, Tailings Heap, Topple, Bright as Day, Pen Them In, Every Colour of Stone
  and Trophy Tooth.

  The measure merges Burst, Deep Echo, the Fold, Raise a Course, Light the Room and Struck Lode into one route. They
  share the generic partners (Guide Stone, Set a Prop, Leave a Gap). The merged route is self-starting because two of
  its scalers are.

## 5. Measures

- **The fit (LN166 (1)).** I ran `pnpm sim:fit --game delve --bot t2 --policy prior --hard --seeds dev` on the joined
  pool. Round 1 (40 runs) fitted; held-out loss went from 30.1 to 4.9 health an act, and split-half agreement on the
  decisions that matter was 93%. Round 2 stopped at 364 of 424 labels. The machine's load was 150 to 230, and each
  label took more than 18 minutes. Round 1's table is `players/run-policy.json`. The labels are in scratch `fit/`, so
  the same command carries on. Temper weighs +89, the top card (LN166 (3), LN138's size again). Then Struck Lode +81,
  Cairn +77, Spit on Your Hands +67 and Gate Hurdle +55. 43 cards weigh 0, most of them new ones that round 1 never offered.
- **The measuring player** (p4 with the hub lookahead, Hard, dev seeds 0 to 39, the starter as dealt). With A2's table
  it won 16 of 40. With round 1's table it won 11 of 40, with 2 runs stalled in Act 3 (seeds 1000045 and 1000108). At
  this sample size the gap is within noise.
- **Strength** (`run/lab/strength.md`, `strength-tiers.md`). No card carries a deck at the starter's tier. At tier 2,
  Temper carries the raised starter: +40.5 health a fight over the median card, 2.2 times the next (Cairn, +18.0),
  against the line of 1.6. That fails `bold.far-stronger`. Struck Lode (+21.3) and Cave-In (+21.1) "do the work" of
  the starter, over the line of 18. At tiers 3 and 4 no card carries.
- **LN167 R1.** At the default (`temperPer` 2, whole, add) the smith's best deck won 72% to the cairn's 75% (P-roads).
  So the third clause holds. The first two fail: `bold.far-stronger` above, and the fitted player's weight of +89. R1's
  next step is `temperPer` 1. I set it and found 34 tests that pin the 2-a-step numbers: the examples `temper-row`,
  `temper-set` and `temper-forecast`, promises 29, 30 and 32, and the planted breaks. I put it back for the fix round.
  It is open item 2.
- **Light the Room's self-start, theory tested (LN86).** Beside the course with the starter's Lampstone, a stone Pick
  fires at tier 1 with one Light the Room, 3 with two, and 10 with three. Each copy counts the others as lights and
  lifts every card by its own count, so its copies are its partners (`repro/ltr.ts`).
- **Not read: the dud census, the growth measure and `players.wins-through`.** The growth measure's first 260 runs
  (26 chunks) lost about 49 in 50 in Act 1. Its player is weaker than p4. I stopped it to free the machine; its cache
  stays beside `run/lab`, and the gate continues it. I stopped `fights.every-fight-ends` after 31 minutes of
  `sim:ends` on the head, unread (scratch `ends-1.txt`); the gate makes it.

## 6. LN190: each road against the floors

The built pool holds the decided pool's road cards and keepsakes. The four held-out cards and seven held-out keepsakes
are neutral or run-level. So `docs/yard/research/reference-mechanic-share.md` 9.2's count stands. The floors at 106
cards are 8 strict cards, 13 wide, and 3 keepsakes, of which 1 makes or pays.

| Road | Strict | Wide | Keepsakes (strict / wide) | Floors met |
|---|---|---|---|---|
| Cairn | 12 | 14 | 4 / 4 | all |
| Lode | 16 | 18 | 2 / 4 | all |
| Mason | 14 | 16 | 2 / 2 | cards; 1 keepsake short |
| Quarry | 10 | 12 | 4 / 5 | strict and keepsakes; 1 wide card short |
| Lamplight | 10 | 12 | 1 / 1 | strict; 1 wide card and 2 keepsakes short |
| Edge | 5 | 18 | 2 / 5 | wide and keepsakes; 3 strict cards short |

Why each short road is short:

- **Edge.** Most worked edges come from the forge and the run's growth, not from cards. Its makers are Hone and
  Keld's Mark; it has no maker in a third shape.
- **Lamplight.** Its keepsake is Ever-Lit Stone alone.
- **Mason.** Its keepsake is Mason's Plumb alone.
- **Quarry.** Its bearers are only its own appliers.

Why none was added this round: the floors came after the parts had built the decided pool (LN190, 18:14 UTC). Adding
cards changes the plan's counts, the fit and every measure. So it is the fix round's.

## 7. Asks

- Answered: `T5-lightroom-want` (Light the Room as the lamplight scaler; the lamplight best deck won 72 of 100 against
  the bare starter's 19), and `T5-first-minute` (read on the pool's second-fight decks: every deck is under the 44.8%
  line, LN110's cause stands, and the line is the maintainer's to move).
- Filed: `A3-coverage-laid` (to harness: the fire census counts payload cards as spent) and `A3-arrivals-long` (to
  A4: LN30's arrivals in long fights, as LN167 rules).
- Waited on and named: `A3-block-strip`, `A3-move-foe`, `A3-guard-stays`, `A3-run-keepsakes`, `A3-bench-keepsakes`,
  `A1-bread`, `A3-seeds`, `A3-offer-lean`, `A3-tick-credit`, `A3-fit-partner`, `T3-routes-tier`, `A1-loops-blind`.

## 8. Decisions

They are in the result's `decisions`.

## 9. Open, worst first

1. `bold.spike-proved`: Light the Room starts by itself through its own copies (25.18 alone). The fix is a count the
   player arranges. Its count should read the lights that are not Light the Room. Its words must stay at 40 words or
   fewer, and routes must read it again.
2. `bold.far-stronger`: Temper carries the starter at tier 2 (+40.5 a fight, 2.2 times Cairn). Per LN167 R1, the step
   is `temperPer` 1, with the 34 tests that pin 2 a step rewritten.
3. `bold.routes`: one separate arranged route. The causes are item 1, Struck Lode's self-start (LN80 keeps it),
   generic partners shared across routes, and Temper read at the starter's tier (`T3-routes-tier`). Drive Home rides
   Brittle Ground: the quarry's applier clears the line by itself.
4. `content.fire-census`: all 102 cards wait on `A3-coverage-laid`, and 24 keepsakes were never held in whole runs.
5. `bold.far-stronger` does-the-work: Struck Lode (+21.3) and Cave-In (+21.1) in the starter.
6. Two Act 3 stalls in the measuring player's runs (seeds 1000045 and 1000108); `fights.every-fight-ends` is unread.
7. Eighteen scalers read dead, the quarry's Feather and Plug among them.
8. LN190's short floors (section 6).
9. `page.look-alike` (advisory): lights that keep their block (Waymark, Moonstone, Lamp Niche) wear the Lampstone's
   lamp.

## 10. Left

- The dud census, the growth measure, `players.wins-through`, `fights.every-fight-ends`, `content.player-cause`
  (stopped after 30 minutes, advisory) and `page.look-alike`: the gate makes them from the caches.
- The fit's round 2, and the fitted take rate of Temper after its step.
- LN63's Drive Home at routes seeds 2 to 12. Only seed 1 was read.
- The lab's bold-critic pass (`pnpm discover`).
- Two copies of the free-raise helpers (`ops/row.ts`, `forge.ts`).
- The mason's first hand can deal Buttress or Gatepost in a wall's place (P-mason 2).

## 11. Late notes

146 rows (LN1 to LN191) at the last read. LN190 and LN191 came in while I worked; LN191 is G2's. The result lists every
row.
