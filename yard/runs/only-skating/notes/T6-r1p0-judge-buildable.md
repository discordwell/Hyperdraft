# T6 r1 p0 judge-buildable: notes

Lens: can it be built in this engine and proved by its checks.

- Start. Late notes read: LN257 to LN274, LN281 to LN283. LN281 is placed at T6 (the knights on a picture every run sees, none of the named cues).
- Lane: the graphics lane of only-skating. Three drafts: draft-1 (Arc Haze, direction A), draft-2 (ink and a hot rose, direction B), draft-codex (Counterlight).
- Read all three reports, documents and sibling notes. Opened every composed screen at both sizes (draft-1: 10 screens + 4 scenes; draft-2: 10 + its two panels; draft-codex: 10 + the paintings' contact sheet).
- By eye: draft-1 is the finish the owner asked for and reads as a game, but every screen is one blue. draft-2 has the strongest figures and the only screens with separate hues; its code-drawn places are plainer than its own painted panels. draft-codex is grey, one foe a fight, flat-panel controls, and its brute is a known film giant's twin (green, black hair, torn shorts).
- Engine read: shell game.ts (StageTable.backdrop is one picture or one SVG drawing; stage tokens keyline/flash/rim; CardSlots cost/rarity/band/frame; DefeatLook ink/split/stone/fade/stays; views.run and views.fight are the game's own), tools/art/check/rules.ts (vibrancy floor = picked cast's mean strong colour less two standard errors; chroma must stay in the references' p10 to p90; screens and outline lines are the picked style's own least).
- Late notes re-read at this append: 21 rows, unchanged.
- Ran `pnpm yard art check` on each draft's finals, screens and scenes (outputs in scratch, check.*.txt). draft-1 and draft-2 finals: undecided, nothing failed. draft-codex raw and matte: FAIL (3 names the check cannot place, no plates, no manifest, no final/).
- Ran the check's measure.py on each cast by kind (scratch cast.py, cast.txt). Floor each would record (mean strong colour less two standard errors): draft-1 5.0%, draft-2 18.1%, draft-codex 4.3%. Kinds other than the hero, each weighed once: draft-1 strong 3.9% chroma 6.3 (under its own floor, under the references' lower chroma edge the check prints); draft-2 26.2% and 19.4; draft-codex 5.9% and 6.9.
- Ran screen.py on all 30 screens (scratch screens.txt). Least outline median: draft-1 21.2, draft-2 47.5, draft-codex 20.8. draft-2's document says at most 4.2% of an edge under 10; screen.py reads 7.0% for the third figure of 5-the-home at 2560.
- Engine facts checked in the lane: finals.py only crops, resizes and pastes (no tone step: draft-2's key plate has no home); finals stand every pose's lowest pixel on the baseline (no painted pose stands in the air); StageFigure has no overlay (no crack drawn on a moving board); one chip ink (no rose or violet chip edge); plate carries no name; hand.ts lays a straight row of whole cards down to 80 px; parsePosePlan throws on draft-2's poses.json (hyphenated names), reads draft-1's; MapFacts holds taken, passed, next, no closed road and no lifted stop.
- Card widths in the comps at 1024 wide: draft-1 140, draft-2 100, draft-codex 63; the shell's card is 152 and never whole under 80.
- Ranking through the lens: draft-2, draft-1, draft-codex. Close between the first two.
- Asks: none filed. Each depends on the pick; the report lists them for the synthesis.
- Late notes re-read at this append: 21 rows, unchanged.
- Correction: draft-codex's cards at 1024 wide measure 84 px (pixel run), not 63; the line is out of the report. Stops at 1024 wide: draft-2 about 40 px (zine.py r = 40u), draft-codex about 20 px.
- Report written: results/T6/r1/p0/judge-buildable.md.
- Late notes re-read before finishing: 21 rows (LN257 to LN274, LN281 to LN283), unchanged since the start. Done.
