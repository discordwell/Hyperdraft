# X5, the client shell: what was built and how a game's T7 uses it

2026-12-08. Branch `yard-shell`. The decision and the interface are `docs/yard/harness/X5-shell.md`. The study is
`yard/notes/x5-shell-plan.md` and `x5-shell.notes.md`. The integrator's running notes are `yard/notes/x5-stub.notes.md`.
Paths below are under `yard/`.

The shell was grown beside the first game's client, not cut out of it. `packages/shell` started as copies of the shell
and mixed files of `packages/client`, with the first game cut out of the copies. `packages/client` is unchanged
(`git diff 261e22a7 -- yard/packages/client` is empty). So until the first game is ported, the press path, the replay,
the save, the stage and the facts walker exist twice, and a fix to one copy does not reach the other. This is accepted.

## Commits

| Commit | What |
|---|---|
| 0c17e480 | Builder A as left: the loops and the six screen checks read any game, per game under `loops/.cache/<id>/`. |
| b41ef09b | Builder C as left: the shell's stage, driven by beats. |
| 031a9a23 | Builder B as left: the shell's core, the client template and the stub. |
| fd80b1c4 | Integration: `game.ts` settled, the scripts and steps, the colour lint's one fault, `COPY.json` made true. |
| 9c0e9b92 | The template's run layer as a dig grid, the hand in slots, a choice prompt, a rest page, 18 scripted frames. |
| 55e80109 | `gfx/input/play.spec.ts`: a shell game played end to end by its own controls; the frames runner's control check. |
| 159781df | Fix: enemy plates whole inside the box (found by `screen.clipping`). |
| f336ad61 | Fix: the hand clear of UNDO and END TURN (found by eye on the stub's picture). |
| ce52672f | `pnpm gfx` typechecks a shell game's client folder. |
| 3f8aee9d | `play.spec` samples a whole breath at each motion level. |
| the last | This record. |
| c65fc09e to ee0e569d | X5b: the shell records any game's run and the readers replay it; the run layer's slot; undo over a reload; the play page of the game served; the effects overlay mounted; nothing pops in at a fight's start; the progress rule and the bench; `screen.covered`. Notes: `notes/harness-X5b.notes.md`. |

## What exists

- **`packages/shell`** (src 71 files, 9,895 lines; tests 37 files, 4,324 lines; graphics loop 14 files, 2,313 lines).
  - The interface: `src/game.ts` (what a game supplies, `defineGame<Shape>`), with the engine's part in `src/engine.ts`
    (no DOM, so Node reads a game's runs against it), and `src/page.ts` (what a page shows the loops and checks; it
    imports nothing).
  - The core: the session over any game's engine; the save (with what UNDO can take back), settings and the run's record
    (the shell's own, any game's: `src/session/record.ts`) under `yard.<ns>.*`, with one player id `yard.player`; the
    store with one input path (`send`): press, skip, undo, Escape (`Slice.cancel`), the game's
    local state and model. Then the pages: title and new run (Regular or Hard, variants), routing by `views.route`,
    panels (`views.over`) and drawers, settings (speed; motion off, light, lively or as the system says; labels; record).
    And the parts a view composes: buttons, tooltips, glyphs, art, the run bar, the card frame, plates with health,
    Block and statuses, intent chips, drag, UNDO, the live region, the design box and resizing. Plus the test hooks
    (`?hooks=1`, `ShellHooks` version 2).
  - The stage (`src/stage`): the clock, the replayer, beat timings by weight and motion level, the director (idle
    breath, wind-up and lunge, step-out to reach, the hit's knock and flash, defeat looks), actors from pictures or
    drawn stand-ins, a backdrop that is a picture or SVG drawn for the stage's size and drawn in the page from the first
    frame, the no-WebGL fallback, the effects overlay over every game's page (cards flying between zones, numbers,
    stamps) and label mode. At a fight's start each fighter walks in, and the stage tells the page who stands in place.
  - The graphics loop (`gfx`): the frames runner, the facts walker (facts version 2) and its verdicts, the resize
    sweep, and the input specs (`contract`, `resize`, `play` by the progress rule, `start`).
  - `node/`: a shell game's client loaded in Node (vite's module runner), its runs replayed through its engine, and the
    run logs split by the game their header names, for `pnpm sim:runlog` and `pnpm yard owner-runs`.
  - `bin/build.ts`: `pnpm client:build --game <id>` builds a shell game into `packages/shell/dist/<id>/`. With no
    `--game` it runs the first game's own build, as before.
- **The client template**, `harness/scaffold/client` (13 files, 1,417 lines, all `.tsx`). A game drawn by the shell on
  the harness's chassis with the game's pack (`../content/index.ts`). Its views:
  - the run layer: a grid in cross-section (`grid.tsx`). Rows dug show above and solid ground below. In the row being
    dug, each cell is one legal action: a fight, a find, a rest, or the way on.
  - the fight on a table of slots (`fight.tsx`, `table.tsx`). The stage draws the figures behind the table, with
    intents as glyph and number over each enemy and statuses under each figure's plate. A card is clicked or dragged
    onto its target. A choice from the hand puts its prompt above END TURN, and DONE takes END TURN's place.
  - the reward (one of three), a rest page, two services, the ending and the deck drawer.
  - a neutral skin and its glyphs, stand-ins drawn in code for every picture, the cue table to beats, the facts table
    and 18 scripted frames.
- **The stub**, `games/stub/game.json`: the scaffold's pack and the template, named as a game. A fixture: it proves the
  shell and is not a game.
- **The bench**, `games/bench/game.json`, client `packages/shell/test/bench/` (X5b): the shell's second standing proof,
  in the second game's shape. Its fight is a row of three slots and no pool to spend (place, lift, FIRE) on the
  template and the scaffold's pack; its other pages are the template's. Place and lift undo each other.
- **The loops and checks per game** (builder A). Frames, facts and the resize record are kept per game under
  `loops/.cache/<id>/`. `pnpm gfx`, `gfx:input`, `gfx:facts`, `gfx:resize` and `game:frames` take `--game`. The six
  screen checks read version 1 facts (the first game's client) and version 2 facts (a shell page) through one adapter
  (`harness/checks/screen/screen.ts`). A game with no client or no facts reads blind, with the command to run.
- **The integrator's lines.** `package.json`: `client:build` goes through the shell's build, and `typecheck` adds
  `tsc -p packages/shell` and `tsc -p harness/scaffold/client`. New `shell:test` and `shell:soak` scripts. `pnpm game`
  typechecks both. A stage's loops pass `--game` to `pnpm gfx` as to `pnpm game` (`harness/run/stage.ts`).

## A game's T7, step by step

Run each command from `yard/`. Steps 1 and 2 are the graphics lane's, which owns the game's `game.json` and folder.
This is the slice stage's recipe (`harness/stages/T7.md`); X5b (`notes/harness-X5b.notes.md`) brought it to what it is.

1. Copy the template into the game's folder:
   `cp -R harness/scaffold/client games/<id>/client`. Every path in it reaches the same files from there (same depth),
   and it imports the game's own pack as `../content/index.ts`.
2. Name the client in `games/<id>/game.json`: `"client": "yard/games/<id>/client/index.tsx"`.
3. Typecheck it: `node_modules/.bin/tsc -p games/<id>/client`. `pnpm gfx --game <id>` runs this too.
4. Build it: `pnpm client:build --game <id>`. This writes `packages/shell/dist/<id>/`. To play the build, serve it with
   the play server: `node tools/play-server/serve.ts --dir packages/shell/dist/<id> --port <port>`. Its `/` lists the
   game's variants (by its engine's `variants`; a game with none links to itself), and it writes each run's log to
   `~/.yard/runlogs/` (`--logs` moves it).
5. Draw it: `pnpm gfx --game <id>`. This runs the typechecks, the shell's tests, the build, every scripted frame at its
   sizes (photographs and sheets in `packages/shell/gfx/out/<id>/`), and the facts at the grid's five sizes with eight
   plants. It runs as soon as step 2 is done: the copied template draws the game's pack with stand-ins.
6. Replace the template's parts, re-running step 5 after each:
   - `engine.tsx` first: the game's own mechanic (X4). Every other file is typed on its `Shape`, so this step touches
     them all, and "one at a time" holds after it. The engine carries no recorder: the shell records every run itself
     (`packages/shell/src/session/record.ts`) from the run's setup, the profile `newRun` read and the action keys, and
     the readers replay it through this engine, so `newRun` must give the same state for the same setup and profile,
     and `step` the same state for the same key. Keep only the actions the views draw: the frames runner fails a frame
     where a legal action has no control on the page.
   - `beats.tsx`: each event of the game's log as the shell's beats (`turn`, `attack`, `hit`, `status`, `defeat`, `card`
     and the rest). The stage moves the figures by these beats alone, and the effects overlay flies a `card` beat's card
     from the element of its `from` zone to its `to` one.
   - `table.tsx` and `fight.tsx`: the fight's table (a bench of slots, say), built from the shell's `Card`, `Plate`,
     `IntentRow`, `startDrag` and `DragLayer`, `UndoButton` and `ActionButton`. Give each pile a `data-zone` and each
     card its `zone`, so a card drawn flies from its pile to its place in the hand and a card discarded flies to its
     pile; pass `startDrag` the lifted card's box (`card: designRect(e.currentTarget)`), so its ghost is its size; give
     each intent chip its own words as its `tip`; and leave a number blank, never 0, until the fight has dealt it (the
     template's energy and piles before the first turn folds in). Draw nothing of the fight, no enemy, no card, no
     number, while the presented view holds no fight yet: a step that crosses a day into the next day's first fight
     cuts to the fight page before its start folds in (the X5b check, 2026-12-08). A plate, its statuses and an intent
     wait for their figure to stand in its place by themselves (the stage tells the page who stands where,
     `ui/presence.ts`).
   - The run layer: `Views.layer(model)` is the one place its view reads its state, a `RunLayer` of the places passed
     and the places open now, each open place with the key of the legal action that takes it. Until the game's engine
     has a run layer, keep the places passed in the slice (`Slice.kept`), as the template keeps its dug rows; then fill
     `layer` from the observation. `grid.tsx` draws a `RunLayer`.
   - `art.tsx` (stage table and backdrop, as SVG drawn for the stage's size), `skin.tsx`, `glyphs.tsx`.
   - `facts.tsx`: the words budgets, `truth` (every `data-value-of` number), the reach zones, the pending choice, and
     the scripted frames that open each page.
   - `index.tsx`: the gestures: a click, a drag from a card to its target, or a key.
   A game whose only new page is its fight may keep the template's other pages by reading its model as the template's,
   as the bench fixture does (`packages/shell/test/bench/views.tsx`).
   The template draws a scene the run plays as it reaches a row of its map (`Views.over`, the shell's `ScenePanel`), a
   hand too large for one row (`handRow` and its peek), a relic offered (`ThingOffer`), what a route left behind
   (`RunMap.marks`) and a dressed window (`clientWith(dress)`): keep each when you replace the part that draws it
   (harness unit HR-B; `screen.scene-shown` fails a map's scene not drawn, `screen.map-shows-ahead` a walked-past stop
   not marked, and the input spec `hand.spec.ts` a hand whose cards are cut or hidden).
7. Play it: `pnpm gfx:input --game <id>`. This runs the build and the resize sweep, which writes the record the gate
   reads. Then the input specs:
   - `contract`: the walker on the contract page.
   - `resize`: every page kind dragged, flung, snapped and zoomed.
   - `play`: the run played from the title by the game's own gestures, by the progress rule (`gfx/input/policy.ts`:
     never a state seen since the last commit; a step that does not commit only toward fewer choices), so a game whose
     actions undo each other reaches its ending too; and a player's page records the run and sends it.
   - `start`: every animation frame of a fight's start from the run layer, at 1440 by 900 and 1024 by 768 at each motion
     level (the backdrop from the first frame, no plate or intent before its figure, no 0 that is not 0, the hero's
     entry, everything at once at OFF), and the first turn's cards flowing (a draw from the pile to the hand, a discard
     to its pile, a blow's number popping, a still mark at OFF).
   If a port is taken (the owner's play servers hold 4832 to 4850 on this machine), move the range with
   `YARD_GFX_PORT=4951`.
8. Gate: `pnpm yard check --stage T7 --game <id>`: five gates and two advisories (`screen.words-at-rest`,
   `screen.covered`: a control partly under another; advisory until the first game passes it). Run steps 5 and 7 on
   the same build first: the sweep check distrusts a record of another build.
9. Read a run back: play one on the served build, then `pnpm sim:runlog ~/.yard/runlogs` replays it through the
   game's engine (the header names the game, so no `--game` is needed) and writes each run's account, and
   `pnpm yard owner-runs --game <id>` counts the people's runs first.

A T7 stage text must not contain the word "stub" in any case (`harness/brief/test/stage-texts.test.ts`). Say "the
client template".

## What each check proved

On the stub, at 3f8aee9d (the last code commit), with the machine's load average between 13 and 70:

- **`pnpm gfx --game stub`: green.** 18 frames and 34 pictures, none failing. Facts: 90 pages (18 frames at five
  sizes) from walker version 2, and 6 of 6 plants shown. The frames cover every page kind:
  - the title, the title with settings open, and the new-run page;
  - fights of one, two and three enemies; a card played; the deck drawer; statuses under the figures; a choice from
    the hand;
  - the reward; three rows of the run layer; the rest page; both services; the ending.
- **`pnpm gfx:input --game stub`: green.**
  - The resize sweep: 8 page kinds, 444 to 452 frames each, and 3 of 3 plants caught.
  - `contract.spec`: passed.
  - `resize.spec`: every page kind, never blank, nothing moving after.
  - `play.spec`, part one: from the title by the page's own controls.
    - NEW RUN and START, with a choice of two difficulties.
    - In the first fight, at LIGHT the figures breathe at rest, and at LIVELY they breathe more. At OFF nothing
      breathes. On END TURN an enemy steps out more than 10 px and its blow flashes a figure; at OFF no one moves.
    - A play is undone by UNDO.
    - On the run layer, the page is reloaded and CONTINUE opens the same page with the same legal actions.
    - From there to the ending, each action is made by its gesture. A drag must land and take its action.
    - No page reports an error.
  - `play.spec`, part two: a page without the hooks plays the first fight. The run log receives a chunk of the record
    when the fight ends. After a new run, the old run is kept in the browser's history.
- **`yard check --stage T7 --game stub`**, into a scratch runs folder: all six checks pass.
  - `screen.clipping`, `screen.glyphs`, `screen.pending-choice`, `screen.words-at-rest` and
    `screen.words-at-rest-fight` each examined 90 pages.
  - `screen.resize-sweep` examined 8 page kinds.
  - Before the plate fix, `screen.clipping` failed 4 pages: an enemy's plate stood 13 px past the right edge at 1024
    by 768.
- **The shell's tests**: 29 files, 190 tests, pass. `tsc` is clean on `packages/shell`, `harness/scaffold/client`,
  `harness` and `loops`.
- **Defects found and fixed here, each with a check that fails on it:**
  - The template's enemy drop targets had no box: a wrapper of absolutely placed children, 1440 by 0 px. A card
    dragged onto an enemy fell on the stage and was never played. `play.spec` now refuses a drop target smaller than
    8 px, and fails on the planted defect.
  - The rest page drew no control for the way on, while the way on was legal. The frames runner now fails such a
    page, and it caught the planted defect at three sizes. It also caught END TURN's spend variants, which the
    template no longer offers: the scaffold's cards have nothing to spend.
  - The Fence's 13 REMOVE buttons wrapped differently as the window grew, so the resize sweep saw a 720 px jump. The
    fix draws removal as the deck in rows of a fixed width.
  - Enemy plates ran off the right edge, and three plates overlapped (`template.test.ts`).
  - The hand's fifth slot ran under UNDO at 1024 by 768 (`template.test.ts`).
  - Under a drawer, the page was read as at rest, so its words and covered controls were counted against it. An open
    drawer is now `data-page-over="drawer:<name>"`, and the words budget under a drawer is the drawer's.
  - The stage's dev page kept colour literals outside a skin file. They moved to `src/stage/harness/skin.ts`.
  - `COPY.json` named 12 copies that are not in the tree. It now names merged copies by `into`, and `copy.test`
    holds every copy and new file to the tree.
- **The first game**:
  - `git diff 261e22a7 -- yard/packages/client` is empty.
  - `pnpm game --workers 2`: ok in 667.5 s, 37 steps (the two new typechecks among them). Most of the time went
    to waiting for the worker lock, with 8 of 8 slots held by other runs.
  - `pnpm gfx` with its art (`YARD_ART_OUT`, the art lanes' final set): green in 971.9 s.
    - Its client's unit tests passed.
    - 350 frames and 701 pictures, none failing.
    - Facts: walker version 1, 1,750 pages held to the live checks with 0 mismatches, and 6 of 6 plants shown.
    - The drawn suite: 20 passed.
  - The first game's build rewrites two tracked files with the day's date: `public/audio/CREDITS.md` and
    `src/audio/manifest.gen.ts` ("checked"). This happened before this unit too. Both were restored after the run,
    so the client's diff stays empty.
  - Its recorded frames were not recorded here. They are another worktree's recording of the same content: 312
    frames, all with this worktree's content hash, 6e7f6337d7459390.

## What is open

- **The template's engine is the chassis's**, with cases, leads and days, and the run layer drawn over it. The second
  game's own mechanic (X4) replaces `engine.tsx`, `beats.tsx` and `facts.tsx`. Its run layer needs an engine
  interface that does not exist yet (the study's section 7); the shell's side of it is `Views.layer`.
- **What the stub never shows in play:**
  - Statuses: the scaffold's cards apply none, so a scripted frame sets them on a fight's state. A choice from the
    hand is shown the same way.
  - A scry choice (`scryPlace`) is not drawn by the template. A game that offers one must draw it, or the frames
    runner fails the page.
  - A fight of two is reached only by the hard-fight cell, on the third row of the grid.
- **What the stage dropped, because the replayer has no look-ahead and no block-level beat** (builder C):
  - a hurt pose held until the next blow by another attacker;
  - a melee attack on several targets moving on to the next (it goes for the first; a sweep swings once from its
    place);
  - the 3-second cap on the enemies' turn.
- **The stage's dev page** draws every figure facing right.
- **`play.spec` runs for every shell game.** It asks a game to reach its ending within 400 actions, with a drag, an
  undo and motion in its first fight. A game whose fight has no drag or no undo fails it, and may need an opt-out.
- **`screen.covered` is advisory.** The first game's own client fails it on 371 of 1,750 pages (hand cards under the
  next card's spend bar at 1024 by 768, NEXT PAGE over the wall map). It becomes a gate when the first game passes it.
- **`yard runs` (on main) finds a run's game by its content's name**, so it refuses a shell game's run, whose header
  names the game by its manifest id. It needs the dispatch `pnpm sim:runlog` has (`packages/shell/node/runs.ts`).
- **A picture backdrop on the first frame** is only asked for (`decoding="sync"`); a drawn one is markup and is there.
- **A blind gate under its least** still becomes `verdict.under-least` (fail) in `harness/run/verdict.ts`. Its
  evidence now says why: no client, or no facts, with the command to run.
- **Later steps** (`X5-shell.md` section 6):
  - audio;
  - the peek and the preview;
  - the wiki per game;
  - the site building each game into `/roguelike/<id>/`;
  - recorded frames and the gesture table (X4);
  - `yard new` copying the template (a game gets its client at T7);
  - the first game's port onto the shell.
- **The first game's `pnpm gfx` in a fresh lane** records its frames first. Under load this took more than 25 minutes
  (builder A). A shell game's frames are scripted and need no recording.
- **A build of the stub to look at** is in the main worktree, at
  `art-runs/yard-noir/review/play-build-stub/`, with `BUILT-FROM.txt`. It is not served.
