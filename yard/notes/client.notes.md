# Client skeleton notes

Run: client skeleton (packages/client), 2026-12-03. Spec: docs/yard/noir/ui/SPEC.md.

## Decisions
- Versions (two-week rule, cutoff 2026-11-19): react/react-dom 19.3.1, @types/react 19.3.0
  (19.3.1+ are under two weeks), @types/react-dom 19.3.0, pixi.js 8.23.0, @vitejs/plugin-react 6.3.0
  (6.3.1 is a day old), fontsource league-gothic 5.3.0, source-serif-4 5.3.1, courier-prime 5.3.0,
  node-web-audio-api 2.2.0 (spec named 2.3.0, which is 10 days old), @playwright/test 1.65.0
  (its chromium 1254 is already in ~/Library/Caches/ms-playwright, so no browser download).
- vite 8.4.1: one day old, but it is the copy already in the workspace lockfile (vitest's), and the
  spec names it. A second, older vite would split plugin-react's peer.

## Progress
- 2b33e9fe: package, install, session, timeline (cues, durations, actor, display), previews, undo,
  save, layout (encounter, board, frame), catalog + drawings + sync-art. Replay test passes
  (random + greedy runs, normal/instant/fast+skip), mutation-checked (dropping gold fold fails).
- Decision: the timeline folds core's playerEvents into playerView (unseen in uid order), not
  projectView as SPEC §3.2 says; same check, and the true draw order never reaches the client.
- Decision: catalog.gen.ts is deterministic from content (committed); which files exist goes to
  public/art/<skin>/status.json (gitignored), loaded at start-up. Fresh clone: everything drawn.
- Spec fix: at 1024 a Stalling line on the Scene plaque (156+64) reaches into the intent lane
  (y 214); the lane moves down to clear it.
- 08d3c816: every screen (plain React, tokens wired), store/press path, Pixi stage + DOM fallback,
  audio engine + cue tables, window.__yard, e2e specs.
- 5d4a1d32: client tests (controls per legal key over 200+ states, saves, undo, previews, layout,
  skin, guided stray, store press path). Root tsconfig.test.json now excludes packages/client
  (one-line change outside my paths: the client tsconfig checks its tests with DOM and JSX).
- 1db0b9cb + next: fixes found by e2e and screenshots, each with a regression check:
  selected card's PLAY under the player plate (e2e click); END TURN HP line fell back every turn
  (preview test, S2 numbers); drawn sprites lost alpha in WebGL (rasterize SVG to canvas first;
  screenshot); 1024 hand faces used the 1440 size and scrolled the page (layout test: cards stay in
  the row); Room 9 re-chose its scene after marking it seen (e2e S18 line); AGAIN lost the
  finished run's profile (store test).
- e2e: greedy run seed 7 wins Act 1 (~140 actions, ~1.5 min); every press checked against a Node
  mirror's observation and foldOk. Room 9 reached by driveTo on Hard seed 2.

## Not done (for the area builders)
- Drag and drop, the effects overlay (card and glyph flights, stamps), hit-stop numbers, ghost
  status chips and Drink warnings on play previews, the first-encounter "End without spending?"
  prompt, margin notes and the example theatre, guided captions from the checks (needs K9),
  music and ambience, scripts/audio-manifest.ts, and all §13 core requests (K1-K11).
