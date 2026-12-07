# Wave 1a integration notes (H1, E2, S1, Q1)

2026-12-07. The integrator's working notes, appended as I go. The result is `notes/harness-wave-1a.md`.

## Start

- No `notes/owner-late-notes.md` at the start.
- Base: trunk e0d213af. The builders' work is uncommitted in the worktree.

## Step 1: paths sorted, lines added (08:20 UTC)

- Every changed path belongs to a unit: `harness/{bin,checks,cmd,run,test}/**`, `harness/ledger/{schema,check,render}.ts`,
  `harness/{package,tsconfig}.json` are H1's; `packages/content-anchor/**` and `harness/fixtures/**` E2's; `loops/facts.ts`,
  `packages/client/src/shared/facts.ts` and its test S1's; `packages/discover/**` Q1's. No orphan path.
  `harness/test/node_modules/.vite` (vitest's cache under the harness test root) is ignored by git.
- Added: scripts `yard`, `anchor:baseline`, `discover:pass`, `gfx:facts`; typecheck `tsc -p packages/content-anchor`
  and `tsc -p harness`; `content-anchor` in vitest's GAMEPLAY; `pnpm game` steps `yard ledger check`, `harness tests`,
  `tsc harness`, `tsc packages/content-anchor`; the `facts` step in `loops/gfx.ts` after the frames pass; README lines
  (loops, discover). `pnpm install --offline`: the lock gains the content-anchor importer (13 lines).
- rows.json: 35 `otherReading` merged (marks page: "Two readings stand (35)"). Bound as defaults: P10
  (`harness/run/verdict.ts`), P5 (`packages/discover/src/lab.ts`: the same fights and shuffles for every build; the card
  arm is `paired(with card, without)`), L136 (`harness/ledger/check.ts`, run by `pnpm game`; DESIGN 3.8 puts the ledger
  check in `pnpm game`, not in the registry, and "pending" means a unit that has not landed).
- check-files.txt: H2.validate.mjs dropped (deleted; it rejects `otherReading`, and `yard ledger check` covers all its
  rules); added ledger/check.ts, ledger/schema.ts, checks/registry.ts, run/verdict.ts, loops/facts.ts (plants).
- `yard ledger check`: exit 0, pending 175, prose alone 10.

## H1

- Check rerun: 56 tests pass (2.2 s), `tsc -p harness` clean.
- My plant: `cmd/check.ts` `ok = blocking.length === 0` (a refused check no longer fails `yard check`). Stayed green:
  56 of 56. Fixed with a regression test in bin.test.ts ("exits 1 while a check is refused, though every check that
  ran passed"), which fails on the plant and passes without it. 57 tests.
- `yard check --all` on four-dollars, anchor and probe: 0 checks, exit 0 (into a scratch runs folder).
- Added a ledger default for P10 needs `harness/run/verdict.ts` to exist: it does (H1).

## S1

- Check rerun: facts.test.ts 13 pass; `tsc -p loops`, `tsc -p packages/client` clean.
- `pnpm gfx` (YARD_GFX_PORT=4872, YARD_ART_OUT=<B>) with the facts step added: green in 425 s. Frames 180 s; facts
  229 s, 366 frames at 5 sizes, 1830 files, 1830 pages held to the live checks, 0 mismatches, 6 of 6 plants shown;
  drawn 9 s. The whole loop is now over DESIGN 2.5's 6 minutes when the client changed (load 30 to 50 from a tuning
  run on 9 cores).
- On the cached files, the four matched verdicts are non-empty on 1 page of 1830 (words, a greedy frame at 1024 by
  768, 31 words against 30). The plants carry the other non-empty comparisons, as S1 said.
- My plant: `wordsProblems` reads `atRest > MAX_AT_REST + 1`. The cached pass stayed green ("0 read, 366 cached; 0
  pages held to the live checks; ok"), because the cache key held `collectFacts` alone and the verdicts are not in the
  build. Read uncached, the frame above mismatches. Fixed at the cause: the key (WALKER) hashes the whole facts module.
  With the plant and no --force, the frame is read again and fails. Plant removed; a full pass rerun to re-prove
  equality under the new key.

## E2

- Check rerun: `tsc -p packages/content-anchor` clean; anchor.test.ts 66 pass; baseline.soak 1 pass.
- Baseline rerun, 220 seeds, 2 threads, 16 min at load 30 to 50: dev won 6, ended 24/68/28; confirm won 0, 20/69/11.
  Wins 6/220 inside, through Act 1 176/220 (80.0%, 74.2 to 84.8) outside, exit 2. Seed by seed, all 220 rows equal
  E2's (result, act, day, encounters). The trace to 5e0b7061 in anchor.md stands on E2's paired arms; not rerun.
- The shipped expert checked against the tag myself: `git show yard-anchor:` EVAL_WEIGHTS and T2_DEFAULTS equal the
  file's `shipped`; the tag's policy/run-policy.json equals the file's version, about, weights and rates.
- My plant: expert-shipped.json `hp` 1 to 1.2 (a tuned weight other than drunkLater). The fast tests stayed green, 66
  of 66. Fixed: index.json records `playerHash` (sha256 of the parsed file, 16 hex, cb9f0ca2fd53658e) and anchor.test.ts
  checks it ("is never tuned"). It fails on the plant and passes without it; 67 tests.

## Q1

- Check rerun: the fast tests (84 in 11 files, lab, probe and plant games) pass; `tsc -p packages/discover` clean.
- Plants: a finding at any seed (pass.ts `some` for `every`): pass.test.ts caught it. The size bar dropped from
  claims.ts `verdict`: 4 claims tests caught it. Both removed.
- The gauntlet at seeds 1 and 2 on noir Act 1 Hard, printed from the builder's cached runs: the same six fights at the
  same HP, the ledger cage at 50 at both.
- habit.soak (3) and probe.soak (9): 12 of 12 pass, 1002 s at 2 workers, load 11 to 15.
- DESIGN 2.5's lab row set from the bill; discover README: the new flags, `discover:pass`, the seed folders.
- pnpm game at 4 workers, the whole tree: green, 108 s, 3343 tests.
