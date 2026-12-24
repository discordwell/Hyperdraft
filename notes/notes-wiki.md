# Lane wiki: notes (go on from here)
- 07:3x read: brief, rules, ENGINE.md, content, words.ts, terms.ts, questions.ts, packages/wiki. Two wikis: the one IN THE GAME (shell panel, from wiki/ask.json: terms, questions of any page id incl. `c:`, `enemyParts`) and the hosted site (packages/wiki build). Pelagic's manifest names no `wiki`, so the hosted one has no page of its own words yet.
- Plan: games/pelagic/wiki/index.ts exporting `wikiData` (how to play, hunters, run parts, stops, glyph words), named in game.json `wiki`; wiki/cards.ts (what each card is good with + the animal's fact) given as questions of `c:` pages.
- First check.ts (before any change): 3 FAIL: opens (Blue Shark, Hagfish Knot, One That Hasn't Eaten: turn_N_dry), manual names Carmine, "now does" in a question's answer.

## 08:20
- Committed on pelagic/wiki, pelagic/main merged in. Worker: 1296 pass, 1 skipped (games/pelagic, harness/checks/wiki, packages/wiki, no client). check.ts: no FAIL.
- New: wiki/odds.ts, wiki/forms.ts, test/wiki-odds.test.ts; exported from wiki/index.ts as `odds` and `upgrades`. Stops and deeds are rules (words.ts `packRules`). `frenzyIsThrough` turns the frenzy's sentences on by itself when the value lane's foes.ts lands (tried with its diff laid on: passes both ways).
- Engine files touched: lean.ts and gang.ts (exports only), index.ts (`rulesAt` adds `packRules`).
- Asks for packages/wiki are on the board, 08:20.

# Lane wiki, second job: RULES shows its signs (brief 23 Dec 22:05; worktree ~/wt/lore, branch pelagic/lore)
- 22:1x read: brief, ADDENDUM-215, Panel.tsx, Layer.tsx, pages.ts, signs lane's board/signs.ts (not landed: ~/wt/signs 1401f7ec0b).
- 22:3x plan. Shell: `WikiParts.index` (the game draws the panel's front) and `WikiParts.page(id, hard)` (sign before the name, body in place of its lines); dialog marked `data-wiki-from="index"` so the skin keeps it wide. Game: client/lore.tsx (lazy), client/wiki/{signs,front,page}.tsx, wiki/hunts.ts (turns as data, wiki/foes.ts says them). Table `Record<GlyphName, …>` so a new glyph without a place in RULES is a type error. One claw in two colours: hers pink, the hunt's mint = two words (strike / Strike N), same with eat, wait.
- Tools: ~/play/wiki/{up,d}.sh, drive.ts (port 5395), my page 5361. Pictures in ~/play/wiki/.
22:53 landed 6420f4e2cb on pelagic/screen: drawers, sign pages, hunter pages. Left: words said twice in terms.ts, unseen hunters' pages, Hard, RULES in a fight, slow line on a build, last pictures.
23:42 landed 22c8394e39: card and keepsake pages, early front, idleRules, bosses. Left: slow line on a build, Hard's numbers, RULES in a fight (540 px panel), words said twice, last pictures.

## 12-24 00:42 hints (ADDENDUM-229)
- landed 2bc3215d39 (stars, health's name in a built page, where a keepsake is found, larger cards, plain hunter lines, bosses); words of terms.ts said once: landing after it (task bvqldleh2).
- the slow index.html (267 KB) is the lead's to mend.
- NOW: Pelagic's content for the common wiki as data in yard/games/pelagic/wiki/: how to play, ways to win (from won runs), ten beginner faults, a line against each hunter, cards' good-with. A test that each id exists; each claim checked against the engine. Bosses' new lines from lanes bosses and carmine.
- 01:50 hints written, all played (test/wiki-hints.test.ts, helps.ts, hints.ts), merged on 6b4ca820d2, committed; checks queued (/tmp/wiki-checks.log). Then: land, board line, look why a hunter's picture stays empty after 3 s on the desk (load 40, or the merge?), final report.
- 02:42 landed 79ec58923e: hints.ts, helps.ts, page shows them, OWED names boss-1c, 3, 3b, 3c. Left: is a hunter's picture late on the desk page because of load only?; stop 5361; final report.
- 03:09 all pictures right (a busy machine draws a frame in two seconds: ~/play/wiki/pages2.sh waits by frames), client lore, lore-built, look, words 39 green on 79ec58923e. 5361, 5362, 5395 closed. Done; owed lines: boss-1c, 3, 3b, 3c.
