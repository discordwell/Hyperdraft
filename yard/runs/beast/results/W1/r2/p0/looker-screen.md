# W1 r2 p0: looker-screen

Stage W1 (wiki, manual) of `beast`, round 2, part 0. Lens: the screen at every size of the grid, every control and every
state shown. I looked at the words lane at `eec6c61c8`, with a clean tree. I built the wiki and the game's client from it
into the seat's scratch (`pnpm yard stage scratch W1 --game beast --round r2 --part p0 --seat looker-screen`). I wrote
nothing in the lane and changed no code. Notes: `run/notes/W1-r2p0-looker-screen.md`.

**In one line.** Round 1's layout faults, mislinks, empty sections and gallery faults are mended. Explanations now
hold and nest. But 120 of 123 cards, every trophy and 37 of 42 enemies still lead with an empty frame. The game still
has no way into its wiki. Every intent icon is blank. And a nested explanation covers the one it came from.

## What I ran

All browser work ran in the browser slot (`packages/lock/bin/lock.ts --browser`). Tools are in the scratch's `tools/`,
readings and pictures in `shots/`.

- **Build.** `pnpm wiki:build --game beast --out <scratch>/build/site`: 356 pages, all 13 of the wiki's own checks pass,
  57 of 57 examples, 47 of 47 fight statements.
  - The lane's art is LFS pointers, so the build copies 25 files of 130 bytes under `art/`.
  - For the pictures I judged a copy (`build/site-art`) with the real bytes from the trunk's LFS store, as a hosted build
    with its art pulled shows them.
- **Sweep** (`tools/sweep.mjs`): every page at each grid size (1024x768, 1280x720, 1440x900, 1920x1080, 2560x1440),
  1,780 loads. Each load records sideways scroll, anything past the edge, clipped words, the smallest text, every picture
  (source, loaded, broken), tooltip keys with no entry, and errors. One picture of 30 sample pages at each size.
- **Controls** (`tools/controls.mjs`), at the five grid sizes, plus 844x390 and 390x844 off the grid:
  - search by mouse, keyboard and address
  - every option of every gallery filter against its count, a search that finds nothing, sorts, toggles, reload
  - the + tab, sortable tables, folds, keyboard focus
  - tooltips on four page kinds
  - hover, move in, right click to hold, nest, click inside, click outside, Escape
- **Pointer probe** (`tools/tips2.mjs`): moving from one rule word to the one on the line below, slowly (12 steps) and fast
  (2 steps); a held explanation while the page scrolls; a nest three deep, pictured. All at five sizes.
- **Close-ups** (`tools/faces.mjs`): rarity corners, an intent chip, the empty gallery's line, Flags, and example pages.
- **Links** (`tools/links.mjs`): every link into a gallery with a filter, opened. All 38 counts match the link's
  words ("5 cards with it" shows 5 of 123).
- **The wiki inside the game** (`tools/game.mjs`). I built the client with the shell's vite build and the lane's
  `ask.json`, and copied the site into `wiki/` as the shelf build now does. At each grid size I read the title, Settings
  and the run bar for a Rules control. In the first fight frame I tried a hand keyword, a held card, a word inside it, and
  WIKI.

**What holds, at every grid size.**

- No page errors (only a favicon request fails). No page scrolls sideways, and nothing runs past the edge. No words are
  clipped. Every tooltip key has an entry. Every tooltip opens inside the window. No picture that has a source fails to load.
- Search works by mouse, by keyboard and from `?q=`.
- Every filter's count matches the tiles shown, and no filter option is empty. A search that finds nothing says so. Act 3
  chosen with the box unticked says to tick the box. The intent filter finds enemies with two intents (`?icon=heal` gives 1
  of 42, `hesitate` 2, `hit` 29). A reload keeps the filters. Sorts reorder.
- The + tab flips the card and no longer covers the rarity corner. Tables sort both ways. Folds open.
- Explanations:
  - Hover shows one, and the pointer can move into it.
  - A right click holds it, with a red border.
  - Inside a held one, hovering a word opens its explanation, three deep and no deeper.
  - A click on a word inside opens its glossary entry, in view. A click outside or Escape closes them all.
- Fights are fixed:
  - Act 1 and 2 fight pages are open, named and lead with their room.
  - No "Steps" and no zero pay.
  - Act 3 sits behind a Spoiler fold.
- Fixed elsewhere: "count" links nothing wrong. Trophies are trophies everywhere, apart from the one bridge line. The
  glossary has no empty Symbols section.
- The shelf build now hosts a shell game's wiki beside its page (`ee853109c`, merged into the lane). I served the client
  and its `wiki/` together, and both work.

## Findings for the fixer

Worst first. Paths are from the lane's root. Pictures are in the seat's scratch.

1. **The pictures are still missing (worst 3; L101, L104).**
   - The build fills 556 of 7,033 frames, from the 25 finals.
   - Cards: 121 of 124 card pages lead with an empty slate box. So do all 59 trophy pages and 37 of 43 enemy pages.
   - The one page of every card (`cards/index.html`) shows 120 blank boxes among 123 cards.
   - The front page's Cards and Trophies tiles show 4 empty thumbnails each, and its Enemies tile 3 of 4.
   - The game draws a stand-in for each of these (a card's glyph face, a trophy's medal), and the wiki draws nothing.
   - The asks are open: `W1-wiki-standins` (graphics) for the stand-ins, and `W1-pages-source` (harness), because
     `wiki.pages` still passes an empty frame.

   *See it:* `shots/1024x768/cards__index.png`, `shots/1440x900/relics__index.png`, `shots/1280x720/index.png`.
2. **The game still gives no way into its wiki (worst 3; LN473, LN496, LN537).** I checked this at all five sizes.
   - The title, Settings and the fight's run bar have no Rules control. The shell draws one only when `words.terms` is
     given, and `yard/games/beast/client/index.tsx` gives `keywords` only.
   - Hovering a hand keyword shows its explanation, which has no link.
   - In a held card, hovering "Frighten" opens its explanation beside it. A click on that word opens nothing.
   - A held card's WIKI control, which opens the Rules panel, is the only way in.
   - Ask `W1-client-terms` (graphics) is open.

   *See it:* `shots/game.jsonl` ("title: rules control" count 0, "held card: click the word inside" open false),
   `shots/game/1024x768-held-nested.png`.
3. **The intent icons draw nothing and say nothing (worst 2; LN496, L103).** The glyph sprite on every page has empty
   symbols (`<symbol id="g-hit" viewBox="0 0 24 24"></symbol>`, and the same for heal and hesitate). So every intent
   chip shows only a red pill with a number.
   - This shows on every enemy tile in the gallery, every enemy page's Intents, and the enemy tiles on fight and
     example pages.
   - The glossary's Intent icons section shows three blank circles, each with "N enemies show it" and no line saying
     what the move does. The enemy page's "Intent icon key" link leads there.
   - Hovering a chip shows "Intent icon / hit" and nothing more (`assets/tips.js`: `"i:hit":{"n":"hit","k":"Intent
     icon","d":"","g":"hit"}`).
   - The cause: `yard/games/beast/wiki/index.ts` gives the pack wiki no `glyphs` (`PackWikiData.glyphs` in
     `packages/wiki/src/pack.ts`). The game draws these icons from its glyph set (`yard/games/beast/client/glyphs.tsx`:
     `hit`, with the title "Hit").
   - The enemies gallery's lede says "Filter by intent icon", and the filter is labelled the same.

   *See it:* `shots/faces/1280-glossary-intents.png`, `shots/faces/1280-enemy-moth.png`, `shots/faces/1440-chip.png`.
4. **A nested explanation covers the one it came from (worst 2; LN537).** A word inside a held explanation opens its own
   explanation at the word's right edge. That edge is inside the parent's box, so the new box lies over the parent's
   text.
   - On the quick start and the glossary, at every size, the second covers 25% of the first. The third covers 19% to 49%
     of the second.
   - The covered lines include the parent's other rule words, so they cannot be reached.
   - The code (`packages/wiki/src/site/assets.ts`, `place`) says a nested explanation "stands beside its word, so the
     one it came from stays readable". On screen it does not.

   *See it:* `shots/tips2/1024x768-nest-differ_html.png`, `shots/tips2/1280x720-nest-glossary_html.png`.
5. **A rule word under an open explanation cannot be hovered (worst 2; LN496).** An explanation opens 8 px below its word
   and is 320 px wide, so it covers the next lines. Moving the pointer to a rule word on the next line enters the open
   explanation, which then stays.
   - On the quick start at 1920 and 2560, 8 of 12 slow moves (4 of 12 reached) end on the first word's explanation.
   - On the card page and the cards gallery, 1 to 3 of 12 miss slowly, and more miss fast.
   - The player must move off every explanation and wait before the covered word answers.

   *See it:* `shots/tips2/1024x768-word-to-word.png` (Fright's explanation over "Loud 1" on Bargain Bin), `shots/tips2.jsonl`
   "word to word".
6. **The credits give two licences for one thing (worst 2; B5.26-licence, S1-Q1).** This is unchanged from round 1.
   - The Story part says the setting and SCP-3125 are taken "under CC BY-SA 3.0", with what the game makes "shared under
     the same licence".
   - The Licence part and every page's foot say CC BY-SA 4.0.
   - Ask `W1-drawer-notice` (graphics) is open.

   *See it:* `shots/1280x720/credits.png`.
7. **A held explanation leaves its word when the page scrolls (worst 1; LN536).** It keeps its place in the window, so
   after a scroll it floats over other text, with its word off screen. Seen at every size, on the quick start and the
   glossary.

   *See it:* `shots/tips2/1024x768-held-scrolled.png`.
8. **People names every Act 3 fight in the open (worst 1).** Ruth's tile, under "Met in Act 1", links all 17 Act 3 fights by
   name: Loose Dogs, The Kennels, The Front Gate and the rest. On the fights index those names sit behind a Spoiler fold,
   and each Act 3 fight page is titled "An Act 3 fight". Flags names "the front gate" too.

   *See it:* `shots/1024x768/people.png`.
9. **The fights index says each fight is folded (worst 1).** Its lede reads "each folded away until you open it". Only Act 3
   is folded now.

   *See it:* `shots/1280x720/cases__index.png`.
10. **Flags (worst 1).** This is left from round 1.
   - Each label stands about 17 px above its sentence.
   - Each sentence starts in lower case ("you went past the Hard fight…").
   - The page title is the workshop's word.

   *See it:* `shots/1280x720/flags.png`.
11. **No starter-deck page (worst 1; L112).** The starter deck is a manual section and a Rarity option in the cards gallery.
    It has no page of its own that shows its 10 cards.
12. **The site does not grow at 2560 (worst 1).** The content is a column about 1,070 px wide. 262 of 356 pages draw words
    under 13 px at every size: a card's type line is 11 px. This is a reading, not a gate (`screen.text-floor` is set for the
    game's frames).

    *See it:* `shots/2560x1440/cards__index.png`.
13. **"N nerve left" wraps on enemy tiles (worst 1).** This is left from round 1. At 1440x900, a two-digit nerve
    ("10 nerve left", "14", "19") wraps onto a second line. The chips in one row of tiles then stand at two heights.

    *See it:* `shots/1440x900/enemies__index.png`.

## Late notes

156 rows at my last read, none new while I worked. LN231 (W1: the wiki data gives credits) is taken. The credits page
shows the client's list and then the Licence part, and finding 6 is where they disagree. LN356 and S1-Q1 bear on
finding 6. Every other row is placed at another stage.

## Done

- Built the wiki and the client from the lane.
- Swept all 356 pages at the five grid sizes.
- Used every control at the five grid sizes and two phone sizes.
- Probed the explanations as a pointer meets them, at five sizes.
- Opened every filtered gallery link.
- Read the wiki inside the game at five sizes.
- Checked round 1's 20 findings. Still so: 1, 3, 10, 12, 17, 18 (in part) and 19, which are 1, 2, 10, 6, 12, 13 and
  11 here. Mended: 2, 5 to 9, 11, 13 to 16 and 20. Round 1's 4 is mended, with new faults (4, 5 and 7 here).

## Open

- All 13 findings are open for the fixer. I fix nothing.
- Finding 1 waits on `W1-wiki-standins` and `W1-pages-source`, finding 2 on `W1-client-terms`, and finding 6 on
  `W1-drawer-notice`.
- Not judged: the game's own art; the portrait phone's folded filters (off the grid, the probe could not open them); L84 and
  the front page's surprises (other lenses).
