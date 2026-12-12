# A3 r1 p1 author-9-p-quarry (P-quarry): notes

- Start. Lane yard-trunk-lanes/gameplay at f364e58e6 plus the contract's uncommitted skeleton. Scratch:
  yard-trunk-lanes/delve/scratch/A3/r1/p1/author-9-p-quarry. Late notes read: LN1..LN168 (last LN168).
- My paths: content/pool/quarry.ts, content/statuses.ts, mechanics/course/ops/status.ts, client/ops/status.tsx,
  test/pool/quarry.test.ts. Build: quarry cards, the five statuses' table, S1..S8, the port's status verbs.
- 10:04 built: content/statuses.ts (Cracks own id overTime never; Undermined=exposed, Blinded=shaken, sparesFresh, notes
  from core RULE_FACTORS; STATUS_ID map), ops/status.ts (S1..S8 fire/words/worth/scales, riders onHit/onFall, tick carries
  through Fault Line, statusAtLeaf for value.ts to join, real port verbs over applyStatus/changeStacks/loseHp; Guard strip
  throws on ask A3-block-strip), content/pool/quarry.ts (10 cards), client/ops/status.tsx (lines; status glyph = its id).
  tsc: my files clean (work.ts errors are P-roads's mid-edit). quarry.test: 11 pass, 1 todo. Late notes re-read: no new
  rows past LN168. Next: card tests, real-engine tests, words, lines.
- 10:12 tests: quarry.test 37 pass, 1 todo (each card on a fake fight; words; table; real engine: Wedge's Cracks tick at
  the foe's turn start and stay; Split's tick credits the card; real port verbs; leaf; dry run). Regression held: a foe
  felled by Split the Stone's tick carried nothing through Fault Line (fall to no hit passes no rider) until tick calls
  the carriers. Fault Line's words now "When your Work fells" (a foe felled at its own turn start is outside the Work).
  Contract test: no quarry entry in any failure. client pool-lines passes. Whole delve suite: 132 failing, none mine
  (scales.test disagreements is P-roads's test, it knows only today's ops). Joins for the integrator: statusAtLeaf in
  value.ts `paid`; a `cracks` glyph in client/shape.tsx + glyphs.tsx and exposed/shaken retitled; P-lode's digWords into
  courseText for Plug Drill. Late notes: 144 rows, unchanged. Next: lane checks on words, report.
- 10:2x lane checks: engine.player-text-words pass, engine.text-from-data pass, content.card-words fails on Cave-In only
  (P-neutral). Report written: results/A3/r1/p1/author-9-p-quarry.md. Late notes at last read: 144 rows, last LN168.
