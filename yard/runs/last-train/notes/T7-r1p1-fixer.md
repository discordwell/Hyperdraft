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
