# G1 r2 p0: pilot (the band round)

Stage G1 of `beast`, round 2, a band round for `art.outline` (88 out) and `art.screens` (36 out). Graphics lane, at
`02954d256` (G1 r1's checkpoint). Nothing is committed: the stage's end does it. Scratch files, probes and logs are in
the seat's scratch folder (`stage scratch G1 --round r2 --part p0 --seat pilot`).

## In one line

`art.outline` passes: 114 figures, 0 out, where r1 had 88. It had two causes, both in this lane. The 2D stage drew
its own ink keyline round every figure and darkened the ground under their feet. The screens tool drew its masks
upright and whole. `art.screens` is still out on the figure band and the intro scenes. It is carried with its measured
split, an owner ask (`G1-busy-line`) and the fight page's layout for G2.

## The gate

`pnpm yard check --stage G1 --game beast --record`, in the lane, client build `c2e7ba21cbcd`:

| Check | Class | Result |
|---|---|---|
| art.built, art.consistency (41), art.public-paths (119), story.one-face-one-person (8) | gate | pass |
| art.hue-spread (41), art.vibrancy-and-busyness (57) | band | pass |
| art.likeness (3) | advisory | pass |
| art.outline (114) | band | **pass**: 0 out, the weakest median 21.8 with 7.6% under 10 (line 17.7 and 11.9%) |
| art.screens (45) | band | fail, 36: the figure band on 25 of 25 screens, the hues of 11 of 20 scenes |

## What `art.outline` read

The probes compose the five fight screens at every width, with the lane's code changed one part at a time
(`probe.sh`, `readall.py` in scratch). Each row reads all 114 figures with the new masks unless it says otherwise.

| Arm | Faults |
|---|---|
| As built, old masks (the r1 gate) | 88 |
| As built, new masks | 79 |
| The video's foot at 20% ink, keyline kept | 68 |
| No stage keyline, foot at 50% (as built), ink shadow | 3: the caged moth in its cell, 12% under |
| No keyline, foot at 30% (`4D`), ink shadow | 0, that moth at about 12%: too thin |
| **No keyline, foot at 30%, the shadow in the steel's dark grey (kept)** | **0, the worst 9% under** |

The causes, read off the masks:

1. **The stage's keyline** (`skin.tsx` `stage.keyline`, the ink, 1.6 px). The pictures already carry the packet's one
   ink line. The keyline doubled it and fell in the 4 px ring the check reads outside each figure. So a dark edge
   read dark against dark: the moths' slate legs, the antennae, the hero's outline. The kept style's own screens draw
   no keyline. last-train's skin leaves it out for the same reason.
2. **The ground under the feet.** The figures stand in the video's darkened foot (`dress.tsx` `INKS.shade`, the ink at
   50%), on an ink shadow. So the ink line of every foot met ink.
3. **The masks** (`games/beast/art/screens.ts`). The mask drew each figure upright, into the stage probe's box. But
   the stage leans every figure about its feet as it breathes: the probe's `skew`, 3 to 4 px at a fallen body's arm.
   The mask also could not see what the page draws over the stage, such as the open cage's bars and door over the
   moth inside it. These were 9 of r1's 88 faults.

The mends:

- `skin.tsx`: `keyline: null`. The shadow is `PALETTE.steelDark`, a grey with no hue.
- `dress.tsx`: the foot's shade is the ink at 30% (`4D`), not 50%.
- `screens.ts`: each figure is drawn with `leanMatrix(skew, rotation)` about its feet. `hiddenCut` then cuts what the
  page draws over the stage. It compares the photograph with the same page with the stage's canvas hidden on pure green.

The shadow's colour was picked by the hues. Without the keyline and with a lighter foot there is less green ink on
the floor, so `eyes-1280x720` fell from 3.93 hues to 3.85 (line 3.83). A blue shadow (the concrete) took it to 3.76,
a new fault. The grey costs no hue. The look moves toward the kept style's own screens, which have no keyline, a soft
shadow and no darkened foot. Side by side: `cmp-feet.png` in scratch.

## What `art.screens` reads, carried (LN385, LN403)

**The figure band.** Every fight screen is over at every width. At 1920 wide, where the line is 10.5%:

| Screen | Band | Where the figures stand | Under their feet |
|---|---|---|---|
| boss | 15.3 | 8.9 | 6.4 |
| caged | 17.9 | 12.0 | 5.9 |
| cells | 16.5 | 10.5 | 6.0 |
| eyes | 12.8 | 7.9 | 4.9 |
| run (the plan, no figures) | 11.0 | | |

This round moved each fight screen's band by +0.1 to -0.8 points. Caged and cells are over on the stage alone: the cast, the open
pen, the fallen and the chips. Every fight screen also carries 4.9 to 6.4 points under the feet: the plates, the
video's timeline and the hand's top. The first game's accepted screens, which set the line, have plain floor there.
T7 rounds 3 to 11 and G1 r1 probed each part, and no part brings a fight screen inside. So no further cut was tried
this round. Two things can close the band:

- the owner takes beast's own screens as the line. He said on 12-12 that beast's look stands as built (LN192). Ask
  `G1-busy-line`.
- the fight page is laid out with the plates and hand below the figure band. That is G2's, the fight screens' stage.

**The scenes.** 11 of 20 scenes are under the scenes' hue line, 4.48, which is read off one picture: the kept style's
Act 1 close. They are the three intro pictures at 3.45 to 4.34. Those are painted pictures, and the 3D redo replaces
them (LN193, LN200). No hue fault is left on a screen (the least 3.85).

## Asks

- **G1-busy-line**, to the owner, with its plain question: take beast's own fight screens as the line, or lay the
  fight page out calmer.
- **G1-mask-lean**, to the harness: delve's screens tool, which beast's was made from, and any copy a new game takes
  draw the same upright, whole masks. Beast's mend and its tests are the worked example.
- Still open: **G1-handoff-words** (harness). **A1-nine-crowd** (to graphics) waits: A1's Cell Nine words are not on
  the trunk yet. Both trees' `bible/story.ts` still name only the tally marks.

## Tests

- `games/beast/art/art.test.ts`, "the figure masks the screens tool draws": the lean and turn about the feet, the cut
  where the page draws over the stage, and the bare colour far from every ink of the skin. 21 of 21 pass.
- `games/beast/client/test/look.test.tsx`, "keeps a figure's ink line apart from the ground its feet stand on". It
  composes the ground under a foot from the skin's tokens and holds its CIE76 distance from the ink at the references'
  outline median, at least. As built it reads 12.9 against 17.7 and fails; it passes now.
- The client suite: 293 of 293 in 21 files, without `sweep-sample`. `sweep-sample` alone: passed in 224 s (its budget
  is LN415's, A1's).
- `tsc` is clean for `games/beast/art`, `games/beast/client` and `games/beast`.
- `pnpm yard art check` on `final/gloss`: unchanged from r1. Coverage fails on the 41 keys the 3D redo paints (G3's).
- The manifests: the build and the gate read `game.json` without fault, and `art.consistency` reads the finals'
  manifest with 0 faults. No other manifest lint is in this tree.
- `pnpm gfx` and `pnpm game` were not run: only an integrator runs the whole-game loop.

## Decisions the owner would have been asked

| What | Instead of | Evidence | To overrule |
|---|---|---|---|
| The 2D stage draws no keyline round the figures | Keep the ink keyline | Outline faults 68 with it, 0 without. The packet's one ink line. The kept style's screens have none | `stage.keyline: PALETTE.ink` in `client/skin.tsx` |
| The video's darkened foot at 30% ink | 50% as built, or no foot | 3 faults at 50%, 0 at 30%. The foot stays a video's (LN26) | `INKS.shade` in `client/dress.tsx` |
| Figures' shadows in the steel's dark grey | The ink, or the floor's blue as the kept style shades it | The ink is thin on the caged moth (12%). A blue shadow takes `eyes-1280x720` under the hue line (3.76) | `stage.shade` in `client/skin.tsx` |
| The masks follow the stage's lean and cut what the page draws over it | Read figures as the probe's upright box | The masks alone made 9 of r1's 88 faults. A moth behind bars meets the bars, not its ground | `leanMatrix` and `hiddenCut` in `art/screens.ts` |
| The figure band is carried, not cut further | A new fight page in this round | T7 r3 to r11 and G1 r1 probes. Caged and cells are over on the stage alone | Ask `G1-busy-line`, or a G2 round on the page under the feet |

## Done and open

Done:

- `art.outline` mended at its causes in this lane: 88 faults to 0.
- The screens and masks composed again on the new build, with the tests above.
- Two asks filed: `G1-busy-line` (owner) and `G1-mask-lean` (harness).

Open, worst first:

- The `art.screens` figure band on 25 of 25 screens (ask `G1-busy-line`; the page under the feet is G2's).
- The intro scenes' hues, 11 of 20 scenes: painted pictures, the 3D redo's (LN193).
- The handoff's place and face words (ask `G1-handoff-words`, harness).
- `A1-nine-crowd`, until A1's Cell Nine words reach the trunk.
- Every picture the 3D redo paints (LN193).
