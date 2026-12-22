# T7 r1 p0 unit-8-screens: the composed screens

Unit "screens" of the architect's plan, round 1, 2026-12-20, in the graphics lane of pelagic. Paths:
`yard/games/pelagic/art/screens.ts` (new) and `docs/yard/pelagic/style/references.json` (unchanged).

## What was done

1. **`yard/games/pelagic/art/screens.ts`**, made from Only Skating's tool (the newest of the four games' tools). It
   photographs every frame tagged `compose:<name>` at every size of the grid into
   `art-runs/yard-pelagic/final/lime-mat/screens/`, each with a figure mask in `masks/`. It photographs every frame
   tagged `intro-screen:<n>` (as `intro-<n>`) and `scene:<k>` (by frame id) whole into `.../scenes/`. Then it runs the
   art check on both folders and prints each picture's lead hue, its bands of 5% or more, red plus orange and
   near-black. It writes a record (`screens.json`, `scenes.json`) and removes only what it wrote before.
2. **LN2038's one command.** From `yard/`, on the client's build (`pnpm client:build --game pelagic`):

   ```
   node games/pelagic/art/screens.ts
   ```

   The renders are made in headless Chromium on software GL (SwiftShader), as T6 rendered the style's. They go only
   to the art run, which git does not hold. `--list` shows the build's frames and writes nothing. `--tag ... --out
   <folder>` makes a proof elsewhere. `--dist <folder>` photographs a build made elsewhere, with `--out` only.
3. **Masks read from the 3D stage itself.** Pelagic's fight is drawn by its Theatre on the shell's cinema stage. That
   stage's probe gives each figure a square box. The other games' tools stretch the 2D stage's picture into that box,
   which is not the figure's outline (see Decisions, 1). This tool taps the page's three.js through three's
   `__THREE_DEVTOOLS__` hook as the page starts. For each live 3D canvas, it draws the last layer again (the cast) over
   black and over white. A pixel is a figure's where the two agree. Each figure's shade, flares and sparks are hidden
   while this is drawn (sprites, points and meshes that add light). The title's 3D canvas is masked the same way. A
   stage drawn in 2D (no renderer, or no WebGL2) is masked the old way: the `?nowebgl` page's pictures in the probe's
   boxes.
4. **The stage's frame time** (LN2048, LN2056). On each fight screen, at the smallest and the largest size asked, the
   tool draws the stage's last frame again 36 times, reads each back, and prints the mean, as T6's benchmark did. It
   only prints this line. It decides nothing.
5. **Pictures that are not of this build.** The final folders hold T6's renders (`skin/render.ts`), with no record. The
   tool names every picture there that it did not write on this run. The art check reads those pictures too.
6. **`docs/yard/pelagic/style/references.json`: no change.** `node tools/art/check/record.ts --carry-scenes --into
   <copy>` gives a byte-identical file. Its scene readings are carried already, and its methods are the current ones
   (screens and scenes `reads:17dd7cdd3f4e`, references `reads:2bc4891dcaca`). T6's outline line was measured on T6's
   own 3D masks, so it reads like the masks this tool makes.
7. **Ask filed:** `T7-cinema-mask`, to harness, for `yard/packages/shell/src/cinema/stage.tsx`. It asks the cinema
   stage to give each figure's real box, or a mask of its own, so that every 3D game's tool reads the same outline.
   It blocks nothing here.

## Proofs

Every proof wrote to the seat's scratch folder, never to the final folders.

- **The 2D path**, on the template build in `packages/shell/dist/pelagic` (made by the architect):
  `--id fight-3 --id intro --size 1024x768 --size 2560x1440 --out <scratch>/proof-2d`. It wrote 2 screens and 2
  scenes in 13 s, and the art check ran. The masks were checked by eye. The art check fails on the template's
  stand-ins, as expected.
- **The 3D path.** Delve's client cannot build without its art run. So Mothlight's client, which uses the same
  cinema stage, was built into scratch with `vite build --outDir`. The tool ran on it with `--dist ... --out`:
  - Fight frames on three backdrops, the title and two intro screens, at 1024x768, 1440x900 and 2560x1440: 9 screens
    and 6 scenes, exit 0, in 64 s.
  - The masks fit the 3D figures' outlines. Their edges were drawn over the 1440x900 screen and checked by eye.
  - On the same frame, Only Skating's tool (the stretched-box mask) overlaps this mask at IoU 0.578, and 26.5% of
    its pixels are off the figures.
  - Hiding each figure's shade sprite cut about 1% of the mask's pixels and added none. The weakest outline then read
    12.4, against 1.9 with the shade in.
- **Frame time.** The machine was loaded (load average 13 on 8 threads). Mothlight's stage read 81 to 120 ms at
  1024x768 and 174 to 252 ms at 2560x1440. That is Mothlight's world, not Pelagic's, so it is not compared with T6's
  numbers.
- **Typecheck.** `node_modules/.bin/tsc -p games/pelagic/art --noEmit` is clean.

## For the integrator

- Add `"screens": "yard/games/pelagic/art/screens.ts"` to the manifest's `art` (your list, step 2). With it, a gate
  makes the screens again when they are not of the build it gates.
- Run it after `pnpm client:build --game pelagic`, with the frames unit's `compose:<name>` frames in the build (step
  6). It composes the frames the build tags. It does not hold a list of the nine names, so a name the build does not
  tag is simply not made. The run's first line counts the frames tagged `compose:`.
- If the build tags all nine `COMPOSED` names, the run writes over T6's 18 screens and their masks. T6's scenes
  `a1-boss-out`, `a1-late`, `a2-call`, `a2-open` and `a3-end` (at 1024x768 and 2560x1440) stay in `scenes/`, and the
  art check reads them beside the build's scenes. The tool names them on every run. They are made again by `node
  games/pelagic/skin/render.ts`. Removing them is your call.
- The tool takes the machine's browser slot, or none under a gate that holds it. Expect a few minutes for the full
  grid on software GL. A timed shot costs 36 frames more.

## Decisions

1. **Masks from the 3D canvas, not from flat pictures in the probe's boxes.** The alternative was the other games'
   method. Evidence: on the cinema stage that method's mask overlaps the true outline at IoU 0.578, with 26.5% of its
   pixels off the figures, so the outline part would read edges that are not there. To overrule, have `compose` take
   the 2D path always (drop the `matte` call).
2. **Software GL flags passed by the tool** (LN2038), copied from `loops/picture-diff.ts` `SOFTWARE`. The alternatives
   were the shell's own launcher, which uses the GPU where there is one, or importing the flags. That module imports
   the simulator and the first game's content, and the gate composes again whenever anything the tool imports
   changes. To overrule, import `SOFTWARE` from there.
3. **Pictures that are not of this build stay, and the tool names them.** The alternative was to remove T6's renders.
   They are T6's work, made again by its command, and the references' picked lines were measured on them. Removing
   files this tool did not write is not its call. To overrule, remove them once by hand before the integrator's run.
4. **The frame time only at the two end sizes, over 36 frames, as T6 measured.** The alternatives were every size or
   none. Under load, a timed shot cost about 20 s. To overrule, change `FRAME_SAMPLES` or the condition at the call
   to `compose`.
5. **No list of the composed names in the tool.** `client/shape.tsx` is a .tsx file, and plain node cannot load it, so
   the tool composes every frame tagged `compose:<name>`. The alternative was to write the nine names again and fail
   on a missing one. To overrule, add the list and a problem for each name not found.

## Late notes

All 91 rows (LN2001 to LN2091) were read at the start, at each append to the notes, and before finishing. No row was
added while this seat worked. Each row's mark is in the result's `late_notes`. This unit takes LN2038 (the command and
the renders), LN2048 (software GL, the frame time line), LN2056a (each screen's lead hue printed; see Left) and
LN2035 (no picture made: the tool photographs the build's own look). The rows placed at T7 that are other units' work
are marked not mine, each with the unit that takes it.

## Open

- T6's five scenes at two sizes stay in `final/lime-mat/scenes/`, and `art.screens` reads them beside the build's
  scenes until someone removes them (Decisions, 3).

## Left

- The tool has not run on Pelagic's own build. The client does not wire its Theatre yet (the look unit does that
  last), and it has no `compose:` frames yet (the frames unit). It is proven on the template build (2D) and on
  Mothlight's build (the same cinema stage, 3D).
- The final screens and scenes are not made. The integrator makes them.
- The distance from each slice screen to the nearest yard look (LN2056a: 0.40 or more) is not measured. The other
  games' screens are not in this lane's art runs, and table Y in `docs/yard/pelagic/research/look.md` keeps only the
  bands of 5% or more. The tool prints each screen's lead hue and its bands of 5% or more.
- Pelagic's frame time through its own stage is not measured. The tool prints it once it runs on the build.
