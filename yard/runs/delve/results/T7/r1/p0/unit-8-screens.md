# T7 r1 p0: unit-8-screens

Stage T7 (the slice) of `delve`, round 1, the unit "screens" of the architect's plan. Lane: graphics
(`yard-trunk-lanes/graphics`), on 1158de378. Nothing is committed.

**In one line.** `yard/games/delve/art/screens.ts` photographs the client's own `compose:<name>` frames at the five
sizes of the grid into `art-runs/yard-delve/final/print/screens/`, writes each screen's figure mask, and prints the art
check's reading of the folder. It is proven on the template build in the lane. The final screens need the slice's
build, so the integrator runs it.

## What I wrote

One file: `yard/games/delve/art/screens.ts`. Nothing is written under `art-runs/yard-delve/final/print/screens/`, for
the reason given under "The proof" below.

Run it from the lane's `yard/` folder:

| Command | What it does |
|---|---|
| `node games/delve/art/screens.ts` | Every frame tagged `compose:<name>`, at every `SIZE_GRID` size, into `final/print/screens/` |
| `node games/delve/art/screens.ts --list` | Prints the build's frames and their tags. Writes nothing. |
| `node games/delve/art/screens.ts --tag page:fight --id fight-2 --out <folder>` | A proof on chosen frames. `--tag` and `--id` refuse to run without `--out`, so a proof never lands where the gate measures. |

Other options: `--size WxH` (repeatable), `--limit N`, `--workers N` (the art check's measure, default 1), and
`--no-check`.

What it does:

- **Serving.** It serves `packages/shell/dist/delve` (`whereOf` in `gfx/run.ts`) on a free port that the system picks,
  so it never meets the owner's play servers (4832 to 4850) or a `pnpm gfx` on 4831. It closes the browser and the
  server in a `finally`.
- **Loading.** It opens each frame as the frames runner does: the frozen page, then `loadSave`, `place`, `settled`,
  and a screenshot. It writes `<name>-<w>x<h>.png`.
- **Masks.** `masks/<same name>`, white figures on black:
  - The boxes come from `__yard.stage()`, the probe's alpha box of each figure, mapped from the canvas to the page.
    This allows for the design box's scale.
  - Each figure's picture comes from a second page with the stage's DOM fallback (`&nowebgl`), which draws each
    figure as an `img[data-figure]` of the same art table.
  - Each picture is cut to its alpha box the way the stage measures it (`actors.ts` `raster` and `measure`), drawn
    into its box, clipped to the stage, and thresholded at half alpha.
  - A page with no stage (the run layer) gets an all-black mask.
- **The record.** It writes `screens.json` beside the screens: the build (with the hash of its `index.html`), the time,
  and for each screen its frame, size, figure boxes and page problems. On the next run, a screen this tool wrote before
  and does not write now is removed with its mask. Nothing else in the folder is touched, so a later art stage's
  composed fights stay.
- **The reading.** It runs `artCheck` with the parts `screens` and `outline` on the folder, as `art.screens` reads it.
  It prints each screen's hues held and figure band beside the accepted least (3.83 hues) and the line at that width.
  Then it prints each screen's lead hue band, red plus orange, and near-black (LN9).
- **Exit status.** 1 when a page reports a problem. The art verdict is printed and does not set the exit status: the
  gate judges it.

## The proof

The lane's build is the template's (built 07:47). It has 29 frames and no `compose:` tag. It also has no `page:run`
frame, so the proof used fight frames and the ending.

| Run | Frames | Result |
|---|---|---|
| 1 | `fight-2`, `fight-3` at all five sizes, into the scratchpad | 10 screens and masks in about 16 s |
| 2 | `fight-2`, `ending` | `fight-3`'s five screens removed through the record. The ending's masks are all black. |
| 3 | `fight-3` at 1024x768 and 1440x900, after the fallback page stopped waiting on `settled` (5 s a fight there) | 2 screens in 2.2 s, 4 figures each, mask drawn |

- **Run 1.** I overlaid each mask's edge on its screen and looked at it at 1440x900 and 1024x768 (where the page is
  scaled). Every figure's edge sits on the figure.
- **Art check, run 1:** FAIL, as the template should fail.
  - Hues: 2.26 to 2.55 against the least 3.83.
  - Figure band: 5.1% to 9.8%, under every line (10.5% to 12.1%).
  - Outline: the stand-ins' 4.3 to 14.4 against 14.5.
- **Page problems:** `no glyph "rise"`, three a shot. These are the template's glyphs, which the look unit replaces.
- **Masks on real pictures.** `char.player.idle` and `char.risen_stone.idle` were served from one origin, as the build
  serves its finals. Drawn into fractional boxes, they give IoU 0.978 against a PIL reference of the same alpha cut and
  scale.
- **Typecheck.** Clean with a scratch config: `tsconfig.base.json`, lib es2023 and dom, types node. No project
  tsconfig includes `games/delve/art/`.

## For the integrator

1. On the build that `pnpm gfx` and `pnpm gfx:input` drew, run `node games/delve/art/screens.ts` from `yard/`.
   - It writes 25 screens (5 names at 5 sizes) and their masks.
   - Read the printed reading before running `pnpm yard check --stage T7 --game delve`.
2. **A typecheck for the tool.** The first game's art folder has `games/four-dollars/art/tsconfig.json` and its own
   `tsc -p` in the root `typecheck` script. For delve, add `games/delve/art/tsconfig.json`:

   ```json
   {"extends": "../../../tsconfig.base.json", "compilerOptions": {"lib": ["es2023", "dom", "dom.iterable"], "types": ["node"]}, "include": ["*.ts"]}
   ```

   Then add `tsc -p games/delve/art` to `typecheck` in `package.json`. Both paths are outside this unit's.
3. **Answer the two asks** from the trunk's `yard/` folder. Fill the numbers from the tool's printed reading.

   ```
   pnpm yard ask --game delve --answer T3-course-screen --by <integrator> --how "The slice composes the course screens from the client's own frames: node games/delve/art/screens.ts (yard/games/delve/art/screens.ts) photographs the frames tagged compose:fell, compose:salt, compose:hall-6, compose:hall-8 and compose:run at the grid's five sizes into art-runs/yard-delve/final/print/screens/<name>-<w>x<h>.png, each with its figure mask in masks/, and art.screens measures them. The course along the floor from Wren's feet, what stands on its block (wall, Lampstone with its rings, spike with its number), the seam's face with the noise as rings, each laid card's tier and fire count, the hand under the course and Work at the far end are client/table.tsx and course.tsx. Wren's wind-up while the row fires and her contact frame on the hit are client/beats.tsx. Figure band with the course in it: Fell <x>% at 1440 and <y>% at 1024 (lines 11.2% and 12.1%); Noon Hall <x>% and <y>%; hues <n> against 3.83."
   pnpm yard ask --game delve --answer T3-course-screen-r2 --by <integrator> --how "The course is 4 blocks on the Fell (compose:fell), 5 in the Salt (compose:salt), and 6 and 8 in the Noon Hall, the 8 with ten cards (compose:hall-6, compose:hall-8), each at the grid's five sizes in art-runs/yard-delve/final/print/screens/ and measured as T3-course-screen says: <figures>. The flat wall and the wall standing again, the Fell's dashed stamp that says its hit passes Guard, a shy foe losing its move, and the first hand with its two built things are scripted frames (client/facts.tsx), drawn by client/table.tsx and course.tsx."
   ```

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Each figure's picture comes from a second page in the stage's DOM fallback (`&nowebgl`) | Ask the harness for the picture's address in `StageProbe` | The probe carries the box and pose and no picture. The fallback draws the same art table, at rest. IoU 0.978 on real finals. | An ask to harness for `StageProbe.figures[].src`, then read it there |
| A proof never writes into `final/print/screens/`: `--tag` and `--id` need `--out` | Write the template's screens there now | The gate measures that folder. The template's skin is not delve's look (2.3 hues). | Pass `--out` as the final folder |
| Stale screens are removed only by the tool's own record | Empty the folder each run | G1, G3 and F1 compose their fights in the same folder | Delete by hand |
| The port is a free one the system picks | `YARD_GFX_PORT` (4831) | The owner's servers hold 4832 to 4850, and a `pnpm gfx` may hold 4831 | Pass a fixed port in the code |
| The exit status reflects page problems, not the art verdict | Exit 1 on a failing verdict | `art.screens` is the gate's band check, and the tool prints its reading | One line in `main` |
| Files are named `<name>-<w>x<h>.png` | The style stage's `<name>.<w>x<h>.png` | The architect's contract | Rename in `compose` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **LN9**: red plus orange and near-black are printed for every screen.
- **LN16** (2) and (3): each screen's hues are printed beside the accepted least, and its figure band beside the line
  at its width.
- **LN17**: the screens are the client's frames, measured by the harness's art check. None is made by hand.
- **LN31** (2): T3-course-screen and T3-course-screen-r2 are drafted above for the integrator, as the architect split
  them.
- The rest are other units' or other stages' rows (in the result).

## Open

- **`art.screens` fails (`art.no-screens`)** until the integrator runs the tool on the slice's build.
- **The run screen's hue count.** A page without figures can read low: the template's ending reads 1.00 hues against a
  least of 3.83. The run layer's inks (skin and grid) decide whether `compose:run` passes.
- **Busyness with the course in the figure band is not measured yet.** The figure band (rows 430 to 880 of the 1920
  crop, about y 367 to 705 at 1440x900) holds the course.
- **Browser slot.** My three proof runs (16 s or less each) overlapped other agents' browser jobs (`loops/facts.ts`,
  `loops/frames.ts`), which ran without a break for the whole unit. No lock file for the browser slot exists to take.

## Left

- The final screens, their reading, and the answers to T3-course-screen and T3-course-screen-r2: the integrator's,
  after the slice's build.
- The tool's tsconfig and its line in `typecheck` (integrator, above).
