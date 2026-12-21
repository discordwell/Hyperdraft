# T7 r5 p0: unit-6-words, notes

Unit `words` of the architect's plan (run/results/T7/r5/p0/architect.md). Lane: graphics (yard-trunk-lanes/only-skating/graphics).
Paths: client/index.tsx, client/intro.ts, client/dress.tsx, client/credits.ts, client/audio.ts, client/hard.ts,
client/test/words.test.tsx, client/test/terms.test.tsx, yard/games/only-skating/wiki/terms.ts.

- Read late notes at start: 239 rows, LN257 to LN669.
- Base: client words suite green (13 of 13). The shell marks terms, not keywords, once `words.terms` is given (Card.tsx).
- Plan: wiki/terms.ts as `termsFor(game)`: every TERM id plus the rule words of the pack's rules text (trick, god trick,
  feat, spot, signature line, the marks, Sand, Block, energy, Exhaust, Pocket, Scry, most health, awake). Pages are the
  module rules' own sentences (rulesOf); shorts are tutorial lines with every figure read from tuning or probed from
  feats.ts. makes/reads by rolesOf with a reading of the cards' and foes' data, the parts by key.
- The feats have no module rule naming them by act: ask T7-feat-rule to gameplay (debt.feats, and the 8x4 / Skate with her).
- index.tsx hands termsOf(game, terms) (the status rows with them) and stops importing line.tsx/offer.tsx for meanings.
- Built wiki/terms.ts (48 terms; every TERM id; pages are the rules' own sentences), index.tsx hands registryOf(game)
  (status rows included) as words.terms, keywords from it, forms FORMS_LAID; dropped its imports of line.tsx and offer.tsx.
- Found and fixed two false marks with a regression test: "No Man's Land" marked Land (act names now in names), "Scuff
  asleep" marked the blessing's sleep ("asleep" dropped as a form).
- tests: terms.test.tsx 13 of 13, words.test.tsx 14 of 14; looked, looked-r2, tips green with the change. Whole suite:
  26 failures, all in fight, seen, phone and look (neighbours' work in progress), none in my paths.
- Asks filed: T7-feat-rule (gameplay), T7-terms-names (harness).
- Late notes re-read at this append: 239 rows, LN257 to LN669 (the 246 of the first line counted references too).
- Report written: run/results/T7/r5/p0/unit-6-words.md. Late notes read before finishing: 239 rows, none new.
