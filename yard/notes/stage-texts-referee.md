# The stage texts of A1 to F7, refereed

2026-12-08. Branch `yard-texts`. The author's head was `a0d4176c`. I wrote none of the 27 texts. I read each
against the code as it stands, fixed what a text got wrong, and list below what only a harness change can mend.
Running notes: `stage-texts-referee.notes.md`.

## For the maintainer

**No text sends its agent against an every-game row.** Every text is a page at most, names no game, and no
generated brief restates a number. The brief tests are green (5 files, 66 tests) and `tsc -p harness` is clean.

**Ready to launch on their text**, with a gate judged by hand where no check is registered:

| Stage | Note |
|---|---|
| A1 | Ready. |
| A3 | Ready. Its fix rounds run the author shape, not critics and a revision (ask 10). |
| A4 | Ready. |
| A6, F3 | Ready. No tool reads a band; the seats measure with the sim and the lab. |
| A7 | Ready, less the blind paired test: nothing plants its two builds (ask 9). |
| G1, G3 | Ready. Free the disk before G3: the catalog refuses a plan the volume cannot hold. |
| G5 | Ready. The shell plays no sound yet; the text has the stage say so and file the ask. |
| W1 | Ready. Its first unit makes the wiki's generator take a game. |
| F5 | Ready, with one step against the design: it runs `pnpm gfx` in the words lane (ask 5). |
| F7 | Ready to prepare. Its proof is from a scratch copy until the site's build takes a second game (ask 8). |

**Need a harness change first:**

| Stage | What stops it |
|---|---|
| A2, A5, F2 | No job file. The launch line of their first part exits 2. Their solo part is ready (ask 1). |
| J1, F6 | No job file (ask 1). `pnpm full` refuses a game the shell draws (ask 6). |
| F4 | No job file for its second part (ask 1). Its solo part can launch. |
| G2 | The client's folder is in no lane: the stage's end refuses its files (ask 2). T7 meets this first. |
| G4 | Ask 2, and no seat wires the art before the lookers (ask 4). |
| F1 | Its authors and its art batch are ready. Its lookers' fixer meets asks 2 and 4. |

## What I fixed, and why

Each fix is in a text. Commits `bbb08c15` and `9ca5ce13`.

| Text | Fix | Reason |
|---|---|---|
| `G4.md` | Rewritten to the order the shape runs: lookers, then the fixer. The fixer names the finals, adds the frames, runs the loops and the reader stage, and says in `open` while no looker has seen the wired screens. | The text had the fixer wire "before the lookers". `look-fix` runs the lookers first, in every round (`harness/shapes/look-fix.js`, `ORDER` in `cast.ts`). The first look would have been told the art was wired, and found stand-ins. |
| `J1.md`, `F6.md` | Say what stands in for `pnpm full` on a shell game: the play spec stops at the first ending within its step limit, does not play to win, and loads no variant. The seat says how far it reached. | `F6.md` said the play spec plays "through the last boss to the ending, on each variant kept". `packages/shell/gfx/input/play.spec.ts` breaks at any ending and takes no variant. |
| `F6.md` | Names `pnpm yard check --all --game <game>` for "every gating check". | The command exists and the text named none. |
| `W1.md` | The generator's rules come from `yard/packages/wiki/data/rules.json`, the first game's: the first unit moves them to the game's `bible/rules.json`. The lane's loop does not run the game's wiki checks. | The text said the rules pages come from the game's file, which nothing reads, and that `pnpm game` runs the wiki check once the manifest names a wiki. `loops/game.ts` has no such step. |
| `A1.md` | The plan's `promises` are sentences; `rules.json` says which rule keeps each. An example is an `Example` of core, exported from the pack as `examples`. No tool counts fizzles. | `Plan.promises` is a list of strings (`harness/checks/types.ts`), so an entry cannot name its rule. The one reader of a game's examples is the pack's `examples` export (`pnpm play --example`); the text named only a folder. |
| `A3.md` | `pnpm yard check --check mechanic.contract` runs each module's `check`. The lab takes the pack as `--game <module>#<export>`. | The text said `pnpm game` runs the modules' `check`. Nothing in the loop calls it. `pnpm discover` refuses a game's id. |
| `A4.md` | Each author keeps its act in files of its own; the integrator alone writes the pack's `index.ts`, names `story` in the manifest, and holds the encounter rules by tests. Two sentences the brief's rows already print are cut. | A4's three authors write side by side in one folder with no contract seat (`cast.ts`, `author.js`). No check holds the encounter rules the gate's words name. |
| `A5.md`, `A6.md` | The certificate is A5's report under `run/results/`. | Nothing writes `cert.json`. `A6.md` told every seat to stop when "the certificate is missing". Every tuning round would have stopped. |
| `A6.md` | The gate refuses a cut toward a target `targets.ts` classes advisory or invented. No tool reads a band: measure with the sim and the lab. | The first game's worst tuning loss was a cut toward an invented target, and the refusal list left that row out (DESIGN, the proposal gate). |
| `F3.md` | Only the mid-check reads the frozen seeds, once, in a round whose builder changed nothing. | Five seats read one text. The head of every brief says never the frozen seeds. A second read fails the stage, and no seat was named. |
| `F5.md` | Run `pnpm gfx --game <game>` in this lane once before the gate. | The stage's one gate check reads frame facts the words lane does not make. The text said only that the check "is blind without them". Blind under its least is a fail. |
| `F7.md` | The pin is written by `pnpm yard stage pin`, never by hand. `build-yard.sh` and the cover script hold the first game alone today. The line on deploys the head already says is cut. | The command exists (`harness/cmd/stage.ts`) and the text had the agent compose the file. The text said the script "builds a commit's games". |
| `G5.md` | Names the shared patches, the synth and the beds' downloader by path (`yard/packages/client/tools/audio/`). | "The shared patches" had no path. |
| `G2.md` | `yard/packages/shell` is no lane's: what the shell lacks is an ask, never an edit or a dead control. The list of checks the brief's gate section prints is cut, and the sentence the owner's row prints. | The standing affordances (peek, patterns on hover) are "left for later" in the shell (`X5-shell.md`). An agent would have edited the shell and met a refusal at the stage's end. |
| `A7.md` | A breaker's two builds are named in its prompt or the late notes; with none, it says the test was not run. The lens's own words and the triage's and fixer's duties are cut. | No seat of the stage can plant a build blind. The text restated the breaker's lens word for word. |
| `A3.judge.md` | First paragraph cut to "Work by the card." | It restated the judge's duty. |
| `G1.md` | The image tool runs from the repository's root. | Every other command runs from `yard/`, and the path is from the root. |

## Asks for the harness

Each is code that is missing. None is mine to write here.

1. **Job files.** `harness/jobs/` holds T5 and T6. `pnpm yard job A2` (A5, J1, F2, F4, F6) prints "no job is
   defined" and exits 2. **Stops A2 first**, then A5, J1, F2, F4's second part, F6. Each text says what its job
   measures. Until the files exist the session passes `--spec`.
2. **The client's folder is in no lane.** `lanePaths("graphics", ...)` lacks `yard/games/<game>/client/**`, the
   scaffold's `lanes` lack it, and a game's `lanes` are read at the stage's base. **Stops T7's end first**, then
   G2, G4, F1's third part, and any fix to the client at J1 or F6. One line in `harness/run/lanes.ts` mends it.
3. **`yard/packages/shell/**` is in no lane**, the harness lane included. A game stage that finds the shell
   short (the peek, the preview, patterns on hover, sound: `X5-shell.md`, left for later) can only ask. G2's
   standing affordances and G5's "hear it in the game" wait on it.
4. **G4 has no seat before its lookers.** Its work is `look-fix` alone. The fixer wires the art and the frames
   after the first look, and a gate that passes in that round ends the stage with the wired screens seen by no
   looker. Give G4 a wiring part (`solo`, then `look-fix`). F1's third part is the same.
5. **F5's gate reads the graphics lane's facts.** `screen.words-at-rest-fight` is registered for F5, a words
   stage. The text now runs `pnpm gfx` there, against "a stage may call only its own lane's loop". J1 and F6
   already hold the check: take it off F5, or let the gate read the facts another lane wrote.
6. **`pnpm full` on a shell game.** It refuses (`loops/full.ts`: the lockstep waits on the gesture table). J1's
   and F6's gate words name it. The play spec that stands in runs inside `pnpm gfx:input`, the graphics loop, so
   a browser run of the game is in a loop today; grown to play the whole run it must leave the loop (the owner's
   row on one browser test, at the end).
7. **The wiki in the loop.** `loops/game.ts` has no `wiki:check` step for a game that names a wiki. `yard/loops`
   is the harness's. W1 and F5 are not stopped; nothing holds the second game's wiki after them.
8. **The shelf for a second game.** `scripts/roguelike/build-yard.sh` and `make_cover.py` hold the first game;
   the `Dockerfile` tests for its folder; `frontend/src/roguelike/shelf.ts` is in no lane. F7's gate ("the
   container serves each variant") is proved from a scratch copy until these take a game's id.
9. **The blind paired test.** Nothing plants the flattened and the inflated build under blind names before A7's
   players run. That part of A7's gate, and the sizing of a step at F4, cannot be done blind.
10. **A3's fix rounds.** `workFor` gives a fix role the stage's last shape, so "critics and a revision, twice"
    runs as a fix seat, an integrator and a fixer. `A3.revise.md` and the four critics are never launched again.
11. **Checks not registered.** A1, A2, A3, A6, A7, W1, F3, F4 and F7 have none; A5 and F2 have one advisory.
    `checkGame` (A3's gate) is not code. No check holds the encounter rules (A4, F1), the bands, the
    certificate, the ablation or the proposal gate (units D1, Z1, Z2). Nothing stops; each gate is by hand.
12. **Small.** `yard owner-runs` reads `yard/games/<game>/strategy.json`, outside the gameplay lane (the text
    keeps it under `players/` and names `--strategy`). `pnpm discover` takes `<module>#<export>`, not a game's
    id. The sim's `--archetype` takes the first game's five symbols only, so a second game's forced-archetype
    runs (`archetypes.worth-building`) have no flag. `Example.teaches` in core holds the first game's rule
    numbers. Nothing reads `bible/rules.json` until A1's test and W1's generator do.

## The five checks

**1. Paths, commands, checks, keys.** Every backticked token of the 27 texts was listed by script and read
against the code. The 37 target keys are in `targets.ts`. The 64 static paths are tracked files or folders, but
for three build outputs the loops write. Each `pnpm` script exists and takes the flags named. Each
`pnpm yard check --stage` line names a stage with registered checks, and each check a text names is registered
for that stage. Each path a stage writes was tested against its lane's globs: all are in, but the client's
folder (ask 2), the shell (ask 3) and the shelf's files (ask 8). What a text got wrong is in the table above.

**2. The owner's rows.** Read against the 116 every-game rows and BRIEF 5.10, 5.11, 5.19 and 5.20. No text
caps for safety, tunes the easier setting, takes a win rate as its one measure, asks for words where symbols
were asked, puts the whole-game browser run in a loop, reuses a painting or lets a wiki tell strategy. Two
readings for the maintainer, neither a contradiction:

- F4 and F7 serve every variant side by side, as the row on a direction and the design say. The owner later
  said of the first game that two selectors of power were one too many. If that is a rule for every game, the
  shell's new-run page and F7's gate need a decision; no every-game row holds it today.
- A4 asks for the villain in the first act and a felt reason for each boss. The design makes both defaults the
  story stage may drop. A story that dropped one would need a late note at A4.

**3. The gate.** An agent who did what each text says would pass its gate where the gate is code (A4, G1, G2,
G3, G5, J1's checks, F1, F5, F6's checks), given the asks above. Where the gate is by hand the text now lists
each part of the gate's words the brief cannot print. What a stage would still miss is in the asks: the blind
paired test (A7), a look at the wired screens (G4, F1), the whole game in a browser (J1, F6).

**4. One brief a stage** (against the fixture game `stub`: 24 generated, one a stage and four for A3's kinds of seat). A1's was read top to bottom. The head is the same in every brief, so the others were read part by part: the rows, the lines carried, the gate, the inputs, the text, the duty, the result. None says "No
stage text exists". None holds a number. Said twice, and cut: the judge's duty (`A3.judge.md`), the breaker's
lens and the triage's and fixer's duties (`A7.md`), the fixer's duty (`J1.md`, `F6.md`), rows the brief prints
(`A4.md`, `G2.md`, `G4.md`), the list of checks the gate section prints (`G2.md`, `J1.md`). Left as it is,
because the theme texts do the same: the first sentence of `A3.referee.md` and `A3.revise.md`, and what
`G3.md` says of redo rounds and drawn stand-ins. Vague where the first game went wrong, and mended: a cut
toward an invented target (A6), who reads the frozen seeds (F3), where the certificate is (A5, A6).

**5. Tests and the trunk.** `origin/yard-trunk` (`059b597d`) merged into the branch with no conflict (`28ae50dc`): it brought the second game's run folder and documents, and no harness file. On the merged head, run from `yard/`: `node_modules/.bin/vitest run --config harness/brief/test/vitest.config.ts` passes, 5 files and 66 tests; `node_modules/.bin/tsc -p harness` is clean; `pnpm yard ledger check` says ok. The branch is pushed. The trunk is not.
