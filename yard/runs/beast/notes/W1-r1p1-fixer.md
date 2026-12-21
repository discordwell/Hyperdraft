# W1 r1 p1 fixer: notes

## 2026-12-20 start

- Lane: yard/beast/W1 (words). Paths: yard/packages/wiki/**, yard/games/beast/wiki/**, game.json's wiki line.
- Late notes read at start: 156 rows. LN231 is W1's. Bearing on the wiki though placed elsewhere: LN124 (trophy,
  prize money words), LN356 (Used up), LN12/S1-Q1 (licence 4.0), LN412 (names in words free).
- Inputs read: looker-rules (19 findings), looker-screen (20), looker-first-timer (4 surprises, 12 findings), p0 notes.
- Lane state: p0's work uncommitted in the lane (packages/wiki changes, games/beast/wiki/ new).

## Fixes so far (2026-12-20)

- packages/wiki cases.ts: a map game's "How you reach it" from core MapRules (kind, spine row, own row, follows, the
  walked-past flag, the boss at the last stop); flags set by going past a stop, in that case's act; the game's verb
  ("winning"); pays omit zero money and zero heal, relics by the game's word; "Hard fight" for elite on a map; waves say
  "won" in a game with no steps; the last boss's pay in the game's words.
- packages/wiki pages.ts: relic word everywhere; glossary only kinds with terms, term page lines (own.termPages);
  own parts on fight and enemy pages (own.caseParts, enemyParts); Steps and "N steps" only in a game with steps; no
  empty Scene or reach section; a map game folds only the spoiler act's fight pages; one-deck games show no deck;
  type filter only types present; intent's stray "4x2"; empty differ rule line.
- packages/wiki manual.ts: own.runParts as sections; enemy parts in the enemy table.
- packages/wiki assets.ts: tooltips enter/hold (right click)/nest 3 deep/click through; tips carry linked html;
  gallery icon filter word by word; empty-gallery line.
- games/beast/wiki/parts.ts (new): bonus step, cells' pay, hiders, calls, gate queue; push/class/hides/count; the map,
  shop, rest, Nan's opening, starter deck, Hard.
- games/beast/wiki/index.ts: front page (Quiet, Site, Nan, dare clears, two new items), own parts wired.
- games/beast/wiki/terms.ts: Fright falls, push/class, caged, head, Creeped Out halves, dare/forfeit timing, Cornered's
  number, Counted forms.
- Gate W1: 8 of 8 pass. Late notes re-read: 156 rows, none new.

## Second half (2026-12-20)

- Pictures: packages/wiki/src/pictures.ts fills each frame whose art key has a final (pack games; the first game's client
  keeps filling its own) and the build carries the files under art/. Beast's table (games/beast/wiki/index.ts) maps the
  three cards the client maps, every fight's room or act plate, and Ruth, Nan, the runner and the Porter. 25 finals on
  556 frames. In this checkout the finals are LFS pointers, so the browser drops them; with the art pulled they show.
- More shared fixes: "An Unknown stop"; a move's name links no term; long titles set smaller; the home tab says its
  name once; an empty Play section left out; the status-icon sentence only when a status has an icon; the glossary says
  how to hold a tip; the + tab off the rarity corner; a busy person's tile spans its row; filters unstick on short
  screens; the relic word in the manual and on every medal; an elite's role in a map game's word ("Hard"); the used-up
  pile by the game's word in examples.
- Beast: the Hard line says "rounded up" (core difficulty.ts mulBpsCeil).
- Tests: packages/wiki/test/map-game.test.ts (17, on beast's built pages, with a fake DOM for site.js in
  test/fake-dom.ts); pages.test.ts takes an example with no Play. Each map-game test fails with its fix reverted (two
  revert rounds, restored from scratch backups, files compared equal after).
- Browser check (one chromium, closed): hover shows, the pointer can enter, right click holds, a word inside nests,
  off-pointer drops the unheld one, a click outside drops all; ?icon=heal shows 1 of 42; the two empty-gallery lines.
- Checks: wiki tests 202 of 202; harness wiki tests 32 of 32; client wiki-art and contrast tests pass; tsc wiki, beast
  and tsconfig.test clean; full beast build 13 of 13 own checks; four-dollars changes only the intended shared ones;
  W1 gate 8 of 8.
- Asks filed: W1-shelf-wiki, W1-pages-source, W1-shell-words (harness); W1-rule-words (gameplay); W1-wiki-standins
  (graphics).
- Late notes re-read: 156 rows, none new.
