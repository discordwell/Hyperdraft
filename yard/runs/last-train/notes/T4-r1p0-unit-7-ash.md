# T4 r1 p0 unit-7-ash notes

- Read worker.md, brief, architect report, late notes (LN209-LN225, LN275-LN290; 30 rows).
- Paths: lane `yard/games/last-train/mechanics/ash/index.ts`, `test/ash.test.ts`, `test/helpers/ash-fixture.ts`.
- Scratch: yard-trunk-lanes/last-train/scratch/T4/r1/p0/unit-7-ash
- Read: architect report, synthesis 3.6/5/6.2/12.2/12.4, core mechanic.ts, turn.ts order, zones, addJunk, loseHp,
  X4 fixture (cairn/echo), beast dare + dare-fixture (pattern), contract.check.ts probe, sim eval weights.
- Decisions so far: CARD_WORTH = starter mean Play (Headbutt 6 dmg x 0.6 + Brace 5 Block x 1)/2 = 4.3; value 0 at a
  won leaf; burn only Cinders not already exhausted; no `scales` on ash (union with train's); no canPlay.
- Late notes re-read at start: 30 rows, LN209-225, LN275-290.
- Built mechanics/ash/index.ts, test/helpers/ash-fixture.ts (stub train "hb:N", "throw:N", "fell"), test/ash.test.ts.
- 28 tests pass (~150 ms); contract check on the fixture passes in ~85 ms, so its two tests are not tagged sweep.
- Probe reach verified in scratch (probe-reach.ts): an ash that writes Heat only on its 3rd burn is caught (added as a test).
- Mechanic<AshState> is not assignable to Mechanic under exactOptionalPropertyTypes: fixture casts; pack will need to.
- Renamed rule id ash.train -> ash.apart (no title word in a key). belongs.py check clean. Late notes: still 30 rows.
- Report written: results/T4/r1/p0/unit-7-ash.md. Final late-notes read: 30 rows.
