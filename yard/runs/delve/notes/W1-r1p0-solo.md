# W1 r1 p0 solo: notes

- 05:50 Started. Lane: the words lane of delve, branch yard/delve/W1, clean at 9152060474. Late notes read: 255 rows (LN1..LN689). W1's own: LN34; looker judges LN449, LN670-672.
- Lane paths: yard/packages/wiki/**, yard/games/delve/wiki/**, yard/games/delve/game.json.
- Reference: beast's W1 (run/../beast/results/W1) built games/beast/wiki/{index,terms,parts,examples,notice}.ts.
- 06:20 Baseline: pack-only build 259 pages, 1 own check red (playerText: "no longer" in rule light.salt and Keld's Stamp, both in-play state, not history). Gate: page.credits-shown and wiki.pages fail (no wiki named).
- Rule words with no terms: Next, To the right, Work, Guard, Cairns standing, lights lit, ore dug this fight, ore dug beyond the seam's own.
- Held by term-makers: statuses (rise, ravenous, cracks, exposed=Undermined, shaken=Blinded), count terms cairn (cairns) and light (lights), Block term guard.
- Pictures: the game draws everything in code (LN471, LN491; client/skin vignette/figure/keepsake return a Raster of colour strings). Art-run finals are LFS pointers of the old look, 5 cards only. Plan: phase 2, render the skin's drawings to PNG in the wiki build.
- Credits: audio/credits.ts CREDIT_PARTS (the client's list).

## 06:5x terms
- wrote `yard/games/delve/wiki/terms.ts`: 44 terms, the reading (cards by course data, keepsakes by a table keyed by every keepsake, Block op as Guard).
- rule-word, term-unused, term-figures and term-makers pass on it alone. Figures fixed: "One place" (block), "fires twice" (fire), "one counts as two" now names Heaped Cairn.
- four makers the probe never reaches, each read against the engine and a test: Shale Wall and Gate Hurdle bites (foes' turn), Rampart's Guard (gains at later fires), Every Colour of Stone (needs Cracks and Blinded on one foe).

## 07:xx wiki, pictures, checks
- wrote `yard/games/delve/wiki/index.ts` (wikiData: glossary from terms.ts, front page "differ" of nine items, examples from bible/rules.json, fight parts for place and seam, picture table, glyph titles, credits from audio/credits.ts) and `coverage.json` (35 of 35); `game.json` names the wiki.
- pictures: `drawn: "client"` in the wiki data; the build loads the client as the shell's build does and draws each key with `art.standIn` into `art/<key>.svg` (201 drawings, none "missing"). Marl's bust left out: it shows a cropped head.
- generator fixes, each with a test that fails without it: "no longer" before a glossary term is state in play (player.ts); drawn pictures (pictures.ts); hook's *word* as emphasis (html.ts); unmet status rows left out of a registry game's glossary (pack.ts); the starter page says the opening choice (pages.ts); a maker named once (roles.ts); an elite's one relic said as one (cases.ts).
- ask W1-case-plate to gameplay: the client should draw bg/case/<id>, so the wiki's copy of PLATE can go.
- last checks: gate ok (8 of 8); delve build ok, 313 pages; four-dollars site and report identical to before; wiki tests 196 pass (map-game cannot load here: beast's art is outside the sparse lane).
- late notes re-read: 255 rows, LN1..LN689, none new.
