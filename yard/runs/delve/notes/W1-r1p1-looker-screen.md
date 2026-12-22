# W1 r1 p1 looker-screen notes

Lens: the built wiki at every size of SIZE_GRID (1024x768, 1280x720, 1440x900, 1920x1080, 2560x1440), every control and state.
Lane: words, head 39eac48e9c; wiki data uncommitted in yard/games/delve/wiki/.

## Progress
- Read worker.md, brief, late notes (255 rows LN1..LN689; LN34 is the one row placed at W1), p0 solo report.
- Built the wiki into my scratch (`pnpm wiki:build --game delve --out <scratch>/site`): exit 0, 13 own checks ok, 313 pages.
- Browser: the lane's Playwright wants headless shell 1254, the machine has 1260; the probe passes executablePath. Browser jobs run under `node packages/lock/bin/lock.ts --browser`.
- Sweep of all 313 pages x 5 sizes running (measure: h-overflow, smallest text vs screen.text-floor, broken images, overlaps in grid/flex boxes, dead tip keys).
- Seen in markup so far: the King's moves name his helpers' items ("the King's horn", "the bucket ...") as plain text with no link or tip to flags.html (LN496); Call the Rows' chip row shows only Rise 4 for a move dealing 19 twice and calling a miner.
- From markup: People page's four people all draw an empty picture frame (pic-none). Act 3 pages hide the name behind a spoiler fold but the tab title names it (generator pages.ts `tab`, base behaviour since 464c11fb8b). Examples index says "rules at work" (pack.ts default words) against LN449/LN450.
- Wrote controls.mjs (search, galleries, filters, sorts, up-tab, spoilers, tooltips with nesting/hold/edges, keyboard) to run after the sweep.
- Sweep done (out/sweep.json): no h-overflow, no broken image, no dead tip key at any size; smallest text 11px everywhere (under the client's 13px floor at 2560 on 237 pages); overlaps only on starter.html (chips spill) and the card face's rarity corner.
- Shots with web fonts (out/), and without (out-nofont/: at 1024 the nav's Manual is off screen, Examples cut).
- FINDINGS so far: (1) title drawn DELVE! (CSS uppercase on brand and h1) against LN672's "Delve!"; (2) starter.html chips spill over the L112 paragraph at every size; (3) 42 of 52 example pages print raw script ("End the turn with {BraceA}@0,{PickA}@3.", "Answer the course: raise:{Mattock}.", "#3 on 1", "Deck: Brace (BraceA)"), 20 show an empty NOW step; (4) keepsakes: 48 drawn with 12 pictures, cards 120 with 77; (5) People: four empty frames; (6) intent tips ("It hits Wren for N. Her Guard ... walls") hold no linked words, so no nested tip; (7) tab title leaks Act 3 names (base); (8) the King's helper items unlinked to flags.html; (9) "rules at work" on examples index.
- Controls (ctl/controls.json): search, filters, sorts, Upgraded, + tab, address params, spoilers, tips hold/nest/depth/escape/focus all work at all 5 sizes.
- More: 63 of 119 cards' upgrade face reads word for word the same, so "+" changes only the metal in the title; the King's chip row drops the parts a held item stops (Call the Rows shows Rise 4 only; Call a Miner no call chip); the fights index shows 48 fights with 3 place pictures (ask W1-case-plate); at 1024 the depth-2 nested tip covers the held depth-0 tip (glossary).
- Example raw text comes from packages/wiki/src/examples.ts actionText (`End the turn with ${a.payload}`, `Answer the ${a.id}: ${a.payload}`) and cardNamesOf ("Brace (BraceA)"); "#3" from the course module's name(uid) (games/delve/mechanics/course/data.ts:320).
- Late notes re-read: 255 rows, last LN689, none new.
- Next: write run/results/W1/r1/p1/looker-screen.md and return.
- Report written to run/results/W1/r1/p1/looker-screen.md (12 findings, one base line). No browser or server left running. Late notes at last read: 255 rows, LN689 last.
