# W1 r1 p0 solo: delve's wiki and manual

Lane: words, branch yard/delve/W1, base 9152060474. Nothing is committed; the stage's end commits.

## The gate

`pnpm yard check --stage W1 --game delve`: ok, 8 of 8.

| check | class | verdict | examined |
|---|---|---|---|
| page.credits-shown | gate | pass | 6 (the six beds of the audio table; the bible has no credit lines) |
| research.entries-list | advisory | pass | 0 (no entries file: nothing taken under a licence that asks for one) |
| research.names-list | advisory | pass | 0 |
| wiki.pages | gate | pass | 313 pages; 13 of 13 of the wiki's own checks |
| wiki.rule-word | gate | pass | 906 sentences |
| wiki.term-figures | gate | pass | 41 figures |
| wiki.term-makers | gate | pass | 168 (10 terms held to the engine) |
| wiki.term-unused | gate | pass | 46 terms |

At the start, page.credits-shown and wiki.pages failed (no wiki named), and the pack-only build had one red own check (playerText read "no longer" in a rule's in-play state as history).

## Where the build shows each part of "done"

`pnpm wiki:build --game delve` writes 313 pages (top level 8, fights 48, cards 121, keepsakes 49, enemies 31, rules 3, examples 53) and its report, `report/checks.html`, beside the site. Every own check is ok:

- A page and a picture for every thing: wiki.pages ("every page of a thing pictured, every card on one page"). Every card, keepsake, enemy and fight page leads with an image that has a src; 201 drawings sit under `art/` (120 cards, 48 keepsakes, 30 enemies, 3 places), and none is the client's "missing" box.
- Every keyword linked: "Every glossary term in card and relic text is linked" (538 text blocks).
- Every link resolves: "Every link points to a page that exists" (46,925 links).
- Text matches effects: "Card text and effects match one to one" (344 distinct texts over 120 cards and their upgrades).
- Every example passes: 52 of 52; rule coverage 35 of 35 (`yard/games/delve/wiki/coverage.json`).
- Enemy sentences: 46 of 46 hold over 400 seeds of every fight.
- No strategy, only what is true now: "Player text states the result only" (313 pages, the manual and the wiki data).
- How the game differs: `differ.html`, about 660 words (front-page.words is advisory).
- Credits: `credits.html`, from `CREDIT_PARTS` in `yard/games/delve/audio/credits.ts`, the client's own list.
- The manual: `pnpm wiki:manual --game delve` quotes all 35 rules in force; 7,128 words in 7 sections.

## The first game is unchanged

I built four-dollars' wiki before my first change and again after the last one. `diff -r` finds the site and its report identical.

## What was made

`yard/games/delve/game.json` now names `yard/games/delve/wiki/index.ts`.

`yard/games/delve/wiki/terms.ts` is the registry, with 44 terms. It holds:
- the glossary, with the genre's word where one exists: keepsake is a relic, Guard is block, Width is cost;
- each figure, read from the game's tuning;
- each status's makers, read from the cards and keepsakes.

The engine probe never reaches four makers, so `reading.unseen` excuses each one with its reason and its test:
- Shale Wall's and Gate Hurdle's bites land in the foes' turn.
- Rampart's Guard comes with later fires.
- Every Colour of Stone needs one foe that holds both Cracks and Blinded.

`yard/games/delve/wiki/index.ts` exports `wikiData`, which holds:
- the front page: a lede from the game's hook, and nine items on how delve differs from the genre;
- the sections' titles;
- the examples, read from the bible's rules;
- a part on each fight page: the place, the course's length there, what the dark does there, the seam's ore, and what an elite pays;
- the picture table;
- the glyphs' titles and lines;
- the credits.

Every number is read from the game's data.

## Pictures

Delve draws everything in code, and its art run holds only pointers in the old look. The wiki data now says `drawn: "client"`. With that setting, the build loads the game's client the way the shell's build does (`yard/packages/wiki/bin/which-game.ts`). It draws each art key with the client's `art.standIn` to an SVG under `art/`, in its own shape (`yard/packages/wiki/src/pictures.ts`), and it uses the client's glyphs. A key the client shows as a picture, not as a drawing, stops the build. A game without the setting builds as before.

- A foe's figure is its `enemy/<id>` drawing.
- A fight's place is its place's plate.
- The client draws no `bg/case/<id>`, so the wiki maps each fight to its place with a copy of the client's plate table. Ask `W1-case-plate` is filed to gameplay.
- I left out Marl's bust, which shows a cropped head.

## Generator fixes, each with a test that fails without it

| fix | file | test |
|---|---|---|
| "no longer" before a glossary term is a thing's state in play, not history | `src/player.ts` | `test/player.test.ts` "read 'no longer' before a glossary term as a thing's state in play, and before any other word as history" |
| a game that draws in code gets its pictures drawn into the site | `src/pictures.ts`, `src/build.ts`, `bin/which-game.ts` | `test/pictures.test.ts` "fill each key no final fills, as a file of the site, at its own shape or a place's"; "leave a key no final fills empty where the game draws none" |
| the hook's `*word*` shows emphasised, as on the title screen | `src/site/html.ts`, `src/site/pages.ts` | `test/pages.test.ts` "shows the hook's *word* emphasised under the title, as the game's title page does" |
| a registry game's glossary leaves out status rows no player meets (Grit, Bleeding) | `src/pack.ts` | `test/pack.test.ts` "leaves out of a registry game's glossary each status row a player never meets" |
| the starter page says when the opening choice comes, how many cards it offers and from which (L112) | `src/site/pages.ts` | `test/pack.test.ts` "says when the choice comes, how many it offers, and which cards it offers them from" |
| a maker is named once when two makers share a name ("Mender, Mender") | `src/roles.ts` | `test/registry.test.ts` "names each maker once where two of them share a name" |
| an elite's single relic is said as one, not as "a choice of 1" | `src/cases.ts` | `test/cases.test.ts` "says an elite's one relic as one, not a choice of one" |

The files above are under `yard/packages/wiki/`. Its tests: 196 pass. The map-game suite cannot load in this lane because beast's art is outside its sparse checkout. A copy of that suite pointed at the trunk's beast art passes 42 of 43; the one failure comes only from that redirect. The harness tests for wiki pages, wiki terms and the shelf build pass, 34 of 34. The typechecks of the wiki package, the harness, the tests and the delve wiki are clean.

## Owner rows

- L51, L101, L103, L104 (wiki.pages): met as above.
- L54: odds are rounded, and fixed order is exact.
- B5.26-licence: page.credits-shown passes.
- LN473: wiki.rule-word passes.
- LN4001: wiki.term-figures and wiki.term-makers pass.
- L84: each fight page has its place-and-seam part. The forms' selection is still told until its check exists.
- L112: the starter page lists the deck and the opening choice.
- LN449, LN450: no page says "worked". The intent chip for a foe's block says Guard.
- LN670, LN671, LN672: the title comes from the manifest's one string, "Delve!". The mountain is Slop Mountain on 22 pages. "King Below" and "DELVE" appear nowhere.
- LN495: card text is the game's own; the tooltips and pages explain each term.
- LN238: no term names a synergy.
- B5.14-tone: the pages hold no story beyond the game's own words.

## Decisions

- I narrowed the player-text check so that "no longer" before a glossary term reads as a state in play. The alternative was to ask gameplay to reword rule light.salt and Keld's Stamp. To overrule it, revert `withoutStateInPlay` in `yard/packages/wiki/src/player.ts` and file that ask.
- Client drawing is opt-in (`drawn: "client"`), not a change for every game, so four-dollars and beast keep their art runs. To overrule it, drop the field and give delve finals.
- Unmet status rows are dropped only for a game with a registry, as the harness's ask reading does. The alternative was to keep Grit and Bleeding in delve's glossary.
- I left out Marl's bust. To overrule it, add `char/<id>/idle → bust/<id>` to `PICTURES` in `yard/games/delve/wiki/index.ts`.
- The wiki copies the client's plate table until ask `W1-case-plate` is answered.
- I left the starter page's overlap unfixed (see below), because the fix changes four-dollars' stylesheet and its folder must build as before. To overrule it, apply the one-line CSS fix.

## Late notes

255 rows, LN1 to LN689, with none new at the last read. LN34 is the only row placed at W1, and it is taken: the wiki's text is held to WORDS by the playerText and rule-word checks. LN449, LN450, LN670, LN671, LN672 and LN238 are taken as above. LN471 and LN491 (the game is drawn in code) are taken by the pictures: the wiki shows the client's own drawings, not the old art run. LN142 and LN148 are questions placed in `docs/yard/BRIEF.md`. Every other row is placed at another stage.

## What was done

Delve has a wiki and a manual built by the shared generator from its data. They hold a glossary of 44 terms, a front page, the examples, every page pictured with the game's own drawings, and credits. The gate passes, every own check of the build passes, and four-dollars' built folder is unchanged. Seven generator defects are fixed, each with a test.

## What is open

1. The starter deck page's card grid overlaps. The `.faces { height: 100% }` rule in `yard/packages/wiki/src/site/assets.ts` makes the chips under each card spill into the next row's card. Four-dollars' starter page shows the same overlap, so the defect predates this stage. The fix is a rule for `.starter-card .faces` in the shared stylesheet, which changes four-dollars' `site.css`.
2. Ask `W1-case-plate` (gameplay): the client should draw `bg/case/<id>`, so the wiki's copy of the plate table can go.
3. I did not compare beast's built wiki before and after. By reading the code, beast has no unmet status rows, no `*word*` in its hook and no `drawn` setting, so none of the changed paths should change its pages.
