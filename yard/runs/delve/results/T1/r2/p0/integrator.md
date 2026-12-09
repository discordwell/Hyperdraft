# T1 r2 p0, integrator: one unit, nothing to join, the loop passes

Stage T1 (research) of `delve`, round 2, shape `build`. The lane is words (`yard-trunk-lanes/words`, branch
`yard/delve/T1`). Paths start at that lane's root. The research folder is `docs/yard/delve/research/`. I wrote
nothing in the lane. The only files I wrote are this report and `run/notes/T1-r2p0-integrator.md`.

## The join

The plan had one unit, `confirm` (`run/results/T1/r2/p0/unit-1-confirm.md`). It wrote nothing in the lane, so
there is no work to join and no checkpoint to commit.

| Check | Got |
|---|---|
| HEAD | `4e8bef13` (`checkpoint(delve T1): T1 r1`), the commit the unit measured |
| `git status --porcelain` | nothing, before and after the loop |
| Merge base with the trunk | `90876505` |
| What the fixer left uncommitted (LN11) | nothing: `4e8bef13` holds its 13 files |
| Open asks to words | none: all 7 rows in `run/asks.jsonl` are from words |

## The whole-game loop

`pnpm game --game delve --workers 4`, from the lane's `yard/`, at a load near 8: **ok in 61.5 s**, exit 0.

- Fast tests: 181 files, 3429 pass, 1 skipped.
- Every `tsc` step passes, `tsc games/delve` among them, and so does the client's contract compile.
- The ledger check, the harness tests (83), shapes and briefs (57), intake (60), screen checks (42), story checks
  (36, 1 skipped), art checks (14, 10 skipped) and play-server (5) all pass.
- `game.json` names no wiki yet, so `pnpm wiki:check --game delve` does not apply.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts`. The unit ran its evidence at `4e8bef13`, and the head is still
that commit, so its counts hold for the joined change.

| Part | Done | Where |
|---|---|---|
| Every claim tagged read, counted, inferred or judged | `tools/tags.py` lists 3 in `research.md` and 19 in the eight readers and `parity.md`. All are non-claims (captions, legends, scope lines). There is no unresolved citation. These are round 1's counts. | research.md "The gate", line 1; unit-1-confirm.md section 3 |
| 40 references with no stops | `tools/refs.py check` exits 0 and prints nothing. `refs.py new` prints no entry. There are 600 references. 43 visual references are measured for hue, chroma and edge across 253 pictures, and none failed. | research.md "The gate", line 2; `references/references.json`; unit-1-confirm.md section 3 |
| The tools' own tests | 22, 17 and 13 pass, each run alone | unit-1-confirm.md section 2 |

## The stage end (not the gate's words)

I ran the trunk's fixed guard (`secretsIn` at `9a9be635`) over the lane's diff, `90876505` to `4e8bef13`. It
still lists 3 `secret.address` faults:

- `docs/yard/delve/research/look.md:848`
- `docs/yard/delve/research/references/references.json:12770`
- `docs/yard/delve/research/references/sources.json:1706`

All three are the second Veloren picture title. Its clock time has no zero-led part. The stage end imports
`guard` from the harness it runs (`harness/run/stage.ts:492`), and the trunk has no guard commit after
`9a9be635`. So T1's stage end will refuse again on these three lines until the harness acts on ask `T1-clock`.
LN11 rules out rewriting the title, and `guard.ts` belongs to the harness lane. This report names the title by
file and line only.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN11.

- LN1 taken: the round ran inside the harness's stage and lane, and I ran its loop.
- LN2 not mine: how a turn plays is T3's.
- LN3 not mine: the defining mechanic is T3's.
- LN4 taken: the block-world research stands unchanged at `4e8bef13`, and the loop passes on it.
- LN5 not mine: Four Dollars' animation. Ask `T1-ln5-scope` stands.
- LN6 taken: no reading was repeated. The T1 row's debts were met in round 1.
- LN7 not mine: placed at T2. This round names, draws and sounds nothing.
- LN8 not mine: the story is T2's.
- LN9 not mine: the look is T6's.
- LN10 not mine: the drafts are T3's.
- LN11 taken: the fixer left nothing uncommitted, so I committed nothing. No title was rewritten. The guard's
  remaining miss is ask `T1-clock`.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| No checkpoint commit | An empty checkpoint commit | The unit added no path, and the brief's checkpoint names the paths it adds | Ask for an empty commit at the unit's result |
| The loop ran on 4 workers | The default of the fast cores less 4 (8 here) | The load was near 8, and `loops/game.ts` gives its budget on 4 workers | Run it with the default |
| I did not rerun `tags.py`, `refs.py` or the tools' tests | Rerun them | The head is the commit the unit measured, and the tree is clean | Rerun them at the stage end |

## What was done and what is open

**Done:** checked that the lane is clean at `4e8bef13`, the commit the unit measured. Nothing was left to join
or commit. Ran the whole-game loop: ok in 61.5 s. Ran the trunk's guard over the lane's diff: 3 faults, the
same as the gap-briefs report found.

**Open, worst first:**

- T1's stage end will refuse on the three lines above until the harness acts on ask `T1-clock`. Worst 3.
- Round 1's open items stand: the asks `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`,
  `T1-ln4-holder` and `T1-art-poses`; `check.md`'s 30 untagged blocks; the 9 tool mutations that change no
  output; section 8's unreached sources. Worst 1.
