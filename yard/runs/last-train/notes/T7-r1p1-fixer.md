# T7 r1 p1 fixer: notes

## Start

- Lane: the graphics lane of last-train (`pnpm yard stage where T7 --game last-train`). Base a7c251fd7 with p0's
  uncommitted fixes (55 paths).
- Late notes read: 58 rows, LN209 to LN395. LN395 added after launch (T5's, not mine).
- No open ask to graphics.
- Findings to take: looker-screen 1 to 12, looker-rules 2, 7, 8, 9, 11 (words), looker-first-timer 2 to 8, 11 to 13,
  16 to 18. The rest wait on asks (gameplay, harness) or Codex.

## Work log
- 18:14Z the machine rebooted mid-probe. After: the lane's 55 paths are p0's alone (no edit of mine had landed), the
  composed scenes and screens open and parse, a probe shoot in flight was lost (pictures only; nothing to keep).
- Probe (layout at 1024x768, two Heelers): each 188 px tall, 511 wide; feet at band-96 = 458, rail 300, so 30 px of
  each stands over the train; ground 276..1008 for 920 px of dogs. Cause of looker-screen 1 / first-timer 2.
- Done, tests in fight.test.tsx / layout.test.tsx (pass): foe-alongside drop over its head and feet at band-86
  (table.tsx foeDrop, layout.tsx FEET_OVER_BAND); foes ahead face right (scene.tsx facesOf); a press picks every hand
  card, PlayHere on the open ground (fight.tsx handLine, PlayHere); DropRing under a drag; SitsOut veil and DRAG_LINE
  "coupled cars, counted from the back"; HIGHBALL word and onNewestTurn; no text selection; names under the client's
  counts (NameUnder). lay-taught.test's hand-line test follows handLine.
- Late notes re-read: 58 rows, LN209..LN395, unchanged.
- 19:11Z second reboot. Lane intact; tsc clean. chart.test.tsx's new tests had landed before it. Not committing (the
  brief forbids it); the lane's diff is copied to the seat's scratch as wip-all.patch after each piece.
- Done since: chart pays words (paysLine, FITTING_LINE), the shut disc in the key (SHUT_KEY), straightInto in
  slice.tsx for a day entered straight.
- 20:53Z fourth cut (third at 19:36Z). Files intact. Done since the second: HARD's line names the Ear Tag (hard.ts,
  index.tsx); the Drag count over the caboose's roof (layout.tsx dragAt); each fight's closing line on the reward page
  (said.ts closingOf, pages.tsx Haul). Tests written beside each; not yet run after the cuts. Heavy runs from here: one
  at a time, 1 worker.
- lay-taught.test 7/7 and chart.test 18/18 pass after the cuts (1 worker).
- fight.test 45 pass, 3 skip.
- Reverting fixes in the lane to prove the tests fail; the fixed files are in the seat's scratch bak/ (fight, table, layout, scene, index, pages, chart): if the lane shows old code after a cut, copy them back.
- Reversion proof done: 14 new tests fail with the fixes reverted (fight 8 incl. the stage's faces, layout 3, lay-taught 1, chart 2); fixed files restored and compared to bak/.
- CarLoad (junk card's load on its bare flatcar, card picture as a crate): test passes, fails without (proved).
- Intro of three screens (intro.ts), panel.devil_desk words in art/tables.ts and its stand-in (art.tsx deskPanel). Running frames/art tests next.
- said.test 3/3 (new intro test; the old two-screen intro lacks Name?/Daisy./lot 904, so it fails without).
- frames.test 12/12, art.test 34/34 pass.
- tips.test 3/3. Running the whole client suite next, 1 worker.
- Client suite, 1 worker: 233 pass, 5 skip after updating ahead.test (pay words) and unclaimed.test (plays read on fight-aim, since a press now picks a card up).
- art:handoff written to run/ since the architect's (212 keys; added panel.devil_desk). Asks filed: T7-names-bar, T7-intro-bar-room, T7-intro-continue-press (harness).
- stage sample written to run/results/T7/r1/p1/stage-sample.json (the Yard Bull, ahead, faces right).
- Report written: run/results/T7/r1/p1/fixer.md. Next: the result JSON, then the loops if the machine holds.
- Result JSON written (preliminary; rewritten if the loops run).
- Build ok (packages/shell/dist/last-train, a7c251fd-dirty). Starting the frames pass alone, 1 worker, waiting on the browser slot (beast's gate holds it).
- Frames pass (1 worker) on this build: 94 frames, 110 pictures, 0 failing, 178.9 s.
- Shots read: reward with Daisy's closing line, intro-2 the desk stand-in with the lot number, ten flatcars with Drag over the caboose, a sitting-out car veiled, HIGHBALL's word. Starting gfx:facts, 1 worker.
- gfx:facts (1 worker): 94 frames at 5 sizes, 510 files, 26 of 26 plants, ok, 222.6 s. Starting gfx:input --workers 1.
- gfx:input: the resize sweep ran (753.7 s); the input specs are running, 1 worker.
- gfx:input: play.spec test 1 failed at 40.2 min: loops/play-plan.ts (the sim expert playing seeds in Node) ran ~39 min before the page played; test 2 passed. Waiting for the rest.
- gfx:input end: 39 pass, 11 skip, 8 fail: play.spec 1 (timed out waiting for the page after play-plan's 39 min), resize.spec (10-min timeout), stage-contract (picture differs at frame 8), start.spec x4 and wide-card (known asks).
- Rerun alone (in the slot, 1 worker): stage-contract fails again (picture differs at frame 8); start.spec fails 6 of 6 this time (0 fight frames: the recorder's 400 ms quiet ends before the click lands), where motion off passed in the full run on the same build. Probing whether the foe-ahead facing causes the stage-contract difference: facesOf reverted for one build (fixed scene.tsx in bak/).
- Probe stopped unrun (the slot was held an hour by beast's gate); scene.tsx restored to the fix and the client rebuilt.
- Gate started (yard check --stage T7, no --record: it reads this build's records).
- Gate on this build: every gate passes (clipping 470, figure-size 360, says-true 18728, every-card-renders 9621, intro-pictured 15, resize-sweep 8, words-at-rest-fight 470, ...); band art.screens examined 0 (composed from an older build: needs --record); advisories screen.covered and words.cold-read-list fail. Verdicts: the game's scratch checks/last-train/verdicts/T7.json. Starting the cold read.
- Cold read stopped before its first call: it waited ~9 min for the browser slot held by another session's looker; not run this round.
- REWARD_AROUND += CLOSE_ROW (32) for SKIP under the Berth heading (my closing line's regression, found by screen.covered); pages tests pass; rebuilt.
- Reward frames' facts on the new build (3 frames x 3 sizes): SKIP clear of the Berth heading (1024: SKIP bottom 493, heading 510); no control clipped, covered, cut or outside the window.
- Asks filed: T7-start-click-race, T7-play-plan-time (harness). Patch backup refreshed.
- Final: report and result JSON written; late notes 58 rows (LN209..LN395), unchanged at the last read; nothing of mine left running.
