# T4 r4 p0 unit-14-client notes

- Lane: yard-trunk-lanes/only-skating/gameplay (base 16dda6b27). My paths: yard/games/only-skating/client/**.
- Late notes read at start: 230 rows, LN257 to LN658.
- Scratch: only-skating/scratch/T4/r4/p0/unit-14-client (from `pnpm yard stage scratch`).

## Plan (06:40)
- All mechanic bodies are stubs at start; units run in parallel. Write the client to types.ts's LineView/DebtView; run
  tsc now, the suite once the bodies land.
- shape.tsx: END land/ride/skate (no empty end: `none` is `ride`); HUB take:<blessing>/walk, others generic; Gods (a
  DebtView, the fight's observed one or built from the run's DebtRun between fights); End priced by stepping a copy
  (claims) with the module's words (LandPrice/EndPrice) beside; Said letGo/seen/bailiff/cut; Answer by god.
- Files: shape, turn, engine, line, fight, bar, offer, slice, beats, table, facts, index (keywords), glyphs, standins
  (foe keys), views; tests rewritten where their rule is gone.
- Asks: LN496's click-to-wiki needs the game's terms (wiki/**, words lane).
- 07:25 The client's own project typechecks clean on the contract: shape, turn, engine, line, fight, bar, offer, slice,
  beats, table, facts, index, glyphs, views rewritten. Next: the tests, standins' foe keys, then run once bodies land.
- 07:55 Tests rewritten to the new rules and typecheck clean (both projects): engine, fight, seen, shape, offer, words,
  look, beats, looked, looked-r2, facts; vigil's foe list (owing -> bought); skin/cast aliases the per-god Bailiffs.
  Helper test/pack.tsx reads the pack's tricks by kind (no card names beyond the starter and Pressure Flip).
  Gaps to file: T4-card-poses (graphics: style/poses.json lacks the new cards), T4-skate-terms (words: terms.ts for
  LN496's click-to-wiki). Waiting on the bodies to run the suite.
- 07:10 Client suite green on the joined lane (250 pass, 10 skipped: the aim-gesture tests wait while no pool card takes
  a foe; 2 vigil skips pre-existing). Spans re-measured (art/spans/measure.mjs) for the new foes. Look fixtures
  (skin/ui.ts) moved to the pack's moves and statuses. Filed asks T4-card-poses (graphics), T4-game-terms (words);
  answered T2-gods-answer. Found for the integrator: the line's landing words say "Velvet stands at 0" where the step
  leaves her at 1 (line-view's LandPrice words); LineView carries no `seized` (the client reads the line's state).
- 07:20 Final: both typechecks 0 errors, suite green (253 pass, 10 skip), gate passes in the lane. Report written to
  run/results/T4/r4/p0/unit-14-client.md. Late notes re-read: 230 rows, unchanged.
