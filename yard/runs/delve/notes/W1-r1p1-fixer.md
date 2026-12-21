# W1 r1 p1 fixer notes

Lane: words, `yard/packages/wiki/**` and `yard/games/delve/wiki/**`. Scratch: the seat's scratch folder (`pnpm yard stage scratch W1 --game delve --round r1 --part p1 --seat fixer`).

## Start

- Read worker.md, the brief, the three looker reports, p0's report and result. No earlier fixer notes.
- Late notes: 255 rows, LN1 to LN689. Placed at W1: LN34 only. Rows the lookers tie to the wiki: LN40, LN238, LN370, LN439, LN440, LN442, LN444, LN449, LN450, LN461, LN469, LN471, LN480, LN481, LN491, LN670-LN672.

## Baselines (scratch)

- Built delve, four-dollars and beast wikis before any change (scratch `base-delve`, `b4/site`, `bb/site`): delve 313 pages, 13/13 ok.

## Plan, worst first

1. terms.ts: reach forms (F1), Block/Guard (F3), mark/tell wording (ft F11), snap and Ravenous figures (F6), shy and mend terms (F18), forms inside names (F15).
2. Front page text (ft F1, F4-F10).
3. CSS: starter overlap (screen 2), title case (screen 3).
4. Examples: game hooks for acts and names, delve's exampleWords (rules F2, screen 1).
5. Generator: intents else branch (F12), makerLines to whom (F8), examples lede (F16).
6. Fight pages: what the noise wakes (F9).
7. A page for the run between fights (F10, F11).
8. Enemy pages: snap, night thing (F7).
9. Card pictures (F4), + tab (screen 4), glyph tips (screen 8), tip placement (screen 9).
10. Asks: gameplay (rule text F5, F13, F17, Drive Home F19, Standing Stone name), graphics (keepsake pictures F21), harness (text game ft F12, F13, F15).

## Done so far (uncommitted, in the lane)

- terms.ts: reach forms narrowed to the keyword's phrase; block forms lower case plus "Block N"; Guard canonical Block (registry `canonical`); keepsake, gold canonical; shy and mend terms; mark/tell lines in plain words; "comes to" for the Work and the noise.
- index.ts: front page (ft F1, F4-F10), fight pages say what the noise wakes and the caves' Ravenous 3 (F6, F9), foe pages say snaps and night thing (F7), runParts and map stops (F10, F11), flags title, examples lede (F16).
- wiki/examples.ts (new): delve's exampleWords and exampleStyle.
- Generator: ExampleStyle (act, shown, piles), empty check steps dropped; multi-word move names are names (F15); `if` chips read else where then is empty (F12); makerLines tells a foe giving to others (F8); OwnPart.act, run.html page, manual leaves later acts' parts out; CSS starter overlap and title as written.
- Build n1: 13/13 ok, 314 pages.

## Second pass (after the summary)

- Examples: foes not yet in of one kind carry their numbers ("Crawler 2", "Crawler 3").
- pictures.ts `faceGlyph`/`glyphPicture`, which-game.ts reads the client's `wiki.cardFace`: a card its face draws as a glyph is that glyph. Delve's client gives no `cardFace` yet: ask to graphics.
- Cards: no + or second face where the upgrade reads the same (`upgradeShows`); Tiers one line where every tier reads the same.
- behaviour.ts: a move named twice in one sequence is "X again" (Fieldstone, the Ragman).
- Enemy page names-only behaviour tried and reverted: the build's own pattern check needs each move's words printed in it. The King's long sentence goes to gameplay as an ask (the bucket clause on every move).
- cases.ts flagFacts: a foe's moves that read a flag are its "changes". model.ts `heldThing`: a flag's held thing is an entity linking the flags page, with an `f:` tip.
- Tips: icon tips link their words; nested tips clear of every tip under them; nav wraps; no text under 13px.
- Spoiler examples titled by their rules; a rule shown only in Act 3 links "an Act 3 example".
- Fights tile: distinct place pictures.
- People: Marl, Tansy, Keld by their busts, the tinker by his event's pack; lines for each; lede "Who you meet on the way."
- rich(): a move's name links no term, only a foe it names (keeps four-dollars' "Call Another Debtor" link).
- Tests: packages/wiki/test/look-fixes.test.ts, 22 tests, all pass; the wiki suite passes but map-game.test.ts, which cannot load in this sparse lane (no art-runs/yard-beast).
- Gate: pass (8 of 8). Builds: delve 314 pages ok; four-dollars 376 pages ok, same page set; beast 362 pages ok, gains run.html.
- Late notes at this read: 255 rows, LN1 to LN689.

## Finish

- Asks filed: W1-card-face, W1-keepsake-looks, W1-people-drawn (graphics); W1-fold-count, W1-rule-words, W1-reach-word, W1-drive-home-line, W1-stone-names, W1-king-mends, W1-play-title, W1-play-keepsake, W1-play-chassis-lines, W1-hidden-intent (gameplay; the text game is packages/protocol, the gameplay lane's).
- Browser probe (five grid sizes, fonts blocked): starter overlaps 0 (124 to 207 before), nav 11 links in view (cut at 1024 before), smallest text 13px (11 before). Browser closed.
- Report written: run/results/W1/r1/p1/fixer.md. Late notes at the last read: 255 rows, LN1 to LN689; 19 taken.
