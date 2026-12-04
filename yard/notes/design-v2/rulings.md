# Encounter v2: the maintainer's rulings (2026-12-04)

The design run answered the owner's words of 2026-12-04 (`docs/yard/BRIEF.md` 5.4) with a model (`encounter-v2.md`), a screen (`ui-v2.md`, mocks in `art-runs/yard-noir/review/ui-v2/final/`, shown to the owner at https://app.paradev.com/page/harrow-combat-screen-the-redraw-a6gm63) and an audit (`audit.md`). I read the audit and the model's rules and looked at the mocks.

**Ruling: build it.** The model is `encounter-v2.md` as written, corrected by `audit.md` where the two disagree, and the screen is `ui-v2.md`. The build follows `audit.md` section 5. If the owner reacts to the mocks, his words come first and the build bends.

The audit's eight open decisions, each as it recommends:

1. Rule 155 is one sentence: an intent shows its action as a glyph and a number, an arrival shows who and how many, and an action that would do nothing now shows its glyph dashed with 0.
2. The landlady stands in the doorway at the left edge. A waiting figure is dark with a rim that lights when its tell shows. Sal stands behind the desk.
3. The wine cellar's *Find the bottle* asks for 3, not the 2 of the owner's example in BRIEF 1.4, because the owner said of that example on 2026-12-04: "it's way too easy to just blitz through resolving fights, like if you just resolve it in a couple turns". Measured: at 2 the case closes in a median of 2 turns and in one turn 11% of the time; at 3, a median of 3 and 4%. Marked in the code with a dated comment that names both sentences.
4. A ninth pose is painted, `char.augie.force`, for boot steps on objects; the jab stays for steps on a person.
5. The fist is drawn only once the last wave is in, lit. No dim state.
6. The four missing drawings (the aim preview with its "again" glyph, the two-way step, the rival meter, the cast's faces on plates) get one design pass at the start of the screen work.
7. Lint 14 carries the exception for a case whose own mechanism is its pressure (the owner, 1.4: "Sometimes no new enemies arrive"), used in no Act 1 case until the tiers are measured.
8. Rule 180 is built as written (a cleared room brings the next wave at once). The fallback (the wave comes at the end of the enemy turn) is taken only if more than a quarter of the expert's turns end with exactly one enemy left standing.

Everything the audit lists as accepted stands.

**Also in this build, from the owner's other words of 2026-12-04:** drinking's third design (BRIEF 5.3) and the rulings in `../act1-rulings.md` (the expert as the baseline, ordinary fights as a spread, elites as chosen risk, the build that leaves Act 1). Where `act1-rulings.md` speaks of Heat, Stalling, "Defeat all" ways or the Reeling knob, this file and the model replace it.

**Order.** The core rules first and alone (audit 5.1: subtract, waves and the way through, beats, staging data and the observation's types, the bible text), on a branch that holds the bots run's work. Then, in parallel: the content rewritten case by case with drinking's rebuild; the screen; the art. Then the simulated players learn the model, the act is measured with the expert first, and the retuning in `act1-rulings.md` starts from there.
