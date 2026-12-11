# T7 r9 p0: unit-9-built

The architect's unit "built" of `delve` (*The King Below*), graphics lane `yard-trunk-lanes/words`. Paths are from
the lane's root. Nothing is committed.

## Done

1. **LN69.** `python3 yard/tools/art/paths.py fix art-runs/yard-delve` changed 64 of 157 files, all
   `art-runs/yard-delve/style/draft-1/raw/**.png.json` and `style/draft-2/raw/**.png.json`. A second dry run changes
   none. `art.public-paths` passes (162 examined).
2. **One built batch**, through `pnpm art:build --game delve`: 13 pictures rendered, 44 unchanged, exit 0. Nothing
   was spent from the image plan.

| Picture | Model | What it shows |
|---|---|---|
| `panel.intro_dusk` | `props/panel_dusk.vox`, `scenes/panel.intro_dusk.scene` | the first picture's valley at dusk (lilac and rose sky, no orange): the felled tree's stump, log and crown, the house's stone front and door in the hill's foot with a lampstone lit beside it, Wren with her stone pick; the crag still in the hole |
| `panel.intro_night` | `props/panel_night.vox`, `scenes/panel.intro_night.scene` | the same valley at night under the moon: the Great Tor stands on a shelf it broke off the hilltop, the King climbs out of the hole and reaches over the rim, two wolves come down the hill toward the door, and Wren stands at the door by the lampstone |
| `char.delve_tor.{idle,attack,contact,hit,recover,defeat}` | `figures/delve_tor.vox` | Act 1's boss (story 12: "a crag with shoulders, which falls into blocks") |
| `char.delve_thaw.{idle,attack,hit,recover,defeat}` | `figures/delve_thaw.vox` | Act 1's elite (*The Ice Cave*: "something in it thawing") |

`props/intro_panels.py` writes both panel props. It imports `compose/world.py`'s pieces without changing them, uses
relative paths only, and leaves no bytecode cache. Run it from the root with
`python3 yard/games/delve/art/built/voxel/props/intro_panels.py`. The two scenes are written by hand, because they
place the cast in the valley.

**New finals for `FINALS`** (`art-runs/yard-delve/final/voxel/`): `char.delve_tor.idle.webp`, `.attack`, `.contact`,
`.hit`, `.recover`, `.defeat`; `char.delve_thaw.idle.webp`, `.attack`, `.hit`, `.recover`, `.defeat`;
`panel.intro_dusk.webp`; `panel.intro_night.webp`. The manifest's new characters are:
- `delve_tor`: height 0.645, canvas 1440x1492, baseline 1488, anchor 916, faces left. Its attack stands 0.788 tall, so
  the raised fists reach about 0.03 under the plate's top.
- `delve_thaw`: height 0.508, canvas 1517x974, baseline 970, anchor 943, faces left. It is the widest figure, 0.64 of
  the plate's height.

## Checks

- **The art check on the finals** (`pnpm yard art check ../art-runs/yard-delve/final/voxel --game delve`):
  - Coverage fails, as it does at the base: 76 keys have no picture of their own, down from the base's 87.
  - Every other part passes. Hue spread is 2.7% red plus orange (references 14.8%). Vibrancy is chroma 30.6 with
    80.9% strong colour (floor 76.3%). Consistency has 0 faults.
  - The built part passes: 41 figure pictures on their baselines, 33 poses against their idles and 28 pairs. The
    least-moved pose is `char.delve_tor.recover`, at 14.1% of its idle (the line is 5%).
- **The batch alone** (the 11 new figure pictures): 0.0% red plus orange, chroma 31.0, 83.3% strong colour. Both
  pass.
- **Gates**, run into scratch with `--runs`: `yard check --check art.built` passes (102 examined), and so does
  `art.public-paths`.
- **The panels**, with `measure.py`:

| Panel | Red plus orange | Near-black | Strong colour | Lead hue | Edges |
|---|---|---|---|---|---|
| intro_meadow (the base) | 0.1% | 0.0% | 96.6% | azure 51% | 14.9% |
| intro_dusk | 0.1% | 0.0% | 96.9% | blue 48% | 13.3% |
| intro_night | 0.3% | 0.0% | 98.7% | azure 53% | 9.7% |

- **Left alone:**
  - `final/voxel/screens/` and `final/voxel/scenes/` did not exist before the build and do not exist after it.
  - The 44 earlier finals, raws and mattes are byte for byte the same.
  - The build only added to the three records (`final/voxel/built.json`, `manifest.json` and `raw/voxel/built.json`).
  - `world.py --check` reports 31 files and 0 differ.
- **Looked at.** I opened every picture: the finals of both figures as sheets, and both panels whole.
  - The Tor's first model read as the founder's stone golem: long arms hanging to the knees, flowers, a head with a
    nose. I dropped it.
  - The second model, built from balls, creased into noise on every surface. I dropped it too.
  - The Thaw's tilted legs lifted its block 0.9 voxel off the ground (27 px at final size). The idle now stands it
    flat. The model is mine and was never kept, so it needs no test.

## Packet lines for the look unit (`docs/yard/delve/style/packet-voxel.md`)

Section 5, two rows:

| Figure | Model | Silhouette and inks | Height beside Wren |
|---|---|---|---|
| The Great Tor (Act 1's boss) | `figures/delve_tor.vox` | a crag with shoulders: a hunched heap of stepped slate-blue rock on two short pillars; its shoulders are two boulders above a face that is only a brow ledge with the King's gold eyes under it; short forelimbs end in fists of blocks; a pale stepped peak on its crown, the hill's turf over its shoulders, moss in its lee; the King's rose ore glows in the crack down its middle | 1.54 |
| The Thaw (Act 1's elite) | `figures/delve_thaw.vox` | a low, long-headed beast whose hind half is still frozen in a block of the cave's ice, which it drags; deep teal hide, a pale ruff, a ridge of ice shards leaning back along its spine, ice claws and teeth, pale lit eyes, melt running down the block | 1.21 tall, about 1.5 long |

Character colours, two lines:
- **The Great Tor**: a crag that walks, slate-blue stone in stepped blocks, the pale peak of the hill's crag on its crown, green turf and a flower over its shoulders, teal moss in its lee, two pale gold lit eyes under a heavy brow ledge, a glowing rose crack down its middle.
- **The Thaw**: a long low beast with a deep teal hide and a pale sea-green ruff, its hind half frozen in a block of pale blue ice with blue melt running down it, a ridge of white-blue ice shards along its back, ice claws and teeth, pale lit eyes.

Section 9, the defeat row adds: "the Great Tor splits down its middle into blocks; the Thaw's shards fall off its back
and it slumps on its block". Section 3 adds: "the intro's dusk and night props are written by
`props/intro_panels.py`". Section 13: figure kinds made 8, panels made 4.

## Pictures not made

- **Figures, every pose** (stand-ins in the packet's palette until G1):
  - Act 1: the stone, the Digger (`noonman`) and the bear.
  - Act 2: the eel, the shell, the watch, the serpent and the Mason (`maren`).
  - Act 3: the Lamp-eater (`hungry`), the Mender (`tender`) and the elite Mender (`tender2`).
- **Keld's** other poses.
- **18 card pictures:** brace, burst, chisel, dazzle, drive, fold, grain, hone, lightroom, mattock, muffle, pail, prop,
  rubble, sledge, swing, temper and topple.
- **The 20 fights' own places**, `bg.case.delve_fight_1` to `_20`. The three place plates stand for them.
- **The cutscenes and the ending:** the act-seam pictures *Rubble*, *The Caves* and *No Roof*, and the ending's house.

## Kept from r7

Every earlier model, scene, final and record is unchanged. The new models use the style's look, palette and keyline
as they stand. `palette.vox` is untouched: the Tor's crack colour and the Thaw's seven colours are declared in their
own models, so no other picture renders again.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| `yard/games/delve/style/poses.json` is unchanged | Name `delve_tor` and `delve_thaw` in it | `roles.boss` already gives the Tor its contact frame, `painted` gives both figures their five poses, and the build planned and made exactly those. No built folder holds a `poses.json` of its own | Add a line under `enemies`, for example `"delve_thaw": ["contact"]` with a contact pose in its model |
| The Tor has no head of its own and no long arms. Its face is a brow ledge between two shoulder boulders | The first model's head and arms hanging to its knees | That model read as the founder's stone golem (packet section 7 lists golems as the founder's) | Give it a head part in `delve_tor.vox` |
| The Thaw is half sunk in a block of ice, in teal and ice blue | A free-standing ice beast | "Something in it thawing" (story 7.1), and no other figure has that outline. The wolf is lilac, the crawler rose and the Tor slate | Change its colour lines in `delve_thaw.vox` |
| The night panel shows the Tor on a shelf broken off the hilltop and the King in the hole, both large, with Wren at her door | The meadow's small hill with the crag at its first size | The Tor is drawn 1.54 times Wren's height in a fight, and the crag of the first picture would not fit the hole. Night is when it gets up | Change `hill_h`'s shelf in `props/intro_panels.py` and the scene's objects |
| The panel generator is kept in the built folder (`props/intro_panels.py`) | Fold it into `compose/world.py` | `world.py` is the style stage's, outside this unit's paths. A generator only in scratch would be lost | Move `dusk()` and `night()` into `world.py` |
| `art-runs/yard-delve/matte/voxel/` got 11 new mattes | Not writing mattes | `art:build` writes them beside the raw folder, and the finals read them. The architect's path list leaves them out | none: they are the build's own output |

## Asks

None filed. `art:build` did not touch `screens/` or `scenes/`.

## Open

None of this unit's own.

## Left

- The integrator adds the 13 finals to `FINALS`, unless the look unit's glob reads them.
- The integrator adds the packet lines above to `packet-voxel.md`.
- The screens unit composes the intro frames whole, with `panel.intro_dusk` and `panel.intro_night` now built.
- G1 builds the cast listed under "Pictures not made", and the act seams and the ending (LN22, LN47).
