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
