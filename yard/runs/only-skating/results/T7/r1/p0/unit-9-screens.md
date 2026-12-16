# T7 r1 p0: unit-9-screens (the screens unit)

Stage T7 (the slice) of `only-skating`, round 1, the architect's unit "screens". Lane: graphics. Paths are from the
lane's root. My changes are uncommitted.

## What was done

- **`yard/games/only-skating/art/screens.ts`**, the composed screens tool, made from delve's
  (`yard/games/delve/art/screens.ts`). Run from `yard/`: `node games/only-skating/art/screens.ts`.
  - It serves the game's build and opens each frame frozen, in one browser held in the browser slot. It closes every
    browser and server it starts.
  - **Screens:** each frame tagged `compose:<name>` (`shape.tsx` `COMPOSED`: fight, hard, boss, run, home), at every
    size of `SIZE_GRID`, into `final/hot-rose/screens/<name>-<W>x<H>.png`, each with its figure mask in `masks/`.
  - **Scenes:** each `intro-screen:<n>` frame as `intro-<n>-<W>x<H>.png`, and each picture of a scene the run plays on
    a row of its map (frames tagged `scene:<k>`, an act's close among them) under its frame's id, into
    `final/hot-rose/scenes/`. A row's scene is checked on the page (`data-page-over` must be `scene:<k+1>`), as an intro
    screen is checked against `facts().intro`.
  - Then it prints the art check's readings of both folders and each picture's colour. It also prints LN314's line:
    `home-1024x768.png` against the accepted screens' busy line at 1024 wide, as `art.screens` measures it.
  - `--list`, and a proof with `--tag`/`--id` and `--out`, as delve's. New: `--dist <folder>` photographs a build made
    elsewhere (`vite build --outDir`), for a proof only (with `--out` or `--list`). Without it the tool reads the
    lane's build.
  - The tool exits 1 when a page reports an error, as delve's does, so the gate's screens record fails on a broken
    page and not on a band reading.
- **`yard/games/only-skating/art/tsconfig.json`** gains the DOM's libs. `tsc -p games/only-skating/art` is clean.
- **`docs/yard/only-skating/style/references.json`**: I ran `node yard/tools/art/check/record.ts --carry-scenes --into
  docs/yard/only-skating/style/references.json`. The file is byte for byte as it was, because the first game's scenes
  were already carried there.
- **`final/hot-rose/screens/` and `scenes/`**: not written. By the plan's order they come from the integrator's build.

## Proof

- **On the template's build (the lane's `packages/shell/dist/only-skating`, 18:38): it cannot run.**
  `__yard.frames()` throws `frame run-map-1-9 is in __yard.frames() twice`, and every frame reader refuses such a
  build (`pnpm gfx` included).
  - The cause, replayed in node: the template's fixed policy travels to stop 9a, and the board stays at day 9 with
    `offDuty:rest`. The template then pushes `run-map-1-9` a second time with no guard
    (`yard/harness/scaffold/client/facts.tsx`, the board branch).
  - This is filed as ask **`T7-frame-twice`** to harness. It does not hold the stage, because the frames unit's
    `facts.tsx` replaces the template's.
- **On a build of the client as the units had it at 19:06**, built into my scratch with `vite build --outDir` (the
  lane's dist was not touched):
  - `--list`: 136 frames; 5 tagged `compose:`, 3 `intro-screen:`, 24 `scene:`.
  - `--tag page:fight --limit 1 --out <scratch>` (the plan's proof): it picks the `intro` frame, a scene, and gives 5
    scenes and the art check.
  - The full set, `--out <scratch> --dist <scratch build>`: 25 screens and 135 scenes of 32 frames at the five grid
    sizes.
    - Every fight screen's mask stands on its figures: I checked `fight-1440x900` by eye, and the outline part read 40
      figures on 25 screens.
    - Every row scene drew the picture its tag names.
    - The only page problems were the glyphs not drawn yet (`no glyph "sack"` and others, 954 lines), from the look
      unit's work in progress.
    - LN314: `home-1024x768.png` figure band 4.0% against the busy line of 12.1%, so it is under. On that build the
      home frame (`stash`, `page:reward`) draws the reward page with 1.00 hues, so this reading will move.
  - These readings are of a half-built client and decide nothing. For the integrator they show the tool works end to
    end on this game.

## For the integrator

- Add `"screens": "yard/games/only-skating/art/screens.ts"` to the manifest's `art` (the plan's step 2.2). The gate
  then makes the screens again itself when they are not of the build it gates.
- After `pnpm gfx` and `pnpm gfx:input`, run `node games/only-skating/art/screens.ts` from `yard/` on the same build. It
  writes the final screens and scenes and prints the readings, LN314's line among them.
- If a Codex Theatre is merged and `RENDERER` set (LN369), the photographed figures are the 3D stage's. The mask still
  draws each figure's 2D picture into the box the 3D stage's probe gives, so the outline part then reads an
  approximation. The plan sets no renderer this round.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Each picture of a scene the run plays on a map row is composed as a scene, beside the intro's screens | The intro's screens alone, as the plan and delve's tool have it | The brief's `art.screens`: "any scene shown whole (an intro's picture, an act's close)"; a row's scene is drawn in the window as the intro is (`ScenePanel`); all 120 row-scene pictures of the proof read inside the band | Drop `rowScene` from `isScene` in `art/screens.ts` |
| 2 | No list of the compose names in the tool, beyond the home LN314 reads | Fail the run when a `COMPOSED` name has no frame, as delve's `missingPages` did | The frames unit's test holds each `COMPOSED` name to one frame; the tool photographs whatever is tagged; plain node cannot load `shape.tsx` | Add a names list and a check to `jobsOf`'s caller |
| 3 | `--dist` for a proof's build made elsewhere | Rebuild the lane's dist in place to prove the tool | Other units were editing the client; a shared dist rebuilt mid-edit could have been left broken | None needed; the default stays the lane's build |

## Asks

- Filed: **`T7-frame-twice`** to harness (`yard/harness/scaffold/client/facts.tsx`). The template's frames name
  `run-map-<act>-<day>` twice when a stop keeps the board at the same day, so the template's build of a new game cannot
  be drawn or photographed.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added while I
worked. Taken here: LN314 (finding 5: the home at 1024 by 768 read against the busy line by the tool on every run),
LN372 (no picture batch: the tool photographs the build), and LN369, LN343 and LN329 (the 2D stage the tool reads,
with the 3D caveat above for the integrator). The rest are other units' or other stages' rows, listed in the result.

## Open

- The final screens and scenes are not written. That is the integrator's step 4, on the final build.
- Ask `T7-frame-twice` to harness is open. It does not block this stage.

## Left

- Composing the screens and scenes on the integrator's build, and the `art.screens` band reading them.
- The manifest's `art.screens` line (the integrator's).
