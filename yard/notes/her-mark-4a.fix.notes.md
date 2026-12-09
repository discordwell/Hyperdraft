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
- pnpm game at c858d82a: 3 reds: the two guarded (anchor "the-boss passes", harness story.test.ts:147) and the text
  digest: two runs' board text moved by rule 109's new reason (+11 chars, 4 times each), play identical. Sample
  re-recorded (commit after c858d82a). Content hash unchanged (aad4d23c), so the frames record (323 frames) stands.
- Not fixed, listed (no ruling lets this part change them):
  - 2 (ruled, split 10 and 12): Act 2 day 1's Rosa call and Last Call's "little black book"; Act 2's boss close
    (Dunne, the book sold back) against its closing (Hale); the Ball's subpoena for Mayor Hale; the old Act 2 painting
    under the act card. C3, C4, C6 and C8 clear them.
  - 3 "Gorski had City Hall by midnight. The Trust still had its paper." is story v3's panel.ledger line, word for word.
    Gorski comes with C4 (the Last Rally, day 10's handbill: STORY v3 5.2); the Trust is named before it by the paymaster's
    stamp and the Last Rally's close ("every one endorsed to the Ashworth Trust"). Right once the Act 2 wave lands; no
    rewording.
  - 4c no words tie a tipped elite to its tip: the documents give the tip no arrival line; the elite comes by its own
    channel. Adding one is new words. For the maintainer.
  - nit: Act 2's day 7 passage opens with the phone channel's own joint ("The telephone. A voice that gave no name:"),
    as v3's R8 row writes it; the earlier arrival on that channel prints the same joint. As written; for the maintainer.
- Trace check at 86b93247 (the first merge and the fixes): 101 items, 0 differ, identical (838 s, 2 workers).
- pnpm gfx at 86b93247 (port 4871, big-fluffy's final/B): unit tests 2 red, both mine and fixed in 86b93247 (the Rest
  replay test's 4 s window; a colour literal in the chalk cage), then 645 of 645; frames 760 pictures, the integrator's
  same 24 standing (12 ids); facts 361 frames x 5 sizes, 0 mismatches, 22 of 22 plants; drawn 20 of 20.
- pnpm gfx:input: the resize sweep's standing scry jump (4); the input specs straight: 226 passed, 3 skipped, 1 red,
  mine (the glyph check failed the heal, which has no cuts): fixed 9baeccf0. Plants in a browser: the band's --cut
  out and the paper chip out: both specs red (the coin's cut; the lead card's tip at 1.29:1); the old RunBar: the heal
  spec red (the act's name 35 px tall). Restored and rebuilt: band, run-screens and hub specs 25 of 25.
- The trunk moved (harness unit HG): merged at 29a7575a, one conflict (wiki cases.ts imports: LAST_WAVE_AGAIN and
  caseHint both kept). Content hash still aad4d23c. pnpm game there: only the two guarded reds; the text digest holds.
- story checks at 29a7575a (verdicts to the scratchpad): no-text-says-no-effect pass (gate, 4,184 strings); seams 8
  (the guarded reader's 6, C3's and C8's 2), as the integrator's.
- At 29a7575a (the HG merge): trace check 101 items, 0 differ, identical (629 s); pnpm gfx red on the standing 24
  frame pictures only (unit tests 645 green, facts 0 mismatches and 22 of 22 plants, drawn 20 of 20); gfx:input: the
  resize sweep's standing scry jump, then the input specs straight: 226 passed, 3 skipped, 1 red (resize.spec "a drag
  on a 5K window", frames 0..1 drawn at 1x, at load 40), passed alone 15 of 15.
- Pushed 14c3db30. Build from it: pnpm wiki:build (360 pages, 168 of 187 rules), client:build with big-fluffy's
  final/B (514 art files, save schema 13, content aad4d23c); copied to review/play-build-her-mark.new-14c3db30 with
  BUILT-FROM.txt, swapped in by two renames. No earlier play-build-her-mark existed: the empty folder made for the
  swap is the one kept in the scratchpad (play-build-her-mark.replaced). Browser lock released; no server left on 4871.
