# A3 r1 p1, author-4-p-cairn (P-cairn)

Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p1/author-4-p-cairn.
My paths: content/pool/cairn.ts, mechanics/course/ops/stones.ts, client/ops/stones.tsx, test/pool/cairn.test.ts.

## Log
- Start. Read worker.md, the brief, contract.md, late-notes (LN1..LN168, last row LN168).
- 09:57 Wrote ops/stones.ts (cairnfall: fire, words, worth 0, scales cairn), client/ops/stones.tsx (line), content/pool/cairn.ts (all 12 cards at the synthesis's draft numbers). tsc clean on game and client but for P-rules' DRAW_PER_FOUND (theirs).
- Decision: Landslide's c is the Cairn count as Drive Home reads it (x.count, feedsAs and footings in), read before the throw; it throws every Cairn standing, left and right; one to its right is taken off the Work's slots so it does not fire.
- A value import of scales.ts from stones.ts closed a module cycle under vitest; replaced by a typed literal. P-edge's edges.ts (value imports of scales.ts, words.ts, standing.ts) closes the same cycle now: every test that loads ops/index.ts fails with FAMILIES holding undefined. Not mine; report it.
- Gaps seen in others' files (report, not edit): words.ts courseText says nothing of `feeds` (Waymark, Standing Stone, Guide Stone never say they count as a Cairn), `feedsAs` (Heaped Cairn's two), `footing` (Set the Foot renders "." with ops []); the face (table.tsx faceLine) draws no Cairn mark and no footing mark; windowGlyph gives Waymark the Lampstone's lamp though it stays (LN108, B5.29-look-alike).
- 10:10 Tests: test/pool/cairn.test.ts 23 tests; 20 pass. 3 wait on others: feeds/feedsAs/footing words (words.ts, P-roads; suggestion in scratch words-feeds.suggest.ts.txt), the footing count (P-counts, in progress), drawPer (P-neutral). Engine test (fixture "tor": thrown:2, Cairns back in the cycle, 3 hits of 2M at lake-iron) and search test (fixture "noon": t2 lays Landslide) pass. Mutation check: dropping the slot clear fails the right-side test.
- Checks into scratch: engine.player-text-words pass (396), engine.text-from-data pass (88); content.card-words and page.look-alike throw on Counting Stones' drawPer (P-neutral's op, not built yet).
- Landslide's words 38 by split incl. "Width 1." (cards.words 40).
- 10:10 Report written: run/results/A3/r1/p1/author-4-p-cairn.md. Final run: 20 of 23 pass; the 3 wait on words.ts joining P-counts' fieldWords (plus "counts as a Cairn" for feeds), driveTimes reading footings (P-roads), drawPer (P-neutral). Late notes re-read: last row LN168, none new.
