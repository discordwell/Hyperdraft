# X5 builder C: the shell's stage, notes

Paths: `packages/shell/src/stage/**`, `packages/shell/test/stage/**` (COPY.json owner C), and this file.

## Progress

- 2026-12-08: read worker.md, poteto-mode SKILL.md, X5-shell.md, game.ts, page.ts, COPY.json (C's rows), the study
  (`x5-shell-plan.md`, `x5-shell.notes.md`) and the architect's notes. Starting on the copy.
- Design (the director over beats): `src/stage/{clock,motion,level,resolution,shade,weight,beats,rig,director,timing,
  timeline,driver}.ts` written and typecheck clean (scratch tsconfig over `src/stage`, `test/stage`, `game.ts`, `page.ts`:
  the whole package does not typecheck while B is mid-copy). Decisions:
  - Beats drive the director (`Director.beat(b, t, dur)`); a hit's attacker is found by one rule shared with the replay
    (`beats.ts Strikes`: the newest attack with a hit still owed to the victim).
  - The replay lays a cue by its beats (`timing.ts`); a cue with no beats starts with the cue before it (a number shows on
    the blow's frame); an attack's cue lasts until its first hit lands (computed at layout), so the stage needs no
    look-ahead; the last hit of an attack adds the attacker's 150 ms return.
  - One step-out model for every attacker (the first game's hero dash is gone): `reachMs(who, at)` is what `setReach` gets.
  - Dropped with the first game: the hero, the lamp's drunk sway, rain, the tie, the plate's occluders, openings (clip),
    waves, the row fit, the iris, the drip, the status stamp in Pixi (the overlay draws it: the stage has no glyphs), the
    brawl's next-man look-ahead and the hold-to-next-bite (no look-ahead in `Replayer`), the enemy turn's 3 s cap (no
    block kinds).
  - Defeat looks: ink (drain), stone (grey, then drain), split (two tinted copies part, fade), fade. Hit look: flash or none.
  - A stand-in (a pose with no picture) leans as the pose would (`rig.ts STAND_IN_LEAN`), blended over the cut.
- Tests on the fixture (`test/stage/fixture.ts`: a `duelist` painted in every pose and a `blob` drawn as one stand-in;
  a tiny log whose cue table maps each event to a beat): `motion.test.ts` (44: idles, attack, the stand-in, a hit taken,
  defeat looks, defects, the off level), `stage.test.ts` (6, through a real replayer and the harness, incl. 60 seeded
  logs ending at rest), `timeline.test.ts` (13). 63 green, tsc clean. A hit the game leaves unweighted (`by: null`) now
  takes its attack's weight at layout (found by the timeline test: the heavy pause never applied with the fixture).
- Next: the Pixi side (actors, effects, backdrop, app, fallback, Stage.tsx), the overlay (fx, FxLayer, LabelLayer), the
  rest of the copied tests (crossing, relayout, returns, marks, shade, backdrop, fx), the names lint.
- The Pixi side and the overlay: `actors.ts` (drawings through `ArtTable.figure`, else the stand-in rasterized from
  `ArtTable.standIn` and alpha-measured; keyline and rim outlines; the split's two tinted copies; drain; glow or rings),
  `effects.ts` (fills toward the stage tokens: flash, ink, stone, dark; the marks), `backdrop.ts` (a picture covering
  the stage standing on its foot, or a drawing made for the stage's size, drawn again 120 ms after a resize holds; a
  per-stage cache that never lets go of the backdrop shown), `app.ts`, `fallback.tsx`, `Stage.tsx` (`Stage(props:
  StageProps)`, `onApi` with `ready`/`probe`/`draw`, `setReach` bound to the director), `fx/fx.ts` + `fx/FxLayer.tsx`
  (cards between `data-zone`s, number pops and status stamps at `data-plate-of`, on the replay's clock), `LabelLayer.tsx`
  (`{on, label}`), and a dev page `harness/{index.html,harness.tsx}`.
- More tests: `actors.test.ts` (mesh, sprite at rest, the return from where the head was, draw order), `marks.test.ts`,
  `backdrop.test.ts` (sources, cover, the shade), `relayout.test.ts`, `crossing.test.ts` (far blows land 24 px into the
  victim as drawn, two strikers pass without swapping, a fall away from its place, a skip), `fx.test.ts`,
  `names.test.ts` (the lint: the census's first-game words and any import from outside the package; plants checked).
  98 green with `test/copy.test.ts`; tsc clean (scratch config).
- Browser proof (13:5x, one headless Chromium, closed; a scratch Vite server on 4397, closed): the dev page drew the
  block ground, three figures (two kinds), keylines and the rings under who acts; a far heavy stepped out 1050 to 320,
  struck in its attack pose, the hero took `hit` then `recover` with a flash, everyone ended at rest and still; the hero
  stepped to the blob and struck (impact star, smear); the blob fell (split) and left the stage; `?nowebgl` drew the
  fallback (4 images), no console errors. Found and fixed there: the rings were drawn by scaling a unit ellipse, which
  thinned the stroke to a hair at the front and made them tiny; they are drawn at their size now, a third of the figure.
- Comment lines rewrapped to 120 by a script (`scratchpad/rewrap.py`); `git diff 261e22a7 -- yard/packages/client` empty.
