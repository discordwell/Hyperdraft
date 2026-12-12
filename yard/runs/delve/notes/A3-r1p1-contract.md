# A3 r1 p1 contract: notes

- Start. Lane yard-trunk-lanes/gameplay at f364e58e6 with synthesis's uncommitted plan.ts. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p1/contract.
- Late notes read: LN1..LN167 (LN167 new since launch: rulings R1..R7, findings 1..16 for the building part).
- Read synthesis.md (the decided pool) and referee.md.
- Baseline in lane: tsc games/delve clean; vitest game project games/delve/test: 746 pass, 2 expected fail (10 s).
- Authors run in parallel (harness/shapes/author.js), so the dispatch must exist before them and shared files freeze.
- Design: op registry mechanics/course/ops/{family.ts,index.ts} + one family file per part; existing ops move into
  their family (edges: Temper; walls: Fold, topple; stones: Drive Home; counts: fedCount, hitPer; dig; lights; row).
  work/data/words/value/scales dispatch through the registry. Skeleton content/pool/skeleton.ts names every card,
  keepsake, status; part files content/pool/<part>.ts hold built kinds; kinds.ts merges. Pack holds built kinds only.
- Revised: work.test.ts (about 30 planted breaks) and value.test.ts plant exact source strings of work.ts/value.ts, so
  the existing roads' code stays where it is, owned by one part (P-roads). Only the new ops go through the registry;
  fedCount/rise/onCourse move to ops/counts.ts (call sites keep their text), dig() to ops/dig.ts (no planted string).
- types.ts written: PoolOp union (S1..S45), Count, StatusWord, PoolPort, card fields, CourseState beyond/kept,
  tuning temperCopies/foldCopies/drawPerFound, pool events.
- 09:26 dispatch wired (ops/family.ts, ops/index.ts, 9 family files with stubs; client/ops/*). tsc delve + client +
  client/test clean; delve suite 746 pass (unchanged); client suite 385 pass. Next: content skeleton.
- 09:40 skeleton written (content/pool/skeleton.ts: POOL 106 cards = 6 starter + 100 (39/40/21), KEEPSAKE_POOL 54,
  STATUS_POOL 5, ROAD_POOL 6, RUN_POOL, PARTS 12). Kinds split into content/pool/<part>.ts; kinds.ts joins in the old
  order. content/keepsakes/index.ts (empty) wired as relics; mechanics/course/keepsakes.ts hook points (no-op).
  course.test SECTION_3 and scales.test now hold the 22 built-before kinds only. Suite still 746. Late notes: 144 rows.
  Next: test/pool/contract.test.ts and each part's failing tests.
- 09:58 tests written: test/pool/contract.test.ts (16; 4 fail until built), kit.ts, and one file a part (77 fail by
  design, each "not built" or the unbuilt behaviour; 2 todo on asks A3-block-strip, A3-move-foe); client/test/
  pool-lines.test.tsx (passes). Whole delve suite: the 33 old files pass (761 pass). tsc clean on delve, client,
  client/test, tsconfig.test, harness, loops, sim, discover, players, protocol, client pkg, shell. Checks pass:
  mechanic.contract, engine.text-from-data, engine.promise-examples, content.owner-numbers, engine.player-text-words,
  content.map-made. content.name stays "delve-probe": replay refuses a run log whose game name differs (owner's runs).
- 10:05 report written: results/A3/r1/p1/contract.md. Late notes at last read: 144 rows, last LN168 (G2's). Next: StructuredOutput.
