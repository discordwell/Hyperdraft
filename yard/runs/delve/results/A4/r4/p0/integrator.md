# A4 r4 p0, integrator: the round run whole

The round's one unit, the fix, changed no file in the lane. So there was nothing to join and no checkpoint to commit. I
ran the whole game at the lane's head, `5286d0010`:

- The loop is green.
- 400 whole runs end.
- The gate fails only on `content.act-seams`, which waits on the owner.

The graphics loop is red on the trader's page. That fault was already in the lane before this round. I wrote the art
handoff again, because the lane holds 8 of Tansy's cards that the last handoff lacked.

No owner's number moved, so `run/changes.tsv` has no row. No source file shrank, and no defect was mended, so no
regression test was added.

## What was joined

- **fix** (`run/results/A4/r4/p0/fix.md`): no file changed in the lane. The fix kept block world's seams without a scene,
  as the owner asked through Codex (LN370). It filed ask `A4-story-row`, and it tried core's `opens: "fork"` and took it
  back. The tree was clean at `5286d0010` when I started.
- Since round 3's gate, the lane took the trunk (`5ad1c4086`) and the session's ADDENDUM-12 and ADDENDUM-13 work:
  Tansy's second shelf, Wren's health tag, the log's order and Tansy's page at night. Those changed the engine's hash, so
  the boss reading and the fights' ending reading were made again, at this head.

## The whole-game loop

`pnpm game --game delve` on 3 workers: **ok in 1910.6 s**. These steps timed out under load, and each one passed when it
was run again alone: `runlog-read` (sim), `page-checks` and `runs` (harness), `intake/bind`, the screen registry, the
story check and the art catalog. The client suite passed: 36 files, 664 tests. The log is in this seat's scratch folder.

## Whole runs

`pnpm sim:runs --game delve`, 100 dev seeds each, on 2 workers:

| Bot | Runs | Ended | Capped | Won | Where they ended |
|---|---|---|---|---|---|
| random | 100 | 100 | 0 | 0 | Act 1, day 1 |
| random `--hard` | 100 | 100 | 0 | 0 | Act 1, day 1 |
| greedy | 100 | 100 | 0 | 0 | Act 1; 81 reached its boss |
| greedy `--hard` | 100 | 100 | 0 | 0 | Act 1; 78 reached its boss |

Every run ends. This is the same shape as round 3.

## The gate

`pnpm yard check --stage A4 --game delve` at `5286d0010` (run from 07:41 to 12:57).

| Check | Class | Result |
|---|---|---|
| `content.act-seams` | gate | **fails**: both seams have no scene (`content.seam-bare`, acts 1 and 2) |
| `content.board-ways` | gate | passes, 390 |
| `content.map-made` | gate | passes, 1,500 |
| `content.owner-numbers` | gate | passes |
| `engine.player-text-words` | gate | passes, 849 |
| `fights.boss-acts` | gate | passes, 3 |
| `fights.every-fight-ends` | gate | passes, 2,273 fights: 0 cannot end, 16 slow, 1 the player's (wall 11,901 s) |
| `fights.harder-pays` | gate | passes, 6 |
| `story.dates-agree` | gate | passes |
| `story.no-text-says-no-effect` | gate | passes, 1,684 |
| `story.pieces-read-as-intended` | gate | passes, 121 |
| `story.spine-must` | gate | passes, 17 |
| `content.boss-threatens` | band | passes, 9 (all 9 fights made again, since the engine changed) |
| `content.count-twice` | band | passes, 5 |
| `fights.safe-wait` | band | passes, 50 |
| `content.core-share` | band | **fails**: no keepsake acts on the Cairns or on light (0 of the 3 wanted for each). Tansy's cards lifted the Cairns' card share, which failed at round 3 |
| `content.counts-explained` | band | **fails**: `noise.toward` stood in 79 fights and showed what it does in none |
| `story.seams` | advisory | fails: the same seams |
| `words.cold-read-list` | advisory | fails, examined 0 (see below) |
| every other advisory | advisory | passes |

The verdicts are in the game's scratch, `checks/delve/verdicts/A4.json`.

**`words.cold-read-list`.** The gate ran it at its start, before my graphics loop, so it read old frame facts. Run alone
after the graphics loop, it reads fresh facts and still examines nothing ("examined 0 of a least of 1"). No reader has
read the lines yet. That takes the reader stage (`node harness/readers/stage.ts --game delve --question words`), which
calls models. I did not run it.

## The graphics loop

`pnpm gfx --game delve` at `5286d0010`: **fails on 4 of 120 frames, all of them the trader's page.** The title fits at 31
words (LN490 holds). The facts plants show (26 of 26), and the client tests pass.

- `trader` at 1024x768, 1280x720 and 1440x900: 32 words over the budget of 30. The page holds her line "Buy a card with
  gold, or pay to take one out of your deck." (14 words) beside "Half price", "Only at Tansy's", three keepsake names, the
  removal ware and Leave.
- `trader-removing` at 1440x900: 44 words. The shell's walker (`packages/shell/gfx/facts.ts`) also counts the words of the
  inert page under the opaque removal deck.

This came with Tansy's second shelf (ADDENDUM-12), which was merged into the lane after round 3's green graphics loop. I
did not mend it, for two reasons. The fault was in the lane before this round. And the session is editing this same page
now on `yard/delve/A4-carry` (ADDENDUM-15 item 1, `a8c15ef54`: the trader's words and the markup around her line and the
removal deck), so an edit here would collide with that branch. Here are two possible mends. Shorten her line by 2 words
or more, since the removal ware already says "Take a card out". Hide the page under the removal deck (`visibility:
hidden`) instead of leaving it inert.

## The art handoff

The last handoff (`947c8c3a9`) lacked Tansy's 8 cards. I wrote it again at `5286d0010`, to `run/art-handoff.md` and
`run/art-handoff.json`. Its change list:

- Added: `card.delve_cairnhammer`, `card.delve_claimcairn`, `card.delve_flaws`, `card.delve_mallet`,
  `card.delve_prospector`, `card.delve_shalewall`, `card.delve_throughstone`, `card.delve_walling`
- Dropped, renamed, reworded: none. Finals gained or lost: none.

The tool wrote its since file as a path that climbs out of the lane (ask `A4-handoff-since`). I wrote it as
`yard/runs/delve/art-handoff.json`.

## The judges, row by row

The fix read every judge row at `5286d0010` (`run/results/A4/r4/p0/fix.md`, "The judges, row by row"), and that reading
stands. Nothing changed since then, and every test it names passed again in this round's loop at the same head:
LN319, LN325, LN439, LN442, LN444, LN445, LN449, LN464, LN465, LN466, LN468, LN469, LN470, LN538, LN540 and LN541 hold.
LN467 stays open for A6.

## Decisions made in the owner's place

1. **The seams stay without a scene.** I kept the fix's choice. Evidence: the owner's ask through Codex, LN370, and
   `test/map.test.ts`. To overrule: answer `A4-seam-scenes` "bring them back". The fix's report lists the work.
2. **The trader's word budget was left to the carry branch.** The alternative was to cut her line and hide the page under
   the removal deck here. Evidence: the fault came before this round, and `yard/delve/A4-carry` is editing that page now.
   To overrule: mend `client/views.tsx` `traderLine` and `RemovalDeck` in the lane, then run `pnpm gfx --game delve`.
3. **The art handoff was written again for cards this round did not add.** The alternative was to leave it as it was,
   since this round added nothing. Evidence: the painter reads the handoff, and it lacked 8 cards in the lane.
4. **The reader stage was not run.** It calls models, and `words.cold-read-list` is advisory. To overrule: run
   `node harness/readers/stage.ts --game delve --question words`.

## Open, worst first

1. `content.act-seams` (gate) fails on both seams. Block world plays no scene between acts, as the owner asked. It waits
   on asks `A4-seam-scenes` (owner) and `A4-story-row` (harness). `story.seams` has the same cause.
2. `pnpm gfx --game delve` is red on the trader's page: 32 and 44 words over 30. The fault came before this round. It is
   for the carry's merge or the next screen stage.
3. `content.core-share` (band): no keepsake acts on the Cairns or on light (`content.share-relics`, cairn and lamplight).
   The Cairns' payers are unread. For A6 (LN421).
4. `content.counts-explained` (band): `noise.toward` shows nothing it does in play (`content.count-shows-nothing`). For
   A6 (LN463).
5. The bridges do not bring a two-road deck level with a one-road deck (LN467, LN479), and the Cairn and walls decks are
   one-dimensional (LN136). For A6.
6. `client/turn.tsx` `scalesOf` runs a Work of its own (ask `A4-preview`).
7. The run policy has no weight for the round-3 cards or Tansy's 8. Mother Lode is offered without Burst the Vein. For
   A6.
8. Keld's Good Stone and Keld's Tongs are not in the pool (ask `A3-bench-keepsakes`).
9. The first morning offers Drive Home, never a Cairn (ask `A4-first-morning`).
10. `words.cold-read-list` (advisory) examines nothing until the reader stage reads the lines. The machine's browser
    still needs the scratch links (ask `A4-machine-browser`).

## Left

- The reader stage for `words.cold-read-list` was not run.
- The trader's page was not brought under its word budget.
- The 16 slow fights that `fights.every-fight-ends` lists (mostly The Great Tor, in 17 to 29 turns) end, and they are
  left for A6's tuning.
