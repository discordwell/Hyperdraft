# X5 architect: notes

The unit that fixes the shell's shape before its three builders start (the maintainer's decision of 2026-12-08: the
shell is grown beside the first game's client, in a new package, `packages/shell`; `packages/client` is untouched).

## Progress

- Read: poteto-mode worker.md and SKILL.md; the study (`x5-shell-plan.md`, `x5-shell.notes.md`) in full; BUILD.md's
  rules, wave 4 and the X5 row; `packages/core/src/manifest.ts` (it already has `client?: string`, the first game's
  manifest names `yard/packages/client`).
- Read the client's seams: main.tsx, App.tsx, store.ts (snapshot, press, cue path), session.ts, save.ts, runlog.ts,
  profile.ts, timeline/cue.ts and timeline.ts, test-hooks.ts, facts.ts (walker types), hooks/words.ts, the stage's
  StageCanvas, director (env, rigs), app (probe), scene; loops/gfx.ts, steps.ts needClient; harness/checks/screen
  facts.ts, glyphs, pending-choice, resize-sweep, words; core's manifest.ts and node/manifest.ts; the scaffold.
- `packages/shell/package.json` written; `pnpm install --offline` added only the new importer to the lockfile (31 lines).

## Decisions so far (the doc carries the reasons)

- The stage is driven by **beats**, the shell's own vocabulary (turn, attack, hit, guard, heal, status, arrive, defeat,
  pose, card, cut, hold). A game's cue table maps each cue of its log to beats; the timeline times beats, the stage
  moves them. The shell never reads a game's event kinds.
- The shell draws the stage itself, behind the fight view, from `views.stage(model)`: the game describes the scene and
  never mounts Pixi. B's App passes C's `<Stage>` its props; that prop type is the B and C contract.
- C owns time as well as motion: the clock, the timeline (the replayer) and beat timings.
- One judge on a page: the facts walker and its pure verdicts (A). The in-page live checks (`hooks/checks.ts`) are
  not taken.
- `client` in the manifest stays one string; its form says what draws the game: a folder is a client with its own
  build (the first game's, unchanged), a `.ts`/`.tsx` module is drawn by the shell. `clientOf` reads it.
- The stub is `games/stub` (pack: the scaffold's; client: `harness/scaffold/client/index.ts`), B's to build.
- Day one leaves out: audio entirely, skins A and B, the first game's symbols, peek and preview, the wiki, the drawn
  galleries, e2e (`pnpm full`), recorded frames (scripted frames only).

## Done (12:45)

- `packages/shell/{package.json,tsconfig.json,vitest.config.ts,.gitignore}`; `src/game.ts` (the interface), `src/page.ts`
  (the page contract, no imports), `src/virtual.d.ts`; `test/game.test.ts` (11 tests of the helpers). tsc clean.
- `tsconfig.test.json` excludes `packages/shell/**` as it does the first game's client (its tests are DOM-typed).
- core's `clientOf` and `SHELL`, with the parse check; 4 tests in `packages/core/test/manifest.test.ts` (18 pass).
- `packages/shell/bin/build.ts` (`buildCommand`, `shellModule`, CLI with `--dry-run`) and `vite.config.ts`
  (`virtual:yard-game`, dedupe, `dist/<id>`); `test/build.test.ts` (4 tests). Dry run on the first game prints
  `pnpm run build (in yard/packages/client; writes yard/packages/client/dist)`.
- Proof of the build, then removed: a throwaway game `games/zz-proof` whose client module (outside the package)
  imports react, pixi.js and the shell's game.ts, with a throwaway `index.html` and `src/main.tsx`:
  `YARD_GAME=zz-proof vite build` wrote `dist/zz-proof/` (452 kB); its source map holds one react, one react-dom, one
  pixi.js and the game's module. All four throwaway paths and the dist deleted.

## Next

COPY.json (generated once from the census appendix by a scratch script, then hand-checked), its test, the doc,
BUILD.md's row, commit, push.

## Done (12:49)

- `packages/shell/COPY.json`, written once by a scratch script from the census appendix (the parse matched the census:
  91 shell files, 6,004 lines; 116 mixed, 24,551) and a decision a file: 104 taken (B 57, C 34, A 13), 30 changed in
  place by A (20 of the census, 10 more that pin a game), 83 left with why; 5 new, 5 exports. The copies start at
  19,238 lines (src 62 files, 13,741; tests 31, 4,241; gfx 10, 1,243); about 1,600 of the taken mixed files' lines
  name the first game (census hits).
- `test/copy.test.ts` (7 tests): planted a stage file owned by B and a copy into packages/client: 3 tests failed;
  restored, 22 of 22 pass.

## Done (12:55)

- `docs/yard/harness/X5-shell.md`: the decision with its reason and measured cost, the interface in a page with the
  choices decided, T7's recipe, the stub's proof, the three builders' paths and checks, the integrator's lines, what is
  left for later.
- BUILD.md: X5's row changed to this unit (paths, the two copies, the new check); X4's gesture table now a game
  client's `gestures`.
- `page.ts`: a frame with a null save is the title as the page opens.
- `tsc -p harness`, `tsc -p loops` clean. `pnpm game --workers 2` running for the first game's gameplay loop.

## Committed and pushed (13:05)

- 8237fa75 on `yard-shell`, pushed (`git push -u origin yard-shell`).
- The first `pnpm game --workers 2` (507 s, mostly spent waiting for the worker lock) failed one fast test: core's
  determinism lint read the regex literal `/\.tsx?$/` in `manifest.ts` as a division. Fixed by a suffix test
  (`isModule`); the lint and the manifest tests pass (38). An existing test caught it; no new test. `pnpm game` running
  again.
- `pnpm game --workers 2` on the first game: ok in 492 s (35 steps). `git diff 261e22a7 -- yard/packages/client` is
  empty. `pnpm gfx` on the first game was not run: nothing under packages/client or its loops changed, and the root
  `client:build` script is still the client's own until the integrator's line lands.
