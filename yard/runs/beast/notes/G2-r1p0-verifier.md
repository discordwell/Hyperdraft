# G2 r1 p0 verifier notes

- Lane: graphics lane (from `pnpm yard stage where G2 --game beast`). Scratch: the seat's own scratch folder.
- Late notes read at start: LN6..LN416 (132 rows). Placed at G2: LN399, LN400, LN401, LN402. LN22, LN23, LN17, LN18, LN24, LN171, LN172 are also named in the brief.
- Copy of the lane at a66127700 in the seat's scratch (copy/). Baseline on the copy: both client tsc clean; suite 28 files, 408 of 408 pass (logs/suite-base.log).
- Shots read (shell gfx out, build b2df3db768cd): deck-run and deck-raised at 1440: the deck drawer covers the run bar's money (gold box x 1115, drawer from x 1056). screen.money-always-shown reads only the window bounds, so it passes. Finding candidate (LN294).
- Gate on the copy (records as they stand) running.
- Breaks batch 1: 47 breaks (scratch tools/mutants1.json), each against the client's whole suite (tools/mutate.py, results mutants/results.jsonl). Running.
- Gate on the copy (records as they stand, build b2df3db768cd): matches the integrator. Fails: screen.clipping 46 (all screen.name-cut: study-held 14, seam-1-2* 16, seam-2-3* 7, scene-a3-* 6, deck-raised 2, shop-act2 1), screen.glyphs 5 (Starstruck on marks), screen.installed-card-seen 85 (all on moment frames). Everything else passes. Verdicts: scratch logs/verdicts-base.json.
- Money under the deck drawer: deck-run and deck-raised at all five sizes, the run bar's money box lies under the drawer (e.g. 1440: gold x 1115, drawer from x 1056). The fight bar draws money left, so fight-deck shows it. screen.money-always-shown only reads window bounds. Finding (client) + check gap (harness).
- Boss's page pinned by the stair (screens.json Map; synthesis 489, 503) is drawn only at Act 3's gate; Acts 1 and 2 have none (run-1a, run-act2).
- Name probe on the copy's build (scratch tools/name-probe.ts, logs/name-probe.log), every frame and size of the 46 screen.name-cut faults: each name runs 1.05 to 1.67 px past its box (viewport px; up to 1.67 at 2560, about 1 design px), and the shell's fit reads none as cut (scrollWidth at most clientWidth + 1). The 46 are one class, ask T7-name-slack. No server left running.
- End card (ending-card, 1440x900): the one chalk mark the end card is for is cropped off the picture's top (art.tsx endCard draws it at plate y 130 to 226 and the panel slices from the foot); only its last few px show. Finding.
- Starstruck: content/index.ts statusCounts gives starstruck "none" (on or off), so screen.glyphs' 5 faults on marks are the check's reading; ask T7-onoff-starstruck.
- installed-card-seen: all 85 faults on moment frames (run-in and the -scare-light / -scare-lively frames); the -scare-off moment frames pass. Ask T7-moment-installed.
- Breaks so far (24 of batch 1): survivors behind-any-act (behind.ts: a walked-past stop matched to a same-named case of any act) and kept-line-long (views.tsx KEPT_LINE back to more words; the integrator's named test is the frames pass's word budget, not the suite). The rest killed. Batch 2 (19 breaks, tools/mutants2.json) queued after batch 1.
