# G2 r1 p0 architect: notes

- 2026-12-17 start. Lane: graphics (lane folder printed by `pnpm yard stage where G2 --game beast`). Scratch made. No earlier notes.
- Read: worker.md, the brief, late notes (131 rows, LN6..LN416, S1-Q1, S1-Q2; G2's own: LN399-LN402), STATUS, G1 r2 pilot, T7 r11 premise, T7 verdicts (12-16: glyphs, hand-veiled, installed-card-seen red), delve's G2 architect (precedent: fixtures carried by state, parity.ts, peek), the screen list (15 lines of the reference table, all ours/changed).
- Baseline at bbff30ec5 (lane head): client tsc clean (both configs); client suite 297 of 297 in 22 files, 21 s. Logs in scratch (tsc-base.log, suite-base.log). Whole-game loop not run (integrator's).
- Open asks to graphics: A1-nine-crowd only.
- Contract written in the lane (client/): shape.tsx (Local/Model/Msg G2 fields, optional; Seam, KeptPlan, PastVideo, History, VIDEOS_KEPT, FRAME, tags, DRAWER, CONTROL and GLYPHS and ART additions), stubs fixtures.ts, raised.tsx, seam.ts, history.tsx; parity.ts whole; slice.tsx wired (seamAt/history/raised/video msgs, onStep seam/plans/history, kept, device); views.tsx (scenesNow takes the seam first; drawers videos/book); index.tsx drawer words; glyphs.tsx four placeholders. tsc clean on client, its tests, and fixtures.ts/parity.ts by a scratch config; suite 297/297.
- Decision: the fixture rides a run flag (ACTS_FIXTURE), not a state wrapper: BeastState is core's GameState, and ~100 test sites build it directly.
- Asks filed: G2-seed (harness), G2-seam-state, G2-ruth-flag, G2-book-lines, G2-boss-trophies (gameplay).
- Probe (scratch probe-flag.ts): a run made with the fixture's flag keeps it through 40 steps of the pack's own play, and the pack's observe shows it in `run.flags` without a fault. The flag design holds.
- Late notes read again: 131 rows, none new.
- Next: the report, then the result.
- Report written: run/results/G2/r1/p0/architect.md (seven units: fixtures, fight, run, rooms, history, frames, look). Late notes read before finishing: 131 rows, LN6 to LN416 with S1-Q1 and S1-Q2, none new since the start. No process left running; nothing committed.
