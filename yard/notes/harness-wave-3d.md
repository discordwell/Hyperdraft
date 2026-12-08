# Wave 3d: D2 and L1 integrated

2026-12-07. The integrator's record for two units of `docs/yard/harness/BUILD.md`: D2 (wave 2, the story checks) and
L1 (wave 3, new: `pnpm game` inside its budget, asked for by wave 3c's first open item). Base: trunk de8dadf0. Working
notes: `notes/harness-wave-3d.notes.md`. No `notes/owner-late-notes.md` existed at the start or the end.

| Unit | Commit |
|---|---|
| L1, `pnpm game` inside its budget | 1ed0812c |
| D2, story checks as code; `story.ts` for Four Dollars | d2e69ebd |

## What the integration added

Every changed path belonged to one of the two units; none was left over. One was outside its unit's paths and was
named by its builder: `packages/lock/src/index.ts`, the keep-alive fix L1 found (its regression test is in the lock's
tests), committed with L1.

- **Lines asked for.** `package.json`'s `typecheck` gains `tsc -p packages/lint`. `loops/game.ts` gains the step
  "story check tests" and `tsc packages/lint`. `pnpm install` gives the lock the `packages/lint` importer (no
  dependencies). `harness/check-files.txt` gains `packages/lint/src/story/**`; D2's other two lines,
  `harness/checks/story/**` and `harness/plants/story/**`, were already covered by `harness/checks/**` and
  `harness/plants/**`. A game's bible is left off the list: it is the story stage's to write. L1 asked for no line.
- **The ledger.** The 15 rows pending on D2 are bound (table below).
- **BUILD.md.** L1's row in wave 3 and in section 1. D2's row says it is done, with `packages/lint` holding only the
  story checks until E3 (D2 needs E3, which has not been built; D2 made the package and E3 adds `checkGame` beside it).
- **`harness/run/lanes.ts`.** Its comment said the words lane's wiki check is a step of `pnpm game`. L1 dropped that
  step; the comment now says the wiki's checks run in `pnpm game`'s fast tests (`packages/wiki/test/build.test.ts`).
- **`loops/README.md`.** The story step and `tsc -p packages/lint` in `pnpm game`'s list.
- D2's commit, the second, holds the tested tree byte for byte. The three shared files (`loops/game.ts`,
  `loops/README.md`, `BUILD.md`) were split by unit through the index, so the working tree was never changed for the
  commits; L1's commit alone was not tested as a tree of its own.

## L1: `pnpm game` inside its budget

**What exists.** The fast tier is two vitest projects: `game`, whose files share a worker (the engine, content and
sim are evaluated once a worker instead of once a file), and `game-isolated`, the 18 files that call `vi.mock`, found
by a regex over the files at config time, so a new file needs no line. `loops/shared-worker.ts`, the shared project's
setup file, fails a file that leaves `process.env` or the working folder changed. fork-meter and lead-board hold their
checks in `*.suite.ts`, run on a small sample in the fast file and on the old input in `*.soak.test.ts`. lints'
fast-fills sweep over every case version carries the `sweep` tag: `pnpm game` skips it (`--tags-filter '!sweep'`) and
holds the two tests above it as its sample; `pnpm game:soak` runs it after the census. `fight-log.test.ts` is the slow
tier's by name until the retune merges. The `wiki:check` step is gone: `build.test.ts` runs the same `buildWiki()` and
asserts every check. In `game:soak` the lab's acceptance moved behind `--lab`, and the trace gate's two files run as a
step of their own on half the workers. A real bug fixed in `packages/lock`: a `withSlots` lease holding part of its
least let its process end, so a step waiting on a busy lock exited 13 with no line for its tests.

**What its check proved.** L1 had no row in BUILD.md; its brief's check, now its row, was rerun here.

| Line | Result |
|---|---|
| `pnpm game` green within its 90 s on 4 workers at ordinary load, the bench beside each timing | Pass: 81.8 s at 19:09, bench 1.02 before and 1.41 after (load 41 to 43; other sessions loaded the machine mid-run), CPU 300 s (the builder's 62 s run used 265 s, the base 475 s). The only bench reading at or under 1.10 in 50 minutes of polling each minute (18:50 to 19:40: 1.30 to 3.55 otherwise). At heavier load: 107.7 s (bench 1.68 before, 1.90 after, load 60 rising to 214) |
| A lint broken in what moved to the soak still fails `pnpm game` | Pass. My plant: fast fills skip the fill on turn 1 (`incoming.ts`, an off-by-one in the reading the soak-only sweep uses). `pnpm game` red on the sample "sees two Yard Bulls that come when a step fills" |
| The dropped `wiki:check` step is still held | Pass. My plant: the wiki's coverage baseline holds rule 1, which has no example (what `wiki:check` reports as an example lost). `pnpm game` red on `build.test.ts` "passes every check" ("rule 1 had a worked example and has none now") and its report test. Both plants were in one run (150 s); both restored |
| A shared file that leaves the environment or the working folder changed fails | Pass. A planted core test file that sets a variable and changes folder fails with the guard's message naming both |
| The lock's keep-alive regression and L1's samples | 34 tests pass (lock, pools, fork-meter, lead-board) in 9 s |
| Every fast file passes sharing a worker, in shuffled orders | The builder's two shuffled runs (seeds 11 and 29: 177 files, 3397 pass). Not rerun here |
| `pnpm game:soak` stays green | The builder's run: green in 721 s on 4 workers. Not rerun here (below) |

**Open.**

- The soak does not hold 6 minutes on 4 workers: its own work is about 1600 thread-seconds against 1440. The builder
  estimates about 5 minutes on 8 workers; nobody has run it on 8. The next lever is in `packages/sim`: fold the trace
  gate's check into the behaviour digest's core play, about a third of `soak-trace`.
- The lab's acceptance runs only with `--lab`, and no loop or stage end starts it. Before L1 the soak held it, but no
  stage end runs the soak either, so nothing ran it automatically then.
- The guard reads the environment and the working folder only. A shared file that mutated a shared module's object
  (`noir.content`, a cache) would reach the later files of its worker. No fast test assigns into shared content today
  (a search of the test files), and the builder's shuffled orders pass. A deep freeze of the content in the setup file
  would close it; it was not tried.
- With the sweep in the soak, a content change that puts one case more than half above its band in fast fills is
  caught by `game:soak`, not `pnpm game`. That is the trade the unit made; the sample still catches a broken lint.
- `content.test.ts`' flag-run model costs about 18 s at collect time; a tag cannot skip a describe body, and the file
  is one the retune also edits.
- Merging the retune: `loops/soak.ts` has 4 conflict regions with yard-core2's `--tuning`. Keep L1's steps and the
  retune's parsing, and pass YARD_TUNING to the slow tests, the trace gate, the sweeps and the lab acceptance, and
  `--tuning NAME` to the census (the builder's three-way merge on scratch copies). After it merges, rename
  `fight-log.test.ts` to a `.soak.test.ts` name and empty `SLOW_BY_NAME`.

## D2: story checks as code; `story.ts` for Four Dollars

**What exists.** `packages/lint` (new; its index exports only `story`): the fifteen rules of DESIGN 6.2 as pure
functions over a `Story`, each with a `kind`, `any-story` or `method`; `viewOfGame`, any game's content read as a
`Story`; 1,000 seeded sample runs. `harness/checks/story`: one check a rule, registered as a gate for `any-story` and
advisory for `method` in one place (`storyCheck`), each reading the game's bible and its content as the client shows
it (catalog pictures, the manifest's faces when the art run is on disk, the telling, the client, wiki and protocol
strings). `harness/plants/story`: 15 plants. `games/four-dollars/bible/story.ts`: STORY.md as data, 32 people, 57
facts, 61 scenes, every default taken.

**What its check proved.** Rerun here: the story tests, 36 + 1 skipped in 2 s; with YARD_ART_RUNS set to the art run
(on this machine, outside the sparse trunk), 37 in 20 s. Each check run alone through `yard check --check story.<id>`
on Four Dollars.

| BUILD.md line | Result |
|---|---|
| The five gates for any story and the ten checks of method run on `story.ts` | Pass: on the bible every gate passes and 9 of the 10 defaults; `story.cast-wants` lists Joe Mercer, recurring with no line (advisory) |
| Each has a plant: a case naming a person the spine has not introduced, a painting with two names, a string that says "no effect" | Pass: each of the 15 checks fails its own plant |
| On the current manifest rule 9 with the likeness list names the woman the owner saw as three people | Pass: "Dot Pruitt keeps 2 looks as a bystander: person.dot, person.dot_league", and with the art run the likeness list pairs Dot with Lottie (`bust/lottie ~ person/dot`) and Bridget (`bust/bridget ~ person/dot_league`) |

On the trunk's content two gates fail, as the owner found: rule 9 (9 faults: Dot on two figures; Haller, Stanley,
the runner, Leon, the shift boss, the old sandhog, the night foreman and Hale's Shadow on another's painting; the old
and the trapped sandhog with no painting) and rule 10 (`packages/client/src/encounter/band.ts:235`, "The case never
needs it."). So the stages that read them (G1, G3 and F1 for rule 9; A4 and F1 for rule 10) fail on Four Dollars
until F1 and the art batches fix them. Advisory lists on the content: seams (no cutscenes, a forced fight after each boss), optional steps that only set
a flag, refrains.

**My plant.** An Act 1 pool case (Smoke Over Tar Street) in which Lottie is introduced by Nell Pacek, whom only Act 2
introduces. Rule 1 stayed green: it read who a scene names and who speaks in it, not who makes an introduction, so a
person the run has not met could bring in another. Three of the bible's 47 meetings are made by someone who neither
speaks nor is named in that scene. Fixed at the cause: `leansOn` in `pieces.ts` counts the introducer, as it counts a
speaker. The bible still passes. Regression test in `packages/lint/src/story/story.test.ts` on a toy story; it fails
with the old line and passes with the fix. On the plant now: fail, in 823 of 1000 sampled runs.

**Also read.** On the anchor, rule 1 passes, rule 9 fails on the same borrowed paintings (the anchor's pictures are
the first game's), and rule 10 passes (no client strings are read for it). On the probe game rule 1 is undecided, and
so its gate fails: the probe has no story, and no story stage runs on it.

**Open.**

- For F1, from the builder: STORY.md names Coyle in Act 2 pool cases before anyone introduces him (story-v2/BUILD.md
  A2_1, A2_3B, A2_4 and Last Call's opening; the bible's openings introduce him, with a dated comment), and gives Joe
  Mercer no line.
- The trunk content's rule 9 faults go to F1 and the art batches. Three are judgment calls; Hale's Shadow drawn on
  Hale's painting fails here and in M1's coverage, though the story audit called it the same man.
- Without the art run on disk, a key whose own picture is missing is read as drawing its own, so the runner's and the
  Debtor's fallbacks to another's picture are not seen; the evidence says so. The sparse trunk does not hold the art
  run.
- E3 is not built: `packages/lint` holds only the story checks, and its `checkGame` and content lints are still E3's.

## Ledger rows

`yard ledger check` exits 0. Pending: 120, down from 135 (D1 36, Z2 22, Y1 12, Z1 12, X5 8, M2 5, Q6 5, S2 5, N4b 4,
Q4b 4, R1 2, X4 2, E3 1, U0 1, V1 1). Held by prose alone: 10. No row was pending on L1, a new unit; L86, which its
work makes hold at ordinary load, is held by a default on `harness/run/lanes.ts`.

| Row | Was pending on | Now |
|---|---|---|
| L111 | D2 | check, gate, `story.pieces-read-as-intended` |
| B5.14-pieces | D2 | check, gate, `story.pieces-read-as-intended` |
| B5.14-boss-reason | D2 | check, gate, `story.spine-must` |
| B5.14-skin | D2 | check, gate, `story.one-face-one-person` |
| B5.14-optional-words | D2 | check, gate, `story.no-text-says-no-effect` |
| B5.14-seams | D2 | check, advisory, `story.seams` |
| B5.14-outline | D2 | check, advisory, `story.cast-wants` |
| B5.14-villain | D2 | check, advisory, `story.villain-graph` |
| B5.14-tease | D2 | check, advisory, `story.turn-teased` |
| B5.14-ritual | D2 | check, advisory, `story.collectible` |
| B5.14-optional-pays | D2 | check, advisory, `story.optional-step-pays` |
| B5.14-hook | D2 | check, advisory, `story.hook-object`. Planned as `story.hook-fits-tone`; the check traces the object and leaves the tone to a reader, as DESIGN 6.2 and section 9 ("a reader on story defaults 11 and 12") have it |
| L14 | D2 | brief, its line as planned; observation: spine lines an act (`story.spine-must`'s evidence) and cases linked as follow-ups (`story.pieces-read-as-intended`'s) |
| L15 | D2 | brief; observation: "act N: S spine, P pool" in `story.pieces-read-as-intended`'s evidence |
| B5.14-optional-list | D2 | brief; observation: "pays by kind" in `story.optional-step-pays`'s evidence |

A story test holds the three printed counts the brief rows observe.

## The loops at the merged head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers | Green twice: 3397 fast tests in 177 files (1 skipped, the sweep), the story checks 36 (1 skipped without the art run), the harness's 69, shapes and briefs 57, intake 60, screen checks 42, art check 14 (10 skipped), play server 5, every typecheck with `packages/lint`, the ledger check. 81.8 s at bench 1.02 to 1.41; 107.7 s at bench 1.68 to 1.90 |
| `pnpm game` with both of my L1 plants | Red in 150 s on the two tests named above |
| N2's stage tests (`game:soak`), run directly | 25 pass, 78 s at load 124 falling to 77 |
| N1's dry run (`game:soak`), run directly | 28 pass, 441 s at load 77 falling to 52 |
| `yard ledger check` | Exit 0, 120 pending |

## What I did not run, and why

- `pnpm game:soak` as a whole: its other steps are the gameplay soak and the fire census, and other sessions measure
  on this machine. I ran its two harness steps directly. The lanes-run and machine steps were not rerun: neither unit
  touched what they test.
- The shuffled-order runs of the shared workers: the builder's two passed, and nothing in the fast tier changed after
  them.
- The graphics loop: not this wave's (gfx:input is red on the trunk on three known client faults).
- No sim and no lab pass: neither unit needed one.
