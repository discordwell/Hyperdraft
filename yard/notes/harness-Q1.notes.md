# Q1: the lab's limits lifted (working notes, append-only)

Unit Q1 of `docs/yard/harness/BUILD.md` section 3; `DESIGN.md` 4.2 items 1 to 6.
Paths: `packages/discover/src/**` except `pool.ts`, `packages/discover/bin/**`,
`packages/discover/test/**`, `packages/content-probe/test/**`.

## 2026-12-07 start

- No `notes/owner-late-notes.md` at start.
- Read BUILD.md 0 and Q1, DESIGN.md 2.5, 4.1 to 4.4, the checker's report
  (`notes/discover-verify.md`), the builder's notes and the noir Act 1 report.
- Base: trunk e0d213af. `vitest --project game packages/discover/test`: 6 files, 49 tests pass;
  `tsc -p packages/discover` clean.
- Costs measured here (one thread, machine load about 9): plant game t2 68 ms a fight, the rollout
  pilot (c3, 4 rollouts) 677 ms; probe game t2 38 ms, c3 657 ms.
- Noir act 1 bosses read from the act's own definition: the_roofs, sorkins_vault (variants),
  the_ledger_cage (fallback).

## Plan (2026-12-07)

| Item | Change |
|---|---|
| 1 | Budget in fights an arm (48 working, 64 held-out); shuffles derived from the gauntlet's size. `bin/discover.ts --seeds 1,2` by default; `src/pass.ts` keys claims across seeds; one seed prints "one run, not a finding". |
| 2 | `copyCurves`: each card at 1, 2 and 3 copies; marginal value of each copy. The search adds by the next copy's marginal value (looking ahead over the copies read), its seeds are built greedily by it, and the default bounds allow the copies read. New claim kind `copies`: the last copy read is worth more than the first (a sign claim on the contrast). |
| 3 | `Config.second` (default the rollout pilot): every lab claim that holds on held-out fights is read again by it on fights of its own; it must hold there too. Spend claims are tested as the claim says (spent above zero and above the play), not by the spent text's sign alone. Proof: a fixture game whose first pilot never plays one card. |
| 4 | Peer claims (card-high, upgrade, relic-high, pair) carry a bar: the peers' median plus 3 robust SDs on the working fights. The held-out reading must reach it. |
| 5 | `gauntletOf`: every boss of the act (from the act definition) plus the `deathFights` cases where the reference dies most, from a harvest on fixed seeds, so the same at every seed. |
| 6 | The search measures each build's HP share, damage a turn and turns. When the best build keeps 90% or more of the HP it entered with, the search is `blind` and ranks builds at that ceiling by damage a turn, then turns to win. |
| bill | `src/bill.ts`: arms, fights, seeds, thread-hours from measured costs, printed before a pass; `--bill` prints it only. Search stages read the top claims only (`searchCards`). |

## 2026-12-07: built

- `src/claims.ts` (new): a reading's verdict (holds, open, fails) by side and, for "far more than its
  peers", by size against a bar; the spend claim tested as it says (spent text above zero and above the
  play). Before, the held-out reading of a spend claim tested only the spent text's sign: a fault, now
  with a test (`claims.test.ts`).
- `src/stages.ts`: `copyCurves` (1 to 3 copies), `riseAt`, `nextCopy`; summaries carry damage a turn
  and the HP share kept; stage functions take arm options (fights and pilot).
- `src/search.ts`: the table is the worth of each copy; `byNextCopy` seeds; `rankBuilds`, `atCeiling`,
  `CEILING = 0.9`; `searchBuilds` returns `{ builds, blind }`.
- `src/runs.ts`: `bossesOf`, `gauntletOf`; bounds hold at least the copies the lab reads.
- `src/discover.ts`: the budget in fights an arm; `Config.pilot` and `Config.second`; claims read again
  for size, then by the second pilot; the copies claim; `gauntletFor` on fixed seeds; the search on the
  top claims (`searchCards`, `searchRelics`); blind ranking through to the best build.
- `src/pass.ts`, `src/bill.ts` (new); `bin/discover.ts` (seeds 1,2 by default, the bill first,
  `--bill`), `bin/pass.ts` (new).
- Tests: `claims.test.ts` (size, spend), `gauntlet.test.ts`, `search-limits.test.ts`, `pass.test.ts`
  (fast); `habit.soak.test.ts` with `test/fixtures/habit.ts`; probe soak's two `it.fails` turned to `it`.

## Proofs run (2 workers)

- Item 3, the planted habit: `habit.soak.test.ts` passed, 3 of 3, 298 s wall, 554 s user. The habit's
  spend claim held on its pilot's held-out fights and was dropped by the rollout pilot; the planted
  spend card held by both.
- Item 2, the three-copy card: `probe.soak.test.ts` (probe game 1) passed, 9 of 9, 743 s wall, 1,463 s
  user. Both former `it.fails` ("finds the card that pays only at three copies", with fights given and
  with whole runs) now pass as `it`; every card is read at one to three copies; the pair, the trap and
  the day off hold as before.
- `pnpm discover:probe --seeds 1,2,3,4 --mode lab --workers 2` (out in `packages/discover/out/q1-probe`,
  not in git), first with the copies claim read as "copy 3 against copy 1": the three-copy card found
  at probe games 1, 3 and 4, missed at 2 (by copy +5.2 / +6.9 / +14.4: a first copy already worth +5,
  so copy 3 against copy 1 did not clear zero). 16 min.
- Changed the claim to what the card does: copy 3 against copy 2 (x3 - 2 x2 + x1, fight by fight),
  flagged when its working reading leans that way by one standard error and the last copy beats the
  first, decided on held-out fights (doubled while open) and by the second pilot. Rerun from the cache:
  found at all four, each held by both pilots: probe 1 +10.1 [3.9, 16.2] held-out, +15.3 second;
  probe 2 +3.8 [0.5, 7.1], +6.3; probe 3 +11.3 [6.1, 16.5], +7.6; probe 4 +16.3 [9.6, 23.1], +9.8.
  One other card flagged at probe 3 failed on held-out (+0.4 [-1.1, 1.8] on 256 fights). The pair found
  4 of 4; the trap never called good. 2 min 20 s (mostly read from the cache).
- Item 5, noir Act 1 Hard (trunk content, not the retune): `pnpm discover --game @yard/content-noir#noir
  --hard --seeds 1,2 --workers 2 --gauntlet` (5 min 41 s; 200 runs on the gauntlet's own seeds, played
  at each seed's folder):
  seed 1: coffee_in_the_jungle_act1@70, sorkin_writes_everything_down@65, sorkins_vault@49,
  the_ledger_cage@50, the_roofs@38, twelve_dollars_and_a_watch@65
  seed 2: the same six at the same HP. The ledger cage is in it at both seeds, with the act's two other
  bosses and the three cases where those runs died most.

## The bill for the whole pass on the first game (printed before it runs; not run)

`pnpm discover --game @yard/content-noir#noir --hard --budget full --seeds 1,2 --workers 2 --bill
--out packages/discover/out/noir-act1-hard-pass` (12 s; costs measured here, load about 7):

The bill: 2 seeds, 6 fights in the gauntlet; 22 thread-hours a seed, 45 for the pass: about 22 hours on 2 workers (estimate).

| stage | arms | an arm | fights or runs | s each | thread-hours a seed |
|---|---|---|---|---|---|
| reference runs: the shell's and bounds', and the gauntlet's on seeds of their own | 2 | 200 runs | 400 runs | 1.00 | 0.11 |
| forced whole runs (each kind on and never) | 30 | 60 runs | 1800 runs | 1.00 | 0.50 |
| forced runs' later value | 1860 | 3 fights | 5580 fights | 0.31 | 0.48 |
| the shell (the reference's builds read) | 14 | 48 fights | 672 fights | 0.31 | 0.06 |
| card values at 1 to 3 copies | 300 | 48 fights | 14400 fights | 0.31 | 1.24 |
| upgrades | 109 | 48 fights | 5232 fights | 0.31 | 0.45 |
| uses (play, spent text, marks switched off) | 55 | 48 fights | 2640 fights | 0.31 | 0.23 |
| pairs, first look | 276 | 18 fights | 4968 fights | 0.31 | 0.43 |
| pairs, kept | 40 | 48 fights | 1920 fights | 0.31 | 0.16 |
| relics in the shell | 56 | 48 fights | 2688 fights | 0.31 | 0.23 |
| claims in the shell read again (10 assumed) | 30 | 66 fights | 1980 fights | 0.31 | 0.17 |
| the second pilot on held claims (5 assumed) | 13 | 48 fights | 600 fights | 2.82 | 0.47 |
| build search, full looks | 77 | 48 fights | 3696 fights | 0.93 | 0.95 |
| build search, first looks | 192 | 18 fights | 3456 fights | 0.93 | 0.89 |
| best builds read on held-out fights | 6 | 66 fights | 396 fights | 0.93 | 0.10 |
| the horizon: mechanics as they stand and under stress | 44 | 48 fights | 2112 fights | 0.46 | 0.27 |
| the horizon: search under stress | 36 | 48 fights | 1744 fights | 1.39 | 0.67 |
| the horizon: search under stress, first looks | 64 | 18 fights | 1152 fights | 1.39 | 0.44 |
| the horizon: builds read both ways | 10 | 66 fights | 660 fights | 1.16 | 0.21 |
| the best build read card by card | 46 | 48 fights | 2208 fights | 3.09 | 1.89 |
| one step further | 40 | 48 fights | 1920 fights | 3.09 | 1.65 |
| one step further, held-out | 4 | 66 fights | 264 fights | 3.09 | 0.23 |
| the best build taken apart | 46 | 48 fights | 2208 fights | 3.09 | 1.89 |
| the pilot refit: every leaf number doubled and halved | 120 | 18 fights | 2160 fights | 1.70 | 1.02 |
| the pilot refit: the third that moved most, stepped | 120 | 48 fights | 5760 fights | 1.70 | 2.72 |
| the pilot ladder | 6 | 66 fights | 396 fights | 3.20 | 0.35 |
| claims in the best build read again (6 assumed) | 18 | 66 fights | 1188 fights | 3.09 | 1.02 |
| the second pilot on those | 6 | 48 fights | 288 fights | 28.18 | 2.25 |
| whole runs: the tool's line and the reference on fresh seeds, and held action claims again | 6 | 60 runs | 360 runs | 1.00 | 0.10 |
| their later value | 360 | 3 fights | 1080 fights | 0.31 | 0.09 |
| the pilot's regret | 135 | 10 fights | 1350 fights | 3.09 | 1.16 |
| **a seed** | | | 72718 fights, 2560 runs | | 22.4 |
| **the pass (x 2)** | | | | | 44.9 |

Assumptions:
- 10 claims flagged in the shell and 6 in the best build, each read on held-out fights 1.5 times on average (an open reading doubles its fights); 50% of them hold and go to the second pilot.
- The best build has 15 distinct cards. "One step further" tries 40 builds. A regret position costs 10 fights of its build.
- Fights under the horizon's stress cost 1.5 times as much (they last longer).
- A reference run: 1.00 thread-s, the mean of 10 runs recorded here.
- A shell fight: 0.31 thread-s, the reference's median-sized build on the act's 3 bosses at full HP, 2 shuffles each, by {"bot":"t2"}.
- A search build's fight: 0.93 thread-s, the larger of the costliest reference build (0.14) and 3 times the shell's. The best build's: 3.09 thread-s, the larger of that build and 10 times the shell's (the strongest builds found have cost ten times the shell's fights to play).
- A fight by the second pilot {"bot":"c3","rollouts":4}: 2.82 thread-s on the shell; on the best build, that times the best build's cost over the shell's.

- Regression, the planted proof with every change in (sizes, second pilot, copies, 48 fights an arm):
  `pnpm discover:plant --seeds 1,2,3,4,5,6 --workers 2`: all six PASS; pair, spend and upgrade found at
  each; no decoy called good; the extra pair at seeds 1 and 6 as the builder reported it. 27 min.
- The first bill timed a worker's first job, which loads the game and builds its pilots, and priced the
  search's and the best build's fights by a factor with no range. Fixed: one fight a worker first,
  uncounted; and the bill prints a range, the high at 3 and 10 times the shell's fights, the low at the
  costliest reference build's. Calibrated on the planted game, one seed, fights given, small budget: the
  bill says 0.4 to 1.7 thread-hours; the run took 9.7 thread-minutes (0.16). The bill runs high on a
  small game: a planted game's strong builds play faster than its start deck, and fewer claims held
  than the bill assumes. The run's own report prints what each stage cost.

### The bill, re-priced (the one for DESIGN.md 2.5)

`pnpm discover --game @yard/content-noir#noir --hard --budget full --seeds 1,2 --workers 2 --bill
--no-cache` (12 s, load about 11):

The bill: 2 seeds, 6 fights in the gauntlet; 5.2 to 14 thread-hours a seed, 10 to 28 for the pass: about 5.2 to 14 hours on 2 workers (estimate). The table is at the high costs; the low figure prices search builds and the best build at the costliest reference build's fights.

| stage | arms | an arm | fights or runs | s each | thread-hours a seed |
|---|---|---|---|---|---|
| reference runs: the shell's and bounds', and the gauntlet's on seeds of their own | 2 | 200 runs | 400 runs | 1.12 | 0.12 |
| forced whole runs (each kind on and never) | 30 | 60 runs | 1800 runs | 1.12 | 0.56 |
| forced runs' later value | 1860 | 3 fights | 5580 fights | 0.19 | 0.30 |
| the shell (the reference's builds read) | 14 | 48 fights | 672 fights | 0.19 | 0.04 |
| card values at 1 to 3 copies | 300 | 48 fights | 14400 fights | 0.19 | 0.77 |
| upgrades | 109 | 48 fights | 5232 fights | 0.19 | 0.28 |
| uses (play, spent text, marks switched off) | 55 | 48 fights | 2640 fights | 0.19 | 0.14 |
| pairs, first look | 276 | 18 fights | 4968 fights | 0.19 | 0.27 |
| pairs, kept | 40 | 48 fights | 1920 fights | 0.19 | 0.10 |
| relics in the shell | 56 | 48 fights | 2688 fights | 0.19 | 0.14 |
| claims in the shell read again (10 assumed) | 30 | 66 fights | 1980 fights | 0.19 | 0.11 |
| the second pilot on held claims (5 assumed) | 13 | 48 fights | 600 fights | 1.52 | 0.25 |
| build search, full looks | 77 | 48 fights | 3696 fights | 0.58 | 0.60 |
| build search, first looks | 192 | 18 fights | 3456 fights | 0.58 | 0.56 |
| best builds read on held-out fights | 6 | 66 fights | 396 fights | 0.58 | 0.06 |
| the horizon: mechanics as they stand and under stress | 44 | 48 fights | 2112 fights | 0.29 | 0.17 |
| the horizon: search under stress | 36 | 48 fights | 1744 fights | 0.87 | 0.42 |
| the horizon: search under stress, first looks | 64 | 18 fights | 1152 fights | 0.87 | 0.28 |
| the horizon: builds read both ways | 10 | 66 fights | 660 fights | 0.73 | 0.13 |
| the best build read card by card | 46 | 48 fights | 2208 fights | 1.94 | 1.19 |
| one step further | 40 | 48 fights | 1920 fights | 1.94 | 1.03 |
| one step further, held-out | 4 | 66 fights | 264 fights | 1.94 | 0.14 |
| the best build taken apart | 46 | 48 fights | 2208 fights | 1.94 | 1.19 |
| the pilot refit: every leaf number doubled and halved | 120 | 18 fights | 2160 fights | 1.06 | 0.64 |
| the pilot refit: the third that moved most, stepped | 120 | 48 fights | 5760 fights | 1.06 | 1.70 |
| the pilot ladder | 6 | 66 fights | 396 fights | 1.93 | 0.21 |
| claims in the best build read again (6 assumed) | 18 | 66 fights | 1188 fights | 1.94 | 0.64 |
| the second pilot on those | 6 | 48 fights | 288 fights | 15.24 | 1.22 |
| whole runs: the tool's line and the reference on fresh seeds, and held action claims again | 6 | 60 runs | 360 runs | 1.12 | 0.11 |
| their later value | 360 | 3 fights | 1080 fights | 0.19 | 0.06 |
| the pilot's regret | 135 | 10 fights | 1350 fights | 1.94 | 0.73 |
| **a seed** | | | 72718 fights, 2560 runs | | 14.2 (low 5.2) |
| **the pass (x 2)** | | | | | 28.3 (low 10.5) |

Assumptions:
- 10 claims flagged in the shell and 6 in the best build, each read on held-out fights 1.5 times on average (an open reading doubles its fights); 50% of them hold and go to the second pilot.
- The best build has 15 distinct cards. "One step further" tries 40 builds. A regret position costs 10 fights of its build.
- Fights under the horizon's stress cost 1.5 times as much (they last longer).
- A reference run: 1.12 thread-s, the mean of 10 runs recorded here.
- A shell fight: 0.19 thread-s, the reference's median-sized build on the act's 3 bosses at full HP, 2 shuffles each, by {"bot":"t2"}.
- A search build's fight: 0.58 thread-s, the larger of the costliest reference build (0.07) and 3 times the shell's. The best build's: 1.94 thread-s, the larger of that build and 10 times the shell's (the strongest builds found have cost ten times the shell's fights to play).
- A fight by the second pilot {"bot":"c3","rollouts":4}: 1.52 thread-s on the shell; on the best build, that times the best build's cost over the shell's.

- Final code, `vitest --project soak --no-file-parallelism plant.soak probe.soak` (probe game 1, 2
  workers): 12 of 12 pass in 21 min 29 s: the planted game's three tests (fights given; whole runs with
  the gauntlet holding the act's boss; past the deadline) and the probe's nine (both three-copy tests).
- Final code, `habit.soak.test.ts` again: 3 of 3, 4 min 10 s. Fast tests of the lab and the probe game:
  10 files, 80 tests pass. `tsc -p packages/discover` and `tsc -p tsconfig.test.json` clean.
- One seed end to end: `pnpm discover --game @yard/content-plant#plant1 --fights
  f_brute,f_twins,f_grower,f_wall --hp 40 --seeds 1 --budget small --workers 2` printed the bill, then
  `one seed: one run, not a finding` and every claim as `one run, not a finding: ...`; `pass.md` opens
  "**One seed: one run, not a finding.**". 5 min 17 s.

## The check (BUILD.md Q1), at this head

| Line | Result |
|---|---|
| 1. One seed prints "one run, not a finding" | passed: `pass.test.ts`; the bin run above |
| 2. The probe's three-copy test turns green | passed: `probe.soak.test.ts`, both tests now `it`; the probe check found it at 4 of 4 probe games with fights given |
| 3. A planted habit of one pilot is dropped | passed: `habit.soak.test.ts` |
| 4. A planted claim with the right sign and a third of the size fails | passed: `claims.test.ts` |
| 5. The ledger-cage boss is in the gauntlet at every seed | passed: noir Act 1 Hard, seeds 1 and 2, the same six fights; `gauntlet.test.ts` |
| 6. A build near full health returns `blind`; the search ranks by damage a turn and turns to win | passed: `search-limits.test.ts` |
| Two seeds on Four Dollars share their top five uses and their order of Study, a relic and Rest | not run: the whole pass is 10 to 28 thread-hours by its bill (5 to 14 hours on the 2 workers allowed here); queued for the maintainer |
| The printed bill is in these notes | passed (above) |
| DESIGN.md 2.5's lab row set from it | not in this unit's paths: the line is handed to the integrator |

Queued, for the maintainer when the machine is free (`pass.md` answers the last line of the check):

    cd yard && pnpm discover --game @yard/content-noir#noir --hard --budget full --seeds 1,2 \
      --workers 8 --out packages/discover/out/noir-act1-hard-pass

Its folder already holds the gauntlet's 200 runs at each seed. Read in `pass.md`: "Second uses: the
top 5 at each seed" (the same five at both?) and the `offDuty` row of "Choices between fights" (Study,
the Fence, Rest in the same order at both?).
