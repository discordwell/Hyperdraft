# T4 r1 p0 unit-6-map notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T4). Paths: content/fights.ts, content/map.ts, test/map.test.ts.
- Late notes read at start: LN6..LN40.
- Read: architect report, synthesis 8 and 10.6, story 6.1-6.3 and 7.1, bible/story.ts act 1, core content.ts MapRules, run/map.ts, map-made check, stub-map plan + tests.
- Decisions: Unknown kind id `odd` (core reserves `unknown` = UNKNOWN_STOP; stub-map uses odd). Hiders as case `mech.pen.hides: [enemy ids]` (coat rack, crates) with `hidersOf`; pen reads thing data today -> report. Scenes derived from story.ts (call row 0, home 1, shut-out 2, mid 5, late 9); mid/late cases' opening null (said by the row scene). PEOPLE exported from map.ts for the pack's people table. T3-map-rules (2) as it.fails.
- Late notes re-read before writing: LN6..LN40, no new rows.
- Wrote content/fights.ts (25 pieces from PIECES, CASES/FLAGS/LOOSE/OWN_ROWS/FOLLOWS/COLD_OPENS/BOSS/HARD/hidersOf/HOST), content/map.ts (PLAN, SCENES, PEOPLE), test/map.test.ts (19 pass + 1 it.fails for T3-map-rules (2)), on the harness scaffold base so it reads this unit alone.
- map-made check run directly on scaffold+plan: pass, 500 maps, 0 faults; kinds 86-100%. Smoke run in the text game (scratch smoke.txt): scenes print at rows 1,2,3,6; map words right.
- Planted hard from 2 and counts least 0: test catches both. Restored.
- belongs.py flags the core hero speaker literal "augie": one constant HOST, ask T4-hero-speaker filed to harness. entries.py exit 0.
- Pack (unit 5) wires CASES, FLAGS, PLAN but `people: {}`: integrator must add `indexById(PEOPLE)` from map.ts, or scene speakers print as ids.
- Late notes re-read: LN6..LN40, no new rows.
- Gate in lane: content.map-made pass (500) on the real pack. Report written: run/results/T4/r1/p0/unit-6-map.md.
- Seen: unit 5's game.soak fails under vitest at upgrade:11 (Read stop); same run in plain node passes the fold check: not the map's data; left to integrator.
- Late notes re-read at finish: LN6..LN40, no new rows.
