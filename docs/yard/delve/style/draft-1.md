# The King Below, style draft-1: the built world

Stage T6 (style), round 4, draft-1, written 2026-12-10 after the owner's send-back (LN48: "Maybe we should have the
characters look like the visual voxel style ... You have to render them in Blender or something"). This draft replaces
round 1's print draft at this path; the print stays in git and in `art-runs/yard-delve/style/draft-1/round-1/`.

The treatment is **built, not painted**: every figure, ground, card picture, relic and panel is a model of cubes,
rendered by the harness's built route (`yard/tools/art/built/`). It spends nothing from the image plan. Everything is
under `art-runs/yard-delve/style/draft-1/` and `yard/games/delve/art/built/draft-1/`.

## 1. The look in one paragraph

The King Below is a world of small cubes seen as a lit diorama. Figures and world share one grain: a voxel is about a
twenty-sixth of Wren's height, and a world block is six voxels, about a fifth of her. Every cube is one flat colour;
a block's six faces take the light, its neighbours darken its corners, and no face carries a texture. One deep indigo
keyline runs round every figure and every near thing, so a figure keeps its edge on any ground. Figures are chunky and
round-headed, with features built in relief, never one box with a face drawn on it. Places get their hour from colour
and fog, not from a second light: near blocks keep their colour, far ones go into the place's own air. Grounds are calm
and cool (meadow green under a blue night, cave teal, the Old Country's violet under a grey stone sky); the cut faces of
the ground are muted stone, so the cast and the lights carry each screen's colour. The cast takes inks its grounds do
not: Wren's mustard coat and rose scarf, the King's moss-green mantle and rough gold crown, lilac wolves, pale rose
crawlers. There is no flame and no black. The one warm light is Keld's forge, small and at home.

## 2. The asked step and one beyond

LN48 asks the stage to show the asked step (voxel figures) and one beyond (the whole screen voxel-built). This draft is
one look shown at those two strengths, with the same figures, palette and furniture:

| Strength | What is built | What is drawn in code | Screens |
|---|---|---|---|
| `figures` (the asked step) | the figures | the place behind them, flat; the ground's cut face; the furniture | `screens/figures-*` |
| `built` (one beyond, **my pick**) | the figures, the place, the floor, the ground's cut face, the course's blocks, the run's layer, the home | the furniture | `screens/built-*` |

I commit to `built`. The world being made of the same cubes as the people is what makes it read as a block world at a
glance; on the flat ground the figures look like toys stood on a painting.

## 3. Places: ground, dark, light

Colours from the story (`docs/yard/delve/story/synthesis.md` 5.2, 5.3, 12): sky, water, fog, stone and glow. The
palette is `yard/games/delve/art/built/draft-1/palette.vox`.

| Place | Ground | Its dark | Its light | The air (sky, fog) |
|---|---|---|---|---|
| Act 1, the Long Meadow, at night | turf `nturf #2f8f5e` on slate; the cut face muted `mearth #565a6c` | a blue night, never black | the moon (round, blue-white); lampstone `#d8ffe8` on a post | sky `#2a4692` to `#6f9cd8`, fog `#4668ae` |
| Act 2, the King's Stair | teal stone `cave #2f8a8a`; the wall muted `cavewall #3d6468` | the caves' dark, teal | glow moss `#6ff0c8`, the still lake `#2a7fb8`, a watch's lampstone | sky `#124a55` to `#2b7f86`, fog `#22707a` |
| Act 3, the Old Country | violet paving `violet #7a4fc0`; walls muted `hallwall #807890` | the stone sky, grey-violet | ore-stars in white, gold `#ffd970` and a little rose `#ff9cc4`; the valley's roots `#d4a2c8` | sky `#5e5a6c` to `#7c788c`, fog `#7a7488` |
| Home, by day | turf `#3f9f6a` on `homestone #737485`, the wild orchard in blossom | none | daylight; the forge `#ffd27a`, small | sky `#86b2e4` to `#d8eaf8` |
| The run (the layer cut open) | turf on top; shut rock muted, the rock the lamp reaches in strata (slate, blue stone, the caves' teal below) | shut rock | the dug tunnels lamp-lit `tunnel #5aa89a` | a pale day sky |

## 4. The cast, by silhouette

| Figure | File | Silhouette and inks | Height beside Wren |
|---|---|---|---|
| Wren (`player`) | `figures/player.vox` | small, a round head under a mop of indigo hair, mustard coat, rose scarf with a tail, a canvas pack and bedroll, a stone pick | 1 |
| The King (`villain`) | `figures/villain.vox` | the largest: shoulders broader than the mantle's skirt, a slate-blue stone face under a heavy brow, a white beard to the belt with roots grown through it, a crown of rough gold ore with raw stones | 1.74 |
| Starving wolf (Act 1) | `figures/delve_wolf.vox` | lean and long-legged, ribs showing, lilac with a dark mane, frost along the back, glowing pale eyes | 0.81 |
| Crawler (Act 2) | `figures/delve_crawler.vox` | low and wide, three pale rose shell segments, six legs, a tuft of glowing moss on its back | 0.55 |
| King's folk (Act 3) | `figures/delve_household.vox` | tall and narrow, dark stone, a hood and sash of the King's green, a pale mask with two lit eyes, a maul with a stone haft | 1.26 |
| Keld, the bystander (`smith`) | `figures/smith.vox` | broad, a plum dress with sleeves rolled, a teal leather apron, a grey bun, a hammer in her belt | 1.17 |

**One face, one person.** A built figure is one model, so its face is the same voxels in every pose: Wren's eyes, nose
and cheeks and the King's brow, crag nose and lit eyes do not drift. The pose sheets in `sheets/` show each figure in
every pose side by side. The art check finds Wren's and the King's faces and reads them as different people (likeness
0.291, low is unlike).

## 5. What belongs to the founder, and how the models keep off it

From research.md's "Belongs to one game", the founder's rows that a block look could fall into. LN48 withdraws LN9's
rule against box-built creatures and the words blocky and voxel; LN7's line stands.

| The founder's own | Here |
|---|---|
| The square-headed box figure; box creatures with pixel faces | Heads are rounded masses of cubes (`ball`) with hair as its own mass; eyes, nose and cheeks are cubes in relief |
| 16-pixel block textures | No texture anywhere: every block is one flat colour with its own small shade |
| The grass block's green top on dirt sides | Turf blocks are green through; under them is blue-grey slate or muted stone |
| Its creatures (the green four-legged stalker, the tall black teleporter, slimes, golems, zombies, skeletons) | Wolves, crawlers, hooded stone folk, a king: our own outlines and colours |
| The square sun and moon | A round moon |
| A struck figure tinted red; death by tipping onto its side and a puff of white smoke | A recoil with a wince; defeat is Wren sitting down hard, the King on one knee, a wolf coming apart at the joints |
| The crack overlay on a block being mined; spinning drop cubes; the enchanting glint | None drawn |
| Grey bevelled inventory slots; pixel lettering; rows of hearts and drumsticks | Slabs in a dark low-colour ink; Avenir Next and Arial Rounded; one health bar with a number |
| The tool ladder in its colours; the cyan gem tier | Wood, stone, bluesilver (pale periwinkle), lake-iron (jade), roots-metal (rose); no cyan gem |
| Torches; light levels as numbers | Lampstone blocks; lit and unlit |
| Path-traced realistic block light (also Teardown's) | Flat face shading, corner darkening and fog; no realistic light |

## 6. Files, and how to make everything again

| What | Where |
|---|---|
| The look, the palette | `yard/games/delve/art/built/draft-1/look.json`, `palette.vox` |
| Six figures, written by hand | `yard/games/delve/art/built/draft-1/figures/*.vox` (44 to 156 lines each) |
| Grounds, the house, the run's layer, card and relic props, panels, the course's blocks | written by `art-runs/yard-delve/style/draft-1/compose/world.py` into `props/`, `scenes/`, `tiles/` |
| The renders | `art-runs/yard-delve/style/draft-1/raw/built/` (and `matte/built/`) and the finals `final/` |
| The composed screens and their masks | `art-runs/yard-delve/style/draft-1/screens/`, `screens/masks/` (`compose/screens.py`, `compose/render.ts`) |
| Pose sheets | `art-runs/yard-delve/style/draft-1/sheets/` (`compose/preview.ts`) |
| The pose plan as data | `art-runs/yard-delve/style/draft-1/poses.json` |
| The treatment's own references | `art-runs/yard-delve/style/draft-1/references.voxel.json` (`compose/refs.py`) |
| Measures | `art-runs/yard-delve/style/draft-1/measures-built/` |

From the lane's `yard/` folder:

```
python3 ../art-runs/yard-delve/style/draft-1/compose/world.py
pnpm art:build --game delve draft-1 --raw ../art-runs/yard-delve/style/draft-1/raw/built --out ../art-runs/yard-delve/style/draft-1/final
python3 ../art-runs/yard-delve/style/draft-1/compose/screens.py
pnpm yard art check ../art-runs/yard-delve/style/draft-1/final --game delve
pnpm yard art check ../art-runs/yard-delve/style/draft-1/screens --game delve
```

The raw folder is `raw/built`, not `raw`, because round 1's print pulls are in `raw/`. The finals are 40 built
pictures: 27 figure poses, 5 places, 5 card pictures, 2 relics, 2 panels (the intro's first picture and Act 2's
close, *The Door*).

## 7. The composed screens

At the size grid's largest and smallest sizes, 2560x1440 and 1024x768, five screens at each strength: 20 in all.

| Screen | What stands where |
|---|---|
| `*-1-meadow-fight` | Wren and two starving wolves at night; a third wolf told, waiting past the light at the right edge; a lampstone beside the course |
| `*-2-caves-fight` | Wren and three crawlers on the King's Stair |
| `*-3-oldcountry-fight` | Wren, two of the King's folk and the King, calling |
| `*-4-run` | Act 1's layer cut open: the house on top, Wren's shaft and tunnels, Wren where she stands, three ways on ringed, the harder way marked "Harder" with what it pays |
| `*-5-home` | the house by day, Wren at the door, Keld by her forge, the services in a row, Dig on |

Every part of a fight stands where the game's own layout puts it: `fightLayout` in `yard/games/delve/client/table.tsx`
is ported into `compose/screens.py`, in the shell's design box (1024x768 to 1440x900, then scaled and centred). The
furniture, all drawn in code:

- **Intents**: a symbol and a number in a chip over the head: a falling pick-head for a hit (`6`, `4×2`), three stones
  for Guard, a horn for the King's call (`2`), a block with a shut eye for an intent the dark hides, `in 1` over a told
  arrival.
- **Plates** under the feet: a health bar with its number, Guard and statuses as chips (frost, a fang for ravenous).
- **The course**: its blocks are rendered cut blocks of the place's stone (one shows the seam); laid cards stand in
  their blocks; the forecast's marks over them; Work at the far end in Wren's mustard.
- **The hand**: each card's frame is its rarity's material, slate for common, bluesilver for uncommon, roots-metal rose
  for rare, with one, two or three studs on its top edge; its width in blocks as pips at the foot; name, picture, a few
  words.
- **The run bar**: health, coin, the pack, the place's name, the deck.

The fight's furniture is the course as T3 decided it, but the cards' words on these screens are placeholders.

## 8. Measures

`pnpm yard art check` on the finals and on the screens, the game's references (the print's, named by `game.json`) and
the treatment's own (`references.voxel.json`: 30 pictures of Dragon Quest Builders 2, Cube World, Trove, Veloren and
LEGO Builder's Journey, measured by T1). Full output in `measures-built/`; every picture and screen one row in
`measures-built/pictures.tsv`.

| The cast (27 pictures) | Reading | The game's references | The voxel references |
|---|---|---|---|
| Red plus orange | 4.0% | 14.2% | 14.8% |
| Dominant hue | blue 26.9%, then violet 20.8%, cyan 15.5% | | |
| Near-black | 8.6% (the keyline, eyes) | | |
| Chroma | 30.9 | band 11.7 to 33.7: pass | band 17.7 to 44.7: pass |
| Strong colour | 79.7% | floor 65.7%: pass | |
| Busiest place's figure band | 3.7% (home) | line 6.6%: pass | |
| Built part (baselines, poses, pairs) | 0 faults | | |
| Coverage | 62 of the catalog's 94 keys have no picture | fail, as a style draft's catalog coverage does | |

| Screen (2560 / 1024) | Hues held (line 3.83) | Figure band (line 10.7% / 12.1%) | Lead band | Red plus orange | Near-black |
|---|---|---|---|---|---|
| built meadow fight | 4.06 / 4.34 | 8.1% / 9.3% | azure | 0.3% / 0.4% | 0.8% / 1.9% |
| built caves fight | 4.13 / 4.42 | 10.4% / 11.9% | cyan | 0.3% / 0.4% | 1.1% / 2.1% |
| built Old Country fight | 3.93 / 4.32 | 9.4% / 11.5% | violet | 1.0% / 1.1% | 1.4% / 2.5% |
| built run | 3.97 / 4.02 | 3.3% / 4.8% | emerald | 0.1% | 0.4% / 0.7% |
| built home | 4.16 / 4.39 | 2.9% / 2.7% | emerald | 0.4% / 0.6% | 0.8% / 1.8% |
| figures meadow fight | 4.33 / 4.43 | 6.9% / 8.6% | blue | 0.3% / 0.4% | 0.6% / 2.1% |
| figures caves fight | 4.01 / 5.57 | 10.0% / 11.6% | cyan | 0.3% / 0.4% | 0.9% / 2.4% |
| figures Old Country fight | 4.19 / 5.21 | 9.2% / 11.2% | violet / blue | 0.7% / 0.9% | 0.9% / 2.2% |
| figures run | 4.12 / 4.22 | 2.8% / 4.8% | emerald | 0.0% | 0.1% / 0.4% |
| figures home | 4.62 / 5.23 | 1.2% / 0.7% | azure | 0.4% / 0.6% | 0.8% / 1.8% |

- **The screens part passes on all 20** (`measures-built/screens.txt`).
- **Outline passes on all 56 figures**: the weakest median difference across a figure's edge is 15.8 (line 14.5), the
  most edge under 10 is 4.1% (line 14.6%).
- **No screen is led by orange or near-black**: red plus orange is at most 1.1% of a screen, near-black at most 2.5%.
- The places differ in lead hue: the meadow azure and blue, the caves cyan, the Old Country violet, home and run
  emerald.

## 9. The pose plan for motion

`poses.json`, in the shape of `yard/games/delve/style/poses.json`. Every fighter is built in idle, attack, hit and
recover; Keld, a bystander, in idle. Wren and the King add a contact frame and a defeat. The wolf adds a defeat as the model for the beasts.

| Pose | What it is |
|---|---|
| idle | at rest, weight set; Wren holds the pick up across her body, clear of the ground |
| attack | the wind-up: Wren's pick high over her shoulder; the King's arm up as he calls; a wolf's lunge, jaws open |
| contact | the blow landing: Wren's arms level and the blade down at a foe's chest height; the King's fist brought down |
| hit | knocked back, Wren's face a wince (her eyes swap for a squint), the King's eyes shut |
| recover | halfway back to idle |
| defeat | Wren sits down hard, the pick across her lap; the King goes down on one knee, his crown slipped; a wolf comes apart at the joints. A foe with no built defeat crumbles in code into its own blocks |

A built pose is a rotation of parts, so motion can tween between any two poses in code, and a new pose costs one
`pose` block and one render.

## 10. What it costs at the full count, and what went badly

**The image plan: nothing.** No call to `yard/tools/art/codex_image.py` was made; a built picture spends nothing.

**The full count.** The catalog plans 94 pictures (17 enemy kinds in 51 poses, 23 cards, 20 places), and the story adds
the cast, the keepers, three intro pictures, four seam cutscenes, the ending's house and the run page's pieces.

| Part | Made here | Left | Cost each, by this round |
|---|---|---|---|
| A figure kind, all its poses | 6 | 13 enemy kinds, Tansy, Marl, the Mason, the keepers | 45 to 160 lines, about 20 to 40 minutes with looking |
| A card picture | 5 | 18 | a 10 to 20 line prop and a scene line, about 5 minutes |
| A fight's place | 3 kinds | the 20 fights as variants of the three | a generator per place; a variant is a seed and a few props |
| A panel | 2 | about 8 | a prop and a scene, about 15 to 30 minutes |
| Rendering | 40 finals in about 40 s; every screen's renders in about 15 s | | seconds, on this machine, with no GPU |

So the rest of the game is about a working day of modelling, and every picture renders again in minutes after any
change to the palette or the light.

**What the image tool did badly.** Nothing to report: it was not used.

**What the built route did badly**, and what I did about it:

- **One light for the whole game.** `look.json` lights every picture the same way, so a place's hour has to be its
  colours and its fog. The night needed its own colours (`nturf`, `nslate`, ...).
- **The measure's hue bands are HSV's, not the eye's.** My first violets (`#6a52b8`) measured blue, and muted greys
  went saturated blue under a cool light, so the Old Country first held 1.5 hues. A neutral light and warmer muted
  stone fixed it.
- **A camera that looks down sees no undersides**, so the Old Country's stone sky is a far wall with ore set in it.
- **A figure composited onto a rendered ground has no contact shade.** The feet stand on the floor's top, but nothing
  darkens under them. A shade drawn in code under each figure is left for the next round.
- **Small cubes make edges.** The caves sit near the busy line (11.9% against 12.1% at 1024x768); the moss is the
  first thing to thin.
- `pnpm art:catalog --game delve` wrote `art-runs/yard-delve/catalog/` as a side effect of printing the catalog. I
  removed it.

## 11. Prompt blocks, for a painted picture that must match

None of this treatment's pictures is painted. If a later stage paints one, for example a cutscene with a crowd the
models do not hold, the image tool is given a render of the scene's models as its reference and this block:

> A lit diorama built of small cubes. Every cube is one flat colour with no texture; light falls from above and to the
> left, corners where cubes meet are a little darker, and far things fade into the place's air. Every figure and near
> thing has a thin deep-indigo outline. Figures are chunky and round-headed, their features cubes in relief. No flame,
> no black, no lettering. Keep every figure, its colours and its proportions as the reference shows them.

## 12. Open

- The other 13 enemy kinds, Tansy, Marl, the Mason and the keepers are not modelled; the run page's shut rock and the
  three ways are drawn, but its other pieces (a person's lamp, a chest) are only shown through a face.
- Figures stand on the ground with no contact shade (section 10).
- The client draws each place's room in code (`yard/games/delve/client/art.tsx`); showing a built place behind a fight
  is the client's change, T7's.
- The cards' words on the screens are placeholders.
