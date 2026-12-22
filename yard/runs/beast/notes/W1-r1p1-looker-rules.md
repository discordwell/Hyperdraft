# W1 r1 p1, looker-rules: notes

Lane: the words lane of beast (`pnpm yard stage where W1 --game beast`). Scratch: the seat's own (`pnpm yard stage scratch W1 --game beast --round r1 --part p1 --seat looker-rules`).

## Late notes, first read

Rows LN6 to LN677, S1-Q1, S1-Q2 (152 rows). Only LN231 is placed at W1. Rows bearing on the wiki's words: LN12 (2) (licence), S1-Q1 (4.0), LN412 (names don't matter), LN124/LN356 (the game's words), LN172 (a count a player can explain is the mechanic's or its page's).

## Work

- Builder's report read: run/results/W1/r1/p0/solo.md (what they say they built).
- Built the site into my scratch with `pnpm wiki:build --game beast --out <scratch>/site`: 13 of 13 own checks pass, 356 pages.
- Findings so far (to verify and write up):
  1. No picture on any page: every `<img data-art>` has no `src` (L101, L104). Ask W1-wiki-pictures (harness) open. wiki.pages counts the empty slot as a picture.
  2. Fight pages: "How you reach it" states the first game's lead board ("street lead ... open 6 days ... goes cold", "cold open on day 1 ... your profile picks", "boss on day 12") on 19 pages; beast has a map of rows, no leads or days. Source: packages/wiki/src/cases.ts reachedBy.
  3. Fight pages: "Pays 0 prize money" on every plain fight, though every cell pays (rule 19).
  4. Fight pages: each room's optional step (content/act{1,2,3}/steps.ts, judged and paid by mechanics/cage/steps.ts) is absent: an empty "Steps" heading, "0 steps" in the fights list.
  5. Enemy pages give no push, class, Hiding or count (rule 2, 14, 17): SCP-3125 hides and counts by two, Counting Man counts, none said.
  6. The run's stops and figures (Rest heal 3 tenths, Read 3 cards, Stores two trophies, Shop, Unknown) are nowhere; the front page names "stores" and nothing explains it.
  7. Genre words in chrome where the game has its own: "Relics", "Elite fight", "Enemies".
  8. Glossary: empty "Symbols" heading; intent-icon line points to status icons "above" that are not there; no status page with maker lines (terms' `page` is not rendered by the static site).
- Late notes re-read at this append: no new rows (152 rows).
- Gate in the lane: 8 of 8 pass (verdicts in the game's scratch, not the lane).
- More findings, verified against the engine:
  9. "Keter things push hardest" (rule 2, push and class terms) is false: the Director (Safe) pushes 22, the Site Van (Euclid) 22, the Thing in Gold (Keter) 5. Class sets no push (bite is off: tuning left "none").
  10. "Fright falls only when the cage is calmed or bursts, or a card lets a thing out" (rule 1, Fright term) is false: the Quiet Thing's Eat the Noise mends 6, SCP-3125's moves forget 8.
  11. Front page: "A Quiet card frightens nothing." 18 Quiet cards frighten (Selfie, Peekaboo, ...).
  12. "count" links to Counted in Hype's and head's definitions (~34 links); move names "Stare at the Door", "Bite in a Panic" link rule terms; the card Everybody Back In is not linked in Name Tags (the title is read first).
  13. Creeped Out: "A burst takes some of it off"; the engine halves it, rounded down, and the screen's tip says so.
  14. Credits page says the derived work is shared under 3.0 ("the same licence") and under 4.0.
  15. The wiki's tooltips: no hold, no nesting, the pointer cannot move into one (LN536, LN537). In the game no term reaches the shell (W1-client-terms), so no explanation has a wiki page (LN473, LN496).
  16. Flags page puts the Act 2 and Act 3 Hard rooms' flags under Act 1; calls ("calls one more in") name no thing; the gate's queue is not on its fight page (L84).
- Late notes re-read at this append: 153 rows, none new.
- Report written: run/results/W1/r1/p1/looker-rules.md (19 findings, F1 to F19).
- Late notes, last read before finishing: 153 rows, none new since the start. LN231, LN12, S1-Q1, LN124, LN356, LN172, LN412 taken; the rest not mine.
