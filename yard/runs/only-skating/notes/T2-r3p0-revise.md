# T2 r3 p0, revise: notes

Lane: gameplay. Paths are from the lane's root or the run folder.

## 1. Start (2026-12-19)

- Late notes read at the start: 118 rows, LN257 to LN546.
- Why this round: `run/verdicts/T2.json` blocks on `run.stage-end` alone (`loop.failed`, `pnpm game`). The loop's one
  real failure is `yard/games/only-skating/client/test/looked.test.tsx`, "draw the ending over the act's place, with
  Wheels's line on a loss": it expects `LOSS_LINE` not to be null, and round 2 cut the bible's `loss/line`. The two
  other red steps (story check tests, screen check tests) timed out under load and passed alone.
- `story.seams` (advisory) fails on the pack's seams, not the bible's: the content deals an act's first fight with no
  page before it (ask `T7-act-seams`, T4's).
- The referee's three findings of round 2 were mended by the fixer and confirmed. Its section 4 is data for later
  stages and its section 5 is the owner's.
- The graphics lane is free (last stage T7, ended 2026-12-16), so no seat is writing the client now.
- The harness reads a manifest's `lanes` at a stage's end and grants a path inside the game's own folder
  (`yard/harness/run/guard.ts`, `lanesAtEnd`). T7's architect named bible files for the graphics lane that way.

## 2. Decided and done (late notes read again: 118 rows, unchanged)

- The stage-end fault. The story keeps no loss line (five drafts, three judges, three cold readers, the voice page).
  A line put back so the client's test passes is WORDS rule 2's fault. The graphics lane's next stage (T6, then T7)
  needs T2 ended, so ask `T2-client-pins` cannot be answered first. Chosen: name
  `yard/games/only-skating/client/test/looked.test.tsx` in `game.json` `lanes.gameplay` and bring the test to the
  story. It holds the ending's picture on a win and a loss, and Wheels's line on a loss only where the bible has one.
  Run alone: 20 pass. `tsc -p games/only-skating/client/test`: no error.
- `## On one page`: "Everyone who bought from them pays on screen" said more than the story shows (the lord buys last
  and is not seen paying). Now: Wheels and Velvet, who bought before her, are seen paying.
- The tip (referee's table, B5.14-optional-list, partly): Act 2's tip pointed at the Huntsman (row 5 at the lowest)
  from the Field Kitchen (row 7 at the lowest). Now it points at whichever of the Huntsman and the Teeming, Grown
  stands on a later row, and pays a little coin with neither ahead. Act 1's tip pays coin where the Unbending are not
  ahead. Bible comments and synthesis 7.1, 7.2, 11 and 12. No line changed.
- `story.seams` (advisory), read to its cause. I first wrote that the pack opens each act on its page. Wrong: the
  core travels straight on from a page with one way on and no hub offer (`packages/core/src/run/days.ts`, startDay),
  and an act's first row is one stop, so Acts 2 and 3 open in their first fight. The synthesis's note to T4 now gives
  that cause. No ask to the harness for a `safe` place: the reading is true of the pack. It stays T4's (the map).

## 3. Finished (late notes read again: 118 rows, unchanged)

- `tips` added to `bible/story.ts` so the tip's pointing is data, with two tests in `test/story.test.ts`. On round
  2's pointing the second reads 5 > 7 for the Field Kitchen and fails; now 9 > 7.
- Ask `T2-client-follows` filed to the harness (`run/asks.jsonl`).
- At this head: the stage's check 16 of 17 with all five gates; the client's suite 21 files, 207 pass; the game's
  tests 33 files, 562 pass; four typechecks clean; the end's path guard reads all five changed files inside.
- Report: `run/results/T2/r3/p0/revise.md`. Nothing committed; the lane holds five changed files.
