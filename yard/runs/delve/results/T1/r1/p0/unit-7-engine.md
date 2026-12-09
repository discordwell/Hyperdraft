# T1 r1 p0, unit-7-engine: the engine reader

Unit `engine` of the architect's split (stage T1, research, of `delve`, round 1). Lane: words, head 90876505.
Paths written, all under `docs/yard/delve/research/`: `engine-costs.md`, `what-binds.md`, and `engine/`
(`probe-search.ts`, `probe-search.test.ts`, `probe-search.json`, `package.json`). Also four lines in
`run/asks.jsonl`, and the notes `run/notes/T1-r1p0-unit-7-engine.md`. Nothing is committed.

## The gate, part by part

The gate in `graph.ts`: every claim tagged read, counted, inferred or judged; the references with no stops.

- **Every claim tagged.** `python3 tools/tags.py engine-costs.md what-binds.md` lists 10 blocks, down from 24
  in the two files as round 0 left them. All 10 are non-claims that round 0 already had:
  - `engine-costs.md:3`: the file's scope line (which commits were read, and what was run).
  - `engine-costs.md:20`: the pointer to what the check corrected.
  - `engine-costs.md:214`: the caption "Notes on the table."
  - `engine-costs.md:248`: the kickoff's goal, quoted.
  - `what-binds.md:3`: the file's scope line.
  - `what-binds.md:7`: the tag legend.
  - `what-binds.md:16`: the caption rule.
  - `what-binds.md:68`: the section's column list.
  - `what-binds.md:74`: the meaning of "Enforced today".
  - `what-binds.md:378`: a bold sub-heading whose bullets carry tags.

  The tool lists no unresolved citation. The new "Forks" and "Not reached" lists sit under tagged captions.
- **References.** Measuring the references is the `refs` unit's part, not this unit's. This unit's new
  reference rows are `engine-costs.md` R66 to R78 and `what-binds.md` 33 to 42 (FH to T0R). `tools/refs.py
  check` reports them as named by no research.md entry yet. The join's `refs.py new` adds those entries.
- **The row's population rule (DESIGN 3.4).** Every measured figure states its population. The search probe's
  population is its players, mode, sample, date, commit and machine load, in `engine-costs.md` finding 10 and
  in `probe-search.json`'s `population`. The ledger counts are read from `rows.json` at 90876505.

## What the brief owed, and where it is

| Owed | Done | Where |
|---|---|---|
| Read `noir/story-v2/for-the-harness.md` | Read. Its rule 10 ("an objective always pays") agrees with B 5.14, against DESIGN 6.2's looser default 10 | `what-binds.md` §3 T2 |
| The owner ledger, row by row | Read in `owner-ledger.md` and `rows.json` at 90876505. Four changes. L13's "fully illustrated and animated games" binds every game's motion. L130's holder has a clause for a new game, so it moves from 2b to 2a. LN1 to LN5 are new, and LN5 has the wrong scope. Holders changed since de8dadf0: 3 Y1 rows to defaults, 2 D2 rows to briefs, 11 D2 rows to checks | `what-binds.md` findings 1, 2 and 8, table 1, §2a, §5 items 11, 12 and 16 |
| The client's input specs | Read: 24 spec files with 106 tests, on the first game's frames. They hold L100, L118, L119, L140 to L144, B5.13-resize and B5.15-patterns | `engine-costs.md` §6 T7; `what-binds.md` §3 T7 |
| `yard/packages/wiki` | Read. The glossary, intents, behaviour and art keys are general. `src/game.ts` and `cases.ts` are Four Dollars'. `which-game.ts` refuses any game whose manifest names no wiki until X5 | `engine-costs.md` finding 5 |
| `yard/tools/art` | Read. The image-job tools read the first game's bible and style packets. `record.ts` records only the first game's references. For a game whose art table is its content, the art check asks one idle picture an enemy; the client catalog has three poses an enemy | `engine-costs.md` §6 5.14; `what-binds.md` §3 T6, §5 item 12 |
| The deck lab's internals | Read. It works from the engine's schema, not from content, and it tags cards by their operations. Its usage masks are the first game's: energy cost, Spent text and symbols. Its finding kinds include "spend" | `engine-costs.md` §3 resource row, §6 A2 |
| The first game's content lints | Read. About 25 numbered lints, written as tests in `content-noir/test`. Lint 22 conflicts with L125's default, which is pending on E3 | `engine-costs.md` §4 E3 row; `what-binds.md` later stages |
| `view.ts` (plus `forecast.ts` and `plan.ts` in full) | Read. Tier 0's event fold uses first-game fields (`augie`, `drunk`, the beats, the held symbols). The forecast counts hits on the player only (line 199). The plan is the spend's symbol landings | `engine-costs.md` finding 2, §3 structures row, §6 T4 |
| Q4a's state, and where it was read | **Not built on any branch.** No commit names it (`git log --all --grep Q4a`). BUILD.md puts it in wave 2 (line 44) and gives its unit row (line 367). The wave records 1a to 3d and the new wave's record do not list it. No `rows.json` holder waits on it | `engine-costs.md` §4 |
| `pnpm yard ledger check`, only if it wrote nothing | Ran it, with `git status` the same before and after. It exited 0: 202 rows, 121 pending (D1 36, Z2 22, Z1 12, Y1 9, and others), 10 held by prose alone, 29 checks and 38 plants registered. `yard check` was not run | `what-binds.md` findings 1 and 3, LCK |
| The probe, shape E | Built, tested and run (below) | `engine/`; `engine-costs.md` finding 10, §3, §7 |
| research.md section 8, engine and binds | Every item is closed except the board's beam test, which waits for T3 (LN10) | hand-off below |

## The probe

From `yard/`:

```
node ../docs/yard/delve/research/engine/probe-search.ts --seeds dev:0..10 --decisions 5000 --wide 50 \
  > ../docs/yard/delve/research/engine/probe-search.json
node --test ../docs/yard/delve/research/engine/probe-search.test.ts
```

- **How it counts.** It plays whole runs with T2 at its defaults, exactly as the sim harness steps them. At
  each decision where T2 searched, it searches the same public sample again with the same parameters. It reads
  the cost from that search's own `SearchResult`:
  - leaves: every plan that ends the turn after d plays is a node valued at depth d;
  - expansions: the beam's best nodes at each depth, walked to the cap.
- **Its guards.** On every decision, the probe throws instead of guessing in two cases:
  - the walk's cap verdict differs from the search's own `capHit`;
  - the re-run differs from the bot's own search (plan count, best value or cap).

  It imports core, sim, the lock and the art check's `spread` by path, and edits nothing under
  `yard/packages`. It holds one slot of the worker lock and refuses frozen seeds. `--wide N` searches each
  sample again with beam N and the cap raised by the same factor. That is research.md K13's measure.
- **Tests.** 10 pass. Planted breaks: a walk without the beam fails two tests; a removed re-run check fails
  one. One test proves the walk exact on real decisions: at the derived cap the search ends uncapped, and one
  node fewer hits the cap. The types check clean against `yard/tsconfig.base.json` (a scratch tsconfig).
  `engine/package.json` marks the folder as ESM for node and tsc.
- **Population.** 820 search decisions over 10 whole Hard runs on dev seeds 0 to 9: 526 in ordinary fights,
  150 in elite fights and 144 in boss fights. T2 at its defaults (beam 10, cap 120). Trunk 90876505,
  2026-12-08, one thread, machine load 19 falling to 12. A second run gave identical counts.
- **Results.**

  | Measure | Median | p90 | Highest |
  |---|---|---|---|
  | Plays at the root | 6 | 13 | 29 |
  | Expansions | 27 | 46 | 71 |
  | Leaves | 47 | 159 | 486 |
  | Time a search | 5.8 ms | 62 ms | 584 ms |

  - The cap of 120 never bound. The beam dropped nodes in 72% of searches.
  - Plans usually run 3 or 4 plays deep. Round 0's arithmetic assumed 2 plays (11 expansions, about 90
    leaves). Measured, the search expands about 2.5 times as many nodes, but values fewer leaves at the
    median.
  - Time follows engine calls (correlation 0.93), not leaves (0.27). A search with a chance play takes
    median 21.8 ms; one without takes 2.1 ms.
  - Beam 10 against beam 50 (cap 600): beam 10's best plan was worse in 8.8% of searches, and in 3.5% of
    those with no chance play. The share rises with the plays at the root, to about a fifth at 9 to 15
    plays.

## Asks filed (`run/asks.jsonl`)

- `T1-story-table` (to harness): the story checks list telling and word folders for four-dollars and anchor
  only, and read the telling export as `noirStory`. Delve needs a row before T2's gate.
- `T1-ln5-scope` (to harness): `rows.json` scopes LN5 `game:delve`, but its rule is about Four Dollars.
- `T1-ln4-holder` (to harness): LN4 waits on unit T1 for a check that no T1 unit writes.
- `T1-art-poses` (to graphics): for a content game, the art check counts only an idle picture an enemy.
  Delve needs idle, attack and hit.

## Hand-off to the join

### Section 8: closed
- "engine. Nothing was run; branching and expansion figures are arithmetic": the search probe measured 820
  decisions of T2 on the first game [counted: engine finding 10, R77].
- "engine. Q4a's state was not found": Q4a is not built on any branch; no ledger row waits on it [read: engine
  §4, R2, R66; `git log --all --grep Q4a`].
- "engine. Not read: the client's input specs, the wiki package, `tools/art`, the deck lab's internals, the
  first game's content lints, `view.ts`; `forecast.ts` and `plan.ts` only in part": all read [read: engine R67
  to R75].
- "binds. `for-the-harness.md` was not read": read [read: binds FH].
- "binds. The owner ledger was read for marks, not row by row": read row by row at 90876505 [read: binds OL, R,
  LCK].
- "binds. `yard ledger check` and `yard check` were not run": `ledger check` ran and wrote nothing; `yard check`
  stays unrun because it writes `run/verdicts/` [read: binds LCK].

### Section 8: still open
- "The reading after the check. Nothing was run to test the search's beam on a board": no board exists. The
  probe measures any pack a manifest names (`--game`, `--wide 50`), so T3's throwaway drafts can run it
  (LN10). No page was fetched.
- "binds. Holders marked default (file exists) were checked for the file, not the behaviour": still so.

### Findings
- finding 3: the search figures are now measured, not only arithmetic. Today's search makes median 27
  expansions and values 47 leaves. Plans run 3 or 4 plays deep, the cap of 120 never bound in 820 searches, and
  the beam dropped nodes in 72% of them [counted: engine finding 10, R77].
- finding 5: X1 and Y1 are built, and `yard new` started delve. Still not built: X3 (words as data), X4
  (`mechanic.ts`) and E3 (`checkGame`). `packages/lint` holds only the story checks [read: engine finding 4,
  R66].
- finding 12: the beam, not the cap, decides what the search sees.
  - Five cards on nine cells is arithmetic: 405 leaves at two plays.
  - Measured today: 16 to 29 plays at the root gave median 212 leaves in 41 expansions, in 12.6 ms.
  - Beam 10's best plan is worse than beam 50's in 8.8% of searches (3.5% with no chance play), and the share
    rises with plays at the root.
  - A search's time goes to chance plays: median 21.8 ms with one, 2.1 ms without [counted: engine finding
    10, §3, R77].
- finding 17: B 5.16 now has ledger rows, LN1 to LN5, dated 2026-12-08. LN5 is scoped to delve but is about
  Four Dollars' figures. The kickoff's "fully illustrated and animated games" (L13) gives motion an every-game
  basis. The art check's content list counts only an idle picture an enemy [read: binds §5 items 11 and 12;
  OL L13; AG].
- new: **The first game's shape still lives in Tier 0's view, the forecast, the deck lab and the content
  lints.**
  - Tier 0's event fold holds first-game fields (`augie`, `drunk`, the beats, the held symbols) [read: engine
    R72].
  - The forecast counts hits only on the player [read: engine R73, line 199].
  - The deck lab's usage masks are energy cost, Spent text and symbols [read: engine R70].
  - The first game's about 25 authoring lints are tests in its own package. Lint 22 conflicts with L125's
    default, which is pending on E3 [read: engine R71; binds LNT].
- new: **The T2 story gates are registered, but they cannot read delve's telling yet.**
  - 13 story checks are registered at T2: 3 gates and 10 advisory [counted: binds RGL].
  - Their table of telling and word folders names only four-dollars and anchor [read: binds SR] (ask
    `T1-story-table`).

### Forks
- K13 (board shape): the measure now has a tool and a baseline. `engine/probe-search.ts --wide 50 --game
  <draft>` gives every number K13 names: plays, leaves, time, and the share of searches where beam 10 is
  worse than beam 50. The first game's baseline is 8.8% (3.5% with no chance play), median 47 leaves, median
  5.8 ms a search [counted: engine §7, R77].
- The crafting choice and the search: the deck lab has no usage mask and no finding kind for a module's own use
  of a card (placing, crafting). A2's behaviour tests need one [inferred: engine §6 A2, R70].

### Belongs to one game
- none (no new term met: the readings were the first game's code, already listed).

### New references
- engine R66: The new wave's integration record. `yard/notes/harness-wave-new.md`.
- engine R67: The wiki package. `yard/packages/wiki/src/game.ts`, `src/cases.ts`, `bin/which-game.ts`.
- engine R68: The art tools. `yard/tools/art/*.ts`, `check/game.ts`, `check/record.ts`.
- engine R69: The client's art catalog. `yard/packages/client/src/shared/assets/catalog.ts`.
- engine R70: The deck lab. `yard/packages/discover/src/`.
- engine R71: The first game's content lints. `yard/packages/content-noir/test/lints.test.ts`,
  `test/encounter-lints.ts`.
- engine R72: The view and the event fold. `yard/packages/core/src/view.ts`.
- engine R73: The forecast, whole. `yard/packages/core/src/engine/forecast.ts` (trunk 90876505).
- engine R74: The plan, whole. `yard/packages/core/src/plan.ts` (trunk 90876505).
- engine R75: The client's input specs. `yard/packages/client/gfx/input/`.
- engine R76: Delve's scaffold pack. `yard/games/delve/content/index.ts`.
- engine R77: The search probe. `docs/yard/delve/research/engine/probe-search.ts`, `probe-search.json`.
- engine R78: T0's result. `yard/runs/delve/results/T0/r1/p0.json`.
- binds FH: Writing a roguelike's story so it survives the next game. `docs/yard/noir/story-v2/for-the-harness.md`.
- binds WN: The new wave's integration record. `yard/notes/harness-wave-new.md`.
- binds LCK: The ledger check, run. `pnpm yard ledger check` at 90876505.
- binds RGL: The registered checks. `yard/harness/checks/registry.ts` (`openHarness`).
- binds RN: The run's late notes. `yard/runs/delve/late-notes.md`.
- binds AG: The art check's games. `yard/tools/art/check/game.ts`, `check/record.ts`.
- binds EP: The client's art catalog. `yard/packages/client/src/shared/assets/catalog.ts`.
- binds IN: The client's input specs. `yard/packages/client/gfx/input/`.
- binds LNT: The first game's lints. `yard/packages/content-noir/test/lints.test.ts`.
- binds T0R: T0's result for delve. `yard/runs/delve/results/T0/r1/p0.json`.

## Done and open

**Done:**
- Every file the two readers had not reached is now read.
- Q4a's state is found, and the place it was read is named.
- `ledger check` ran and wrote nothing.
- The search probe is built, tested and run: the counts shape E asks for, plus the K13 beam comparison.
- `engine-costs.md` and `what-binds.md` are corrected to the trunk's head.
- Four asks are filed.

**Open:**
- The beam test on a board waits for T3's throwaway drafts (LN10). The probe is ready for them.
- The four asks: the story checks' table for delve, LN5's scope, LN4's holder, and the art check's poses
  for delve.
- The probe's times come from a shared machine under load. Use them for proportions, not as a budget.
