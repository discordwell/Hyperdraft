# Wave 1a: H1, E2, S1 and Q1 integrated

2026-12-07. The integrator's record for four units of `docs/yard/harness/BUILD.md` wave 1. Base: trunk e0d213af.
Working notes: `notes/harness-wave-1a.notes.md`. No `notes/owner-late-notes.md` existed at the start or the end.

| Unit | Commit |
|---|---|
| H1, the check record and the `yard` command | ca9455da |
| E2, the anchor game | 9dd85a72 |
| S1, frame facts | 5471a43b |
| Q1, the lab's limits lifted | 794a8789 |

## What the integration added

Every changed path belonged to one of the four units. No path was left without an owner.

- `package.json`: the scripts `yard`, `anchor:baseline`, `gfx:facts` and `discover:pass`. `typecheck` gains
  `tsc -p packages/content-anchor` and `tsc -p harness`.
- `pnpm game` (`loops/game.ts`): `yard ledger check`, the harness tests, `tsc harness` and
  `tsc packages/content-anchor`. `vitest.config.ts`: `content-anchor` in the gameplay tiers.
- `pnpm gfx` (`loops/gfx.ts`): the facts step, after the frames pass.
- `pnpm install`: the lock gains the `@yard/content-anchor` importer.
- `harness/ledger/rows.json`:
  - The 35 other readings H1 prepared are merged, so the marks page lists them first.
  - Three rows are bound as defaults: P10 at `harness/run/verdict.ts` (H1), P5 at `packages/discover/src/lab.ts` (Q1)
    and L136 at `harness/ledger/check.ts`. P5's default is the same fights and shuffles for every build: a card arm is
    the shell with the card against the shell without it. L136's default is the ledger check, which `pnpm game` runs.
  - DESIGN 3.8 puts the ledger check in `pnpm game`, not in the registry. It also says a pending row waits on a unit
    that has not landed. So L136 could not stay pending on H1.
- `harness/check-files.txt`: it now guards the ledger check, the row schema, the registry, the verdict rules and
  `loops/facts.ts` (which holds plants). `harness/ledger/H2.validate.mjs` is deleted: it rejects the new
  `otherReading` field, and `yard ledger check` covers every rule it had.
- `DESIGN.md` 2.5: the lab row is set from Q1's printed bill. READMEs: `loops/README.md` (the facts step, the
  harness steps), `packages/discover/README.md` (`--seeds`, `--second`, `--bill`, `--gauntlet`, `discover:pass`,
  2 workers by default).

## H1: the check record and the `yard` command

**What exists.** `harness/bin/yard.ts` runs `harness/cmd/<name>.ts` by name. There are four commands: `check`,
`ledger check`, `marks` and `status`. The other parts:

- The types of DESIGN 3.1, in `harness/checks/types.ts`.
- The registry, which finds checks and plants by file name and refuses bad ones.
- The verdict rules: the full stamp, the least, and the rule that a gate cannot be undecided.
- The ledger check, which takes over everything `H2.validate.mjs` did and also reads `targets.ts` beside the rows.

**What its check proved.**

- 57 tests pass, and `tsc -p harness` is clean. Each line of BUILD.md's H1 check has its own test.
- On the real data, `yard ledger check` exits 0 and prints "pending: 175" and "held by prose alone: 10".
- `yard marks` lists all 197 rows, with "Two readings stand (35)" first.
- `yard check --all` runs on four-dollars, anchor and probe with 0 checks registered and exits 0.

**My plant.** I changed `cmd/check.ts` so a refused check no longer fails `yard check`. All 56 tests stayed green.
The new test "exits 1 while a check is refused, though every check that ran passed" fails on the plant and passes
without it.

**Open.**

- Nothing reads which units have landed. A row pending on a finished unit passes the ledger check. Three such rows
  are left from earlier waves: L5 and L80 on R1, and L94 on U0.
- H2 had L136 pending as a registered gate (`check:gate:harness.ledger-check`). It is now a default instead. A
  registered gate would need a plant that `yard selftest` runs, and no unit has built that yet. If the gate reading
  should stand, a later unit adds `checks/harness/ledger-check.check.ts` and its plant, then binds the row to it.
- `runs/<game>/verdicts/` is not ignored by git. DESIGN 2.1 says run state, `verdicts/<stage>.json` included, is tracked in git, so it stays that way.

## E2: the anchor game

**What exists.** `@yard/content-anchor` holds the tag's `content-noir/src`, whole. Its `content.name` is still "noir"
and its hash is `d1d0edd40a08017c`. Beside it:

- The tag's 58 examples.
- `players/expert-shipped.json`, the shipped expert's numbers.
- `bin/baseline.ts`.
- `harness/fixtures/index.json` and `anchor.md`.

**What its check proved.**

- It typechecks. 53 of the 58 examples pass. The other 5 fail, each for an engine change named in `anchor.md`, and a
  test checks that each one still fails.
- I reran the baseline: the shipped expert on Hard, 220 seeds, 2 threads, 16 minutes at load 30 to 50. It won 6 of
  220, which is inside the build's interval (0.25% to 3.25%). It got through Act 1 in 176 of 220: 80.0%, interval
  74.2% to 84.8%. That is outside the build's 64.1% to 76.1%, so the bin exits 2.
- Seed by seed, all 220 rows equal the builder's: the same result, act, day and encounter count.
- The builder traced the gap to rule 54, just in (5e0b7061): +8.2 points through Act 1 when that change alone is
  applied to the tag. I did not replay the tracing arms.
- I checked `expert-shipped.json` against the tag's source myself. `EVAL_WEIGHTS` and `T2_DEFAULTS` at `yard-anchor`
  equal its `shipped` block, and the tag's `policy/run-policy.json` equals the rest of the file.

**My plant.** I tuned one leaf weight in `expert-shipped.json` (`hp` from 1 to 1.2). All 66 fast tests stayed green,
because only `drunkLater` was pinned. Now `index.json` records the file's hash (`playerHash`, cb9f0ca2fd53658e). The
test "is never tuned" fails on the plant and passes without it.

**Open.** The anchor's reach through Act 1 depends on rule 54, which is the owner's own ruling (BRIEF 5.8). Every
number read on the anchor that depends on Act 1's difficulty carries this offset of 8 to 10 points: Hard's band centre
in Q4b, C2, the spike checks. Whoever builds on the anchor has to decide how to use it.

## S1: frame facts

**What exists.** `loops/facts.ts` writes one fact file for every recorded frame at each of the five sizes, and checks
each file against the live page while it reads it. `packages/client/src/shared/facts.ts` holds the walker and the
verdicts read from a fact file. `pnpm gfx` runs the facts step after the frames pass.

**What its check proved.**

- `pnpm gfx` was run with `YARD_GFX_PORT=4872` and `YARD_ART_OUT` set to the B art. It is green in 425 s: the frames
  pass 180 s, facts 229 s, drawn 9 s.
- 366 frames at 5 sizes give 1830 files. All 1830 pages were held to the live checks, with 0 mismatches.
- 6 of 6 plants show, at 1440 by 900 and 1024 by 768. The move-on control pushed off the window has a box past the
  right edge, and the overlay appears in `coveredBy` on 4 of 4 hand cards.
- The unit tests (13) pass, and `tsc -p loops` and `tsc -p packages/client` are clean.

**My plant.** I made `wordsProblems` read `atRest > MAX_AT_REST + 1`. The cached pass stayed green: "0 read, 366
cached; 0 pages held to the live checks; ok". The reason: the cache key covered `collectFacts` alone, and the
verdicts are not part of the client build. Read uncached, the one frame that needs that sentence mismatches.

The fix is at the cause: the key now hashes the whole facts module. With the plant in place and no `--force`, that
frame is read again and fails. I removed the plant and reran the full pass under the new key: 1830 pages, 0
mismatches, 6 of 6 plants, 233 s.

**Open.**

- On real frames the four matched verdicts are almost always empty on both sides. Only 1 page in 1830 says
  something (31 words at rest against 30, at 1024 by 768). So the plants carry the comparisons that say something.
- Old cache keys are never pruned. Each full pass leaves about 72 MB in `loops/.cache/facts`.
- `coveredBy` uses `elementFromPoint`, so it cannot see an overlay with `pointer-events: none`.
- After any client change, `pnpm gfx` now takes about 7 minutes. That is over DESIGN 2.5's 6 minutes, although the
  machine was loaded by a tuning run at the time.

## Q1: the lab's limits lifted

**What exists.** The six items of DESIGN 4.2, each with its own proof:

1. Two seeds and 48 fights an arm by default; `pass.ts` and `bin/pass.ts`.
2. Each card read at 1, 2 and 3 copies, and the search adds by the next copy's worth.
3. A second pilot reads every held claim again.
4. A size bar for "far more than its peers", tested on held-out fights.
5. A gauntlet of every boss plus the fights where runs die, the same at every seed.
6. A blind ranking at the HP ceiling.

`bill.ts` prints the bill before a pass. The builder also fixed a real bug, with a test: the held-out reading of a
"spend" claim used to check only the sign of the spent text.

**What its check proved.**

- The fast tests: 84 tests in 11 files (the lab, the probe game and the plant game) pass, and `tsc -p packages/discover`
  is clean.
- Item 1: `pass.test.ts`.
- Item 4: `claims.test.ts`.
- Item 6: `search-limits.test.ts`.
- Item 5: the noir Act 1 Hard gauntlet at seeds 1 and 2 is the same six fights at the same HP, with the ledger cage at
  50 at both seeds. This was printed from the builder's cached runs, which are keyed on the trunk's content.
- Items 2 and 3, the soak proofs, rerun at 2 workers: `habit.soak.test.ts` (3 tests) and `probe.soak.test.ts` (9 tests)
  all pass, in 16.7 minutes at load 11 to 15. The probe's two former `it.fails` tests, the card that pays only at three
  copies, pass both with fights given and with whole runs. The habit's spend claim, held on its own pilot's held-out
  fights, is dropped by the second pilot.

**My plants.**

- I let a claim count as a finding when it holds at any seed instead of every seed. `pass.test.ts` caught it.
- I dropped the size bar from `verdict` in `claims.ts`. Four tests in `claims.test.ts` caught it.

**Open.**

- The two-seed pass on Four Dollars has not run. Its bill is 10 to 28 thread-hours, which is 5 to 14 hours on the 2
  workers allowed here. It is queued in `notes/harness-Q1.notes.md`. Until it runs, nobody knows whether the two seeds
  share their top five uses and their order of Study, the Fence and Rest.
- A blind search does not move on to the next act's fights; that needs a run that starts at Act N (Q2, then Q3). The
  second pilot does not read whole-run claims.
- The bill runs high on small games.
- The lab's soak files are long at 2 workers: about 25 minutes for the plant, probe and habit files together. That
  puts `pnpm game:soak` far over DESIGN 2.5's 6 minutes.

## The wave check, as far as it can be read now

BUILD.md's wave check covers all ten units of wave 1. This part lands four of them, so only some lines can be read
now.

| Line | Now |
|---|---|
| `pnpm game` is green | Green at the merged head, 4 workers, 108 s: 170 test files and 3343 tests, every typecheck, `wiki:check`, the ledger check, the harness tests. That is over DESIGN 2.5's 90 s; the fast tests step alone took 108 s at load 10 to 16. |
| `yard ledger check` exits 0 and prints its pending count | Exits 0. Pending 175 (D1 36, Z2 22, D2 15, N1 14, ...); held by prose alone 10. |
| `yard marks` renders | 197 rows, 154 kept and 43 loose, 35 with two readings listed first. |
| On the anchor, the cap census lists Mean Drunk's cap and no spike is found for the bruiser deck | Cannot be read: E3 (the lint library) has not landed. The anchor it needs is here. |
| A sim and a lab pass started together stay within 8 workers | Cannot be read: E1 (the worker lock) has not landed. |
| The play copy lists the tunings and records | Cannot be read: V1 has not landed, and the retune's tunings are not on the trunk. |

## What I did not run, and why

- The Four Dollars two-seed lab pass: it is hours of machine time, and the brief caps a lab pass at 2 workers.
- The plant soak (`plant.soak.test.ts`, about 20 minutes) and the 6-seed `discover:plant` regression. The builder ran
  both; I ran the habit and probe soaks, which are the proofs BUILD.md names.
- E2's tracing arms (the tag with each engine change applied). They need a scratch copy of the tag, and the trunk
  baseline already reproduces the builder's rows exactly.
- `pnpm game:soak` and `pnpm full` as a whole: neither is part of this step.
