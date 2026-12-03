# @yard/client

The browser game: a static site that runs the core's `step`, `legalActions`
and `observe` in the page and animates each step by replaying its event log.
The design is [docs/yard/noir/ui/SPEC.md](../../../docs/yard/noir/ui/SPEC.md);
this file says how the code is laid out and how to work in it.

## Commands

Run each command from `yard/`.

| Command | What it does |
|---|---|
| `pnpm client:dev` | Syncs the art, renders the sounds and starts Vite on port 4317. |
| `pnpm client:build` | The same syncs, then writes the static site to `packages/client/dist/`. Every URL is relative, so the site works from any subpath. |
| `pnpm client:test` | Runs the client's Vitest suites (`test/`). `pnpm test` runs them too. |
| `pnpm client:e2e` | Builds, serves `dist/` under `/play/yard-noir/`, and runs Playwright: a whole run chosen by the greedy bot and made by clicking the real controls, then the Fence, Study, the crowded cellar, a scry, Room 9, 1024 by 768 and the stage without WebGL. Fails on any console error, stuck control or observation that differs from a Node copy of the run. Screenshots go to `packages/client/shots/`. |
| `pnpm client:art` | Writes the asset catalog from content and copies stand-ins and real art into `public/art/A/` (see "Art"). |
| `pnpm client:sfx` | Renders the effect sounds into `public/audio/sfx/` (`tools/audio/render-sfx.ts`). |
| `pnpm client:music` | Downloads the music and ambience beds, checks each licence page says CC0, normalizes and encodes them into `public/audio/music/`, and writes `public/audio/CREDITS.md` and `src/audio/manifest.gen.ts`. Dev and build run it with `--ensure`, which builds only missing beds, from the download cache when it can. |
| `pnpm client:audio-report` | Reports every audio file's peak, loudness and length, and fails on one that breaks a rule. |
| `pnpm typecheck` | Includes `tsc -p packages/client`. |

`?hooks=1` on the page installs `window.__yard` (SPEC §14.2). `?nowebgl=1`
forces the DOM stage. Playwright uses the Chromium that `@playwright/test`
1.65.0 installed in `~/Library/Caches/ms-playwright`; no browser download.

With `?hooks=1` the stage also installs `window.__yardStage.probe()`: each
figure's pose, place, ink, flash and pool now, and the last frames' cost.
Under `pnpm client:dev`, `src/stage/harness/index.html?hooks=1` shows the
stage alone with the same hooks (`&reduced=1` for reduced motion); the build
leaves it out.

## How the client reads the core

- **`shared/session/session.ts` is the only file that holds a `GameState`.**
  It calls `step`, and hands out `observe()`, each legal key with its
  `actionNames` name, the step's `playerEvents`, `playerView`, `narrate`
  lines, and previews run on `publicSample`. Nothing else reads the state.
- **`shared/timeline/timeline.ts` is the event player.** It lays a step's
  player events out as timed cues, depth first in log order
  (`durations.ts`), and folds each event into the presented `View` as its
  cue starts. Skip and speed change timing only. When a replay ends, the
  presented View must equal `playerView` of the new state; development
  throws, production snaps and records the error.
- **`shared/app/store.ts` is the press path.** Every control calls
  `store.press(key)`. The store re-reads the key against the legal actions,
  steps, starts the replay, cuts screens as cues land (SPEC §3.4), turns a
  press during a replay the player did not start into a skip, and holds
  commit buttons for 300 ms after one. It also holds the client's own state:
  staging, selection, aiming, drawers.
- **Screens draw labels from the newest observation and numbers from the
  presented View.** `encounter/model.ts` builds the encounter's view of one
  snapshot. A control that sends an action is an `ActionButton` with the
  legal key; it is enabled exactly when the key is legal.
- **The save** is one localStorage slot, written with every accepted step and
  every undo (`session/save.ts`). Settings have their own key.

## Layout and owners

Each area edits only its own folder. A change another area needs goes
through that area's owner. `shared/` changes rarely and carries tests.

| Folder | Owner | Holds |
|---|---|---|
| `src/shared/` | shared | `app/` (store, shell, keys routing), `session/`, `timeline/`, `preview/`, `layout/`, `theme/` (skin A tokens, glyphs, poses), `assets/` (catalog, resolver, code drawings), `ui/` (CardFace, ActionButton, RunBar, Drawer, Inspect and the other primitives), `hooks/` (`window.__yard`, fixtures) |
| `src/stage/` | stage | the Pixi app, the rig and effects, the DOM fallback, `cues.ts` |
| `src/encounter/` | encounter UI | every React element of the encounter screen, targeting, keys, `cues.ts` |
| `src/run/` | run screens | title, new run, intro card, board, reward, Fence, Study, Rest, Room 9, summary, settings, credits, drawers, `teach/`, keys, `cues.ts` |
| `src/audio/` | audio | the audio engine, `cues.ts`, the beds, the mixer's rules, the manifest; `tools/audio/` (patches, render, music, measure); `window.__yardAudio` under `?hooks=1` |
| `src/assets/` | art | the stand-ins drawn in code: a figure per enemy kind and Augie's poses (`figures.ts`), a plate per district and case (`plates.ts`, from `settings.ts`), a bust per person (`busts.ts`, `cast.ts`) |
| `scripts/sync-art.ts`, `e2e/`, `test/shared/` | shared | |

Tests live in `test/<area>/` as `*.test.ts`. They run in Node; a test can
render a screen to markup with `react-dom/server`, as
`test/shared/controls.test.ts` does. The client has its own tsconfig (DOM
and JSX), so `tsconfig.test.json` leaves `packages/client` out.

## Adding a cue

A cue is one moment of a replay: an event, a block's start or end, or a
client beat (the intro card, Rest).

1. **A new event or block kind in `core/src/events.ts`** fails the typecheck
   until every table has an entry: `shared/timeline/durations.ts` (its ms),
   `stage/cues.ts`, `encounter/cues.ts`, `run/cues.ts` and `audio/cues.ts`.
   Write `null` (or `"silent"` in audio) for nothing; never leave it out.
2. **To react to a cue**, fill your area's table entry, or subscribe with
   `store.timeline.subscribe((d) => ...)`. `d.at` and `d.dur` are the cue's
   window on the client's clock (`store.clock`), and `d.view` is the
   presented View once it has landed. `d.snap` is true when the replay was
   skipped or runs at Instant: show the end state, with no motion and no
   sound. A listener never changes game state.
3. **A new client beat** is a `BeatKind` in `shared/timeline/cue.ts`, its ms
   in `beatTimings`, and an entry in each beat table.

Motion reads `store.clock`, never `performance.now()`, so `__yard.clock`
can freeze a frame for a screenshot.

## Art

`scripts/sync-art.ts` writes `src/shared/assets/catalog.gen.ts` from content
(committed; a test fails when it is stale) and fills `public/art/A/`
(gitignored): stand-ins from `art-runs/yard-noir/style/A/locked/`, and real
art from `art-runs/yard-noir/final/A/` (or `YARD_ART_OUT`) by flat file
name, such as `char.augie.boot.png`. Which files exist goes to
`public/art/A/status.json`, which the page loads at start-up. A key with no
file is drawn in code (characters, plates and busts in `src/assets/`, card
motifs, relic emblems and panels in `shared/assets/draw/`). A fresh clone
without `art-runs/` draws everything.

`pnpm art:catalog <A|B|C|D>` (`tools/art/catalog.ts`) lists every image to
make as jobs for `tools/art/codex_image.py batch`, with prompts from the named
style packet and the story's descriptions and each image's status on disk.

## Where this departs from the spec

- The timeline folds core's `playerEvents` into `playerView` (the unseen
  pile in uid order) where SPEC §3.2 says `projectView`. The check is the
  same, and the true draw order never reaches the client.
- Which art files exist is read at start-up from `status.json`, not baked
  into `catalog.gen.ts`, so the generated file does not change with what
  is on one machine's disk.
- At 1024 a Stalling line on the Scene plaque reaches into the intent lane,
  so the lane moves down; and five 120 px cards with 12 px gaps are wider
  than the hand row, so they overlap.
- Vite 8.4.1 is one day old; it is the copy already in the lockfile.
  `node-web-audio-api` is 2.2.0, because 2.3.0 is under two weeks old.
- The encounter's hand keeps a slot for a staged card, drawn empty with "IN
  THE CLIP", where SPEC §4.2 drops it from the row. Hand order decides Pairs
  (rule 91), so staging moves no other card and a number key always names
  the slot it shows.
- A card's keywords show their wiki definition on pointing, quoted from
  `packages/wiki/data/rules.json` through the wiki's own `terms.ts` matcher.
  Resting the pointer does not open the inspect panel; right-click and a
  400 ms press do (SPEC §6.1 item 1 asks for both).
- The spend's symbol tokens fly to the steps that take them by the symbol
  words in each step's text, until request K8 puts the symbols on `placed`.
