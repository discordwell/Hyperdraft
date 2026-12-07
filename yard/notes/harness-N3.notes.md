# N3 notes: shapes, briefs, late notes

2026-12-07. Unit N3 of `docs/yard/harness/BUILD.md` (wave 3). Nothing here is committed.

## Start

- No `notes/owner-late-notes.md` at the start.
- Read: BUILD.md 0 and wave 3's N3 row; DESIGN.md 1.1 to 1.5, 2.1 to 2.3, 8.2; P 2.1 and 2.5
  (`design-pipeline.md`); audit-process 1 (stopped runs), 3.1 to 3.3, 5; `notes/harness-wave-1a.md`,
  `harness-wave-2a.md`, `harness-N1.notes.md`; the revive skill (SKILL.md, `wf_revive.py`, `test_wf_prefix.mjs`);
  the workflow script API; `harness/graph.ts`, `cmd/advance.ts`, `run/state.ts`, `run/journal.ts`, the dry-run kit.
- My paths: `harness/shapes/*.js`, `harness/brief/**`, `harness/head.md`, `harness/cmd/{brief,note}.ts`, this file.
- The other builder in this tree is N2 (`run/{lanes,stage,guard,push,pin}.ts`, `cmd/stage.ts`).
- Six ledger rows wait on N3: L48, L88, P7, P15, P16, P18. rows.json is not my path.

## Readings (decided, recorded here)

- `advance.ts` is N1's file and no wave-3 unit lists it, but its step 3 and its placeholder briefs say "N3".
  I do not edit it. `harness/brief/integrate.ts` holds the exact edits; the integrator applies them. My tests run
  `advance` from a mirror of the harness with those edits applied, and from the real file once it has them.
- `node --check` on a workflow script proves nothing in Node 25: a file with `export` and no package type is
  ambiguous, and `node --check` exits 0 on it even with a syntax error (tried: an `export` file with a stray
  identifier passes). Under a `"type": "module"` package (harness/ is one) a script's top-level `return` always
  fails. So the shape check wraps each script's body the way the workflow runtime runs it (an async function, the
  meta literal apart) and runs `node --check` on that copy.
- Paths in tracked files: briefs live in `runs/<game>/briefs/`, which is tracked. A brief names the run folder as
  `run/` (the folder that holds `briefs/`) and worker.md as `~/...`, so no home folder or account name is written.
  The agent's two-line prompt, which git never sees, carries the absolute paths.
- "Restates no number": a generated brief holds no number standing alone. Identifiers (`T1`, `L13`, `r2`) and
  path parts are not numbers. A row's rule that holds a digit is named by id only. A target is named by id and
  source class; its `what` is printed only when it holds no digit. The gate's prose (graph.ts) is not copied:
  the brief names the stage's registered checks instead.
- Stage texts (`harness/stages/<stage>.<role>.md`) are the acceptance run's deliverable (BUILD 5.5), not mine.
  A brief takes the stage text when it exists; until then the role's own duty (the first game's kept wording, in
  `harness/brief/roles.ts`) stands in, and the brief says so.

## Progress
- Written: the nine shapes (`harness/shapes/*.js`), each = meta + the pasted prefix (`brief/prefix.js`, copied from
  the skill's SKILL.md) + the pasted common block (`brief/common.js`) + its own short body. `brief/shapes.ts`
  pastes the blocks (`paste`) and checks every shape (`check`): prefix and common byte for byte, the DONE mark
  once, no agent() outside the prefix, step(label(...)) called, no Date.now/Math.random/new Date(, a pure meta
  literal, every phase in meta, and `node --check` on the body wrapped as the runtime runs it.
- `brief/test/runtime.ts`: a stand-in workflow runtime (vm, virtual clock) that writes Claude Code's journal,
  agent transcripts and run record at the real paths under a scratch home, so `advance` and `wf_revive.py` read it.
- `brief/cast.ts` (who sits in a round, by stage and round role), `brief/roles.ts` (each seat's duty, the first
  game's kept wording, no numbers), `head.md`, `brief/generate.ts` (briefs; `numbersIn`), `brief/late-notes.ts`,
  `brief/worker.ts`, `brief/advance.ts` + `brief/integrate.ts` (the edits for advance.ts), `cmd/brief.ts`,
  `cmd/note.ts`. `tsc -p harness` clean.
- Found while testing: a unit the architect names `retry2` became the label `...:unit-3-retry2`, which wf_revive's
  RETRY pattern reads as a second attempt at `unit-3`. `slug` now writes `retry-2`. Test: the build shape's split.
- shapes.test.ts: 33 pass.
- briefs.test.ts: every seat of every round every stage can run (over three hundred briefs, real ledger, targets and
  registry) opens with worker.md's first line, restates no number, carries the late-notes lines, names its stage's
  checks, their targets and the rows bound by a check or an edge. My plant: a brief that prints a row's rule and a
  target's `what` raw. No real bound row held a number, so the first test stayed green; added a test with L6 bound
  (as D1 will bind it), which fails on the plant and passes without it.
- late-notes.test.ts and runner.test.ts. The runner test runs `advance` from a mirror of the harness with
  integrate.ts's edits, the real `build` and `several` shapes in the stub runtime, and the revive skill's own
  `wf_revive.py` (plan, stage, rerun) under a scratch home. My plants: a red row that ignores the stages still out
  (three tests fail); the shape's merge letting a later "not mine" overwrite "taken" (three tests fail).
- Measured: with the edits, N1's dry run took 84 s against 55 s without (load about 13): `advance` opened the
  registry a second time at every launch. `briefIndex` now keeps the index for an unchanged harness (signature of
  rows.json, targets.ts and every check and plant file): 48 to 52 s at load 13 to 15.
- Integrated on a scratch copy (harness copied, `integrate.ts apply`, the six bindings below in rows.json):
  `tsc -p harness` clean, H1's tests 58 pass, my suite passes, N1's dry run 26 pass, `yard ledger check` exit 0 with
  pending 145 (was 151) and held by prose alone still 10.
- N2 reads the same late-notes format and the shape results' `late_notes` (top level and under `agents`) in
  `run/guard.ts`, so `stage end` refuses an unlisted row. I dropped my own copy of that rule.
- Plain `node --check` on the shapes: in `harness/` (a module package) it fails all nine on the top-level `return`;
  outside a package it passes all nine and also a planted broken one. The wrapped check is the one that means
  something.

## For the integrator

- `node harness/brief/integrate.ts apply`: thirteen edits to `harness/cmd/advance.ts` (N1's file): generated briefs
  replace the placeholder; the launch line's args gain `worker` and `agents`; step 3 journals late-note rows taken
  and red; red rows print and make `advance` exit 1; STATUS.md's late-notes line. `integrate.ts check` says
  whether they are in. N1's dry run finds worker.md in the plugin cache; a machine without pstack sets
  `YARD_WORKER_MD`.
- `pnpm game` step: `{ name: "harness shapes and briefs", cmd: "node_modules/.bin/vitest", args: ["run", "--config",
  "harness/brief/test/vitest.config.ts"] }` (56 tests, about two seconds; the revive test skips where the skill is
  not installed).
- rows.json, the six rows pending on N3:
  - L48 `{ "kind": "default", "path": "harness/head.md", "example": "every brief's never-list names the actions that wait for the owner's yes, and every shape launches its agents with no question asked" }`
  - L88 `{ "kind": "default", "path": "harness/shapes/look-fix.js", "example": "the look-fix shape sends every defect its lookers find straight to its fixer in the same round, with no question in between" }`
  - P7 `{ "kind": "brief", "line": "Every real defect gets a regression test that fails without its fix; name it in your result's `tests`.", "observation": "the `tests` field of each fix seat's result, kept in results/<stage>/r<n>/p<part>.json" }`
  - P15 `{ "kind": "default", "path": "harness/brief/generate.ts", "example": "every brief names its seat's notes file, run/notes/<stage>-r<n>p<part>-<seat>.md, to append as it works and read first when it exists" }`
  - P16 `{ "kind": "default", "path": "harness/shapes/several.js", "example": "the several shape runs its blind drafts side by side, and the author and build shapes fan a contract's or an architect's split out, one agent a part" }`
  - P18 `{ "kind": "default", "path": "harness/brief/shapes.ts", "example": "every shape starts with the standard prefix and calls step(label, ...) (`node harness/brief/shapes.ts check`); a stage with no result stops its unit and is revived from its transcript, never retried fresh" }`
- check-files.txt: `harness/brief/shapes.ts` (the shape check), `harness/brief/prefix.js` (the standard prefix),
  `harness/brief/generate.ts` (`numbersIn`), `harness/brief/late-notes.ts` (the red rule).

## Finished (2026-12-07)

BUILD.md's check for N3, each line:

- Each of the nine shapes starts with the prefix and calls step(label, ...): passed. `node harness/brief/shapes.ts
  check` prints "9 shapes pass"; shapes.test.ts holds each shape's prefix byte for byte to prefix.js and prefix.js
  to the skill's SKILL.md block.
- An agent killed mid-stage is revived by the skill and the stage completes: passed (runner.test.ts: the unit stalls,
  `advance` prints the revive line, `wf_revive.py` plans, stages and reruns it, the rerun calls no agent for the
  architect or either unit, and T1 merges).
- A note appended mid-stage shows as `taken` in the result: passed (runner.test.ts; `results/T1/r1/p0.json`).
- A row nobody takes turns `advance` red after one cycle: passed, with `advance` carrying integrate.ts's edits (from
  the mirror, and on the integrated scratch copy). The real advance.ts gets them when the integrator applies them.
- A generated brief names targets and restates no number: passed (briefs.test.ts, every seat of every round).

Suite: 56 tests in 4 files, about two seconds. `tsc -p harness` clean. No `notes/owner-late-notes.md` existed at the
start or the end. No sim or lab pass ran; no browser or server was started.
