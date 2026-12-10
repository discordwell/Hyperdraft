# T6 r4 p0: draft-2, the Diorama

Stage T6 (style) of `delve` (*The King Below*), round 4, after the owner's send-back (LN48). One treatment, worked out
whole and blind. Work is in the graphics lane (`yard-trunk-lanes/graphics`), uncommitted. Paths are from that lane's
root unless they start with `run/`.

**In one line.** The whole screen is built of cubes: six figures and thirteen scenes are models rendered by the built
route, the interface is little blocks drawn in code, and nothing is painted. Every composed screen passes the art
check's screen and outline parts, and the renders pass its colour, vibrancy, busyness and built parts. It spends
nothing from the image plan.

## What was made

| What | Where |
|---|---|
| The treatment's document (style paragraph, prompt blocks, the founder's list, places, cast, pose plan, screens, measures, cost, the image tool's faults) | `docs/yard/delve/style/draft-2.md` |
| The look, palette, six figures, fourteen props, thirteen scenes | `yard/games/delve/art/built/draft-2/` |
| 33 renders, their finals and mattes | `art-runs/yard-delve/style/draft-2/built/{raw,final,matte}/` |
| 10 composed screens (5 at 2560x1440 and 1024x768), figure masks, placements | `art-runs/yard-delve/style/draft-2/built/screens/` |
| The scripts: props and scenes, drawn parts, composing, measures, a test | `art-runs/yard-delve/style/draft-2/built/scripts/` (`gen_props.py`, `kit.py`, `compose.py`, `measure_refs.py`, `test_built.py`) |
| Measures and saved art checks | `art-runs/yard-delve/style/draft-2/built/measure/` |
| Three painted comparison pictures, evidence only | `art-runs/yard-delve/style/draft-2/built/painted/` |

The direction is research 4.2's A (sea-glass and stone on a tabletop), the seat's direction in round 1, made of cubes:
a lit diorama. It is LN48's step beyond (the whole screen voxel-built); its figures alone are the asked step.

## Checked

- **Screens.** `pnpm yard art check art-runs/yard-delve/style/draft-2/built/screens --game delve`: PASS. Hues 4.01 to
  4.83 against the line 3.83. Figure band 10.5% at most at 2560 (line 10.7%) and 11.8% at most at 1024 (line 12.1%).
  Outline: 28 figures, the weakest a median of 22.0 with none of its edge under 10.
- **Renders.** The same check on `built/final`, parts hue, vibrancy, busyness, consistency, likeness and built: PASS.
  Red plus orange 0.9% of the cast. Near-black 7.5% of the cast. Chroma 32.9 (11.7 to 33.7). Strong colour 78.8%
  (floor 65.7%). The busiest bare ground 6.2% (line 6.6%). Every figure on its baseline; the least-moved pose 20.4%.
- **Beside its own references** (`measure_refs.py`, the art check's `measure.py`): the composed screens hold 0.1% red
  plus orange and 3.0% near-black; direction A's dioramas hold 17.5% and 7.8%, the bright voxel games 13.2% and 26.8%,
  the founder's games 15.7% and 29.3%. Every reference set is led by orange; this treatment by blue, azure and violet.
- **Every picture and screen opened and looked at**, both sizes.
- **`python3 built/scripts/test_built.py`**: ok (every screen at both sizes with its mask; every figure inside its
  screen; no home-folder path in any saved file).

## What the image tool did

Three comparison pictures through `codex_image.py batch -j 3`, after checking no other batch ran; none failed. With a
built render as its reference it held the look (and drew a river the render had lost). Asked for Wren on flat ground,
it set her on scenery and made her squarer. From words alone it invented a figure nobody asked for and drew a square
moon and pixel clouds, which are the founder's own. So the treatment builds everything, and would use the tool only to
paint over a render.

## Carried from the last result, dropped, and why

- **Carried:** the rules the owner did not fault and LN48 keeps: no orange-led or near-black-led treatment, each
  place its own hue from the story, more than one hue on every screen (LN16), composed screens measured for busyness
  and outline, figures standing where the client stands them, Wren's rose scarf as the warm accent, the run as your
  own cross-section, card rarity on the frame, the pose plan with a contact frame.
- **Dropped:** the print and its finish, round 1's painted tabletop, the sun story's places and cast (the story is
  *The King Below* now), and LN9's rule against creatures built from boxes, which LN48 withdrew.

## Late notes

LN1 to LN60, as the file stood at my last read; the `late_notes` field of my result holds the how for each. Taken:
LN1, LN4, LN7, LN9 (its kept part), LN12, LN15, LN16, LN17, LN21, LN22, LN34, LN46 and LN47 (the look's part), LN48,
LN49. The rest are other stages'.

## Done

- One treatment, built whole: six figures in 20 poses, three fight grounds, the run, the house, four cards, two
  relics, the intro's first picture and Act 1's closing cutscene.
- The interface drawn in code: tokens with a symbol and a number, chips, bars, the course's blocks, Work, frames with
  rarity, the run's choices and the harder way's mark and pay, the home's services.
- Ten composed screens at the grid's largest and smallest sizes, with masks and placements.
- Measures against the art check and against the treatment's own references; a three-picture comparison through the
  image tool; the document.

## Open, worst first

1. **The run at 1024x768 shows no pack**: the 4:3 crop leaves no room for it (`compose.py` `run`).
2. **The King and the foes have no modelled defeat pose**: the plan leaves it to code or a later model.
3. **The lamp-eater and the risen stone are close in silhouette** (86.7%, the built check's closest pair).

## Left

- Eleven foes, four people, nineteen card scenes and the remaining places and panels are not modelled (about 15 to 25
  agent-hours by section 10 of the document).
- The pick is the synthesis's: the manifest's `art` block, `poses.json`, the references file, the stop's screens.
  `art-runs/yard-delve/plants.json` and round 1's `style/draft-2/` files are untouched.
- The art check reads every treatment against the print's references, which the manifest names; this treatment's own
  references are set beside it only by its script until a synthesis records them.
