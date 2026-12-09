# T1 r2 p0, unit-1-confirm: the lane is as round 1's fixer left it, and its tests pass

Stage T1 (research) of `delve`, round 2, unit `confirm` of the gap-briefs plan. The lane is words
(`yard-trunk-lanes/words`, branch `yard/delve/T1`). Paths start at that lane's root. The research folder is
`docs/yard/delve/research/`. I wrote nothing in the lane. The only files I wrote are this report and
`run/notes/T1-r2p0-unit-1-confirm.md`.

The bar (LN11): the tree is as round 1's fixer left it, and the tools' tests pass. **Met.** No step missed.

## 1. The tree

| Check | Expected | Got |
|---|---|---|
| `git status --porcelain` | nothing | nothing, before and after every run below |
| HEAD | `4e8bef13` or a later commit that leaves the research folder unchanged | `4e8bef13` (`checkpoint(delve T1): T1 r1`), no later commit |
| `git diff --stat 4e8bef13 HEAD -- docs/yard/delve/research` | nothing | nothing |
| `git diff --name-only 83f3b094 4e8bef13` | the fixer's 13 files | exactly those 13: `craft-build-dig.md`, `deckbuilders.md`, `engine-costs.md`, `engine/probe-search.test.ts`, `engine/probe-search.ts`, `genre.md`, `references/test_measure_refs.py`, `research.md`, `siege-and-space.md`, `tools/readers.py`, `tools/refs.py`, `tools/test_tools.py`, `what-binds.md` |

The checkpoint already holds the fixer's work. The integrator has nothing to commit.

## 2. The tools' tests

Each suite ran alone, with no worker pool. None timed out.

| Suite | Run from | Fixer's count | Got |
|---|---|---|---|
| `python3 -B tools/test_tools.py` | research folder | 22 pass | 22 ok, exit 0 |
| `python3 -B references/test_measure_refs.py` | research folder | 17 pass | 17 ok, exit 0 |
| `node --test ../docs/yard/delve/research/engine/probe-search.test.ts` | `yard/` | 13 pass | 13 pass, 0 fail, exit 0 |

## 3. The gate, part by part

The gate's words in `yard/harness/graph.ts` have two parts. These outputs are the session's evidence. They add
no new bar.

| Part | What I ran (from the research folder) | Fixer's count | Got | Where it is |
|---|---|---|---|---|
| Every claim tagged read, counted, inferred or judged | `tools/tags.py research.md` | 3 listed | 3 listed: lines 108, 1034 and 1218. These are "Strongest first." and two one-line captions, none a claim. No unresolved citation. | research.md "The gate", line 1 |
| The same | `tools/tags.py` on the eight readers (`genre.md`, `deckbuilders.md`, `craft-build-dig.md`, `siege-and-space.md`, `look.md`, `story-sources.md`, `what-binds.md`, `engine-costs.md`) and `parity.md` | 19 listed | 19 listed: scope lines, tag legends and captions, none a claim. No unresolved citation. | the same |
| The reference count with no stops | `tools/refs.py check` | exit 0 | exit 0, nothing printed | research.md "The gate", line 2; References 1 to 600 |
| The same | `tools/refs.py new` | nothing printed | nothing on stdout, exit 0. Stderr has its summary line: 0 new entries. | the same |
| The visual references (DESIGN 2.2's T1 row) | read `references/sources.json` and `references/references.json` | 43 references, 253 pictures, none failed | 43 listed, 43 measured, 253 pictures, `failed` empty | research.md finding 18 |

`tags.py` exits 1 on both runs because it lists the non-claims. Round 1's count already included them, so
this is not a miss.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN11.

- LN1 taken: the unit ran inside the harness's stage and lane, with the lane's own tools.
- LN2 not mine: how a turn plays belongs to T3.
- LN3 not mine: the defining mechanic belongs to T3.
- LN4 taken: the block-world research stands unchanged at `4e8bef13`, and its checks pass (sections 1 and 3).
- LN5 not mine: Four Dollars' animation. Ask `T1-ln5-scope` stands.
- LN6 taken: I repeated no reading. The T1 row's debts were met in round 1. This unit reran the measure tests
  and the reference checks: 43 visual references were measured, and none failed.
- LN7 not mine: placed at T2. This unit names, draws and sounds nothing.
- LN8 not mine: the story belongs to T2.
- LN9 not mine: the look belongs to T6.
- LN10 not mine: the drafts belong to T3.
- LN11 taken: the unit changed nothing and confirmed the tree and the tests. The fixer left nothing
  uncommitted, and no title was rewritten.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| The "eight reader files" are `readers.py`'s merged readers. That is its `READERS` list without `check.md`. | Include `check.md` | `tools/readers.py` `MERGED`; research.md's gate puts `check.md`'s 30 on a separate line | Run `tags.py` on `check.md` too. It lists 30, as round 1 states. |
| `tags.py` exiting 1 counts as a match | Count it as a miss | The plan's expected count is "3 listed" and "19 listed", and the tool exits 1 whenever it lists | Make the bar `tags.py` exit 0. That means tagging or exempting the 22 non-claims. |
| "Nothing printed" for `refs.py new` means an empty stdout | Require an empty stderr too | The entries go to stdout. The summary line goes to stderr. | Move the summary line or require silence on both. |
| I did not rerun the push guard | Rerun `secretsIn` over the lane's diff | The bar names only the tree and the tests. The guard belongs to the harness lane, and the gap-briefs report already ran it. | Add a guard run to the unit. |

## What was done and what is open

**Done:** checked the tree: it is clean at `4e8bef13`, the checkpoint holds exactly the fixer's 13 files, and
nothing is left to commit. Ran all three test suites alone: 22, 17 and 13 pass. Reran the gate's tools:
`tags.py` lists 3 and 19, with no unresolved citation; `refs.py check` exits 0; `refs.py new` prints no entry.
All of these match round 1's counts.

**Open, worst first:**

- From the gap-briefs report: the fixed push guard still reads the second Veloren picture title as an address,
  on three lines (`look.md:848`, `references/references.json:12770`, `references/sources.json:1706`). The
  stage end refuses again unless the harness acts on ask `T1-clock` first. I did not rerun it. Worst 3.
- Round 1's open items stand: asks `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`, `T1-ln4-holder`
  and `T1-art-poses`; `check.md`'s 30 untagged blocks; the 9 tool mutations that change no output; section 8's
  unreached sources. Worst 1.
