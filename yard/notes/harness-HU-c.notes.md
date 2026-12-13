# Harness unit HU, builder C: notes

Branch `yard-hu-c`, cut at HT's merge. Scratch: `yard-hu-scratch/c/`.

## Log

- 2026-12-11: started. Read worker.md, harness-HT.md, harness-HT-check.md, harness-HT-c.md, both games' open asks
  (full texts in scratch `asks.txt`), beast's T7 r2 fixer.
- Item 1 (tooltips), built: Tip.tsx `pressed`/`quiet` (95550ffeb); PlateModel.tip, GameWords.kinds (2b602e8fd); every
  shell control a TipButton (7c7175c60); walker ControlFact.tip + screen.tip-every-control + plant + row
  B5.4-tip-every-control (91df39c42). ActionButton's default tip is the engine's action name. Input spec
  gfx/input/tip-press.spec.ts written, not yet run. Scaffold: AimButton tip, ending TITLE TipButton.
- Item 2 (cards that fit), built, not yet run in a browser: name.ts whole-word last steps at 11/10/9 px with soft
  hyphens at syllables (never `overflowWrap: anywhere`); Card fit reads width, slack 0, a last art step of 0 (the
  window gives all its room), no glyph in a window too short; hand.ts rule 1-2-3 (side by side, smaller side by side
  to WHOLE_LEAST 80, fan), HandSlot.inSight, a spine keeps its name with NAME_IN_SIGHT 72 in sight; scaffold draws no
  wells. Walker CardFact.title (broken/cut) and wordsPast; screen.clipping reads them and Names-on pages, plants
  v2-name-broken, v2-card-words-past.
- gfx run 1 on stub-frame (before the walker's letter-box fix): screen.tip-every-control passed on 170 pages (title
  NEW RUN "New run", settings choices, intro SKIP/CONTINUE all tipped); screen.clipping read 95 "broken" names on
  fence/study: a false read, Chrome reports a soft hyphen's drawn hyphen with the letter after it (probe in scratch
  probe/rects.mjs); the picture shows SCAF- / FOLD / STRIKE, right. Fixed in the walker (each letter's own box).
- Item 3 built: page.look-alike shared-form rule (b5613a4bb); offer words + unread tip; disabled/inert controls faded
  (css :not(:has([data-card])) so a card in reach is never veiled), contrast floor skips TextRun.off; intro/scene go on
  only by a press in the window; SceneWindow keeps two caption rows; StageApp.placed waits for the page's tell and fade;
  director holds a pictured attack pose from the wind-up (no post-blow hold: it moved the return's timing the motion
  tests hold); sweep reads scripted frames' claims (template test frame-claims.test.tsx).
- gfx run 2 (stub-frame, after every item-1..3 mend): green; the screen gates read on it: tip-every-control, clipping,
  text-contrast, hand-veiled, words-at-rest-fight, dress pass (170 pages). gfx:input: 52 of 52 green, my tip-press,
  rest, intro (press outside the window), ink and names specs among them. tip-press read red with the mend off (115
  frames with End turn's tooltip open during the replay).
- Item 4 (ca10a9c3b): Words heldParts, goal, hardJunk; reward/run line relic word; map pay from data. Not mine (core
  outside text): T5-status-count, T5-trophy-leave, T5-close-speaker, T5-card-now, T5-offer-gloss, T7-unknown-ahead,
  T4-cage-words' rest, study plural; T4-relic-words' RelicDef.says already built by beast T5 r3 (5393051dc).
- Item 5: f2e642ed0 (style screens alone), f94bb05b0 (kept cast with the batch in it; runParts passes the finals).
- Item 6: template tests tips.test.tsx (red with two tips off), hand.test.tsx; template plate tip and kind meanings.
- Final suites, first pass: typecheck 37 clean; protocol, core text, wiki, lint 440; screen (with the readers' words
  tests) 244; story 53+1 skipped; harness/test 492+1 fail (page-checks: a scripted frame's throw read as a card kind,
  fixed 7af95b435, then 11 of 11); template 10; dryrun 38 of 38; pnpm game four-dollars: determinism lint read three
  regex literals in core/src/text as division (fixed), intake's bind.test timed out under load and passed alone.
- Final: pnpm game four-dollars 37 of 38 (bin.test read one commit behind because I committed mid-run; 10 of 10 alone),
  fast tests 5,097 with the text digest; trace gate by its bin 101 items, 0 differ (1,800 s); gfx and gfx:input green
  at the head; delve's client 371 + 1 expected fail; trunk merged at 45a172477 (brief 5.30, 5.31; ledger ok).
