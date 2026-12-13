# T4 r2 p0 unit-5-words notes

- Lane: yard-trunk-lanes/harness (stage where prints it). Paths: mechanics/cage/words.ts, mechanics/cage/scales.ts, test/words.test.ts, test/scales.test.ts.
- Scratch: yard-trunk-lanes/beast/scratch/T4/r2/p0/unit-5-words
- Late notes read at start: LN6..LN256 (109 rows).
- Read: architect report, types.ts, cards.ts, plan.ts, stubs, core mechanic.ts/render.ts/hand.ts, checks scales-said, look-alike, card-words, synthesis 2, 3, 4, 8, 9, 13.
- Design: cageCardText words each face from its ops (dare bet first, ops in order, floor+reader merged, "Used up.", Loud/Quiet last); core ops via core op text; bet via the risk module's cardOp.text.
- words.ts must not import index.ts (CAGE_RULES const read at index init: TDZ). ctx built inline from cageTuning + trophiesOf.
- Contract issue: plan scalesSaid "your bars" does not match Behind the Bars at tier 1 (75%: "three quarters of your bars"). Ask integrator for the pattern change.
- Late notes re-read at this append: unchanged (LN6..LN256).
- Built words.ts, scales.ts, words.test.ts (37), scales.test.ts (13): all pass. Rules (unit 2), port/data/index (unit 3), dare (unit 6) and the pack (unit 7) landed meanwhile; on the real pack scales-said, scales, card-words and look-alike pass (longest card 31 words: I Bet I Can with the dare's stakes).
- Filed ask T4-look-alike-fate (harness): look-alike reads no fate on beast (payload "" not listed; no "used up" in FATE).
- Late notes re-read at this append: unchanged (109 rows, LN6..LN256).
- Lines refined from a real fight on the pack: panicked says the Fright that went past; barsDown "You take down N bars."; thing lines say "of nerve N" (the pack's Words.health is "nerve left"); marks lower-cased after the colon. Rules: nerve falls on calm or burst; held door not offered when it would end the run.
- Whole beast folder: 289 pass, 4 fail, none in my files (mechanic.cleared = ask T4-cleared-stays; promises.test = unit 7's names; cards/value tests do not compile yet).
- Late notes re-read before the report: unchanged (109 rows).
