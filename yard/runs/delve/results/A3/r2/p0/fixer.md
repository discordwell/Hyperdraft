# A3 r2 p0: fixer

Seat `fixer`, stage A3 (the pool) of `delve`, round 2, part 0. Lane: the gameplay lane at `deec99cd6`, with revise's
changes and this seat's, uncommitted. Work list: the referee's findings marked `of: gate`, F1 to F18
(`run/results/A3/r2/p0/referee.md` section 6). F19 is marked tuning (T4's) and is left. Notes:
`run/notes/A3-r2p0-fixer.md`. Every probe, arm and log named below is in this seat's scratch folder (`pnpm yard stage
scratch A3 --game delve --round r2 --part p0 --seat fixer`). The lane's content hash at the end: `d366372f35629b86`.

**Where the readings were made.** The first readings ran on copies of the lane in the scratch folder (`snapA`, `snapB`),
as revise's did. Such a copy loads core twice (its games import their copy by relative path; its packages reach the
lane's through `@yard/*` in the lane's `node_modules`), and it does not play as the lane plays: the routes base read
early 12.2 and late 13.3 a turn on `snapB` and 14.8 and 13.0 in the lane, on the same code; Regular T2 runs on dev seeds
300 to 307 differed on 3 of 8. So every reading this report acts on was made in the lane itself, and the copies'
readings are named as such where they are given at all. Revise's arms (`snap1`, `snap2`) were made the same way.

## 1. In short

- **Every gate finding of the referee's, F1 to F18, is taken at its cause** (section 2), each with a test that fails
  without its mend where one can hold it (18 in `test/pool/fixer-r2.test.ts`).
- **F1: the routes search took no maker because its pilot never laid one beside Temper.** In the lab's long fights the
  turn search's beam fills with one card a block, and the Anvil alone and Temper alone add nothing; with both, the row is
  worth far more. The search now also seeds two staying things side by side. In the lane, LN167 R1's three readings hold
  at step 2: Temper carries no tier of the strength measure, the measuring player took it on 1 of 58 offers, and the
  smith's route deck won 34 of 40 Hard runs against the cairn's 40 and the mason's 40. `temperPer` stays 2.
- **F3 and its root.** Foes the noise woke, left alone, now grow bolder each turn (Rise 1, 2, 3), so a wall no longer
  holds a lone foe off for ever. The fire census then showed the root of the class: the leaf ranked an open state whose
  worth was the fight yet to come (a wall, Wren's Rise) above winning, so even the measuring player farmed. A module now
  states what a won leaf would hold of its worth (core `wonValue`), and the leaf bends open states under that.
- **F4 is a defect, mended:** Deep Echo's fires climb (one at one mark, two at three, three at six), so the dark's marks
  grow as the square of the Works and never double.
- **F7, F8, F11, F14, F15, F18 are built:** an eleventh boss keepsake (Frost Wedge, the quarry's); faces read the
  keepsakes held, and Mossy Cairn's Cairn digs the face it opens; the Anvil is the smith's partner; the ore beyond the
  seam's own is declared; Counterweight states its scale word; the plan's words are true.
- **F2 is found, not mended:** the 16 cards no player takes are weighed below a skip by a partial fit made on older
  content (Muffle and Sap pay in the census). The refit is the mend and is left. `content.fire-census` still fails.
- **F5's cause is the routes lab's** (ask A3-stress-arrivals): its long fights scale the foes the noise wakes too, so its
  pilot lays no noisy card. F14's noise count waits on ask A3-counts-later. F10 is the graphics lane's.
- **Readings were made in the lane.** Copies of the lane in scratch (this seat's first readings, and revise's arms)
  load core twice and play otherwise; none is acted on. In the lane `bold.routes` passes on three
  arranged routes; `bold.spike-proved` fails on Drive Home, now read as fed by the pool (a band; section 3).

## 2. Each finding, what changed, where, and the test

Paths are from `yard/games/delve/` unless they start with `yard/` or `run/`. Tests are in `test/pool/fixer-r2.test.ts`
unless named otherwise; each fails without its mend (checked by taking the mend out and running it).

**F1, Temper at step 2 and the smith's route.** Found why the routes search took no maker. The routes lab plays its
fights with every foe's health ten times. There the turn search (beam 10, a row grown a card at a time) fills its beam
with a Pick and a Chisel on each of five blocks. The Anvil alone and Temper alone add nothing to a Work, so both rank
below those rows and the row holding both is never grown. At one such turn the leaf priced "Anvil, Temper, Pick, Pick,
Chisel" at -12 and the row the pilot laid at -762. With the starter, Temper and the Anvil on the Hall's first boss at
ten times health, the pilot laid both in 0 of 128 hands that held both and two edges; at the fights' own health, in 128
of 128. So whole runs were never short of the play; the routes measure was.
- Mend: the course's turn search also seeds every two things that stay on the course, side by side, in both orders
  (`mechanics/course/row.ts` `standPairs`, `mechanics/course/index.ts` `search.seeds`). The routes' quick gain of the
  Anvil for Temper went from -1.6 to +12.0. A road bonus for a standing maker was tried and is not needed.
- Two break tests planted the old search and leaf and still read the old play; each now plants the pair seeds out too:
  `test/probes-r9.test.ts` (insertion alone, from one-card rows) and `test/value.test.ts` (no Temper term and no edge
  road bonus).
- Test: "the routes measure's pilot lays the Anvil and Temper in every hand that holds both and two edges" (without the
  seeds: 6 of 6 hands missed).
- Under the same lab Temper's ring is priced as an arrival at ten times its health, so once the noise nears a mark the
  pilot stops laying edges under a standing Temper (a traced fight: 396 damage in the Work after it was set, then 0 for
  four Works with Picks in hand). That is ask A3-stress-arrivals (F5).
- LN167 R1's three readings at step 2, in the lane (section 3), each hold, so `temperPer` stays 2:
  - `bold.far-stronger`: no card carries the starter as dealt; at the tiers a run reaches Temper is no card's equal at
    tier 2 or 3 (Cairn carries tier 3, 1.7 times the next; Temper's step does not move that);
  - the fitted measuring player took Temper on 1 of 58 offers in 60 whole Hard runs;
  - the smith's route deck won 34 of 40 whole Hard runs, the cairn's 40 of 40 and the mason's 40 of 40.

**F2, the fire census.** The cause of "no player chooses it" is the run policy's per-card weights. The installed table
is revise's partial fit (612 of 828 labels, made at Temper's step 1, Hook dealt). It weighs Muffle at -12.5 and Sap at
-7.1, while the census read Muffle paying +2.88 [+0.53, +5.23] fights a run and Sap +1.70 [+0.09, +3.31] (the census at
r1's head). Night Eyes -10.4, Clear the Rubble -13.0, Counterweight -12.1 and the Anvil -8.8 are weighed so too. A card a
drafter weighs below a skip is never taken by the turn-search runs, whatever its numbers, so no retune moves it until
the table is fitted again. The refit was begun and is left: on 40 runs it stood 41 minutes on its 40th decision run, and the
20-run fit was made on a copy of the lane (above), so its table is not installed. The fire census in the lane, on the installed table and this content
(`run/lab/coverage.json`): 16 cards never played (Muffle, Standing Stone, Set the Foot, Counting Stones, Read the Stones,
Staggered Stones, the Anvil, Lamp Niche, Night Eyes, Dowsing, Quarryman's Bar, Hold the Split, Fault Line, Sap, Clear the
Rubble, Counterweight; r2's head: 18) and Lucky Coin; 0 problems; 0 loops; one random deck in a sampled fight that can
neither close nor lose (fight 2, listed apart by the tool).
- The thirteen partner cards stay with ask A3-fit-partner (the fit prices each card alone).
- Lucky Coin is sold only at the fence and no player buys it there.
- No card was retuned for this finding: the two plain cards with a census reading pay, and the other three have no
  reading that says they are weak.

**F3, LN291.** Why no foe of the Hall answers the wall: once the fight's own foes are down a mark wakes nothing (the A3 r1
fixer's rule), so nothing in the fight grows with its length, and a foe the noise woke cannot pass a wall that mends
every Work. The fire census on this content then met the class at its root, a player that would not win (section 3,
"An open state ranked above the win"), mended in the leaf with its own tests. Mend in the rules: while only foes the noise woke stand, each gains Rise at the start of each turn, one more
each turn (1, then 2, then 3), so a lone foe meets the wall in time and a player who hits wins sooner
(`mechanics/noise/index.ts` `bolderAlone`; rule `noise.one-a-work`; `bible/rules.json` synced). A foe that grows to
meet it, never a turn limit. Probe: a lone wolf against a top-metal drystone wall mending 24 a Work, Wren laying
nothing: Wren falls on turn 13; without the mend the wall stood at 422 on turn 29 and Wren had lost nothing. The
growth measure's seed 1001200 does not reproduce on today's content (its random draft wins). Tests: "a lone arrival
gains Rise 1, then 2, then 3 at each turn's start", "a wall that mends 24 a Work no longer holds a lone foe off for
ever".

**F4, the Deep Echo loop: a defect.** Deep Echo read the marks its own repeats raised: laid before Read the Grain,
Dowsing and a Pick on the face, it lifted them a tier a mark, the Pick dug ore by that tier and the ore's noise made the
marks. Mend at the count: each fire more needs one more mark than the last (one at one mark, two at three, three at
six; `mechanics/course/ops/noise.ts` `climbed`, the op's `climb`, `content/pool/lode.ts`). The face says it: "The next
card fires once more with one time the dark has heard you this fight, twice more with 3, 3 times more with 6, and more
after." The referee's probe now reads marks 1, 2, 3, 6, 9, 12, 17, 22, 28, 36 by Work 10 and 367 by Work 30 (before: 585
by Work 10). What repeats costs more each time; no top. `test/pool/noise.test.ts`'s Deep Echo case pinned the old
count and now reads the climb. Tests: "each fire more needs one more mark than the last", "Deep Echo, Read the Grain,
Dowsing and a Pick on the face, every Work: the marks grow, and never double past the fourth Work". R13 stays taken
back: its reason was this loop, which is now mended, so R13 can be read again (left, section 6).

**F5, the lode and the quarry.** The plan says why each has no arranged route (`bible/plan.ts`, beside `archetypes`).
The lode's route is Struck Lode's, which starts by itself and is kept as built (LN80); Burst the Vein rides it. The
quarry's Feather and Plug reads dead because the routes lab scales the foes the noise wakes with the rest: in its
fights the pilot laid Feather and Plug in 0 of 70 Works whose hand held it, and in 34 of 70 with the woken foes at their
own health (`stress-lays.ts`). Ask A3-stress-arrivals (harness: `yard/packages/discover/src/shape.ts`).

**F6, LN245.** Eighteen unstated pairs and threes with their measurements, and the winning runs' decks by kind:
section 3.

**F7, eleven boss keepsakes.** Added Frost Wedge (boss, the quarry's road, which had none): as Wren's turn starts every
foe with Cracks gains half its Cracks again; every Work rings once (`content/pool/skeleton.ts`,
`mechanics/course/keepsakes.ts` `frostCracks`, `KEEP.frostwedge`, its words). Plan `relics` 55. Art handoff written
again: one key added, `relic.delve_frostwedge` (`run/art-handoff.md`); ask A3-art-frostwedge. Tests: "the pack offers
eleven boss keepsakes", "Frost Wedge: ...".

**F8, keepsake words.** Core's `Mechanic.cardText` and `mechCardText` take the run's relics; the observation, the hand
and the text renderer pass them (`yard/packages/core/src/mechanic.ts`, `observe.ts`, `rules.ts` `TextCtx.relics`,
`text/render.ts`, `text/hand.ts`). The course words a card with the keepsakes held (`mechanics/course/words.ts`
`heldFace`): Keld's Stamp's Pick says it is worked and no longer that it digs; Mason's Plumb's Fold counts from one
other wall; Dovetail Gauge's Set the Foot counts as two Cairns. Mossy Cairn now does something a player can use: a
Cairn standing on the last block leaves the face open and digs it at every Work as a Pick does
(`mechanics/course/keepsakes.ts` `keptData`; its words). A Cairn on the last block lifts nothing, so where to put a
Cairn becomes a choice (ore and noise against a lift; LN136). Tests: four faces, the observation's deck face, and
"Mossy Cairn: a Cairn standing on the last block digs the seam at every Work".

**F9, the fight-ends reading.** Second reading of revise's change to `yard/packages/sim/src/fight-ends-read.ts`
`stallWhy`: each count's readings now keep the turn they were read at, so the turn between two readings is the one whose
moves are read, and a unit's health is matched by its whole label. The logic holds. The two soft locks the last gate
failed are lost fights that end: at seed 1000003 (the Great Tor) and seed 1000087 (the Ice Cave) the strongest player and
the player five times as wide both lost, in 11 and in 15 turns; the "health that climbs back" was a lone Starving Wolf's
reading set against Starving Wolf #3's turn. The gate reads `fights.every-fight-ends` again on this content (it is of
other content now).

**F10, the client.** Not this lane's: the suite's 7 failures and `page.says-true`'s Lift control wait on asks
A3-released-hash, A3-client-temper-bar, A3-client-rise-note and A3-lift-says (graphics). This round moves the content
hash again; RELEASED takes it at the graphics lane's turn.

**F11, the partner lists.** The Anvil is in `ROAD_POOL.edge.partners` and in the smith's best deck, in the Hatchet's
place (`content/pool/skeleton.ts`, `players/decks.ts`), so `players/census.ts` reads the edge road with it. Ore Cart is
out of the lode's partners: its ore counts as no ore beyond the seam's own. Tests: "the Anvil is Temper's partner, ...",
"Ore Cart's ore counts as no ore beyond the seam's own, ...".

**F12, LN303's mend.** Read in the lane, the measuring player drafting, 60 paired whole Hard runs (`lane-arms.sh`):
`widthPerFound` 0 won 37 of 60 and took Set a Prop on 15 of 15 offers, which bears out LN298's reading that a Prop is near
required. `widthPerFound` 4 had not finished its 60 runs after 42 minutes, where 0 took 10: a course a block wider for
every four found cards lays rows the turn search grows a card at a time, and its cost grows with the blocks. It was
stopped unread, so `widthPerFound` stays 0. The next read is the same arm on a machine with room, beside the search's
cost a turn; the first reading, on a copy of the lane (`snapA`), is not used.

**F13, LN190's floors.** Per road, as LN190 counted them and as this round changed them:
- cairn, lode: meet every floor (LN190).
- mason: meets the card floors; one keepsake short (LN190), none added.
- lamplight: one short wide, two keepsakes short (LN190), none added.
- quarry: one short wide (LN190); Frost Wedge adds a keepsake that pays its count.
- edge: 7 cards make or pay worked edges (Hone, Keld's Mark, Keld's Heirloom, the Anvil make; Temper, Draw the Edge,
  Edge on Edge pay) against 8: one short. Left so because the card bar made the makers the road's whole count this
  round, and its route is read (F1) before a card is added for a floor. The engine's own count (`content.core-share`)
  cannot read delve (ask A3-share-laid).

**F14, the counts.** The course declares the ore dug beyond the seam's own (`mechanics/course/counts.ts`, id `beyond`,
the lode's), beside the ore dug, so `content.count-twice` reads the two; it passes on the five counts in the lane.
`content.counts-explained` reads the new count as made by nothing, as it reads the Cairns (ask A3-share-laid). The noise toward the next mark stays as it
is: its work is a tell at the next turn's start and an arrival one or two turns later, which the counts reading says
itself it cannot see. Ask A3-counts-later (harness).

**F15, Counterweight's scale word.** `hitGuard` states that it grows with "course:Guard Wren has"
(`mechanics/course/scales.ts` `SCALES.guard`, `mechanics/course/ops/status.ts`), so the routes measure reads Counterweight
as a scaler.

**F16, Drive Home at seeds 2 to 12.** Read in the lane at the tool's seeds 1 to 12 (seed 1 in the routes measure,
2 to 12 by `drive-seeds.ts`): with two Heaped Cairns and a Cairn it clears the line at every seed, about three times over,
and those partners without it do not (0.61 to 0.67); where the search takes Spit on Your Hands as a partner it reads
"rides" (Spit clears the line by itself), and at seed 1 the filler reads it over the line ("pool-fed"): arranged at seven
seeds, "rides" at four. Table in section 3.

**F17, the caps list.** The four limits the list missed, each kept:
- Dig In: Guard stays to the next turn only. A Guard carried longer is a safe place to wait (LN154, LN291).
- Set Aside: two cards a play. It is no scaling source.
- Plumb Line: the card on block 1, a tier. A flat lift on one block; its peers that scale (Echo Stone, Tinker's Box,
  Night's Bargain) are rarer or cost noise.
- Double Hook: block 1 fires once more. As Plumb Line, and it rings at every Work.
No cap was added this round. The new growth is uncapped: Frost Wedge's Cracks, Deep Echo's climb and the lone foes' Rise.

**F18, the plan's words.** The comment on `cards: 101` says Hook is held out; `growth`'s fourth line says the lights
standing and the ore beyond the seam's own; promise 33 says the lights standing (`bible/rules.json` synced).

## 3. Measures

All on Hard unless a line says otherwise. Whole runs are the measuring player's (p4, the run policy, the hub lookahead,
the boss search: `harness/jobs/ladder.ts` `measuringRung`), dev seeds from 0, paired by seed.

**An open state ranked above the win (found on the way; LN291's root).** The fire census on this content had a T2 run
that never ended (Regular dev seed 1002124, on a copy of the lane): the Lake Serpent at 201 health behind a drystone
wall for a hundred turns, three Picks in hand, the player laying Shim and Braces. The sim's leaf bends an open state's
value under the win with the same health, but it read that win with the open state's own module worth
(`yard/packages/sim/src/eval.ts` `evaluate`). Much of the course's worth at an open leaf is the fight yet to come: there
it was 255 open against 31 won (Wren's Rise on hits to come, 121 of it; what stands). So shielding and building Rise ranked
at 351.9 and the win three Picks gave at 300.8, and the measuring player farmed at that state too. Mend, a contract member:
a module may state its `wonValue`, what a won leaf now would hold of its worth (`yard/packages/core/src/mechanic.ts`
`Mechanic.wonValue`, `mechWonValue`), and the leaf bends an open state under the win with that
(`yard/packages/sim/src/eval.ts`). The course's is the ore the run carries out, the ore dug and the pack's
(`mechanics/course/value.ts` `courseWonValue`); the noise's is nothing. A module that states none counts in full, as the
contract's X4c 7 asks. At the saved state the measuring player and a probing T2 now lay Chisel, Pick, Pick and win.
Tests: "where the census's T2 laid Shim and two Braces ..., the measuring player lays a row that fells it", "a won leaf is
worth more than the open leaf of the same turn with as much health" (fixture `test/fixtures/a3r2-serpent-farm.json`);
both fail without the course's `wonValue`. Two first mends were taken back: bending under the win with the module worth
held at nothing broke X4c 7's test, and capping the course's worth of the fight to come at the foes' worth flattened
ordinary rows (the first-minute budget-turn test and two probes-r9 tests). The lane's arms, synergies, decks by
kind and routes in this report were made under the first of these (the bend with the worth held at nothing), which moves
only states near a win as this one does; the routes lab's long fights rarely end in one. The fire census was made again
under the contract member (`run/lab/coverage.json`).

**LN167 R1's readings in the lane (F1).** Each road's route deck (`players/census.ts` `censusRoutes`: the best deck
less the starter's copies) added to the starter, no card taken after, 40 whole Hard runs (`lane-best.sh`,
`lane-best-*.json`):

| Route deck | Won | Turns at the Tor, the Mason, the King | Health lost there |
|---|---|---|---|
| the smith's (Temper, the Anvil and the makers) | 34 of 40 | 3.0, 2.8, 3.1 | 22.6, 24.4, 8.9 |
| the cairn's | 40 of 40 | 2.2, 2.3, 1.9 | 16.0, 14.6, 1.3 |
| the mason's | 40 of 40 | 3.8, 3.9, 4.0 | 0.0, 17.9, 0.0 |

The smith's wins no more often than the cairn's. The strength measure in the lane (`strength-lane/`): no card carries
the starter as dealt; at the tiers a run reaches (21 boards of 24 runs at act 2's boss) no card carries tier 2 or tier 4,
and Cairn carries tier 3 (+13.9 a fight, 1.7 times Read the Grain's +8.3; `bold.far-stronger` is advisory). Temper is in
no tier's top eight. The measuring player drafting (60 whole Hard runs, `lane-width0.json`) won 37 and took Temper on 1 of
58 offers; it took Raise the Fold on 51 of 52 and Set a Prop on 15 of 15, which the census reads.

**The routes measure on this content.** In the lane, every scaler, the starter's tier, Hard, 48 fights an arm, the line 2.5
(`lane-routes.sh`; written to `run/lab/routes.json` and `routes.md`; content `d366372f35629b86`):

| Route | Kind | Scalers and partners | With them | Partners without it |
|---|---|---|---|---|
| the mason's | arranged | Raise the Fold (Rampart x2, Turf Wall), Raise a Course, Buttress | 9.21 | 0.41 |
| the lamplight's | arranged | Light the Room (Moonstone, Mirror Stone, Glowworm Jar) | 46.08 | 0.57 |
| Every Weak Spot | arranged | Every Weak Spot (Sap, Moonstone) | 2.81 | 0.89 |
| the cairn's | read as fed by the pool | Drive Home (Heaped Cairn, Spit on Your Hands, Guide Stone), Capstone, Landslide | 28.10 | 9.34 |
| the lode's | self-starting | Struck Lode (kept, LN80), Burst the Vein beside it (12.31) | 31.76 | 6.76 |

`bold.routes` passes on three separate arranged routes. `bold.spike-proved` fails on Drive Home alone: hands of three
drawn at random from the pool take it over the line pooled, 2.65 [2.32, 2.91] against 2.50 (revise's reading: 1.66).
Theory: Drive Home counts the Cairns standing, and six of the pool's cards count as Cairns (Cairn, Waymark, Standing
Stone, Heaped Cairn as two, Guide Stone, Set the Foot), so a random hand of three holds one about a quarter of the time;
the turn search now lays two staying things together (F1), so those hands stand them. It is a band and a tuning item
(the check's own fix: a count only some of the pool's cards give), left to the band round. Temper reads dead at 2.41 with
the Anvil as its partner, where it read dead with none (0.83). Feather and Plug reads dead (ask A3-stress-arrivals). The
quarry's appliers ride the Wedge (14.1). The reading at the tier a run reaches was not made on this content.

**Drive Home at the tool's seeds (F16, LN63).** In the lane, Drive Home read alone with its partner search as
`bin/routes.ts` reads it, at each seed (`drive-seeds.ts`, `lane-drive-seeds.json`; seed 1 is the routes measure's):

| Seed | Verdict | Partners | With them | Partners without it |
|---|---|---|---|---|
| 1 | pool-fed | Heaped Cairn, Spit on Your Hands, Guide Stone | 28.10 | 9.34 |
| 2, 5, 6, 8, 9, 10, 12 | arranged | Heaped Cairn x2, Cairn | 7.55 to 8.39 | 0.61 to 0.67 |
| 3, 4, 7, 11 | rides | Heaped Cairn, Spit on Your Hands, Guide Stone | 27.42 to 29.43 | 8.69 to 9.52 |

Alone it reads 0.90 to 0.96 at every seed (the line is 2.5). Where the search takes Spit on Your Hands, the partners clear
the line without Drive Home (Spit alone carries the deck), so the word is "rides"; where it takes Cairns, "arranged". The
seed moves the word, not whether Cairns carry it. A copy of the lane read seeds 1 to 12 alike (arranged at nine).

**Unstated synergies (F6, LN245).** In the lane. Each set's cards are added to the starter together and each alone, on
the routes measure's fights (the three bosses and three elites), by the routes pilot. Synergy is the set's lift less the
sum of its cards' own lifts, in damage dealt a turn: on the fights as they stand ("as dealt", 48 fights), and on the
routes measure's long fights (every foe's health ten times, turns 7 to 9, 24 fights; "long"), with a 90% interval by
fight (`synergy.ts`; `lane-synergy-*.json`). No card's words name the other's part. Eighteen sets show, each with an
interval above 0 in at least one reading:

| Set | As dealt | Long | What joins them, named on no card |
|---|---|---|---|
| Wedge, Brittle Ground, Hail of Stones | +28.0 [+23.1, +32.9] | +208.4 [+185.1, +231.6] | Hail's two hits on every foe each crack a cracked foe further |
| Wedge, Brittle Ground, Sledge | +21.5 [+17.7, +25.3] | +147.8 [+134.0, +161.6] | Sledge's hit on every foe does it once |
| Wedge, Quarryman's Bar, Hail of Stones | +19.9 [+16.1, +23.7] | +144.4 [+131.0, +157.8] | as with Brittle Ground |
| Spit on Your Hands, Hail of Stones, Double Shift | +17.3 [+12.3, +22.3] | +50.8 [+22.7, +78.9] | Rise on every hit, and twice the hits |
| Spit on Your Hands, Cairn, Drive Home | +9.1 [+6.6, +11.7] | +59.8 [+46.0, +73.5] | Rise on each of Drive Home's hits |
| Spit on Your Hands, Hail of Stones | +6.2 [+4.0, +8.3] | +49.5 [+32.5, +66.6] | Rise on four hits a Work |
| Cairn, Double Shift, Hail of Stones | +5.8 [+3.3, +8.3] | +10.9 [+3.1, +18.7] | a Cairn fired twice lifts Hail twice |
| Sap, Spit on Your Hands | +3.8 [+1.7, +6.0] | +16.8 [+9.3, +24.4] | Undermined on hits that Rise lifts |
| Spit on Your Hands, Double Shift | +3.8 [+0.9, +6.7] | -14.6 [-19.3, -9.9] | Rise on twice the hits |
| Spit on Your Hands, Swing Through | +3.8 [+2.3, +5.3] | +15.2 [+9.3, +21.0] | Rise on a card fired twice |
| Cairn, Hail of Stones | +3.4 [+1.9, +4.9] | +6.7 [+3.5, +9.8] | a tier on hits on every foe |
| Double Shift, Cairn | +2.2 [+0.9, +3.4] | -0.8 [-1.7, +0.1] | a Cairn fired twice: two tiers |
| Guide Stone, Hail of Stones | +1.8 [+0.5, +3.1] | +7.1 [+3.9, +10.3] | a tier on hits on every foe |
| Hone, Hail of Stones | +1.6 [-0.1, +3.2] | +13.6 [+1.1, +26.1] | a tier kept on hits on every foe |
| Sap, Hail of Stones | +1.4 [+0.2, +2.6] | +1.5 [-1.7, +4.8] | Undermined on many hits |
| Heaped Cairn, Hail of Stones | +1.3 [+0.3, +2.3] | +0.4 [-1.9, +2.7] | a tier on hits on every foe |
| Swing Through, Mattock | +0.8 [+0.1, +1.6] | +0.3 [-1.7, +2.2] | a two-block card fired twice by a one-block card (LN239) |
| Cairn, Sledge | -0.1 [-1.4, +1.3] | +3.8 [+1.2, +6.3] | a tier on a hit on every foe |

LN239's own example, Swing Through with the Mattock, shows as dealt. The three Counterweight pairs (Brace, Dig In, Rampart)
are joined by a word both cards say, Guard, and do not show (Brace +0.6 [+0.0, +1.2] as dealt). Turf Wall with Topple
does not show. Spit on Your Hands alone lifts the long fights from 12.1 to 97.5 a turn, which is the bold critic's
`strength.times` item and not taken here. The same sets read on `snapB` came out within a few points of these. Whole-run
readings of the pairs are left (section 6).

**The winning runs' decks by kind (F6, LN235).** In the lane: the measuring player's 60 whole Hard runs, drafting as it
plays, dev seeds 0 to 59 (`decks-run.ts`, `lane-decks-*.json`, `kinds.ts`). Each deck's kind is the road whose cards it
holds most of past the starter, "mixed" where none holds three or two tie. 37 won, as the paired `widthPerFound` 0 arm
read.

| Kind | Share of the wins | Runs won of runs |
|---|---|---|
| mason | 38% | 14 of 15 |
| mixed | 27% | 10 of 29 |
| cairn | 14% | 5 of 5 |
| lode | 11% | 4 of 6 |
| lamplight | 8% | 3 of 4 |
| edge | 3% | 1 of 1 |
| quarry | 0% | 0 of 0 |

Six kinds win; the mason's is over a third of the wins, and Raise the Fold is in 36 of 60 decks (taken on 51 of 52
offers). No run built the quarry's deck.

**The first-pass probes behind F1 and F5** (scratch `temper-*.ts`, `stress-*.ts`, `pos2.ts`):
- Temper and the Anvil laid together, starter plus both on the Hall's first boss at ten times health: 0 of 128 hands
  before the pair seeds, 128 of 128 after; at the fights' own health 128 of 128 either way.
- In the routes lab's fights, Works whose hand held the card and laid it, with the woken foes scaled ten times as the lab
  has them, then at their own health: Feather and Plug 0 of 70, then 34 of 70; Burst the Vein 0 of 70, then 3 of 70;
  Temper (with the Anvil) 12 of 18, then 12 of 12.

## 4. Asks filed

| Id | To | What |
|---|---|---|
| `A3-stress-arrivals` | harness | The routes measure's stress scales the foes the noise wakes with the case's own, so a mark costs its pilot ten times what it costs in play and it lays no noisy card (F5, F1). `yard/packages/discover/src/shape.ts`. |
| `A3-counts-later` | harness | `content.counts-explained` reads a count's work on one step; the noise's mark bills a turn and two later (F14). `yard/packages/sim/src/counts.ts`. |
| `A3-art-frostwedge` | graphics | Frost Wedge's picture and brief (F7). |

The art handoff is written again (`run/art-handoff.json`, `run/art-handoff.md`): one key added,
`relic.delve_frostwedge`; none dropped or renamed.

## 5. Open, worst first

1. **`content.fire-census` (gate) fails** on 16 cards and Lucky Coin (F2). Cause: the run policy's per-card weights, a
   partial fit made at Temper's step 1 on older content; the two plain cards with a census reading pay. The refit is the
   mend and is not done (section 6). Thirteen of the cards are partners the fit prices alone (ask A3-fit-partner).
2. **`bold.spike-proved` (band)** fails on Drive Home, read as fed by the pool (2.65 [2.32, 2.91] against the line 2.50):
   a tuning item, with its theory in section 3. Temper reads dead with the Anvil at 2.41; Feather and Plug reads dead
   under the lab's stress (ask A3-stress-arrivals).
3. **`page.says-true` (gate)** fails on the fight page's Lift control, the client's (ask A3-lift-says, graphics).
4. **The client suite** is red on the round's content (asks A3-released-hash, A3-client-temper-bar, A3-client-rise-note;
   graphics). This round's content hash moves RELEASED again.
5. **`content.counts-explained` (band)**: the noise toward the next mark (ask A3-counts-later); the Cairns standing and
   the ore beyond the seam's own read made by nothing, since the reading's probes play no delve card (ask A3-share-laid).
   `content.count-twice` passes on the five counts.
6. **`content.core-share` (band)** reads every delve card as never playable on a probe (ask A3-share-laid).
7. **`balance.pool-seen` (band)**: the bench still names the same three cards (ask A3-bench-draw). The boss keepsakes are
   eleven.
8. **Raise the Fold is taken on 51 of 52 offers and Set a Prop on 15 of 15** by the measuring player (L34's always-picked
   cards; LN298). The census reads both; F12's mend is unread (below).
9. **Cairn carries tier 3** of the strength measure at the tiers a run reaches (1.7 times the next; `bold.far-stronger`,
   advisory).
10. **Hook** stays held out (ask A3-move-foe-event).
11. **The edge road** is one card short of LN190's floor (F13).

## 6. Done and left

**Done.** Every finding of the gate, F1 to F18, at its cause, with the tests named in section 2; an open state no longer
outranks the win (LN291's root); the fire census in the lane, written to `run/lab/coverage.json`; the routes measure in the lane, written to
`run/lab/routes.json` (`bold.routes` passes); the art handoff written
again; three asks filed. The delve suite, the sim's won-outranks-open test and the core, protocol and wiki tests pass
(2,357 tests in 184 files, 5 expected fails), and so does the sim's contract test; the whole sim and discover suites ran under the machine's load and had not finished at this report; two failures had
shown, both the lane's base's: discover's `idck-cause` and `cruise.soak` fail in the lane with this seat's core and sim
files put back as they were (and `cruise.soak` fails in the trunk's checkout too). The game, core, sim and
discover typecheck; `mechanic.contract`, `engine.text-from-data`,
`engine.player-text-words`, `content.card-words`, `content.owner-numbers`, `engine.promise-examples` and
`content.rare-pity` pass in the lane; the loop finder finds 0 loops.

**Left.**
- The run policy fitted again on this content (F1 (3), F2): the 40-run fit stood 41 minutes on one decision run; the
  20-run fit was made on a copy of the lane, which plays otherwise, so its table is not installed.
- `widthPerFound` 4 against 0 read whole (F12): the 4 arm was stopped at 42 minutes unread.
- The routes at the tier a run reaches (`--tier reached`): not read on this content.
- Whole-run readings of the eighteen synergies (LN245 asks a pair read in whole runs too).
- R13 (Mother Lode fills the seam at every Work): its reason was the Deep Echo loop, which is mended (F4), so it can be
  read again.
- F19 (`plan.scalesSaid` against the faces) is T4's.
