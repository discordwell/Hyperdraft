# A4 r4 p0 integrator notes

## 2026-12-20 start

- Read worker.md, brief, late notes (246 rows, LN1 to LN491, none since launch), fix's report and notes, r3 integrator's notes.
- Lane: the gameplay lane of delve (branch yard/delve/A4), head 5286d0010, tree clean.
- The round's one unit (fix) changed no file in the lane: nothing to join or checkpoint. It kept the seams without a scene (owner's ask through Codex, LN370) and filed A4-story-row.
- Since r3's gate (038c650f6) the lane took the trunk merge (5ad1c4086, core MapRules opens etc.) and ADDENDUM-13 (5286d0010). Plan: whole-game loop, gate, sim:runs x4 at 5286d0010.

## Loop, gate, handoff, 07:45

- Gate started at 5286d0010 (scratch gate-1.log, PLAYWRIGHT_BROWSERS_PATH to scratch links, ask A4-machine-browser). content.act-seams fails (2 seams, as the fix left it); board-ways passes.
- pnpm game --game delve on 3 workers started beside it (scratch loop-1.log).
- The lane holds Tansy's 8 cards (ADDENDUM-12, merged before this round) that the art handoff of 947c8c3a9 lacks. Handoff written again at 5286d0010: 8 added (card.delve_cairnhammer, claimcairn, flaws, mallet, prospector, shalewall, throughstone, walling), 0 dropped, renamed or reworded. Its since path came out climbing from the lane (ask A4-handoff-since); normalised to yard/runs/delve/art-handoff.json in run/art-handoff.{md,json}.
- Late notes re-read: 246 rows, newest LN491.

## Loop green, 08:13

- pnpm game --game delve at 5286d0010 on 3 workers: ok in 1910.6 s. Timeouts under load, each passed run again alone: runlog-read (sim), page-checks and runs (harness), intake bind, screen registry, story, art catalog. Client suite 36 files, 664 passed.
- Next: sim:runs random/greedy, with and without --hard, 100 dev seeds each, 2 workers (scratch sims/). Gate still in discover:boss.

## Whole runs, 08:15

- sim:runs 100 dev seeds each, 2 workers: random, random --hard, greedy, greedy --hard: 400/400 ended, 0 capped, all lost (greedy reaches the Act 1 boss 78% Hard, 81% Regular; random ends on day 1). Same shape as r3.
- pnpm gfx --game delve started (scratch gfx-1.log): the client changed since r3's green run (ADDENDUM-13 and the trunk merge); LN490 asks it green.
- Late notes re-read: 246 rows, newest LN491.

## Graphics loop, 08:24

- pnpm gfx --game delve at 5286d0010: FAILED in 524 s on 4 of 120 frames, all the trader's page: 32 words on service over 30 (trader @1024x768, 1280x720, 1440x900), 44 on trader-removing. Title fits at 31 (LN490 holds); facts 26 of 26 plants; client tests pass.
- Cause: Tansy's second shelf (ADDENDUM-12, merged into the lane after r3's green gfx) added "Half price", "Only at Tansy's", three keepsake names and the removal ware to the page; the line "Buy a card with gold, or pay to take one out of your deck." (14 words) stands beside them. On trader-removing the shell's walker (packages/shell/gfx/facts.ts) also counts the inert page under the opaque removal deck.
- Not mended here: a problem the base already has, not this round's; the session is editing the same page now on yard/delve/A4-carry (ADDENDUM-15 item 1, a8c15ef54, the trader's words and the inert page's markup), so an edit here would collide with it. Reported for the next screen stage and the carry's merge.
- Gate: discover:boss still running. Late notes re-read: 246 rows, newest LN491.

## Waiting on the gate, 08:45

- The gate's boss reading (discover:boss, 2 workers) has run 65 min; sim:ends comes after it (r3: 3 h 27 min). Late-notes list drafted from the fix's (scratch tools/late.py, late.json): 246 rows. Late notes re-read: 246 rows, newest LN491.

## Gate, 09:15

- Boss reading done at 08:52: 180 fights read, all 9 remade since the engine changed (ADDENDUM-13's log order); 4336 s. The player-cause reading (discover cause, p4) runs now; sim:ends after it. Late notes re-read: 246 rows, newest LN491.

## Gate, 09:29

- In: act-seams fail (2 seams); board-ways 390, map-made 1500, owner-numbers, player-text-words 849 pass; boss-threatens, count-twice bands pass; core-share band fails (119 kinds now with Tansy's 8: cairn has 0 trophies, 3 wanted; its payers unread), counts-explained band fails (noise.toward, 79 fights, 0 shown); rare-pity, summons-census pass.
- sim:ends waits on the worker lock (4 of 4 held: beast's boss reading 3, a delve loop of the session's 1). Late notes re-read: 246 rows, newest LN491.

## Gate, 10:18

- fights.boss-acts passes (3). sim:ends (fights.every-fight-ends) running since about 09:38 on 2 workers (r3: 3 h 27 min). Late notes re-read: 246 rows, newest LN491.

## Gate, 11:28

- sim:ends still running (about 1 h 50 min in). Late notes re-read: 246 rows, newest LN491.

## Gate, 12:38

- sim:ends still running (3 h in). Late notes re-read: 246 rows, newest LN491.

## Gate done, 13:05

- Gate at 5286d0010 finished 12:57: every gate passes but content.act-seams (2 seams, content.seam-bare). fights.every-fight-ends 2273 fights: 0 cannot end, 16 slow, 1 the player's; sim:ends wall 11901 s. fights.harder-pays 6, boss-acts 3, board-ways 390, map-made 1500, player-text-words 849, no-text-says-no-effect 1684, pieces-read 121, spine-must 17, dates-agree, owner-numbers pass.
- Bands: boss-threatens, count-twice, safe-wait pass; core-share fails on trophies alone now (cairn 0, lamplight 0; Tansy's cards lifted the cairn card share); counts-explained fails (noise.toward). A6's.
- Advisories: story.seams fails (the seams); words.cold-read-list ran at the gate's start, before my gfx, so it read stale facts. Run alone after gfx: examined 0 of a least of 1, since no reader stage has read the lines (node harness/readers/stage.ts --question words, model calls; not run).
- Late notes re-read: 246 rows, newest LN491. Writing the report.

## Report, 13:15

- Report written: run/results/A4/r4/p0/integrator.md. Late notes re-read before finishing: 246 rows, newest LN491, none new.
