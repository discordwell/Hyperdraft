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

## After the core build (2026-12-04, later)

The core build (`yard-core2`, head 00f0fdbf; its check is `../core2-check.md` there) built the model and an independent check held it to the owner's sentences. It left these for the maintainer:

9. **Ruling 8's gate is dropped.** The expert ends 81% of ordinary turns with one enemy standing, but a scripted player scores 44% whether it holds the last enemy up or kills everything it can, and a holder had the kill in hand on 3% of its turn ends. The share measures how cases stage enemies, not a habit worth a rule. Rule 180 stays as built. Keep the measure "lethal left standing at the end of a turn" in the fight tool and look again if it passes 15%.
10. **Spends do not die on a kill.** Spends were lost on 25% of elite turns and 44% of boss turns, when the open beat had only its Defeat step left. Rule: symbols that no open step takes are held and placed when the next beat opens (they are lost only when the case has no later step that takes them). The owner: "defeat the elite and also resolve the symbols"; the order is the player's.
11. **Every fight can end, with no clock.** Five stalemates are open, all a deck that cannot progress and cannot lose (a spend limit of 0 or 1 from Night Shift with Rainy Day Fund in a case with no enemies; decks with no Attack in a Defeat-only beat). A player who chooses to linger gains nothing, which is fine; a player who cannot finish is a defect. Fix at the cause: the spend limit is never below 1 and one spend always makes progress (the Floor), and no beat asks only for a kill from a deck that may hold no Attack (rule 10 above already lets its symbols run ahead; the Defeat itself needs a way for a deck with no Attack, case by case, or a starter Attack that cannot leave the deck). The `it.fails` marks in `stalemate.test.ts` come off.
12. ***Talk terms*, or put Sal down.** A step that names a person fills only while that person is there, or has a second way. Applies to *Talk Stanley out* and every talk step in the cases still to be written.
13. **Nothing grows the player without bound inside a fight.** Per-kill relics (Lead Pipe, Prize Belt) fed by an elite's returning wave reach Grit 17 by turn 12. Each gets a cap or a once-a-turn limit in its words, and the standing constraint becomes: no card or relic heals or grows the player by the turn or by the kill without limit inside an encounter.
14. **At most one wave comes in on a turn**, in the engine and not only in the lint: on Hard with a soured lead the later wave waits a turn, and the tell names exactly who comes.
15. The text game's "Together, in any order:" header ends where its beat ends.
