# T4 r1 p0 unit-2-course: notes

- Started 2026-12-09. Lane: yard-trunk-lanes/gameplay. Late notes read: LN1..LN24 (LN24 beyond brief's list).
- Paths (architect unit 2): mechanics/course/{index,port,data,words,forge,value}.ts, test/course.test.ts,
  test/course-check.test.ts, test/helpers/course-fixture.ts.
- Read: architect report, X4 contract, X4 check, X4b branch's contract page (value sizing, hub, cardText), synthesis 2, 3, 6, 16,
  sim.ts (shy, walls, rime, leaf), core turn/damage/zones/statuses/encounter.
- Unit 1 (work/row/tiers) still stubs at start; writing against contract.
- Wrote data.ts (parse + check + RowView + laidCards), port.ts, words.ts (cardText, tell, lines).
- Decision: shy bookkeeping follows sim.ts: `shied` holds every foe a set-down light has fallen on (front and non-night
  included, as sim's `f.shied`), so a second light shies nothing and a foe that came in under a standing light shies once;
  `shied` event only when hesitate returns true (stand-in returns false until X4b).
- Decision: rime from flags adds per hit landing in one enemy turn (sim's nextFrozen +=).
- Unit 1's work/row/tiers landed mid-way; switched to tiers.ts sizeAt, dropped my lightSet write (work.ts sets it).
- Wrote value.ts, forge.ts, index.ts, test/helpers/course-fixture.ts (self-contained; foes from sim names). tsc green.
  Smoke: pack fight plays; wall takes the back wolf's dark hit, flat, rest passes Guard. Scratch smoke file removed.
- course.test.ts 42 pass + 6 todo; course-check.test.ts 15 pass. Scratch Tier 0 deep (random, greedy; starter and all 20 kinds;
  every fixture fight but the Tor's) held every invariant; scratch removed.
- On the joined lane (pack wired by unit 4): course.check 0 faults, contractFaults 0, gate `mechanic.contract` pass; the lane's
  verdicts/T4.json removed as the brief says.
- Joined-lane vitest: 4 failures all in unit 4's game.test (core fold of an arriving foe's statuses, fight 20); traced with a
  scratch diag (removed): fights 1, 8, 15 fold clean. Not the course's.
- Report written: run/results/T4/r1/p0/unit-2-course.md. Late notes at finish: 24 rows. Done.
