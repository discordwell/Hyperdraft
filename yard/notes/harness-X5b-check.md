# X5b, the shell's gaps closed: the independent check

2026-12-08. Branch `yard-shell`, checked from the builder's finish (5ad4aff6). The checker built none of X5b. Running
notes: `yard/notes/x5b-check.notes.md`. Evidence (not in git): `art-runs/yard-noir/review/x5b-check/` in the main
worktree, with the drive scripts (`drive.mjs`, `rt.mjs`, `steady.mjs`, `repro4.mjs`, `record.mjs`, `proxy.mjs`,
`check-logs.mjs`, `read.mjs`), each run's frames as JSON, its video, and two frame sheets. Paths below are under `yard/`
unless they start with `art-runs/`.

## For the maintainer

**Can the second game build its client on the shell now? Yes.** Three defects that would have spoiled it are fixed
here, each with a regression test that fails without its fix:

1. **A fight's start showed the whole fight, wiped it, and dealt it again** (0862c4b0). A step that ends a day and
   opens the next day's first fight cuts twice. For 0.5 to 1 s the page drew the fight as it ends (every enemy with
   plate and intent, the whole hand, the energy and the piles), then all of it went and came back one piece at a time.
   The template and the bench both did it. It happened on a rest from the row of days off and on a reward.
2. **The first two or three cards drawn at a fight's start stood in the hand with no flight** (37be193c). This
   happened on every real-time fight start at LIGHT and LIVELY on this machine. A long frame ended a draw's cue before
   the hand laid the card out, and the overlay dropped the waiting flight.
3. **Two checks stayed green on planted faults.** The play policy's memory is now held by a test (d890e78e).
   `screen.covered` now counts a control wholly under a bigger one (01c3a192).

The recorder holds. Eight runs were played by mouse, two games, with UNDO, a reload mid-fight and an abandon, to the
play server and to the hosted service. Every file equals the browser's own copy, line for line. Every replay reaches
the recorded final state. The header holds nothing personal.

The first game is untouched: `git diff origin/yard-trunk -- yard/packages/client` is empty at the pushed head.

### What a slice stage does now, in steps

From `yard/`, in this order (`harness/stages/T7.md` points to the recipe in `notes/harness-X5.md`):

1. Copy the client template into the game: `cp -R harness/scaffold/client games/<id>/client`.
2. Name it in `games/<id>/game.json`: `"client": "yard/games/<id>/client/index.tsx"`.
3. Typecheck it: `node_modules/.bin/tsc -p games/<id>/client`.
4. Build it: `pnpm client:build --game <id>`. To play the build, serve it with
   `node tools/play-server/serve.ts --dir packages/shell/dist/<id>`. Run logs go to `~/.yard/runlogs`.
5. Draw it: `pnpm gfx --game <id>`. This runs the typechecks, the shell's tests, the build, the scripted frames and
   the facts with eight plants.
6. Replace the template's parts. Do `engine.tsx` first, because every other file is typed on its `Shape`. Then do
   `beats.tsx`, the table and fight, the run layer (`Views.layer`), art, skin, glyphs, `facts.tsx` and the gestures.
   Re-run step 5 after each part. The engine records nothing itself: the shell records every run.
7. Play it: `pnpm gfx:input --game <id>`. This runs the resize sweep, then the input specs: `contract`, `resize`,
   `play` (the run played by the progress rule) and `start` (every frame of a fight's start, at two sizes and three
   motion levels).
8. Gate: `pnpm yard check --stage T7 --game <id>`. That runs five gates and two advisories, `screen.words-at-rest`
   and `screen.covered`.
9. Read a run back: play on the served build, then run `pnpm sim:runlog ~/.yard/runlogs` (no `--game` is needed) and
   `pnpm yard owner-runs --game <id>`.

If port 4831 is taken, set `YARD_GFX_PORT`. It was taken all day here.

### What is still open, worst first

- **`yard runs` on main cannot read a shell game's run.** Main has no `packages/shell`, and its reader finds a game by
  its content's name. It also gives the wrong reason. It says each of the eight runs' build "is older than the site's
  run reader", but 0862c4b0 is on another line, not older. Every run of the second game played on the hosted site will
  be refused there until main gets the shell and the dispatch that `sim:runlog` has (`packages/shell/node/runs.ts`). The
  fix belongs on main, so it is not made here.
- **At OFF, a fight of two or three enemies re-spaces as they arrive** (frame sheet below). The enemies come in one at
  a time. Each enemy already standing jumps sideways with its plate and intent as the next arrives (at 1440 by 900, e1
  stands at x 1014, then 893, then 772). At LIGHT the same move is a slide, and the plates wait for it. The cause is
  that the template spaces the enemies by how many have arrived (`table.tsx` `layoutOf` over the presented row). Laying
  them out by the encounter's whole row would fix it. That changes the spacing when an enemy dies, so it was left for
  the template's owner.
- **`screen.covered` lets any row of like controls overlap.** When the reward's three cards were planted 60 px over
  each other, the check passed. Its "fan" exemption (same size, same line, same data attributes) cannot tell a hand's
  fan from a row of offers. The facts would have to say which rows are fans. The check is advisory, so this blocks
  nothing.
- **No check sees a status at a fight's start.** Neither fixture starts a fight with one, so `start.spec` never reads
  one. A game that draws `StatusRow` outside a `Plate` would show statuses before their figure arrives.
- `screen.covered` is still advisory. The first game fails it on 371 of 1,750 pages (the builder's count).
- A picture backdrop on the first frame is only requested (`decoding="sync"`). The fixtures draw theirs.
- No frame or run shows a card two slots wide on the bench (the builder's note).
- Small: `pnpm yard owner-runs --game stub` leaves out other games' runs without a word (`sim:runlog` names each with
  the `--game` that reads it). `sim:runlog` prints "0.0 s" for any read. Its `summary.md` opens with "# 0 runs" when
  every run is a shell game's.

## 1. Both games played by mouse

Every action was a real mouse click or drag at its control's box. On the hooks page, the hooks only read what is legal,
each action's look-ahead (for the progress rule), how it is made, and the stage's probe. Every animation frame was read
in the page, from the press that opens a fight until the page had been still for 0.5 s. The same was done for each
fight's first END TURN or FIRE. Each run was video recorded. The machine's load average was 17 to 35 on 16 cores
throughout.

| Run | Fights (motion at each start) | Pages | Time |
|---|---|---|---|
| stub 1440x900 | 4 (OFF from START, LIGHT, LIVELY, OFF) | fight, reward, run, rest, ending | 163 s |
| stub 1024x768 | 4 (same) | same | 104 s |
| bench 1440x900 | 4 (same) | same | 152 s |
| bench 1024x768 | 5 (OFF, LIGHT, LIVELY, OFF, LIGHT) | same | 289 s |

In fight 2 of each run, a play was taken back by UNDO, and the legal actions were the same as before. Then the page
was reloaded mid-fight and CONTINUE pressed: the legal actions and every number shown were equal. The page reported
no error in any run.

Three more reads separate the machine's load from the design:

- `rt.mjs`: 27 fight starts from the scripted run-layer frames, real time, with no video.
- `steady.mjs`: the same starts with the page's clock held and stepped 16 ms at a time once the fight's stage exists.
  A stage made on a held clock is a picture's, with every move at its end (`app.ts` `deps.frozen`). So the hold must
  come after the stage exists, or no figure walks.
- `repro4.mjs`: the run played to the press that crosses a day, then that press made by the mouse.

Findings, worst first:

1. **Fixed (0862c4b0): a step that cuts twice showed the whole fight and then dealt it again.** See
   `art-runs/yard-noir/review/x5b-check/b-sheet-stub-1024-off.png`, at 10 frames a second, from 80.3 s. At 80.7 s the
   whole fight shows. At 81.3 s only the hero and an empty hand remain. From 81.4 s the enemies come back one by one,
   and from 82.6 s the cards. The same happened at LIGHT: the enemies walked in from one point together, faded out at
   1.5 s, and faded back in at their places, and the hand of five showed, went, and was dealt again. It was seen in
   both games and at both sizes. The day's cut shows the newest observation while the replay has not yet folded the
   fight's start in, and both fights drew a fight with no presented encounter from that observation. Now, until the
   start folds in, no enemy stands, the hand is empty and the numbers are blank. The test is in `template.test.ts`:
   on the replay of such a step in each game, no enemy figure, plate or card drawn goes again. It fails without each
   half of the fix. After the fix, on the real page, the press that crosses the day walks the hero in, brings the
   enemies in one by one, and flies the hand in last.
2. **Fixed (37be193c): drawn cards that did not fly.** See `art-runs/yard-noir/review/x5b-check/a-sheet-stub-1024-light-hand.png`.
   At 15.85 s, Guard and Strike stand in the hand. At 16.00 to 16.15 s the other three fly from the pile. This
   happened in 9 of 9 real-time starts at LIGHT and on every start at LIGHT and LIVELY in the four drives, in both
   games. With the clock held, all five flew, so the cause is a long frame: stalls of 260 to 355 ms at the fight's
   start under this load. The overlay filtered out a waiting card by its cue's end before trying to start its flight.
   Now a card waiting for its place stays until it takes off. The test is in `test/stage/fx.test.ts`: the card's place
   is drawn only after its cue has ended, and it must still fly from the pile. After the fix, 9 of 9 real-time starts
   flew all five cards.
3. **Open: at OFF the enemies re-space as they arrive.** See "What is still open" and the same B sheet, 81.4 to
   82.0 s.
4. **Not defects, noted.** CONTINUE into a fight opens the page: the figures walk in again, and the hand is there at
   once. At Instant the figures still walk in. Three arriving at once start from the same point at the edge.
5. **What held, in every run and every read:**
   - The backdrop is drawn on every frame from the fight's first.
   - At LIGHT and LIVELY, the hero walks in from the left (x −180 to 288 at 1440).
   - No plate, intent or status shows before its figure stands in place, except at OFF in finding 3.
   - No number reads 0 that is not 0. The energy and the piles stay blank until dealt.
   - Discarded cards fly to the pile. A blow's number pops and rises at LIGHT and LIVELY ("−6", "+5"). At OFF it is
     a still mark.

## 2. The recorder

`record.mjs` drives a player's page, with no hooks, by the mouse. Each game was played twice:

- Run A: a play, UNDO, more plays, a reload mid-fight and CONTINUE, the fight played out, and the next fight begun.
  Then a NEW RUN from the title abandoned it.
- Run B: UNDO and a reload mid-fight, then played to its ending at Instant.

Both games' runs went to the play server (`tools/play-server/serve.ts`). Both went again to the hosted service as the
site runs it: main's `tools/play-server/hosted.ts` (origin/main dad1fc1d, its code extracted to the scratchpad, with
`RUNLOG_DIR` and `RUNLOG_PORT`), behind `proxy.mjs`. The proxy serves the build at `/roguelike/<id>/` and forwards
`POST /roguelike/<id>/runlog` with an `X-Forwarded-For`, as `src/server/roguelike.py` does.

| | stub, play server | bench, play server | stub, hosted | bench, hosted |
|---|---|---|---|---|
| Run A (abandoned) | 10 actions | 19 | 26 | 19 |
| Run B | lost, 230 | won, 73 | lost, 306 | won, 83 |

- **Every action is there once.** Each server file equals the browser's own kept copy of the run, line for line. The
  actions are numbered from 1 with no gap, and the footer's count equals them. In each run, the action taken back by
  UNDO is not an action line. Its key rides as `undo` on the next line. A reload sent the settled lines by the page's
  hidden event, and the record resumed from the save with its tentative line. Every POST was answered 200, and the
  outbox ended empty.
- **Nothing personal.** The header has random `p-` and `r-` ids, the client's speed, pointer, window size and pixel
  ratio, the setup with the profile `newRun` read, and the build. Nothing names a person or a device. The looks were
  `drawer:settings`. The hosted service kept no source address: the test address appears in none of its files, and
  `today.json` holds only counts.
- **The same final state.** `pnpm sim:runlog <the 8 runs>` with no `--game` read all 8 runs (766 decisions, 0
  refused). A replay that ends on another state is refused, so all 8 ended on their recorded hash. With `--game stub`
  it read 4 and refused the 4 bench runs, each naming `--game bench`. `--game bench` did the reverse. `pnpm yard
  owner-runs` read all 8 with no `--game`, and 4 with `--game stub` or `--game bench`.
- **`yard runs`** (main's, in a sparse worktree of origin/main, since removed) read 0 of the 8. See "What is still
  open".

## 3. Planted faults

Each fault was planted, the named tests or loop were run, and the fault was taken out. "Green" means the checks
stayed green, which is a defect.

| Fault planted | Result | What was done |
|---|---|---|
| Recorder: every action settles at once, so an undoable line is sent | red: `record.test` (2), `runlog.test` | none needed |
| Recorder: a chunk takes tentative lines too | red: `record.test` | none needed |
| Recorder: UNDO is not told to the record | red: `record.test` (2), `runlog.test` | none needed |
| Replay: the check that the run is this game's is removed | red: `record.test` ("a run of tiny, not other") | none needed |
| Replay: the reader loads another shell game's client for each run | red: `readers.test` (2); `sim:runlog` refuses all 8 runs | none needed |
| Arrival: the stage counts a figure as standing before it arrives | red: `presence.test`; `start.spec` at LIGHT and LIVELY at both sizes (OFF green, as designed) | none needed |
| Policy: no memory of states seen | **green** | d890e78e: on a page of marks that keep the same number of choices, the policy marked and unmarked one card 50 times; the new test fails on it |
| Policy: memory reset at every step | **green** | the same test fails on it |
| Policy: "only toward fewer choices" weakened to "no more" | green, and no loop: the memory stops it | none needed |
| Covered check: any two controls on one line count as a fan | red: `v2-checks.test` (2) | none needed |
| Covered check: a control wholly inside the one over it is let off | **green** | 01c3a192: a test with a control wholly under a bigger one fails on it |
| Covered check: every page with controls skipped / buttons ignored | red: `v2-checks.test` (2) | none needed |
| Stub page: END TURN laid 40 px over UNDO (template, facts rebuilt) | red: `screen.covered` fails 25 pages | none needed |
| Stub page: the reward's cards laid 60 px over each other | **green** (the fan exemption) | open, above |

The fixes found by playing (findings 1 and 2 of section 1) also had checks that stayed green. `start.spec` reads only
the first fight-opening action of the first run-layer frame, which never crosses a day. It also asks only that some
card fly from the pile, not every card. The new unit tests hold both defects. `start.spec` was not widened.

## 4. The first game, the trunk, the push

- The trunk had moved to b1301c7d (Her Mark stage 1). It was merged as 376e541d. The one conflict was the play
  server's page title. The trunk named the first game "Her Mark" there, while the branch takes a game's name from its
  manifest, whose title is still "Four Dollars". The page now takes the name from the build's own `<title>` when the
  page has one, else from the manifest. The first game's build is titled Her Mark. A shell build's page is titled as
  it runs. The play server's 8 tests pass, the trunk's renamed ones included.
- `git diff origin/yard-trunk -- yard/packages/client` is empty at the merged head. This branch never changed it
  (`git diff 36f8b6b8 HEAD` before the merge was empty too).
- On the merged head (376e541d):
  - `pnpm typecheck` is clean.
  - The shell's tests pass (33 files). The screen check tests pass (5 files, 58 tests).
  - The stub: `pnpm gfx` green (18 frames, 34 pictures, 90 pages, 8 of 8 plants); `pnpm gfx:input` green (resize 8
    kinds and 3 plants; 11 specs); `yard check --stage T7` 7 of 7 pass.
  - The bench: `pnpm gfx` green (19 frames, 35 pictures, 95 pages, 8 of 8 plants); `pnpm gfx:input` green (11 specs);
    `yard check --stage T7` 7 of 7 pass.
- The first game: `pnpm game --workers 4` on 376e541d passed in 544.6 s, with 37 steps ok. The fast tests ran 196
  files and 3,543 tests. Most of the time went to waiting for the worker lock, with 8 of 8 slots held by other runs.
- The branch `yard-shell` was pushed. The trunk was not.
