# A3 r1 p1, author-5-p-mason (P-mason)

Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p1/author-5-p-mason.
My paths: content/pool/mason.ts, mechanics/course/ops/walls.ts, client/ops/walls.tsx, test/pool/mason.test.ts.
Builds: the mason cards; S17 to S21, fromDiscard.

## Log
- Read worker.md, brief, contract, late notes LN1 to LN168 (condensed; full: LN30, LN44, LN55, LN111, LN113, LN140, LN141, LN159, LN166, LN167).
- Read: contract, synthesis 8.2 and 12.2, skeleton, family.ts, ops/index.ts, kit.ts, work.ts, words.ts, value.ts, standing.ts, counts.ts, port.ts, fake-port.ts, client table.tsx opLine.
- Design (as building):
  - mendWalls: mends standing walls (right/next/all) now; a mend while a Fold stands strikes the Fold's who (the Fold's words: "every wall hits ... for the health it gains"); Rampart's guards honoured on these mends too.
  - Raise a Course: mendWalls(all, M) at its own tier, not "own" (words say a number; forge raises it). Decision.
  - rebuild: puts a slot (laid false, built null) in the next free block; the Work builds it there as if laid (fresh fire, Fold strike). Free = no slot covers it, not rimed. fromDiscard (real) moves the card to exhausted.
  - refire: w.extra[b] += 1 for each wall slot to its right (laid this Work or standing).
  - guardFrom: Guard = health of the standing wall with the largest block.
  - unbatter: fire no-op; unbattered(c,data,at) true when a Gatepost stands left of block at (P-rules calls it in index.ts strikeWalls).
- Cross-part: work.ts nextEmpty emits "nothing" for Rebuild exactly when its next block is free (its success case); P-roads/integrator should skip `rebuild` there.
- Built: mason.ts (10 new kinds), ops/walls.ts (5 ops + fromDiscard + unbattered + frontWall), client/ops/walls.tsx (5 lines), test/pool/mason.test.ts (28 tests: 27 pass, 1 fails by design on work.ts nextEmpty).
- Numbers: Buttress and Raise a Course 2M (draft M), theory: their block competes with a wall, which under the Fold lifts every wall by its count. Census to test.
- Rebuild respects rime; words say "if it is empty and not frozen".
- Cycle: walls.ts wrote SCALES.wall and FOE_HP out typed (as stones/edges/dig/counts do); test holds them equal.
- Lane is mid-edit (noise module, work.ts tsc errors are neighbours'); no whole-run measure taken here: the integrator's on the joined pool.
- Late notes re-read: LN1 to LN168, nothing new.
- Report written: run/results/A3/r1/p1/author-5-p-mason.md. Late notes read before finishing: 144 rows, LN1 to LN168, none new.
