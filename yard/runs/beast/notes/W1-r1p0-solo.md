# W1 r1 p0 solo: notes

## 2026-12-20 start

- Lane: the words lane of beast (branch yard/beast/W1). Late notes read at start: 153 rows; LN231 is W1's (wiki data gives credits).
- Asks to close: T2-credit-wiki, S1-notice-write.

## Survey (2026-12-20)

- Lane paths: yard/packages/wiki/**, yard/games/beast/wiki/**, yard/games/beast/game.json.
- The generator exists (packages/wiki/src/pack.ts packWiki). Beast's pack-only wiki builds 298 pages; one own check
  fails: playerText flags "Previously" in the card name Previously On as rule history (a false positive of player.ts).
- Gate: wiki.pages, wiki.rule-word, wiki.term-figures, wiki.term-makers, wiki.term-unused, page.credits-shown.
- rule-word with no terms finds 17 words: bars, Block, Fright, Spooked, Loud, Jittery, On Camera, Creeped Out,
  Special Guest, Used up, push, Hype, panic, big noise, Out (inside "Creeped Out"), Read, Rest.
- Held terms (term-makers): the three statuses (cornered, starstruck, grit "Counted"), every term a module count names
  (fright, panic, push, bars, hype, big noise, spooked, jittery, on camera, creeped out, special guest, used up, dares),
  and Block.
- Plan: (1) player.ts names-masked fix + regression test; (2) wiki/index.ts data; (3) wiki/terms.ts + reading;
  (4) game.json wiki; (5) licence notice: wiki credits page + a licence line on every page; asks for the rest.
- The static wiki is not shipped by the shell's build; the in-game wiki reads terms via the client's words.terms
  (graphics ask once terms.ts lands).

## Terms (2026-12-20)

- packages/wiki/src/player.ts: the game's own names are read out of player text before the process words (fix for
  Previously On), regression test in packages/wiki/test/player.test.ts.
- games/beast/wiki/terms.ts: 36 terms, the reading (CARD_WORDS for every cage word, TROPHY_TERMS for every trophy),
  unseen made from the data (after a choice, a power's later work) and MOMENTS read by hand (verified: the one probe
  state with things in the cage has nothing loose; Final Round's door there ends the fight).
- wiki.rule-word, wiki.term-unused, wiki.term-figures, wiki.term-makers pass.
- Late notes re-read: 153 rows, none new.

## Wiki data and package (2026-12-20)

- games/beast/wiki/index.ts: front page (differ, 4 standard lines, 10 differences, figures from tuning, rules by id), section titles, the 57 examples with their rules from bible/rules.json, the picture table (3 cards whose finals are named otherwise), credits (the client's list and a Licence part), the licence line, the last boss's credit.
- games/beast/wiki/notice.ts: the CC BY-SA 4.0 notice the wiki shows; games/beast/wiki/examples.ts: sentences for the cage's and the dares' checks in examples.
- packages/wiki: PackWikiData `pictures`, `licence`, `basedOn`, `exampleWords`; the frame's foot line (only with credits and a licence); the enemy page's based-on line; module examples shown (end of turn named as the screen names it, module checks by the game's words, health and money by the game's words).
- Four-dollars' wiki built before and after these package changes: the same 380 files and the same report.

## Checks, asks, report (2026-12-20)

- Gate W1 passed all 8 (first run); rerun after the order-of-play fix in progress.
- Beast wiki build: 13 of 13 own checks, 57 of 57 examples, 27 of 27 rules covered; coverage floor raised to games/beast/wiki/coverage.json.
- Defects found and fixed in packages/wiki with tests: the manual's start, foe tiles and fight pay said a thing's health word and "gold" for the hero and the money (pack.test.ts "the manual's start"); an empty Order of play page for a game with no order rules (pack.test.ts "the order of play").
- Four-dollars rebuilt after every package change: the same 380 files and report.
- Asks closed: T2-credit-wiki, S1-notice-write. Filed: W1-drawer-notice, W1-folder-notice, W1-art-notice, W1-docs-notice, W1-client-terms, W1-wiki-pictures, W1-probe-choice.
- Report: run/results/W1/r1/p0/solo.md. Late notes re-read: 153 rows, none new.
