# T7 r6 p0 fixer notes

Started 2026-12-21. Lane: graphics, head 2b3d1a4f4 (the r5 checkpoint), clean tree. Late notes read at start: 241 rows,
LN257 to LN750 (LN749, LN750 placed A6).

## Findings to take (three lookers)

(triage below)

## Work log

## Triage (worst first; FT first-timer, LR rules, LS screen)

W2 mine: LR1 first click no e:/r:/c: page (wiki file loads on hold only); LR2 secret ending one picture (bibleScene
one key a scene; Codex c1 draws a4-free-2..5); LR3 Wright Mend 0 (investigate); LS1 phone map hides ways open; LS2
phone line wraps over Scuff; LS3 phone Walk on below fold; LS5/FT5 pale pages (map page, stops, key, Rest/Fix tiles,
line band); LS6 Stash after fight headed FIGHT WON (wonOf); FT2 fight's spoken line in aria-live only; FT4 phone tap
plays a blank card.
W2 asks: LS4/FT open1 removal (T7-removal-back); FT1 starter (T5-client-starter); FT3 scene beside unrelated fight
(gameplay map scenes); FT open2 one-way (T7-one-way-seen).
W1 mine: LR4 stash people tips under reward region; LR7 key faces click/Shop prices anchor; LS7/FT6 loss page bare;
LS8 phone fanned names; LS9 last fight smallest phone; LS10 Skate with her on stage; LS11 card stand-in vs packet;
FT7 hard-fight pay badge untipped; FT8 Pays health chip; FT9 Sergeant (Codex c1); FT10 closing-in tip; FT11 boss/star
stops name no one; FT12 uncommon border = hover colour; FT13 rules list order/Ask/Cut; FT14 client words (Rest term).
W1 asks: LR5 Trooper trait (pack), LR6 close in for 0, FT14 pack words.

## Work log

- Codex c1 started (background, 5400 s limit): scene.a4-free-2..5 and the Sergeant. Render service up from my scratch.
- Code (uncommitted, lane): wiki file read at start (index.tsx readPagesAtStart); wonOf keeps the coin only across a
  fight's own pay pages (not a Stash, not the first pick); fight's opening line drawn over the stage at rest from
  stage.line (fight.tsx spokenLines, data-spoken; phone too), her closing line (told) on the reward page; loss page:
  LossPicture + lossWhere; dark iron line band (LINE_LOOK), dark map inks (slate stops, steel rings, dark key), dim
  skyline, iron Rest tiles; phone line one row (held/sand to her plate, phoneLineChips); phone Walk on pinned at the
  column's foot; phone map focus on every open stop + her stop, right-edge chevron, one-row key; Skate with her in the
  band (desk); stash people reachable (body pointer-events none); Shop prices and key faces anchor words/pages; mend
  said apart (turn.tsx healed, tookWords); wages glyph; closingWords; "lose a Grip"; boss/named stop tips (bossName);
  uncommon rarity brassDeep; phone spine names break at syllables; bibleScene one key a picture (scene/<key>-<n>);
  Rest term words; packet stand-in rows.
- Codex c1 done (1510 s): scene.a4-free-2..5 and Sergeant Tolley (cap, cape, sword, pistol). Opened all; kept the 22
  changed renders only (scratch keep-some.py; keep.py would re-encode every final its full pass touched). Spans
  re-measured (sergeant only changed).
- Tests: client/test/fixer-r6.test.tsx, 22 pass. Updated: fixer-r5p1 key (one row) and spine (syllables).
- Late notes re-read: 241 rows, unchanged.
- gfx-1 (before the pay tag and the phone sky change): typechecks, shell and client tests pass; frames 3 failing
  (T7-covered-words, as r5); facts ok (23 of 23 plants). Gate-1 on its facts: 29 of 33; phone-press-size now passes;
  phone-fits 150 faults (map stops scrolled out of the box in frames beside the gods' column, the Shop's 75, the shell's
  title settings: asks T7-phone-scrolled-pictures, T7-title-settings-phone); resize-sweep and art.screens read an
  earlier build. Phone run by touch passed in chromium (17 min); I stopped gfx-1's WebKit half for the final loop.
- Mutation check: 24 of 24 fixes caught by fixer-r6 tests (scratch mutate.py).
- Asks filed: T7-pages-at-start, T7-phone-tap-face (harness); T7-mend-price, T7-trooper-trait, T7-close-in-zero,
  T7-scene-before-fight, T7-pack-words-r6 (gameplay); T7-rules-order (words).
- Art handoff and stage sample written to run/results/T7/r6/p0/. gfx-2 started on the final tree.
- Late notes re-read: 241 rows, unchanged.
- gfx-2 (final tree then): typechecks, shell and client tests pass; frames 3 failing (T7-covered-words); facts ok
  (33 of 33 plants). Phone run: the touch run from the title passes in Chromium (18.7 m) and WebKit (18.6 m); "a step
  aside" times out in both (it failed the same way at r5 p1, the base). Gate-2 on its facts: 29 of 33; phone-fits 99
  faults, all stops or prices scrolled out of a scroller or the shell's title settings (asks T7-phone-scrolled-pictures,
  T7-scroller-end, T7-title-settings-phone); resize-sweep and art.screens read an earlier build.
- Found and fixed my own fault: the map box's scroll was put back on every draw once the right-edge chevron's state
  drew the page (the map is a new object each draw). It is now placed only when its focus or sizes change.
- Step aside run alone (Chromium): failed at the first START tap's 20 s wait while the page did reach the fight: a
  timing fault under load, as at the base.
- gfx-3 started on the final tree.
- Late notes re-read: 241 rows, unchanged.
- gfx-3 (final tree): typechecks, tests pass; frames 3 failing (T7-covered-words); facts ok (33 of 33); phone run:
  the touch run passes in Chromium (17.5 m) and WebKit; step aside fails on its limits in both (ask T7-aside-timeout
  filed). Resize sweep on the final build: ok. Gate-4: 29 of 33, 24 of 25 gates; only phone-fits (99, the asks').
- Map probe (scratch tools/mapview.ts, the looker's, on the final build): at 844x390 and 932x430 all 4 ways open now
  and her stop in the box; at 800x360 and 750x340 3 of 4 (box 191/171 px for a 280 px page). Open 3.
- Cold read started (one run, 120 lines, an hour's limit).
- Late notes re-read: 241 rows, unchanged.
- Cold read run 1: 360 answers (claude-opus, codex, claude-sonnet); 278 lines left. Check: 528 lines, 216 read by 2+,
  312 not passed, 96 cut. List saved to run/results/T7/r6/p0/fixer-cold-read-list.txt. The fight's own line is listed
  as a cut (kept: see the report's decisions).
- All my processes stopped (render service, probe server, loops, cold read). Report written. Late notes re-read: 241
  rows, unchanged.
