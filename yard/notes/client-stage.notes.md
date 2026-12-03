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
- Seen on screen (harness + real page, 1440): S1 enemy turn (wind-up, strike with speed lines, Augie
  paper flash + knockback, return); six rats each acting in the lamp, the turn ~2.6 s; Duck's guard
  ringing then cracking into shards; Jab killing a rat (hit flash, ink, drain into the floor, the row
  sliding after); Sweet Talk's Shaken stamp; Snoop's lens pose; Shot of Rye's 6-degree tilt; a loss
  closing an ink iris on Augie. Fixed on the way: the iris drew all ink while its hole was larger than
  the stage (a Pixi cut larger than its shape fills it), so it is a ring stroke now; pools hid under
  the shadows; rats popped to a new size before sliding (fit now tweens with the slot).
- Lamp: every figure stands in a small paper pool (packet A rule 4: no ink figure on an ink floor),
  the actor's pool widens. Paper, not spot: the plates draw their own light in paper.
- FPS (measured, harness, headless Chromium on Metal, M4 Max): 60.0 fps idle and through the six-rat
  enemy turn, p95 frame 16.7 ms; the stage's per-frame layout p95 0.2 ms, 0.9 ms at 6x CPU throttle
  (still 60 fps). Not a low-end GPU.
- Also seen: encounter start from the board (seed 4): three rats walk in one after another out of the
  dark while the others slide; the spend (Shot of Rye, Case File) cycles lips then lens; 1024x768
  six-rat turn with the guard cracking; reduced motion (harness ?reduced=1): poses and the lamp cut,
  nothing moves. The no-WebGL fallback now draws role heights and the pools (it stays still).
- `pnpm typecheck` clean; client tests 21 files / 90 passed.
- Real page, production build (vite build to a scratch dir, served locally), six rats: 60.0 fps idle
  and through the enemy turn, max frame gap 16.8 ms; same at 4x CPU throttle (layout p95 0.7 ms).
- S12 on the real page at 40 ms after the hit: Augie a paper silhouette with "-5" (encounter UI) over
  him, the Ragpicker at full lunge in its attack pose with three speed lines. Same at 1024x768.
- Floor ellipses were tessellated as polygons (drawn at unit size, scaled up): drawn at 200 now.
- director.test.ts: killed (ink, drain, row closes after), fled, guard holds vs cracks, status stamp.
- Shared change (addition only): packages/client/README.md, five lines on __yardStage and the harness.
- The Scene's picture (`scene/<caseId>`) hangs on the back wall under its plaque when a real file
  exists; none does yet, so it is unseen.
- Mistake to note: the README commit (ba97ec81) also carried the art run's uncommitted README lines
  (the `src/assets/` row, the drawn-in-code sentence, the `art:catalog` paragraph), because a
  `git commit -- <file>` takes the whole file. Their text is unchanged; it is committed under my message.

## Handoff
- For the encounter builder: `stage/scene.ts` now exports `sceneOf(layout, presented, enc, act,
  content, reduced)`; EncounterScreen can build its scene with it. `poseOfPlay` is optional and
  unused (the stage reads the card and `needsTarget` itself, so an aimed non-Attack shows lips).
- For e2e: `window.__yardStage.probe()` reads poses/places; an S12 check can assert the Ragpicker's
  `attack` pose and Augie's `flash` 40 ms after the hit cue.
- Not done: the no-WebGL stage does not animate (spec asks only for still images there); the
  Scene picture path is untested on screen (no art); no low-end GPU was measured.
- Final: typecheck clean, client tests 22 files / 96 passed; last commit 7aa5565d.
