# T7 r1 p0: unit-2-fight (the fight unit)

Paths: games/delve/client/{table,fight,course,gestures}.tsx, games/delve/client/test/fight.test.tsx (lane yard/).
Delivers sceneOf, Fight, fightKeys, gestures. Closes T5-course-screen-r3.

## Log
- start: read worker.md, brief, architect report, late notes LN1-LN35 (no rows after LN35).
- read: shape.tsx, recipe (notes/harness-X5.md), template fight/table/views, bench fixture, shell Card/Plate/IntentRow/drag/Tip, course words/types/forecast, packet 1-3 and 6-8, synthesis 2.
- probe (scratchpad fight/probe1.ts): fight 1 Wolves at the Fold, course 4 blocks on the Fell, face at block 4, two wolves (the second unread), 6 cards in hand, hand `cost` null, card text opens "Width 1." and runs to 40 words (Drystone Wall).
- facts: rules text is `data-words="rules"` and not counted at rest; card titles are "cards" words; budget 30 at rest.
- plan: layout = bar / stage (feet at stage bottom - 8) / plates / course row (blocks, laid cards, fire marks, Work at its far end) / hand band (piles, hand, undo).
- hand faces: a glyph line (width as width glyphs, tier, ops at tier) with the pack's sentence as the card's tooltip; 40-word texts do not fit a 96 px card.
- Guard: the shell's Plate shield says "Block" (BLOCK_TIP); I draw my own Guard shield with valueField.block and pass block 0 to Plate; ask to harness.
- wrote table.tsx (layout, sceneOf, plates/intents/marks, faces, fire marks, layFor, rowShown), gestures.tsx, course.tsx, fight.tsx (Fight, fightKeys), test/fight.test.tsx (15 tests, green). tsc clean on my files.
- scratch build (vite --outDir scratchpad/fight/dist) served on 4871; played fight 1 by mouse at 1024x768: drag lay, click-then-click lay, refused drop says "Lampstone is already on block 1", W works; 40 scripted fight frames at 1024x768 and 1440x900: no legal action without a control, nothing outside the window, words at rest 8 to 20 (drawer frame 25), smallest text 11 px.
- fixed after looking: starter cards drew "+" (core's upgraded = tier > 0); refusal line ran off the left edge; block controls under laid cards; told chips now wait for their figure.
- late notes re-read: LN1-LN35, none new.
- lit block goes dark once the turn's discards begin; night-thing and arrival words made plainer; removed unused liftKey.
- final: whole client tsc clean; 15 tests green; 40 fight frames x 3 window sizes clean by my script; server on 4871 stopped.
- asks: filed T7-plate-guard (harness); answered T5-course-screen-r3.
- report: run/results/T7/r1/p0/unit-2-fight.md. Late notes LN1-LN35, none new at the last read.
