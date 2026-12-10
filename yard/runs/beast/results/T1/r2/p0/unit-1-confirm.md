# T1 r2 unit-1-confirm: the research is as round 1 left it, and its checks pass

Unit `confirm` of the gap-briefs plan (`run/results/T1/r2/p0/gap-briefs.md`). It wrote nothing in the lane. Every
step of the plan gave the result the plan names. There is nothing for a fixer.

## Where

- Lane: the words lane (`pnpm yard stage where T1 --game beast`), branch `yard/beast/T1`, head `bd7f4c159`.
- Trunk: `yard-trunk` at `add76bcef`.
- Python 3.12.12. Every Python command ran with `-B`.

## Step 1, the tree

| Check | Result |
|---|---|
| `git status --porcelain` | nothing listed, before and after this unit's checks |
| `git diff --name-only 94d97487c HEAD -- docs/yard/beast` | nothing listed |
| `git diff --name-only yard-trunk HEAD -- . ':!yard/runs' ':!docs/yard/beast'` | nothing listed |

The ignored `__pycache__/` folders under `research/entries`, `research/references` and `research/tools` were written
before this unit ran. Their newest file is about half an hour older than this unit's first test.

## Step 2, the tools' tests

From `docs/yard/beast/research`:

| Command | Result |
|---|---|
| `python3 -B -m unittest discover -s tools -p test_tools.py` | 29 tests, OK, exit 0 |
| `python3 -B -m unittest discover -s entries -p test_entries.py` | 31 tests, OK, exit 0 |
| `python3 -B -m unittest discover -s references -p test_measure_refs.py` | 28 tests, OK, exit 0 |

## Step 3, the research's own checks

From the same folder:

| Command | Result |
|---|---|
| `python3 -B tools/tags.py --map beast research.md look.md genre.md licence.md format.md comedy.md capture.md engine-costs.md what-binds.md` | exit 0, nothing listed |
| `python3 -B tools/belongs.py lint` | exit 0, `7 files, 263 rows read` |
| `python3 -B tools/belongs.py check research.md --section 4.4` | exit 0 |
| `references/references.json` | 41 references, 0 failed, method `6fb7d8d6992a` |

One check beyond the plan: the method is the first 12 hex digits of the SHA-256 of the art check's `measure.py`
(`references/measure_refs.py`, `method()`). `yard/tools/art/check/measure.py` hashes to `6fb7d8d6992a` at the
lane's head and at the trunk's head. The references were measured with the art check's current script.

## The gate, part by part

The words are stage `T1`'s `gate` in `yard/harness/graph.ts`.

- **Every claim tagged read, counted, inferred or judged.** Unchanged since round 1's judged pass. `tools/tags.py`
  with beast's map lists nothing on `research.md` and the eight readers at `bd7f4c159`.
- **The references, with no stops.** Unchanged since round 1. `references/references.json` holds 41 measured
  references, none failed. That meets the count in the gate's words. `references/test_measure_refs.py` passes.

## Asks

No open ask is addressed to `words`. This unit filed none. The stage's end still waits on `T1-lane-deps` and
`T1-lane-switch` (both to `harness`).

## Done and open

Done:
- Ran the plan's three steps at the lane's head. Every check gave the plan's result.
- Confirmed the references' method matches the art check's `measure.py` at both heads.

Open:
- T1's stage end runs `pnpm game` in the words lane. It fails until the lane's shell packages are installed. That
  waits on `T1-lane-deps` and `T1-lane-switch`.
