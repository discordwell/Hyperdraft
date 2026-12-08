# Wave 2a: N1, S2 and M1 integrated

2026-12-07. The integrator's record for three units of `docs/yard/harness/BUILD.md` wave 2. Base: trunk fecdac57.
Working notes: `notes/harness-wave-2a.notes.md`. No `notes/owner-late-notes.md` existed at the start or the end.

| Unit | Commit |
|---|---|
| N1, the runner on stubs | 5d8c6b8d |
| S2, the standing screen checks | 6a049be2 |
| M1, `art check` | 2502426a |

## What the integration added

Every new path belonged to one of the three units. No path was left without an owner, and no tracked file had been
changed by a builder.

- `package.json`: the scripts `gfx:resize` (S2) and `art:record` (M1). `typecheck` gains `tsc -p tools/art/check`.
  S2's optional `yard:readers` is not added: with no model reader the stage can only refuse (see S2).
- `pnpm game` (`loops/game.ts`): the screen checks' and readers' tests, the art check's tests, `tsc tools/art/check`.
- `pnpm game:soak` (`loops/soak.ts`): the runner's dry run, about 50 s.
- `pnpm gfx:input` (`loops/gfx-input.ts`): the resize sweep, after the client frames and before the input tests.
  It fails on the trunk today (S2, below), so `gfx:input` is red until the client fixes two pops.
- `loops/README.md` says all of this.
- `harness/check-files.txt` guards `harness/graph.ts`, `harness/run/state.ts`, `harness/readers/**`,
  `loops/resize.ts` (its live plants) and `tools/art/check/{rules.ts,measure.py,references/**}`.
- `pnpm install --offline`: the lock is unchanged; no unit added a workspace package.
- `harness/ledger/rows.json`: 24 rows bound (below). H1's test of the real ledger ran the check with an empty
  registry and no graph, which held only while no row was bound to a check or an edge. It now reads the real registry
  and `graph.ts`, and checks that a default's path exists. For the same reason the dry run's L13 test, which copies
  the real rows into a toy harness, now links the real `checks/` and `plants/` into it.

## N1: the runner on stubs

**What exists.** `harness/graph.ts` holds DESIGN 2.2's 32 stages and 42 edges: each stage's lanes, needs, work, gate,
loop, fix rounds, what ends its loop, and its step-back edge with a bound, every number read from `LIMITS`.
`harness/run/state.ts` holds 2.6's table, the loops of 2.5, the degraded mode of 2.7, the halts and the grade of 2.8.
`run/journal.ts` and `run/decisions.ts` write keyed rows, so a replayed transition adds nothing twice.
`run/bill.ts` counts agent-hours against the plan. `pnpm yard advance` collects, gates, launches and writes
`STATUS.md`. The session records a workflow it launched with `--launched S=<run id>` and an owner message it sent
with `--sent <key>`.

**What its check proved.** I reran the dry run: 25 of 25 pass in 51 s at load about 18 (a soak of the retune was
running beside it). The journal holds every cell of 2.6, every row of the ceilings table, a premise attack, a step
back, a step-back bound, the degraded mode through to a page graded "complete, untuned", and one halt with its
message. The progress rule ends a loop on its third flat round. Run twice, `advance` changes no byte. A session killed
inside a gate carries on from disk. `yard ledger check` reads L13's two edges, now bound.

**My plant.** I removed the lane test from `readyStages`. All 25 tests stayed green, and G2 and G5 ran side by side
in the graphics lane, which DESIGN 2.3 forbids ("a lane runs one stage at a time"). Fixed with a regression test: the
stub session records, at every step, any lane two busy stages hold. The new test fails on the plant ("graphics: G2,
G5") and passes without it. It also holds that a stage did wait for its lane in each scenario that reaches Act 1.
26 tests, 58 s.

**Fixed between units.** The runner listed an advisory on the page only when it failed. S2's advisory fails while it
holds entries; M1's weather and likeness pass with theirs, so their lists never reached the page. DESIGN 3.2 puts an
advisory's count on every page. `readVerdicts` now lists any advisory with entries, with its count, whatever its
state. Regression test: `harness/test/runner.test.ts`, which runs in `pnpm game` (fails before, passes after).

**Open.**

- N2: `stage end` in place of the merge stub, and the gate run in the lane's worktree. Today `yard check` runs inside
  the `advance` process, from this tree.
- N3: the shapes must return the fields `advance` reads (stopped, agentHours, modelRuns, open, redo, stepBack, halt,
  decisions), write results and briefs where the launch line says, and replace the placeholder briefs.
- N4: a job writes `results/<S>/r<n>/p<part>.json` atomically; disk-floor and over-slots halts come from it.
- No real workflow ran. The stub writes Claude Code's record and journal at the paths the revive skill reads; that
  format is Claude Code's, not this repository's.

## S2: the standing screen checks

**What exists.** Six gates and one advisory, read from frame facts and registered with no refusal, each with plants
that fail it alone (14 plants): `screen.clipping` (L140), `screen.pending-choice` (L100), `screen.words-at-rest-fight`
(L108), `screen.words-at-rest` (advisory, L60), `screen.glyphs` (L74), `screen.resize-sweep` (B 5.13) and the reader
gate `screen.first-look` (L100). Beside them: the live resize sweep `loops/resize.ts`, and the readers' interface,
cache, calibration and stage in `harness/readers/`, proved with scripted readers.

**What its check proved.**

- 40 tests pass (under 1 s): facts with a control outside the window fail at that size; a planted overlay over the
  hand fails; a disabled control with no visible cause fails; a planted blank, stale layout and jump each fail their
  own sweep test; a reader that passes the planted tray is replaced; answers are cached by the frame and what it draws;
  the check calls no reader.
- `yard check --stage G4` on the trunk (into a scratch folder): clipping passes 1830 pages, glyphs passes,
  words-at-rest passes. Three gates fail on real client faults (below). first-look fails: no reader stage has run, so
  it examined 0 of a least of 5.
- The live sweep, rerun here on port 4874: 14 screens and 3 plants in 143 s on 2 pages at load about 13. Each plant
  (a blank, a stale layout, a jump) fails its own test. The reward fails with 5 jumps and Study with 1, as S2 found.

**My plant.** I let `visibleCause` take any `described:` line, whether its words are drawn or not. All 40 tests stayed
green. `aria-describedby` can point at an element that is not drawn, such as a tooltip's body, so this is the
tooltip fault in another form. Fixed with a regression test: END TURN disabled and described by words not on the page
fails; described by words drawn on the page passes. It fails on the plant and passes without it.

**Fixed: scripted answers could open the reader gate.** `screen.first-look`'s evidence says to run the reader stage.
Run with no `--root`, the stage wrote the scripted readers' answers into this tree's `runs/`, and the gate then
trusted them as a panel: they pass calibration by design, and they judge nothing. The stage now refuses this tree's
`runs/` while its pool is the scripted readers, exits 2, and says to pass `--root` to a scratch folder. Regression
test in `readers.test.ts`: without the guard it wrote `runs/four-dollars/readers` (removed after); with it, nothing.
42 tests.

**Open.**

- Real client faults the gates found, each the graphics lane's to fix:
  - The case file on day 11 of Act 3 shows the second lead's FOLLOW disabled, with the reason only in its tooltip
    ("Another lead must be followed today."), at all 5 sizes. `screen.pending-choice` fails it.
  - 31 words at rest against 30 on one fight page at 1024 by 768 (a topdeck choice with 9 cards in hand).
    `screen.words-at-rest-fight` fails it.
  - The card reward and Study pop their cards' size in one frame at 1280 px wide. `screen.resize-sweep` fails it, and
    so `pnpm gfx:input` is red.
- Five rows stay pending on S2, with this reason: S2 built the checks that read frame facts, not the ones that need the
  live input tests, the run log's replay or the rarity mark. L118, L119 and L143 wait on `screen.input` (the
  behaviour exists today as Playwright tests in `gfx:input`: `peek.spec.ts`, the Study and staging tests, but no
  registered check reads them). B5.13-record waits on `screen.recording-replays`. B5.14-rarity-shown waits on
  `screen.affordances`. BUILD.md has no other unit for them.
- Test 3 of the sweep departs from DESIGN 7.4's words on evidence: a box may move 1.5 times the window's two edge moves
  together, plus 2.5 px. Read literally, the client's smooth scaling below 768 px tall fails it.
- H1's `settle` turns a blind or untrusted verdict that examined 0 into `fail`, so the page loses why.
- No model reader exists. The readers are proved with scripted ones only.

## M1: `art check`

**What exists.** `pnpm yard art check` gives one verdict for a batch of pictures from what is on disk, with no model
call. Its parts are hue spread, vibrancy, busyness, coverage, consistency, weather and likeness.
`tools/art/check/measure.py` measures pixels; `rules.ts` holds the lines; `references/four-dollars.json` records the
40 pulp covers' measures, the picked style's floor and the accepted screens' busyness anchor. Six registered checks
(`art.hue-spread`, `art.vibrancy-and-busyness`, `art.coverage`, `art.consistency`, `art.weather`, `art.likeness`) and
eight plants.

**What its check proved.** With the art run named and 2 workers:

| BUILD.md line | Result |
|---|---|
| One verdict for a batch | `yard art check <dir>` prints PASS or FAIL for each batch; exit 1 when one fails |
| It fails the two discarded palettes and passes the kept one | raw/B passes (exit 0). raw/B-orange fails: red plus orange 62.3% against the references' 34.2%, chroma 41.1 over 39.7. raw/C fails: chroma 12.2 under 15.2, strong colour 24.2% under 33.1% |
| It prints each style's red-plus-orange share | B 26.3%, B-orange 62.3%, C 24.1%, beside the two discarded palettes and the references |
| The likeness list names the pairs of the old cast that share a face | In part. On final/B it lists Bridget with Rosa, Lottie with Dot's Act 2 figure and Bridget with Dot's League figure (9 pairs). June's pairs with the other young women score 0.59 to 0.60, under the bar of 0.618 |
| A drawn stand-in for an enemy fails coverage | The Nightbird's pictures dropped: coverage fails and names enemy/nightbird |

The tests pass: 23 of 23 with the art run named (27 s). `yard check --stage G3` on the kept finals: consistency, hue
spread and vibrancy-and-busyness pass; coverage fails on the 6 keys below; weather and likeness print their lists.

**My plant.** A batch folder of 30 Git LFS pointer files named as pictures: the art store never pulled, the first
symptom in CLAUDE.md. `yard art check` printed PASS and exited 0. Every picture was unreadable, every part read
nothing, and a part that read nothing never failed the batch. An empty folder passed too. The registered checks read
the same batch as `undecided`, which for a band means "no change may be made" instead of a failure.

Fixed at the cause. A batch fails when a picture it measured could not be read, or when it was asked for parts that
decide and read none of them (DESIGN 2.6: a check that looked at nothing has not passed). The report says which. A
registered art check turns each unreadable picture into an `art.unreadable` fault and fails. Regression test on the
pointers and on an empty folder: it fails before and passes after. The real batches read as before. 24 tests with the
art run, 14 without it.

**Open.**

- Four Dollars fails `art.coverage` on 6 keys, the story audit's list: the runner, the debtor, Benny Lusk and Hale's
  shadow are shown on another's painting; the old sandhog is shown on the sandhog's; the trapped sandhog has no
  picture. That is content and art work.
- June's likeness pairs sit just under the bar. Nothing writes `references/<game>.accepted.json` yet; a reader does.
- The hue band holds red plus orange only, at most the references' mean. DESIGN 7.3's "every band within the
  references' share plus 5 points†" is printed as advisory: the 5 is a † number, and the covers' cool colours are
  greyed by age, so any style with a blue coat would fail it.
- The reader parts of 7.3 (legible at size, the pick) are model readers and not built.
- The art checks' advisories pass with their lists, and S2's fails with its list. The runner now lists both; a later
  unit (K1's `selftest`) must decide what "caught" means for an advisory plant.

## Ledger rows

`yard ledger check` exits 0. Pending: 151, down from 175 (D1 36, Z2 22, D2 15, Y1 12, Z1 12, X5 8, N2 7, N3 6, M2 5,
Q6 5, S2 5, N4 4, Q4b 4, N5 2, R1 2, X4 2, E3 1, Q5 1, U0 1, V1 1). Held by prose alone: 10.

Bound now, 24 rows:

| Unit | Rows | Holder |
|---|---|---|
| N1 | L1 (T0>T1), L11 (T5>A1), L13-story (T2>T3), L13-style (T6>T3), L17 (T3>T4), L32 (T1>T2), L36 (A4>G3), L92 (A4>A6) | edges of `graph.ts` |
| N1 | L3 | default, `harness/run/bill.ts` |
| N1 | L10, L113 | defaults, `harness/run/state.ts` |
| N1 | L87 | default, `harness/graph.ts` (`pnpm full` is in J1's and F6's gates and no other) |
| N1 | L91, L96 | defaults, `harness/cmd/advance.ts` (STATUS.md) |
| S2 | L60, L74, L100, L108, L140, B5.13-resize | `screen.words-at-rest`, `screen.glyphs`, `screen.pending-choice`, `screen.words-at-rest-fight`, `screen.clipping`, `screen.resize-sweep` |
| M1 | L57, L58, L59, L110 | `art.vibrancy-and-busyness`, `art.hue-spread`, `art.weather`, `art.coverage` |

Still pending on a landed unit: L118, L119, L143, B5.13-record and B5.14-rarity-shown, on S2, for the reason given
under S2. Nothing is pending on N1 or M1.

## The loops at the merged head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers | Green, rerun after the last change: 117 s at load 15 to 18 (87 s at load 11 before it). 3343 fast tests, the screen checks (42), the art check (14, 10 skipped), the harness (58), every typecheck, `wiki:check`, the ledger check. The fast tests step alone is over DESIGN 2.5's 90 s, as it was before this wave. |
| `pnpm gfx` | Green in 357 s with `YARD_GFX_PORT=4874` and the B art: frames 151 s (366 frames, 717 pictures, 0 failing), facts 192 s (1830 pages held to the live checks, 0 mismatches, 6 of 6 plants; the rebuilt client had a new build id, so nothing was cached), drawn 8 s. The screen gates read the same verdicts on the fresh facts. |
| The resize sweep (`loops/resize.ts`), now a step of `gfx:input` | Exit 1 in 143 s: the reward and Study pops. Plants 3 of 3 caught. |

## What I did not run, and why

- `pnpm game:soak` as a whole: its other steps are the gameplay soak and the fire census, which no unit here changed,
  and the retune's own soak was running on this machine. I ran its new step, the dry run, directly.
- `pnpm gfx:input` as a whole: the Playwright input suite did not change. I ran its new step, the resize sweep, alone.
- No sim and no lab pass: no unit needed one.
- No real workflow, model reader or image model: none exists for these units, and none was asked for.
