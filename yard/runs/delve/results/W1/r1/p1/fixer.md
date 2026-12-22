# W1 r1 p1 fixer: delve's wiki after the first look

Stage W1 (wiki, manual) of `delve`, round r1, part p1. I fixed the findings of the three lookers
(`run/results/W1/r1/p1/looker-rules.md`, `looker-screen.md`, `looker-first-timer.md`) at their causes in the words
lane: the generator `yard/packages/wiki/` and the game's wiki data `yard/games/delve/wiki/`. A need in another lane is
an ask in `run/asks.jsonl`. Nothing is committed.

## Where the gate and the build show it

- `pnpm yard check --stage W1 --game delve`: all 8 pass (page.credits-shown, wiki.pages 314 pages, wiki.rule-word 906,
  wiki.term-figures 42, wiki.term-makers 168, wiki.term-unused 48, and both research advisories).
- `pnpm wiki:build --game delve`: 13 of 13 of the build's own checks hold, in its report's `checks.html`: a page and a
  picture for every thing (wiki.pages), every glossary term in card and relic text linked, 46,569 links that all resolve,
  card text matching effects (344 texts), 52 of 52 examples passing, no strategy, owner quotes, dates or rulings in
  player text, and a front page that says how the game differs. The manual has 8,188 words in 11 sections and nothing
  past Act 1. The credits page lists the six credits.
- The first game still builds the same pages: `pnpm wiki:build --game four-dollars` gives 376 pages with 13 of 13 checks
  holding, and the same files as before the round. 27 of those files read differently; see Decisions. Beast builds 362
  pages with 13 of 13 holding, and it gains `run.html`.
- A browser probe at the five sizes of `SIZE_GRID`, with the web fonts blocked, found the starter's card chips over no
  sentence, all 11 nav links in view with no sideways scroll, and no text under 13px. The same probe found 124 to 207
  overlaps, a cut nav at 1024 and 11px text on the build from before the round. The browser is closed.

## What was fixed, by finding

**The example pages (looker-screen 1, looker-rules F2; LN34, LN40).**
- A game now says its module's acts in its own sentence ("End the turn with Cairn 2 on block 3 and Drive Home 2 on
  block 4."; "At the forge, raise Mattock.").
- It names cards and foes as the screens do: "Deck: Pick (bluesilver), Brace (stone) ×20", "Crawler 2", "Starving
  Wolf 1". This is `ExampleStyle` in `yard/packages/wiki/src/examples.ts`, opt-in for each game.
- Delve gives its sentences for every module check (`yard/games/delve/wiki/examples.ts`).
- A check step that says nothing is dropped, so no page opens on an empty "Now".
- A standing card's pile line reads "Standing, or gone for the fight", not the chassis's "exhausted" (LN40).
- On all 52 pages, a scan finds no `{`, `@`, `#n on n`, example label or empty step.

**Links to the wrong word (looker-rules F1, F3, F15; looker-first-timer F2, F3; LN450).**
- Reach links only "Reach", "reaches past" and "a hit that reaches" (`yard/games/delve/wiki/terms.ts`).
- The wiki's own lines say "comes to" for the Work and the noise.
- "Guard is this game's Block" leaves the genre's Block unlinked. Guard carries the genre's word Block (registry
  `canonical`), and so do keepsake (relic) and gold.
- A foe's move of two words or more is a name (`yard/packages/wiki/src/model.ts` `moveNames`). Inside it no term links,
  only a foe it names: "Face In" and "Dig Under" open nothing, and "Call Another Debtor" still opens the Debtor
  (`yard/packages/wiki/src/site/html.ts` `rich`).

**Starter page overlap (looker-screen 2).** A starter card's faces are their own height (`.starter-card .faces`), so
its chips no longer lie over the page's sentences.

**The title drawn in capitals (looker-screen 3; LN670, LN672).** The masthead and the front page's heading draw the
title as written: "Delve!".

**The + that changed nothing, and the repeated Tiers list (looker-screen 4).**
- A card gets no + and no second face where the upgraded face reads the same (`upgradeShows`).
- Where every tier's words match, the Tiers list is one line: "The same words at every tier, from Temper (wood) to
  Temper (roots-metal)."

**The King's chips and items (looker-screen 5, 6; looker-rules F12, F14; LN481).**
- An `if` whose `then` is empty draws the chips of its `else` (`yard/packages/wiki/src/intents.ts`), so Call the Rows
  shows Hit 19×2, Calls one in, Rise and Mends.
- The thing a flag says you hold ("the King's horn") links to its entry on the flags page, with a tooltip
  (`heldThing`).
- Each entry says which of a foe's moves it changes (`yard/packages/wiki/src/cases.ts` `flagFacts`).
- The page is titled "Taken from the King's keepers". Nothing counts the items out of four.

**Tooltips (looker-screen 8, 9).**
- An intent icon's tooltip links its words, so a held Hit tip nests into Guard and walls.
- The icon lines say "the number beside it", not "N".
- A third tooltip stands clear of every one under it, not only its parent (`yard/packages/wiki/src/site/assets.ts`).

**Nav and text size (looker-screen 11, 12).** The nav wraps to a second row and never scrolls its links away. No text is
under 13px.

**"Work" on the examples index (looker-screen 10, looker-rules F16; LN449).** The lede is "Fights played move by move,
every random result stated, each showing a few of the rules."

**The front page (looker-first-timer F1, F4 to F11; looker-rules F11; LN439, LN440, LN461).**
- `yard/games/delve/wiki/index.ts` adds:
  - a fight's own later foes and when they come;
  - Hard's Rubble and the heal after each fight;
  - the found-cards draw;
  - Edge, Cairn and Cracks;
  - the face's tier limit;
  - the act's count with each fight won and the first turn's tell.
- "The rest will be familiar" is gone.
- The mark and tell entries are in words the screen shows.
- The run page gives offered cards' tiers by act.
- That makes 0 of the 5 surprises the first-timer counted still unsaid on the front page.

**Missing mechanics (looker-rules F6, F7, F9, F10; LN469, LN480).**
- Each fight page says what its noise brings in, and in the caves that unlit night things are Ravenous 3.
- Each foe page says what the foe snaps back for, and whether it is a night thing that shies.
- A new page, "Between fights" (`run.html`), holds:
  - the map;
  - what a fight pays (heal, gold, card odds, the rare's rising chance, offer tiers by act);
  - the Trader's stock and prices;
  - each act's events with their choices, prices and odds.

  Act 3's events are folded behind a spoiler. The manual leaves out Act 2's and Act 3's events.
- The map's stops have tooltips.

**Rise given to whom (looker-rules F8).** A foe that puts a status on other foes is said apart: "Den Mother gives Rise to
other foes by its moves." (`yard/packages/wiki/src/roles.ts`).

**Shies and mends (looker-rules F18).** Both are terms now.

**Smaller faults (looker-rules F17, F20, F22; LN370).**
- A move a sequence names twice is "Roll again".
- An Act 3 example is titled by its rules ("Act 3 example of rule 4"), and a rule shown only there links "an Act 3
  example".
- The Fights tile shows each place's picture once.
- The People page reads "Who you meet on the way.", with a line for each person and pictures:
  - Marl, Tansy and Keld by their busts;
  - the tinker by his event's pack.
- Keld, whom the rules name, now has an entry, and the rules page links it.

**Card pictures (looker-rules F4; LN471, LN491).** The generator now draws a card as the glyph its face shows, wherever
the client's `GameClient.wiki.cardFace` says the face has no picture (`faceGlyph` in
`yard/packages/wiki/src/pictures.ts`, `yard/packages/wiki/bin/which-game.ts`). Delve's client does not give `cardFace`
yet, so its 44 cards still show the stock picture until ask W1-card-face is answered.

## Asks filed (`run/asks.jsonl`)

| id | to | what |
|---|---|---|
| W1-card-face | graphics | give delve's client `wiki.cardFace` so the 44 unillustrated cards show their glyph |
| W1-keepsake-looks | graphics | 48 keepsakes share 12 pictures, and cards share too |
| W1-people-drawn | graphics | the wild sheep and Tansy's mule are drawn nowhere |
| W1-fold-count | gameplay | rules 9 and 10 say the Fold counts itself; the engine does not |
| W1-rule-words | gameplay | "scaler", an undefined "step", "Work fires", "the first morning's", "a set-down light" |
| W1-reach-word | gameplay | rules 5 and 30 and the example titles say "reaches" for "comes to" (LN450) |
| W1-drive-home-line | gameplay | "You find Cairns among the rewards." is no effect |
| W1-stone-names | gameplay | a card and a foe are both Standing Stone |
| W1-king-mends | gameplay | the bucket clause on all five of the King's moves makes his sentence 173 words long |
| W1-play-title | gameplay | the text game prints "delve-probe" for its title |
| W1-play-keepsake | gameplay | the text game never shows a keepsake's words |
| W1-play-chassis-lines | gameplay | "The Shop:" and "Not in the fight: Marl." |
| W1-hidden-intent | gameplay | a hidden intent's next move is named |

The text game (`yard/packages/protocol/`) is the gameplay lane's in `yard/harness/run/lanes.ts`, so its asks go
there. W1-case-plate, filed earlier, stays open for each fight's own picture.

## Tests

The tests are in `yard/packages/wiki/test/look-fixes.test.ts`. There are 22, and each fails without its fix. The wiki
suite passes, 218 tests in 24 files. The one file that does not run is `map-game.test.ts`, which cannot load in this
sparse lane: it reads `art-runs/yard-beast`, which the lane does not hold. Its tooltip cases are unchanged by the
new placement, because a second tooltip's four places were always clear of its parent. The harness's
`wiki-pages.test.ts` and `wiki-terms.test.ts` pass.

## Decisions

- **Generator fixes also change the first game's pages, which keep the same files.**
  - The 27 changed files read differently in these ways:
    - the title is drawn as written;
    - the nav wraps;
    - no text is under 13px;
    - "Hooked Pole again";
    - its Act 3 examples are named by their rules and linked from those rules;
    - "Duck Away" no longer opens the card Duck;
    - "Mr. Ashworth's letter" links its flag.
  - The alternative was an option for each, to keep its bytes. To overrule, put each behind a `PackWikiData` field.
- **Example style is opt-in.** Four-dollars and beast keep their labels. To overrule, make `shown` the default.
- **The run page is generic.** Beast gains `run.html` from its existing run parts. To overrule, build the page only for a
  game that asks for it.
- **The enemy page names its moves in full.** I tried naming each move only, since the intents list above writes it
  out, and reverted it: the build's own pattern check needs each move's words on the page. The King's length goes to
  ask W1-king-mends. To overrule, let the check read the intents list.
- **Card pictures use the shell's existing hook** (`GameClient.wiki.cardFace`), not a new field in the wiki data. To
  overrule, have delve's wiki data load the client's `windowGlyph` through vite.
- **Upgrades with the same words get no + and no second face**, and their Tiers list is one line. To overrule, say what
  a tier changes for such a card.
- **The tinker is drawn by his event's pack**, and Tansy and Keld are on the People page because the rules and stops
  name them.
- **Some words are mine:**
  - the flags page's title, "Taken from the King's keepers";
  - the pile line, "Standing, or gone for the fight";
  - the People lede, "Who you meet on the way."
- **The snap and Ravenous figures** are on foe and fight pages, not in terms, because wiki.term-figures holds a term's
  figures to its rules.
- **Spoiler pages keep their tab titles**, a base choice.

## What was done

Every finding of the three looker reports is fixed in the words lane or filed as an ask. The fixes are in the generator
(`yard/packages/wiki/`) and the game's wiki data (`yard/games/delve/wiki/`). The gate and all three games' builds pass,
and 22 regression tests were added.

## What is open

Each item waits on its ask:
- W1-card-face: 44 card pictures. This is the worst open item, since those pages lead with a picture the game does not
  show.
- W1-keepsake-looks: shared keepsake and card pictures.
- W1-case-plate: fight plates.
- W1-fold-count: the Fold rule.
- W1-rule-words and W1-reach-word: rule words.
- W1-king-mends: the King's sentence.
- W1-drive-home-line, W1-stone-names, W1-people-drawn.
- The text game: W1-play-title, W1-play-keepsake, W1-play-chassis-lines and W1-hidden-intent.
