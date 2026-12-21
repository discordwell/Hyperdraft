# W1 r2 p0: fixer

Stage W1 (wiki, manual) of `beast`, round 2 (look-fix), part p0. Lane: words, branch `yard/beast/W1`, from head
`eec6c61c8`. Nothing is committed: the integrator or the stage's end commits.

## Result

- The gate passes: `pnpm yard check --stage W1 --game beast` gives 8 of 8, 6 gates and 2 advisory (table below).
- The full build (`pnpm wiki:build --game beast`) passes 13 of 13 of the wiki's own checks on 357 pages.
- Every finding of the three lookers is fixed in the wiki, or filed as an ask where only another lane can fix it.
- 26 regression tests are added in `yard/packages/wiki/test/map-game.test.ts`. All 43 tests in the file pass. With
  the wiki's sources at HEAD swapped in, the 26 fail. The swap used a copy of the sources, which was then restored and
  checked unchanged.

## The gate, and where the build shows each

| Check | Class | Verdict | Where it shows |
|---|---|---|---|
| page.credits-shown | gate | pass, 8 examined | `credits.html`: the client's list, 1 bible credit line and 7 beds |
| wiki.pages | gate | pass, 357 examined | the build's report (`report/checks.html`): 13 of 13 checks, listed below |
| wiki.rule-word | gate | pass, 581 examined | player text on every page |
| wiki.term-figures | gate | pass, 27 examined | the glossary's term entries and popouts |
| wiki.term-makers | gate | pass, 181 examined | each term's makers and readers in the glossary |
| wiki.term-unused | gate | pass, 36 examined | every term is said in a card, trophy, foe, status, rule or term line |
| research.entries-list | advisory | pass | |
| research.names-list | advisory | pass | |

The build's report rows, by the done list:

- **A page and a picture for every thing**: `check-coverage`, `check-patterns`, and wiki.pages' "every page of a thing
  pictured". In this checkout the art run's 72 finals are Git LFS pointers. The report's new "Notes" part says so and
  says how to fetch them. The frames draw their ground until the finals are pulled.
- **Every keyword linked**: "Every glossary term in card and relic text is linked" (556 text blocks).
- **Every link resolving**: `check-links` (25,207 links).
- **Text matching effects**: `check-text` (245 card texts over 123 cards and their upgrades).
- **Every example passing**: `check-examples` (57 of 57), and every rule has one (27 of 27).
- **No strategy**: "Player text states the result only" (357 pages).
- **A front page that says how the game differs**: `differ.html`, and wiki.pages' "the front page says how it
  differs". It has 754 words, under `front-page.words`.
- **Every credit shown**: page.credits-shown (above).

The other rows also pass: `check-rules`, `check-behaviour` (47 of 47 statements over 400 seeds), `check-flag-clauses`,
and `check-manual` (8,203 words, every rule in force).

## What changed, by finding

Pictures:

- **First-timer 1.** A final now counts only when its bytes are a PNG, a WebP or a JPEG. A Git LFS pointer fills
  nothing. The build names the pointers in its report and in its last lines (`yard/packages/wiki/src/pictures.ts`
  `fileKind`, `pointersIn` and `pointersNote`; `yard/packages/wiki/bin/which-game.ts`; `yard/packages/wiki/src/build.ts`).
- **F1 and screen 1** (pictures missing) still wait on their asks.

Intents:

- **F3 and screen 3.** Each glyph now has a name and a line in the game's words (`yard/games/beast/wiki/index.ts`
  `GLYPHS`). A chip whose glyph has no drawing shows its name in words, never an empty pill
  (`yard/packages/wiki/src/site/faces.ts` `chipGlyph`).
- The cage's moves now draw the chips the fight draws (`mechChips`, through `yard/packages/wiki/src/intents.ts`): the
  Director's call shows "Calls one in", not "hesitate", and a guard's cut shows "Cuts the bars" with its number.
- The glossary keys only the glyphs a thing shows, and each key has its line.
- The drawings themselves wait on W1-glyph-module.

Fights:

- **F4.** The Porter: "On turns 1, 3, 5 and so on: After You: ...". This is from `yard/packages/wiki/src/cases.ts`
  `cycleTurns`, used for any cycle that has turns of nothing in it.
- **F13.** A bonus now reads "Done by the time the fight is won, it pays ...". The Director "calls in an Office
  Security". A fight's close is headed "When it is won".
- **Screen 8.** People counts the spoiler act's fights ("17 Act 3 fights", linked to the fights index) and names none
  of them.
- **Screen 9.** The fights index: "Act 3's are folded away until you open them."

Words:

- **F7 and first-timer 3.** An elite's role is "Hard fight". A tile or tip gives a foe's nerve as "29 nerve, 32 on
  Hard". A heading says "Nerve", because "nerve left" is how much a thing has in a fight.
- **F8 and first-timer 2, 4, 5 and 6.** The front page now says the following:
  - a hider shows no intent until a card is aimed at it;
  - the map has Unknown stops, and Stores offers a choice of 2 trophies;
  - there is no energy, and a card costs nothing to play;
  - a fight is won only when no more are left to come in;
  - a dare's step counts "each other dare open when you played this one";
  - going past a Hard fight means taking any other stop on its row.
- **First-timer 5, the link part.** The map's stops are now glossary entries ("Map stops"). Each stop the basics name
  is linked to its entry and has a tooltip (`yard/packages/wiki/src/own.ts` `OwnStop`; `yard/games/beast/wiki/parts.ts`
  `mapStops`). Only the basics link them, because a stop's name is a common word elsewhere.
- **F9.** Hard raises only a thing whose role is Hard fight or Boss, and every other thing keeps its nerve.
- **F10.** The manual lists "2 Duck and 1 Hello, Everybody!".
- **F11.** Name Tags links Everybody Back In. A card's or trophy's own words link a thing that shares the game's title
  (`playEntities`).
- **F12.** An example in a game with no energy says "There is no energy: every card is free."
- **F15.** Starstruck says that more of it softens no more, and that Short Circuit counts it.
- **First-timer 7.** A label names one rule as "Rule 4" and several as "Rules 12, 11".

Screen:

- **Screens 4, 5 and 7: the tooltips** (`yard/packages/wiki/src/site/assets.ts`):
  - Until an explanation is held, the pointer passes through it.
  - A right click on its word holds it, and the pointer can then move into it. A right click on a word inside a held
    explanation holds the explanation that word opened.
  - A nested explanation stands clear of the one it came from: to its right, else its left, below, or above.
  - A held explanation stays in the page, beside its word, as the page scrolls.
  - Checked in Chromium at 1280x720, 1024x768 and 1920x1080: pass-through, hold, a nested box clear of its parent and
    inside the window, the box staying beside its word on scroll, and letting go. The same script fails on the HEAD
    build. The browser was closed afterwards.
- **Screen 10.** Each flag is one entry, its name above its sentences, and each sentence starts with a capital. The
  page title is the game's own, "What the run remembers" (`own.lines.flags`).
- **Screen 11.** There is a new starter-deck page (`starter.html`). It shows each card with its copies, its keywords'
  counts, what a reward offers instead, the cards the shop keeps, and Hard's junk. It is linked from the cards index,
  the home page and search.
- **Screen 12.** At 1920 px and wider, the galleries and the frame widen to 1,760 px and a page's main column to
  1,240 px.
- **Screen 13.** An enemy tile's chips sit at its foot, and its meta line is shorter ("10 nerve").

The first game (four-dollars), compared at 4 seeds with HEAD:

- It shows the same Rule and Rules fix.
- Its Elite and Boss tiles now give the Hard figure ("Elite · 72 HP, 80 on Hard").
- Rosa's Back Room says "On turns 1, 3, 5 and so on". This was checked against its pattern, which is A Round, then
  nothing, from turn 1.
- People counts its Act 3 cases.
- It has a starter-deck page.
- Its glossary key's drawn glyphs no longer repeat their names for a screen reader.
- Nothing else changed.

## Tests

All tests are in `yard/packages/wiki/test/map-game.test.ts`. Each one fails with the wiki's HEAD sources (26 of 43 fail
there, and the other 17 are round 1's and pass):

- a map game's fights: the Porter's turns (F4); the fight's end, "when it is won" (F13); People counts the spoiler act
  (screen 8); the folded lede (screen 9).
- a game's flags: one entry each, with capitals and the game's title (screen 10).
- a game's own words: Hard by role (F9); "Hard fight" and "29 nerve, 32 on Hard" (F7, first-timer 3); the manual's deck
  list (F10); the Name Tags link (F11); no "0 energy" (F12); the bonus line and the article (F13); Starstruck (F15);
  Rule and Rules (first-timer 7); the front page lines (F8, first-timer 2, 4, 5, 6).
- a map's stops: linked from the basics, with glossary entries and tooltips (first-timer 5).
- a game's intents: no empty chip; the call and cut chips; the glossary key (F3, screen 3).
- the starter deck page (screen 11).
- the site's frame: wide screens and the tile chips (screens 12, 13).
- pictures: picture bytes only; finals that are pointers are named; this checkout's finals; the report's note
  (first-timer 1).
- the site's script: pass-through until held, and a right click holds the nested one (screen 5); the nested box clear
  of its parent at three sizes (screen 4); the held box placed in the page (screen 7).

Round 1's Hard test now reads "of its nerve, rounded up". The two picture tests now use files with real picture bytes,
so they pass whether this checkout's art was pulled or not. `yard/packages/wiki/test/fake-dom.ts` now places a box by
its style and the page's scroll.

Also run:

- every wiki test, 231 of 231;
- the harness's wiki tests (`wiki-pages`, `wiki-terms` and `shelf-build`), 33 of 33;
- the shell's no-game test, 4 of 4;
- tsc on the wiki, the test project, the harness and beast: all clean.

## Asks filed

- `W1-glyph-module` (graphics): the glyph drawings as a module the wiki can import without React.
- `W1-card-explains` (gameplay): the 19 card texts that explain their mechanic (F16, LN495).
- `W1-tip-words` (gameplay): "the plan names" should say "the map names".
- `W1-nan-lines` (gameplay): Nan's opening line comes before she is introduced.
- `W1-flag-name` (gameplay): "Gain Ruth, held." (F13, second item).
- `W1-text-title` (harness): the text game's title, "beast-probe".
- `W1-slot-numbers` (harness): things are numbered by slot.

Still open from round 1, and waited on here: W1-wiki-standins, W1-pages-source, W1-client-terms, W1-drawer-notice and
W1-rule-words.

## Decisions

- **Chip glyphs as words.** A chip shows its glyph's name in words until the client's drawings can be imported.
  Copying the SVG paths into the words lane would fork graphics' drawings. When W1-glyph-module is answered, pass each
  drawing as `glyphs[name].svg`.
- **The flags page title** is "What the run remembers". To change it, edit `own.lines.flags` in
  `yard/games/beast/wiki/index.ts`.
- **"N nerve" for a foe's nerve, and "N nerve left" only in a fight.** To change it, edit `healthSaid` in
  `yard/packages/wiki/src/cases.ts`.
- **The shared builder changes reach the first game**: Rule and Rules, the Hard figure on tiles, the cycle's turns,
  People's count and the starter page. All of these are true there too. To limit one to beast, gate it on the game in
  `yard/packages/wiki/src/site/pages.ts` or `faces.ts`.
- **"Gain Ruth, held."** is left to core and the content (W1-flag-name). The wiki does not reword a close's text.
- **Map stops are linked only in the front page's basics**, not everywhere. Linking "Fight" and "Rest" in every
  sentence would mark hundreds of common words.
- **The flags page's "the front gate"** is kept, because the front page's item 12 already names it in Act 1's words.

## Late notes

There are 162 rows at the last read; LN690 to LN695 were added during the round, each placed at A5 or G3. LN231 is W1's and is taken: the
credits page gives the client's own list, and page.credits-shown passes. Every other row is placed at another stage or
is a direction about the run, so it is not mine.

## Done

- Every finding of looker-rules (F1 to F16), looker-screen (1 to 13) and looker-first-timer (surprise 1, findings 1 to
  8) is either fixed in the words lane with a regression test, or filed as an ask.
- The gate passes 8 of 8, and the build passes 13 of 13.

## Open

Worst first:

- F1 and screen 1: most pages lead with an empty frame. 120 of 123 cards have no final, and the finals in this checkout
  are pointers. Waits on W1-wiki-standins and W1-pages-source.
- F6 and screen 2: the game gives no way into the wiki. Waits on W1-client-terms.
- F5 and screen 6: the credits give two licences. Waits on W1-drawer-notice.
- F2: three rule sentences are false. Waits on W1-rule-words.
- F14: an intent says "mends 6". Waits on W1-rule-words.
- F3: chips show their glyph's name, not its drawing. Waits on W1-glyph-module.
- F13, second item: "Gain Ruth, held." Waits on W1-flag-name.
- F16: card texts explain their mechanic. Waits on W1-card-explains.
- First-timer 8: the tip's "plan" (W1-tip-words), Nan's opening (W1-nan-lines), the text game's title (W1-text-title),
  and numbering by slot (W1-slot-numbers).
