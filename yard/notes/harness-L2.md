# L2: `pnpm game` inside its budget again, on the joined game

2026-12-08. The record for unit L2 of `docs/yard/harness/BUILD.md`. Base: trunk b2d7cebd, where the retune joined with
its tests and `pnpm game` took 197.9 s on 4 workers against its 90 s budget (`loop.game`, `harness/targets.ts`). Branch
yard-l2. The builder's commits are b7838688 to 02b44aaa; the checker's follow. Working notes, with every run:
`notes/harness-L2.notes.md`. The method is L1's (`notes/harness-wave-3d.md`).

## What changed

The time was in a few files that play whole runs at collect, not in isolation (the 18 files that mock cost 1.0
thread-s in all). damage-census.test.ts alone took 151.5 s on one worker, 137 s of it four whole T2 runs inside a
describe body. Each heavy test now runs twice in its own file: on the whole input under the `sweep` tag, which
`pnpm game` skips and `pnpm game:soak`'s `sweeps` step runs, and on a small input as its fast sample. No assertion was
deleted; each sweep keeps its original numbers.

| Test | Was | Now | Fast sample |
|---|---|---|---|
| damage-census.test.ts "the damage census's tables" (3 tests over 4 T2 runs, dev 11 to 14) | `pnpm game` | `game:soak` sweeps | the same 3 tests on greedy runs of the same seeds |
| damage-census.test.ts "whole runs: a fight row for every fight ..." (T2, dev 7) | `pnpm game` | `game:soak` sweeps | the same test on a greedy run of dev 36, which crosses into Act 3 (the checker's change, below) |
| behaviour-digest.test.ts "the behaviour digest" (6 tests on the 16-item share) | `pnpm game` | `game:soak` sweeps | the same 6 tests on 6 items: the first of each kind and the first three greedy encounters; counts and the moves floor per share |
| elite-take.test.ts "extra loose: closing <case> ..." for 8 of the 9 elite cases | `pnpm game` | `game:soak` sweeps | the same test on big_sals_back_office; loose stays fast on all 9 |
| spread.test.ts "plays every ordinary case a run followed again ..." (3 runs) | `pnpm game` | `game:soak` sweeps | the same test on the third run alone |
| content.test.ts lint 6's two tests over the whole content's run model (about 18 s) | `pnpm game` | `game:soak` sweeps | R16's test (the model on Act 1 alone) and "lint 6, act by act" (the checker's, below) |

Also: an elite case is fought once per file (elite-take.test.ts caches each game's closed case); `fight-log.test.ts`,
slow under a fast name, is `fight-log-runs.soak.test.ts` and `SLOW_BY_NAME` is empty; `vitest.config.ts`,
`loops/game.ts` and `loops/README.md` say what moved.

The checker added two samples its plants found missing (eb8e3ce8):

- **The census's whole run crosses an act.** Greedy dies at Act 1's boss on dev 7, where T2 reaches Act 3, so a census
  that lost every row after Act 1 passed the sample and failed only the sweep. The sample now plays dev 36 (Act 3 in
  0.3 s), and both runs assert that their fights span more than one act.
- **Lint 6, act by act.** A write of a flag that nothing reads after it passed every fast test: R16's test guards the
  model, not the content. The new test builds each act's model alone (about 0.2 s for all three). A write needs a reader
  in its act or a later one; a read needs a writer in its act or an earlier one. A run never goes back an act, so the
  sweep fails on everything this test fails on.

Test files touched by L2, builder and checker: `packages/sim/test/{damage-census,behaviour-digest,elite-take,spread,fight-log.soak}.test.ts`,
`packages/sim/test/fight-log-runs.soak.test.ts` (renamed from `fight-log.test.ts`, unchanged),
`packages/content-noir/test/content.test.ts`. Outside the tests only `vitest.config.ts` (an emptied list and comments),
`loops/game.ts` and `loops/README.md` (comments) changed; no package's source did. The typechecks and the behaviour
digest's sample of the trace gate's items stay in `pnpm game`; the trace gate's comparison with its record has been
`pnpm game:soak`'s since L1.

## Timings

`pnpm game --workers 4`, every run green. Best of three and median; the bench (`pnpm yard bench`) and the 1-minute load
around each run are in the notes.

| Head | Game | Best | Median | Bench | Load |
|---|---|---|---|---|---|
| b2d7cebd (base, builder) | four-dollars | 197.9 (one run) | | 1.05, 1.04 | 9 to 12 |
| 02b44aaa (builder) | four-dollars | 66.4 | 68.0 | 1.00 to 1.26 | 11 to 21 |
| 02b44aaa (builder) | delve | 64.7 | 66.5 | 1.04 to 1.21 | 14 to 22 |
| 02b44aaa (builder) | anchor | 64.8 | 66.1 | 1.04 to 1.10 | 14 to 20 |
| 02b44aaa (builder) | probe | 64.7 | 64.9 | 1.01 to 1.09 | 15 to 22 |
| 02b44aaa (checker) | four-dollars | 59.6 | 60.8 | 1.00 to 1.08 | 5 to 13 |
| 02b44aaa (checker) | delve | 59.6 | 61.0 | 1.00 to 1.02 | 6 to 13 |
| 2f7a1710 (checker, final) | four-dollars | 64.0 | 69.4 | 1.01 to 1.06 | 7 to 32 |
| 2f7a1710 (checker, final) | delve | 66.1 | 66.4 | 1.02 to 1.51 | 11 to 21 |
| 2f7a1710 (checker, final) | anchor | 65.3 (one run) | | 1.02, 1.02 | 16, 14 |
| 2f7a1710 (checker, final) | probe | 64.0 (one run) | | 1.02, 1.05 | 14, 13 |

Every run is inside the 90 s budget at ordinary load, by 20 s or more. The final head's runs met a busier machine (load
up to 32 from other runs; after delve's first run the bench read 1.51, and the next run waited five minutes for it to
fall to 1.10 or less). That load is most of the 4 to 9 s by which they trail the checker's earlier runs (inferred: the
check's two samples add under a second of work). Fast tests at the final head: 189 files, 3491 pass, 22 skipped.

The loop is CPU-bound: 272 to 313 CPU-s a run against 587 at the base. The fast tests are the critical path; the
harness's own tests run beside them and end first (35 to 43 s).

## Plants

Each was run with `pnpm game`'s own flags (`--project 'game*' --tags-filter '!sweep'`) and the soak's (`--project sweeps
--tags-filter sweep`), then restored.

| Plant | `pnpm game` | The soak | Verdict |
|---|---|---|---|
| spreadRuns follows any tier, not only ordinary cases | fails (spread's one-run sample) | fails | the sample holds |
| the census loses every fight row after Act 1 | green before eb8e3ce8; fails after (8 rows against 20) | fails (8 against 21) | a missing sample, added |
| a write of cufflink as an Act 3 case closes (only Act 1 reads it) | green in all 3490 fast tests and every typecheck before eb8e3ce8; fails after | fails (lint 6's sweep) | a missing sample, added |
| pour_night's extra-loose line dropped (its take three rares again) | fails (board-data.test.ts, every elite's take in its data and words) | fails | already guarded outside the moved file |
| the census loses its elite rows | green | green | neither run meets an elite; nothing lost by the move |
| an encounter's digest line loses its decisions' hash | green | green | neither the sample nor the whole share guards the hash; the base has the same gap |
| Flurry's base hits 4 to 5 under extra loose only | green, all 3491 fast tests | the plain soak plays loose and does not see it; `pnpm game:soak --tuning extra-loose`'s trace gate does (its 12 greedy encounter items: 12 differ on the plant, 0 on the clean tree) | see Open: the same at the base |

The checker's plants cover three of the moved tests (spread, the census, lint 6), the elite take and the digest. The
builder's six plants (notes; 8 failing tests) fail the samples too: spreadRuns on one shuffle, extra loose's take
without a power (core), abLines off by 0.5, the moved Drunk read back one higher, the rule plant that changes nothing,
and the flag model that never marks a write read.

Selective running (a stage end running only what its diff can reach) was not built; the design and why it is not small
are in the notes. So there is no selector to fool, and the three "unreachable change to core" plants do not apply.

## The soak and the trace gate

`pnpm game:soak --workers 4` at 741949ee, 02:29 to 02:59: 1801.5 s, 7 of 8 steps green. Bench 1.11 before, 1.02 after;
load 12.2 before, 7.8 after; 5469 CPU-s.

| Step | Time | Result |
|---|---|---|
| machine tests | 46.9 s | 39 pass |
| lanes-run tests | 63.0 s | 6 pass |
| stage tests | 67.5 s | 25 pass |
| harness dry run | 263.3 s | 28 pass |
| slow tests (2 workers) | 716.0 s | 16 files, 57 pass |
| fire census (small) | 1108.6 s | green |
| sweeps (after the census, on its slot) | 232.8 s | 6 files, 22 pass: lints' fast fills and L2's 21, the census's T2 whole run with its new act assertion among them |
| trace gate (1 thread) | 1801.1 s | both files timed out: behaviour-digest.soak at 1,200 s, trace.soak at 600 s |

The trace gate's timeout is the base's (the builder's soak met it too, and L2 changed nothing it runs). Its check was
run apart: `node packages/sim/bin/trace.ts --workers 8` on loose at 741949ee, 101 items, 0 differ, identical, in
624.9 s (bench 1.05 before and after). The behaviour digest's soak over every item (the move of Drunk) was not run apart;
its files and the digest's source are byte for byte the base's.

## Open

- **A tuning's numbers at a stage's end.** A number changed under extra loose alone passes `pnpm game` and the plain
  soak; only `pnpm game:soak --tuning extra-loose` sees it. So a slip in a tuning reaches the trunk unless someone runs
  that soak. The same was so at the base. Either a stage that changes a game's numbers runs the soak under each named
  tuning before it is done, or the plain soak runs the trace gate under each.
- **The soak's budget.** The soak does not hold 6 minutes on 4 workers: the fire census and the trace gate grew with the
  retune's runs, and the trace gate's one thread runs past both its timeouts. That was so before L2. L1's lever stands:
  fold the trace gate's check into the behaviour digest's own play, or give the trace gate more threads.
- **The sweeps' slot.** L2's sweeps run after the census on its slot (about 240 s). If the census and the trace gate get
  faster, census plus sweeps becomes the soak's longest path, and the sweeps want a slot of their own.
- **The digest's decision hash.** An encounter's digest line that kept its result and length but lost its decisions'
  hash passed the sample and the whole share. Nothing guards the hash itself. The base has the same gap.
- **Selective running** (a stage's end running only what its diff reaches) is a design in the notes, not built: 19 fast
  test files read paths outside their package from disk, so an import graph alone would call reachable files
  unreachable.
- The heaviest fast files now are the digest's sample, runlog-read, the wiki build, the lints, frames, the elite take's
  nine loose fights and verify-4a's enemies (10 to 22 thread-s each at load). None is a sweep with a natural sample.
