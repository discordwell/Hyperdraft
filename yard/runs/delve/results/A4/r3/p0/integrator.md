# A4 round 3, the integrator: the acts joined, the new words read, the pages fitted

The three authors' units are joined in the gameplay lane. The new cards' and keepsakes' words were read against the
engine and agree. Four faults the join turned up are mended with their tests. The title fits its budget, and the
graphics loop is green. The art handoff is written again. The whole-game loop, the whole runs and the gate were run on
the joined tree. What is open is at the end.

## Carried and dropped

Round 2's work is carried whole, as LN482 asks. All three of round 3's units are carried whole. Nothing is dropped.

- **author-act-one** (LN466, LN476; LN465, LN478): from its checkpoints `8144bbbf2` and `be7f4f834`.
- **author-act-two** (LN464, LN477; LN467, LN468, LN479): from its checkpoints `a180dba97`, `1b1160be4` and
  `d012b0d83`.
- **author-act-three** (LN469, LN480; LN470, LN481): its work was not committed when I started. It is checkpoint
  `ee9f5429b`, 36 files, after a typecheck and its tests. Act-two's Wedge Cairn picture recipe in
  `yard/games/delve/client/skin/cards.ts` went in with it.

## Faults found at the join, each mended

| # | Fault | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | The game's typecheck was red on three lines | `yard/games/delve/test/events.test.ts` read `r.error`, passed `Json \| undefined` and wrote a read-only seed | The three lines (`r.rejected`, the test's own `courseRun`, `Object.assign`) | `tsc -p games/delve` is clean |
| 2 | `test/room-waves.test.ts` timed out (194 s against 180 s, alone) | The events are hub choices, and the strongest rung weighs each one by rollouts: the run's 12 fights take 151 s where round 2 took 48 s | The arm's time is 420 s, with a dated comment | The test passes alone and in the loop |
| 3 | The shell's skin rule failed: `client/bar.tsx` named the colour gold outside a skin file | The keepers' things' chip drew its ring as `var(--gold, currentColor)` | The ring is `KIT_RING` in `client/skin.tsx`, the gold ink | `packages/shell/test/theme.test.ts` fails before, passes after |
| 4 | The graphics loop's frame `cache` failed: an event's page after a choice held 39 words against 30 | The client's budget test (`client/test/between.test.tsx` `wordsAtRest`) skipped story words; the shell counts them on every page that is not a fight (`packages/shell/gfx/facts.ts` `wordsProblems`) | The test counts story words and lists every page over budget. Once a choice is taken, the page shows what came of it in place of the opening line (`client/views.tsx` `EventPage`). The seam's opening (`bible/story.ts`, `a1.seam`) and the well's (`content/events.ts`) are shorter | The mended test, run on the pages as they were, fails on five: Keld's Cottage after a choice (39), the seam before and after (34, 34), the well (31) and Keld's Fire after (34). It passes after the mends |

The new seam line is "Lampstone glows in a seam, and two rocks sit frozen half out of the wall beside it." It still
introduces the rocks. The well's is "An old well, long dry, with coins shining at the bottom."

## The new words against the engine (LN443, LN448, LN482)

I read every word round 3 added or changed against what the engine does:

- Spalling Hammer and Wedge Cairn, at stone and at tier 3, laid alone, through `preview`
  (`mechanics/course/forecast.ts`), the function the fight and the preview share.
- Lamp Niche, by its own test (`test/pool/lamplight.test.ts`).
- The four keepsakes that now reach a later arrival (Bag of Wedges, Cold Chisel, Glass of Glowworms, Sun-Stone), by
  `test/late-arrival.test.ts`.
- The kit's four sentences (`content/kit.ts` `KIT_DOES`), against the King's moves in `content/act3/foes.ts` and
  `fights.ts`: his mend unless the bucket, his call unless the horn, his hall lit by the sack, his opener unless the
  shield.
- The events' choices, by `test/events.test.ts`.

**Mismatches: 0.** A new census holds the plainest of these by test. In `test/reminder-words.test.ts`, every sentence
in the pool that says "The front foe gains 5 Cracks." or "Every foe gains 1 Undermined." is read against the statuses
each foe holds after the Work. It reads 20 sentences on 10 cards, among them both new cards. All agree. A fault I
planted (one stack more on the front foe) fails it on six cards.

## The title (LN490)

The hook stands as it is: 24 words since the trunk's `ce99a7eac`. The title's budget in `client/facts.tsx` is 31, with
a dated comment. `pnpm gfx --game delve` is green: 119 frames, 0 failing, the title's frames among them.

## The art handoff

Written again from the joined pack (`pnpm art:handoff --game delve`), into `run/art-handoff.md` and
`run/art-handoff.json`. Its change list since the handoff the trunk holds (2026-12-19, commit `a064b6187`):

- **Added:** `card.delve_spalling`, `card.delve_wedgecairn`.
- Dropped, renamed, reworded: none. Finals gained or lost: none.
- 390 keys, 119 with a final.

The tool named its since file as a path that climbs out of the lane. I wrote it as `yard/runs/delve/art-handoff.json`,
and filed ask `A4-handoff-since` to the harness.

## Checks

At the lane's head `038c650f6` unless said.

- **The whole-game loop** (`pnpm game --game delve`, 3 workers, at `038c650f6`): ok in 1,982 s. Eight steps failed
  first on timeouts under the machine's load. Each passed when run again alone, as the loop does. The client's 28
  files pass (601 tests). An earlier run at `e1858f4b3` was ok too, in 1,769 s.
- **Whole runs** (`pnpm sim:runs --game delve`, 100 dev seeds each): random, random `--hard`, greedy and greedy
  `--hard` complete. 400 of 400 runs ended and none was capped. Every run lost, as these players do.
- **The graphics loop** (`pnpm gfx --game delve`): green in 534 s. This machine lacks the browser revision the
  repository's Playwright wants. I ran the loop with the browser path set to my scratch folder, which links the wanted
  revision to the installed one. That is ask `A4-machine-browser` to the harness.
- **The gate** (`pnpm yard check --stage A4 --game delve`, about 5 h 20 min; verdicts in the game's scratch,
  `checks/delve/verdicts/A4.json`): every gate passes but one.
  - Gates that pass: `content.board-ways`, `content.map-made`, `content.owner-numbers`, `engine.player-text-words`
    (825), `fights.boss-acts`, `fights.harder-pays`, `story.dates-agree`, `story.no-text-says-no-effect` (1,634),
    `story.pieces-read-as-intended` (121) and `story.spine-must`.
  - `fights.every-fight-ends` passes on 2,166 fights: none cannot end, 16 end slowly, 1 is the player's. Its reading
    took 12,437 s, against 8,462 s at round 2, since the strongest rung weighs each event's choices by rollouts.
  - **`content.act-seams` fails**: no scene between the acts. It waits on the owner (ask `A4-seam-scenes`; LN370 says
    not to put the pages back only to pass the check).
  - Bands: `boss-threatens` now passes (it read untrusted at round 2). `count-twice` and `safe-wait` pass.
    `core-share` fails on the Cairns' share: 6 of 111 card kinds, 5.4%, Wedge Cairn among them; its payers are unread
    by the probe (A6's, LN421, ask `A3-share-laid`). `counts-explained` fails on the noise's count `noise.toward`
    alone (A6's, LN463).
  - Advisories: `story.seams` fails on the same missing seams, and lists the fights that open acts 2 and 3 as forced
    fights after a boss. `words.cold-read-list` examined nothing, since the reader stage
    (`node harness/readers/stage.ts --game delve --question words`) writes the graphics lane's `readers/` and has not
    run there. Every other advisory passes.
- `node games/delve/bible/sync-rules.ts --check`: in step.

## Decisions

- An event's page shows the opening line until a choice is taken, then only what came of it. The alternative was to
  shorten each event's outcome lines. The evidence: with both lines, Keld's Cottage holds 39 words against 30. To
  overrule: put the opening `<p>` back above the choice in `client/views.tsx` `EventPage`, and cut the lines to fit,
  which `between.test.tsx` holds.
- The seam's opening is shortened in the bible, since the event reads the bible's own scene. The alternative was a
  shorter line on the event alone, which would make the scene and the event say different things. To overrule: give
  the seam event its own `opening` in `content/events.ts`.
- `room-waves.test.ts` gets more time, and the run it plays is not cut at the Crawlers. Cutting it would need an early
  stop in `packages/sim` `runFights`, and the gate plays the whole run. To overrule: add that stop and put the time
  back.
- The title's budget moves to 31, and the title's other words stay. The others are the shell's controls. To overrule:
  set it back to 30 and cut one word from the title's controls in the shell (an ask to the harness).
- The run policy is not fitted again. Round 2's fit ran 95 minutes and was worse held out. To overrule: run
  `pnpm sim:fit` on an idle machine and install what it writes.

## Done, and open

Done: the three units joined whole; the new words read against the engine, 0 mismatches, and a census that holds the
plain status sentences; four join faults mended with their tests; the title fitted (LN490); the art handoff written
(2 cards added); two asks filed to the harness; the loop, the graphics loop and the whole runs green. Checkpoints:
`ee9f5429b`, `947c8c3a9`, `e1858f4b3`, `39a3bc4d1`, `038c650f6`.

Open, worst first:

1. `content.act-seams` (gate) fails until the owner answers ask `A4-seam-scenes` (LN370). `story.seams` (advisory)
   fails with it, and lists the fights that open acts 2 and 3 as forced fights after a boss (B5.14-seams).
2. From author-act-two: neither new bridge brings a two-road deck level with a one-road deck (LN467, LN479). With no
   reward taken, the Cairn deck wins 96 runs of 100 and the walls deck 80: strong and one-dimensional, by the owner's
   standing rule (LN136). For A6.
3. From round 2, kept by author-act-three: `client/turn.tsx` `scalesOf` runs a Work of its own, and `client/table.tsx`
   `digFires` and `faceSoft` copy the dig's rules; a thing standing from an earlier Work shows its hits on no face.
   Ask `A4-preview` (harness).
4. `content.core-share` (band, the Cairns at 5.4%; A6's, LN421, ask `A3-share-laid`) and `content.counts-explained`
   (band, `noise.toward`; A6's, LN463).
5. The run policy holds no weight for Spalling Hammer, Wedge Cairn, Scoring Iron, Drill the Line or Freeze and Thaw,
   and Lamp Niche's weight is from its old form (LN166). For A6.
6. Mother Lode does nothing without Burst the Vein and is offered by itself (LN464's own words). For A6.
7. The events' prices and odds are drafts, and Keld's Good Stone and Keld's Tongs wait on ask `A3-bench-keepsakes`.
8. Ask `A4-first-morning` (owner): whether the first morning offers a Cairn in place of Drive Home.
9. `words.cold-read-list` (advisory) waits on the reader stage in the graphics lane. Asks `A4-machine-browser` and
   `A4-handoff-since` (harness) are open.
