# T4 r2 p0 unit-8-map notes

Lane: yard-trunk-lanes/harness (branch yard/beast/T4). Paths: content/fights.ts, content/map.ts, test/map.test.ts.
Scratch: yard-trunk-lanes/beast/scratch/T4/r2/p0/unit-8-map.

- Read worker.md, brief, architect report, late-notes (LN6..LN256, 109 rows).
- Base: round 1's map unit (unit-6-map) files; map.test passes at start (19 + 1 expected fail).
- Kept `odd` as the Unknown kind's id (round 1's decision: core reserves `unknown`, UNKNOWN_STOP; stub-map uses `odd`).
- Plan: fights.ts mech.pen -> mech.cage (CaseData); map.ts Rest = either(rest, study) weight 3, no page; spacing per 12.6;
  post worded Fight + call told once, both ported verbatim from yard/beast/T7 hunks; tests updated; it.fails -> passes.
- Asks to close (integrator): T7-post-word, T7-call-twice. Not mine: T5-walked-hard, T5-room-story, T7-tenant-moth,
  T7-room-lines, T7-act1-wall (A1/A2/A4's room content).
- Built fights.ts (mech.cage), map.ts (12.6, parked hunks verbatim), map.test.ts. 23 pass; 6 fail on round 1's map.ts.
- content.map-made pass (500 maps, 0 faults; stores 86%), content.board-ways pass (316 boards, 26 harder beside) in lane.
- Late notes re-read before finishing: still LN6..LN256, 109 rows. Report written: results/T4/r2/p0/unit-8-map.md.
