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
