# T1 r2 p0, gap-briefs: one unit that confirms

Stage T1 (research) of `delve`, round 2, shape `build`. The lane is words (`yard-trunk-lanes/words`, branch
`yard/delve/T1`). Every path below starts at that lane's root. The research folder is `docs/yard/delve/research/`.

## The gap this round fills

Round 1 passed the session's by-hand gate. It failed only at the stage end: the push guard read two Veloren
picture titles as IP addresses (`run/verdicts/T1.json`, `run.stage-end`, six faults). LN11 sets this round: one
unit that changes nothing, that confirms the lane's tree is as round 1's fixer left it and that the tools' tests
pass. The integrator commits what the fixer left uncommitted. Nobody rewrites a title.

What the lane holds now:

- The lane is clean at `4e8bef13` (`checkpoint(delve T1): T1 r1`). That checkpoint holds exactly the fixer's 13
  files, so nothing is left uncommitted for the integrator to commit.
- The trunk's guard fix (`9a9be635`) clears only one of the two titles. I ran the fixed `secretsIn` over the
  lane's diff (merge base `90876505` to `4e8bef13`). It still lists `secret.address` at `look.md:848`,
  `references/references.json:12770` and `references/sources.json:1706`. All three are the second Veloren title,
  whose clock time has no zero-led part. The next stage end will refuse on these three lines until the harness
  widens its fix. `guard.ts` is the harness lane's, so this goes to the harness as ask `T1-clock`, not to a unit.

## The gate, part by part

The gate in `yard/harness/graph.ts`: every claim tagged read, counted, inferred or judged; 40 references with no
stops.

| Part | State | Where | This round |
|---|---|---|---|
| Every claim tagged | Met in round 1. `tags.py`: research.md sections 1 to 8, 3 listed (non-claims); the readers and `parity.md`, 19 listed (scope lines, legends, captions); no unresolved citation | research.md "The gate" line 1; `run/results/T1/r1/p0/fixer.md` | Unit `confirm` reruns `tags.py` and states its counts |
| 40 references | Met in round 1. 600 entries; 43 visual references measured for hue, chroma and edge; `refs.py check` exits 0 | research.md "The gate" line 2; `references/references.json` | Unit `confirm` reruns `refs.py check` and `refs.py new` |
| The stage end (not the gate's words; it failed round 1) | 3 of round 1's 6 faults remain under the fixed guard | the three lines above | Ask `T1-clock` to the harness |

## The unit

### `confirm`

**Paths:** `docs/yard/delve/research/**`. The unit reads this folder and runs its tests, and writes nothing in it.
The only files it writes are its report and its notes under `run/`.

**Bar:** the lane's tree is as round 1's fixer left it, and the tools' tests pass (LN11). Nothing more.

Steps, in the words lane:

1. **The tree.**
   - `git status --porcelain` prints nothing.
   - `git diff --stat 4e8bef13 HEAD -- docs/yard/delve/research` prints nothing. HEAD may be a later commit
     only if it changes nothing in this folder.
   - `git diff --name-only 83f3b094 4e8bef13` lists exactly these 13 files, all under
     `docs/yard/delve/research/`: `craft-build-dig.md`, `deckbuilders.md`, `engine-costs.md`,
     `engine/probe-search.test.ts`, `engine/probe-search.ts`, `genre.md`, `references/test_measure_refs.py`,
     `research.md`, `siege-and-space.md`, `tools/readers.py`, `tools/refs.py`, `tools/test_tools.py`,
     `what-binds.md`.
2. **The tools' tests.** Run each one alone, not under a worker pool:
   - from `docs/yard/delve/research/`: `python3 -B tools/test_tools.py` (the fixer's count: 22 pass) and
     `python3 -B references/test_measure_refs.py` (17 pass);
   - from `yard/`: `node --test ../docs/yard/delve/research/engine/probe-search.test.ts` (13 pass).
   A timeout under load is run again alone before it counts as a failure.
3. **The gate's evidence.** From `docs/yard/delve/research/`, run `tools/tags.py` on `research.md`, then on the
   eight reader files and `parity.md`. Then run `tools/refs.py check` and `tools/refs.py new`. State each
   count next to the fixer's: 3 listed, 19 listed, exit 0, and nothing printed. These are the session's
   evidence for the gate. They are not a new bar.
4. **On a miss.** Fix nothing. Put the command and its failing output in the report. The next round's fixer owns
   the fix.

The unit fetches nothing, opens no browser, starts no server and does not run `pnpm game`. Its report ends with
what was done and what is open.

### The integrator, for this round

There is nothing to commit. The stage end's checkpoint `4e8bef13` already took the fixer's 13 files.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN11.

- LN1 taken: the round runs inside the harness's own stage, lane and units.
- LN2 not mine: how a turn plays is T3's.
- LN3 not mine: the defining mechanic is T3's.
- LN4 taken: round 1's block-world research stands unchanged, and unit `confirm` vouches for it.
- LN5 not mine: Four Dollars' animation. Ask `T1-ln5-scope` stands.
- LN6 taken: no reading is repeated, and the T1 row's debts were met in round 1.
- LN7 not mine: placed at T2. This round names, draws and sounds nothing.
- LN8 not mine: the story is T2's.
- LN9 not mine: the look is T6's.
- LN10 not mine: the drafts are T3's.
- LN11 taken: one unit that changes nothing and confirms the tree and the tests. Nothing is left for the
  integrator to commit. No title is rewritten. The guard's remaining miss is ask `T1-clock`.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| The unit's paths are `docs/yard/delve/research/**`, read-only | No paths | A unit carries paths, and this folder is the tree it vouches for | Give it an empty path list |
| The unit reruns `tags.py` and `refs.py` (step 3) | Only the tests | The session judges this gate by hand, and these outputs are the gate's two parts | Drop step 3 |
| The guard's remaining miss goes to the harness as `T1-clock`, with no unit for it | A words unit that rewrites the title or keys the pictures another way | LN11 forbids rewriting the title; `harness/run/guard.ts` is the harness lane's | Plan a words unit |
| The report and the ask name the title by its file and line and do not write out its clock time | Quote it | `runs/` is tracked, and the guard would read the quote as an address | Quote it |

## What was done and what is open

**Done:** the plan is one unit, `confirm`. The lane is confirmed clean at `4e8bef13`, and its checkpoint holds
the fixer's 13 files. The fixed guard was run over the lane's diff. Ask `T1-clock` is filed in `run/asks.jsonl`.

**Open, worst first:**

- The stage end will refuse again on the three lines above unless the harness acts on `T1-clock` first. Worst 3.
- Round 1's open items stand: the asks `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`,
  `T1-ln4-holder` and `T1-art-poses`; `check.md`'s 30 untagged blocks; the 9 tool mutations that change no
  output; section 8's unreached sources. Worst 1.
