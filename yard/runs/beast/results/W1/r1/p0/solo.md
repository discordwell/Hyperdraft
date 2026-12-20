# W1 r1, solo: beast's wiki and manual

## Result

The gate passes: `pnpm yard check --stage W1 --game beast`, run in the words lane, passes all 8 checks
(page.credits-shown, research.entries-list, research.names-list, wiki.pages, wiki.rule-word, wiki.term-figures,
wiki.term-makers, wiki.term-unused). The wiki builds with all 13 of its own checks passing, on 356 pages. The first game's
wiki builds the same 380 files and the same report as before the package changes. The wiki package's tests pass: 22
files, 185 tests.

## What was done

- `yard/games/beast/game.json` names the wiki: `yard/games/beast/wiki/index.ts`, copied from the scaffold and filled.
- **Front page** (`differ`): what is standard in 4 lines, then 10 things that are different, each with the rules that
  give it. The figures come from the game's tuning and the rule numbers from the rules' ids, so a moved rule or a changed
  number cannot leave the page stale. The front page holds about 500 words of its own; the limit is `front-page.words`.
- **Glossary** (`yard/games/beast/wiki/terms.ts`): 36 terms, each with its forms, its line, its page and its rules. The
  cards and trophies that make each status, count and Block are read by `rolesOf` with the game's reading of its own
  ops. A term the probe cannot see made is marked unseen, with its reason.
- **Rules**: two sections, "The cage" and "Dares", with 27 rules from the modules.
- **Examples**: all 57 of the rules stage's examples are shown with the rules `bible/rules.json` lists them under. 27 of
  27 rules are covered, and the floor is `yard/games/beast/wiki/coverage.json`. The sentences under each example for
  what the cage and the dares show are in `yard/games/beast/wiki/examples.ts`.
- **Picture table** (`pictures`): the three cards whose art run finals have other names (`card/beast_prize` is drawn by
  `card/the_prize`). Things already match their finals (`char/<id>/idle`).
- **Credits**: the client's own list (`yard/games/beast/client/credits.ts`), then a Licence part
  (`yard/games/beast/wiki/notice.ts`) that states CC BY-SA 4.0, the owner's choice (S1-Q1). Every page ends with the
  licence line, which links the credits page. The last boss's page (SCP-3125) states its entry's credit and links the
  credits page. `yard/games/beast/wiki/LICENCE.md` is the notice for the wiki's folder and its built pages, covering the
  seven points in licence.md section 4.
- **Package** (`yard/packages/wiki`):
  - New wiki data: `pictures`, `licence`, `basedOn` and `exampleWords`.
  - Module examples are shown. An end of the turn is named as the screen names it. A module check is said in the game's
    words, or left unsaid and still checked.
  - Health and money use the game's words where it gives them (the manual's start, a foe's tile, a fight's pay, example
    lines).
  - No empty order-of-play page is built for a game whose rules mark no order of play.
  - The game's own names are read as names by the player-text check (the card Previously On).
  - The first game's output is unchanged.

## Where the build shows each

`pnpm wiki:build --game beast` writes the site (to `yard/packages/wiki/dist/`, or `--out`). It writes its report to
`report/checks.html` beside the site. Each line below is a line of that report:

- A page and a picture for every thing: wiki.pages ("356 pages; 13 of 13 of the wiki's own checks pass; every page of
  a thing pictured, every card on one page, the front page says how it differs"). The pages are `cards/`, `relics/`,
  `enemies/` and `cases/`, one for each thing, each led by its picture. `cards/index.html` shows every card. The front
  page is `differ.html`.
- Every keyword linked: "Every glossary term in card and relic text is linked: 548 card and relic text blocks".
- Every link resolving: "Every link points to a page that exists: 35174 links checked".
- Text matching effects: "Card text and effects match one to one: 245 distinct card texts over 123 cards".
- Every example passing: "Every example passes: 57 of 57"; "27 of 27 rules covered".
- Enemy patterns checked in simulated fights: "47 of 47 statements hold over 400 seeds of every case; stated odds within
  5 points".
- No strategy, and only what is true now: "Player text states the result only: 356 pages, the manual and the game's
  wiki data".
- The manual: "The manual holds every rule in force and nothing past Act 1: 7645 words". `pnpm wiki:manual --game beast`
  writes the same manual on its own.
- Every credit shown: page.credits-shown in the gate's verdicts, `run/verdicts/W1.json` (8 sources, read on the wiki's
  credits page, `credits.html`).

## Asks

- Closed: T2-credit-wiki and S1-notice-write. The words lane's part of each is done, and the rest is asked of the lanes
  that own those paths.
- Filed:
  - W1-drawer-notice (graphics): the 4.0 notice in the Credits drawer and in `client/`.
  - W1-folder-notice (gameplay): the notice in `content/` and `bible/`.
  - W1-art-notice (graphics): the notice in `art-runs/yard-beast/`.
  - W1-docs-notice (harness): the notice in `docs/yard/beast/`.
  - W1-client-terms (graphics): the client hands the shell `terms` from `wiki/terms.ts`, so every rule word on screen
    gets its tooltip and its wiki page.
  - W1-wiki-pictures (harness): the shell hosts the built wiki and fills its pictures.
  - W1-probe-choice (harness): the makers probe plays on past a card's choice and into later fights.

## Tests

- `yard/packages/wiki/test/player.test.ts`: a game's own name (Previously On) is not read as rule history.
- `yard/packages/wiki/test/pack.test.ts`:
  - "the manual's start, in the game's words": the manual, a foe's tile and a fight's pay say the hero's health and the
    money by the game's words. Before the fix they said "70 nerve left" and "20 gold".
  - "the order of play": no empty page is built and none is linked.
- `yard/packages/wiki/test/credits.test.ts`: the licence line on every page, the based-on line, and the picture table.
- `yard/packages/wiki/test/module-examples.test.ts`: a module example's checks are said in the game's words, and an
  unsaid check is still checked.

## Done

- The beast wiki builds from its pack and the wiki data with every own check passing.
- The W1 gate passes.
- The first game's wiki is unchanged.
- Both asks this stage owns are closed.

## Open

- The built wiki's pictures are not filled for beast. Each page shows its drawn ground and the thing's name until the
  shell hosts and fills them (W1-wiki-pictures).
- The screen does not yet mark rule words with the game's terms (W1-client-terms; LN473, LN496, LN536, LN537).
- The licence notice is not yet in the Credits drawer, `content/`, `bible/`, the art run or `docs/yard/beast/`
  (W1-drawer-notice, W1-folder-notice, W1-art-notice, W1-docs-notice).
- 44 term-maker rows are unseen with a reason, and the MOMENTS among them were read by hand (W1-probe-choice).
- No page of its own says where the starter deck's cards stand against the others (L112). The manual and the cards'
  Starter filter say what the starter deck is.
- No page says how an encounter's forms are chosen (L84).
- Fights' places keep their own keys in the picture table. The client's room table is not importable outside the
  client.
