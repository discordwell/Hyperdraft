# W1 r1 p1: fixer

The wiki generator now reads a map game the way the game plays: fights reached by map stops, no steps, no zero pay,
the game's own words, its own parts, pictures from the art run, and tooltips that hold and nest. The W1 gate passes
8 of 8. The rest of the findings are filed as asks to the lanes that own them.

## Gate

`pnpm yard check --stage W1 --game beast`: 8 of 8 pass.

| Check | Where the build shows it |
|---|---|
| page.credits-shown | `credits.html`: the client's credit list, then the Licence part |
| wiki.pages | 356 pages, each led by its picture frame; 25 finals fill 556 frames |
| wiki.rule-word | rule words linked on every page; terms in `yard/games/beast/wiki/terms.ts` |
| wiki.term-figures | every figure in a term line backed by its rules or status note |
| wiki.term-makers | each status's page lines list the cards and trophies that give it (`glossary.html`) |
| wiki.term-unused | all 36 terms are words the game says (Counted by its own forms) |
| research.entries-list, research.names-list | advisory, pass |

A full build (`pnpm wiki:build --game beast`) passes all 13 of the wiki's own checks: 356 pages, 26,250 links, and 47 of
47 behaviour statements over 400 seeds.

## What changed

Shared generator (`yard/packages/wiki/`):

- **Map reach** (`src/cases.ts`). On a map, "How you reach it" names the stop kind, the spine row, the first row, the
  pool it is dealt from, the fight it follows, and what going past it does. The boss is at the last stop. Flags set by
  going past a stop sit in that fight's act.
- **No steps.** A game with no steps shows no Steps heading, no "N steps", and no empty Scene or reach section.
- **Pay.** Zero money and zero heal are left out. The last boss's pay is said in the game's own words.
- **Words.** The game's word for a relic appears in the nav, indexes, medals, crumbs, search, tips and the manual. An
  elite's role is the map's word ("Hard"), and the used-up pile has the game's name in examples.
- **Folds.** Outside the spoiler act, a map game's fight page is not folded and shows its name.
- **The game's own parts** (`src/own.ts`: `caseParts`, `enemyParts`, `runParts`, `termPages`) appear on fight and enemy
  pages, as manual sections, and as glossary page lines.
- **Pictures** (`src/pictures.ts`). The build fills each frame whose art key has a final, carries the file under
  `art/`, and the link check accepts it. This applies to pack games only: the first game's client still fills its own.
- **Tooltips** (`src/site/assets.ts`):
  - hover shows a tip, and the pointer can move into it
  - a right click or a long press holds it
  - a word inside a held tip opens its own tip beside it, up to 3 deep
  - a click outside closes them all
  - tip words carry their links
- **Gallery.** Filtering by icon matches any of an enemy's intents. An empty result says why by the grid.
- **Smaller fixes:**
  - "An Unknown stop"
  - move names link no term
  - long titles are set smaller
  - the home tab says the site's name once
  - an empty Play section is left out
  - the status-icon sentence appears only when a status has an icon
  - the glossary says how to hold a tip
  - the + tab is moved off the rarity corner
  - a busy person's tile spans its row
  - filters unstick on short screens
  - a one-deck game shows no deck
  - only the card types that exist are listed
  - a stray "4x2" is hidden

Beast's wiki data (`yard/games/beast/wiki/`):

- **`parts.ts` (new):**
  - each fight's bonus, prize money, hiders, calls and gate queue
  - each thing's push, class, hiding and count
  - the map's stops, the Shop, Rest, Nan's opening, the starter deck, and Hard (nerve rounded up)
- **`index.ts`:**
  - the picture table: the client's three card finals, each fight's room (`ROOMS`) or act plate (`ACT_PLATE`), and
    Ruth, Nan, the runner and the Porter
  - the front page corrected (Quiet, the Site, Nan, dare timing), with two new items: a passed Hard fight waits for
    you, and what counts only some cards. The front page is 682 words; its limit is `front-page.words`.
- **`terms.ts`:** Fright, Push, Class, Cage, Head, Creeped Out, Dare, Forfeit and Cornered say what the engine does.
  Counted links only a thing's own count.

The first game's site changes only by these shared fixes:

- Move names no longer link a term.
- An empty Play section is left out.
- Long titles are set smaller.
- The home tab title is the site's name once.
- The glossary lede says how to hold a tip.
- The stray "8x2" is gone.
- The assets changed.

## Tests

- `yard/packages/wiki/test/map-game.test.ts` has 17 tests on beast's built pages. They cover map reach, steps and empty
  sections, zero pay, the open fold, the flag act, the relic word, Hard and used up, Counted, move names, own parts,
  glossary pages, the tab and long titles, filled pictures, finals and carried links, tooltip hold and nest, the
  gallery icon match, and the empty-gallery lines.
- The tooltip and gallery tests run `site.js` in a small fake DOM (`test/fake-dom.ts`).
- Each test fails with its fix reverted. I checked this in two revert rounds and restored the files.
- `yard/packages/wiki/test/pages.test.ts` now accepts an example with no Play section.
- Test runs:
  - wiki package: 202 of 202
  - harness wiki tests: 32 of 32
  - client wiki-art and contrast tests: pass
  - typecheck: clean
- One browser check, on the built site, confirmed:
  - hover, enter, hold, nest and the click-outside drop
  - `?icon=heal` shows 1 of 42
  - both empty-gallery lines

## Asks filed (`run/asks.jsonl`)

- **W1-shelf-wiki (harness).** The shelf build refuses beast while the manifest names the wiki, because the shell's
  build has no `wiki/index.html`. Of W1-wiki-pictures, only hosting the built site is left.
- **W1-pages-source (harness).** wiki.pages should count a frame as a picture only when it has a source.
- **W1-shell-words (harness):**
  - "exhaust" in `packages/protocol/src/names.ts`
  - "Window: empty" has no term
  - "Not in the fight: Ruth." gives no reason
  - a keyword in the shell's `Card.tsx` has no wiki page
- **W1-rule-words (gameplay):**
  - false rule texts: cage.nerve, cage.push, cage.loud
  - an intent says "mends" where the game says "gets back"
  - "[scene/a1-close]" is printed
  - Name Tags' wording
- **W1-wiki-standins (graphics).** The client's stand-in drawings as SVG by art key, for the frames that have no final.

Still open from p0: W1-drawer-notice, W1-client-terms, W1-wiki-pictures and W1-probe-choice.

## Decisions

- **Card text that explains mechanics stays (F18).** It is the game's words, and LN495 allows it.
- **Only finals the client itself draws are mapped.** The art run's older finals are named for cut cards and trophies.
- **The quick start keeps one bridge to the genre's word:** "Trophies are this game's relics."
- **Pictures show only where the art is pulled.** In this checkout the finals are LFS pointers, so the site drops them
  and shows each frame's drawn ground.

## Done

- The gate passes 8 of 8.
- Of looker-rules F1 to F19:
  - fixed in the wiki: F2 to F4, F7, F9, F10, F13 to F16 and F19
  - fixed in the wiki's terms and front page, with the rule texts asked: F5, F6 and F8
  - fixed in part: F1, F12 and F17
  - open by ask: F11
  - kept by decision: F18
- Looker-screen:
  - fixed: 4 to 9, 11, 13 to 16 and 20
  - fixed in part: 10 and 18
  - asked: 1 to 3 and 12
- First-timer:
  - fixed: findings 1 to 10, and surprises 1 to 4 in the wiki's words
  - asked: 12
  - left as the game's words: 11, nerve counted two ways

## Open

- The shelf build refuses beast while `game.json` names the wiki (worst 3). Ask: W1-shelf-wiki.
- The game has no way into its wiki apart from a held card's WIKI control (worst 3). Ask: W1-client-terms.
- Frames with no final stay empty, and wiki.pages still passes them (worst 2). Asks: W1-wiki-standins, W1-pages-source.
- The rules page and the manual quote three false rule sentences (worst 2). Ask: W1-rule-words.
- The credits page shows the client's CC BY-SA 3.0 line beside the wiki's 4.0 (worst 2). Ask: W1-drawer-notice.
- The shell's and the protocol's words (worst 2). Ask: W1-shell-words.
- Small items not done (worst 1):
  - "N nerve left" wraps on some enemy tiles
  - each flag's label stands apart from its line
  - the site keeps a narrow column at 2560 px (a reading, not a gate)
  - the starter deck is a manual section, not a page
  - words that share a root (prize, Hard, count) come from the game's own words
