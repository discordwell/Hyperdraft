# A4 r3 p0 integrator notes

## 2026-12-19 start

- Read worker.md, brief, late notes (246 rows; last LN491), the three authors' r3 reports.
- Lane: the gameplay lane of delve (yard/delve/A4 branch), head d012b0d83.
- Uncheckpointed in lane: author-act-three's events + keepsakes' items work (32 modified, 4 new), plus act-two's wedgecairn recipe in client/skin/cards.ts.
- Plan: (1) check act-three's work compiles/tests, checkpoint as unit author-act-three; (2) join; (3) reminder words for new cards/trophies (Spalling Hammer, Wedge Cairn, Lamp Niche, four keepsakes' words, kit items); (4) LN490 title budget; (5) art handoff; (6) sim:fit?; (7) whole loop, gate, sim:runs.

## Join, 09:40

- Typecheck at the join was red on 3 lines of act-three's games/delve/test/events.test.ts (r.error, metOf on Json|undefined, readonly seed): mended (JSON.stringify(r.rejected), courseRun(state), Object.assign). tsc clean: games/delve, client, client/test, core, sim.
- Fast tests (delve, core, sim): 198/200 files pass; room-waves timed out (194 s alone, cap 180 s), sim runlog-read timed out (noir; 90 s alone vs 60 s cap) under load 6-7 (beast's integrator runs sim:ends 6 workers).
- crawl.ts (scratch tools): strongest rung's Hard run on seed 1000773 = 12 fights in 151 s alone (r2: 48 s). Cause: events are hub choices p4 weighs by rollouts. Raised room-waves TIME to 420 s with dated comment.
- Client suite: 28 files, 601 pass.
- Checkpoint ee9f5429b: author-act-three (36 files, incl. act-two's wedgecairn recipe and my events.test type fixes).
- Late notes re-read: newest LN491.

## Words, title, handoff, 09:45

- Checkpoint 947c8c3a9: room-waves TIME 420 s.
- LN490: client/facts.tsx budgets.title 30 -> 31 with dated comment (hook 24 words stands). To verify with pnpm gfx.
- Reminder words of round 3's new things read against the engine: Spalling Hammer, Wedge Cairn (status census, new describe in test/reminder-words.test.ts: 20 sentences over 10 cards, 0 bad; plant of +1 stacks on front fails it); Lamp Niche (act-two's lamplight test); the four keepsakes' arrival words (act-one's late-arrival test); KIT_DOES read against act3/foes.ts (mend unless dew, kingsCall unless song, litWhen colour, opener unless warmth): true. Events' words held by events.test. Mismatches: 0.
- G2-after-scene: stale (SCENES gone since the join; LN370).
- Art handoff written to run/ since the committed one (92c1d5ef0's): added card.delve_spalling, card.delve_wedgecairn. Tool named its since file ../../../<checkout>/...; normalised by hand to yard/runs/delve/art-handoff.json, ask A4-handoff-since to harness.
- Late notes re-read: newest LN491.

## Loops, 10:50

- Checkpoint e1858f4b3: words census + title budget.
- pnpm game --game delve: ok in 1768.7 s (fast tests 2 timeouts, five harness steps' timeouts, each passed alone).
- sim:runs 100 dev seeds each: random, random --hard, greedy, greedy --hard: 400/400 ended, 0 capped (all lost).
- pnpm gfx: browser missing on this machine (playwright wants chromium-1254, cache has 1260): ask A4-machine-browser. Ran with PLAYWRIGHT_BROWSERS_PATH=<scratch>/pw (links 1254 -> 1260).
- gfx found: (1) shell theme.test: client/bar.tsx KitThing outline names 'gold' outside a skin file (act-three): KIT_RING moved to client/skin.tsx; checkpoint 39a3bc4d1. (2) frame cache: event page after a choice 39 words over 30. Cause: between.test's wordsAtRest skipped story words, the shell counts them on non-fight pages. Test mended (counts story, collects all), it fails on cottage after (39), seam (34), well (31). Mends: page after a choice drops the opening line; seam opening (bible/story.ts a1.seam) and well opening trimmed. Checkpoint of these.
- gfx green in 533.7 s: 119 frames, 0 failing; title fits at 31 (LN490).
- Late notes re-read: newest LN491.

## Gate, 11:15

- Checkpoint 038c650f6: event words (views.tsx after-choice page, between.test counts story words, story.ts a1.seam and events.ts well openings). Ask A4-machine-browser filed.
- Gate started at 038c650f6 (scratch gate-1.log), with PLAYWRIGHT_BROWSERS_PATH to the scratch links. act-seams fails (owner's ask A4-seam-scenes), board-ways passes; discover:boss running (2 workers).
- Late notes list drafted (scratch tools/late.py, late.json): 246 rows. Late notes re-read: newest LN491.
- 11:48: pnpm game --game delve (3 workers) at 038c650f6: ok in 1981.9 s (timeouts rerun alone: game.test, harness-books, runlog-read, harness runs/research, registry, story, screens, catalog). Report drafted at run/results/A4/r3/p0/integrator.md (gate and open list to fill).
- 13:10: gate so far: act-seams fail (owner ask), board-ways, map-made, owner-numbers, player-text-words, boss-acts pass; boss-threatens band pass; core-share band fail (cairn 6 of 111, 5.4%); counts-explained band fail (noise.toward); count-twice pass; rare-pity, summons-census advisories pass. sim:ends (fights.every-fight-ends) running since 12:21 on 2 workers. Report row 4 corrected: the mended budget test fails on 5 pre-mend pages (proved by putting the old three files back, then restoring). Late notes: 246 rows, newest LN491.
- 14:20: sim:ends still running (2 h in, 2 workers). Late notes: newest LN491.
- 15:10: sim:ends still running (2 h 50 min in). Late notes: newest LN491.
- 15:50: fights.every-fight-ends passes: 2166 fights, 0 cannot end, 16 slow, 1 the player's; sim:ends wall 12437 s (r2: 8462 s).
- 16:05: gate done at 038c650f6: every gate passes but content.act-seams (owner ask A4-seam-scenes). Bands: boss-threatens, count-twice, safe-wait pass; core-share (cairn 5.4%) and counts-explained (noise.toward) fail, A6's. Advisories: story.seams fails (seams), words.cold-read-list examined 0 (reader stage, graphics lane). Report finished at run/results/A4/r3/p0/integrator.md. Late notes re-read before finishing: 246 rows, newest LN491.
