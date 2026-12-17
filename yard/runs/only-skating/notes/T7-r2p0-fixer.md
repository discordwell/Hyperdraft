# T7 r2 p0 fixer notes

## Start
- Lane: graphics lane of only-skating (from `pnpm yard stage where T7`). Scratch made.
- Late notes read through LN404 (new since launch: LN404, mend client tests to trunk first).
- Client suite at 8dc80cc0c: 11 of 177 fail (beats 2, engine 3, looked 2, seen 1, words 3), as LN404 says.
  Causes: T5 moved bail/held/loot after the hit (ride.ts lineAfterHit); Hold keeps the line all their turn (s.holding, s.held gone);
  the stash's gods' offer stands only on the stash/board (hub.ts standsOn), not the first reward; gift words carry debtCost;
  seam heal differs regular/hard (SEAM_HEAL), no fight heals.
- Plan: 1) mend the 11 tests at cause; 2) worst-3/2 findings (fight's last step drawn, seams drawn, traits, wages glyph,
  gift tile words, owner's line hold, glyphs of non-Block cards, bail line/coin lag, Bailiff pop, said lines on merged tree,
  first-offer names, whistled end-turn, run-ending choice flag, chip sums); 3) worst-1s as time allows; 4) loops, handoff, sample, gate.

## LN404: the 11 tests (done, 80 of 80 in the five files; tsc client and client/test clean)
- beats.tsx: riders (bail, Hold, save, loot) read after the hit (`ridersOf` forward, `ridesHitBefore`): rules 10. Test: beats.test "lands the bail and the loot on the blow".
- hard.ts: "Less healing between acts" (rules 9, screen 12, first-timer 11). Test: words.test HARD (both).
- offer.tsx: gift tile draws the gift's own words at rest, the pack's debt sentence once in its tooltip; DEBT_PRICE gone (rules 4, 14; screen 1; first-timer 3). Test: looked.test "is said once on each gift".
- Tests moved to T5's rules: engine (mend 3, Hold keeps line, stash offer after card), seen (Hold keeps the line), words (planted Hold text), looked (stash frame).
- First-timer 1 (fight's last step not drawn): layout in Node is right (cut at 2.4 s after landing, probe-end in scratch). Cause not in cue table; needs a browser look.

## Findings taken so far (client, uncommitted)
- rules 2 / first-timer 2: traits said in the foe plate's tooltip and every hit chip's tooltip (table.tsx traitWords).
- rules 3: wages glyph + number (MECH_GLYPH, glyphs.tsx `wages`).
- rules 5: let-off hold = 1000 + 60 ms a letter of the owner's line (~4.2 s).
- rules 6 / first-timer 10: card glyph by what it does (table.tsx cardGlyph; new glyph `scout`).
- rules 11: Hold words say the line holds for the rest of their turn.
- rules 15 / screen 11: stash title without the cross.
- rules 17: hit glyphs wear a strike mark.
- rules 1: seams drawn from the step log (slice.tsx seamOf; views overPictures; seam frames `seam-<act>`); seam heal said on the act card, not as a rest.
- rules 12: ending pictures drawn when core gives them (endingPictures); content has none: ask.
- rules 13 / first-timer 9: band stays for the gods' answer after take/walk on (no jump); answer drawn.
- first-timer 4: stash people named on hover; gods' line names its speaker.
- first-timer 9: told said at the bail while owing; told/paid stay through their turn; paid hold 2.4 s.
- screen 2: line drawn lost from the bail cue; bar coin from the folded view.
- screen 3: foes that come in during the replay are laid out from their arrival (laidFoes).
- Asks filed: T7-seam-facts (harness), T7-act3-ending, T7-foe-words, T7-penance-sum, T7-ridden-forecast (gameplay).
- Regression tests: client/test/looked-r2.test.tsx (18), green. `pnpm gfx` running (log in scratch gfx-1.log).
- More: first-timer 7 (sticker off says how to end: land), 8 (an end that takes all health says she goes down), 11 (spot label, 720 words, just-in plate), 12 (reward "Fight won +15", removal at low coin), 14 (no text select in a fight), screen 4 (chips sized by the counts drawn), screen 5 (Nibs drawn as the brute), screen 7 (no landing marks while their turn replays).
- Handoff and stage sample written: run/results/T7/r2/p0/fixer-handoff/ (5 keys added: the seams' scenes and the chaser's bust).
- Waiting on the browser slot (last-train's looker holds it) for `pnpm gfx`; page checks running alone.
- Client suite (all but sweep-sample): 197 of 197 pass, 20 files. page.says-true passes (103052).
- The browser slot went from one last-train looker to another while my gfx and probe each waited; I stopped both and hold one slot (lock.ts --browser) to run them one at a time under its cover.
- page.every-card-renders passes (27347). Round tests 20 of 20 (looked-r2).
- Slot held at ~05:20. Probe of a fight's last landing on this build (run/results/T7/r2/p0/fixer-probe-win.log): the fight stays drawn about 3 s after the press, plates go 4, 3, 2, 1 as each Trooper falls, then "FIGHT WON +15". The playwright click itself returned only after 1.5 s under load, so a shot taken "100 ms after the click" was 1.6 s after the press: first-timer 1 is the driver's late return, not the page. Not reproduced.
- Map key: every party face of the act beside Fight when the key has a row (screen 10). `pnpm gfx` running under the held slot (gfx-2.log).
- `pnpm gfx` green in 1569 s (146 frames, 162 pictures, 0 failing; facts at five sizes ok; sweep-sample timed out once under load, passed alone).
- Screen checks alone on those facts: all pass but screen.glyphs, the same 75 on/off chips as r1 (winded 25, Bailiff gift chips 25, whistled/roped/grabbed/rattled/slowed 5 each): ask T7-onoff-count. `pnpm gfx:input` running.
- `pnpm gfx:input` green in 1735 s (43 passed, 15 skipped). Gate next, under the held slot.
- Gate (yard check --stage T7): every gate passes but screen.glyphs (T7-onoff-count); art.screens examined nothing (screens of an older build; the stage's end remakes them); words.cold-read-list advisory fails pending the cold read. Cold read next.
- Client suite 198 of 198. Cold read pass 1: 360 answers, 229 lines left (120 a run); pass 2 running. Report drafted at run/results/T7/r2/p0/fixer.md.
- Cold read done (3 passes, 798 answers on file); words.cold-read-list (advisory): 224 entries (111 cuts, 105 not cold, 8 by rule), copied to run/results/T7/r2/p0/fixer-cold-read-list.txt. Filed T7-part-words. Slot released.
- Finished: report at run/results/T7/r2/p0/fixer.md; late notes re-read (60 rows, none new since LN404).
