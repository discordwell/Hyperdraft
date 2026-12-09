# T1 r2 p0, verifier: the tree, the tests and the gate hold; the stage end's blocker is gone

Stage T1 (research) of `delve`, round 2 (gap briefs), shape `build`. The lane is words (`yard-trunk-lanes/words`,
branch `yard/delve/T1`, head `4e8bef13`). Paths below start at that lane's root. The research folder is
`docs/yard/delve/research/`. I changed nothing in the lane. Every break below was made in a scratch copy of the research
folder outside the repository, with the lane's `yard/` linked in read-only.

Round 1's verifier ran before round 1's fixer, so the fixer's 13 files had not been checked by anyone else. This
round changed nothing, so I checked those 13 files: I undid each fix and made new breaks next to it.

## The stage end: the trunk no longer reads addresses

All three reports this round name one blocker, worst 3: the stage end will refuse on three lines, a picture title read
as an IP address, until the harness acts on ask `T1-clock`. **That blocker is gone.** The trunk moved to `da35a63b`
("the push guard reads keys and tokens only"). That commit landed 37 s after the integrator wrote its report. The
stage end imports `guard` from the trunk's harness (`harness/run/stage.ts`). I ran the trunk's `guard()` over the
lane's diff (`90876505` to `4e8bef13`, stage T1, lane words, game delve): **0 faults**, 25 paths changed, no check
file. The reports were right about `9a9be635`: under that commit's rule the three lines (`look.md:848`,
`references/references.json:12770`, `references/sources.json:1706`) still fault, and the other three do not.

The guard no longer looks for addresses, so I checked the diff by hand against the Public rule. It holds no home
folder, no mail address and no machine or account name. All six dotted quads are on the lines that hold the picture
titles. No title was rewritten (LN11).

The other part of the stage end is unlisted late notes. Round 2's part started at 04:15:02Z and LN12 was written at
04:24:39Z, so `unlistedFaults` does not require LN12 from this round. This result lists it anyway.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts:60`: every claim tagged read, counted, inferred or judged, and 40
references with no stops. DESIGN 2.2's T1 row adds the measures, the parity table and populations. Round 1's verifier
checked the parity table and the populations, and the fixer's 13 files do not touch `parity.json` or `parity.md`.

| Part | Verdict | Evidence (rerun by me in the lane, each alone) |
|---|---|---|
| The tree is as round 1's fixer left it (LN11) | Met | `git status --porcelain` is empty. HEAD is `4e8bef13`. `83f3b094..4e8bef13` is exactly the fixer's 13 files. Nothing is left uncommitted. |
| The tools' tests pass | Met | `tools/test_tools.py` 22 ok, `references/test_measure_refs.py` 17 ok, `engine/probe-search.test.ts` 13 pass |
| Every claim tagged | Met | `tags.py research.md` lists 3. The eight readers and `parity.md` list 19, none unresolved. `check.md` lists 30, as stated. |
| 40 references with no stops | Met | `refs.py check` exits 0 and prints nothing. `refs.py new` prints no entry. There are 600 entries. |
| Hue, chroma and edge for 40 references | Met | `measure_refs.py counts`: 43 references, 253 pictures, 0 failed. `table` prints look.md's 46 rows and its footer as they stand. `compare` flags 0 of 35. |
| The probe figures research.md cites | Met | `probe-search.json`'s wide summary recomputes exactly from its 820 decisions: 72 worse (8.8%), 15 of 431 with no chance play (3.5%), 5 below, 0 cap hits. |

The address check that the fixer added to `refs.py check` compares 518 of the 600 entries. It does not compare 82: in
77 the entry's own address is not an address (for example "Wikipedia", "as R32" or "Store app N"), and in 5 no row's
address is. The docstring says this. It is a limit, not a defect.

## Breaks: the fixer's fixes undone, and new breaks beside them

I ran 58 breaks: 23 on the tag and reference tools, 12 on the probe and 23 on `measure_refs.py`. The suites caught 29
and missed 29. The runner (`mutate.py`) and each break's result (`mutations.json`) are in my scratch folder, outside
the repository. After the run the scratch copy is byte for byte the lane's research folder again. Each break ran
against its own suite. For the tools, each break also ran on the real files. Under "Real files", "changed" means `tags.py`, `refs.py check` or `refs.py new` printed something
different from the baseline.

**The fixer's claims hold.** Every fix I undid makes its test fail:

- T1, T3 and T4: a tag word that runs on, and a tag or citation inside a code span.
- T7: a table caption that also covers bullets.
- T10: an address that ends in a dot.
- T11: the address check.
- T12 and T19: the repository-root check.
- T20 and T21: a reader named just before an id.
- T22: `check.md`'s rows required.
- P1: the probe's cap cross-check.
- M1 to M14: the fourteen breaks of `measure_refs.py` that survived round 1. All are caught now.

These new breaks are caught too: T15, which compares site-name rows; M15, where the summary's band edge is read from
the plate; and M16, where saturation is read from near-black.

**Breaks that still pass:**

| Id | Break | Suite | Real files |
|---|---|---|---|
| P8 | The wide search's gap has its sign flipped (`best - wide`) | 13 pass | the probe is not rerun |
| P10 | The wide search runs at the default beam, with only the cap raised, and still reports beam 50 | 13 pass | the probe is not rerun |
| P11 | `worse` needs a gap above 1, not above 1e-9 | 13 pass | the same |
| P15 to P19 | The summary's wide `below`, `gapWhenWorse` (spread over every gap), `capHits`, `share` and `ms` are each set wrong | 13 pass | the same |
| P2, P3 | The re-run check in `measure` ignores the best plan's value, or the cap flag | 13 pass | the same |
| P7 | A decision's `ms` is read from the bot's time | 13 pass | the same |
| T2 | `_TAG_START` ends at `\b` again, so `[read-only ...]` opens a citation bracket | 22 ok | unchanged |
| T5 | A trailing caption (`[counted: ...]` under a table) is read inside code | 22 ok | unchanged |
| T6 | Code blanking also blanks newlines, so a citation after a multi-line code span gets the wrong line | 22 ok | unchanged |
| T8 | A "Caption for every list" no longer covers a paragraph inside a list, although its docstring says it does | 22 ok | unchanged |
| T16 | `repository_top` ignores `git ls-tree`, so in a sparse worktree it reads only the folders checked out | 22 ok | unchanged: the lane is sparse, but no row cites a folder it lacks |
| T23 | A merged reader (`engine`) is dropped from `MERGED`, so its rows need no entry | 22 ok | unchanged |
| T24 | An entry with no closing bracket passes `check` | 22 ok | unchanged |
| T13, T14 | The address check compares only the first row, or also an entry whose own address is a site name | 22 ok | changed: `check` lists 5 and 1 entries. The real files would catch these. |
| T18, T30 | The root check reads outside rows too; an entry's address is everything after the title's first ". " | 22 ok | unchanged. Both breaks change nothing today. |
| M20 | `counts`: the near-black cut moves from 44.5% to 50% | 17 ok | not rerun: it prints research.md's "dark games" count |
| M21 | `compare`: the red plus orange flag moves from 3 points to 30 | 17 ok | the same: it prints "0 of 35 flagged" |
| M22 | `table`: the red plus orange column prints red alone | 17 ok | the same: it prints look.md's measures table |
| M23 | `table`: "top three" prints the three smallest bands | 17 ok | the same |
| M25 | A reference's mean orange split drops tan, which `orange_table` prints | 17 ok | the same |
| M19 | The orange split's own copy of the saturation rule moves to C* 10, while measure.py keeps 20 | 17 ok | the same |
| M24 | The upscale mark moves from 5% to 50% | 17 ok | the same |

The wide measure needs the most attention. It is how research.md compares beam 10 with beam 50 ("8.8% of searches").
It is also the measure named for fork K13 (research.md:1377: `engine/probe-search.ts --wide 50 --game <draft>`), which
T3 and T5 will run on draft cards. I ran the test's own sample: its six decisions all have gap 0, so none is worse.
The test "counts the searches whose default best is worse" therefore compares 0 with 0, and it reads `worse` from the
same gap it checks. A flipped sign would report the 5 "below" searches as worse instead of the 72. A search run at the
default beam would report about none. Both pass. The committed numbers are right, because I recomputed them from the
decisions; the risk is in the next run.

## Findings, worst first

On a 1 to 5 scale, 5 would fail the gate. None fails it.

1. **2. The wide measure is not tested where it can be wrong** (P8, P10, P11, P15 to P19). Fix: test `widen` with a
   search whose wider beam finds a better plan, and expect `gap > 0` and `worse`. Show that the wide search used the
   wider beam: for example, it reaches more plans or a depth the default does not. Check the summary's wide block field
   by field on made-up decisions whose fields all differ, as the non-wide `summarise` test already does.
2. **1. The re-run check is tested on one of its three conditions** (P2, P3). The test changes only the plan count.
   Fix: two more cases, one with a different best value and one with a different cap flag, each expected to throw.
3. **1. Four parts of the fixer's tag fixes are untested** (T2, T5, T6, T8). None changes the real files' output.
   Fix, in `test_tools.py`: plant `[read-only R9]` and expect no unresolved citation; plant a trailing caption whose
   only tag is inside code, and expect its rows listed; plant a citation after a code span that runs across a line
   break, and check its line; plant a paragraph inside a list under "Caption for every list", and expect it covered.
4. **1. Three rules of `refs.py check` are untested** (T16, T23, T24). They are the sparse-worktree half of the root
   check (the fixer's report says "a sparse worktree passes"), the list of readers whose rows must be named, and an
   entry with no bracket. Fix: plant a row under a folder that only `git ls-tree` lists; plant a row in a reader other
   than genre or look, for example `engine-costs.md`, and expect "named by no entry"; plant an entry with no bracket.
5. **1. The code that prints look.md's tables and counts has no test** (M20 to M25), and nothing checks look.md
   against it. `table`, `orange_table`, `compare` and `counts` have no test. Neither does the mean orange split, or
   the copy of measure.py's saturation rule in `orange_split`. The upscale cut is not pinned either. Today look.md's
   46 rows and its footer equal `table`'s output, and `compare` and `counts` print what research.md cites. Fix: test
   each printer on a small fixture `references.json`. Add a fixture pixel at C* 15 to the orange-split test, so a
   change to either copy of the saturation rule breaks "adds up to the orange band". Add a picture enlarged by 4% and
   one by 6% for the upscale cut.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN12.

- LN1 taken: I checked the round as the harness ran it, through its lane, its tools and the trunk's own guard.
- LN2 not mine: how a turn plays is T3's.
- LN3 not mine: the defining mechanic is T3's.
- LN4 taken: the block-world research stands unchanged at `4e8bef13`, and its gate checks pass when I rerun them.
- LN5 not mine: Four Dollars' animation. Ask `T1-ln5-scope` stands.
- LN6 taken: I repeated no reading. I checked that the T1 row's debts still hold: 43 references measured, and look.md's
  tables equal the tool's output.
- LN7 not mine: placed at T2. This round names, draws and sounds nothing.
- LN8 not mine: the story is T2's.
- LN9 not mine: the look is T6's. The red plus orange and near-black figures it will read are right today
  (finding 5 is about the code that prints them).
- LN10 not mine: the drafts are T3's. Finding 1 is about the probe T3 may run for K13.
- LN11 taken: I confirmed that the round changed nothing, that nothing was left uncommitted and that no title was
  rewritten. The guard's miss that the round left open is gone at the trunk's head.
- LN12 not mine: placed at T2 (the story's hook, title and villain). It was written after this round started.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| I judged the stage end by the trunk's guard at `da35a63b`, not by the guard at `9a9be635` | Keep the reports' blocker | `stage.ts` imports `guard` from the harness it runs, and the trunk's head is `da35a63b` | Run the stage end on a harness at `9a9be635` |
| I made the breaks in a scratch copy, with the lane's `yard/` linked read-only | Make them in the lane and restore after | The brief gives me no path in the lane | None needed |
| I aimed the breaks at the fixer's 13 files, not at round 1's tools again | Rerun round 1's whole set | Nothing changed this round, and the fixer's work had no verifier | Rerun round 1's 69 breaks |
| I did not run `pnpm game` | Run it | Only an integrator runs the whole-game loop, and the integrator ran it at this head (ok, 61.5 s) | Run it at the stage end |
| I left ask `T1-clock` as it is | Close it | `run/asks.jsonl` is not my path, and the ask belongs to the harness lane | The harness closes it |
| Findings are ranked from 1 to 5, and 5 fails the gate | No scale | The schema asks for `worst`, and round 1 used the same scale | Re-rank them |

## What was done and what is open

**Done:** checked that the tree is as round 1's fixer left it. Reran the three test suites, `tags.py`, both `refs.py`
commands and the gate's figures; all match. Ran the trunk's guard over the lane's diff: 0 faults. Checked the diff by
hand for addresses, home folders and names. Ran 61 breaks: every fix the fixer made is caught when undone, and the
breaks that pass are listed above.

**Open, worst first:**

- Ask `T1-clock` is overtaken. The trunk's guard finds no fault on the lane's diff, so the stage end can run now.
  The harness lane can close the ask. Worst 1.
- Findings 1 to 5 above, for a fixer. None of them blocks the gate.
- Round 1's open items stand: the asks `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`, `T1-ln4-holder` and
  `T1-art-poses`; `check.md`'s 30 untagged blocks; round 1's 9 surviving tool breaks that change no output; and
  section 8's unreached sources.
