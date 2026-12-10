# T4 r3 p0 unit-1-work: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay (b357c55c0). Scratch: yard-trunk-lanes/delve/scratch/T4/r3/p0/unit-1-work.
- Late notes read at start: LN1 to LN66.
- Paths (architect): mechanics/course/work.ts, row.ts, tiers.ts; test/work.test.ts, row.test.ts, first-minute.test.ts, helpers/fake-port.ts, helpers/first-minute.ts.
- 11:20 Read architect report, synthesis 2, 16.1-16.3, r4 probe's Work part, my files. Baseline: work.test + row.test 48/48 pass before edits.
- Plan: work.ts hitStanding = risingTimes(standingCount(c)), drop `fires`; Lampstone `if (t.lampFree)`. Promise 25 full example + 5 breaks in work.test (planted copies); promise 5 example gains caves + Old Country Lampstone, break keeps place check. first-minute.test: starter holds hitStanding; promise 25 through the engine. Rename test tier constants to wood/stone/lake-iron.
- Note: a flat Fold to Drive Home's LEFT stands again as it fires before Drive Home, so it counts; the "Fold lying flat does not count" case needs the Fold to its right.
- 11:27 Done: work.ts hitStanding + lampFree in every place; fires counter gone. work.test promise 25 (every case) + 5 breaks, promise 5 caves/Old Country + break; first-minute.test promise 25 through the engine on fight 1; tier constants WOOD/STONE/LAKE_IRON; titles in this world's words. work+row+first-minute: 69/69 pass; tsc clean; gate T4 4/4 pass (dirty tree, siblings in flight).
- First fight, bare starter, 20 dev seeds, as the tree stood at 11:26: Regular order 68.2%, budget 0%, 20/20 won, 0 turn-1 wins; Hard 66.2%, 0%, 20/20, 0. Scratch: fm.ts, fm.out.
- Late notes reread at end: LN1 to LN66, none added.
