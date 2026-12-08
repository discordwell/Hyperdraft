# X5 builder B: the shell's core (notes)

Paths: `packages/shell/**` but `src/stage/**`, `test/stage/**`, `gfx/**`; `harness/scaffold/client/**`; `games/stub/**`.
The interface is `packages/shell/src/game.ts` and `page.ts` (the architect's, not edited here).

## Progress

- 2026-12-08: read worker.md, X5-shell.md, game.ts, page.ts, COPY.json, the study's plan and notes, the architect's
  notes. Worktree clean at 6f96a9c8 when I started.
- Copied B's 57 files from packages/client (cp, then cut). `git diff -- yard/packages/client` empty.
- Written (cut behind game.ts): session/{save,runlog,session}.ts (Session<G> over Engine<G>, envelope v2 by ns,
  settings per game, history and outbox under yard.<ns>.*, the player id yard.player); app/store.ts (Store<G>: the one
  input path `send(Input)`, press/skip/inert/undo/cancel, replayer injected, slice local + model, kept written into the
  save); app/{context,App,Title,NewRun,looks,variant}.tsx; layout/screens.ts (boxFor -> DesignBox); theme/css.ts
  (ShellTokens + game tokens as --game-*, the shell's metrics); ui/* (Button, Drawer, Inspect, Tip, Glyph from
  GlyphSet, Art from ArtTable, RunBar frame + BarItem, Settings, card/{Card,keywords,rarity,style}, plate/{Plate,
  PlateParts,IntentChips}, drag.ts + DragLayer.tsx); art/resolve.ts; hooks/hooks.ts (ShellHooks v2); main.tsx.
- src/ typechecks but main.tsx's import of C's ./stage/Stage.tsx (not written yet).
- Local types (game.ts unchanged): ShellInput adds {kind:"newRunPage"}; Slice.cancel?(local) read through a cast
  (store.ts, marked LOCAL TYPES). To report in the result.
- Contract with C, to report: App draws <Stage> in a layer the size of the design box (absolute, inset 0, z stage),
  behind the page; the Stage places itself at scene.rect and writes data-region="stage". Hooks wait for
  store.stageApi (set from onApi) when a [data-region=stage] is on a fight page.
- Next: test/fixture (a tiny game), the tests rewritten to it, the lint test, then the template and the stub.
- 13:30 Tests rewritten to a fixture game in test/fixture (engine.ts: a hero, a foe, Hit/Guard, a hidden draw, two
  fights, two tunings, its own small recorder; game.tsx: its client; replayer.ts: a stand-in replayer and manual clock):
  store, save, runlog, controls, replay-screens, drag, parts (card, plate, intent, labels, glyphs, title, new run),
  theme (colour lint over shell src, the template, games/*/client), fonts, hooks-order, art, no-game (the lint), plus
  soaks (save, undo, replay; excluded from the package config, run with a scratch config). 151 pass with C's at the time.
- The strict fold check caught a fixture bug (Block left after the foe's turn was not folded): fixed in the fixture.
- Template decision: every file of harness/scaffold/client is .tsx, because harness/tsconfig.json includes `**/*.ts`
  and would compile a .ts template file with no DOM lib and no JSX (breaking `tsc -p harness`, a `pnpm game` step).
  The stub's manifest names `harness/scaffold/client/index.tsx`. Alternative for the integrator: exclude
  `scaffold/client` in harness/tsconfig.json and rename to .ts.
- Next: the template (engine on core's chassis, beats, views, skin, glyphs, art, facts, frames, stage), games/stub,
  contrast test on the template's skin, the template typecheck test, the build and a browser run by hooks.
- 14:40 The template (harness/scaffold/client, all .tsx: engine on core's chassis, beats, table, fight, views, slice,
  skin, glyphs, art and stage tables, facts and scripted frames, index, tsconfig) and games/stub/game.json (client
  `harness/scaffold/client/index.tsx`). vite.config.ts hands the manifest's title and hook in (VITE_YARD_TITLE/HOOK);
  the template takes id, title and hook from the build, so a copy needs no edit. UndoButton added to the shell.
- Checks: `tsc -p packages/shell` clean; `tsc -p harness/scaffold/client` clean; `tsc -p harness` clean and lists no
  template file; shell vitest 186/187 (the one failure: the colour lint on C's src/stage/harness/harness.tsx, 5 lines
  of hex: C's to move into a skin* file); soaks 3/3 (vitest.soak.config.ts); core manifest, loops game-arg, harness and
  brief tests green with games/stub; `git diff -- yard/packages/client` empty.
- The stub built (`YARD_GAME=stub vite build`, 951 modules, 0.4 s) and, in Chromium by a scratch Playwright script
  (scratchpad play-stub.mjs): 8 scripted frames drawn with no error and the stage up on the fights; NEW RUN, START,
  then 13 steps by the page's own controls to the reward; resize at 1024x768, 1920x1080, 1280x720, 900x700 fit with
  no error; a play undone by the UNDO button. One console 404 (favicon) fixed by `<link rel="icon" href="data:,">`.
  Browser and server closed.
- Not run: A's `pnpm gfx --game stub` and the six screen checks on the stub; `pnpm game`.
