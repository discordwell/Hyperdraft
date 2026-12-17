# T7 r1 p1 fixer notes

- Started. Read worker.md, brief, late-notes (LN257..LN393, 56 rows), three looker reports, p0 fixer report.
- Lane: yard-trunk-lanes/only-skating/graphics, base df9abd44e with p0 fixer's uncommitted work (16 paths).
- 19:15Z Reboot at 19:11Z; tree checked: the 16 p0 paths plus my probe client/test/zz-probe.test.tsx (scratch probe, delete before finishing). Late notes reread: 56 rows (LN257..LN393), none added.
- Probe: a fight-ending 720 lays the let-off hold (1400 ms) before the cut, with nothing drawn. Fix plan: the slice's onCue sets a said line on debt cues (letOff, told, paid), the fight draws it with the shell's Captions; clear on turn/cut beats, onStep, onSettle.
## Plan (worst first)
1. Gods' line and debt tells drawn as captions (rules 1, first-timer 2, 7).
2. ATTACK/SKILL on offered cards (rules 2). 3. Part name cut (rules 3, screen 1). 4. Sticker "End turn" (rules 4).
5. Scene pictures draw their speakers (rules 5, screen 7, ft 9). 6. Stash scene order (rules 6, ft 11).
7. Intent tip title (ft 4). 8. Intent rising number (ft 5). 9. Debt words (ft 1, 6). 10. Just-in Bailiff intent (ft 10).
11. Click a no-target card (ft 3). Then worst 1s: aim ring, legend, map drawer, parts look-alike, stash stop, Bell chips, ending page, gods' answers, act seams, Pebble.
- 19:42Z Second reboot (19:36Z). No lane edits had been made; probe deleted. My brief forbids commits, so progress is kept here. Late notes: 56 rows, none added.
- Found: ft 5 (one foe's intent rises) is the pack's forecast: the hit part's byThen holds Ridden (closing) the foe will carry if the line rides; the others' hits come after the bail clears Ridden. Mend: the chip's tip says it.
- Found: intent chip titles are the glyph titles (shell IntentChipView): sack "Takes coin", jaw "Bite", burst "Blast", wheel "Wheels", bell "Bell" for both hit and penance. Mend: hits by want get glyphs titled "Hit"; wheel "Seize"; bell (penance) "Per trick".
- 21:00Z Third cut (20:53Z). Machine freezes under load: one heavy command at a time, 2 workers. shape.tsx edit landed (Said, Answer, Local.said/answer, Model.said?/answer?). Next: slice.tsx onCue/onStep, fight caption, sticker words.
- 21:10Z slice.tsx saidAt/answerOf/onCue/onSettle; fight.tsx SaidOver caption (saidRect in table.tsx, saidLine, GODS); sticker always 'End turn' + ride glyph, 'Fight over' while the last landing replays.
- 21:15Z fight.test sticker tests moved to End turn + ride glyph.
- 21:25Z intents: WANT hits -> sack_hit/broom_hit/bell_hit glyphs titled Hit; jaw/hammer/burst 'Hit', wheel 'Seize', bell 'Per trick', broom 'Polish'; byThenWords on hit tips; just-in foe tips JUST_IN + faint intent row (fight.tsx JUST_IN_LOOK).
- 21:35Z debt words: BAIL_OWING on a bailing end's tip while she owes (Sticker owes); debt chip says the card a hit costs; DEBT_PRICE on each gift's tip; keyword debt names the Bailiff.
- 21:40Z hand: PlayButton tip 'Play X / Drag it up onto the stage'; junk 'Nothing plays it'.
- 21:45Z aim: target plates ringed (AIMED_LOOK) with 'Press to play X on Y' tip.
- 21:55Z standins: scenePicture draws the scene's speakers (CAST_FIGURE, sceneSpeakers, figureAt); introZine draws Wheels behind the counter.
- 22:00Z views: Offered kindWord false; partNamePx fit (PART_TILE, DISPLAY_EM); Shop deck height leaves room for Ends your visit.
- 22:10Z Ending: act plate dark picture behind, Wheels's loss/line caption on a loss.
- 22:15Z views: Stash title on a map stash (prizeRelic); BandOffer says the gods' answer after a take (godsAnswer).
- 22:20Z grid: key's Fight shows a party face beside the star.
- 22:25Z standins: partPicture tinted and marked by its material word.
- 22:30Z Decided: act seams (a1-close, a2-open) and the home scene's order are content placement (content/map.ts, act files: gameplay/A1); asks to file: T7-act-seams, T7-home-order. Map drawer turning: shell Drawer at most 384 wide; ask T7-map-drawer. Next: tsc.
- 22:33Z tsc client: clean.
- 22:50Z wrote client/test/looked.test.tsx (17 tests). Running it alone.
- 23:05Z looked.test.tsx: 20/20 pass. Next: whole client suite, 2 workers.
- 23:15Z client suite: 20 files, 178 tests; 2 failures were mine (engine.test Local shape, seen.test fixture lacked byThen), fixed; both files pass. Next: art handoff (light), then pnpm gfx (heavy).
- 23:20Z running the gfx loop's parts one at a time (build, frames --workers 2, facts --workers 2); shell suite skipped: no shell file changed.
- 23:30Z build green. Running pnpm gfx --workers 2 with VITEST_MAX_WORKERS=1 in the background, log scratch gfx-1.log.
- 23:40Z asks filed: T7-home-order, T7-act-seams (gameplay); T7-map-drawer, T7-clip-in-tile, T7-button-face, T7-front-pages (harness).
- 23:50Z report drafted (placeholders LOOPS, LATE, OPEN). Waiting on gfx-1.
- 00:15Z Late notes reread: 59 rows (LN396, LN397, LN398 added, placed A6, F3, A6: not mine). late.json in scratch.
- 00:20Z pnpm gfx green in 204 s (136 frames, 152 pictures, 0 failing; facts green). Next: gfx:input.
- 00:22Z gfx:input running in background (log scratch input-1.log).
- 00:30Z Found: arrivedStyle sets opacity 1 once a figure stands, so the faint just-in intent never showed; replaced by a waiting mark (WAITS_CHIP, glyph waits) first in a just-in foe's intent; JUST_IN_LOOK removed; test updated. This edit came after gfx:input's build began: loops to run again at the end.
- 00:55Z gfx:input green in 1023 s on a build made after the WAITS_CHIP edit (dist 18:27 local, edit 18:25; the bundle holds the chip's words): 42 pass, 15 skipped, stage contract passes. Running pnpm gfx again on the final client (gfx-2.log).
- 01:05Z stage sample written to run/results/T7/r1/p1/stage-sample.json: equal to p0's (beats and layout unchanged). gfx-2 waits for another game's browser slot.
- 01:40Z result JSON drafted (written to the result path; to be rewritten at the end).
- 01:50Z gfx-2 still waits for last-train's input loop (55 min). Running the gate now on gfx-1's facts (gate-1.log).
- 02:15Z gate-1 running 25 min (past page.credits-shown; page sweeps slow); gfx-2 still waits for last-train's input loop (78 min).
- 02:40Z gate-1: page.every-card-renders, page.says-true, page.credits-shown, content.card-words, research lists, screen.resize-sweep pass; every screen.* check refused stale facts (gfx-1 predates WAITS_CHIP); art.screens examines nothing under yard check (as at p0). Waiting for gfx-2.
- gfx-2 still waits on last-train's gfx:input (1 h 41 min running).
- gfx-2: client-tests lane failed: fight.test 'draws only glyphs the look draws' knew GLYPHS and faces, not the shell names glyphs.tsx MORE draws (waits); test now reads the look's glyph table.
- gfx-2: frames 136/152 0 failing, facts green (774 s), shell tests pass; only the client-tests lane failed (the glyph test, fixed since). Running the screen checks one by one on gfx-2's facts.
- screen checks on gfx-2's facts (the final client build): every gate passes but screen.glyphs (75 on/off chips, ask T7-onoff-count, as at p0); advisories covered and words-at-rest pass. Next: the client suite alone.
- client suite 2: 177/178; sweep-sample timed out (332 s over 300) under load: running it alone.
- sweep-sample alone: pass in 214 s. Client suite 178/178.
- Result JSON written and checked against the schema. Done.
