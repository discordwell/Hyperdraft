# screen-fix5: notes (append as I go; continue from here if it exists)

Task: fix what screen look 5 found (notes/screen-look-5.md), worst first, each with its check; retire known.ts entries judged fixed or not a defect; move the client unit tests that play the sim out of `pnpm gfx` (state-only ones read frames). Finish with gfx and gfx:input green, timed, committed.

## Log
- 2026-12-05: started on `yard-screen` at cd0059d9 (merge of hyperdraft-yard-design-64a80661: already up to date). No earlier notes.
- Baseline `pnpm gfx` green in 132.9 s (unit tests 24.4 s, frames 118.9 s; 271 frames, 478 pictures).
- Defect 3 (stale stage) cause found: `StageCanvas` makes its StageApp asynchronously (Pixi init); a resize that lands while it is being made runs the resize effect with no app, so the canvas keeps the size it was made at. In gfx, `setViewportSize` then `loadSave` lets the new session's stage be made at the old frame and the resize event land after. Repro (scratchpad stale.ts): v2-boss at 1280 then 1024, then Her Room 1056059/0 at 1440 -> canvas 1024x768 backing in a 1440x900 box. The first 1280 photographs after a 1440 were stale too (1440x900 backing into 1200x720). Fix: the app reads the size at the moment it lands. Check: `canvas` in checks.ts (every fight frame, every size): the canvas's pixels equal what it covers. Fails on the old StageCanvas with "the stage is drawn at 1024 by 768 into 1440 by 900 pixels", passes on the fix.
