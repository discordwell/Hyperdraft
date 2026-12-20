# T4 r1 p0 unit-6-fall-words: notes

Lane: the gameplay lane (`pnpm yard stage where T4 --game pelagic`). Scratch: `pnpm yard stage scratch ... --seat unit-6-fall-words`.

Paths (architect): `yard/games/pelagic/mechanics/fall/{words,scales}.ts`, `yard/games/pelagic/content/terms.ts`,
`yard/games/pelagic/test/{words,scales,terms}.test.ts`.

## Log

- Start. Read worker.md, brief, architect report, late notes (85 rows, LN2001 to LN2085). No notes file before.
- Read: synthesis 3, 4, 5, 6.1, 8.1, 8.3, 8.4, 11.4, 11.6, 13, 14.2, 14.6; checks mechanic.scales-said, page.look-alike,
  content.card-words, mechanic.contract (card words non-empty at every tier; tierWord a word at every tier 0..top);
  wiki registry (GameTerms), roles.ts (RoleReading), term-figures, rule-word. Late notes re-read: 85 rows, no new.
- Decisions so far: words are the card's rules only (8.1's Words column), no cost or body, so the look-alike openings
  stay telling; a follower with no rule says its body ("A 2/3 follower.") since every card needs words. Tier words
  "plain" (0) and "practised" (1): the contract wants a word at every tier. Every eat clause says "eats up to N" (what
  the cardop does), so Gobble, Settle practised and Curl Up practised state food by the plan's words. The fall words the
  ink's two keepsakes too (the ink has no relicText). Seams and rested sources say they give nothing the turn laid
  (cardop gives mana on lay only for an unrested one-colour source).

## 21:12 terms

- Wrote `content/terms.ts`: `TERM` ids, `reading` (the fall's RoleReading of card faces at each tier, keepsake rules,
  foe data and intents' ops), `termsOf(g)` (rows of 13 worded from `fallTuning`/`inkTuning`, status pages end with
  `makerLines`), `terms = termsOf(game)` from content/index.ts.
- The ink's terms rest on the rules of the ink the game holds (`modulesOf(g)` filtered to INK): importing terms.ts on
  the scaffold game does not throw; on the fixture the real ink's `inkRules` is still unbuilt, so the full check waits.
- Scratch run on the fixture with the ink's rules planted as none: shape faults none, unknown ids none, figure misses
  only ink/the-bill (no ink rules yet), rule-word only "Maren" (the fixture's hero is not Maren), term-unused: Inked
  (ink's rules), deeds/gang page/curve/Treasure/Unknown/kit (run screens, the pack's told lines), hand's limit (fixed:
  `fall.hand-limit` now says "The hand's limit is 8 cards (7 from act 3); ...").
- Late notes re-read: still 85 rows.

## 21:22 tests and checks

- F5 `grows`: the Eel now says "It gets +1/+1 for each food, as much as you put down this turn." and states put down
  (the plan's putDown words); `doubled` reads a count SCALE_COUNTS lacks and states none (contract note).
- Terms: intents take "Strike" and "Eat" alone too (a capitalised one is the intent's); Glowing's lines name it; the
  hand's limit drops the full-hand line; the ink's terms put the ink's rule of their id first; the bill says its floor.
- Tests: `test/words.test.ts` (17), `test/scales.test.ts` (6), `test/terms.test.ts` (8): 30 pass. The one failing is
  the real-ink test: the ink unit's rule `bill-no-hit` says "Block", which Pelagic has no term for (LN2032). Reported.
- The ink's `inkRules` and the fall's counts landed during this unit; the real-ink test now runs.
- Filed ask `T4-terms-reading` (wiki/terms.ts re-exports `reading` too).
- `pnpm yard check --stage T4 --game pelagic`: FAIL on engine.promise-examples (15-18, 21) and mechanic.contract
  (the pack is still the scaffold's); the words' checks pass but read the scaffold's 12 cards.
- Late notes re-read: 85 rows.
