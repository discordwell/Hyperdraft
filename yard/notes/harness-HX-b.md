# Harness unit HX, builder B: content, rules and measures

You want to one-shot these games, and what a check passes must be right. Against the gaps given to builder B, the harness
now:

1. Names a measure's chunk stuck only against chunks it played whole, never against the cache's, and never under a
   minute; a warm cache's one cold chunk runs on unnamed (gap 3, ask T5-fence-from-cache).
2. Measures what a run shows of its pool, by rarity and relic kind, beside Slay the Spire's numbers held as data, and
   holds A3 and A6 to it: a player must not be able to count on a given uncommon, rare, relic or boss relic (gap 5).
3. Reads whether one early pick carries the rest of a run (gap 6): the planted Temper-like card is named, an equally
   strong card is not.
4. Stops the measuring player ending a turn with nothing played because every losing line tied (gap 8).
5. Gives builder A a cache that names no checkout, a merge by key, and a cache for the boss reading (gap 2).
6. Answers 22 asks of four games, each mended for every game with a test that was red before (or, for the nine rows,
   bound to the check that now holds them).

The first game's records did not move: its trace gate read 101 items, 0 differ, identical, and its text digest test passed among the fast tests.

---

## For the maintainer

Branch `yard-hx-b`. Notes, with each theory written before its run: `yard/notes/harness-HX-b.notes.md`. The commands
that close the asks, from `yard/` on the trunk after the merge: `yard/notes/harness-HX-b.commands.sh`. Every suite and
measure ran on the second machine (seats `hx-b*` under its build folder), at most three workers.

### What was built, item by item

| Item | What | Commits (first to last) |
|---|---|---|
| 1, the fence | sim `progress.ts`: the fence over chunks played whole by this process; a cached chunk, or a lab chunk that played only what the cache lacked, is done and untimed; `STUCK_LEAST_S` 60 and `STOP_LEAST_S` 600 floors; with fewer than 3 played no fence, nothing stopped, named stuck past `UNFENCED_S` (1 h). Tests `packages/discover/test/fence-cache.test.ts` (6, red on `9aaef01af`), `stuck-chunk.test.ts` keeps the relative rule with the floors at 0 | `9aaef01af` (red), `8b61676ed` |
| 2, the pool census | `packages/discover/src/pool-seen.ts` (`playSeenRun`, `readSeen`, named slots, `drawChance`, `poolFor`), `pool-seen-report.ts`, `bin/pool-seen.ts` (`pnpm discover:pool-seen`); `harness/targets.ts` `pool.count-on` (band), `pool.seen` (advisory), LIMITS `pool.count-on-line` 0.67†, `pool-seen.runs` 300, `pool-seen.floor` 0.3, `pool-seen.fight-turns` 60, and `POOL_REFERENCE` (Slay the Spire, with its source); checks `balance.pool-seen` (band, A3 A6) and `content.pool-seen-census` (advisory, T5 F3); plant `balance.pool-counted-on`; rows LN332, LN333, LN334, LN335, LN340, LN233, LN234, LN235 bound. Tests `packages/discover/test/pool-seen.test.ts`, `harness/test/pool-seen.test.ts` | `00e522d1e`, `f269205ff`, `391716f79`, `86173ccb5`, `173ca7ec8`, `6fe1b268b`, `9fe1bf185`, `9f008cafe` |
| 3, no cruise | census `ArmAgg.cost`, `costFights` (each fight's cost by its place in the run); `packages/discover/src/cruise.ts` (`readCruise`: a pick's later-over-early cost against the starter's on the same seeds); `balance.no-cruise` (band, T5 A3 A6; LN296); LIMITS `cruise.wins-line` 0.75†, `cruise.cost-share` 0.33†, `cruise.early-fights` 3, `cruise.least-late-fights` 30; plant `balance.pick-carries-run`; fixture `packages/discover/test/fixtures/cruise.ts`. Tests `harness/test/no-cruise.test.ts`, `packages/discover/test/cruise.soak.test.ts` | `5183b717c`, `560a7889b`, `3f617c034`, `ea04345d3`, `1ed77d71d` |
| 4, the empty turn | sim `turn-search.ts leafValue`: under the probes switch a losing leaf is valued by the health it would have needed. Test `packages/sim/test/loss-plateau-tree.test.ts` (red then green) | `304de240a` (red), `bdc9b5983` |
| 5, the second machine | discover `cache.ts` `portable` keys, `mergeCache`, `sameCache`, `bin/cache.ts`; `bin/boss.ts` keeps `boss-cache/`. Test `packages/discover/test/cache-portable.test.ts` | `81c2ace89` |

### The pool census, read

Theory first (notes, 05:15), then 300 Hard runs (150 for the live games) by the greedy rung on the trunk's games after
the join, carried at 0.3 of the top. C / U / R is the chance a given card is shown in a run; R and B for relics.

| Game (trunk, after the join) | Pool C / U / R | Chance C / U / R | By the end of Act 1 | Relics | Named slots | The band at A3 |
|---|---|---|---|---|---|---|
| Slay the Spire (POOL_REFERENCE) | 18-20 / 33-36 / 16-19 | 92-94% / 62-65% / 44-50% | 58-62% / 28-30% / 22-26% | 15% / 27% | none | (the reference) |
| Her Mark (6 runs; the hand measure's 300) | 30 / 55 / 15 | 84 / 49 / 62% (84 / 49 / 63%) | | 42 / 53% (45 / 54%) | none | passes |
| The King Below (delve) | 11 / 7 / 4 | 89 / 88 / 96% | 48 / 52 / 78% | none | opening 100%, Bench 67% | fails U (a pool of 14 would do), R (8), the opening |
| The Last Train | 10 / 14 / 4 | 93 / 69 / 97% | 67 / 38 / 80% | 45% | none | fails U (15), R (9) |
| Everybody Back In (beast) | 18 / 22 / 9 | 62 / 35 / 16% | (one act) | 26% | opening relics 100% | fails the opening slot alone |
| Mothlight (outside the stages) | 8 / 7 / 4 | 96 / 91 / 98% | 62 / 55 / 83% | 71 / 100% | opening lanterns 100% | fails U, R, relics, boss relics, the slot |
| Only Skating | 2 / 1 / 0 | (no mechanic on the trunk: one fight) | | | | not read |

Where the hand measure and I were wrong: my theory held on the four games with a pack (delve, last-train, beast, Her Mark) within a point or two. The hand measure counted the named slots in its draw; read apart, delve's drawn uncommons and rares fall a point or two (89 / 88 / 96 against 90 / 89 / 98) and beast's relics from 41% to 26%. I was wrong twice on the way, each mended with a test: a boss's offers were named by its map stop ("stop:last"), and a relic only a slot ever shows sat in its group's pool at 0%, which read Mothlight's relics at 62% (71% mended). The played chance and the even draw part only where a small pool is shown several at once (rares of 4: 96-97% played against 90-92% plain, 97% when each choice draws its cards different), which the report says beside the number.

The band and its class. A band, not a gate and not an advisory: LN332, LN335 and LN340 are kept complaints naming a state
that can fail, and LN334 (loose) gives the line's rule; the owner gave no number, so the line is a proposal
(`pool.count-on-line` 0.67†, two runs in three: the reference's uncommons and rares sit under it, its commons over it).
Pool size against the reference is a reading with a line (the pool the offers would need), never a cap. A run offered
the same card twice is read, never a fault: the reference shows each common two and a half times a run, and the rows'
words are "again and again"; the repeats follow from the same offers against the same pool the chance reads. Commons
are read only. A named slot (a source showing the same stated list every run: delve's opening, its Bench) is read apart
and fails where it shows in more runs than the line.

What each live game reads: delve, at A3 now, meets the band at its next gate and fails it on the trunk's pool (its pool lane's 96 cards read 42 / 33 / 43% by the hand measure, which passes, but its opening slot still fails until the opening draws); last-train and beast read the census at T5 as advisory (it lists, fails nothing) and meet the band at A3; only-skating is read once it has a pack; no game is stranded at a stage it has passed: the band runs at A3 and A6 alone, which no live game has passed.

### Temper, read

Theory first (notes, 06:20): Temper named, Drive Home and Raise the Fold not. Read on the box by the census of the three
opening cards (delve on the trunk after the join, the strongest player, 100 Hard runs an arm, read from its cached plain
arms when its extra arms were still running): each card is taken first and no card after it.

| Arm | Runs won | A fight's cost, first 3 / after | Later over first | Against the starter's climb | Carries |
|---|---|---|---|---|---|
| The starter alone | 0 of 100 | 13% / 50% | 3.89 | 1 | |
| Temper | 95 of 100 | 13% / 14% | 1.09 | 0.28 | **yes** |
| Drive Home | 0 of 100 | 15% / 65% | 4.43 | 1.14 | no |
| Raise the Fold | 0 of 100 | 7% / 56% | 8.28 | 2.13 | no |

So the reading says what the owner said of Temper (BRIEF 5.40, "the first couple of fights are hard if you pick Temper and
then it's just cruising"): taken first, with no card after it, it wins 95 Hard runs of 100 where the starter and the two
other opening cards win none, and its fights stay as cheap as its first three while the starter's grow nearly four
times dearer. `balance.no-cruise` fails it at delve's A3 gate; the fault's fix keeps it strong and asks for something
to decide after it comes online.

### Each ask, by id

Each ask's commits: T4-counts-reading and T4-counts-payers `41ccd6d19` (red), `2cb295715`, `183b2aefd`; T3-hub-refuse
`9aa851dbd`, `02319196b`; T4-l62-probe-heat `6e3abce33`; T5-run-blind `966e214f2`; T5-wait-boss-tier `37d0421bc`;
T4-fell-to-win `c44851520`; T3-fixture `d3fea1119`, `e1a96f42d`, `bae64de28`; T3-drawn-this-turn `58f649f8b`, `86fc88137`;
the stage texts T5 and A3 `ca7b36cce`, `a7309e4d0`.

**Answered (22).** beast: T5-fence-from-cache, T5-end-turn-full-hand, T5-run-blind (the harness's half), T5-wait-boss-tier.
delve: A3-no-cruise, A3-pool-seen-census, LN332-, LN333-, LN334-, LN335-, LN340-, LN233-, LN234-, LN235-, LN296-holder.
last-train: T4-counts-reading, T4-l62-probe-heat, T4-fell-to-win, T3-drawn-this-turn. only-skating: T4-counts-payers,
T3-hub-refuse, T3-fixture. Each in one sentence:

- **T5-fence-from-cache**: the fence is drawn over chunks this process played whole, with floors of a minute and ten, and
  none until three are played.
- **T5-end-turn-full-hand**: every losing leaf tied at -1000 and the stable sort kept ending the turn; a losing leaf is now
  valued by the health it would have needed (beast, 60 runs: empty turns with plays 28 to 4, beaten 1 to 0).
- **T5-run-blind**: core `Mechanic.cardWorth` prices a play of a module's card and the run policy weighs it;
  `players.growth-use` is untrusted with no reading; the game's prices are its gameplay lane's.
- **T5-wait-boss-tier**: a boss the plain runs reach too seldom is fought from each act's start, as the lab reads elites.
- **A3-no-cruise**: `balance.no-cruise` reads each card taken first with nothing after it against the starter's climb.
- **A3-pool-seen-census** and the eight holder rows: `pnpm discover:pool-seen`, read by the census at T5 and F3 and the band
  at A3 and A6.
- **LN296-holder**: held by `balance.no-cruise`.
- **T4-counts-reading**: a count is read again with its makers and payers whenever no card raised it, it stood seldom or
  showed too little, whatever the turn did; a boss's own count declares `CountDef.standsIn` and is listed apart; the ruling
  on a move past the next turn's start is in the check's header.
- **T4-counts-payers**: the same re-read rule.
- **T4-l62-probe-heat**: the contract's probe walks two runs with the defining counts raised above their start.
- **T4-fell-to-win**: the contract page names `fellToWin` and the check holds it to a function (the shell's goal line is C's).
- **T3-drawn-this-turn**: core `hooks.cardDrawn(es, s, card)` as each card is drawn; a module counts from `afterDraw`.
- **T3-hub-refuse**: core `HubActs.leave`; the run policy takes a leavable offer only at a worth above 0, the lookahead
  weighs each against leaving it.
- **T3-fixture**: T3's draft text gives every seat one population (the story's cases, dev and confirm seeds from 0, one
  run count).

**Not the harness's, or left open with why.** LN323 and LN324 (only-skating) stay pending: they ask for a reading of
take-all against judging arms, which needs a run measure with arms not built here. LN136, LN137 (delve), LN223, LN224
(last-train) stay pending: `balance.no-cruise` reads an early pick that carries a run; those rows ask about a route's
late decisions, decisions under a running engine, and an engine that is wanted when late and earned.

**Not answered, builder B's plan rows** (each left as the plan has it): A3-scaler-as-run-plays, LN138, LN139, LN146,
LN147, LN295, LN297, T1-train-growth-reading, A1-route-carry, A3-fit-partner, T5-census-smith, A3-relic-words, HW-NH2,
T3-refill-line, T7-pen-source, T3-hub-at-stop, T2-trouble-mark, T2-party-mark, T4-follow-marks, T2-herd-count,
T2-scene-stop, T2-tip, T3-cans, T4-pick-shown, T3-line-goal, LN214, LN215, LN218, LN262, LN263, T4-nan-order,
A3-run-keepsakes, A3-bench-keepsakes, LN140, LN141, LN237, LN238, LN298, HV-NH4, HU-NH9c, T4-map-act-leads,
A3-offer-lean, L26, B5.14-office.

### For the checker: lines in other builders' files

- **Builder A, `harness/jobs/gate.ts`**: `MeasureId` gains `"pool-seen"`; `MEASURE_ORDER` puts it after `"census"`;
  `GATE_MEASURES` gains `"balance.pool-seen": ["pool-seen"]`, `"content.pool-seen-census": ["pool-seen"]` and
  `"balance.no-cruise": ["player-cause", "census"]`; `gateJobSpec`'s `made` gains `"pool-seen": () => lab.get("pool-seen") ?? null`.
- **Builder A, `harness/jobs/T5.job.ts labChunks`**: the tool list becomes `["census", "growth", "boss", "pool-seen"]`.
  Until both land, each check makes its measure in line (`readOrMake`), slowly.
- **Builder A, the second machine**: use `mergeCache(dir, rows).added`; tiers keeps `strength-tiers-cache/` beside its
  out, boss now `boss-cache/`, pool-seen `pool-seen-cache/`; every lab cache goes cold once at this unit's merge (the
  salts hold the players' hash, which reads `packages/sim/src`, and this unit changes the sim).
- **Builder C**: the shell's fight goal line names `EncounterView.fellToWin` (T4-fell-to-win's screen half).
- **`yard/package.json`** (no builder's): one script line, `"discover:pool-seen"`, added here.
- **`docs/yard/harness/X4-contract.md`** (no builder's): "Acts between fights" names `hub.leave`, and a section "What HX-b
  added" lists `fellToWin`, `cardWorth`, `hub.leave`, `CountDef.standsIn`; `hooks.cardDrawn` is in core's own doc comment.

### Suites at the head, on the second machine

On the second machine, under a load of 3 to 20 shared with the other builders; a test that reads a picture's pixels or
needs Python's picture library cannot run there (the art checks, the art and audio tools, `research.test.ts`, the
stop page's composed screens, the screen and page checks that read frames).

- **The first game's trace gate** (`node packages/sim/bin/trace.ts --workers 2`, at `e3e25bd0c`; the commits after it touch
  no play but a guard for a game with no modules): **101 items, 0 differ, identical** (5,932 s). Nothing under
  `games/four-dollars`, `packages/content-noir` or `packages/client` changed.
- **`pnpm typecheck`**: 45 projects clean.
- **`pnpm yard ledger check`**: ok.
- **`harness/test`**: 84 of 85 files, 599 of 606 tests; the one file is `research.test.ts` (Python's picture library),
  which fails the same way on the trunk there.
- **`harness/test/dryrun`**: 5 of 5 files, 43 of 43 tests (`YARD_WORKER_MD` pointed at a copy of the worker file).
- **`harness/brief/test`**: 7 of 7 run files at the head, after mends of my stage texts (a restated number; A3, T3's draft and T5 each kept within a page).
- **`harness/intake/test`**: 18 of 19 files; the one is `stop/test/story.test.ts` (the art run's pictures), failing the
  same way on the trunk there.
- **`pnpm game --game four-dollars --workers 2`**: its type checks, ledger, wiki and play-server steps ok; the fast tests
  5,941 passed and 32 failed under a load near 20: the core rule tests that draw on a game with no modules (my draw
  hook; mended at `86fc88137`, the three files pass alone), the picture tests, and timeouts that pass alone at the head
  (`harness-books.test.ts` 6 of 6) or time out the same on the trunk there (`runlog-read.test.ts`, 91 s against its
  60 s on both); `checks/screen/test/registry.test.ts`'s `afterAll` after a timed-out `beforeAll` is ask
  HX-registry-afterall-hides-timeout (builders A and C).
- **The fixtures**: the fixture games' own tests at the merged head (`games/stub`, `stub-map`, `stub-frame`, `probe`): 6
  of 6 files, 28 tests. `pnpm game --game stub` ran at `9f008cafe` until its fast tests, its failing steps the
  picture-bound ones and the stage-text page lengths mended since; I stopped it there and did not run `pnpm game` for
  `stub-map` and `stub-frame`: their fast tests are the gameplay packages' same 6,000, run above.
- **At the merged head** (`8c4b48ef8`, the trunk of 2026-12-14T05:58 brought core and sim changes): typecheck 45 clean,
  the ledger ok, and the unit's 15 test files (108 tests) pass.

### What each live game meets at its next stage (one sentence each)

- **delve (A3)**: `balance.pool-seen` fails its pool and its opening slot until the pool lane's wider pool lands and the
  opening draws, and `balance.no-cruise` reads Temper as above.
- **beast (T5)**: its gate reads `balance.no-cruise` and the pool census (advisory), its measuring player stops ending
  turns on a tie, and its gameplay lane gives `cardWorth` for its cage and dare cards so the policy sees them.
- **last-train (T5)**: free flatcars are read with Cut Loose in the deck, its boss count declares `standsIn`, and the
  pool census reads its four rares as counted on (advisory now, a fault at A3).
- **only-skating (T4 round 2, then T5)**: its gifts module sets `hub: { ..., leave: {} }` (with a `worth` if it wants the
  cheap policy to take some), and Hold and Held are read with their grabs and Hang On.
- **The first game**: nothing it plays moved (above).

### Not built

Read-in-the-boss-fight for a boss's own count (listed apart instead); a check for LN323 and LN324; a relic shown once
being gone for the run (the reference's rule) as a game's switch; named slots found by position inside an offer (Her
Mark's elite choice leads with a power); the cruise reading's per-turn "choice that matters"; the plan's other B rows
listed above.
