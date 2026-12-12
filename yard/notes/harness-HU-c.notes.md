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
