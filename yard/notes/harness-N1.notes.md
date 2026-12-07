# N1 notes: the runner on stubs

2026-12-07. Unit N1 of `docs/yard/harness/BUILD.md` (wave 2). Nothing here is committed.

## Start

- No `notes/owner-late-notes.md` at the start.
- Read: BUILD.md 0 and N1's row, DESIGN.md 2 in full (2.1 to 2.8), 1.2 to 1.5, 3.1, 3.8, 4.4, 10; P 2.1 to 2.6
  (`design-pipeline.md`); `notes/harness-wave-1a.md`, `notes/harness-H1.notes.md`; the revive skill's prefix.
- My paths: `harness/graph.ts`, `harness/run/{state,journal,decisions,bill}.ts`, `harness/cmd/advance.ts`,
  `harness/test/dryrun/**`, this file.
- 14 ledger rows wait on N1 (L1, L3, L10, L11, L13-story, L13-style, L17, L32, L36, L87, L91, L92, L96, L113).
  rows.json is not my path: the holders they can take are listed for the integrator at the end.

## Readings (decided, recorded here)

- A stage's result reaches `advance` through files only. A workflow stage: the session records the run id with
  `advance --launched <stage>=<run id>`; `advance` then reads the run's record (`<session>/workflows/<id>.json`,
  which Claude Code writes when a run ends, finished or stopped) and the run's own journal
  (`<session>/subagents/workflows/<id>/journal.jsonl`) for `failed` rows. These are the files the revive skill
  reads. A job or the session writes `runs/<game>/results/<stage>/r<round>/<work>.json`.
- `ready` means "its launch line is printed and not yet recorded as launched". Run twice, `advance` prints the same
  line again and changes nothing.
- The fix loop: the first try, then the stage's fix rounds (3 by default, `rounds.fix`; T2's are revise, revise,
  new drafts), then one premise attack, then one step back along the fail edge, then a halt (or 2.7, or the
  variant dropped, by the stage's fail column).
- The progress rule's "moves its worst gap by more than the interval": the worst gap is the failing verdict
  farthest from its line, in intervals; a round moves it when it shrinks by more than its interval's half width
  (the "either way" figure of 2.8). A failing verdict with no value counts its faults.
- Journal rows carry a key, and an append skips a key already there. So a transition replayed after a kill
  appends nothing twice.

## Progress (2026-12-07)

- Written: `graph.ts` (32 stages, 42 edges, the fail column as fix roles, `end` and `back`), `run/journal.ts`
  (keyed rows, torn-line repair), `run/decisions.ts` (keyed TSV), `run/bill.ts` (agent-hours against the plan),
  `run/state.ts` (state, the 2.6 table, the loops of 2.5, 2.7, the halts of 2.8, the grade), `cmd/advance.ts`.
- `tsc -p harness` clean. `yard ledger check` on the real rows reads all 8 edges the N1 rows name.
- The dry-run kit: `test/dryrun/{registry,session,scripts}.ts`. A scripted registry (a gate, a band and a census
  for every stage, plus `players.go` and `players.flat-game`), a stub session that keeps nothing between steps.
- Found while building, fixed: (1) the printed output depended on which call made a transition, so run twice it
  printed less. The output is now a function of the run folder: owner messages wait in an outbox in state.json until
  `--sent <key>`; revive lines and the stop line are read from state. (2) A stage's later part released its lane
  between parts; it now goes straight to ready. (3) The stub recorded launches after the clock moved, so a round
  took no time; it now records, lets time pass, then returns.
- Scenario times on this machine (load about 10): no stops 7 s, stops 3.5 s, clean 2.5 s, bound 1.4 s.
- Two more gaps found reviewing the gate, fixed with tests: a stage whose gate ran no registered check merged on
  nothing (2.6: a check that looked at nothing has not passed; now a stage gate that ran none fails), and a result
  file or workflow record read while half written crashed `advance` (now read on the next pass).
- The workflow records: Claude Code keeps them under `~/.claude/projects/<project>/<session>/workflows/`. Scanning
  339 projects (1,093 session folders) cost 67 ms a lookup; the session folders are now listed once an advance.

## For the integrator

- Test step. The dry run is 25 tests in about 45 s at load 10 (most of it `yard check`'s own stamp, about 30 ms of
  git and hashing a gate, over about 300 gates). That is too long for `pnpm game` (90 s, already over). Put it in
  `pnpm game:soak`: `{ name: "harness dry run", cmd: "node_modules/.bin/vitest", args: ["run", "--config",
  "harness/test/dryrun/vitest.config.ts"] }`. `tsc -p harness` already covers the new files.
- rows.json, the 14 rows pending on N1 (`yard ledger check` reads graph.ts's edges now):
  - edges: L1 T0>T1, L11 T5>A1, L13-story T2>T3, L13-style T6>T3, L17 T3>T4, L32 T1>T2, L36 A4>G3, L92 A4>A6,
    each `{ "kind": "edge", "from": ..., "to": ... }`.
  - defaults: L3 `harness/run/bill.ts`; L10 and L113 `harness/run/state.ts`; L87 `harness/graph.ts`; L91 and L96
    `harness/cmd/advance.ts` (examples in the result).
- check-files.txt: `harness/graph.ts` (fail edges, step-back bounds, the stages' gates) and `harness/run/state.ts`
  (DESIGN 2.6's table, the loops' rules, the halts, the grade). A game stage must not loosen either.

## Finished (2026-12-07)

The unit's check, run with `node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts` (25 tests,
all pass, 44 s at load 9 to 10), `tsc -p harness` (clean), `yard ledger check` (exit 0), H1's harness tests (57 pass).

My plants, each in the source, each caught, each restored: the journal's key dedupe off (the replay test); STATUS.md
reading the wall clock (the twice-run tests); a fourth flat round (the progress rule); a bound one too loose (the
step back at its bound); no renewal for an untrusted gate (the cells of 2.6); a gate with no check passes (that
test); the API halt removed (the API test).

No `notes/owner-late-notes.md` existed at the start or the end.
