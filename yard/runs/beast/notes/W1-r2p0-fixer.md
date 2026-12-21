# W1 r2 p0 fixer: notes

## 2026-12-20 start

- Lane: words lane of beast, branch yard/beast/W1, head eec6c61c8, clean tree.
- Late notes read at start: 156 rows. LN231 is W1's (placed W1). Bearing on the wiki though placed elsewhere: LN356
  and S1-Q1 (credits licence), LN124 (words), LN412, LN676.
- Inputs read: looker-rules (F1 to F16), looker-screen (1 to 13), looker-first-timer (surprise 1, findings 1 to 8),
  r1 fixer report and notes. No open ask to words.

## 2026-12-20 fixes written (packages/wiki, games/beast/wiki)

- Pictures: a final counts only when its bytes are a picture; pointers are named in the build report (first-timer 1).
- Intents: glyph names and lines in beast data, a chip shows its name in words where no drawing; the cage's cut and call
  draw their chips (F3, screen 3). Drawings wait on ask W1-glyph-module (graphics).
- Porter: a cycle with idle turns names its turns, "On turns 1, 3, 5 and so on" (F4). Also changes four-dollars' Rosa's
  Back Room the same way (checked against its pattern).
- Role "Hard fight", nerve as "29 nerve, 32 on Hard" on tiles and tips, "Nerve" heading (F7, first-timer 3).
- Front page lines (F8, first-timer 2, 4, 5, 6); Hard line by role (F9); manual deck list (F10); Name Tags link (F11);
  no-energy example line (F12); bonus line, article, "When it is won" (F13 1, 3); Starstruck line (F15).
- Screen: tooltips (4, 5, 7), People counts Act 3 fights (8), fights lede (9), flags entries and title "What the run
  remembers" (10), starter page (11), wide screens (12), tile chips at foot (13). Rule/Rules (first-timer 7).

## 2026-12-20 tests and checks

- packages/wiki/test/map-game.test.ts: 25 tests for round 2; all 42 pass. With HEAD's wiki sources swapped in (a copy,
  restored after; diff hash checked the same) the 25 fail. fake-dom.ts places boxes by style and scroll.
- All wiki tests 230 of 230; harness wiki tests 33 of 33; shell no-game 4 of 4; tsc clean (wiki, test, harness, beast).
- four-dollars at 4 seeds against HEAD: Rule/Rules, Elite and Boss tiles with the Hard figure, Rosa's cycle turns,
  People counts Act 3 cases, a starter page. No other change.
- Asks filed: W1-glyph-module (graphics), W1-card-explains, W1-tip-words, W1-nan-lines, W1-flag-name (gameplay),
  W1-text-title, W1-slot-numbers (harness).
- Late notes re-read: still 156 rows; nothing new for W1.

## 2026-12-20 later

- Gate (first run): 8 of 8 pass (6 gate, 2 advisory). Full build: 13 of 13 checks, 357 pages, the pointers note.
- Chromium check of the tooltips (lock browser slot, closed): unheld box lets the pointer through, right click holds,
  nested box clear of its parent and in the window, held box stays by its word on scroll, a click outside lets go; at
  1280x720, 1024x768 and 1920x1080. The same script on the HEAD build fails pass-through, clearance and scroll.
- Took first-timer 5's link part too: map stops as glossary entries ("Map stops"), linked with tooltips from the front
  page's basics only (own.ts `stops`, beast parts.ts `mapStops`). Test added; 26 of 43 fail on HEAD sources.
- Glossary key: a drawn glyph no longer repeats its name for a screen reader beside the shown name (four-dollars).
- Late notes re-read: 162 rows now (LN690 to LN695 added, placed A5 and G3).
