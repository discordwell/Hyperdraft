# A3 r1 p1: fixer

Seat `fixer`, stage A3 (the pool) of `delve`, round 1, part 1. Lane `yard-trunk-lanes/gameplay`, branch `yard/delve/A3`,
from the integrator's head `8750004aa`. The changes are uncommitted in the lane; the stage's end commits them. Notes:
`run/notes/A3-r1p1-fixer.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/fixer/`, which holds every log, run and
probe named below.

## 1. In short

- **Eleven defects are mended at their cause.** Each has a test that fails without its fix (section 2). Six were in the
  harness's players and tools inside the gameplay lane's paths: the census, the leaf and the turn search. Three were in
  the rules (the noise twice, Light the Room), one was a tuning step (Temper) and one a client look.
- **The fire census reads the game now.** It counted no laid card as played, and its searching player took no delve
  reward. With both mended, 22 cards are never played where all 102 were, and one keepsake never fires. Each is a card
  the fitted drafter weighs at or below a skip (section 3). The census's runs show no crash and no capped run.
- **Fights that never ended.** The King fell and his folk came on for ever, and a lake eel's wave waited on the eels the
  noise woke while they kept coming. The searching player honed a wall for 100 turns, sat 60 Works one noise short of a
  mark, and stacked Rise for 70 Works. Its search also ran out of memory on a wide course. Each is mended. On 500
  Regular runs of the census's player, stalls went from 39 to 4 and wins from 29 to 200.
- **Temper** now steps 1 a worked edge, the first step of LN167 R1. The refitted player weighs it +30 where it weighed
  +89, and Temper is no longer the top card. `bold.far-stronger` still reads Temper carrying the starter at tier 2:
  +34.0 a fight, 1.9 times Cairn, against the bound of 1.6 (was +40.5 and 2.2 times).
- **Light the Room** is no light now, so its copies no longer count each other. It reads only the lights a deck sets.
- **The run policy is fitted again** on the changed pool (LN166 (1)), in two rounds. 30 cards weigh more than a skip,
  where 14 did.
- **Loops at the head** (section 4). The delve suite, the sim's tests, the client and `tsc` pass; one test timed out
  under load and passes alone. Of the gate's checks
  run in the lane, these pass: `engine.text-from-data`, `engine.player-text-words`, `engine.promise-examples` (41),
  `content.owner-numbers`, `content.card-words`, `content.map-made`, `content.rare-pity`, `page.says-true` and
  `page.every-card-renders`. `content.fire-census` fails on the 23 things of section 3.

## 2. Defects mended, each with a test that fails without its fix

1. **The fire census read no delve card as played** (ask `A3-coverage-laid`). It counted a card the turn's end lays as
   spent, never as played, so it listed all 102 cards as never played, and its stale-census reading said it was "of
   other content". `packages/sim/src/coverage.ts` now counts a card the turn's end takes as played, as the pilot's job
   reads it (27bbb81bf). Test: `packages/sim/test/coverage.test.ts`, "counts a card the turn's end takes, and never
   played from the hand, as played".
2. **The census's searching player took no delve reward.** It drafted by the first game's table, which weighs no
   delve card. In 800 whole runs it laid no reward card. It now drafts by the game's own fitted policy, as the harness's
   jobs do (`censusT2`). Test: same file, "drafts by the run policy the game's pilot stage fitted, and the first game by
   the sim's own table".
3. **Light the Room started by itself through its own copies** (`bold.spike-proved`: alone 25.18 against the line's
   2.50). As a light, it counted itself and its copies. Three copies with the starter's Lampstone lifted a stone Pick to
   tier 10. It is no light now, and its count starts at the second light (`from` 2), so its numbers for one copy are as
   decided. Its words are 30 at tier 1: "Leaves its block after its Work. Every card after it gains a tier with two
   lights set this fight, 3 with three, 6 with four, and so on. Noise 1." Promise 33, the `light-room` example,
   `rules.json` and the client's look follow it. Test: `test/pool/lamplight.test.ts`, "copies of Light the Room do not
   count each other...".
4. **Temper's size** (LN138, LN145, LN167 R1): `temperPer` is now 1, so the steps are 1, 3 and 6. The 36 tests that
   pinned 2 a step are rewritten to the rule, and so are the three Temper examples. The rule's words say "a tier" for a
   step of one. No new test: this is a tuning step, and the rewritten examples hold it.
5. **The leaf paid a kept tier as a hit on any card.** The searching player honed a drystone wall at every Work and
   never struck. The wall's mend outgrew three wolves, and 38 of 500 Regular runs stalled 100 turns in one fight (dev
   seed 1000073). Only a card that hits is paid now (`value.ts` `hitsAFoe`). Test: `test/pool/leaf.test.ts`, "a tier
   kept on a card that takes no foe's health (a drystone wall) is paid no hit's step".
6. **A fight ran on for ever once its own foes fell.** The King fell and his folk came on, each a little heavier. The
   deck's spikes rang at every Work, and its Cracks felled each arrival a Work or two after it came, so the room never
   emptied (the measuring player's stall on dev seed 1000045, reproduced at `temperPer` 2). Now, while only the foes the
   noise woke stand, a mark wakes nothing, and what was told still comes. This is rule `noise.one-a-work`; the marks
   still count toward the act's count. Test: `test/noise.test.ts`, "with only an arrival standing, a dig of three marks
   and wakes nothing...".
7. **The leaf priced noise only at the mark.** A ring cost nothing until it passed a mark, and then a whole arrival. At
   the Great Tor, one noise short of a mark, the searching player laid Find the Grain on its one free block for 60 Works
   with a Pick in hand (dev seed 1003181). The noise heard toward the next mark now costs its share of what that mark
   would wake (`noise` `towardNext`). Test: `test/noise.test.ts`, "at the search's leaf, the noise heard toward the next
   mark costs its share...".
8. **The leaf priced Wren's Rise without bound.** With the King down and one of his folk left, the searching player
   laid Spit on Your Hands for 70 Works and never struck (dev seed 1000570). Rise is now worth no more than the foes'
   health it can take (`ops/status.ts` `statusAtLeaf`). Test: `test/pool/leaf.test.ts`, "Wren's Rise is worth the hits
   it adds, and none past the foes' health".
9. **The turn search ran out of memory on a wide course** (Regular dev seed 1002159: fifteen blocks, fifteen cards).
   It had two causes. First, it kept every leaf's whole fight state. It now keeps a small read of each leaf, plus the
   best one (`packages/sim/src/turn-search.ts` `LeafRead`). At ten blocks the heap was 412 MB and is 44 to 80 MB, with
   the same row chosen. Second, the course grows a row by swapping two cards as well as by adding one, so the growth
   walked the orders of fifteen cards until its set of payloads seen passed the engine's largest set ("Set maximum size
   exceeded"). One growth now stops at `GROW_MOST` (200,000) payloads; at ten blocks one growth scores about 40,000. At
   fifteen blocks the search ends in 19 s and 142 MB. Tests: `test/wide-course.soak.test.ts` runs the search in a child
   process at ten blocks in a 200 MB heap, and at fifteen blocks in 300 MB (`test/helpers/wide-leaf.ts`). The first
   fails on the search as it stood. The second ran into the set's limit on dev seed 1002159 and was not run without its
   fix, which takes hours to fail.
10. **A lake eel's wave held the dark awake.** The quiet rule of item 6 first counted a wave still to come as the
    fight's own. But a wave holds back while its kind stands up to its number (core rule 55), and the caves send that
    kind, so Out of the Lake's eel wave waited on the eels the noise woke while they kept coming. That fight ran 100
    turns on Regular dev seed 1003356. Only a foe of the fight's own that stands counts now; the wave comes in once the
    arrivals fall. Test: `test/noise.test.ts`, "a wave of the fight's own still to come does not keep the dark waking".
11. **The client drew Light the Room as a plain spike** once it was no light. It is told by what it reads now
    (`client/table.tsx`). Test: `client/test/fight.test.tsx`, "draws each built thing as itself...", which was red after
    item 3.

Also rewritten for item 7: `test/runs.test.ts`'s Read the Grain example of LN100. On T4 r4's seeds the noise's share
lets a Lampstone take block 1, because Read the Grain's lift of the Pick on the face digs one more ore and so makes one
more noise. The example is about the search's growth order, so it now runs on the pack without the noise's price at the
leaf (`GRAIN_PACK`). Its break still catches the rightward search.

## 3. The fire census (`run/lab/coverage.json`, the head as left)

3,000 encounters and 300 whole runs for each of random and greedy play, and 500 turn-search runs (200 won, 0 capped).
There were no problems, and one random-deck stalemate is listed apart, as the tool lists it. `content.fire-census` reads
23 faults, all `content.never-fired`, and no stale census.

**Cards never played (22).** In every case, no player chooses it: the fitted drafter weighs each one at or below a skip.
No card here has an effect that does nothing or that nothing calls. Each fires when laid, as its test in
`test/pool/` shows. The fit prices each card alone, so the reason splits by kind of card:

- **Partner cards, priced alone** (ask `A3-fit-partner`, LN166 (2)). These pay only beside the count they read or
  feed:
  - the Cairn road: Heaped Cairn, Set the Foot, Stand Behind the Stones, Read the Stones;
  - the walls: Gatepost, Rebuild, Staggered Stones, Get Behind the Wall;
  - the lights: Mirror Stone;
  - the lode: Burst the Vein, Follow the Vein, Hammer and Gad, Lucky Find;
  - the marks: Deep Echo;
  - Cracks: Feather and Plug, Split the Stone, Run the Crack, Hold the Split.
  Weights run from -7.9 to -17.7. Feather and Plug weighs 0 because no label offered it.
- **Plain cards, weak for their deck place** (`content.dud-census`). Sap (-11.8), Brace the Door (-9.8) and Crust of
  Bread (-6.8). The theory: one added card costs the deck about 14 points of runs won (LN95, LN104). Three Undermined on
  one foe, Guard for each foe standing and a heal do not buy that place back beside the starter's Brace and Pick. The
  dud census measures this, and their retune follows it (LN85).
- **Cave-In weighs 0**: no label offered it, since it is rare. `bold.far-stronger` already reads it as doing the
  starter's work when it is taken (section 5).

**Keepsake never fired (1): Lucky Coin.** It is the pack's only keepsake sold at the fence (Pedlar's Scale waits on its
ask). The fitted drafter weighs a keepsake bought at 0 (`buyRelic` 0) and gold at 0.02, so it never buys it. Whether
ten gold a fight is worth a purchase depends on gold having a use, which is A1's question (LN28).

## 4. Loops and checks at the head

- The delve suite and the sim's tests (`vitest --project game games/delve/test packages/sim/test`, scratch
  `suite-6.log`): 1682 pass, 1 fails, 2 expected fails and 3 todo. The one failure is `mechanic.contract` in the delve
  suite's `game.test.ts`, which timed out at 61 s with the whole suite running at a load of 50 to 115. Run again alone,
  it passes, as it did for the integrator.
- The client (`games/delve/client`, scratch `client-6.log`): 394 pass. `tsc` is clean for `packages/sim`,
  `games/delve`, its client and `tsconfig.test.json`, once a type in `runs.test.ts` was mended.
- `test/wide-course.soak.test.ts` (soak project): both cases pass.
- `packages/sim/test/runlog-read.test.ts` "a measured disagreement..." timed out at 60 s under the same load. Alone, it
  passes in 19 s both with and without this round's change to the search.
- The gate's checks run in the lane against the run folder: section 1. `page.look-alike` (advisory) was stopped
  unread after 27 minutes, so no browser or process outlives this seat.
- `pnpm game --game delve` (the whole loop) was not run here: the integrator runs it on the joined lane.

## 5. Measures

- **The census's player** (T2, dev seeds 0 to 499, Regular, scratch `t2-500*.json`):

  | Tree | Won | Stalled or capped |
  |---|---|---|
  | Items 3 and 4 on the integrator's head, its fitted policy | 29 | 39 |
  | + the kept tier (item 5) | 28 | 15 |
  | + the quiet noise (item 6) | 49 | 15 |
  | + the noise's share (item 7), 450 seeds; seeds 300 to 349 ran out of memory (item 9) | 59 of 450 | 12 of 450 |
  | + Rise (item 8), the search (item 9) and the refit | 192 | 5 |
  | + the wave (item 10): the head as left | 200 | 4 |

  The four left are all in Act 3 (dev seeds 1000675, 1000906, 1001340, 1002131). In the Menders' Yard
  (1000675), the player stands behind a wall and two Braces while holding a roots-metal Chisel. The theory is that the
  leaf prices Guard up to the foes' hits whatever the walls already take; it is not tested yet (open item 2).
- **The measuring player's two stalls** (p4 with the hub lookahead, Hard, the integrator's fitted policy). With items 3
  and 4, dev seed 1000108 won and dev seed 1000045 lost in Act 2. At `temperPer` 2, seed 1000045 reproduced the King's
  endless fight, and it still stalled with items 5 and 6 alone. A run with every fix was still going when this report was written (scratch
  `stall/old-6-all.log`).
- **Strength at the tiers a run reaches** (`run/lab/strength-tiers.md`, at the head with `temperPer` 1). At tier 2,
  Temper adds +34.0 a fight, 1.9 times Cairn (+17.5), against the bound of 1.6. At tiers 3 and 4, no card carries the
  raised starter. The theory: at tier 2 every edge of the starter is bluesilver and so worked, so Temper's count is the
  starter's own five edges and needs no arranging. Its step is not the main part: halving the step took the lift only
  from +40.5 to +34.0. The theory is not tested yet.
- **The fit** (`players/run-policy.json`, scratch `fit/`). Two rounds made 639 labels from 60 runs on dev seeds 5000
  to 5059 (lambda 3). Held out, it loses 10.0 health an act against 23.3 for the prior. Temper weighs +30 (was +89), and
  the top cards are Struck Lode +120.6, Gate Hurdle +56.1, Cairn +53.5 and Spit on Your Hands +51.1. 30 cards weigh more
  than a skip (was 14). The labels were made before items 7 to 10 landed.
- **Not read at the head:** the routes (`bold.routes`, `bold.spike-proved`), the strength measure at the starter's tier,
  the dud census, the growth measure, `players.wins-through` and `fights.every-fight-ends`. The gate makes each of them,
  since each is stale for the content.

## 6. Asks

- Answered: `A3-coverage-laid` (to harness). It is mended in the gameplay lane's sim, items 1 and 2.
- Filed: `A3-kept-verdict` (to harness). `bold.spike-proved` and `bold.far-stronger` fail Struck Lode, which the
  owner's kept verdict LN80 holds as built. The checks read no kept verdict.
- `T5-first-minute` and `T5-lightroom-want` were closed by the integrator. Light the Room's change (item 3) leaves the
  lamplight best deck's count as decided for one copy. Its whole-run reading of 72 of 100 was made with copies that
  counted each other, so it is read again by the routes and the census at the gate.
- Still waited on: `A3-fit-partner` (section 3), `T3-routes-tier` (Temper read at the starter's tier), `A1-loops-blind`,
  and `A3-arrivals-long` (to A4). Item 6 ends a fight once only the noise's arrivals stand. How large arrivals grow in a
  long fight is still A4's.

## 7. Open, worst first

1. `content.fire-census` (gate): 22 cards and Lucky Coin are never fired in whole runs, because no player chooses them
   (section 3). 18 of the cards wait on `A3-fit-partner`. Sap, Brace the Door and Crust of Bread are retunes for the dud
   census to measure. Lucky Coin needs gold to have a use.
2. Four Act 3 fights still stall for the census's player (section 5). One theory about Guard's price is untested.
   Whether a player five times as wide ends them is `fights.every-fight-ends`'s reading, which the gate makes.
3. `bold.far-stronger` (band): Temper carries the starter at tier 2, 1.9 times Cairn. LN167 R1's next arms, in its
   order, are `temperSet` "fewer", then `temperCopies` "largest". The theory points to the count instead:
   `temperBar` "place" makes an edge worked only at the place's metal, so a raised starter is not worked for free.
4. `bold.far-stronger` (band): Cave-In does the starter's work (+21.1 against 18). Its 5M hits every foe and fells most
   of an Act 1 pack in one play.
5. `bold.far-stronger` and `bold.spike-proved` (band): Struck Lode self-starts and does the work, and LN80 keeps it as
   built (ask `A3-kept-verdict`).
6. `bold.spike-proved` (band): Run the Crack is pool-fed (2.51 against 2.50).
7. `bold.routes` (band): one separate route at the integrator's reading. After item 3, Light the Room no longer
   self-starts, which was one cause of the merge; the routes have not been read again.
8. Eighteen scalers read dead at the integrator's head (its section 4).
9. LN190's short floors (the integrator's section 6).
10. `page.look-alike` (advisory): lights that keep their block wear the Lampstone's lamp (the integrator's item 9).

## 8. Left

- The routes, the strength measure, the dud census, the growth measure, `players.wins-through` and
  `fights.every-fight-ends` at the head: the gate makes them (section 5).
- The measuring player's seed 1000045 at `temperPer` 2 with every fix: stopped unread after 51 minutes (scratch
  `stall/old-6-all.log`). The census's player on dev seeds 300 to 349 with the integrator's policy hit the set limit of
  item 9 before the growth budget landed (scratch `oom/c300b.log`). Neither has been run again since.
- The turn search is slow on a wide course: one census run at fifteen blocks took 850 s (item 9 mends its memory, not
  its time).
- LN63's Drive Home at routes seeds 2 to 12, and the lab's bold-critic pass (the integrator's left).
- LN136, LN137, LN143 and LN144: the Cairn route's decisions late in a run. Nothing here changed that route.
- LN140 and LN141: Raise the Fold measured in the decks built for it. Its numbers did not move.
- The noise's share (item 7) and the Rise bound (item 8) change how the measuring player plays, so every number read
  before them (A2's, the integrator's) is read again at the gate.

## 9. Decisions

They are in the result's `decisions`.

## 10. Late notes

146 rows (LN1 to LN191) at the last read, with none added while this seat worked. The result lists every row.
