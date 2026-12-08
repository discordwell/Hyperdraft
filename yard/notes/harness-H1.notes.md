# H1 notes: the check record and the `yard` command

2026-12-07. Unit H1 of `docs/yard/harness/BUILD.md`. Nothing here is committed.

## Start

- No `notes/owner-late-notes.md` at the start.
- Baseline: `node harness/ledger/H2.validate.mjs` exits 0 on the trunk (197 rows, 178 pending, 10 held by prose alone).
- Other builders in this worktree now: E2, Q1, S1 (their notes files). None of their paths meet mine.

## Decisions

- `harness/` is not a workspace package (pnpm-workspace.yaml lists `packages/*`). It imports the engine by relative
  path, as `loops/` does, so no install is needed. `harness/package.json` has no dependencies.
- A check's id is `<group>.<file name>` and must equal the record's `id`. A plant's id is the same from its file.
- `yard check --game <id>` loads a game from a small table in `cmd/check.ts` until X1 brings `games/<id>/game.json`.
- The plan a check's `least` reads is `games/<id>/plan.ts` when it exists, otherwise counts derived from the content,
  and the verdict file says which.

## Progress (2026-12-07, first pass)

- Written: types, registry, verdict, ledger schema/check/render, the four commands, `bin/yard.ts`, tests (5 files).
- `yard ledger check` on the trunk's rows: exit 0, the same counts as H2.validate.mjs (197 rows, 178 pending, 10 by
  prose alone, 201 quotes). The units of BUILD.md are read from its waves table; the set equals H2's hard-coded list.
- The ledger check takes over every section of H2.validate.mjs, and its tests plant H2's faults on copies of the real
  rows (the summons gate, L72 as an owner number, a paraphrase, a dropped †, the timer loosened, a hostname, a missing
  row, a † target as a band, the summons row loose, a gate on L126, L75-turn dropped, checked or kept, a kept guideline).
- The marks page needs a row field H2 did not write: `otherReading`, the other reading where two stand. It is optional
  in `LedgerRow`. The 35 rows H2.notes.md lists for the marks page are transcribed, one line each, in
  `harness/test/fixtures/other-readings.json` for the integrator to merge into rows.json. Four had no other reading
  written in H2's notes and were filled conservatively: L95, L133, B5.14-tease, B5.13-record.

## Finished (2026-12-07)

The unit's check, as BUILD.md words it, run with `node_modules/.bin/vitest run --config harness/test/vitest.config.ts`
(56 tests, all pass, about 2 s) and `node_modules/.bin/tsc -p harness` (clean). Each line has its test:

| BUILD.md line | Test |
|---|---|
| a row whose check is missing fails `ledger check` | ledger.test.ts "fails a row whose check is missing" |
| a `pending` row passes and is counted | ledger.test.ts "passes a pending row and counts it" |
| a brief line with no observation is counted as "prose alone" | ledger.test.ts "counts a row held by a brief line ..." |
| a † target registered as a band is refused | registry.test.ts "refuses a † target registered as a band or a gate ..." |
| a loose row holding a gate is refused | registry.test.ts "refuses a gate bound to a loose row ..."; ledger.test.ts "fails a loose row that holds a gate ..." |
| a check that examined 0 of a least of 3 returns `fail` | verdict.test.ts, and bin.test.ts through `yard check --all` |
| a check with no plant is refused | registry.test.ts "refuses a check with no plant" |
| `yard check --all` writes a verdict file with every stamp field | bin.test.ts "--all writes a verdict file ..." |
| a new `cmd/x.ts` and a new `checks/t/x.check.ts` are found with no other edit | bin.test.ts "finds a new cmd/x.ts ..."; registry.test.ts "finds a new check ..." |

Five rules were broken on purpose in the source (the loose-gate refusal, the least rule, the † refusal, the no-plant
refusal, the missing-check fail): each broke 1 to 3 tests. The source was restored and the suite passes.

On the trunk's data: `yard ledger check` exits 0 and prints "pending: 178" and "held by prose alone: 10".
`yard marks` lists all 197 rows once. With the other readings merged (a copy, not rows.json), 35 rows head the page.

## For the integrator

- Script: `"yard": "node harness/bin/yard.ts"`. Typecheck: `tsc -p harness`.
- `pnpm game` steps: `{ name: "yard ledger check", cmd: "node", args: ["harness/bin/yard.ts", "ledger", "check"] }`,
  `{ name: "harness tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/vitest.config.ts"] }`,
  `tsc("harness")`.
- rows.json: merge the other readings, then the marks page puts them first:
  `node -e 'const fs=require("fs");const p="harness/ledger/rows.json";const o=JSON.parse(fs.readFileSync("harness/test/fixtures/other-readings.json","utf8"));fs.writeFileSync(p,JSON.stringify(JSON.parse(fs.readFileSync(p,"utf8")).map(r=>o[r.id]?{...r,otherReading:o[r.id]}:r),null,2)+"\n")'`
- rows.json: P10 can be bound now: `{ "kind": "default", "path": "harness/run/verdict.ts", "example": "every verdict's stamp carries the commit, the mechanics and content hashes, the player, difficulty, acts and seeds, and the load; a stamp with an empty field fails the verdict" }`.
- rows.json: L136 waits on `check:gate:harness.ledger-check`, pending on H1. H1's paths hold no check file, so it stays
  pending. Either a unit adds `checks/harness/ledger-check.check.ts` (it calls `ledgerCheck`) and its plant, or L136
  is held by the `pnpm game` step as a default at `harness/ledger/check.ts`.
- check-files.txt: add `harness/ledger/check.ts`, `harness/ledger/schema.ts`, `harness/checks/registry.ts`,
  `harness/run/verdict.ts` (refusal rules, the least rule, the exempt lists WITHDRAWN and DAGGER_RESTORED). Delete
  `harness/ledger/H2.validate.mjs` and its line: `yard ledger check` proves all it proved, and after the merge above
  its exact-keys rule would reject `otherReading`.
- N1: `ledger check` reads `harness/graph.ts` for edge holders: `stages` (ids, `{ id, needs }` records, or a record
  by id) and `edges` (`[from, to]` or `{ from, to }`), also as STAGES and EDGES.
- X1: `cmd/check.ts` loads a game from its `GAMES` table (module and export, as `packages/sim/src/task.ts` does). Swap
  it for the manifest when `games/<id>/game.json` lands. A game's `plan.ts` (export `plan: Plan`) is read when it exists.
- E3: `Fault` here is `{ code, path, message, row: RowId | null, fix: string | null }`. Keep one type with lint's.
- `runs/<game>/verdicts/` is not ignored by git. Decide whether verdicts are committed as checkpoints (N2) or ignored.
