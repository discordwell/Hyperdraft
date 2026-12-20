# W1 r1 p1: looker-screen

Stage W1 (wiki, manual) of `beast`, round 1, part 1. Lens: the screen at every size of the grid, every control and
every state shown. I looked at the words lane as it stands: its head `d5d099d32` plus p0's uncommitted work. I built
the wiki from it into the seat's scratch (`stage scratch W1 --round r1 --part p1 --seat looker-screen`) and served it
from there. I wrote nothing in the lane and changed no code. Notes: `run/notes/W1-r1p1-looker-screen.md`.

**In one line.** The site lays out cleanly at all five sizes, and its search, filters, sorts, toggles and tooltips
work. But not one of its 16,923 picture frames has a picture. The game's own screen offers no way into the wiki. Every
fight page opens on a closed fold above empty "Steps". The enemy filter drops every enemy with two intents. And
"count" opens the wrong status.

## What I ran

All of it ran under the browser slot, in the seat's scratch. The tools are in its `tools/`, the readings in `shots/`.

- **Build.** `pnpm wiki:build --game beast --out <scratch>/build/site`: 356 pages, all 13 of the wiki's own checks
  pass, 57 of 57 examples.
- **Sweep** (`tools/sweep.mjs`): all 356 pages at each grid size (1024x768, 1280x720, 1440x900, 1920x1080,
  2560x1440), 1,780 loads. Each load records sideways scroll, anything past the window's edge, clipped words, the
  smallest drawn text, pictures and their sources, tooltip keys with no entry, and console or page errors. I took a
  picture of the first view of 24 pages, one or more of each kind, at each size.
- **Controls** (`tools/controls.mjs`), at the five grid sizes plus 844x390 and 390x844 off the grid:
  - **Search.** The `/` key, typing, the result list, the arrow keys, Enter, Escape, a click outside, and `?q=` in the
    address.
  - **Galleries.** Every option of every filter on the cards, trophies ("relics") and enemies galleries, each read
    against the count. Also a search that finds nothing, every sort, Upgraded, Show Act 3, a reload with filters in the
    address, the fold, and the sticky bar while scrolled.
  - **Cards and tables.** The card's + tab, every sortable table header, and both spoiler folds.
  - **Tooltips.** 104 anchors on four page kinds: hover, moving the pointer into the tooltip, a right click, and a click
    through to the glossary.
  - **Keyboard focus** across the masthead.
- **Close-ups and states** (`tools/faces.mjs`): rarity corners under the + tab, enemies with Act 3 chosen, the
  glossary's intent links, and every example page's title height and where its words begin.
- **The wiki inside the game** (`tools/game.mjs`). I built beast's client from the lane with the shell's vite build into
  the scratch (`--outDir`). I added the `wiki/ask.json` that the lane's terms make (`node packages/wiki/bin/ask.ts`),
  which the shell's build would write. At each grid size I read:
  - the title, Settings, and the run bar for a Rules control;
  - in a fight frame (`__yard.frames()`, the first `page:fight`): a hand keyword hovered, a card held by right click, a
    word hovered and clicked inside the held explanation, and the WIKI control.

  The lane's art is LFS pointers, so this build's pictures are blank. I judged none of its art.

**What holds.** There were no page errors and no console errors on any page at any size, apart from the browser asking
for a favicon. No page scrolls sideways, nothing runs past the window's edge, and no words are clipped at any grid
size. The smallest drawn text is 11 px (a card's type line). Every tooltip key has an entry. Every hovered tooltip
opened inside the window, never empty and never over its own word. Search works by mouse and by keyboard, and
`?q=` fills it. Every filter's count agrees with the tiles shown, and a reload keeps the filters. The sorts reorder,
and Upgraded shows every + face. The + tab flips its card, tables sort both ways and the folds open. A click on a rule
word lands on its glossary entry, in view. Focus shows on every masthead control.

## Findings for the fixer

Worst first. Paths are from the lane's root. Pictures are in the seat's scratch.

1. **No picture on any page (worst 3; L101, L104).** Every picture frame on the site is an empty slate box. That is
   16,923 frames over 356 pages, and none has a source (`<img data-art="card/beast_duck">` with no `src`; site.css
   hides an `img` with no `src`). It shows on the front page's tiles, all 123 cards on the one page of every card,
   each card, trophy, enemy, fight and example page, the people's busts, and the "More …" strips. At every size, the
   biggest thing in the first view of a card, enemy or example page is a blank box: 280 px tall per tile on the enemy
   gallery at 1440.
   - The gate's `wiki.pages` passes, because it reads that a frame leads the page, not that the frame has a source.
   - The art run's finals hold 8 card, 3 trophy and about 12 figure pictures. In the place of a card's picture, the
     game's hand draws the card's glyph, and the wiki draws nothing there.
   - Ask `W1-wiki-pictures` (harness) is open. The words lane can fill a source at build time from `pictures` and the
     finals, and can draw the glyph the game draws where no final exists.
   - The check needs an ask to read a source, so a page with no picture fails it.

   *See it:* `shots/1024x768/cards__index.png`, `shots/1440x900/enemies__index.png`, any page.
2. **Naming the wiki in the manifest stops the shelf from building beast (worst 3).** `yard/games/beast/game.json` now
   names `wiki`. When it does, `harness/cmd/shelf-build.ts` (line 109) refuses a build whose client has no
   `wiki/index.html`. Beast is the first game the shell draws that names a wiki. The shell's build
   (`packages/shell/bin/build.ts`, `vite.config.ts`) writes only `wiki/ask.json`, never the static site.
   - The first game's client copies the site in its own vite config.
   - My client build of the lane (vite, `--outDir` to the scratch) holds no `wiki/` at all.
   - The next shelf build at a pin past this change fails with "the client's build has no wiki/index.html".
   - The fix is the shell's (ask `W1-wiki-pictures` asks it to host the wiki; add the refusal to that ask, or file
     one). Otherwise the manifest line waits until the shell carries the site.

   *See it:* `yard/harness/cmd/shelf-build.ts` lines 104 to 110 beside `yard/packages/shell/bin/build.ts`
   `buildClient`.
3. **The game gives no way into its wiki (worst 3; LN473, LN496, LN537).** The client gives the shell `keywords` and no
   `terms`. The shell draws its Rules control only when `words.terms` is given (`Title.tsx`, `Settings.tsx`,
   `RunBar.tsx`), so at every size the title, Settings and the fight's bar have none.
   - In a fight, hovering "Frighten" on a hand card shows its explanation, with no way to its page.
   - A held card has a WIKI control, which opens the Rules panel on the card's page. That is the only way in.
   - Inside a held explanation, hovering "Frighten" opens its own explanation beside it (nesting works). A click on it
     opens nothing, because a keyword has no page (`Card.tsx`: "it has no wiki page").
   - The panel itself works on the lane's `ask.json` (273 pages). The card's page links Fright and Loud.
   - Ask `W1-client-terms` (graphics) is open.

   *See it:* `shots/game/1280x720-title.png`, `-settings.png`, `-fight-held.png`, `-held-nested.png`,
   `-fight-clicked.png`; `shots/game.jsonl`, lines "held card: click the word inside" (`open: false`) and
   "rules controls" (`count: 0`).
4. **On the wiki site, an explanation cannot be held or entered (worst 2; LN536, LN537).** At every size, moving the
   pointer from a rule word into its tooltip closes the tooltip. A right click holds nothing. A tooltip is plain text
   with no rule word marked inside it, so nothing nests and nothing inside it opens a page.
   - The code: `packages/wiki/src/site/assets.ts` (the tooltip block of site.js). `mouseover` hides the tip off an
     anchor, `#tip` has `pointer-events: none`, `contextmenu` is handled only for a long press, and the tip's words are
     escaped text.
   - The shell's `ui/Tip.tsx` already holds, nests three deep, and goes to the wiki on a click.

   *See it:* `shots/controls.jsonl` "tip: hover, move in, right click": `movedIntoTip.shown` false, `links` 0, at all
   seven sizes.
5. **Every fight page opens on a closed fold, and its title hides its name (worst 2; L101).** All 61 fight pages are
   one `<details class="spoiler">` under a title such as "An Act 1 fight". The fight's name, picture, pay and enemies
   are all inside the fold. That includes every Act 1 fight, while the fights index names each one on its tile and
   the enemy pages of Acts 1 and 2 stand open. At 1280x720 the first view is the masthead, the title, one dashed bar
   and the licence line.

   *See it:* `shots/1280x720/cases__beast-tenant.png`, `cases__beast-boss.png`.
6. **Fights show "Steps" the game does not have (worst 2).** Every fight tile on the fights index says "Fight · 0
   steps". All 61 fight pages show a "Steps" heading over an empty list. 45 show "How you reach it" over an empty
   list. A fight's pay line reads "0 prize money; heal 0 health (Hard 0)". Steps are the first game's. The generator
   prints them for a game with none (`packages/wiki/src/site/pages.ts`, the case tile and the case page).

   *See it:* `shots/1280x720/cases__index.png`, `cases/beast-tenant.html` opened.
7. **The enemy gallery's intent filter drops every enemy with two intents, so a glossary link opens an empty gallery
   (worst 2).** The glossary says "heal: 1 enemy shows it" and "hesitate: 2 enemies show it". Each links to
   `enemies/index.html?icon=…`, which shows "0 of 42" and an empty grid at every size. "hit" shows 26, where 29 Act 1
   and 2 enemies hit.
   - The cause is in site.js's gallery filter (`packages/wiki/src/site/assets.ts`). It matches a field in `listed`
     word by word, and any other field whole. `icon` is not in `listed`, so `data-icon="hit heal"` never equals
     `heal`.

   *See it:* `shots/faces/1024-enemies-heal.png`; `shots/faces.jsonl`.
8. **"count" opens the Counted status where it means something else (worst 2; LN450).**
   - 35 links: Hype's line, "A count you build up in a fight", links "count" to Counted on the glossary, the Keywords
     panels of 22 card pages and 11 trophy pages. Hovering it there explains a thing's attack count.
   - 12 links: head's line, "as a door, a cell and a dare count it", does the same with the verb.
   - Move names are split into terms. "Door" in "Stare at the Door" links the door. "Panic" in "Bite in a Panic"
     links panic.
   - Counted's forms in `yard/games/beast/wiki/terms.ts` take the bare word "count", and the site's linker reads move
     names as sentences.

   *See it:* `relics/beast-biscuit.html`, hover "count" in the Hype panel.
9. **One thing, two words: trophies are "Relics" on the site (worst 2; LN124, LN450).** The masthead, the front page
   tile, every trophy page's kind ("Common relic"), its strip ("More common relics"), the fight pay ("a choice of 2
   relics") and the filters all say relic. On the same pages, Hype's line says "cards and trophies", and the game's
   words state relic as "trophy". The quick start bridges it once: "Trophies are this game's relics."

   *See it:* `shots/1440x900/relics__beast-biscuit.png`.
10. **The Flags page (worst 2).**
    - It sits under Fights, and its title is a workshop word.
    - It puts the Hard fights of Acts 2 and 3 under "Act 1" (The Copier, The Captain, The Site Van, The Tall Thing,
      The Fog).
    - It names Act 3's elites, which every gallery hides by default.
    - It says "Set by closing Held."
    - Each label stands about 18 px above its line at 1024.

    *See it:* `shots/1024x768/flags.png`.
11. **An example page's first view shows none of the example (worst 2).** The title is the example's whole sentence in
    the display face, up to 251 px tall, and two blank picture boxes fill the rest of the view. At 1280x720 all 57
    example pages start their words ("Setup") below the first view, and 42 have a title over 150 px. At 1024x768 it is
    49 of 57.

    *See it:* `shots/1280x720/examples__burst.png`; `shots/faces.jsonl` "example pages".
12. **The credits page gives two licences for one thing (worst 2; B5.26-licence, S1-Q1).** The Story part says the game
    takes the setting "under CC BY-SA 3.0. What the game makes from it is shared under the same licence." The same
    is said of SCP-3125. The Licence part below it, and every page's foot, say CC BY-SA 4.0. The Story lines are the
    client's own list, which the page shows as given. Ask `W1-drawer-notice` (graphics) is open.

    *See it:* `shots/1280x720/credits.png`.
13. **A status has no page of its own on the site (worst 2; LN4001).** The brief asks for a page for every status. On
    the site, a status is a glossary entry with its short line and "5 cards with it". The term's page, from
    `terms.ts` `page` with its maker lines ("To give a thing Starstruck, play Selfie, …"), reaches only `ask.json`,
    for the panel inside the game. So a click on "Starstruck" in a card's words lands on one line.

    *See it:* `glossary.html#t-starstruck` beside `ask.json` page `t:starstruck`.
14. **Empty sections (worst 1).** The glossary's jump list leads to "Symbols", a heading over nothing, because the
    generator emits every kind (`pages.ts` `glossaryPage`). `examples/first-hand.html` shows "Play" over nothing.

    *See it:* `shots/1024x768/glossary.png`.
15. **Gallery states that show nothing (worst 1).**
    - A search that matches nothing leaves a blank grid and "0 of 123" at the bar's right.
    - Choosing Act 3 with Show Act 3 unticked gives "0 of 42" and a blank grid. The lede says Act 3 is hidden, but
      nothing by the empty grid says to tick the box.
    - The cards gallery offers Type "Power", which no card has.

    *See it:* `shots/controls/1024x768-cards-empty.png`, `shots/faces/1024-enemies-act3.png`.
16. **The + tab sits on the rarity corner the glossary describes (worst 1).** The glossary says an uncommon card has "a
    small pale blue corner with a diamond". In the gallery the + tab covers 80% of that corner, and 39% of a rare's,
    at every size.

    *See it:* `shots/faces/1440-uncommon.png`; `shots/faces.jsonl`.
17. **The site does not grow with the window (worst 1).** At 2560x1440, the content is a 1,070 px column, and 261 of
    356 pages draw words under 13 px: card type lines (11 px), kinds and crumbs. `screen.text-floor` in
    `yard/harness/targets.ts` gives 13 px for that size. That floor is set for the game's recorded frames, so read
    this as a reading, not a gate.

    *See it:* `shots/2560x1440/cards__index.png`; `shots/sweep.jsonl`.
18. **Small layout faults (worst 1).**
    - Ruth's tile on People squeezes some 30 fight links into a column about 100 px wide, one or two words a line, and
      stretches the tile beside it, at every size.
    - On the enemy gallery, "N nerve left" wraps on some tiles, so the intent chips stand at two heights in one row.
    - The Counting Man's "Peek" carries a stray line, "4x2", under its chip, which reads "4×2".

    *See it:* `shots/1280x720/people.png`, `shots/1440x900/enemies__index.png`,
    `shots/1024x768/enemies__beast-counting.png`.
19. **No starter deck page (worst 1; L112).** The brief lists the starter deck among the generated pages. The site
    gives it as one line of the manual ("You start with … 10 cards") and as a Starter option in the cards filter.
20. **Off the grid, a landscape phone (worst 1).** At 844x390 the cards gallery's sticky filter bar holds 136 px (35%
    of the screen) for the whole scroll. The enemies' bar holds 29%. The fold only starts under 720 px wide.

## Late notes

156 rows at my last read. LN231 (W1: the wiki data gives credits) is taken: the credits page shows the client's list
and the Licence part, and finding 12 is where they disagree. LN356 and S1-Q1 bear on finding 12, and LN412 leaves
names in words to anyone. Every other row is placed at another stage. LN681, LN682 and LN683 came in while I worked,
all three placed at A5.

## Done

- Built the wiki from the lane.
- Swept all 356 pages at the five grid sizes.
- Used every control the site has at the five grid sizes and two phone sizes.
- Read the wiki inside the game, built from the lane, at the five grid sizes.

## Open

- All 20 findings above are open for the fixer. I fix nothing.
- Findings 1 and 2 wait on ask `W1-wiki-pictures`, finding 3 on `W1-client-terms`, and finding 12 on
  `W1-drawer-notice`.
- The check gap in finding 1 has no ask yet.
- I did not judge L84 or the front page's surprises. Those are the rules and first-timer lenses.
