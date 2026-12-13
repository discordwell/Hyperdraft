# A3 r1 p1 author-2-p-rules (P-rules): notes

- Start. Lane yard-trunk-lanes/gameplay at f364e58e6 (contract's skeleton uncommitted; other parts write beside me).
  Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p1/author-2-p-rules. Late notes read: LN1..LN168 (144 rows).
- Read: brief, worker.md, contract.md, skeleton.ts (P-rules paths and builds), synthesis 0-3, 6, 7, 9-17.
- 16:05 UTC built: starter.ts rarity starter (LN77); content/index.ts economy (caps 2, 9 as MAX_SAFE_INTEGER; offers,
  rarePity, upgraded by act, fence 3/2, eliteRelicOffer 1) and tuning drawPerFound = DRAW_PER_FOUND (4, course/index.ts);
  map.ts BENCH cairn/wall/lamp (+ map.test.ts); course/index.ts: foundDraw (B12) in draw, keepsake points (seam,
  fightStart, turnStart, firstHand, draw, close, rime, foeHit, reveal via block=foe uid), cap 0 = no top in init,
  first hand deals counting spikes other than Fold/Temper as any card (LN98 under B3), close pays c.extra and carries
  run state's other fields, strikeWalls: Gatepost unbattered call, WallData.fall, WallData.bites via port.status;
  rules' words derived (stands, spike, count, temper-row, fold-strike copies, wall-flat) + new course.found-draw,
  course.forge-more. forge.ts: ForgeRun.free, freeOf, withFree, forgeStep (payWith prefers full-step metal), free raise
  capped at act's seam metal. Tests: test/pool/rules.test.ts 17 pass. LN98 test proven failing without its fix.
- Late notes re-read: 144 rows, last LN168 (no new rows).
- 16:20 UTC examples rewritten to the pool's rules (all 50 pass): Hone->Cairn/Read the Grain (stands, full-course,
  face-too-soft, face-covered, first-hand-shuffle), draw (3 found cards) + new found-draw, temper-row/set/forecast to B1
  (on block, no wait), fold-two to copies add, light-room to B3, noise-heard/act-count Light the Room on block.
  Tests fixed for the pool: probes-r4 R1 (starter kinds never offered), map (bench; harder way pays a relic), pack
  (widths from skeleton), ends (stall board rings 3: both Folds), runs LN100 (pinned to drawPerFound 0).
  players/decks.ts BEST_DECKS (10.3) + bestDeckReach/bestDeckFor (LN166 (2)). Joined P-neutral's row marks
  (rowTurnStart, saltedNow in rime, reachMeetsWalls in beforeBlock) and P-keepsakes' points (workEnd in turnEnd, snap and
  hit in port.ts, forge and past in forge.ts payWith). P-neutral wrote its own withFree/freeRaises (same `free` field).
  test/pool/rules.test.ts: 24 pass. Late notes: 144 rows, last LN168.
- 16:25 UTC examples forge-step and forge-free added (52 examples pass). Tests updated for the pool: pilot (forge order
  only where copies do not add), probes-r4 S30 (edge is a keyword; Temper lifts to its right; wall keyword words), pack
  (edgeNames; break test reads plants alone). rules.test.ts offers-as-rolled tests (27 pass). Checks pass in lane:
  content.owner-numbers, engine.player-text-words, content.map-made, engine.text-from-data, mechanic.contract.
  Still red in my files, not mine to mend: bible/rules.json sync + new entries (integrator), value.ts fractional tier
  RangeError (P-roads) in runs/pack/ends, dropped words Noon/Salt in two decided pool names (integrator).
- 16:35 UTC report written: results/A3/r1/p1/author-2-p-rules.md. Late notes at last read: 144 rows, last LN168.
