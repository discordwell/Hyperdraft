# Stage texts for A1 to F7: running notes

Appended as I go. Continue from here if this file exists.

## 2026-12-08, start

- Read worker.md, poteto-mode SKILL.md, the T1 to T7 texts, DESIGN 2.2 and sections 4 to 7, graph.ts, cast.ts,
  generate.ts, roles.ts, the X4 and X5 pages and notes, HB and HB-art, audit-process 2 and 3.2, the every-game rows.
- How a text is found (`generate.ts` task): `<stage>.<seat name>.md`, `<stage>.<duty>.md`, `<stage>.<role>.md`, then
  `<stage>.md`. So one `<stage>.md` serves every seat with no file of its own.
- The test forbids, in any case, every game id and title in `yard/games/`: so no "probe", "anchor", "bench", "stub" or
  "delve" in a text. I write "trial" for a tuning probe, "typed skeleton" for a typed stub, "accepted screens" for the
  screens' anchors.
- No number stands alone in a text. Numbers are named by their key in `targets.ts`.

## Seats, and which text serves them

| Stage | Shape of the first round | Texts |
|---|---|---|
| A1 | build | `A1.md` |
| A2 | job, solo | `A2.md` (what the job measures, what the solo seat does) |
| A3 | several, then author | `A3.draft.md`, `A3.judge.md`, `A3.synthesis.md`, `A3.revise.md`, `A3.referee.md`, `A3.contract.md`, `A3.md` (authors, integrator, fixer, the fix seat) |
| A4 | author, one an act | `A4.md` |
| A5 | job, solo | `A5.md` |
| A6 | tune-round | `A6.md` |
| A7 | play | `A7.md` (player by lens, triage, fixer) |
| G1 | art-batch | `G1.md` |
| G2 | build, look-fix | `G2.md` |
| G3 | art-batch | `G3.md` |
| G4 | look-fix | `G4.md` |
| G5 | solo | `G5.md` |
| W1 | solo, look-fix | `W1.md` |
| J1 | job, look-fix | `J1.md` |
| F1 | author, art-batch, look-fix | `F1.md` (three parts, each pointing at the earlier stage's text) |
| F2 | job, solo | `F2.md` |
| F3 | tune-round | `F3.md` |
| F4 | solo, job | `F4.md` |
| F5 | solo, look-fix | `F5.md` |
| F6 | job, play | `F6.md` |
| F7 | solo | `F7.md` |

## What the code does not hold yet (found while naming paths)

Each is a thing a text could not name as read, or had to word around. None is mine to fix here (I write only the texts).

1. **No job file for A2, A5, J1, F2, F4, F6.** `harness/jobs/` holds `T5.job.ts` and `T6.job.ts` only. `pnpm yard job A2`
   exits 2 ("no job is defined"). Each of those stages' first or last part is a job, so the launch line fails until
   `harness/jobs/<stage>.job.ts` exists or the session passes `--spec`. The texts say what the job measures and that
   its result is the round's earlier part.
2. **No check registered for A1, A2, A3, A6, A7, W1, F3, F4, F7.** Their gates are judged by hand from the report
   (the brief's gate section says so). The texts say what the report must show for each part of the gate's words.
3. **`checkGame` does not exist** (`packages/lint` holds the story rules only). A3's text names the pack's tests, the
   modules' `check`, the fire census and the loop finder, which exist.
4. **Nothing reads `yard/games/<game>/bible/rules.json`.** The scaffold's brief and the design name it. A1's text has
   the stage write the test that reads it, so the file has a reader from the day it is written.
5. **`strategy.json` is read at `yard/games/<game>/strategy.json`** by `yard owner-runs`, outside the gameplay lane's
   paths. A5's text keeps it at `yard/games/<game>/players/strategy.json` and names `--strategy`.
6. **`cert.json`** is read at `yard/runs/<game>/cert.json` (`c0.gap`); nothing writes it (unit Z2 is not built), and a
   stage's agent writes only its report under `run/`. A5 and F2 put the certificate's tests in the report.
7. **The proposal gate is not code** (`harness/balance`, `yard tune`: unit Z1). A6 and F3 carry its refusals as text.
8. **`pnpm full` refuses a game the shell draws.** J1 and F6 name the play spec of `pnpm gfx:input` as the whole-game
   browser run for such a game.
9. **`yard/games/<game>/client/**` is not in the graphics lane's paths** (`lanes.ts`), and a game's `lanes` in its
   manifest are read at the stage's base. T7 meets this first.
10. **The wiki builds one game's data** (`packages/wiki/bin/which-game.ts`). W1's text makes moving it the first unit.
11. **The shelf's files are outside F7's paths**: `frontend/src/roguelike/shelf.ts`, `scripts/roguelike/build-yard.sh`
    (which builds the first game only), the cover. Nothing but the guard reads `release.json`. F7's text has the
    stage prepare each change as an ask and prove the container from a scratch copy.
12. **F5's gate reads frame facts** (`screen.words-at-rest-fight`), which the words lane does not make.
13. **A3's fix rounds** (`critics-revision`) run as the author shape (`workFor` takes the last shape), though
    `cast.ts` holds a critics-and-revise cast for the several shape. `A3.revise.md` is written for that cast; the fix
    seat the runner launches today reads `A3.md`.
14. **`T5.md` named `pnpm sim:session`**, which no script is; the driver is `pnpm play:session`. Fixed in passing.

## Written, and the limits met (same day)

- 27 texts in `harness/stages/`: one for each of A1, A2, A4 to A7, G1 to G5, W1, J1, F1 to F7, and seven for A3.
- The page limit counts a list's dash as a word, and a numbered list's "1." is a number the brief test refuses. So
  ordered work is a dashed list under "In this order", and each text was cut to the limit: the traps first (two or
  three kept a stage), then sentences a seat's duty or `head.md` already says.
- `stage-texts.test.ts`: the list holds every stage; the last case of its first block held that A1 lacked a text, and
  now holds that no stage an agent works in lacks one (T0, T8, J2 and F8 are the session's and have no seat).
- Proved the tests read the new texts: a planted number and a planted game id in `G5.md` failed `restates no number`
  and `name no game`; the file was put back.
- Every static path a text names is a tracked file or folder (33 checked by script, none missing).

## The briefs, read as their agents would (against the fixture game `stub`)

Generated with `pnpm yard brief <stage> --game stub --seat <seat>` (`--part 1` for a seat of a round's second part):
A1 architect, A2 solo, A3 draft-1, judge-bold, synthesis, referee, contract and author, A4 author-act-two, A5 solo,
A6 builder, A7 player-breaker-a, G1 pilot, G2 looker-screen, G3 batch, G4 looker-first-timer, G5 solo, W1 solo,
J1 fixer, F1 finals, F2 solo, F3 diagnosis-a, F4 solo, F5 looker-rules, F6 player-held-out-a, F7 solo.
None says "No stage text exists".

Where a brief read badly, and what changed:

1. **A gate whose words hold a number is not printed** ("not copied here: they hold a number": A1, A3, A6, A7, W1,
   F3, F4), and a stage with one advisory check prints that check and not its gate's words (A5, F2). The agent is
   told to answer "each part of those words" and cannot see them. So each of those texts now says the gate's parts
   in words: A1 ("the engine and text groups"), A3.md ("no gating fault in the game's checks, the fire census, caps
   removed by default"), W1 (the wiki's lines one by one); A5, A6, A7, F2, F3 and F4 already listed theirs.
2. **A2's "Done" repeated the gate's sentence** the brief prints two sections above. It now says what the evidence
   for each part is, and that the "used the wrong way" list is the agent's to write (no tool prints one).
3. **The solo duty says "Do the stage's task below"** and the task is above it (`roles.ts`, not mine).
4. **F1's one text reaches three kinds of seat.** An art seat reads the authors' paragraph too. Each part is under a
   bold label and points at its earlier stage's text, so a seat finds its own in one look. Splitting it by seat would
   take five more files for no new words.
5. **A stage's text title sits at the same heading level as "Your task"**, as the theme stages' do. Left as it is.

## Paths each text names, and the code that reads each

| Stage | Path | Read by |
|---|---|---|
| A1 | `yard/games/<game>/bible/plan.ts` | `harness/cmd/check.ts` `planPath`, `loadPlan`; `checks/mechanic/contract.check.ts` |
| A1 | `yard/games/<game>/mechanics/` | the pack's `rules.mechanics` (core `mechanic.ts` runners); `mechanic.contract` |
| A1 | `yard/games/<game>/bible/rules.json` | nothing yet: the text has the stage write the test that reads it (`yard/games/<game>/test/`) |
| A1 | `yard/games/<game>/examples/`, `yard/games/<game>/test/` | `pnpm game --game <game>` (`loops/steps.ts` `forGame`: the pack's project and its tests) |
| A2 | `yard/games/<game>/mechanics/` (`endTurn.search`) | `packages/sim/src/turn-search.ts` `leafValue` |
| A2 | `yard/games/<game>/players/` | `pnpm sim:fit --dir/--write`; the sim's `--policy <path>` (`packages/sim/src/cli.ts`); the lane's paths (`run/lanes.ts`) |
| A3 | `yard/games/<game>/bible/plan.ts` (counts) | `loadPlan`; each check's `least(plan)` |
| A3 | `yard/games/<game>/bible/rules.json`, `bible/story.ts` | the A1 test; `checks/story/run.ts` `bibleOf` |
| A3 | `yard/packages/core/src/ops.ts` | the engine |
| A3 | `yard/games/<game>/content/index.ts` (export `game`) | the manifest's `pack` (`packages/core/node/manifest.ts` `packUrl`; `cmd/check.ts` `loadGame`) |
| A3 | `yard/harness/scaffold/mark.ts` | `scaffoldIn`, read by the brief generator, the catalog and coverage |
| A4 | `yard/games/<game>/bible/story.ts` | `bibleOf` (the story checks) |
| A4 | `story` in `yard/games/<game>/game.json` | `checks/story/run.ts` `placesOf` (the telling) |
| A5, F2 | `yard/games/<game>/players/strategy.json` | `harness/cmd/owner-runs.ts --strategy`; `packages/sim/src/runlog-compare.ts` |
| A6, F3 | `run/changes.tsv` | the run folder (DESIGN 2.1); the builder's duty writes it |
| A7, F6 | a run's folder, `report.json` | `packages/players/bin/session.ts`, `triage.ts` |
| G1, G3 | `yard/games/<game>/style/packet-<style>.md` | `tools/art/catalog.ts` `packetPaths` |
| G1, G3 | `yard/games/<game>/art/tables.ts`, `art/subjects/cards.json`, `relics.json`, `art/amendments.json` | `tools/art/catalog.ts` |
| G1, G3 | `yard/games/<game>/style/poses.json` | `tools/art/check/game.ts` `posePlanOf`; the catalog; coverage |
| G1, G3 | `<art run>/catalog/<style>/sheets.json`, `jobs.json` | `tools/art/codex_image.py batch` |
| G1 | `art.references` in `game.json` | `tools/art/check/game.ts` `referencesAt` |
| G1 | `yard/games/<game>/art/finals.ts` | `tools/art/finals.ts` |
| G1, G3, F1 | `<art run>/final/<style>/`, its `manifest.json` | `checks/art/run.ts` `gameSource`; `checks/story/run.ts` `artOf` |
| G1, G3, F1 | `<art run>/final/<style>/screens/`, `screens/masks/` | `checks/art/run.ts` `screensSource` (`art.screens`, `art.outline`) |
| G2 | `yard/games/<game>/bible/screens.json` | `harness/reference/parity.ts`; `parity.screen-list` |
| G2, G4 | `yard/games/<game>/client/` (`facts.tsx`, `index.tsx`, `art.tsx`), `client` in `game.json` | core `clientOf`; `loops/steps.ts` `needClient`; the shell's build as `virtual:yard-game` |
| G2 | `yard/loops/.cache/<game>/` | the screen checks (`checks/screen/facts.ts` `openFacts`, `sweep.ts` `recordSubpath`) |
| G4 | `yard/packages/shell/gfx/out/<game>/` | written by `pnpm gfx`, read by the lookers |
| G4, J1, F6 | `harness/readers/stage.ts` | writes the cache `screen.first-look` reads |
| G5 | `yard/games/<game>/audio/table.ts` | `tools/audio/report.ts` (`audio.report`) |
| G5 | `yard/packages/core/src/events.ts` | `tools/audio/events.ts` |
| W1, F5 | `wiki` in `game.json`, `yard/games/<game>/wiki/` | `packages/wiki/bin/which-game.ts` (refuses another game's data today); `placesOf` (the words the story checks scan) |
| J1 | `packages/shell/dist/<game>` | `tools/play-server/serve.ts --dir` |
| F4 | `yard/games/<game>/variants/<name>.ts` | the pack's `tunings`; `packages/core/src/variant.ts` `readVariant`, `variantsOf` |
| F7 | `yard/games/<game>/release.json` | `harness/run/pin.ts` (`stage end`'s guard) |
| F7 | `frontend/src/roguelike/shelf.ts`, `scripts/roguelike/build-yard.sh`, `make_cover.py`, `src/server/roguelike.py`, `Dockerfile` | the site's build and `deploy.sh` (outside the stage's paths: asks) |
