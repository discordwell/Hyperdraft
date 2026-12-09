# T1 r1 p0, integrator: the units joined into research.md

Stage T1 (research) of `delve`, round 1, shape `build`. Lane: words, at
`yard-trunk-lanes/words`, branch `yard/delve/T1`. Every path below is from the lane's root; the research folder
is `docs/yard/delve/research/`.

## The gate, part by part

The gate in `graph.ts`: "every claim tagged read, counted, inferred or judged; 40 references with no stops". No
check is registered, so this is for the session's by-hand judgment.

| Part | Done | Where |
|---|---|---|
| Every claim tagged | Met. `tools/tags.py` on research.md sections 1 to 8: 309 blocks, 3 listed, the same three non-claims round 0 had ("Strongest first." and the captions of sections 3 and 5). On the eight reader files and `parity.md`: 1,728 blocks, 18 listed, each a scope line, a tag legend or a caption over tagged lines. No unresolved citation in any file. `check.md` lists 29 (see Open). | research.md, "The gate" line 1 |
| 40 references | Met. 593 unique references (478 outside, 115 repository); `tools/refs.py check` exits 0: every one of the 662 reader rows is named, entries run 1 to 593, every citation resolves. The visual references are 43. This run has stops (1, 2, 3). | research.md, "The gate" line 2 and References |
| The T1 row: 40 references with hue, chroma and edge | Met: 43 references, 253 pictures, none failed. | `references/sources.json`, `references/references.json`; research.md finding 18 |
| The T1 row: the parity table, since the theme names a second game | Met: the founder's 17 screens, each with `serves`. | `parity.json`, `parity.md`; research.md finding 19 |
| The T1 row: a population on every reference figure | Met for every figure this round added: the visual references (source, pictures, date listed, size), the founder's funnel (two achievement sites' members, archive dates), HowLongToBeat (submissions, read date), the search probe (820 decisions, seeds, difficulty, commit, load). | research.md "The gate", findings 3, 7, 11, 15, 16, 18 |
| Forks, each with what settles it | 40 forks (K40 added: the ending), none settled by a win rate. | research.md section 7 |

## What was joined

One checkpoint commit a unit, each naming its paths, then the join. Each unit's tests were run before its commit.

| Unit | Commit | Paths | Tests |
|---|---|---|---|
| tools | 7d7388a8 | `tools/readers.py`, `tags.py`, `refs.py`, `test_tools.py` | 15 pass |
| refs | 5f76db83 | `look.md`, `references/` (6 files) | 9 pass |
| founder | a69b5fe0 | `genre.md`, `parity.json`, `parity.md` | none (no script) |
| board | 60dc4fe5 | `deckbuilders.md`, `siege-and-space.md` | none |
| dig | 02b4bcef | `craft-build-dig.md` | none |
| folk | e39b3919 | `story-sources.md` | none |
| engine | 88ab4ce1 | `engine-costs.md`, `what-binds.md`, `engine/` (4 files) | 10 pass |
| join | ca0a849a, 83f3b094 | `research.md` | `tags.py`, `refs.py check` |

The join's six steps, as the architect set them:

1. **Hand-offs folded.** Every unit's shape-D block went into research.md. Findings 1 (all seven tabletop products
   read), 2 (Slice & Dice; Backpack Hero as the copy check for a slot draft), 3 (the search measured), 4 (the
   founder's map), 5 (X1 and Y1 built; the first game's shape in shared code; the story gates and delve), 6 (the
   genre hides its clock; Backpack Battles' fatigue), 7 (43 references), 8, 9, 10 (Incan Gold; what is dug raises
   what comes), 11 (the top step; the funnel), 12 (board sizes; the beam measured), 13, 14 (nine spirits; the
   Popol Vuh's terms; whistling), 15, 16 (three lengths; fight and run counts; arrival plans), 17 (LN1 to LN5),
   18 (rewritten). Finding 19 is new: the founder's screens. Sections 2, 3, 4.2, 6, 7 and 8 and the "Belongs to
   one game" list carry the rest. The file table names `parity`, `references`, `tools` and `engine/`.
2. **References.** `refs.py new` printed 140 entries. Six of them were `what-binds.md` rows that name a file
   under the trunk worktree's folder (`yard-trunk/yard/...`), which `engine-costs.md` names by its repository
   path; I joined each pair by hand, so the list adds 134 entries, 460 to 593 (121 outside, 13 repository). 20
   more rows joined brackets already in the list. `refs.py check` exits 0 and `refs.py new` prints nothing.
3. **Finding 18 and the gate's "owed beyond the gate"** now say what is met, with counts.
4. **Tags.** Counts above; the gate's line 1 restates them.
5. **`pnpm game --game delve --workers 4`**: ok in 63.4 s (load average about 50). Only documents changed, and
   no unit broke the loop.
6. **`measure_refs.py measure` from an empty cache** (outside the repository): 43 references, 253 pictures, 0
   failed, 3 min 18 s at `-j 2`. The output equals `references/references.json` field for field.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| Joined six `what-binds.md` rows (WN, AG, EP, IN, LNT, T0R) into the `engine-costs.md` entries for the same files (583, 585, 586, 588, 590, 593) | Keep 140 entries, six of them duplicates | Each pair names one file; only the `yard-trunk/` prefix differs | Split the six back out as entries 594 to 599 |
| The units' "new" findings folded into the finding they extend; one new finding (19, the parity table) | Number each new finding 19 onward | Each fits an existing headline; the parity table has none | Move any bullet into its own finding |
| Fork K40 added (the ending: the deep cleared or given new terms) | Leave it in `story-sources.md` only | The story unit's fork 9 is settled at T2, like K2 to K7 | Delete the row |
| `check.md` left as written | Tag its verdicts `[judged: the checker]` | It records round 0's check; no unit writes it | Tag its 29 blocks |
| research.md's three non-claim captions left untagged | Add tags to reach 0 | Round 0 and the check counted them as non-claims | Tag them |

## Late notes

As `run/late-notes.md` stood at my last read (LN1 to LN10, no row added during the work):

- LN1 taken: the research stage was run through the harness's lane, units and join.
- LN2 not mine: T3's (how a turn plays). Research for it: finding 2's copy checks, Backpack Hero.
- LN3 not mine: T3's (the defining mechanic). Finding 1 now rests on all seven tabletop products.
- LN4 taken: the research serves a block world of digging, crafting, building and surviving; the founder's own
  screens and base game are read as references to stay clear of.
- LN5 not mine: Four Dollars' animation. Finding 17 and ask `T1-ln5-scope` say its ledger scope is wrong.
- LN6 taken: round 0's research adopted and not repeated; only the T1 row's debts and section 8's gaps were done.
- LN7 taken: research.md's "Belongs to one game" list gained every unit's rows, each with its source.
- LN8 not mine: T2's story. Finding 14 gives it the Popol Vuh's terms and noise above as non-colliery material.
- LN9 not mine: T6's look. Finding 18 gives it red plus orange and near-black for every reference.
- LN10 not mine: T3's drafts. Findings 3 and 12 give each draft's engine size and the probe that measures it.

## Found

- `what-binds.md` writes repository paths under the trunk worktree's folder name, so `refs.py new` cannot merge
  them with other readers' rows for the same file. Joined by hand this time. A fixer writes those rows as
  repository paths, or teaches `refs.py` the prefix, with a planted case in `test_tools.py`. Worst: 1.

## Open, worst first

- Delve's measures are not where the art check reads them (ask `T1-refs`); no check reads a game's own parity
  table (ask `T1-parity`); the story checks have no row for delve before T2's gate (ask `T1-story-table`).
- LN5's ledger scope and LN4's holder (asks `T1-ln5-scope`, `T1-ln4-holder`); the art check's pose list for a
  content game (ask `T1-art-poses`).
- The beam test on a board waits for T3's throwaway drafts; the probe is ready for them.
- `check.md` (round 0's check) lists 29 untagged blocks and has not re-checked this round's folds.
- Not reached: the founder's funnel among all players; fight lengths as played; Tearaway; Podgórscy; the words of
  Into the Breach's talk; the others in research.md section 8.

## What was done and what is open

**Done:** seven unit checkpoints committed; research.md joined (findings 1 to 19, sections 2 to 8, references
460 to 593, the gate restated); `tags.py` and `refs.py check` clean on research.md but for three non-claims;
`pnpm game --game delve` passes; the references regenerate from the list.

**Open:** the six asks above, `check.md`'s tags, the beam test on a board, and section 8's unreached sources.
