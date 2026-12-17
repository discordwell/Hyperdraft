# G2 r1 p0, unit 6 `frames`: every screen of the list scripted, on the fixture where the pack has none

Lane: the graphics lane of beast, at `bbff30ec5` with the other six units' work beside mine. Notes:
`run/notes/G2-r1p0-unit-6-frames.md`. Nothing is committed. Paths written: `yard/games/beast/client/facts.tsx`,
`client/parity.ts`, `client/tsconfig.json`, `client/test/tsconfig.json`, `client/test/facts.test.tsx`,
`client/test/screens.test.tsx` (new).

## What the script makes now

`script()` makes 160 frames under the default and 158 under `no-held-door`, and misses none. It takes about 2.6 s a
variant at a load of 20 on 16 cores (1.5 s before G2; 19.9 s was T7 r11's).

Every `FRAME` id of `shape.tsx` is made, under each variant:

| Frames | How they are made |
|---|---|
| `boss-trophies`, `seam-1-2` (8 pictures) | The run on the plan, put on the fixture as Act 1's boss room opens, wins it again. The room offers three trophies and a leave; the step that takes one ends the act. |
| `run-act2`, `shop-act2`, `study-held`, `encounter-beast_fx_director`, `seam-2-3` (7 pictures) | Act 2 from `atAct(base, 2)`, walked to its end. Ruth is held after the middle room, so the Rest room's study is framed there. |
| `run-act3`, `gate`, `ending-day-one`, `ending-card` | Act 3 from `atAct(base, 3, 2)`: the plan, the rows' scenes walked to the gate, then the gate entered from the plan page and fought out. It holds SCP-3125 and two things. |
| `fight-raised`, `reward-raised` | `raised:<uid>` on a hand card with an upgrade and on the first offered card (uid 1000). |
| `deck-run`, `deck-raised` | The composed plan frame with the deck drawer, and with `deck-raised`. |
| `videos`, `video`, `book` | The cover with `history`: the frames' own four finished runs (lost, lost with cells, Act 1 won, three acts won). `video:3` opens the three-act one with three plans. |

Acts 2 and 3 also frame every row scene the walks come to (`scene-a2-*`, `scene-a3-*`, the gate row's `a3-room`).

- `base` is the won ending's run: Act 1's boss room entered with `WINNING_DECK`, put on the fixture. It is tried
  from each of `FIXTURE_SEEDS` (`[2, 7, ...]`), and a seed that falls short is taken back. Seed 2 wins both acts under
  each variant.
- `place()` reads the new tags, in this order: `seam` (Msg `seamAt`, before the pictures gone on from), `deck-raised`
  (Msg `raised`), `history` (the history of the variant asked last), `video:<n>`, and `raised:<uid>`. The last one
  calls unit fight's `openRaised`. A frame without the tag shuts the raised face.
- The facts read content through the run's own game: `gameOf` for the script and `caseTags`, `gameAt` for kind names
  and `behindCount`. `facts.scenes` states the seam (`seam:<ended>-<began>`, from `seamAt`) before the row's scenes.
  `truth` gains no field: no page of G2 draws a new `data-value-of` (the only one touched, `left-behind`, is read the
  page's way). The budgets are unchanged.
- `end card`: `scene-past:<the card's page>` from views.tsx `endingPagesOf` (11 on Day One), as unit rooms asked.

## Parity

`parity.ts` keeps one entry for each of the 15 lines. Changes:

- Combat adds the Director's room.
- Card reward adds `fight-raised`.
- Rest site names `rest` (always made) where it named `rested` (made only on some routes).
- Two lines name what they wait on: Rest site waits on `G2-ruth-flag`, Boss relic choice on `G2-boss-trophies`.

`test/screens.test.tsx` holds `PARITY` to the marks and to the script under each variant, and every `FRAME` id to the
script. `parity.screen-list` passes (examined 15).

## Defects found in my own change, each with its regression test

- `enterOn` changed the `run-act3` frame's save in place: the gate's fight was started on it, so `run-act3` drew a
  fight under `page:run`. Test: "keep each save as it was framed: its page tag is its state's page". It fails without
  the clone (checked).
- The gate entered on Act 3's first day stated the seam on `gate`, `ending-day-one` and `ending-card` (`seamAt` reads
  day 1), and no seam is drawn there. Test: "state a seam only on a frame that keeps it on the page". It fails with the
  gate entered on day 1 (checked).

Both are in `test/facts.test.tsx`, in a new block of eight tests, "the screen list's frames on the fixture".

## Checks run

- Both typechecks are clean. They now hold every `.ts` file of the client too: `fixtures.ts` and `parity.ts` were held
  only by the architect's scratch config.
- The whole client suite: 28 files, 404 of 404, 26 s wall and 150 s CPU at a load of 14. LN415's budget is met:
  `sweep-sample` takes 3 ms of test time.
- The new frames were rendered in scratch with what stands over them. The seams' lines show in the scene window, Day
  One's first page and the end card ("NEXT VIDEO") show, the raised deck shows "+" faces, and the videos list shows
  #1 to #4 with three plan tabs on #4.
- The whole-game loop, the input loop and the stage's gate are the integrator's, and I did not run them.

## For the integrator and the other units

- **Integrator.** The script has 42 new frames; the Act 1 frames are made as before. The sweep and the resize record
  must come from one build.
- **Unit fixtures.** The run on the plan's own deck cannot carry Acts 2 and 3. Under `no-held-door` it falls at the
  Director from seed 7. It also walks past every Hard room of an act, so ten things stand at the gate. Walked to with
  the fewest Hard rooms passed, the gate still holds four things, and the frames' player loses there (seed 7, under
  both variants). So Day One is reached on a gate entered from Act 3's plan with two walked past. That is A4's count (ask
  `G2-gate-crowd`, open).
- **Unit history.** The three-act video's Act 1 plan is the run on the plan's, and Act 2's is the Act 2 walk's. Both
  are on seed 2, so the plans are of one map seed but not of one continuous run. Its Act 3 plan shows the first room
  only, since the gate is entered from the plan page.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| Acts 2 and 3 walked on the won ending's run (`WINNING_DECK`), not on the run on the plan | The run on the plan carried on through all three acts | That run falls at the Director under `no-held-door`, and at the gate it meets ten things | Make `onFixtureRuns` start from the `seam-1-2` state |
| The gate and Day One entered from Act 3's plan page with two walked past | The gate walked to and fought there | Four or more things stand there, and the frames' player loses (seed 7, both variants) | Fight `end` in the Act 3 moment, once A4 caps the crowd |
| The walks rest while hurt, route round Hard rooms in Act 2 and past the fewest in Act 3, and take only `PICKS` cards | The plan run's route and picks | Without this the walk bleeds out by Act 2's row 9 | `walkAct`'s worth functions and `choiceOf(..., picky)` |
| The seam is stated from `seamAt`, on an act's first day | Not stating it until core keeps the seam (`G2-seam-state`) | `screen.scene-shown` reads a drawn seam against the stated scenes, and a seam frame drawing lines no stated scene holds fails | `seamScene` in facts.tsx |
| The cover's history is the one of the variant whose frames were asked last | A history in the tag | `place` gets only tags; the page plays one variant | `madeFor(asked)` |

## Done, and open

**Done:** every `FRAME` scripted under each variant, `place()` and the facts for them, `played` as `gameOf`,
`screens.test.tsx`, eight new tests in `facts.test.tsx`, the client's typechecks over every file, and the script's
time measured. LN402 stands on `T7-name-five`.

**Open:**

- Day One is reached only on an entered gate (ask `G2-gate-crowd`).
- A reload on an act's first day states a seam it does not draw (ask `G2-seam-state`).
- The three-act video's Act 3 plan shows the first room only.
