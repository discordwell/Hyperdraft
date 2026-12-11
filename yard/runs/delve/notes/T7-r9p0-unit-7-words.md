# T7 r9 p0: unit-7-words, notes

Lane: yard-trunk-lanes/words (head 36e952401). Paths: games/delve/client/index.tsx, client/intro.ts,
client/test/words.test.tsx. Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-7-words.

- Read worker.md, the brief, the architect's report, late notes LN1 to LN111 (no rows past LN111).
- Read story synthesis sections 1, 3 to 5 and 8, bible a1.intro and a1.call, WORDS.md, VOICE.md, the shell's Intro type,
  screen.intro-pictured and screen.intro-read, every card's text at the starter tier.
- Plan: intro = three screens on INTRO_PANELS; screen 3 drops "the big rock gets up" (the picture shows the crag out of its
  hole) so it holds two lines and keeps the bridge to the first fight ("his things ... toward your door").
- Keywords: drop "the Fell" and "built thing" (no card says them now); add "meadow", "beside the course", "Cairn"; tier
  line from TIER_NAMES. Not "worked edge" or "King's Folk": no card text says either, and keywords show only in card text.
- Wrote intro.ts (three screens on INTRO_PANELS), index.tsx's words (tier line off TIER_NAMES and tierName; keywords
  "meadow", "beside the course", "Cairn" in; "the Fell", "built thing" out; plate line reworded), test/words.test.tsx.
- words.test: 8 of 9 green. Red: "draws the art run's picture where it is built": art.tsx still serves the print's finals,
  so panel/intro_meadow (built in final/voxel) reads null. The look unit's FINALS closes it.
- Proved the keyword test fails on r7's keywords ("built thing", "the Fell" never shown) with a scratch script.
- tsc clean on index.tsx, intro.ts (client project) and words.test.tsx (test project).
