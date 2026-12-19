# A4 r3 p0 fixer: notes

- 2026-12-19: started. Lane `yard/games/delve` in the gameplay lane checkout. Scratch: the seat's scratch folder.
- Read worker.md, the brief, the integrator's r3 report, the r2 fixer's report. Late notes: 246 rows at first read (last LN491).
- Lane head 038c650f6 (integrator's last), tree clean. Gate at that head: every gate passes but content.act-seams (owner, A4-seam-scenes).
- Faults found reading round 3 against its judges (to mend, each with a test):
  - F1 (LN443, LN481): `content/kit.ts` KIT_DOES.song says "no miners come to his fight"; his fight opens with KING.rankAtStart (2) Hall Miners whatever the kit. The horn only stops the call.
  - F2 (LN469 page words; L102): `client/event.ts` shortOf guesses the reason from the price's words. A gamble with no price that may cost health (the tin, the seam, the well's coins, Marl's arrow) at low health greys with "Nothing is left to find."; a gold price whose keepsake is gone says "You have N gold."
  - F3 (LN449, LN450): the discard pile's tooltip (`client/fight.tsx`) says "Cards laid and Worked". The r2 words test reads keywords and glyph titles only.
- F2 mended: `mechanics/course/events.ts` `shortfall` (canTake reads it), `client/event.ts` shortOf reads it. Test: `client/test/between.test.tsx` "says truly why a choice it cannot take stands greyed..." fails at head on 6 cases (seam/well/camp at 5 and 8 health, cups' 80 bet with every keepsake held), passes after.
- F3 mended: discard pile line "Cards the Work fired, and the rest of the hand at the end of the turn." Test: `client/test/tips.test.tsx` "says 'work' for the Work alone (LN449)" reads every scripted frame's words, tips and labels; fails at head on the discard line only.
- F1 mended: KIT_DOES.song "Nobody answers the King's call: no more miners join his fight." Test: `test/kit.test.ts` "promise 17: the horn's words: ..." fails at head on the words; the engine half (rank stands, none joins) holds.
- F4 found and mended (LN444, LN468): `mechanics/course/counts.ts` throwDownTo, the lights count's `set` (the harness's count probes), never took a Lamp Niche wall's light: set to 0 left the lamped walls lit. Now the light goes dark and the wall stands. Test: `test/pool/lights-lit.test.ts` "taking the lights away darkens a wall's Lamp Niche light..." fails at head (2 lit), passes after.
- Checked and holding: LN466 (core enemyArrived, census), LN444 count (litAlways, lamp walls in lightsLit), LN465 census, LN464 (no offer reads the deck), LN469 pool (3 choices with Walk on, priced or a gamble), LN470 (no "of 4" in client/stats/bar), LN439 (event cards by offerTier).
- Runs at the working tree (head 038c650f6 + my edits): client suite 28 files, 603 pass, 1 expected fail; games/delve/test 65 files, 1365 pass, 5 expected fail; tsc clean (delve, client, client/test). Checks: engine.player-text-words pass (825), story.no-text-says-no-effect pass (1636), content.owner-numbers pass, story.pieces-read-as-intended pass (121). Count bands running (the lights set changed).
- Left, not mended: client/table.tsx `rowLights` reads light cards laid, so a dark foe's tip does not say a Lamp Niche beside a wall will light it (an omission, not a false line; the mend reads the preview's after-state).
- F5 mended (was "left" above; LN444, LN468): `mechanics/course/forecast.ts` Preview.lit (lightsLit after each fire), `client/turn.tsx` + `shape.tsx` CourseTurn.lit, `client/table.tsx` lightFired and rowLights read it (they read laid/fired cards with the op `light`). Test: `client/test/lights-lit.test.tsx` "a dark foe's mark says the light on the course lights it..." fails on head's table.tsx (rowLights false), passes after. fight/rendered/preview/later-fires/face-dig pass.
- Count bands at the tree after F4: content.count-twice pass; content.counts-explained fails on noise.toward alone (as at the integrator's gate; A6, LN463).

## Final runs (after F1 to F5)

- Client suite: 28 files, 604 passed, 1 expected fail, exit 0.
- Game suite (games/delve/test): 65 files, 1365 passed, 5 expected fail, 2 todo, exit 0.
- late-notes.md read again at the end: 246 rows, last LN491, none new. LN490's title budget is the integrator's (facts.tsx budgets.title 31, in the lane).
- Report written: run/results/A4/r3/p0/fixer.md. StructuredOutput next.
