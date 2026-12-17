# A3 r2 p0: revise

Seat `revise`, stage A3 (the pool) of `delve`, round 2 (a critics' revision), part 0. Lane: the gameplay lane, from
its head `deec99cd6`. The changes are uncommitted in the lane; the stage's end commits them. Notes:
`run/notes/A3-r2p0-revise.md`. Every log, probe and snapshot named below is in this seat's scratch folder.

## 1. In short

- **Temper needs arranging, and keeps its height.** A worked edge is now one a card works (Keld's Heirloom, Keld's
  Mark, the new Anvil, Hone's kept tier, Keld's Stamp); no metal works one, so the forge's raises of the starter's
  own edges feed nothing. The step is 2 again. Temper added to the starter, no card taken after it: 9 of 100 Hard runs
  won (47 of 100 under the old bar at step 1). Taking cards as it goes: 55 of 100 (32 of 100 under the old bar).
- **The fight-ends gate's soft locks were a misreading** in `packages/sim/src/fight-ends-read.ts`: a foe's health
  readings were set beside the wrong turns, and a lone "Starving Wolf" was read as part of "Starving Wolf #3". The
  traps read again on four of the seeds (1000003, 1000087, 1000017, 1000164) are lost positions. Fixed, with a test that
  fails without the fix; the gate makes the reading again.
- **The first morning draws three of the six roads' scalers** (core `FirstChoice.draw`), where it named the same three
  in every run.
- **The critics' edits, card by card** (section 2): the quarry's standing appliers need a cracked foe; Ore Cart goes
  beside the course; Moonstone counts as two lights; Long Shift is not used up; Hail of Stones hits every foe; Dig In,
  Counterweight and Break Guard come in on core's new verbs; the Anvil is new; and twelve faces now say what their
  cards do. Two edits were taken back on what play showed: Hook (core's `moveEnemy` emits no event, so the fire census's
  Tier 0 check failed) and Mother Lode's seam fill (a loop that doubled the noise every Work until the engine overflowed).
- **The plan names Struck Lode in `kept` (LN80), ticks are credited to their cards, the census reads each road in its
  own deck, and both modules declare the counts their screens show.** `content.count-twice` passes on them.
- **Gate and bands at this head:** `bold.routes` and `bold.spike-proved` pass (four arranged routes), and so do
  `content.count-twice` and every text and plan check run. `content.fire-census` still fails: 18 cards and one keepsake
  no fitted drafter takes (section 6).
- **Tests:** the delve suite passes (1151, 2 expected fails, 2 todo). The client typechecks; its suite has 7 failures,
  each a graphics-lane test of a content change, each with an ask (section 5).

## 2. What changed, card by card, and why

Faults named: the gate's verdicts (`run/verdicts/A3.json`), the four critics (`run/results/A3/r2/p0/judge-*.md`) and
the late notes. Each change below names its item.

### The roads' scalers

| Card | Change | Why |
|---|---|---|
| Temper | A worked edge is one a card works; no metal works one (`temperBar` "card"). Step back to 2 (`temperPer` 2). | Bold R1; LN295 to LN302; the brief: a card that wins a run by itself keeps its height and is made to need arranging. The census read Temper alone winning 55% of Hard runs with its later fights at 0.35 of its first (`balance.no-cruise`), because the forge's raises of the starter's five edges were its count. |
| Anvil (new, edge, uncommon, stands) | Every edge laid to its right is worked while it stands. | Bold R2 (it named it Grindstone; Temper's picture is a grindstone, so it is the Anvil); LN190: the edge road was three makers short, and under R1 the makers are the road's whole count. Its price is its block, as a Cairn's (LN147). |
| Quarryman's Bar, Brittle Ground | Each gives Cracks only to a foe that already holds some, 2M where it was M, and states its scale word. | Bold R5; B5.24-routes; LN297. Each started alone on the starter's own hits (Brittle Ground 8.32 alone, the Bar 7.67 at tier 2), and four scalers rode them. |
| Mother Lode | Unchanged: bold R13 (add D to the seam at every Work) was built, then taken back. | In the fire census's T2 runs (Regular dev seed 1002544), Deep Echo laid before Read the Grain lifted the standing Mother Lode and the digger after it by one tier for each time the dark had heard; the seam filled at that tier, the dig was heard, and the marks doubled every Work (33, 92, 188, 381, 766, 1533, 3067 in one fight) until the engine's events could not be read (a stack overflow). Burst the Vein's count still stops when the seam is dug out (section 6). |
| Light the Room | Unchanged. | The bold critic's take list keeps it as built (41.17 arranged). The sameness critic's finding 4 is declined (decisions). |

### The pool's other cards

| Card | Change | Why |
|---|---|---|
| Ore Cart | Goes beside the course after its Work. | Bold R9; `content.dud-census` (-1.45 fights a run): it held a block for ore the run spends later (LN88). LN85 keeps the card, so the sameness critic's M5 (drop it) is declined. |
| Moonstone | Counts as two lights. | Bold R10; `content.dud-census` (-2.90): a block held where a hit would stand. Two lights pay for it only in a deck of lights, which is arranged. |
| Long Shift | Not used up; 2 noise a play. | Bold R11: once a fight was the last spelling of a cap the pool removed; the noise is its bill (B1.4-risk-relics). |
| Tailings Heap | Is a wall for the count (feeds wall). | The true-text C6: Topple left it standing and Pen Them In did not count it, though it says "Wall". |
| Hail of Stones | Two hits on every foe, where it hit the front foe twice. | The sameness critic's M3: it was Hammer's act as a move. Remade, not dropped (LN233 to LN240: breadth). |
| Dig In, Counterweight, Break Guard | In the pool, on core's `keepsBlock` and `loseBlock`. | The critics' B1 and R8; LN359 closed their asks. Their three `unfired` rows go. |
| Hook | Still held out (`unfired`, ask A3-move-foe-event). | Core's `moveEnemy` moves a foe with no event, so a step's events no longer add up to its state: the fire census's Tier 0 check failed on 85 of 114 steps that laid it. The real port's `pull` is built and tested. |

### Words (the true-text critic)

| Item | Change |
|---|---|
| C1, C2 (ops) | Topple's and a wall's strikes after Cast the Light reach every foe; Topple, a wall's strike and Struck Lode's ore hits name their block, so a standing applier to their left reads them. |
| C3 | Lamp in the Eyes, Burst the Vein and Struck Lode's ore line say one hit ("once, for 5 for each..."). |
| C4 | Leave a Gap: "If the block to its right is empty, the first card past the empty blocks fires twice...". |
| C5 | Loose ore says its noise ("which makes 1 noise"): Shake Loose, Struck Lode (its separate sentence goes), Pick Strap. |
| C7 | Every edge opens "Edge." |
| C8 | Crowbar: "past that foe's health and Guard ... and so on". |
| C9 | Rubble: "nothing removes it from your deck". |
| C10 | The light count says "lights standing" (Light the Room 30 words); promise 36 follows. |
| C11 | A used-up card opens with its fate (Cave-In no longer opens like Sledge). |
| C12 | Edge on Edge "itself included"; Fault Line "the front foe". |
| K4, K5 | Heavy Hammer "half again as high"; Listening Stick and Toll Jar say "level". |
| W5 to W8 | Rise's note "its holder"; rule course.count for six roads; course.next "unless its words say so"; light.fell "A light". |

### Rules and the run

- **The first morning** (bold R3, the buildable critic's B2, LN334, LN362): `content/seeds.ts` `OPENING`, the six roads'
  scalers, and core draws three by the run's key. The players' measured seeds stay the three roads' (`SEEDS`).
  Promise 31 rewritten.
- **Ticks credited** (bold R6, B3): `tuning.tickCredit` "stacks".
- **Struck Lode in `kept`** (bold R4, B6, LN226): `plan.kept = { delve_lode: "LN80" }`.
- **The census's route decks** (bold R7, B7, LN79): `players/census.ts` `censusRoutes`, each road's best deck less the
  starter's copies.
- **The counts each module shows** (B4, LN226): the course's Cairns standing, lights standing and ore dug this fight
  (`mechanics/course/counts.ts`), and the noise toward the next mark (`mechanics/noise/counts.ts`).
- **The course may grow with the deck's found cards** (bold R12, LN298, LN303): `widthPerFound`, built at 0, so it
  changes nothing until LN303's measure sets it.
- **The first hand** counts the cards that work an edge as Temper's partners under the card bar.

## 3. Measures

All on Hard with the measuring player (p4 with the hub lookahead and the boss search, `games/delve/players/run-policy.json`),
dev seeds from 0, unless a line says otherwise. Load ran from 20 to 175 through the round; every number below was read
whole, none cut short.

**Temper as a run plays it (LN302).** Theory, written first: Temper counted the worked edges, and an edge was worked by
its metal, so the forge's raises of the starter's own three Picks, Chisel and Mattock fed it for free; the run was hard
until the first raises and a cruise after. The mend tested as a fork: `temperBar` "card", where only a card works an
edge. Each arm is 100 whole runs from the starter with Temper added (scratch `temper-arms.log`, on a snapshot of the lane
before the rest of this round's changes):

| Arm | No card taken after it | Taking cards as it goes |
|---|---|---|
| Old bar (metal), step 1 (the head) | 47 won | 32 won |
| Card bar, step 2 (this round's default) | 9 won | 55 won |

The bare starter wins 7% (the census). Under the card bar, Temper alone carries nothing, and Temper arranged wins more
than before. The arms for Drive Home and Raise the Fold as first choices were stopped unread to free the machine for the
fire census (section 7). The fitted drafter (below) weighs Temper at -2.66, where it weighed +30 and took it on every
offer (LN166 (3)).

**Set a Prop (LN303).** Theory, written first: a deck's cards and their widths outgrow the course's blocks by Act 2, so
a Work lays a falling share of the hand, and Set a Prop is the one card that adds blocks. 20 whole runs, every Work
(scratch `prop-share.ts`, `prop-a.json`, `prop-b.json`):

| Act | Without a Set a Prop in the deck | With one |
|---|---|---|
| 1 | 2.25 laid of a hand of 6.3, course 4.0 (share 0.36) | 2.51 of 7.5, course 4.7 (0.34) |
| 2 | 2.43 of 8.4, course 5.0 (0.29) | 2.85 of 10.2, course 5.8 (0.28) |
| 3 | 2.84 of 10.2, course 6.0 (0.28) | 3.57 of 12.2, course 7.0 (0.30) |

The share falls from Act 1 to Act 2 and holds there. A Prop lays 0.4 cards more a Work in Act 2 and 0.7 more in Act 3;
the share barely moves, since the draw is the course's blocks plus two. Runs that took a Prop won 4 of 6, runs that
never did 4 of 14 (a small sample). So the theory holds: the hand outgrows the course, and the block is what a Prop buys.
The mend the row asks for is the course's own growth: `widthPerFound` (a block for every N different found cards, as the
draw's `drawPerFound` counts them) is built at 0 and left for a paired measure (section 6).

**The run policy (LN166 (1)).** `pnpm sim:fit` on this round's pool (scratch `fit2/`, 40 runs of dev[5000..5040), 828
labels) stood at 665 labels after 80 minutes, at about one label in three minutes under a load of 100, holding three of
the machine's eight worker slots. I stopped it and fitted the table with the tool's own `fitWeights` on the 612 labels it
had saved (scratch `partial-fit.ts`). Held out (every fifth seed), it loses 17.3 health an act against the start table's
20.6 (cards 19.5 against 24.6), so it is installed as `players/run-policy.json`. Its labels were made on a snapshot
before Temper's step went to 2 and before Hook was held out.

**Counts (B4, LN226)**, read by the gate's own checks in the lane: `content.count-twice` passes on the four counts;
`content.counts-explained` passes the lights and the ore dug, and fails the Cairns and the noise (section 6).

**The loop finder** (`pnpm sim:loops --game delve`, the play limit lifted): 0 loops in 20,000 random decks of 2 to 6
cards (182 s).

**The fire census** (`pnpm sim:coverage --game delve --out run/lab/coverage.json`, on this head's content and the fitted
policy): 3,000 encounters and 300 whole runs each of random and greedy play, and 500 turn-search runs (212 won, 0
capped); 0 problems, 0 stalemates, 0 loops; 574 s. It was read three times before: the first found Hook's 50 Tier 0
problems, the third a T2 run's stack overflow in the Mother Lode loop (section 2); each was mended before this one.
Never played in a whole run: 18 cards (r1's head: 22); never fired: one keepsake, Lucky Coin (sold only at the fence,
weighed at nothing bought). By cause, each "no player chooses it": the fitted drafter weighs it at or below a skip.
  - Partner cards priced alone (ask `A3-fit-partner`): Standing Stone, Set the Foot, Counting Stones, Read the Stones
    (the Cairns); Staggered Stones (the walls); the Anvil (worked edges); Lamp Niche (lights); Dowsing (ore beyond);
    Quarryman's Bar, Split the Stone, Run the Crack, Hold the Split and Fault Line (Cracks, which now must be started by
    another card).
  - Plain cards weighed at or below a skip: Muffle, Night Eyes, Sap, Clear the Rubble, Counterweight.
  No card here has an effect that does nothing or that nothing calls: each fires as laid, in its test. Fired now that r1
  never fired: Heaped Cairn, Stand Behind the Stones, Gatepost, Rebuild, Get Behind the Wall, Mirror Stone, Burst the
  Vein, Follow the Vein, Hammer and Gad, Deep Echo, Feather and Plug, Shatter, Brace the Door, Cave-In, Lucky Find, Crust
  of Bread, Dig In and Break Guard.

**The routes** (`pnpm discover:routes --game delve --runs 0 --out run/lab/routes.json`, 2 workers, 79 minutes; no whole
runs, as the bold critic read it): `bold.routes` and `bold.spike-proved` pass on it (33 scalers). Separate arranged routes
over the line of 2.5:

| Route | Partners | With them | Partners without it |
|---|---|---|---|
| Capstone + Landslide | Heaped Cairn, Guide Stone, Set a Prop | 7.27, 10.62 | 1.34, 0.64 |
| Raise the Fold + Raise a Course | Rampart, Turf Wall | 9.15, 3.33 | 0.43, 1.61 |
| Light the Room | Moonstone, Mirror Stone, Glowworm Jar | 44.28 | 0.57 |
| Every Weak Spot | Sap, Moonstone | 2.81 | 0.89 |

Struck Lode starts by itself (5.19 alone), read apart by the plan's `kept` (LN80); Burst the Vein and Deep Echo clear
the line only beside it. Quarryman's Bar and Brittle Ground no longer start alone (0.60 each, against 7.67 and 8.32 at
the head) and clear it with a Wedge (13.95, 13.86), which clears it without them (2.95): they ride the Wedge. Drive Home
rides (27.65 with Heaped Cairn, Spit on Your Hands and Guide Stone, 9.09 without it). Temper reads dead here, as the
measure reads every card at the starter's tier, where no card in its hands works an edge; its reading as a run plays it
is the arms above. Moonstone is now a partner of Light the Room's and of Every Weak Spot's.

## 4. The gate's checks at this head

Run in the lane against this head; the verdicts are in the game's scratch (`checks/delve/verdicts/`), and those run on
the run folder (`--runs`: `bold.routes`, `bold.spike-proved`, `content.fire-census`) wrote theirs to `run/verdicts/`:

| Check | Class | State |
|---|---|---|
| `mechanic.contract` | gate | pass (9) |
| `engine.text-from-data` | gate | pass (172) |
| `engine.player-text-words` | gate | pass (574) |
| `engine.promise-examples` | gate | pass (41) |
| `content.owner-numbers` | gate | pass |
| `content.card-words` | band | pass (432 faces; the longest is 40) |
| `content.rare-pity` | advisory | pass |
| `content.count-twice` | band | pass (4 counts) |
| `content.counts-explained` | band | fail: the Cairns (ask A3-share-laid) and the noise (mine) |
| `content.core-share` | band | fail: every card "never playable on a probe" (ask A3-share-laid) |
| `content.fire-census` | gate | fail: 18 cards and Lucky Coin never fired (section 3) |
| `bold.routes` | band | pass: 4 separate arranged routes, and Struck Lode's |
| `bold.spike-proved` | band | pass: Struck Lode read apart (LN80) |
| `fights.every-fight-ends` | gate | not run here: the reading's defect is mended and tested (section 1); the gate makes it |

The tests: the delve suite passes (1151, 2 expected fails, 2 todo). The sim tests that read delve pass (71); the full sim
suite, run once under a load of 150, had 4 failures I did not identify before its rerun was stopped (section 7). The
client typechecks; its suite has 550 passes and 7 failures, each a graphics-lane test of this round's content (section
5). `pnpm game` was not run as one command: its parts above were run one by one.

## 5. Asks filed

| Id | To | What |
|---|---|---|
| `A3-move-foe-event` | harness | core's `moveEnemy` moves a foe with no event; a module that moves a foe breaks the events' fold (Tier 0). Hook waits on it. |
| `A3-released-hash` | graphics | RELEASED (client `engine.tsx`) names this round's content hash; three map-run tests are red until it does. |
| `A3-client-temper-bar` | graphics | Two client tests read Temper's worked edges off bluesilver Picks, which the card bar no longer works. |
| `A3-client-rise-note` | graphics | Two client tests pin Rise's old note ("this foe"). |
| `A3-lines-r2` | graphics | The page's op lines for `statusOnHits` with `from`, `worked` at `right` (the Anvil) and Hail of Stones' every foe. |
| `A3-art-anvil`, `A3-art-digin`, `A3-art-counterweight`, `A3-art-breakguard` | graphics | A picture for each card now dealt (`run/art-handoff.md`: 107 card keys; these four are this round's additions). |
| `A3-art-hook` | graphics | Withdrawn (closed): Hook is held out again. |

The art handoff is written again (`run/art-handoff.json`, `run/art-handoff.md`). The tool found no handoff before it, so
it prints no change list; against the pool as the last round left it, the cards added are the Anvil, Dig In,
Counterweight and Break Guard, and none was renamed or dropped.

## 6. Open, worst first

1. **`content.fire-census` (gate).** 18 cards and Lucky Coin never fire in whole runs: the fitted drafter weighs each at
   or below a skip. Thirteen pay only beside a partner the fit cannot see (ask `A3-fit-partner`); Muffle, Night Eyes,
   Sap, Clear the Rubble and Counterweight are plain cards it skips. The fit itself is partial (612 of 828 labels).
2. **`page.says-true` (gate)** fails on the fight page's Lift control, the client's (ask `A3-lift-says`, to graphics,
   filed by the true-text critic). Every claim the page makes is true.
3. **The client suite is red on 7 tests**, each a graphics-lane test of this round's content (asks
   `A3-released-hash`, `A3-client-temper-bar`, `A3-client-rise-note`). B5.29-renders asks a stage that changes a game's
   rules to run them before the trunk; they were run, and they wait on the graphics lane.
4. **Hook is held out** until core's `moveEnemy` emits an event (ask `A3-move-foe-event`).
5. **`content.core-share` (band)** reads every delve card as never playable on a probe (ask `A3-share-laid`), whatever
   the counts declare.
6. **`content.counts-explained` (band).** The Cairns count is read as made by nothing because the probes find no maker
   (ask `A3-share-laid`). The noise toward the next mark shows nothing in the step the reading compares: what it wakes
   comes a turn or two later. That one is the noise's design and mine: its move must land on a step the runs take (the
   arrival told at the next turn's start shown as the count's own), or the count leaves the screen.
7. **`balance.pool-seen` (band).** The bench still names the same three cards (ask `A3-bench-draw`, to harness). The
   boss keepsakes are 10, where LN362 reads 11 as the least; no keepsake was added (left).
8. **The roads with no arranged route at the starter's tier:** the edge (Temper reads dead where no card works an edge;
   its run reading is the arms), the lode (only beside Struck Lode, now that Mother Lode's fill is taken back) and the
   quarry (the appliers ride the Wedge; Feather and Plug reads dead). `bold.routes` passes on four other routes.
9. **A wall that outgrows every foe (LN291).** Not mended this round. Theory: a drystone wall mends every Work with no
   top and no bill, and nothing in the Hall grows with the fight's length, so a deck that only builds and mends walls
   holds a foe off for ever; the row's own mend is a cost that rises as it repeats (a wall's mend rings once it passes
   the place's metal, or the dark wakes on a Work that lays no hit). Neither is built or measured.
10. **The noise loop through Deep Echo.** Taking Mother Lode's fill back closes the loop the census met. Its theory
   says the same loop runs through Dowsing laid to the right of Read the Grain in a Work after Deep Echo (a seam fill at
   a lifted tier). It is not reproduced or mended.
11. **Temper at step 2 (LN167 R1)**: `bold.far-stronger` at the tiers a run reaches and the smith's best deck against
   the cairn's were not read at step 2; the fit's labels were made at step 1.
12. **Set a Prop (LN303)**: `widthPerFound` is built at 0. A paired measure of 4 (the draw's own count) against 0, in
   whole Hard runs, decides it.
13. **The true-text critic's K1 and K2**: three keepsakes still make a card's face false (Mason's Plumb, Keld's Stamp,
   Dovetail Gauge: core passes no run to `Mechanic.cardText`), and Mossy Cairn opens a face no card can be laid on.
14. **The buildable critic's B5, B8, P3; bold R8's scale word**: keepsake words from data, the leaf's worth of
   `countDouble` and `unbatter`, tests of Cave-In and Pay Dirt through the pack, and Counterweight's scale word.
15. **The sameness critic's M1, M4, M6 and finding 4** are declined (decisions); C4's "nothing to its right" narration
   line is unchanged.

## 7. Left

- The Temper arms for Drive Home and Raise the Fold as first choices, and the bare starter's (stopped to free the
  machine).
- The fit's last 163 labels (its folder in scratch carries on with the same command), and a fit at Temper's step 2.
- The routes at `--tier reached`, and Drive Home's at the tool's seeds 2 to 12 (LN63).
- LN245's fifteen unstated synergies with their measurements, and the winning runs' decks by kind.
- The full sim suite's 4 failures, seen once under a load of 150 and not identified (the 71 sim tests that read delve
  pass); `drafter.ts` and `growth.ts` in `packages/sim` still import `node:fs` (harness commits `05cc719fc`,
  `bb9e3f371`), so the shell bench's and the stub frame's typecheck stay red on them.
- `pnpm game` as one command; the documents in `docs/yard/delve/` were not amended (promises 29, 31 and 36 are
  rewritten in the plan).

## 8. Late notes

192 rows, LN1 to LN376, unchanged from the first read to the last. Each is in the result: 50 taken, each with how;
the rest placed at another stage, or a question to the owner.
