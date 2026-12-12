# A3 r1 p1 author-12-p-keepsakes (P-keepsakes) notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/A3/r1/p1/author-12-p-keepsakes
- Part paths: content/keepsakes/**, mechanics/course/keepsakes.ts, test/pool/keepsakes.test.ts
- Builds: the other 46 keepsakes as RelicDefs with words from data; each course hook point (atPoint)
- Read late notes LN1..LN168 at start (2026-12-12). Contract report read. Rows relevant to my part: LN167 (rulings for parts), L21, L28, B1.4-risk-relics, LN166 (fit again for new cards), LN34 words.
- My 46: core passives 9 (crock vest wedgebag gloves coldchisel glowglass saddle tooth coin), run hooks 5 waiting on asks (stick luckystone ledger ration scale), course hooks 32. Referee finding 11 (Mallet price) is mine; finding 16 (waits) partly.
- atPoint is called by P-rules (index/forge/row) and P-roads (work.ts); I fill atPoint and the keepsake defs.
- Design (10:05): KeepsakeCtx's es is not at hand in work.ts (the Work is pure over port) nor at the forge (game, run).
  So the ctx takes es | run | held. Effects with es at fightStart/turnStart/close/workEnd done inside atPoint.
  Core passives carry what core can: the 9 core ones + Hobnail Boots (encounterStart draw 1), Heavy Pack (drawPerTurn
  +2), Sun-Stone's Rise (encounterStart), Every Colour of Stone (statusApplied on cracks/shaken).
  Waiting (held out of the pack, named): stick (A1-bread), luckystone/ledger/ration/scale (A3-run-keepsakes), tongs and
  goodstone (the bench is core's prize stop: no relic hook; ask to file).
  Mallet's price (referee 11): its Cairn rings once at every Work while it stands.
  Pocket Mirror: every foe's move shows on each fight's first turn (once a fight, stateless; LN53's first-turn losses).
- 10:20 Built: mechanics/course/keepsakes.ts (KEEP, POINTS incl. new workEnd/fires/digs/past/hit/footing/foldFrom, CALLERS,
  atPoint, KEEPSAKE_WORDS), content/keepsakes/{index,core}.ts (41 mine in pack + P-noise's 8 joined, 7 WAITING),
  test/pool/keepsakes.test.ts 31 pass. P-rules already wired fightStart/seam/close/turnStart/rime/foeHit/reveal/draw;
  P-lode wired dig/digs with heldBy(r) (r.held not in WorkRules yet). Filed ask A3-bench-keepsakes (harness).
  Open joins: workEnd, hit, snap (index/port.ts P-rules), forge/past (forge.ts P-rules), workStart/fires/temper/face/
  foldFrom (work.ts/standing.ts P-roads), worked (edges.ts P-edge), footing (counts.ts P-counts), WorkRules.held (types.ts).
- 10:45 Added withHeld/heldInWork/keptData/keptRow/atWorkStart/openFace so each Work join is one line; Bellows in
  atWorkStart, Mason's Plumb and Stamp through keptData. Proved in scratch (join/): with the joins in index.ts turnEnd,
  forecast.ts and work.ts (scratch work-joins.patch) my 46 tests pass and the delve suite and client suite lose nothing.
  A/B in scratch: keepsakes in the pack fail 13 client tests (facts.tsx's scripted run presses skipCard where a reward
  offers a keepsake: "no skipCard is offered"); P-roads' client paths. probes-findings F8 asserts no relics (P-roads').
  Soak: 360 fights with all keepsakes held, random play, 0 errors. Late notes: still LN1..LN168.
- 10:55 Report written: results/A3/r1/p1/author-12-p-keepsakes.md. Tests 41/46 (5 wait on the Work joins). Late notes
  re-read: 144 rows, LN1..LN168. Joins not yet in the lane at this read.
