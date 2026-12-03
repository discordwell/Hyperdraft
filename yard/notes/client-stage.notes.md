# Client stage notes

Run: stage builder (packages/client/src/stage), 2026-12-03. Spec: docs/yard/noir/ui/SPEC.md §5.9, §8.
Paths owned: yard/packages/client/src/stage (+ test/stage). Dev server: port 4351.

## Progress
- Read SPEC §5, §8, §9, §10, §14-15; packet A; art-pipeline rig. Skeleton stage existed: app.ts
  (breath, knockback, shake, lunge as offsets; flash filter; arrival; fade-out death), cues.ts, rig.ts,
  effects.ts, fallback.tsx.
- Skeleton bugs seen in code (to fix, each with a test): (1) `arrived` cue lands before React's
  update() places the actor, so arrive() finds nothing and arrivals never animate; (2) onCue returns
  on snap, so a skip mid enemyAct leaves the enemy in its attack pose (the end cue that resets it is
  a snap); (3) motion is keyed on clock time, so Fast and skip (4x) do not speed the stage up.
- Plan: motion.ts (Channel/Steps keyframes, pure), director.ts (cue -> choreography on per-actor
  rigs + transient fx, pure, testable with layoutReplay), actors.ts/effects.ts (Pixi views),
  app.ts (stage time = replay time / speed factor while a replay runs, clock otherwise).
  Lamp: a flat spot pool on the floor under whoever acts (Augie on his turn, each enemy in its act),
  ink cast shadows under every figure; arrivals walk in as solid ink and step into the light; deaths
  turn solid ink and drain into the shadow; loss closes an ink iris on Augie.
- Built: motion.ts (Channel/Steps), director.ts (rigs + fx + choreography), rig.ts (sample),
  driver.ts (StageClock + cue dispatch, Pixi-free), actors.ts (pose art, feet-centre anchor,
  role heights, pool + shadow, drain mask), effects.ts (flash/ink filters, smear, guard, stamps,
  drip, iris), plate.ts, app.ts, harness/ (dev page /src/stage/harness/index.html?hooks=1 with
  __yard, for when other areas' screens are mid-change). `window.__yardStage.probe()` under ?hooks=1.
- Found: Channel pruning dropped a scheduled segment, so the strike never showed (fixed before
  commit: prune only by the frame's time). Another run is adding src/assets/figures.ts (drawn
  figures and plates): I do not touch silhouettes.
- Tests (test/stage): S12 beats, arrival walk-in, skip leaves rest, Fast/skip speed, reduced
  motion, 5 random runs end at rest. Mutation-checked the three regressions (each fails alone).
