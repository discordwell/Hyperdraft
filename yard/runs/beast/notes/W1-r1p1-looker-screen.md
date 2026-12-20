# W1 r1 p1 looker-screen: notes

## 2026-12-20 start

- Lane: the words lane of beast. Scratch: the seat's own (pnpm yard stage scratch W1 --game beast --round r1 --part p1 --seat looker-screen).
- Late notes read at start: 153 rows (LN6 to LN677, S1-Q1, S1-Q2); LN231 is W1's (wiki data gives credits). None else placed at W1.
- Read p0's solo report and notes (what the builder says it built, not trusted).
- Lens: the screen at every size of the size grid, every control and every state shown.

## Survey (2026-12-20)

- Built the wiki from the lane (uncommitted p0 work) into the seat's scratch: 356 pages, 13 of 13 own checks pass.
- Size grid (yard/harness/targets.ts SIZE_GRID): 1024x768, 1280x720, 1440x900, 1920x1080, 2560x1440. Browser slot: 1 (lock.ts --browser).
- Site controls: search box with results, gallery filter forms (cards, relics, enemies), sort, Upgraded and spoiler toggles, the fold button (<=720px), sortable tables (examples, manual), the card + tab, tooltips on [data-tip] (hover, focus, long press), pictures by data-art key.
- Every picture has no src (img data-art with no src; .pic img:not([src]) hidden): the build fills none. The art run's finals hold 8 card, 3 relic and about 12 things' pictures (LFS pointers in the lane).
- Shell build: beast is the first shell-drawn game whose manifest names a wiki; harness/cmd/shelf-build.ts then requires wiki/index.html in the client's dist, which packages/shell/bin/build.ts and vite.config.ts never write. Read from code, to confirm.
- Tooltip (site.js): hover-only, plain text; moving into the tip hides it; right click holds nothing (LN536); no links inside a tip (LN537).
- The client gives keywords, not terms (ask W1-client-terms, open).

## Sweep and controls (2026-12-20)

- Sweep (tools/sweep.mjs): 356 pages x 5 grid sizes. No page scrolls sideways, nothing past the window's edge, no clipped words, no dead tooltip key, no page error. Smallest text 11 px (card type line) at every size; 261 of 356 pages draw text under 13 px at 2560x1440. 16,923 pictures on the site, 0 with a source.
- Controls (tools/controls.mjs) at 1024: search (slash, results, arrows, Enter, Escape, outside click, ?q=) works; gallery filters, sort, Upgraded, spoilers, reload keeps filters; + tab flips; tables sort; folds open; tooltips open inside the window on hover. Moving into a tooltip closes it; right click holds nothing; tooltips hold no links (LN536, LN537).
- Defects seen: Type 'Power' filter matches no card; enemy intent-icon filter matches only enemies with that one icon (site.js listed map lacks icon), so the glossary's 'heal: 1 enemy shows it' link opens an empty gallery; Act 3 chosen with the box unticked shows 0 of 42 with no word why.
- Fight pages: 61 of 62 are folded behind a spoiler with the h1 'An Act 1 fight'; 61 show an empty 'Steps' heading and the index tiles say '0 steps'; 45 show an empty 'How you reach it'. Glossary 'Symbols' is an empty section; examples/first-hand has an empty 'Play'.
- Mislinks: 'count' links to the Counted status in Hype's and head's lines (46+ places); 'Door' in the move 'Stare at the Door', 'Panic' in 'Bite in a Panic'.
- Trophies are called Relics in nav, kinds, galleries; the Hype line on the same page says trophies.
- Credits: Story says shared under the same licence (3.0); Licence part says 4.0 (ask W1-drawer-notice).
- Status pages: the term page lines (how a player comes by a status) are only in ask.json; the static glossary shows the short line alone.
- Shell build: the shell's build writes no wiki/index.html, which shelf-build now requires for beast.
- In-game (client built from the lane into scratch, ask.json from the lane): no Rules control on the title, settings or run bar (shell draws it only with words.terms); a held card's WIKI control opens the panel on the card's page; a click on a word inside a held explanation opens nothing (keywords have no page). Ask W1-client-terms.
- Late notes re-read: 153 rows, none new.

## Report (2026-12-20)

- Close-ups (tools/faces.mjs): + tab covers 80% of an uncommon corner, 39% of a rare's; enemies?icon=heal and hesitate 0 of 42, hit 26; Act 3 chosen unticked 0 of 42; at 1280x720 all 57 example pages start their words below the first view.
- In-game pass at all five sizes: same at each (no Rules control; WIKI on a held card opens the card's page; a word inside a held explanation opens nothing).
- Report written: run/results/W1/r1/p1/looker-screen.md, 20 findings. No asks filed; findings name the open asks W1-wiki-pictures, W1-client-terms, W1-drawer-notice.
- Late notes re-read: 156 rows; LN681, LN682, LN683 new, all placed at A5.
- Browsers and servers closed (each tool closes its browser and server in finally).
