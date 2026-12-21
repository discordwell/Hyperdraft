# W1 r1 p1 looker-rules: notes

- Lane: the words lane of delve (from `pnpm yard stage where`). Scratch: from `pnpm yard stage scratch`.
- Read worker.md, brief, late-notes (255 rows, LN1..LN689). W1-placed: LN34. Judged by W1 lookers: LN449, LN670-672 (brief), LN481 (wiki says no count of four), LN370 (no story pages).

## 07:20 progress (late notes re-read: 255 rows, none new)
- Built the wiki into scratch (`pnpm wiki:build --game delve --out <scratch>/site/wiki`): 13 of 13 own checks ok, 313 pages.
- Findings so far (to verify/write up):
  1. `reaches` linked to Reach keyword (hits pass walls) in "the Work reaches it" (~64) and "noise reaches a multiple of 3" (~30): terms.ts reach forms ["reach","reaches"]. LN450/LN473/L103.
  2. Front page "Guard is this game's Block": Block links to t-block (a place on the course).
  3. Example pages: workshop notation `{PickA}@0`, `#1 on 1`, labels W1/WolfB/M/EelC, "Now " empty, "Now Your exhausted cards: Cairn" (false: Cairn stands; LN40), "Thaw" linked to rime.
  4. 44 cards drawn with one generic stand-in vignette the game never shows (client cardArt null -> window glyph); 92 of 201 pictures shared.
  5. Rule 9/10 + glossary: Fold counts walls but Folds (standing.ts foldCounted); rule says walls standing, Fold among them.
  6. Snap number (6) stated nowhere; enemy pages do not say snap or night thing.
  7. No page says what each place's noise wakes (SENDS: wolf / hounds / hall miners ...).
  8. Run layer: no page for 11 events (choices, prices, odds), Rest, Trader stock/prices, offer odds/tiers; L112 tier of offers absent.
  9. King's chips: Call the Rows shows only Rise 4 (drops 19x2 and the call); Call a Miner shows Hit 14 only.
  10. "scaler" (rule 9) and "step of the Cairns/walls" workshop words; rule 1 "Work fires" missing "The".
  11. "Flags" page name, "Set by"; horn/bucket entries do not say what they change.
  12. Minor: People page with no picture lists animals; Keld and "first morning" unexplained; Fieldstone "then Roll"; Standing Stone is a card and a foe; Drive Home's "You find Cairns among the rewards" (LN495/LN238).
- Browser slot held by looker-screen; skipped screenshots, verified tooltips from tips.js.

## 07:45 done (late notes re-read: 255 rows, none new)
- Verified more: Den Mother's Rise goes to wolves (roles.ts makerLines says "own moves"); King's chips drop `if`'s else parts (intents.ts chipsOf reads `then` only); Ravenous 3 and snap 6 stated nowhere; caves send eel/crawler per fight.
- 50 of 52 example pages carry workshop notation (payload 42, #n on n 22, empty Now 20, labels 15, exhausted 2).
- Report written: run/results/W1/r1/p1/looker-rules.md, F1..F22. No asks filed (looker fixes nothing).
