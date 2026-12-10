# T6 r4 p0 synthesis: the style, picked

Stage T6 (style) of `delve` (*The King Below*), round 4, after the owner's send-back (LN48). Work is in the graphics
lane (`yard-trunk-lanes/graphics`), uncommitted. Paths are from that lane's root unless they start with `run/`.

**In one line.** The kept style is `voxel`: draft-1's built world, the whole screen built, with draft-2's inks in the
ground. Every picture is a model of cubes rendered by `pnpm art:build --game delve`. It spends nothing from the image
plan. The stage's gate passes on it, and so does the art check on all 20 composed screens.

## The pick

**Draft-1, the built world, at its stronger strength.** Two judges of three rank it first.

- It is the only draft that shows the owner's asked step and one beyond as two different screens.
- Figures and world are the same cubes, so it reads as a block world at a glance.
- Its screens stand every part where the client's own layout stands it.

Draft-1's fault was colour: it muted its grounds to hold the hue count, and half of each screen was dull. The kept
style takes the colour from draft-2.

| | draft-1 as drafted | The kept style |
|---|---|---|
| Strong colour on a built screen | 20% to 63% | 71% to 89% |
| Hues held, least (line 3.83) | 3.93 | 4.38 |
| Figure band, closest to its line at 1024 wide (12.1%) | 11.9% | 12.0% |
| Weakest outline (line 14.5) | 15.8 | 17.6 |

## What I took from each draft, and what I dropped

**From draft-1 (the base).**

- Took: the look and its one grain; the six figures; the world written by a script; the two strengths; the client's
  layout ported into the composer; heights from the models; mid-blow staging; the King calling with his folk in front
  (LN45); the run as a slab of ground cut open (LN46); the shut eye for a hidden intent; the ladder's colours; the
  references of voxel and toy-block games.
- Dropped: the muted cut faces, far walls and grey stone sky; rarity as the frame's ink; clipped card words; scenes
  rendered again at each screen's size; the course's rendered tiles; a pose plan the reader refuses; `villain` as the
  boss's file name; the claim that code tweens between poses.

**From draft-2, the Diorama.**

- Took: inks in the ground (green on violet soil on blue stone, the next place's colour at the run's foot); the King's
  Stair in his own violet stone; the house as a stone front in a green hill; one plate a place, laid as the shell lays
  it; the foe the dark keeps, dimmed with a shut-eye intent beside one that is lit; what the image tool did (a painted
  picture is always a paint-over of a render); a test of the style's own output; the boss named by its content id.
- Dropped: the finer grain that smooths foes into lumps; violet eels on a violet stair; the question-mark block; the
  loose cubes over the hand; its own layout of the furniture; a rarity colour spent on bluesilver.

**From draft-codex, Fernlight.**

- Took: the verbs table (packet section 6, LN4); a defeat pose for every fighter; rarity as a lozenge, so a card's
  frame is free for its metal; the harder way's pay named as an ore; the tools paragraph, with the sentence that
  forbids a new pipeline (P13).
- Dropped: the pastel finish; the serif title band; the row as text slots; Wren's model; two strengths that are one
  screen.

## Where the judges disagreed, and what I decided

| Question | The judges | Decided | To overrule |
|---|---|---|---|
| The base | rows and buildable: draft-1. bold: draft-2 | draft-1, with draft-2's inks: the bold judge's own "bold whole" | build from `yard/games/delve/art/built/draft-2/` and name it in `game.json` |
| The cut face | buildable: keep it muted, the client can draw it. rows and bold: drop the muting | inks, still flat blocks the client draws in code | `GROUND` in `compose/screens.py` |
| Wren | rows: draft-2's model. bold: draft-1's grain | draft-1's, with her brow cleared so her eyes read | `figures/player.vox` |
| The King's folk | bold: drop the grey. The story: "stone-grey, in rows" | dark stone, with a hood and sash of the King's green | `folkstone` in `palette.vox` |
| The missing asked step | bold: no fault. rows and buildable: a fault | both strengths are shown; the asked step's ground stays a plain drawing | |

## What I made

| Part | Where |
|---|---|
| The packet, in the one format | `docs/yard/delve/style/packet-voxel.md` |
| The manifest's art: run, style `voxel`, references, table | `yard/games/delve/game.json` |
| The look, the palette, six figures by hand | `yard/games/delve/art/built/voxel/` (`look.json`, `palette.vox`, `figures/`) |
| The world as models: five plates, five card props, two relics, two panels | the same folder's `props/`, `scenes/`, written by `art-runs/yard-delve/style/voxel/compose/world.py` |
| 44 finals, named as the catalog names them | `art-runs/yard-delve/final/voxel/` (raw in `raw/voxel/`, mattes in `matte/voxel/`) |
| The pose plan as data | `yard/games/delve/style/poses.json` |
| 20 composed screens with figure masks | `art-runs/yard-delve/style/voxel/screens/` (`compose/screens.py`) |
| The references file, in the art check's shape | `docs/yard/delve/style/references.json` (`compose/refs.mts`) |
| Pose sheets, the art check's readings | `art-runs/yard-delve/style/voxel/sheets/`, `measures/` |

- **Figures:** Wren in seven poses; the King in six; a starving wolf and a crawler in five; one of the King's folk in
  six; Keld in idle.
- **Places:** the Long Meadow at night, the King's Stair, the Old Country, the home by day, Act 1's layer cut open.
- **Screens** at 2560x1440 and 1024x768, five at each strength: a fight in each act's place, the run, the home. A
  screen's file name is its caption on the stop page; the pick sorts first.

**Changed from draft-1 for the build** (the buildable judge's list):

- A plate has its floor at its foot, so the shell lays it as a backdrop picture with one line. The cut face under the
  stage is drawn in code.
- Every picture on a screen is a kept final. Nothing is rendered for a screen alone.
- The row's blocks are drawn in code, in lit stone with no keyline. Plates and chips are flat.
- The King's head is a rounded mass. His height is held under the stage's top, so his intent has its place.
- The pose plan parses: five poses for every enemy, a contact frame for a boss and for the King's folk.

## Checked

- **The gate**, with its verdicts written to the scratchpad: `art.hue-spread` pass (examined 30),
  `art.vibrancy-and-busyness` pass (examined 35).
- **The art check on the finals.** Red plus orange 3.7% of the cast (references 14.8%). Dominant hue blue. Near-black
  8.3%. Chroma 30.4 (references 17.7 to 44.7). Strong colour 80.0% (the floor it sets: 76.3%). The busiest bare plate
  2.4% (line 6.6%). Consistency and the built part: 0 faults. Coverage fails, as a style stage's does: 87 of 132 keys
  have no model.
- **The art check on the 20 screens:** pass. Hues 3.94 to 5.03 (line 3.83). Every screen under its width's busy line.
  56 figures keep their outline. Near-black at most 1.9% of a screen.
- **`compose/test_screens.py`:** ok (models are what the script writes; plates in the catalog's shape with a floor at
  the foot; every fighter in every planned pose; every screen with its mask; no home path in a text file).
- **The tools read it.** `readPacket` reads the packet; `pnpm art:catalog --game delve` says the style is built;
  `posePlanOf` reads the plan.
- **Tests:** the art check's (55 pass, 15 skipped), the art tool's (69 pass), the stop page's (69 pass).
- **`pnpm gfx --game delve`:** frames pass (52 frames, 0 failing) and the client's tests pass. One shell test fails
  in the lane: it pins the game's old title, and the trunk already holds its fix (ask `T2-title-plant`, closed).
- I opened every final and every screen.

## Carried from the last result, dropped, and why

The last result (`run/results/T6/r3/`) kept the print.

- **Carried:** each place's colour from the story; no orange on black; the cast in inks its ground lacks; Wren's rose
  as the warm accent; one deep indigo keyline; the run as a cross-section of blocks; intents as a symbol and a number;
  the pose plan as data; composed screens measured for hues, busyness by width and outline; the references' anchors
  (the accepted plates and screens, the outline line, the two palettes set aside); `final/print` on disk, because the
  slice's client names its files until the slice goes round.
- **Dropped, for LN48:** the print's finish, painted figures and the image-tool route; the rule against box-built
  creatures and the words blocky and voxel (withdrawn); the Buried Sun's names, places and cast; the print at two
  strengths and the tabletop alternative on the stop page, replaced by the owner's two strengths.

## Decisions the owner would have been asked

1. **The pick:** draft-1's built world, the whole screen built. Other choice: draft-2's Diorama, or the asked step
   alone. Evidence: two judges; the table above. To overrule: take the `2-built-figures-*` screens, or draft-2's
   models.
2. **The grounds are inks, not grey.** Other choice: draft-1's muted stone. Evidence: 71% to 89% strong colour
   against 20% to 63%, at more hues. To overrule: the strata entries of `palette.vox` and `GROUND` in the composer.
3. **The Old Country has an orchid wall and an azure-indigo stone sky.** A place of violet alone held 2.8 hues. Other
   choice: violet and indigo only, under the line. To overrule: `hallwall`, `indigo` in `palette.vox`.
4. **The row's blocks have no keyline; plates and chips are flat.** A keylined block cost 0.7 points of the figure
   band and put two fights over the busy line. To overrule: `block` in `compose/screens.py`.
5. **A card's frame is its metal; rarity is a lozenge.** Other choice: rarity as the frame's ink. Evidence: the story
   says a card's face shows its metal. To overrule: `card` in the composer.
6. **Every enemy is built in five poses.** Other choice: three, with recover and defeat in code. Evidence: a built
   pose is one block and one render. To overrule: `poses.json`.
7. **The kept style's name is `voxel`**, and the King's figure is `delve_stowe`, his content id, so coverage counts
   him.
8. **The references are five voxel and toy-block games**, the founder left out; the floor is the kept cast's own.
   The screens' anchors and the outline line are carried, since the owner has accepted no screen of this game.
9. **`final/print` stays** until the slice's client is rewired.
10. **The title page's word budget is 30, was 24** (`yard/games/delve/client/facts.tsx`). The story's third round set
    a hook of 22 words, and every title frame failed the graphics loop on the base. Other choice: leave the loop red
    for the slice's stage. To overrule: set it back, or shorten the hook.

## Late notes

LN1 to LN60, as the file stood at my last read. The result's `late_notes` field gives each row.

- **Taken:** LN1, LN4, LN6, LN7, LN9 (its kept part), LN12, LN14 (the look's part), LN15 and LN16 (where they still
  apply), LN17, LN18 (its shape, for the new style), LN21, LN22, LN34, LN43, LN45, LN46, LN47 and LN53 (the look's
  part), LN48, LN49.
- **Not mine:** the rest are other stages' rows; LN60 was for the codex draft's run.

## Asks

- Filed: `T6-screens-strong` (to harness). The screens part reads a screen's hues and figure band, not its strong
  colour, so a half-dull screen passes. Draft-1's built screens are the plant.
- Still open: `T6-built-skip` (to harness), filed by the codex draft's seat.

## Done

- Picked one treatment and grafted from the other two.
- Wrote the packet, the manifest's art, the pose plan and the references file.
- Built 44 finals from the kept models and composed 20 screens at two strengths and two sizes.
- Measured everything with the art check, ran the gate, and wrote a test of the style's files.

## Open, worst first

1. The King's Stair fight with three crawlers reads 12.0% in the figure band at 1024 wide, against 12.1%. A fourth
   foe or a busier figure crosses the line.
2. One plate covers every stage, so at 1024 wide the world's cubes are about four fifths the size of the cast's. At
   2560 wide they match, and the plate is drawn at one and a half times its size, a little soft.

## Left

- 13 enemy kinds, Tansy, Marl and the keepers are not modelled; 18 card pictures are not built.
- The catalog asks a plate for each of 20 fights; three places are built. The art tables that give each fight its
  place are a later art stage's.
- The intro's other two pictures, the four seam cutscenes and the ending's house (LN47) are built pictures now, so
  the image plan's end date no longer binds them.
- The slice's client still draws the print: its art table, its skin, its rooms drawn in code. Wiring the plates as
  backdrop pictures, the cut face, the row's blocks and the card frames is the slice's stage's. `final/print`,
  `packet.md` and `packet-print.md` go then.
- Keld's final is `char.smith.idle`: the built route names a figure `person.<id>` only when the content lists the
  person, and the content has no people yet.
- The floor of strong colour is set on six figures. It is recorded again when the cast is whole.
- The 20 screens take 8 MB of the stop page's 12 MB for pictures.
- The cards' words on the screens are stand-ins for the mechanic stage's.
