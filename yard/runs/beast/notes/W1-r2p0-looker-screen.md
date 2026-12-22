# W1 r2 p0 looker-screen: notes

- Start. Lane: words lane of beast (`pnpm yard stage where W1 --game beast`). Late notes read: 156 rows, last LN682.
  Only LN231 is placed at W1. Last round: run/results/W1/r1/p1/looker-screen.md (20 findings) and fixer.md.
- Plan: build the wiki from the lane into my scratch, sweep every page at the five grid sizes, use every control,
  read the wiki inside the game's client; re-check r1's 20 findings against this round's build.
- Built the wiki from the lane at eec6c61c8 (clean) into scratch build/site: 356 pages, 13 of 13 own checks pass,
  57 of 57 examples, 47 of 47 statements. The lane's art is LFS pointers; the build copies 25 pointer files under art/.
  Made build/site-art with the real bytes from the trunk's LFS store (all 25 present) to judge pictures as hosted.
- Client built from the lane (shell vite build, --outDir scratch/game) with ask.json and the site copied to wiki/ as the
  shelf build now does (ee853109c). Client still gives no `terms` (W1-client-terms open).
- Sweep running (tools/sweep.mjs, browser slot).
- Sweep done (356 pages x 5 sizes, site-art): no sideways scroll, nothing past the edge (People's busts at -6 px are
  clipped inside their circles), no clipped words (only .vh screen-reader spans), no page errors (favicon 404 only),
  no dead tip key, no broken picture. Smallest text 11 px; 262 of 356 pages under 13 px at every size.
  Pictures: 7,033 frames, 556 with a source. Pages leading with a picture: cards 3 of 124, trophies 0 of 59,
  enemies 6 of 43, fights 45 of 62 (17 Act 3 folded), examples 57 of 58. Front page tiles: cards 0/4, trophies 0/4.
- Controls done (5 grid sizes + 844x390, 390x844): search, filters, counts, sorts, reload, toggles, + tab, tables,
  folds, focus all work. Hold works (right click, red border), nest to depth 3 and stops, click inside opens the page,
  click outside and Escape close. 390x844 probe could not reach folded selects (probe's limit, off grid).
- Tips probe: nested explanations cover the one they came from (tip-1 covers 25% of tip, tip-2 19% of tip-1 at 1024
  on the quick start); a held explanation stays fixed on screen when the page scrolls, over other text, away from its
  word; word to word downward lands in the first word's explanation in 1 of 7 slow moves, 2 of 7 fast.
- Carried from r1, still so: credits 3.0 vs 4.0 (W1-drawer-notice); Flags label above its line, workshop title;
  2560 narrow column with 11 px words; no starter-deck page (manual section only). People names all 17 Act 3 fights
  in the open while the fights index folds them.
- Late notes re-read: 156 rows, none new.
- Close-ups, links and the game pass done. Intent icons are blank: the sprite's symbols are empty, because
  yard/games/beast/wiki/index.ts gives no `glyphs`; chip tips say only "Intent icon / hit". All 38 filtered gallery links
  match their words. In the game, at all five sizes: no Rules control; a word inside a held card opens nothing; WIKI on a
  held card opens the panel (W1-client-terms still open). Fights index lede still says every fight is folded.
- Report written: run/results/W1/r2/p0/looker-screen.md, 13 findings. No asks filed (every fix is in the words lane or
  under an open ask). Late notes re-read: 156 rows, none new. Browsers and servers closed.
