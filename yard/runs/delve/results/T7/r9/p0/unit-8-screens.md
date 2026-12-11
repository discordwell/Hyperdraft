# T7 r9 p0: unit-8-screens

Stage T7 (the slice) of `delve`, round 9, the unit "screens" of the architect's plan. Lane: graphics, at
`yard-trunk-lanes/words` (branch `yard/delve/T7`). Paths are from the lane's `yard/` folder unless they start with
`docs/` or `art-runs/`. Nothing is committed.

## What was done

- **`games/delve/art/screens.ts`**
  - The intro's screens are scenes. A frame tagged `intro-screen:<n>` is photographed whole, at every size of the
    grid, into `final/<style>/scenes/intro-<n>-<W>x<H>.png`. It gets no mask. The art check reads the scenes beside
    the screens, as `art.screens` does.
  - Each scene is checked against the page's own intro facts. If the frame draws no intro, or draws a different
    screen than its tag names, that is a problem and the tool exits 1. A stand-in picture is not a problem; the line
    for that scene names it.
  - Each folder keeps its own record (`screens/screens.json`, `scenes/scenes.json`). A picture the tool wrote before
    and does not write now is removed. Nothing else in the folder is touched.
  - `--out <folder>` now holds `screens/` and `scenes/`, in the same layout as `final/<style>/`. Before, it was the
    screens folder itself. A gate runs the tool with no arguments, so the gate is not affected.
  - The tool launches one browser inside its `try`, so the server is closed even when the launch fails.
  - **A defect from r7, fixed:** the architect's proof command (`--tag page:fight --limit 1`) failed every time with
    "frames hall-8 and hall-8-row are both the screen hall-8". A proof named its pictures by compose name or frame
    id, and applied `--limit` only after the name check. Now a proof names each picture by its frame id, which
    `checkFrames` already holds unique, and applies the limit first. The ids rule out the clash, so no test was
    added. The proof's first run shows the failure, and the second run shows it passing.
  - `tsc -p games/delve/art`: clean.
- **`games/delve/game.json`** (LN49): `art.screens` is `yard/games/delve/art/screens.ts`. `readManifest` and
  `harness/run/records.ts screensOf` both read it. No other field changed.
- **`docs/yard/delve/style/references.json`** (LN68). The diff only adds three blocks, all written by
  `tools/art/check/record.ts`:
  - `picked.screens`, recorded with LN68's command as given (`--style-screens ../art-runs/yard-delve/style/voxel/screens`):
    20 screens, a floor of **71.0%** strong colour. The run screen of the style's pick sets the floor, so recording
    only the pick's files would give the same number.
  - `picked.scenes`, recorded with `--style-scenes` on the kept style's two panels (`final/voxel/panel.intro_meadow`
    and `panel.the_door`): the least hues are **2.47**.
  - `accepted.scenes`, recorded with `--carry-scenes`: the first game's 14 scenes, a figure band of at most 22.21% at
    1024 up to 27.77% at 2560. These stay until the owner accepts a scene of delve.
  - The harness's `referencesFor("delve")` parses the file.
- **`art-runs/yard-delve/final/voxel/screens/**` and `scenes/**`:** not written. The final pictures are the
  integrator's, made on the build the gate reads.

## Proof

All runs used scratch folders under `yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-8-screens/`. Each run left no
browser or server behind.

1. **The architect's proof**, on a build of the lane with the other units' work as it stood then:
   `node games/delve/art/screens.ts --tag page:fight --limit 1 --out <scratch>/proof`. It exited 0. It wrote 5
   screens, each with its mask and 4 figures, at the five sizes. I opened the 1440x900 screen and its mask: the
   screen is the client's fight page, and the mask is Wren and three wolves in white on black. The art check read the
   new floor. The half-ported client still draws the print look, so it reads 20 to 23% strong colour against 71.0%
   and fails. 6 of its 15 figures also fail the outline. These failures belong to the look unit's port, not to the
   tool.
2. **The scenes.** The lane's build has no `intro-screen` frames yet (`--list`: 35 frames, 3 tagged `compose:`, 0
   tagged `intro-screen:`). A rebuild failed on other units' half-written files, and that rebuild emptied
   `packages/shell/dist/delve`. So I built the client template (`stub`) into scratch (`vite build --outDir`) and
   aimed a scratch copy of the tool at it. The tool composed the template's 3 intro screens at two sizes into
   `scenes/`. Each scene matched its tag, each stand-in was named, and the art check read them as scenes. I opened
   `intro-3-1024x768.png`: it is the intro shown whole, with its picture, its lines, Skip, the dots and Continue. A
   second run at one size removed the tool's own three stale scenes and kept a file put there by hand.

## For the integrator

- `packages/shell/dist/delve` holds no page now. `pnpm client:build --game delve` makes it again.
- **The voxel floor is high.** The style's own composed screens are full-bleed renders, at 71% to 89% strong colour.
  A client fight page is mostly flat panels and a hand of cards. The r7 print page read about 21%. On a client page,
  `art.screens` holds 71.0% to the style's own floor, so it will fail unless the voxel look fills the page. That band
  is the look unit's to reach.
- A delve intro scene is read against the hues of the two raw panels (2.47). If the built unit's `panel.intro_dusk`
  and `panel.intro_night` are kept as the style's, they can be added with
  `node tools/art/check/record.ts --style-scenes <each panel> --into ../docs/yard/delve/style/references.json --what "..."`.
  That command records all the files given to it in one run, so name all four panels.

## What I kept, and why

The tool's method is unchanged: it photographs the client's own frames, draws masks from the stage's figure boxes
and the fallback's pictures, measures with the art check, and removes only what it wrote. That method proved itself
at r6 and r7, and this round changed the client and the art, not the tool. The `compose:<name>` contract is
unchanged; `shape.tsx` `COMPOSED` names the five frames.

## Asks

- **Filed to harness, T7-browser-slot:** `slots.browsers` (one browser job at a time) has no holder in code.
  `packages/lock` pools only sim workers. While this proof was due, another game's input loop held the browsers, and
  I waited on `pgrep` by hand. This ask blocks nothing of mine.

## Late notes

I read them at the start, at each append to my notes, and before finishing: LN1 to LN111, with no new rows. LN49 and
LN68 are this unit's, and both are done. The rows I took in part, and the other stages' rows, are listed in the
result.

## Open

Nothing of this unit's.

## Left

- The final screens and scenes: `node games/delve/art/screens.ts` on the integrator's build, after the frames unit
  scripts the `compose:` and `intro-screen:` frames.
- `art.screens` on the voxel client: whether the fight page reaches 71.0% strong colour is the look unit's work.
- `picked.scenes` from the built unit's new intro panels, once they are kept.
