# Wave 3a: N2 and N3 integrated

2026-12-07. The integrator's record for two units of `docs/yard/harness/BUILD.md` wave 3. Base: trunk 47025553.
Working notes: `notes/harness-wave-3a.notes.md`. No `notes/owner-late-notes.md` existed at the start or the end.

| Unit | Commit |
|---|---|
| N2, lanes and `stage end` | 493074d8 |
| N3, shapes, briefs, late notes | e6529f25 |

## What the integration added

Every new path belonged to N2 or N3, except `harness/test/stage/**`: N2's tests, on no unit's list (N2 named it as a
departure). It went in with N2. No builder had changed a tracked file.

- `harness/cmd/advance.ts`: N3's 13 edits applied with `node harness/brief/integrate.ts apply`. Generated briefs
  replace the placeholder, the launch line's args gain `worker` and `agents`, and step 3 journals late-note rows taken
  and red. A red row is printed, sets `notes` in the outcome and makes `advance` exit 1. STATUS.md gets a late-notes
  line.
- `pnpm game` (`loops/game.ts`): "harness shapes and briefs", N3's tests (57, about 2 s).
- `pnpm game:soak` (`loops/soak.ts`): "stage tests", N2's tests on scratch repositories (22, about 55 s). They are too
  slow for `pnpm game`, which is already over its 90 s.
- `loops/README.md` says both.
- `harness/check-files.txt` guards `harness/run/{lanes,guard,pin,push,stage}.ts` and
  `harness/brief/{shapes.ts,prefix.js,generate.ts,late-notes.ts}`.
- `harness/ledger/rows.json`: 13 rows bound (below).
- `harness/run/state.ts` exports `workFor`, and `harness/brief/cast.ts` reads it. Before, cast.ts held a copy (N3's
  open item).
- `pnpm install --offline`: the lock is unchanged. No unit added a package or a script line. `yard stage`, `yard brief`
  and `yard note` are found by name.

## N2: lanes and `stage end`

**What exists.**

- `pnpm yard stage start` gives a stage the branch `yard/<game>/<stage>`, made from the trunk with `git switch -c` in
  a clean lane. It refuses a dirty lane, a lane another stage holds, and a branch with unmerged work. Nothing is
  reset.
- `checkpoint` commits exactly one unit's paths.
- `stage end` first refuses, writing nothing, on any of these: uncommitted work, a process left in a lane, a path
  outside the stage's lanes, a check file, a moved release pin, a source file shrunk by half with no `Shrinks:`
  reason, a key, an address or this machine's names, or a late-note row the results leave unlisted. Then it fetches,
  merges the trunk in, runs the lane's loop within its budget, fast-forwards the trunk under a local lock and pushes.
- Other commands: `stage drop` (F4's dropped variant, its branch kept under `dropped/`), `stage pin` (F7 only, with
  the owner's words), `stage gate` (`yard check` run by the lane's tree) and `stage lanes [--make]`.
- The lane config and the lane records live in the git common dir: they hold absolute paths, so they are never in the
  tree.
- Every git call passes one never-list: no stash, reset --hard, clean, rebase, forced push or forced branch change.

**What its check proved.** All six lines of BUILD.md's check pass, rerun here: 22 tests on scratch repositories in the
OS temp folder, in 55 s at load 13 to 19. No temp folder, process, worktree or `yard/` branch was left behind.

| BUILD.md line | Result |
|---|---|
| A planted stage that raises a word target, edits the anchor and moves the release pin is refused on all three | Refused with 5 faults: check-file on words.ts; check-file and path.outside on the anchor; path.outside and pin.moved on release.json. Run again, the same faults, nothing written |
| A stage that leaves a process fails its end | Refused on both processes: one working in the lane, one naming it in its command. Merged once they were gone |
| A dirty lane refuses `stage start` | Refused on each dirty file, no branch made, by the function and by `yard stage start` (exit 1) |
| Run twice, `stage end` leaves the same state | The same refs, lanes and records after a second run, failed at the loop and merged |
| A rejected push is retried, and a hung push ends with its fault code | Retried after "try 1 of 3" and merged. A hung pre-receive hook ended at its 2 s limit as push.hung, exit 3, with none of its processes left. The next run pushed |
| Each unit's result is a checkpoint commit | One commit per unit, holding its paths only. A neighbour's half-written file stays uncommitted and refuses the end |

**My plant.** I made the guard read only a rename's new path. All 21 tests stayed green. With the plant, a stage that
moves the word targets' file aside with `git mv` merges: git reports the move once, as a rename, and the check file
leaves under a new name. The code was right; no test held it. Regression test: a check file moved aside, and another
lane's file moved into the stage's own, are each refused by the old path. It fails on the plant ("merged") and passes
without it.

**Open.**

- **`advance` never calls stage end.** It does not call `stage start` at launch, `gateInLane` at the gate or
  `endStage` on a pass either. Its merge is still N1's stub, which records this tree's HEAD. `withStageEnd`, which
  turns a refused end into the blocking gate `run.stage-end`, exists and is tested, but nothing calls it. It is also
  not settled how a shape's agents work in a lane's worktree: the Workflow tool starts them in the session's folder,
  and a brief may not name an absolute path. No unit of BUILD.md has advance.ts on its list for this. Large.
- L86 against today's numbers: `pnpm game` ran 109 s and 125 s here against `loop.game`'s 90 s. Every gameplay stage
  end fails as loop.over-budget until N4's bench sets `budgetScale` (at most 2) or the loop gets faster.
- No lane holds `docs/yard/<game>/` (T1's research, DESIGN 8.2), `yard/loops/`, `yard/package.json` or the lock, so
  `stage end` refuses any stage that writes them. A game's `game.json` can add paths to a lane (`lanes`, read at the
  base), so Y1's scaffold should declare T1's research folder there. Otherwise DESIGN 2.3's table needs a row.
- Lane worktrees are full checkouts, and each carries the tracked art (about 2.7 GB). `stage lanes --make` does not set
  up sparse checkout: Y1's or N4's disk plan.
- The registered gates planned for L83, L86 and P11 (`run.no-process-left`, `run.lane-loop-budget`,
  `run.stage-diff`) are not built. The rows are bound as defaults on the code that refuses (below).
- Not run, because each would make worktrees and branches in this repository: real lanes here
  (`stage lanes --make`), and any stage start or end on the real trunk.

## N3: shapes, briefs, late notes

**What exists.**

- **The shapes.** Nine workflow scripts in `harness/shapes/`. Each is a pure `meta` literal, the revive skill's
  standard prefix pasted byte for byte (`harness/brief/prefix.js`), one common block (`common.js`) and a short body.
  Every agent runs through `step(label(...))` with a two-line prompt: worker.md, then its brief. Each shape returns
  the fields `advance` reads, every agent's own result, the merged `late_notes` (taken by any seat is taken) and
  `stopped`. `node harness/brief/shapes.ts paste` rewrites the pasted blocks; `check` holds every shape to the rules.
- **The briefs.** `harness/brief/generate.ts` writes one brief a seat from `harness/head.md`, the ledger rows bound to
  the stage, the targets its checks read (named, never their numbers), the inputs as `run/`-relative paths and the
  seat's duty (`roles.ts`). `cast.ts` says who sits in a round. `pnpm yard brief <stage> --game <id>` prints them
  without writing.
- **Late notes.** `pnpm yard note` appends a row to `runs/<game>/late-notes.md` and `--place` places one.
  `late-notes.ts` says where each row stands: taken, placed, open or red.

**What its check proved.** All five lines pass, rerun here: 57 tests in 2 s with the skill's own `wf_revive.py`, now
against the applied advance.ts and not N3's mirror.

| BUILD.md line | Result |
|---|---|
| Each of the nine shapes starts with the prefix and calls `step(label, ...)` | `node harness/brief/shapes.ts check`: "9 shapes pass". prefix.js equals the skill's block in SKILL.md (diffed by hand too) |
| An agent killed mid-stage is revived by the skill and the stage completes | A unit stalls. `advance` prints the revive line. `wf_revive.py` plans (reuse, reuse, revive), stages and reruns. The rerun calls no agent for the architect or either unit, and T1 merges |
| A note appended mid-stage shows as `taken` in the result | `results/T1/r1/p0.json` lists LN1 taken by the integrator; the journal holds `note-taken|LN1` once |
| A row nobody takes turns `advance` red after one cycle | Open while T2 runs. Red once T2 returns with it `not mine`: `advance` exits 1 and STATUS.md says so. Placing the row clears it |
| A generated brief names targets and restates no number | Every seat of every round of every stage (over 300 briefs, the real ledger and registry) names its checks and their targets, and `numbersIn` finds no number |

I checked the stub runtime against this machine's real workflow records, read only. Its journal rows (launched,
started, result, failed) and the record's fields that `advance` reads (result, status, durationMs) and `wf_revive.py`
reads (scriptPath, script, args) are the real ones. The real journal rows also carry a `key`, which neither reader
uses.

**My plant.** I made the brief write worker.md's folder as passed, not under `~`. All 56 tests stayed green: every
test's worker.md lives in the temp folder, so nothing ever ran `homeRelative` on a home path. On a real machine every
brief, which git tracks in `runs/<game>/briefs/`, would carry the account name. The code was right; no test held it.
Regression test: a brief whose worker.md is under the home folder opens with `Read ~/...` and holds no home path. It
fails on the plant and passes without it.

**Open.**

- "Lines every brief carries" prints every row held by a brief line, bound or pending. In a G4 brief that is 26 rows,
  many for other stages (story beats, art tools). Binding a row to its stages is intake's job (N5).
- Owner numbers written in words pass `numbersIn`: L72-ten ("At ten drinks the detective refuses another.") and L43
  ("about one run in four"). Once D1 or Z2 binds them to a check, every brief of that stage restates them.
- Times. The red rule reads when a result came back from the journal, and N2's end reads it from the result file's
  time. Both are when `advance` collected the result, not when the agents last read the file. A row added in between
  is listed by no one: it turns red after the cycle and refuses that stage's end.
- No real workflow, agent or model call ran. Stage texts (`harness/stages/<stage>.<seat>.md`) do not exist yet; each
  brief says so and gives the seat's duty. The acceptance run writes them.

## Ledger rows

`yard ledger check` exits 0. Pending: 138, down from 151 (D1 36, Z2 22, D2 15, Y1 12, Z1 12, X5 8, M2 5, Q6 5, S2 5,
N4 4, Q4b 4, N5 2, R1 2, X4 2, E3 1, Q5 1, U0 1, V1 1). Held by prose alone: 10.

Bound now, 13 rows:

| Unit | Row | Holder |
|---|---|---|
| N2 | L83 | default, `harness/run/stage.ts` (a process in a lane refuses the end; the end reaps what it started) |
| N2 | L86 | default, `harness/run/lanes.ts` (one loop a lane, within its budget at the merged head) |
| N2 | L93 | default, `harness/run/push.ts` (every merge pushes the trunk; a rejected push is retried) |
| N2 | L97 | default, `harness/run/pin.ts` (`games/<id>/release.json` names the commit the shelf builds) |
| N2 | L98 | default, `harness/run/guard.ts` (only F7 moves a pin, and only with the owner's yes) |
| N2 | P11 | default, `harness/run/guard.ts` (a source file shrunk by half needs a stated reason) |
| N2 | P12 | default, `harness/run/stage.ts` (a worktree a lane, a branch a stage, a checkpoint a unit) |
| N3 | L48 | default, `harness/head.md` (the never-list; shapes launch with no question asked) |
| N3 | L88 | default, `harness/shapes/look-fix.js` (a look's defects go straight to the fixer) |
| N3 | P7 | brief line "Every real defect gets a regression test that fails without its fix; name it in your result's `tests`.", observed in each fix seat's `tests` |
| N3 | P15 | default, `harness/brief/generate.ts` (every brief names its seat's notes file) |
| N3 | P16 | default, `harness/shapes/several.js` (drafts side by side; author and build fan a split out) |
| N3 | P18 | default, `harness/brief/shapes.ts` (the prefix and `step()`; a stopped unit is revived, never retried fresh) |

L83, L86 and P11 waited on registered gates (`check:gate:run.*`). They are bound as defaults because the rule is
code in `stage end`, which refuses before any merge, and the gates are not built. Nothing is left pending on N2 or
N3.

## The loops at the merged head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers | Green: 125 s at load 14 to 35 after step 1, and 109 s at load 15 to 19 at the final tree, which the commits hold byte for byte. 3343 fast tests, the harness (58), the shapes and briefs (57), the screen checks (42), the art check (14, 10 skipped), every typecheck, `wiki:check`, the ledger check |
| N2's tests (the new `game:soak` step), run directly | 22 pass, 55 s |
| N1's dry run (`game:soak`), run directly against the applied advance.ts | 26 pass, 65 to 75 s |

## What I did not run, and why

- `pnpm game:soak` as a whole: its other steps are the gameplay soak and the fire census. No unit here changed them,
  and the census is a sim on a machine where another run measures. I ran its two harness steps directly.
- The graphics loops: not this wave's, and `gfx:input` is red on the trunk on known client faults.
- No sim, no lab pass, no real workflow and no model call: no unit needed one.
- Real lanes in this repository, or any stage start or end on the real trunk: either would create worktrees and
  branches here.
