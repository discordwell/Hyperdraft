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
