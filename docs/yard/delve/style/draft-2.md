# The Diorama: a world built of cubes

Style draft-2 for *The King Below* (working id `delve`), stage T6, round 4, written 2026-12-10. It replaces round 1's
draft-2 (the painted tabletop), which this round's send-back (LN48) set aside with the rest of the look.

**In one line.** Every figure, every block of ground, the cross-section and the house are models of cubes, rendered by
the built route. The interface is little blocks drawn in code. Nothing on a screen is painted.

## On one page

- **The step it takes.** LN48 asks the style stage for the asked step (voxel figures) and one beyond (the whole screen
  voxel-built). This draft is the step beyond, whole. Its figures alone are the asked step: they stand on any ground.
- **The direction.** Research 4.2's direction A (a tabletop of sea-glass and stone) made of cubes: a lit diorama. Soft
  light, a thin indigo keyline round each figure, flat colour on every block, each block a shade off its neighbour.
- **The places** take their colour from the story (synthesis 5.2, 5.3): the Long Meadow green under a blue night sky
  over violet soil; the King's Stair teal caves with blue walls, blue water, glowing moss and a violet stair; the Old
  Country violet stone under a blue stone sky with ore-stars in white, gold and rose. The cast takes colours its ground
  does not: Wren yellow and rose, the King sea-green and gold.
- **Cost.** Nothing from the image plan. The 33 pictures render in about 45 seconds. What costs is modelling: about two
  and a half hours for this draft's six figures and thirteen scenes, iterations included.
- **Measured.** Red plus orange 0.9% of the cast, 0.1% of the screens. Near-black 7.5% of the cast, 3.0% of the
  screens. Every composed screen holds 4.0 to 4.8 hues and sits under its width's busy line. No figure loses its
  outline. Chroma 32.9 (references 11.7 to 33.7), strong colour 78.8% (floor 65.7%).
- **Where everything is.** Models: `yard/games/delve/art/built/draft-2/`. Renders, screens, scripts and measures:
  `art-runs/yard-delve/style/draft-2/built/`. The rest of `art-runs/yard-delve/style/draft-2/` is round 1's tabletop,
  left in place: `art-runs/yard-delve/plants.json` names its `raw/` as the art check's dull plant.

## 1. The style paragraph

*The King Below* is a lit diorama built of cubes. Figures, ground, rocks, trees and the house are all made of small
cubes and seen from one fixed camera, a little above and to the side. Each figure has a thin indigo outline. Blocks are
flat colour with no texture; each block is a shade lighter or darker than the next, so a wall of one colour still reads
as blocks. Shade gathers softly where cubes meet. Each place takes its colour from its sky, grass, stone and water.
Glowing stones (lampstone, moss, ore) are the only lights. There is no flame, no orange and no black. Figures are
chunky but rounded: heads, bodies and boulders are built from rounded stacks of small cubes, never one big box, and
each figure has its own silhouette. Faces are built, not painted: two eye cubes, a nose cube, cheeks.

## 2. The prompt blocks

The treatment is built, so it paints nothing. These blocks are for a picture that must be painted later, and the
comparison batch (section 11) used them. Never name a game. Describe a creature by its silhouette.

- **Style block** (before every subject): "A small handmade diorama built entirely of cubes, rendered: every figure,
  rock and patch of ground is made of small cubes, with soft shade where cubes meet and a thin dark indigo outline round
  each figure. Flat colours, no texture on any cube; each block a hair lighter or darker than the next. Each place takes
  its colour from sky, grass, stone and water; pale green glowing stones are the only lights. No flame, no orange, no
  black. Figures are chunky but rounded, built from rounded stacks of small cubes, each with its own silhouette: no
  square heads and no painted pixel faces. No text, no letters, no interface."
- **A figure**: the style block, then "Subject: the [figure] from the reference, the same figure, [pose], full body on a
  flat pale grey-blue ground", with its built render as the reference.
- **A wide picture**: the style block, then the subject in one or two sentences, with the built render of the same
  scene as the reference. Section 11 says why a reference is not optional.

## 3. What belongs to one game, and how each rule is held

A world of blocks is the genre's. The founder's own look is not (research.md, "Belongs to one game"; LN7; LN48 keeps
LN7). The list for a voxel look, and the rule each prompt and model is held to:

| The founder's own | Held here by |
|---|---|
| The square-headed box figure with a flat pixel face (Steve, Alex) | Heads are rounded stacks of small cubes about 9 cubes high; faces are built cubes; figures are 3 to 4 heads tall |
| 16-pixel textures on every block | Blocks are flat colour with a per-block shade; materials read by colour and a few proud cubes (an ore vein, a crack) |
| The grass block: green top on brown dirt sides with a pixel fringe | Grass is a thin mat with tufts on violet soil and blue stone; no brown dirt |
| Cube trees: a square leaf block on a one-block trunk | Trees are round heaps of leaf cubes on a three-cube trunk |
| The square sun and square moon; pixel clouds | A round moon with a halo (the renderer's sky); no clouds drawn |
| First-person view, the hotbar, heart and drumstick rows, pixel lettering, grey bevelled slots | A side diorama camera; our own block tokens and chips in each place's ink; a rounded sans; a drop for health |
| A struck figure tinted red and knocked back; a puff of white smoke at death | Hit is a recoil pose with a wince; defeat a pose or a fall into blocks; no red tint |
| The crack overlay on a block being mined; a drop as a small spinning cube | A dug block is taken out of the cross-section |
| Its creatures (creeper, enderman, zombie, skeleton, spider, slime and the rest) | Risen stones, lake eels, lamp-eaters, the King: each its own silhouette (section 5) |
| The cyan diamond pickaxe; its ore ladder and colours | Bluesilver is pale blue metal; no cyan gem tool |
| "Vibrant Visuals", path-traced realistic block light | Flat stylised light: a sky dome, one soft key, one cool rim |

The risk the judges should weigh: a grass mat on a cut of soil and stone, seen in section, is still the genre's most
famous picture. This draft keeps it because the run is your own tunnels in a cross-section (LN28, LN46), and it holds
the colours and the texture away from the founder's.

## 4. The places

| Place | Ground | Dark and light | Lead hue on its fight screen | Hues held (2560 / 1024) |
|---|---|---|---|---|
| The Long Meadow (Act 1) | green grass mat, violet soil, blue stone with pale ore and lampstone in the cut | blue night, a round moon, stars; a lampstone set down glows pale green | azure | 4.33 / 4.30 |
| The King's Stair (Act 2) | grey-green floor, teal stone, blue walls, still blue water | glow moss hanging from the roof; the King's violet stair climbing through it | violet and cyan | 4.46 / 4.77 |
| The Old Country (Act 3) | violet flagstones, rose crystals, blue columns and an old door | a blue stone sky with ore-stars in white, gold and rose; roots hanging through | violet | 4.01 / 4.27 |
| The house (home) | green hill by day, a stone front, slate roof, lampstone by the door | daylight; Keld's forge the one small warm glow | azure | 4.57 / 4.75 |
| The run (Act 1's layer) | the meadow on top, violet soil rows, blue stone rows, the caves' teal at the bottom | the rock the lamp has not reached is darker; the three ways on are lit | blue | 4.75 / 4.83 |

The King's Stair is built of his own violet stone: the next act's colour climbing into this one. The run's bottom row
is the caves' teal for the same reason.

## 5. The cast, by silhouette

| Figure | Model | Silhouette | Colours against its ground |
|---|---|---|---|
| Wren (hero) | `figures/player.vox` | small, a round head under a dark violet bob, a long coat, a pack with a bedroll, a scarf tail, a pick | yellow coat, rose scarf, sea-glass pack, blue trousers |
| The King (villain) | `figures/delve_stowe.vox` | the largest figure (1.48 of Wren): hunched shoulders, a long robe, a long beard with roots through it, a crown of rough ore lumps, lamp eyes under a heavy brow | sea-green robe with a gold hem, lilac stone skin, pale beard, gold, white and rose ore |
| A risen stone (Act 1) | `figures/delve_stone.vox` | a boulder on two stumping legs, stub arms, two pale eyes in a crack | lilac stone, lime lichen cap, rime at its foot |
| A lake eel (Act 2) | `figures/delve_eel.vox` | a coil on the ground and a body rising in an S to a long jaw | violet back, rose belly, a glowing fin |
| A lamp-eater (Act 3) | `figures/delve_hungry.vox` | a squat body that is mostly mouth, no eyes, two long reaching arms | pale lime, gold light inside the mouth |
| Keld (bystander) | `figures/smith.vox` | broad and stout, grey hair in a bun, a hammer through her belt | blue shirt, plum apron |

**One face, one person.** Every picture of a figure is rendered from its one model, so Wren and the King are the same
in every pose and every scene they stand in (the intro, the cutscene, the run and the house use Wren's model). The art
check's likeness finds Wren's and Keld's faces and reads them as two people (0.230). It finds no face on the King, whose
skin is stone; his crown, beard and robe carry him.

## 6. What is built, what is drawn in code, what is painted

- **Built** (models rendered by `pnpm art:build`): the six figures in all their poses; the three fight grounds with
  their back walls, the run's cross-section, the house; four card pictures (Pick, Drystone Wall, Lampstone, Chisel),
  two relics (the keystone, a horn), the intro's first picture and Act 1's closing cutscene. 33 pictures.
- **Drawn in code** (`built/scripts/kit.py`): intent tokens (a floating block with a glyph and a number), status chips,
  health bars, the course's row of blocks, the Work button, card frames with rarity corner blocks, the top bar, the
  pack, the run's choice frames and the harder way's mark with what it pays, the home's service buttons. Glyphs are
  built from little squares: a blow, a wall, a rise, a call, a reach, a crescent, frost, a mouth, a drop, ore, cards.
- **Painted**: nothing kept. Three comparison pictures are in `built/painted/` (section 11).

**The rarity convention.** A card's corner blocks say how rare it is: stone grey for common, bluesilver for uncommon,
gold with a rose gem block on top for rare. Its border says what it does: bluesilver for a tool, green for a built
thing, mint for a light. Its cost is a row of blocks along its foot, one a block of the course it takes.

## 7. The pose plan

Built poses cost nothing to render, so the plan models every pose it can and leaves only motion to code.

| Figure | Modelled | In code |
|---|---|---|
| Wren | idle, attack (the wind-up, the pick overhead), contact (the blow lands, pick driven down), hit (thrown back, a wince), recover, defeat (sat down, head bowed) | the move between poses, a squash on contact, a flash in the place's light |
| The King | idle, attack (both hands over the crown), contact (the hands come down), hit (rocked back, crown knocked askew) | recover, defeat (he goes down on one knee: a pose to add) |
| Each foe | idle, attack, hit (the stone throws off a chip) | recover; defeat as a fall into its own blocks |

A figure's parts are named in its model, so a later stage can add a pose in a few lines (`pose recover from idle`).
The built part of the art check reads every pose against its idle: the least-moved is the King's attack at 20.4% of
his figure (line 5%).

## 8. The composed screens

`built/scripts/compose.py` builds each screen from the renders and the drawn parts, at 2560x1440 and 1024x768, into
`art-runs/yard-delve/style/draft-2/built/screens/`, with figure masks in `screens/masks/` and positions in
`screens/placements.json`. Figures stand where the slice's client stands them: the hero's box and the foes' centres are
the client's own (`art-runs/yard-delve/final/print/screens/screens.json`), and every figure is drawn at one cube size.

| Screen | What it shows |
|---|---|
| `fight.meadow.*` | Wren against two risen stones at night: one lit (a blow of 11), one kept by the dark (dimmed, a moonlit rim, an unread block); one more told as coming; a lampstone set down |
| `fight.caves.*` | Wren against two lake eels by the water, one striking, one walling up, both ravenous; one more coming |
| `fight.country.*` | Wren against a lamp-eater reaching for 17, and the King behind it calling three of his folk |
| `run.meadow.*` | the meadow's layer: the house on top, the shaft, Wren at the end of her tunnel, three ways on lit (a find, a vein, a fight), the fight's way marked harder with its pay shown, the rest of the rock shut; the pack down the left (2560 only) |
| `home.*` | the house in the hill by day, Wren at the door, Keld at her forge, and the five things to do there |

Each fight shows the course as a row of five blocks with a Drystone Wall (two blocks wide) and a Pick laid on it,
the Work button, and a hand of five cards with all three rarities. Intents are a symbol and a number.

**The art check on the screens** (`pnpm yard art check art-runs/yard-delve/style/draft-2/built/screens --game delve`,
saved in `built/measure/check.screens.txt`): pass.

| Screen | Hues, 2560 | Figure band, 2560 (line 10.7%) | Hues, 1024 | Figure band, 1024 (line 12.1%) |
|---|---|---|---|---|
| Meadow fight | 4.33 | 10.5% | 4.30 | 11.8% |
| Caves fight | 4.46 | 10.0% | 4.77 | 11.8% |
| Old Country fight | 4.01 | 9.4% | 4.27 | 10.6% |
| The run | 4.75 | 4.7% | 4.83 | 5.2% |
| The home | 4.57 | 7.4% | 4.75 | 7.5% |

The hue line is 3.83, the least of the accepted screens. Outline: 28 figures; the weakest has a median difference of
22.0 across its edge and none of its edge under 10.

## 9. Measures beside the treatment's references

`built/scripts/measure_refs.py` reads every render and screen with the art check's own `measure.py` and sets them
beside the research's measured references (`docs/yard/delve/research/references/references.json`). Full tables:
`built/measure/tables.txt`.

| | pictures | red+orange | near-black | lead hue | chroma | strong colour |
|---|---|---|---|---|---|---|
| The cast | 20 | 0.8% | 7.6% | violet | 33.1 | 78.9% |
| Places | 5 | 0.1% | 0.2% | azure | 35.9 | 92.4% |
| Cards, relics, panels | 8 | 0.0% | 1.7% | azure | 34.1 | 88.2% |
| Composed screens | 10 | 0.1% | 3.0% | azure | 33.7 | 86.0% |
| Dioramas, direction A (6 games) | 36 | 17.5% | 7.8% | orange | 25.0 | 51.1% |
| Bright voxel games (6 games) | 36 | 13.2% | 26.8% | orange | 27.2 | 50.7% |
| The founder's games (control) | 16 | 15.7% | 29.3% | orange | 19.5 | 34.0% |

Every reference set is led by orange; this treatment is led by cool hues, holds under a tenth of their red plus orange and a
quarter of the voxel games' near-black, and is more saturated than any of them. By band profile alone, the screens sit
nearest a bright voxel game (Trove) and the cast nearest Monument Valley; none of the treatment's groups is nearest a
founder's game. A profile is colour only and says nothing of shape.

**The art check on the renders** (`built/measure/check.final.txt`, parts hue, vibrancy, busyness, consistency,
likeness, built): pass. Red plus orange 0.9% of the cast; chroma 32.9; strong colour 78.8%; the busiest bare ground
6.2% against 6.6%; every figure on its baseline. Coverage, read on all parts, fails as any style draft does: six of
seventeen foes and four of twenty-three cards are modelled (`check.final.all-parts.txt`).

## 10. What the treatment costs at the full count

- **Image plan: nothing.** Every picture is rendered. The plan ending 2026-12-12 (LN22) stops nothing here.
- **Rendering:** 33 pictures in 41 to 45 seconds; a change renders only what it touched (the stamp in `raw/built.json`).
  The full catalog (17 foes in 3 poses, the hero and people, 23 cards, 20 places, panels: about 140 pictures) would
  render in about 3 minutes.
- **Modelling:** this draft's six figures took about an hour and its thirteen scenes about an hour and a half, through
  `gen_props.py`. At the full count: eleven more foes and four more people at 20 to 40 minutes each, nineteen card
  scenes and the remaining places and panels at 10 to 20 minutes each through the generator: about 15 to 25 agent-hours.
- **Composing:** the screens are a script; a new screen is a function in `compose.py`.

## 11. What the image tool did, and did badly

Three comparison pictures went through `python3 yard/tools/art/codex_image.py batch` (`-j 3`, no other batch running,
37 to 49 seconds each, none failed), with the style block above. They are kept in `built/painted/raw/` as evidence and
are not part of the treatment.

- **The intro, with its built render as the reference:** the tool held the look almost exactly, and drew the river the
  render had lost. A paint-over of a render is the one use this treatment would make of it.
- **Wren, with her render as the reference:** it set her on an island of scenery instead of the flat ground asked for,
  so she cannot be cut out, and it made her squarer.
- **A card from words alone:** it invented a figure of rounded cubes nobody asked for, and drew a moon of square
  blocks and clouds of pixels, which are the founder's own.
- **Measured:** its one cast picture reads chroma 33.9, just over the references' band (`check.painted.txt`).

## 12. What is weak

- **The grass on a cut of soil** is the genre's most famous picture (section 3).
- **The interface is drawn, not built.** Its blocks are drawn in code in the renderer's manner; up close they read
  flatter than the rendered world.
- **Figures at the client's sizes** are small at 1024x768; built faces lose their cheeks below about 120 pixels.
- **The King** shows no face to the likeness check; his robe is a long block from the waist down.
- **The lamp-eater and the risen stone** are the closest pair in silhouette (86.7%, the built check's listing): both
  are squat and round. Their colours (lime and gold, lilac and lime) and their acts keep them apart; a later model can
  stretch the lamp-eater's arms.
- **The run at 1024x768** has no room for the pack.
- **The art check's references are the print's** (the game's manifest names them): the numbers in section 9 set this
  treatment beside its own references, which the check cannot do until a synthesis records them.

## 13. How to make it again

From the graphics lane's root:

```
python3 art-runs/yard-delve/style/draft-2/built/scripts/gen_props.py
cd yard && pnpm art:build --game delve draft-2 --raw ../art-runs/yard-delve/style/draft-2/built/raw --out ../art-runs/yard-delve/style/draft-2/built/final
cd ../art-runs/yard-delve/style/draft-2/built/scripts && python3 compose.py && python3 measure_refs.py && python3 test_built.py
cd ../../../../../../yard && pnpm yard art check ../art-runs/yard-delve/style/draft-2/built/screens --game delve
```
