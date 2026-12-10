# T1 r2 gap-briefs: the plan

The research has no gap. Round 1's gate passed the research and refused only the stage's end, for a fault in the
words lane's checkout: the shell's packages were never installed there. This round plans one unit, `confirm`, which
changes nothing. It checks that the lane's tree is as round 1 left it and that the research's own tools pass.

## What round 1's gate found

`run/verdicts/T1.json`, at the lane's commit `94d97487c`:
- `session.judged`: **pass**. The session read the research against the gate's words by hand.
- `run.stage-end`: **fail**, `loop.failed`. `pnpm game` failed at the merged head. Every failure is a type check or a
  test that reaches `yard/packages/shell`: `react`, `vite/client` and `@yard/protocol` do not resolve
  (`run/results/T1/r1/stage-end.log`; the whole output is in the run's ending log).

Round 1's integrator found the same 11 failing steps of 35 at the base, before any unit's work, and filed ask
`T1-lane-deps` to the harness (`run/results/T1/r1/p0/integrator.md`, step 7).

## The cause

- The lane's checkout has `yard/node_modules` but no `yard/packages/shell/node_modules`.
- The same `yard/` tree type-checks in the trunk's checkout, where the shell's packages are installed:
  `tsc -p packages/shell --noEmit` exits 0 there (1,483 files) and fails in the words lane on `vite/client`. The two
  `yard/` trees differ only in `yard/runs/`.
- Why the packages were never installed (`yard/harness/run/stage.ts`):
  - `startStage` moves a lane to a new branch from the trunk with `git switch` and installs nothing.
  - Only `trunkIntoLane` installs (`installAfterMerge`), and only after a merge that moves a package file.
  - The words lane last held delve's T1, at a commit of 2026-12-07. `packages/shell` was added on 2026-12-08. beast's
    T1 switched the lane straight to the trunk, so no install ran. Later merges (`94d97487c`, `bd7f4c159`) moved no
    package file, so none ran then either.
- The harness lane has no `packages/shell/node_modules` either.

This is the harness's to fix. Ask `T1-lane-switch` (filed this round, to `harness`) names the exact path that skipped
the install. `T1-lane-deps` (round 1) names the missing packages.

## The unit

One unit. No two units share a path, since there is one.

### `confirm`

- **Paths:** `docs/yard/beast/research`. It writes nothing there. The path is declared because a checkpoint refuses a
  unit with no path (`stage.ts`, `path.none`). Its checkpoint commits nothing new.
- **Writes nothing in the lane.** No edit, no retag, no rewording of a source's title, a file's name or a quotation.
  No `pnpm install` and no `node_modules`: installing the lane's packages is the harness's (the two asks above).
- **Step 1, the tree.** In the lane (`pnpm yard stage where T1 --game beast` prints it):
  - `git status --porcelain` lists nothing. Ignored `__pycache__/` folders are fine.
  - `git diff --name-only 94d97487c HEAD -- docs/yard/beast` lists nothing. `94d97487c` is the commit round 1's gate
    read.
  - `git diff --name-only <the trunk> HEAD -- . ':!yard/runs' ':!docs/yard/beast'` lists nothing.
- **Step 2, the tools' tests.** From `docs/yard/beast/research`, with `-B` so nothing is written:
  - `python3 -B -m unittest discover -s tools -p test_tools.py`: 29 tests, OK.
  - `python3 -B -m unittest discover -s entries -p test_entries.py`: 31 tests, OK.
  - `python3 -B -m unittest discover -s references -p test_measure_refs.py`: 28 tests, OK.
- **Step 3, the research's own checks.** From the same folder:
  - `python3 -B tools/tags.py --map beast research.md look.md genre.md licence.md format.md comedy.md capture.md engine-costs.md what-binds.md`:
    exit 0, nothing listed.
  - `python3 -B tools/belongs.py lint`: exit 0, 7 files, 263 rows.
  - `python3 -B tools/belongs.py check research.md --section 4.4`: exit 0.
  - `references/references.json`: 41 references, 0 failed, method `6fb7d8d6992a`.
- **If a check fails**, report it with its command and output as a finding for this round's fixer. Do not fix it in
  this unit.

I ran every step above at the lane's head `bd7f4c159` while planning. Each gave the result written there.

## What the rest of the round meets

- **Integrator:** nothing to commit. Its run of `pnpm game --game beast` fails the same 11 of 35 steps, which are the
  base's (`T1-lane-deps`, `T1-lane-switch`).
- **The gate:** the session judges it by hand, as in round 1. The research is the same work round 1's judgment read.
- **The stage's end:** it runs `pnpm game` again in the lane. It fails again the same way unless the words lane's
  packages are installed first. The install the harness runs after a merge is `pnpm install --frozen-lockfile` in the
  lane's `yard/` folder (`stage.ts`, `installAfterMerge`; this machine's lanes config names no other).

## The gate, part by part

The words are in `yard/harness/graph.ts`, stage `T1`.
- **Every claim tagged read, counted, inferred or judged.** Done in round 1 and unchanged. `tools/tags.py` with
  beast's map lists nothing on `research.md` and the eight readers at `bd7f4c159`.
- **The references, with no stops.** Done in round 1 and unchanged. `references/references.json` holds 41 measured
  references with none failed; `references/test_measure_refs.py` passes.

## Reading the gate again

The brief names the line that reads a failed round's gate again without spending a round:
`pnpm yard advance --game beast --regate T1 --why "<what was fixed>"`. It does not apply now.
`yard/harness/cmd/advance.ts` refuses a regate once the fix round the failure opened has launched, and this round
(`wf_8ee28f1a-fe3`) has launched. So the way through is the install before this round's gate. Then this round's end
runs the loop on a lane whose packages resolve, over the same research.

## Asks

- Filed: `T1-lane-switch` (to `harness`, `yard/harness/run/stage.ts`): install after `startStage`'s switch and the end's
  switches when a package file moved, and run the install once in the words and harness lanes now.
- Waited on: `T1-lane-deps` (round 1, to `harness`).
- The other open asks from round 1 (`T1-tools`, `T1-census-holders`, `T1-notice`, `T1-refs`, `T1-ln12-rows`,
  `T1-entries-check`, `T1-credits`) block no stage end and are unchanged.

## Decisions

1. **The round is a harness fault, not a research gap.** The role's line says the gate found gaps, but the verdict
   passed the research. Overrule: a late note or the session naming a research gap. A gap-briefs round then plans it.
2. **I did not install the lane's packages.** `node_modules` is no path of the words lane, and lane installs are the
   harness's code. Overrule: the session runs `pnpm install --frozen-lockfile` in the words lane's `yard/` before this
   round's gate.
3. **A second ask beside `T1-lane-deps`.** That ask's fix ("when a lane is made") misses the stage-start switch that
   skipped the install. Overrule: decline `T1-lane-switch` with `pnpm yard ask`.
4. **No halt in this result.** A result's halt fails the stage (`haltRun`), which then needs the owner's `--resume`,
   and a failed stage cannot be read again. Overrule: the session halts the run by hand.

## Done and open

Done:
- Read round 1's verdict, gate log, stage-end log and reports. The research passed. Only the stage's end failed, for
  the lane's missing shell packages.
- Found where the install was skipped, and proved the cause on the same tree in the trunk's checkout.
- Ran the unit's checks at the lane's head: all pass.
- Planned one unit, `confirm`, that changes nothing. Filed `T1-lane-switch`.

Open:
- T1's stage end fails `pnpm game` until the words lane's shell packages are installed. Waits on `T1-lane-deps` and
  `T1-lane-switch`.
- The harness lane has the same missing packages (in `T1-lane-switch`).
