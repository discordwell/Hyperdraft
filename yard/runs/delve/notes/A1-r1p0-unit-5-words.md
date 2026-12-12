# A1 r1 p0 unit-5-words notes

- 2026-12-12 start. Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-5-words. Late notes read: 136 rows (LN1..LN150). Mine (architect's unit 5): LN38 hesitates, LN40 health/foeNumbers/notesOnIntent/storyStarts, LN120 hits/statusEnds, LN122 opening; ask T7-variant-titles. Paths: games/delve/content/words.ts, games/delve/variants/*.ts titles.
- Wrote content/words.ts: hesitates, health, foeNumbers twins, notesOnIntent, storyStarts "when the first act ends" (to check against unit 6's map scenes: synthesis 12.1 says row 3's middle-band scene plays on every path), hits reached, statusEnds ends, opening "Take one before they reach your door:".
- Known test that pins old words: test/probes-r2.test.ts:139 ("off your HP"). Text game prints no intro, so "they" in opening has no referent there (shell's intro gives it).
- Variants retitled: as-decided "Standard" ("The game with nothing changed."), ring-and-a-half "Louder Spikes" ("A spike makes one and a half noise wherever it would make one."). Names (files, ?variant=) unchanged.
- test/words.test.ts (10 tests, green): hit reached, Ravenous ends, loses its next move on the row, Health/health, lone foe unnumbered, Rise note from intent, noStoryYet, opening, variant titles not fork arm names (+ break). Old-vs-new evidence: scratch old-vs-new.txt (each line differs under the old words).
- Next: probes-r2.test.ts:139 pins "off your HP"; run the whole delve suite; client typecheck+suite read-only.
- storyStarts changed to "halfway through the first act": unit 6's map.ts SCENES puts act 1's first scene (a1.mid) on row 3 of 6; words.test.ts holds the claim to the map (min act-1 scene row == rows/2).
- probes-r2.test.ts walls hit -> reached form (green). probes-r3.test.ts:176 foe hit -> "is hit for 16 and it takes 16" (test red for unit 6's first choice/seed, not words).
- Asks filed to harness: A1-foe-hit-words, A1-forecast-words, A1-story-command, A1-text-intro. T7-variant-titles answered.
- Delve fast suite: 36 fails, none on my words (first choice, forge, noise count, rules, examples: other units' WIP). Client suite: art manifest (A1-page-art) and first-choice fallout. player-text-words pass; mechanic.contract fails on course forecast at:-1 (course unit WIP).
- Late notes re-read: 136 rows, none new.
