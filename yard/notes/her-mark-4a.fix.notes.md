# Her Mark 4a: the fixes from the look (notes)

Run: 2026-12-09, worktree `yard-story` from c01b0d68. Task: fix what `her-mark-4a-look.md` found, merge the trunk, the
loops, push, then the play build.

## Log
- started: read worker.md, the look's report and log, the integrator's report, the split.
- Merged origin/yard-trunk first (352594bb, the X4c and HF harness units): 3 conflicts, each both sides kept
  (waves.ts: LAST_WAVE_AGAIN and runCleared; ops.ts: mend and tip; protocol text.ts: the elite word and the tip tag).
  The trunk did not re-record the trace.
- Fixes (each with its regression; the plant runs noted):
  - 1 Act 1's close: story v3 C1's 41 words in act1.ts (all three forms) and the bible's 11.5; seams.test.ts holds
    every form to them. The openings stay (C1's, with Dot staged).
  - 4 tip mark: on paper a spot fact is a chip (spot fill, on-spot glyph, ink ring) on the lead card, pin tag and
    station tag; the band's reward marks get --cut (unset: no cuts drawn, the blob). band.spec measures contrast >= 3
    and the cuts.
  - 5 tip label: core tipPays = run.tip ?? tipLead, for the PartView and the op's text. tip.test.ts (plant: fails).
  - 6 Rest: the beat holds 1200 + words x 250 ms (store restHold), a press skips. rest-tile.test.ts (plant: fails).
  - 7 shut reasons: core "No day off until you have followed a lead after the cold open"; day 1's four shut places
    "Day 1 is the act's cold open. Follow it first."; the client's reasons end with a stop.
  - 8 heal bar: the track shrinks (flex 0 1 220px, min 48), the act name and days never wrap. run-screens.spec at 1024.
  - 9 receipt: keeps the optional step that filled (earlier, or by the closing step) and its marks. receipt-optional.test.
  - 10 chalk: DayPassage.chalk "cage"; the office draws a chalk cage in code on Act 1 day 9 (stand-in
    office/prop/chalk_cage for the art run). hub.spec.
  - 11 plainLine drops a cutscene line's [panel.key] (live region and LOG). flags.test.
  - 12 the cold open's card shows its hint disc and one day pip. seam.test.
  - nit: Scenes buttons "Watch again: the end/start of act N". seam.test.
