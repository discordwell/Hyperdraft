# The King Below: the voxel packet

This is the graphics lane's copy of the style stage's packet (`docs/yard/delve/style/packet-voxel.md`), which the art
catalog reads first (`tools/art/catalog.ts` `packetPaths`). The cast stage (G1, 2026-12-11) copied it whole and
amended it: the cast of Acts 2 and 3, the three people's figures and faces, the acts' closing pictures, the stage lines
and the picture closing a plate needs, and the counts. The style stage's file stays its record.

The kept style of `delve` is `voxel` (`yard/games/delve/game.json`, `art.style`). It is **built, not painted**: every
figure, place, card picture, relic and panel is a model of cubes, rendered by `pnpm art:build --game delve`. It spends
nothing from the image plan. This file is the style's packet in the one format (`yard/tools/art/packets.ts`): the art
catalog finds it by its name, and reads the prompt blocks at its end from the fence under each `###` heading.

It was picked in the style stage's fourth round, after the owner's words of 2026-12-10: "Maybe we should have the
characters look like the visual voxel style ... I just expected more Minecraft reference." The print it replaces is
recorded in `packet.md` and `packet-print.md`. Since the slice's ninth round the client draws this packet: its skin,
glyphs and drawings are `yard/games/delve/client/skin.tsx`, `glyphs.tsx` and `art.tsx`, and it serves every final of
`final/voxel` by its name.

## 1. The look

The King Below is a world of small cubes, seen as a lit diorama from one fixed camera, a little above and to the side.

- **One grain.** Figures and world are the same cubes. Wren stands 26 voxels tall. A world block is six voxels, about
  a quarter of her. On a screen the world's cubes are the cast's size at the largest window and about four fifths of
  it at the smallest, because one plate covers every stage.
- **Flat colour.** Every cube is one flat colour with no texture. A block's faces take the light, its neighbours darken
  its corners, and each block is a shade off the next, so a wall of one ink still reads as blocks.
- **One keyline.** A deep indigo line runs round every figure and every near thing. The ground's own blocks carry
  none.
- **Figures are chunky and round-headed.** A head is a rounded mass of cubes with its features in relief: eye cubes, a
  nose, cheeks. No figure is one box with a face drawn on it.
- **Every place holds two or three inks of its own**, each in its own band of the wheel, and the cast takes inks its
  ground does not. No ground is grey.
- **An hour is colour and fog**, not a second light: near blocks keep their colour and far ones go into the place's air.
- **There is no flame and no black.** Lampstone, glow moss and ore are the lights. Keld's forge is the one warm light,
  small and at home.

## 2. Two strengths, and the pick

The owner asked for voxel figures. The stage shows that step and one beyond it. Both use the same figures, palette and
furniture.

| Strength | Built | Drawn in code | Screens |
|---|---|---|---|
| Built figures on a drawn ground (the asked step) | the figures, the card pictures | the place, flat; the cut face; the furniture | `2-built-figures-on-a-drawn-ground-*` |
| The whole screen built (one beyond, **the pick**) | the figures, each place's plate, the run's layer, the house, the card pictures, the relics, the panels | the cut face of the ground under the stage, as blocks; the furniture | `1-whole-screen-built-*` |

The whole screen built is kept. A world made of the same cubes as its people reads as a block world at a glance; on a
flat ground the figures look like toys stood on a painting. To take the asked step, the client keeps the rooms it draws
in code and takes only the figure finals.

## 3. What is built, what is drawn in code, what is painted

- **Built** (models in `yard/games/delve/art/built/voxel/`, rendered by `pnpm art:build --game delve` into
  `art-runs/yard-delve/final/voxel/`):
  - the figures, by hand, one `figures/<id>.vox` each, every pose a `pose` block;
  - each place's plate, the run's layer, the house, the card pictures, the relics and the panels, written as props and
    scenes by `art-runs/yard-delve/style/voxel/compose/world.py`, because a world of blocks is a grid and a grid is a
    loop;
  - the intro's dusk and night props, written by `props/intro_panels.py` from `world.py`'s pieces; their two scenes
    are written by hand, because they place the cast in the valley;
  - the acts' closing pictures (story section 8; LN47): Act 1's `panel.rubble` (the Great Tor come apart on the hilltop,
    the hole open down into the dark, Wren and Marl at its rim) and the ending's `panel.the_last_block` (the last course
    on the house's roof, the people at the door), from props written by `props/close_panels.py`; Act 2's close is
    `panel.the_door`;
  - each person's face, `bust.<id>`: a scene of the figure's own model, close on its head.
- **Drawn in code** (the client; `compose/screens.py` on the composed screens):
  - the cut face of the ground under the stage, as rows of blocks in the place's strata; the last stratum, the one
    under the hand, is the place's own ground colour (section 4);
  - the fight's row of blocks, in the place's lit stone, with no keyline; the seam's block carries its ore as one vein
    across its face;
  - card frames, intent chips, plates, health bars, status chips, Work, the run bar, the run's rings and marks, the
    home's buttons, every glyph.
- **Painted**: nothing. Section 12 says how a painted picture is made if one is ever needed.

**A place's plate.** A plate is the catalog's plate (1672 by 941) with its floor at its foot: the feet's line is 0.988
of its height, and it holds nothing under the floor's front edge. The shell lays a backdrop picture to cover the stage,
standing on the stage's bottom (`packages/shell/src/stage/backdrop.ts`), and the stage ends just under the feet. So a
plate drops in as `backdrop: { picture }`, and everything a fight shows is in the plate's lower half.

## 4. The places

Colours from the story (`docs/yard/delve/story/synthesis.md` 5.2, 5.3, 12). The palette is
`yard/games/delve/art/built/voxel/palette.vox`.

| Place | Its plate | Ground and strata | Its dark | Its light | Lead hues on its screen |
|---|---|---|---|---|---|
| Act 1, the Long Meadow, at night | `bg.meadow.night` | green turf; under it violet soil, then deep green under the hand | a blue night, never black | a round moon; lampstone, pale green-white, on a post | azure, emerald, violet, cyan |
| Act 2, the King's Stair | `bg.caves.stair` | teal stone; under it grey-green stone, a row of the Old Country's violet (G1: the next place's ink below this one, so a fight with one foe holds the accepted screens' hues at 1280 wide), then deep teal under the hand; a blue far wall; a still lake | the caves' dark, teal | glow moss; the lake; a watch's lampstone. The stair is the King's own violet stone, the next place's colour climbing into this one | cyan, azure, blue, emerald |
| Act 3, the Old Country | `bg.oldcountry.hall` | violet paving; under it violet, indigo, then deep violet under the hand; orchid walls and doors; rose ore standing out of the floor | the stone sky, indigo | ore-stars in white, gold and a little rose; the valley's roots hanging through | violet, blue, azure, orchid |
| Home, by day | `bg.home.day` | green turf on violet soil on deep green; a green hill; a house front of cut blue-grey stone | none | daylight; lit windows; the forge, small | emerald, violet, azure, blue |
| The run (Act 1's layer) | `bg.run.section` | the meadow on top, two rows of violet soil, two of blue stone, the caves' teal at the foot | rock the lamp has not reached is the same ink, shut and darker | the dug tunnels, lamp-lit | azure, blue, emerald, violet |

**The ink under the hand.** The story's grounds go round the wheel: green, teal, violet. The last stratum of each
place's cut face is that colour, deep, and it runs to the screen's foot, so no two places share the ink under the
hand: deep green `#2b7d58` under the meadow (`#2f8458` at home, by day), deep teal `#107a8c` under the Stair, deep
violet `#5c3a98` under the Old Country. The strata are `GROUND` in `compose/screens.py`. On the built fights the lead
hue is azure on the meadow, with emerald within five points of it, cyan on the Stair and violet in the Old Country.

## 5. The cast, by silhouette

| Figure | Model | Silhouette and inks | Height beside Wren |
|---|---|---|---|
| Wren | `figures/player.vox` | small; a round head under a mop of indigo hair; a mustard coat; a rose scarf with a tail, the screen's warm accent; a pack and bedroll; a stone pick | 1 |
| The King | `figures/delve_stowe.vox` | the largest figure in the game: shoulders broader than his mantle's skirt, a slate-blue stone face under a heavy brow, a white beard to his belt with roots grown through it, a crown of rough gold ore | 1.74, held under the stage's top on a fight |
| Starving wolf (Act 1) | `figures/delve_wolf.vox` | lean and long-legged, ribs showing; lilac with a dark mane, frost along its back, pale lit eyes | 0.81 |
| Crawler (Act 2) | `figures/delve_crawler.vox` | low and wide; three pale rose shell segments, six legs, a tuft of glowing moss on its back | 0.55 |
| King's folk (Act 3) | `figures/delve_household.vox` | tall and narrow, dark stone; a hood and sash of the King's green; a pale mask with two lit eyes; a stone maul | 1.26 |
| Keld | `figures/smith.vox` | broad; a plum dress with the sleeves rolled, a teal apron, a grey bun, a hammer | 1.17 |
| The Great Tor (Act 1's boss) | `figures/delve_tor.vox` | a crag with shoulders: a hunched heap of stepped slate-blue rock on two short pillars; its shoulders are two boulders above a face that is only a brow ledge with the King's gold eyes under it; short forelimbs end in fists of blocks; a pale stepped peak on its crown, the hill's turf over its shoulders, moss in its lee; the King's rose ore glows in the crack down its middle | 1.54 |
| The Thaw (Act 1's elite) | `figures/delve_thaw.vox` | a low, long-headed beast whose hind half is still frozen in a block of the cave's ice, which it drags; deep teal hide, a pale ruff, a ridge of ice shards leaning back along its spine, ice claws and teeth, pale lit eyes, melt running down the block | 1.21 tall, about 1.5 long |
| Risen Stone (Act 1) | `figures/delve_stone.vox` | a standing stone got up to walk: a tall stepped slab of slate-blue rock on two short block legs, a smaller slab askew for a head with one pale lit eye in a crack, frost on its top, moss in its seams, block fists; it goes back to stone when it falls | 1.07 |
| Digger (Act 1) | `figures/delve_noonman.vox` | stooped and pale lilac, long in the arm, a hood of dark violet hair, eyes shut in a pale face, a stone pick on a dark haft (with a contact frame) | 0.94 |
| Woken Bear (Act 1) | `figures/delve_bear.vox` | heavy and humped at the shoulder, slate-blue with a paler chest and muzzle, small dark ears, frost in its coat, pale lit eyes and claws; rears up to strike | 0.86 tall, about 1 long |

Every foe of Act 1 is built (T7 r11, 2026-12-11: the Risen Stone, the Digger and the Woken Bear were the last three
stand-ins of the first act). The cast stage (G1, 2026-12-11) built the rest of the cast, so no foe and
no person stands in:

| Figure | Model | Silhouette and inks | Height beside Wren |
|---|---|---|---|
| The Mason (Act 2's boss) | `figures/delve_maren.vox` | huge and stooped: a hunched back of mauve stone (the Old Country's stone, climbing the stair with him), forearms like boulders hanging to his knees, a small head sunk forward with the King's gold eyes, a square folded mason's cap, an apron of the King's green, a hod of cut violet stair-blocks, a long iron bar with a blade at its end (with a contact frame: the thrust) | 1.57 |
| Lake Eel (Act 2) | `figures/delve_eel.vox` | its tail coiled on the ground and its front half reared in a curve; violet back, pale lilac belly, a rose fin, a long snout with a hinged jaw of fangs | 0.78 |
| Coiled Shell-Beast (Act 2) | `figures/delve_shell.vox` | a pale spiral shell on its edge, banded violet, spines on its ridge; in its mouth a soft azure thing with violet pincers and eyes on stalks | 0.96 |
| Stair Watch (Act 2) | `figures/delve_watch.vox` | stocky, the Mason's mauve stone, gold eyes under a broad iron helm, a rose tabard marked with a violet stair-block, a cut stair-block for a shield, a hooked pike with a lamp on the hook | 1.44 with the pike |
| Lake Serpent (Act 2's elite) | `figures/delve_serpent.vox` | much bigger than the eels: two arched humps behind and a high reared neck, a strong rose hide, a violet frill with white tips round a long horned head | 1.67 |
| Mender (Act 3) | `figures/delve_tender.vox` | squat and broad, the King's slate-blue stone, a green smock and pointed hood, gold eyes over a long nose, a hammer, long tongs, a bucket of glowing mortar on its back | 1.22 |
| The elder Mender (Act 3's elite) | `figures/delve_tender2.vox` | the menders' body with a tall rose hood, iron on its shoulders, a yoke of two glowing buckets, a bluesilver hammer | 1.33 |
| Lamp-eater (Act 3) | `figures/delve_hungry.vox` | tall, thin and hunched, deep teal, arms that drag on the ground, a big round head with two huge pale eyes and a mouth from cheek to cheek, eaten lights glowing through its ribs (they go out when it falls) | 1.15 |
| Tansy | `figures/trader.vox` | tall and lean, brown skin, a wide hat of lilac straw, a long azure coat with a rose sash, a peddler's pack hung with pots, a lampstone lantern on a pole | 1.20 |
| Marl | `figures/surveyor.vox` | small and stooped, bald with a white fringe and a long white moustache, round spectacles, a long jade coat patched paler, a banded measuring rod, an old lamp held out | 0.89 |

The people stand in their idle: they do not fight. Each has one face, `bust.<id>`, rendered from that same figure's
head (`scenes/bust.smith.scene`, `bust.trader.scene`, `bust.surveyor.scene`), so a face is the same cubes as its
figure. The elder Mender is the menders' own body with its own hood, buckets and hammer, so it is a picture of its own
and plainly a mender.

**Colour by place.** Each foe takes inks its ground does not: on the Stair's teal the eel is violet, the shell-beast
pale and azure, the watch and the Mason a strong mauve, the serpent rose; in the Old Country's violet the menders are
slate-blue and green, the elder rose, the Lamp-eater teal. No figure takes Wren's mustard. The serpent was first a yellow too near it, then an azure the Stair
already holds, on which its composed fight read 3.50 to 3.63 hues against the line of 3.83. Rose, it still read 3.76
at 1280 wide, where the Stair's teal fills the most of the screen, so it is built at 1.15 of its first size, as an
elite much bigger than the eels. The Mason's and the watch's mauve was made stronger and lighter, and the watch's
tabard rose, for the same reason (3.74 to 3.80 and 3.77 to 3.79 at 1280 wide).

A figure's file is named for its content id, so the art check's coverage counts it. The King's content id is still
`delve_stowe`; the story keeps every foe's key.

**One face, one person.** A figure is one model, so its face is the same cubes in every pose. Each figure's poses are
side by side in `art-runs/yard-delve/style/voxel/sheets/`.

## 6. The verbs, each in the look

| Verb | What the player sees |
|---|---|
| Gather | Ore, lampstone and bread on the run bar, each its own glyph. The harder way names what it pays: "+3 bluesilver". |
| Dig | The run is the act's layer cut open: Wren in her own shaft, three ways on ringed, every other face shut rock. A dug cell is a block taken out. The fight's row is blocks of the place's stone, and one carries the seam, a vein of ore across its face. |
| Craft | Keld by her forge and anvil at home; the two stand between her and Wren, covered by neither. A card's frame is its metal: wood, stone, bluesilver, lake-iron, roots-metal. |
| Build | The house is blocks, with what was built on it standing beside its door. In a fight a wall, a lampstone or a cairn stands on its block. |
| Survive the night | The meadow is a blue night under a round moon. Each place's dark is drawn by its rule, and a Lampstone on the row answers it (section 8, "The dark"). |
| Go deeper | Each place's colour is the next band of the wheel: green, teal, violet. The run's layer shows the next place's ink at its foot. |

## 7. What belongs to one game, and how the models keep off it

A world of blocks is a kind of game. One game's own creatures, characters, textures, interface, music and names are
not (research.md, "Belongs to one game"). Every model and every prompt is held to this list.

| The founder's own | Here |
|---|---|
| The square-headed box figure; box creatures with flat pixel faces | Heads are rounded masses of cubes with hair as its own mass; eyes, nose and cheeks are cubes in relief |
| 16-pixel textures on every block | No texture anywhere: every block is one flat colour with its own small shade |
| The grass block: a green top on brown dirt sides with a pixel fringe | Turf blocks are green through; under them is violet soil, then blue stone; no brown dirt |
| Cube trees: square leaf blocks on a one-block trunk | Trees are round heaps of leaf cubes on a thin trunk |
| Its creatures (the green four-legged stalker, the tall black teleporter, slimes, golems, zombies, skeletons, spiders) | Wolves, crawlers, hooded stone folk, a king: our own outlines and colours. The folk are tall and dark with lit eyes, so they keep a hood, a mask, a sash of green and a maul |
| The square sun and moon; pixel clouds | A round moon; no clouds drawn |
| A struck figure tinted red and knocked back; death by tipping onto its side in a puff of white smoke | A recoil pose with a wince; defeat is a pose of the figure's own: Wren sits down hard, the King goes to one knee, a beast comes apart at the joints |
| The ore block: a stone face with square flecks of ore scattered in it | The seam is one vein, a band of joined slabs across its block; ore in a face of the run is one pale lump, or one band on the harder way |
| The crack overlay on a block being mined; spinning drop cubes; the enchanting glint | None drawn |
| First-person view; the hotbar; grey bevelled inventory slots; pixel lettering; rows of hearts and drumsticks; a block with a question mark | A side camera; flat dark chips and plates; a rounded sans; one health bar with a number; a shut eye for a hidden intent |
| Its tool ladder in its colours; the cyan gem tier | Wood, stone, bluesilver (pale periwinkle), lake-iron (jade), roots-metal (rose); no cyan gem |
| Torches; light levels as numbers | Lampstone blocks; lit and unlit |
| Path-traced realistic block light | Flat face shading, corner darkening and fog |
| Its place and item names | The story's own (its section 10) |

## 8. The furniture

Every part of a fight stands where the game's own layout puts it (`fightLayout` in
`yard/games/delve/client/table.tsx`, ported into `compose/screens.py`).

- **Intents**: a symbol and a number in a flat chip over the head. A falling pick-head is a hit (`6`, `4×2`), three
  stones are Guard, a horn is the King's call, a shut eye is an intent the dark hides, and `in 1` stands over a told
  arrival.
- **The dark**, by the mechanic's rule (its section 2.11; story 5.3). A Lampstone that stands on the row, or beside
  it, lights every foe. With none standing: on the meadow every foe behind the front is dimmed and its intent is a
  shut eye; in the caves every foe wears the fang, Ravenous; in the Old Country no intent shows. With one standing,
  every intent is read and no foe is Ravenous or dimmed. The three fights show it: the meadow with no light laid and
  the Lampstone waiting in the hand, the Stair and the Old Country each with a Lampstone standing on the row. The
  lampstone on its post in a place's plate is the place's own light, not a laid one. `dark_faults` in
  `compose/screens.py` holds every composed fight to this.
- **Plates** under the feet: flat, a health bar with its number, Guard and statuses as chips.
- **The row**: blocks of the place's lit stone, no keyline; laid cards stand in their blocks; the forecast's marks over
  them; the seam's block shows its vein; Work at the far end in Wren's mustard.
- **A card**: its frame is its metal. Its rarity is a lozenge on the top edge for each step: one, two, three, and gold
  on a rare card. Its width is pips at its foot. Then its name, its picture and its words.
- **The run**: three ways on, each ringed on its face; the harder way's ring is rose, with "Harder" and what it pays by
  name beside it; every other face is shut rock. "Home" is a chip on the house, on the page at every size.
- **The home**: its services in a row of buttons under the house, and Dig on. Wren stands between the lampstone by the
  door and the forge, and Keld past the anvil.

The cards' words on the composed screens are stand-ins for the mechanic stage's.

**What the slice's client adds** (round 9, 2026-12-11). Each is drawn in code in this palette, with the keyline round
it, and each tells at a glance from the others:

- **What a fight builds**, on its block or beside the course:
  - a drystone wall: blocks laid with no mortar in three courses; knocked flat, one low course;
  - a Lampstone: a block of lampstone with a moss heart, on a short post;
  - Light the Room, the light that grows: a pane of lampstone in a frame of four posts, its rays out past the frame,
    never the Lampstone's block on a post;
  - Temper: a grindstone of cubes on a wooden frame, a bluesilver blade laid to it;
  - Struck Lode: a pillar of ore blocks, rose and bluesilver, with no top, loose ore at its foot;
  - any other spike: a shard of pale violet ore narrowing as it rises, on a block of stone;
  - a Cairn or a prop: stones stacked smaller up, a cube of lampstone on top.
- **A frozen block**: a toothed cap of rime along its top and a six-armed frost star.
- **The seam's vein** carries its metal's own ink, lit pale along its top, with the keyline round it and its shadow on
  the rock, so lake-iron still reads on the Stair's teal.
- **The noise**: waves in the rock from the seam to the head asleep in its hollow, each heard wave rose, a part of one as
  its arc, one still to come a faint dotted line. At the last his eyes are open. Up, he leaves the hollow black. Where she
  digs on, rings round the block's face, drawn the same way.
- **The roads' marks**: a Cairn standing (three stones stacked), a worked edge (a bluesilver blade), Light the Room's
  growing light (the framed pane); between fights, shut rock (a dark block barred) and a relic (a keystone).
- **Buttons**: every button in Wren's mustard with its word in the text's ink, as Work and "Dig on" are.
- **Health**: one rose bar for every figure, on the flat dark plate.
- **Rarity**: the shell's printed corner, in azure for an uncommon card and rose for a rare one. The lozenges of the
  composed screens wait on a card face that knows its metal.
- **Letters** (as asked, 2026-12-24): two families on every page, no third. Londrina Solid Black, cut by hand as the blocks
  are, for names, numbers, titles and buttons; Fira Sans Condensed for words. Both are cut to the signs the game writes
  (client/fonts/cut.py). A card's name is in small letters, a button's word and a title in capitals.
- **A hit and a fall**: a struck figure flashes toward pale rime. A figure falls into its built defeat pose, then a
  stone thing turns back to stone and the rest fade.
- **A figure not built yet** stands in as cubes in this palette, its head a rounded mass with its eyes in relief: a
  person, a beast, a bear, a crag, a thaw, a serpent, a shell-beast, a crawler. The style's built figure replaces it as
  soon as its final is in `final/voxel`. Since the cast stage every foe has its final, so a stand-in shows only for a
  figure a later stage adds.

## 9. Motion

The pose plan is data, `yard/games/delve/style/poses.json`. A built pose is one `pose` block and one render, so every
enemy is built in five poses, and a figure with a weapon adds a contact frame.

| Pose | What it is | Who |
|---|---|---|
| idle | at rest, weight set; Wren holds her pick up across her body | everyone |
| attack | the wind-up: Wren's pick high over her shoulder, the King's arm up as he calls, a wolf's lunge | every fighter |
| contact | the blow landing: the blade or the maul down at a foe's chest height | Wren, a boss, the King's folk |
| hit | knocked back; Wren's eyes swap for a wince, the King's eyes shut | every fighter |
| recover | halfway back to idle | every fighter |
| defeat | Wren sits down hard; the King goes to one knee, his crown slipped; a beast comes apart at the joints; the folk kneel and drop the maul; the Great Tor splits down its middle into blocks; the Thaw's shards fall off its back and it slumps on its block | every fighter |

The shell makes the rest in code: the walk, the lunge, the knock, the shake, a bystander's flinch and the idle bob. It
shows stills; an in-between is one more pose and a render, never a tween.

## 10. Tools, and how to make everything again

The style uses the harness's own art tools and nothing else: `pnpm art:build` (`yard/tools/art/built/`) to render,
`pnpm yard art check` (`yard/tools/art/check/`) to measure, and `yard/tools/art/codex_image.py` only for a picture
painted over a render (section 12). A later art stage adds models and scenes to the built folder. It builds no new
pipeline, no second renderer and no image route of its own.

From the lane's `yard/` folder:

```
python3 ../art-runs/yard-delve/style/voxel/compose/world.py
pnpm art:build --game delve
python3 ../art-runs/yard-delve/style/voxel/compose/screens.py
node ../art-runs/yard-delve/style/voxel/compose/refs.mts
python3 ../art-runs/yard-delve/style/voxel/compose/test_screens.py
pnpm yard art check ../art-runs/yard-delve/final/voxel --game delve
pnpm yard art check ../art-runs/yard-delve/style/voxel/screens --game delve
```

| What | Where |
|---|---|
| The look, the palette, the figures | `yard/games/delve/art/built/voxel/look.json`, `palette.vox`, `figures/*.vox` |
| The world's props and scenes | `yard/games/delve/art/built/voxel/props/`, `scenes/` (written by `compose/world.py`) |
| The finals | `art-runs/yard-delve/final/voxel/` (121 pictures since the cast stage; raw in `raw/voxel/`, mattes in `matte/voxel/`) |
| The art tables, the briefs | `yard/games/delve/art/tables.ts` (`art`), `yard/games/delve/art/subjects/` |
| The acts' closing pictures' props | `yard/games/delve/art/built/voxel/props/close_panels.py` |
| The composed screens and their masks | `art-runs/yard-delve/style/voxel/screens/`, `screens/masks/` |
| The pose plan | `yard/games/delve/style/poses.json` |
| The references | `docs/yard/delve/style/references.json` (written by `compose/refs.mts`) |
| The art check's readings | `art-runs/yard-delve/style/voxel/measures/` |

## 11. The measures

The art check's own (`art-runs/yard-delve/style/voxel/measures/`). The references are 30 pictures of five voxel and
toy-block games, as the research measured them; the founder and its spin-offs are left out.

- **The cast, 30 pictures.** Red plus orange 3.7% (references 14.8%). Dominant hue blue. Near-black 8.3%. Chroma 30.4
  (references 17.7 to 44.7). Strong colour 80.0%; the floor this sets is 76.3%.
- **The plates, 5.** The busiest bare plate's figure band is 2.4% (the line 6.6%).
- **The screens, 20.** Every screen holds 3.95 hues or more (the line 3.83) and is under its width's busy line; the
  closest is the King's Stair fight with three crawlers, 11.7% at 1024 wide (the line 12.1%). Every one of 56 figures
  keeps its outline (the weakest median 17.6, the line 14.5). Strong colour is 71% to 89% of a built screen, and
  near-black at most 1.8%. The lowest fifth of each built fight leads in its place's own hue: emerald, cyan, violet.
- **Coverage** fails, as a style stage's does: 87 of the catalog's 132 keys have no model yet (17 enemies in 89
  poses, 23 cards, 20 places).
- **The cast stage's finals, 121** (G1, 2026-12-11, `pnpm yard art check` on `final/voxel`). The cast, 103 pictures:
  red plus orange 1.1%, dominant hue blue, chroma 33.5, strong colour 83.7% (the floor 76.3%). 100 figure pictures on
  their baselines and 210 pairs of figures, no fault; the closest pair is still the Risen Stone and the Great Tor.
  Coverage: every foe in every pose has its picture; the 20 fights' own plates (`bg.case.delve_fight_<n>`) wait for the
  acts' art stage, as variants of their place's plate.

## 12. A painted picture, if one is ever needed

Nothing here is painted. The image tool, given words alone, drew a square moon and pixel clouds, which are the
founder's; given a built render as its reference, it held the look. So a painted picture is always a paint-over: build
the scene from the models, render it, and pass the render to `yard/tools/art/codex_image.py` as the reference with the
blocks below. The blocks name no game and none of its signs. A thing named is a pull, so a block says what the look
has (a rounded head, a round moon) and not the sign it keeps off.

### Core block

```
Style: a small lit diorama built entirely of small cubes. Every figure, rock, tree and patch of ground is made of cubes, each cube one flat colour with no texture, each block a shade lighter or darker than the next. Light falls from above and a little to the left; corners where cubes meet are a little darker; far things fade into the colour of the place's own air. Every figure and near object has a thin deep indigo outline (#2B295E). Cool grounds in strong clear colour: meadow green, night blue, cave teal, violet stone. Pale green-white glowing stones, glowing moss and bright ore are the only lights. No flame, no orange light, no black. Figures are chunky, each head a rounded mass of cubes with its eyes, nose and cheeks built as cubes in relief. The moon is a round disc in a clear sky.
```

### Figure closing

```
Keep the figure exactly as the reference render shows it: the same cubes, colours, proportions and outline, the whole body in frame.
```

### Card closing

```
One subject large in the middle of the frame, on the ground of its place, as the reference render shows it. Few marks: broad faces of flat colour and regular joints.
```

### Object closing

```
One object at a shallow three-quarter view with its top and one side showing, as the reference render shows it, the same cubes and colours.
```

### Picture closing (backgrounds), dry (the cast stage's, 2026-12-11)

```
A place with nobody in it, seen from the side and a little above, its floor of blocks running the whole width at the foot of the picture, as the reference render shows it: the same blocks, colours and air.
```

### Stage line, Act 1 (backgrounds)

```
The Long Meadow at night: green turf over violet soil over blue stone, round-leaved trees, a round moon in a clear night-blue sky, a lampstone glowing on its post.
```

### Stage line, Act 2 (backgrounds)

```
The King's Stair: a cave of teal stone under a blue far wall, glowing moss, a still lake, and a stair of violet stone winding up through the dark.
```

### Stage line, Act 3 (backgrounds)

```
The Old Country: violet paving, orchid walls and doors, rose ore standing out of the floor, a low sky of indigo stone with ore for stars and roots hanging through it.
```

### Frame line for relics

```
A single object for a 2D game, about 60% of the canvas height, centred, seen from slightly above.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### No-text line for pictures

```
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature, no interface.
```

## Character colours

How the style builds each figure, under the story's name for it. A painted picture takes the figure from its render;
these lines say what must not drift.

- **Wren**: small, a round head under a mop of dark indigo hair, a mustard work coat, a rose scarf with one tail, a sea-green pack with a pale bedroll, dark blue trousers and boots, a stone pick with a pale ash handle.
- **The King**: the largest figure, a long moss-green mantle to the ground with shoulders broader than its skirt, a slate-blue stone face under a heavy brow with two pale gold lit eyes, a white beard to his belt with lilac roots grown through it, a crown of rough gold ore set with raw rose and white stones.
- **Keld**: broad and stout, a plum dress with the sleeves rolled, a teal leather apron, grey hair in a bun, a hammer with a pale handle and a blue-grey head.
- **Starving Wolf**: lean and long-legged with its ribs showing, lilac with a darker violet mane, frost along its back, pale lit eyes.
- **Crawler**: low and wide, three pale rose shell segments on six legs, small sea-green lit eyes on feelers, a tuft of glowing green moss on its back.
- **King's Folk**: tall and narrow, dark violet-grey stone, a hood and a sash of moss green, a pale mask with two pale gold lit eyes, a stone maul on a dark haft.
- **The Great Tor**: a crag that walks, slate-blue stone in stepped blocks, the pale peak of the hill's crag on its crown, green turf and a flower over its shoulders, teal moss in its lee, two pale gold lit eyes under a heavy brow ledge, a glowing rose crack down its middle.
- **The Thaw**: a long low beast with a deep teal hide and a pale sea-green ruff, its hind half frozen in a block of pale blue ice with blue melt running down it, a ridge of white-blue ice shards along its back, ice claws and teeth, pale lit eyes.

- **Tansy**: tall and lean, brown skin, a wide-brimmed hat of pale lilac straw with a rose band, a long azure coat to her boots with a rose sash, a canvas peddler's pack with a pink rolled blanket and iron pots, a lantern on a pole with a lampstone in it.
- **Marl**: small and stooped, pale skin, a bald dome with a white fringe and a long white moustache, round bluesilver spectacles, a long jade coat with pale sea-green patches, a white rod banded rose, a dark iron lamp.
- **The Mason**: strong mauve stone, paler on his shoulders, a pale folded cap, an apron of moss green, a hod of violet blocks, wrapped feet of pale canvas, an iron bar with a bluesilver blade, two pale gold lit eyes.
- **Lake Eel**: a violet back, a pale lilac belly, a rose fin, a plum mouth with white fangs, pale lit eyes.
- **Coiled Shell-Beast**: a pale pink shell banded violet with white spines, a soft azure body, violet pincers, sea-green lit eyes on stalks.
- **Stair Watch**: strong mauve stone, a blue-grey iron helm and shoulders, a rose tabard with a violet stair-block mark, a lilac stair-block shield, a dark haft with a bluesilver point and a lit lamp.
- **Lake Serpent**: a strong rose hide, a pale pink belly, a violet frill with white tips, white horns and fangs, pale lit eyes.
- **Mender**: slate-blue stone, a moss-green smock and hood, a pale belt, two pale gold lit eyes, a grey-blue iron hammer, tongs and bucket, the mortar glowing pale mint.
- **The elder Mender**: as a Mender, with a rose hood, blue-grey iron on its shoulders, two buckets on a wooden yoke and a pale bluesilver hammer.
- **Lamp-eater**: deep teal, pale lit eyes, a plum mouth with white teeth, the lights in its ribs pale mint and white.

## Pose words

- **idle**: at rest, the weight set, the tool held clear of the ground.
- **attack**: the wind-up, the tool or the arm raised high, the weight on the back foot.
- **contact**: the blow landing, the arms out level, the tool down at chest height in front.
- **hit**: knocked back, the head thrown back, the eyes shut.
- **recover**: halfway back to rest.
- **defeat**: down, the head bowed, the tool fallen; a beast flat with its parts come loose.

## 13. Cost at the full count

Nothing from the image plan. All 57 finals render in under a minute, and a change renders only what it touches.
The cost is modelling.

| Part | Made | Left | Cost each |
|---|---|---|---|
| A figure kind, all its poses | 20 (every foe, Wren, Keld, Tansy, Marl) | the keepers the acts add (the shield-bearer, the horn-blowers, the lamp-thief) | 45 to 160 lines, 20 to 40 minutes with looking |
| A face | 3 (Keld, Tansy, Marl) | none | a scene of the figure's own head, 5 minutes |
| A card picture | 5 | 18 | a prop of 10 to 20 lines and a scene, about 5 minutes |
| A fight's place | 3 kinds | the catalog's 20 fights, as variants of the three | a variant is a seed and a few props |
| A panel | 6 (the intro's three, each act's close) | the acts' openings, if the seam shows one | a prop and a scene, 15 to 30 minutes |

The rest of the game is about two working days of modelling.
