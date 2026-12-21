# T4 r4 p0 unit-10-pool: notes

Unit `pool` of the T4 r4 architect's plan. Paths: `yard/games/only-skating/mechanics/line/cards.ts`,
`yard/games/only-skating/content/parts.ts`, `yard/games/only-skating/test/pool.test.ts`. Lane at 16dda6b27.

## 2026-12-20

- Read the brief, the architect's report, synthesis 2, 3, 5, 6, 9, 11, 12, and late notes LN257 to LN658 (230 rows).
- Plan: 6.3's 58 cards as a table; the ten number-alone fixes (LN650) each become a cost, symbol or clause fix;
  grind printers carry Block (LN607); parts with rarity and words from the module (`relicText`), not baked `says`.
- Names: searching cards, parts, god tricks, blessings and "signature line" with names.py in the background.
  Renames proposed: Death Grip to Handplant (synthesis 6.3 placeholder; "Grip" is the count's word), Grinder's Due to
  Darkslide ("due" is the Bailiff's Dues, LN450).
- Wrote `mechanics/line/cards.ts` (the table `POOL`, faces, line data), `content/parts.ts` (rarity: five common, four
  uncommon, two rare, three boss so a boss's reward has parts; no `says`, the words are the line's `relicText`), and
  `test/pool.test.ts`. 13 of 14 tests pass; the relic-words test waits on the pack (`content/index.ts` imports
  `park.ts`, unit acts). Late notes reread: 230 rows, unchanged.
- Renamed McTwist to Inverted 540 and Caballerial to Fakie 360: the research's belongs list holds both as skaters'
  names (skate-47, skate-48) with "described by its spin" as the use instead.
- The pack and line-words have landed: every part is worded by `lineRelicText` from the game's tuning, every card by
  `lineCardText`; all 14 pool tests pass. Running the T4 gate in the background.
- Incident: a `pkill -f 'vitest run --root /'` meant for my own stuck probe also matched unit-8-debt-fight's probe shell
  (same pattern); its vitest kept running as an orphan. Never pkill by pattern; stop by pid.
- Names: 105 rows searched and judged (lint and check clean). Smith kept: the research holds only "smith grind".
- Gate (second run): every check passes; names-list lists the keys `mctwist` and `caballerial` (the integrator's).
- Report at run/results/T4/r4/p0/unit-10-pool.md. Late notes at the last read: 230 rows, LN257 to LN658.
