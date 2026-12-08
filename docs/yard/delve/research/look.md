# Delve research: how a block world can look without looking like one game

2026-12-07. Stage T1 (research) of the second YARD game, working id `delve`.
Subject: the look. Thirty-five references were measured for colour and looked
at for light, line, how creatures are built and where the interface sits: 30
games from their store screenshots and 5 sets of photographs and prints. The
first game's art record and the published limits of image models were read for
what can be produced at 300 to 500 pictures. Research informs and does not
decide: the title, the world, the mechanic and the style belong to later
stages.

**Tags.** Every claim carries one. `[read Rn]`: read or looked at, at
reference n (the list at the end). `[counted]`: I measured or counted it; the
method is under "Method" and "Counts". `[inferred]`: it follows from the
claims it names. `[judged]`: my opinion, labelled.

## Findings in short

1. **A block world drifts to orange on black by itself.** Its materials are
   wood, earth, brick and torchlight, and the harness's hue measure files brown
   and tan as dark or dull orange [read R10]. Wooden toy blocks put 75% of
   their saturated pixels in the orange band, Teardown 79%, Papetura 99%, Core
   Keeper 61% [counted]. In the wood, earth and paper references (Teardown,
   Papetura, the wooden blocks, both sets of prints) 76% to 100% of the orange
   pixels are brown or tan, not bright orange; in Core Keeper about half are,
   the rest torch and lava [counted]. Digging and nights add black: Core Keeper
   is 73% near-black, Dome Keeper 72%, Terraria 66% [counted]. So the theme's
   own defaults reproduce what the owner named: "all of your designs are
   primarily orange/black" [read R1 5.1] [inferred].
2. **The genre around us is warm and dark too.** Of the 30 games measured, 18
   are led by red or orange, and 12 are 45% or more near-black (44.5% and up);
   9 of those 12 are led by red or orange [counted]. All seven roguelike card
   or tactics games measured are led by red or orange, and six of the seven
   are 45% or more near-black [counted]. Stacklands is the exception: green-led, 4%
   near-black, mean lightness 78 [counted]. A builder that reads this genre for
   its look will pick orange and black unless something stops it [inferred].
3. **Cool block and miniature worlds exist and show how.** Terraria, Dragon Quest Builders 2,
   Trove, Cloudpunk, Islanders, Monument Valley, Tiny Glade and the founder's
   own Minecraft Legends are led by blue, azure or cyan [counted]. They get
   there by sky, water, fog or glow, not by their earth [read R13, R14, R17,
   R21, R24, R31, R32, R34] [inferred].
4. **One ground a picture, many grounds a run.** Monument Valley, LEGO
   Builder's Journey, Astroneer and Tiny Glade are narrow within a picture
   (median spread 2.3 to 4.5 effective hue bands) and show four or five
   different dominant hues across six pictures [counted]. That is the first
   game's own rule, one strong ground per place spread across the wheel
   [read R9], found again in miniature worlds [inferred].
5. **A block world need not have block creatures.** Dragon Quest Builders 2,
   Terraria and Core Keeper put rounded, drawn or painted creatures in a world
   of blocks; Cube World, Trove, Teardown, Cloudpunk and the founder build them
   from cubes [read R13 to R18, R32 to R34]. Box-built creatures are the
   founder's signature look [read R33, R34] [judged].
6. **The interface in a miniature world can be an object in it.** Inscryption
   shows damage on a scale with teeth and tips at five [read R56];
   Dorfromantik shows the next tiles as a physical stack with a count; Cube
   World's map is a floating diorama tile [read R16, R23]. Wildfrost puts a
   countdown on each unit [read R58]; Into the Breach marks the attacked tiles
   on the board and numbers their order [read R27].
7. **What the image tool does well:** one figure a call against a model sheet
   and a text block (60 of 60 checklist features kept), real transparency (9
   of 9), one subject close, about 300 pictures an hour at three at a time
   [read R8]. **What it does badly:** placement in "structured or
   layout-sensitive compositions", recurring characters, small text [read R63];
   counting and position (IF-XL, the open model GenEval rated best overall in
   2023, scored 0.66 on counting and 0.13 on position; GenEval tested open
   models only, not this tool) [read R65]; multi-frame sheets (67 of 120
   with edge faults, species drift) [read R7]; fake pixel grids [read R66];
   dark subjects [read R7]. Generic prompts pull franchise characters [read
   R67]. A regular grid of repeated cubes asks for exactly the counting and
   placement the tool is weakest at [inferred from R63, R65].
8. **So the world should be drawn in code and only living things and card
   pictures generated.** A 2:1 isometric cube is exact geometry [read R48], and
   Claude draws procedurally well [read R1 1.6]. The first game's plan comes
   to about 600 pictures before top-ups and redos (80, 15, 30, 300, 180)
   [read R2 7.2] [counted]. Drawing places, terrain, blocks and item icons in
   code brings delve to about 445 to 515 with redos; generating them puts it
   at about 530 to 600 [inferred; the count is under "Counts"].
9. **Five directions follow**, each a different dominant hue and a different
   light: a painted tabletop under overcast light (teal), a Prussian-blue
   woodblock print with no cast light, a cold-glow deep lit from inside the
   rock (violet), folded paper under hard noon sun (green), and a cross-section
   whose dominant hue changes with depth. None uses 16-pixel textures, a hotbar
   or a row of hearts [judged].

## Method

- **Games.** For each game, the store's record and the first six screenshots
  it lists, as 600 x 338 thumbnails, from the public store API (`appdetails`).
  Two games list five. 178 pictures [counted].
- **Photographs and prints.** Wikimedia Commons searches, 640-pixel
  thumbnails, six a set (four for the brick layouts). 28 pictures after two
  sets were dropped as off-subject [counted]. Licences are listed in the
  references.
- **Colour.** The harness's own measure, `yard/tools/art/check/measure.py`,
  kind `picture`, unchanged [read R10]: sRGB to CIELAB; near-black L* < 20;
  saturated C* >= 20; twelve 30-degree hue bands by HSV hue; brown and tan fall
  in orange. Each band's share is a share of all pixels, pictures weighed
  alike, as `rules.ts` averages [read R12]. This is the method that measured
  the first game's 40 pulp covers [read R11].
- **Spread.** exp(Shannon entropy) of the saturated pixels' band shares: 1 is
  one band, 12 is all twelve alike. Narrow below 3, middling 3 to 6, wide 6
  and over [counted]. "Dominant" is the band with the most saturated pixels.
- **Orange split.** The orange band's pixels split by lightness and chroma:
  brown (L* < 45), tan (L* >= 45, C* < 35), vivid (L* >= 45, C* >= 35)
  [counted].
- **Looking.** Each set was laid out as a contact sheet of six and looked at
  for light, line, creatures and interface. Those descriptions are my words for
  what the pictures show [read, words mine].
- **Limits.** Store screenshots are the publisher's picks, so they measure the
  look a game sells, not a session of play. Six pictures a game is a small
  sample: a band share can move several points with one picture [judged].

## The measures

Shares are of all measured pixels; "Top three" is the share of the saturated
pixels [counted].

| Family | Reference | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* |
|---|---|---|---|---|---|---|---|
| Block and voxel | Terraria [R13] | blue | blue 46; azure 24; red 12 | 4.7 (middling) | 4% | 66% | 20 |
| Block and voxel | Dragon Quest Builders 2 [R14] | azure | azure 43; orange 12; lime 12 | 6.4 (wide) | 9% | 24% | 40 |
| Block and voxel | Teardown [R15] | orange | orange 79; yellow 13; lime 4 | 2.1 (narrow) | 27% | 18% | 43 |
| Block and voxel | Cube World [R16] | green | green 23; orange 21; yellow 16 | 7.5 (wide) | 16% | 24% | 44 |
| Block and voxel | Trove [R17] | azure | azure 26; cyan 13; blue 13 | 9.6 (wide) | 6% | 18% | 41 |
| Block and voxel | Cloudpunk [R32] | azure | azure 37; orange 20; red 17 | 6.3 (wide) | 3% | 53% | 22 |
| Block and voxel | LEGO Builder's Journey [R26] | orange | orange 28; lime 24; blue 23 | 5.1 (middling) | 16% | 4% | 48 |
| Dig and night | Core Keeper [R18] | orange | orange 61; red 16; azure 5 | 4.0 (middling) | 17% | 73% | 14 |
| Dig and night | Dome Keeper [R19] | lime | lime 47; green 21; orange 15 | 5.0 (middling) | 1% | 72% | 18 |
| Dig and night | Don't Starve Together [R20] | red | red 25; azure 22; orange 16 | 6.0 (wide) | 10% | 45% | 27 |
| Dig and night | Astroneer [R25] | orange | orange 23; blue 17; magenta 16 | 7.6 (wide) | 17% | 24% | 43 |
| The founder's spin-offs | Minecraft Dungeons [R33] | orange | orange 42; red 22; azure 12 | 5.5 (middling) | 25% | 33% | 34 |
| The founder's spin-offs | Minecraft Legends [R34] | cyan | cyan 28; orange 19; lime 14 | 7.7 (wide) | 9% | 13% | 49 |
| Dioramas, toys, low-poly | Townscaper [R22] | red | red 27; orange 23; cyan 22 | 6.5 (wide) | 15% | 5% | 51 |
| Dioramas, toys, low-poly | Dorfromantik [R23] | orange | orange 52; rose 19; yellow 17 | 4.0 (middling) | 31% | 6% | 59 |
| Dioramas, toys, low-poly | Islanders [R24] | cyan | cyan 38; azure 31; orange 11 | 5.2 (middling) | 11% | 4% | 53 |
| Dioramas, toys, low-poly | Tiny Glade [R31] | blue | blue 19; orange 18; rose 13 | 9.6 (wide) | 11% | 20% | 38 |
| Dioramas, toys, low-poly | Monument Valley [R21] | blue | blue 23; red 18; lime 17 | 7.1 (wide) | 10% | 26% | 46 |
| Dioramas, toys, low-poly | A Short Hike [R39] | orange | orange 37; yellow 28; blue 10 | 5.6 (middling) | 36% | 0% | 62 |
| Dioramas, toys, low-poly | Tilt-shift photographs [R43] | orange | orange 37; yellow 19; azure 17 | 5.6 (middling) | 21% | 9% | 51 |
| Dioramas, toys, low-poly | Brick-toy layouts [R46] | orange | orange 55; yellow 30; red 5 | 3.5 (middling) | 16% | 23% | 48 |
| Paper, print, wood | Papetura [R37] | orange | orange 99; red 1; yellow 0 | 1.0 (narrow) | 38% | 58% | 21 |
| Paper, print, wood | Lil Gator Game [R36] | orange | orange 31; blue 15; lime 11 | 8.6 (wide) | 22% | 1% | 64 |
| Paper, print, wood | Okami HD [R38] | yellow | yellow 33; orange 28; azure 21 | 5.3 (middling) | 14% | 30% | 41 |
| Paper, print, wood | Hokusai prints [R44] | azure | azure 34; orange 32; red 25 | 4.0 (middling) | 17% | 8% | 60 |
| Paper, print, wood | Hiroshige prints [R45] | orange | orange 73; azure 12; red 10 | 2.6 (narrow) | 16% | 0% | 63 |
| Paper, print, wood | Wooden toy blocks [R47] | orange | orange 75; red 12; yellow 9 | 2.4 (narrow) | 30% | 14% | 50 |
| Card and tactics | Slay the Spire [R40] | red | red 34; orange 22; yellow 12 | 6.8 (wide) | 6% | 54% | 23 |
| Card and tactics | Inscryption [R28] | orange | orange 49; yellow 34; lime 8 | 3.5 (middling) | 9% | 81% | 10 |
| Card and tactics | Monster Train [R42] | orange | orange 55; lime 11; red 9 | 4.8 (middling) | 16% | 45% | 30 |
| Card and tactics | Loop Hero [R41] | red | red 79; orange 18; yellow 2 | 1.9 (narrow) | 16% | 50% | 21 |
| Card and tactics | Shogun Showdown [R35] | orange | orange 40; red 33; magenta 17 | 3.9 (middling) | 14% | 71% | 15 |
| Card and tactics | Into the Breach [R27] | orange | orange 50; red 15; azure 11 | 5.2 (middling) | 3% | 69% | 18 |
| Card and tactics | Wildfrost [R29] | red | red 28; orange 21; cyan 17 | 6.4 (wide) | 26% | 20% | 44 |
| Card and tactics | Stacklands [R30] | green | green 87; yellow 5; orange 4 | 1.8 (narrow) | 3% | 4% | 78 |
| The first game | Four Dollars' 40 pulp covers [R11] | orange | orange 44; red 31; yellow 14 | 4.3 (middling) | 34% | - | - |

The first game's discarded orange batch measured 62% red plus orange; the cast
it kept, 26% [read R11].

**Where the orange comes from** [counted]. Orange-band pixels as brown, tan and
vivid, in points of all pixels:

| Reference | Brown | Tan | Vivid | Reading |
|---|---|---|---|---|
| Teardown | 13 | 8 | 6 | wood, earth, brick |
| Papetura | 25 | 4 | 9 | brown paper under warm light |
| Wooden toy blocks | 10 | 9 | 6 | raw beech |
| Hiroshige prints | 0 | 13 | 1 | aged paper |
| Hokusai prints | 0 | 9 | 0 | aged paper |
| Dorfromantik | 8 | 16 | 5 | autumn fields, thatch |
| Core Keeper | 7 | 0 | 6 | earth half, torch and lava half |
| A Short Hike | 4 | 4 | 22 | autumn leaves, the one vivid case |

The "Reading" column is my description of what the orange pixels are [read,
words mine].

## The references, looked at

Each row: the light, the line, how creatures are made, and where the interface
sits. Palette words come from the measures above [counted]; the rest is what
the six pictures show [read Rn, words mine] unless tagged otherwise.

### Block and voxel games

| Reference | Light | Line | Creatures | Interface |
|---|---|---|---|---|
| Terraria [R13] | Flat sprites lit tile by tile; unexplored rock stays black; colour comes from biomes (lava red, glowing-mushroom blue, corrupt violet) | Hand-placed pixels, side view | Hand-drawn pixel sprites, not built from blocks | A row of hearts and stars top right, an item row top left, laid over the world |
| Dragon Quest Builders 2 [R14] | Soft daylight with ambient occlusion; bright sky and sea | Bevelled, slightly rounded blocks with painted textures | Rounded cartoon people and monsters, not blocks; the series' character artist is credited [read R53] | Bar top left, round mini-map top right, item row at the bottom |
| Teardown [R15] | Ray-traced, warm late sun, smoke and fire; "ray tracing handles most graphics" [read R51] | Small voxels, no outline; each material sets colour, roughness and glow from an 8-bit palette [read R51] | Voxel people, small | Almost none |
| Cube World [R16] | Flat bright daylight, hard shadows | Big stepped voxels, crisp; a "voxel-based world" [read R52] | Built from voxels, big heads | Text panels; the map is a tilted floating diorama tile |
| Trove [R17] | Saturated, glowing effects and bloom; teal caves, magenta neon | Fine voxels | Built from voxels | The world map is a field of floating voxel islands |
| Cloudpunk [R32] | Night, neon signs and rain; 53% near-black | Voxel city | Voxel people | Cockpit dials in the world |
| LEGO Builder's Journey [R26] | Soft studio light, shallow focus; each scene one flat ground colour (sand, indigo, green, maroon, grey-green, olive) | Real bricks, no outline | Brick-built figures, tiny | None visible |

### Dig and night games

| Reference | Light | Line | Creatures | Interface |
|---|---|---|---|---|
| Core Keeper [R18] | A small lit circle in a black cave; torch and lava orange; blue and violet in some caves | Top-down pixel art | Pixel sprites | Tiny item row, bars at the top |
| Dome Keeper [R19] | Dark shafts; muted surface scenes in one hue each (lime, grey-blue); 5% saturated pixels, with Into the Breach (4%) the lowest measured [counted] | Pixel tiles, flat vector-like surface art | Small dark silhouettes against the sky | Dark navy panels with thin lines and icons |
| Don't Starve Together [R20] | Night is dark except near fire; the day is desaturated | Scratchy hand-drawn ink outlines, paper-cutout figures | Hand-drawn, gothic, not blocks | Round meters and icons in the corners |
| Astroneer [R25] | Bright, gradient skies; each planet its own hue (magenta, blue, desert orange) | Low-poly, smooth shading | Suited figures; small creatures drawn round | Mostly diegetic |

### The founder

The founder's block textures are "usually done in 16×16 pixels" [read R50].
One day lasts 20 real minutes, and hostile creatures spawn at night or in dark
places, so players build shelter [read R49]. The screen carries a health bar
and a hunger bar [read R49]; the spin-offs show a row of hearts and an item row
[read R34]. Creatures are boxes with pixel textures [read R33, R34]. Two
optional renderers have moved it toward realistic light: physically based
rendering with path tracing on one edition from 2020, and "Vibrant Visuals",
an optional graphical overhaul, from 2025-06-17 [read R49]. So realistic light
on blocks, Teardown's look, now sits near the founder too [inferred from R49,
R51].

Minecraft Dungeons is orange-led and a third near-black; Minecraft Legends is
cyan-led and pale [counted]. The founder's family is not one colour; what it
owns is the texture, the box creature and the interface [judged].

### Dioramas, toys, tilt-shift and low-poly

| Reference | Light | Line | Creatures | Interface |
|---|---|---|---|---|
| Townscaper [R22] | Soft grey-teal fog over water; night is navy with warm windows | No outline; rounded forms | No creatures; a town on "a large distorted grid"; each block's look follows its neighbours [read R55] | None |
| Dorfromantik [R23] | Even daylight; pastel ground behind the board (pink, peach, pale blue) | Hex tiles, soft low-poly | None | The next tiles stand as a physical stack with a count; round badges with numbers |
| Islanders [R24] | Bright, cyan sea, clean flat shading | Low-poly, no outline | None | A round score dial and a strip of building cards |
| Tiny Glade [R31] | Painterly light at many times of day (warm noon, blue night, violet dusk); blur at the frame's top and bottom | Soft, procedural detail on a "gridless" build [read R31] | None | A thin icon row |
| Monument Valley [R21] | Flat pastel; one hue a level (violet night, green, cloud pink, navy, coral) | Isometric, three tones a cube face, no outline | One tiny figure | A single corner button; chapter cards in serif type. Inspired by "Japanese prints" and "minimalist sculpture"; colour shows what can be touched [read R54] |
| A Short Hike [R39] | Bright autumn day | Low-poly rendered at low resolution, so chunky pixels | Small cartoon animals | Speech bubbles only |
| Tilt-shift photographs [R43] | Real daylight, raised contrast | Photographs | Real people read as toys | None |
| Brick-toy layouts [R46] | Exhibition hall light | Studded bricks on grey baseplates | Toy figures | None |

Miniature faking works by blur graded from the centre to the top and bottom,
a high viewpoint, raised contrast and saturation, and a low scene; it fails on
tall subjects seen from low down [read R60].

### Paper, print and wood

| Reference | Light | Line | Creatures | Interface |
|---|---|---|---|---|
| Papetura [R37] | Warm lamp light in darkness; 99% of saturated pixels orange [counted] | Real cut and folded paper, photographed | Paper creatures | None |
| Lil Gator Game [R36] | Bright, pastel daylight | Flat-shaded low-poly with outlines | Cartoon animals; the "enemies" are cardboard cut-outs with drawn faces | A school notebook with stickers and scribbles |
| Okami HD [R38] | Cel light, paper grain | Ink outlines in the "Sumi-e ink art style" [read R38] | Drawn, organic | Ink-brush bars |
| Hokusai prints [R44] | No cast light; flat colour and graded skies | Woodblock keylines | Figures small in the landscape | A title cartouche with writing in a corner |
| Hiroshige prints [R45] | No cast light; graded bands of blue at top and bottom | Woodblock keylines, rain as ruled lines | Birds and small figures | A title cartouche with writing in a corner |
| Wooden toy blocks [R47] | Room light | Raw wood with painted letters | None | None |

The Great Wave was among the first Japanese prints in Prussian blue, a pigment
that resisted fading, and was printed from at least seven woodblocks [read
R61]. A print is a palette lock by construction: so many inks and no more
[inferred from R61]. Froebel's third gift is eight beechwood cubes; the gifts
fed into Bauhaus teaching, and Frank Lloyd Wright said the blocks were still
"in my fingers to this day" [read R62]. Block play has a lineage far older
than the founder [inferred from R62].

### Card and tactics games in small worlds

| Reference | How it shows what enemies will do | How it shows health | Where the interface sits |
|---|---|---|---|
| Slay the Spire [R40] | An icon over the head with damage and hit count; the sword icon changes over seven damage bands, 0-4 up to 30+ [read R57] | A bar under each figure | A top strip and a frame around a dark stage |
| Into the Breach [R27] | Attacked tiles are marked on the board and numbered in order [read R27]; chosen so "every death felt like your own fault" [read R59] | Pips over each unit | Dark navy frames around a small isometric board |
| Wildfrost [R29] | A Counter on each card counts down by 1 a turn and the card acts at 0 [read R58] | A number on the card | The units are cards standing on a board in the world |
| Shogun Showdown [R35] | A tile over each enemy with an arrow and a number | Pips under each figure | Wooden plaques; figures in silhouette on one-hue grounds |
| Inscryption [R28] | The opponent's cards lie on the table | A scale with teeth; tip it by five to win [read R56] | Objects in the cabin are the interface |
| Monster Train [R42] | Attack numbers under each unit, on stacked floors ("multiple vertical battlegrounds") [read R42] | Numbers | A train cut open floor by floor |
| Loop Hero [R41] | Not seen in the six pictures | Bars | Framed panels round a black field; cards placed become terrain on the loop [read R41] |
| Stacklands [R30] | Not seen in the six pictures | Numbers on cards | Side panels of text round a pale board; stacking one card on another makes new cards [read R30] |

## What an image model does with blocky subjects

**Done well, by the first game's record.**

- One pose a call, against a model sheet passed by path, with the full text
  appearance block: 60 of 60 checklist features kept, true profiles kept
  [read R8].
- Real transparency: 9 of 9 calls returned real alpha [read R8].
- About 300 pictures an hour at three calls at once; 12.2 s a picture
  [read R8]. A thousand pictures cost about a fifth of one week of the owner's
  plan [read R1 6].
- The pulp pilot: 42 pictures of 38 subjects; 34 passed as first made, the
  other 4 on a second try [read R9].
- One subject close against a ground of one clear colour, for cards [read R9].

**Done badly, by the record and by what is published.**

- **Sheets of frames.** 67 of 120 four-frame sheets had edge faults; units
  changed species between idle and sheet [read R7]. "One image a pose, never
  sheets" binds [read R1 6].
- **Placement.** "May have difficulty placing elements precisely in structured
  or layout-sensitive compositions" [read R63]. The first game asked for a
  cross-brace in the top 38% of a plate and got it at 45 to 50% [read R9].
- **Counting and position.** IF-XL, the open model GenEval (2023) rated best
  overall, scored 0.66 on counting and 0.13 on position; GenEval tested open
  models only, and the owner's tool was not among them [read R65]. The 2025 tool "can handle up to
  10-20 different objects" where other systems struggled at 5 to 8, and lists
  "high binding problems" and "precise graphing" among its limits [read R64].
  Newer tools are better than the 2023 figures [inferred from R64, R65]. I
  found no published measure of how image tools draw grids of cubes (see "Not
  reached").
- **Recurring characters.** "May occasionally struggle to maintain visual
  consistency for recurring characters" [read R63]. A reference alone dropped
  asymmetric details; text alone lost the camera angle; both together kept
  everything [read R8].
- **Text.** "Can still struggle with precise text placement and clarity"
  [read R63]; "dense information with small text" is a listed limit [read
  R64]. Earlier sheets drew words and digits nobody asked for; card art was
  rejected for insignia and markings [read R7].
- **Fake pixel art.** In generated pixel art "the pixel grid is all over the
  place"; the fix is a separate tool that finds the grid and snaps to it
  [read R66].
- **Dark subjects.** A black cat "consistently" came back as a blurry blob
  [read R7].
- **The founder's pull.** Two-word generic prompts returned recognisable
  franchise characters ("videogame italian" gave Mario) [read R67]. The
  founder's game has a whole research corpus of its videos, tutorials, wiki
  pages and forum posts [read R68].

**What this means for blocks** [inferred unless tagged].

- A wall or floor of repeated cubes asks for counted, evenly spaced, parallel
  units: the counting and placement limits above (from R63, R64, R65). Expect
  uneven blocks, drifting perspective and curved rows in generated terrain.
- A creature defined by how many cubes it has will not keep that count across
  poses (from R64, R65). Define creatures by silhouette and a few large parts,
  and spell out every asymmetric detail in the text block (from R8).
- "Blocky", "voxel" and "pixel cube" prompts are the words most likely to pull
  the founder's look (from R67, R68). Name materials instead: painted wood,
  folded paper, printed block, glass [judged].
- Glow, rim light and smoke inside a sprite were already forbidden [read R8];
  any direction that glows must add it in code.
- Pixel-art directions need a snapping step and sit next to the founder's
  pixel textures twice over [judged, from R50, R66].

**Code does what the tool does badly** [inferred]. Isometric pixel geometry is
a fixed 2:1 step (about 26.565 degrees) [read R48]. Townscaper derives each
block's look from its neighbours by rule [read R55], and Tiny Glade adds
"procedural detail" to a gridless build [read R31]. Terrain, block grids,
strata, item icons, intents, status stacks, tilt-shift blur and night grading
are geometry and colour rules. Generated pictures are kept for what has a
face: creatures, people, card pictures, cutscene panels.

## Five directions

Each differs from the others in dominant hue and in light. None uses 16-pixel
textures, box creatures, a hotbar or a heart row. In each, the light is white
or cool and the colour is local, so no one hue carries both the light and the
clothes [read R1 5.1]. The hue figures are targets for T6 to measure, not
measures [judged].

### A. Painted tabletop

- **Hue:** sea-glass teal and cyan lead; chalk white; accents coral and
  lemon. Earth is lilac-grey stone and sage turf; no raw wood (raw wood put
  75% of the wooden blocks' saturated pixels in orange [counted]). Target: cyan plus azure the largest share, red plus
  orange at most 15% [judged].
- **Light:** high, soft, overcast from the upper left; no hard shadows;
  blur at the top and bottom of the frame done in code, with the sharp band
  where the figures stand [judged, from R60, R9].
- **Line:** none; painted cubes with rounded, light-catching edges.
- **Creatures:** painted wooden toys: peg bodies, turned heads, a block or two
  for armour. Not box-built [judged].
- **Interface:** pieces on the table. The hand is a row of painted tiles at the
  near edge; intents are painted tokens on stands over enemies; a status is a
  short stack of coloured discs under a figure, its height the count
  [judged, from R23, R28, R1 5.4].
- **Nights and depth:** the same table under a blue dusk lamp; the deep acts
  lit from below by cold crystal [judged].
- **References:** Townscaper, Islanders, LEGO Builder's Journey, Tiny Glade,
  Dorfromantik, tilt-shift photographs, Froebel's cubes [R22, R24, R26, R31,
  R23, R43, R62].
- **Production:** easy. Terrain and blur in code; figures as painted toys,
  which have few small parts [judged].

### B. Prussian print

- **Hue:** Prussian blue and azure lead, on cool white paper; bottle green
  second; vermilion and lemon as small accents. Paper must be cool white, not
  aged: aged paper put 73% of Hiroshige's saturated pixels in orange
  [counted]. Target: blue plus azure the largest share, red plus orange at
  most 12% [judged].
- **Light:** none cast. Flat colour areas; graded bands at the sky's top and
  at the deep's ceiling, as in the prints [read R44, R45]. Night is an indigo
  overprint [judged].
- **Line:** one keyline in deep indigo, never black, round every shape. A fixed
  set of inks, eight or nine, checked as distinct hue clusters [judged, from
  R61].
- **Creatures:** bold flat shapes, organic, with a keyline; the world's blocks
  are printed strata and cut stone [judged].
- **Interface:** card frames as blank cartouches (never with writing);
  intents and statuses as small square stamps with a count [judged].
- **References:** Hokusai, Hiroshige, Monument Valley's print influence, Okami
  for ink on cel [R44, R45, R54, R38].
- **Production:** likely the easiest to hold one palette; the first game's
  research judged its flat ink style "the easiest style to palette-lock, key
  and read small" [read R6] [judged, there and here]. Risk:
  prints invite writing in cartouches [read R44, R45]; the no-text line must
  name them [judged].

### C. Cold-glow deep

- **Hue:** violet and azure lead; lime and cyan from glowing ore and fungus.
  No flame light anywhere. Darks are deep indigo and plum at lightness 20 or
  more, never near-black [judged]. Target: violet plus azure plus blue the
  largest share, near-black at most 25%, red plus orange at most 8% [judged].
- **Light:** emissive, from inside the rock: veins, crystals, fungus. The
  surface is a pale lilac dawn [judged].
- **Line:** crisp silhouettes, no outline; glow added in code [read R8 for
  why].
- **Creatures:** fungal, crystalline, translucent; organic [judged].
- **Interface:** thin glowing linework frames; intents as lit glyphs over
  heads; health as a segmented crystal bar [judged].
- **References:** Terraria's glowing caves, Core Keeper's blue and violet
  caves, Dome Keeper, Trove's teal caves, Astroneer's violet worlds, Cloudpunk
  [R13, R18, R19, R17, R25, R32].
- **Production:** middling. Its underground and night references (Terraria,
  Core Keeper, Dome Keeper, Cloudpunk) measure 53% to 73% near-black
  [counted], and dark subjects fail [read R7]. Subjects must be pale and lit;
  only the ground is dark [judged].

### D. Folded paper at noon

- **Hue:** leaf and sage green lead with sky blue; poppy red and white
  accents; coloured construction paper, never kraft or cardboard brown
  (Papetura's paper is 99% orange [counted]). Target: green plus lime the
  largest share, red plus orange at most 15% [judged].
- **Light:** hard noon sun, upper left, crisp cast shadows from every fold.
  The one direction with hard directional light [judged].
- **Line:** fold creases and glue tabs instead of outlines [judged].
- **Creatures:** folded paper toys: box bodies, pleats, pyramids, accordions,
  each its own fold [judged].
- **Interface:** cards as cut paper slips; intents as paper flags on pins;
  statuses as torn tags under figures; the map a fold-out [judged, from R36].
- **References:** Lil Gator Game's cardboard enemies and notebook interface,
  Stacklands' cards as world objects, Papetura as the warning [R36, R30, R37].
- **Production:** middling. Folds and tabs are counted structure that must
  hold across poses (from R64, R65); paper invites printed words (from R63)
  [inferred].

### E. The step further: a cross-section

- **Idea:** the screen is a vertical slice of the world, an ant farm.
  Act 1 stands on the surface under the sky, Act 2 in the caves, Act 3 in the
  deep. The run is a descent through the colour wheel [judged].
- **Hue by act:** Act 1 green and azure; Act 2 teal and cyan glow; Act 3
  violet and magenta. No act is led by orange [judged].
- **Light by act:** sky light from above, fading with depth, replaced by
  minerals' own light [judged].
- **Line:** flat strata in bands like a geology diagram, bevelled block
  edges, drawn in code [judged].
- **Creatures:** each act's creatures in that act's ground colour family,
  organic [judged].
- **Interface:** the map is the slice itself; where you are is how deep
  [judged].
- **References:** Terraria's side view, Dome Keeper's shafts, Monster Train's
  stacked floors [R13, R19, R42].
- **Production:** cheap for the world (all code); the creatures as in C. It
  is a staging idea as much as a palette, and it can carry A, B or D's
  rendering [judged].

**Ranking for 300 to 500 pictures** [judged]: B and A first (flat or soft
light, few small parts, world in code); E next (world in code, but its deep
acts share C's dark risk); D and C last (D's folds are counted structure, C's
darks fail).

## What this means for the later stages

- **T2, story, cast and world.** The world's materials decide its colour
  before any art is made. A world of raw wood, earth and torches measures
  orange and black [counted]. T2 should name materials and light sources
  that are not those, or paint them, and name each place's ground colour
  around the wheel, as the first game did [read R9] [inferred]. Nights and
  depths need a light that is not flame [judged]. Decide early whether
  creatures are built from blocks: that is the founder's look [judged].
- **T6, style.** Its gate asks that the treatments differ in dominant hue
  [read R3]; A to E do by construction [judged]. Take A to E (or at least four
  of them) as the treatments.
  Draw terrain in code in every treatment, so treatments differ in figures,
  cards and grading, which are what the tool makes [inferred]. Add a looker
  question: "Which existing game does this look like?", with the founder's
  two spin-offs as positive controls that must be named [judged, from R67].
  Print red plus orange for each treatment beside the first game's 34% covers
  and 62% discarded batch, as the ledger asks [read R4, R11].
- **The hue gate's references.** The ledger warns that a builder's own picks
  carry its bias [read R4]. This set shows it: 18 of these 30 games are led
  by red or orange [counted]. The gate should read each treatment against its
  own references (the lists under each direction), not against all 35
  [inferred]. The orange band holds brown and tan [read R10]; print the brown,
  tan and vivid split beside it [judged].
- **T3, mechanic.** If positions matter in a fight, the board can carry the
  intent, as Into the Breach marks tiles [read R27]; if not, a glyph over the
  head, as Slay the Spire [read R57]. A status as a stack under its owner fits
  5.4 [read R1 5.4] and the theme [judged].
- **G1 and G3, art batches.** Keep the first game's recipe: one pose a call,
  model sheet by path plus the full text block, transparency on, matte
  [read R8]. No glow or text in sprites [read R8]. Describe creatures by
  silhouette, not cube counts [inferred]. "Every new monster needs a new
  skin" [read R1 5.14]: every creature is a generated picture; code-built
  block creatures would make that hard to hold [judged].
- **A4, the art plan.** Count it from the tables [read R2 7.2]. With places,
  terrain and item icons in code, the count falls to about 445 to 515 with
  redos; it stays under 500 only if redos run near the pulp pilot's 11% (see
  Counts) [inferred].
- **5.10, 5.11 and 5.14 in the look** [judged, from R1 5.10, 5.11, 5.14].
  Enemies grow by act: let size and ground colour say so. A deck that breaks
  the game a little deserves a visible change on the player's figure.
  Snowballing is the genre, so glyphs, counts and status stacks must stay
  legible when they grow large (Fork 7). One villain, a recurring cast and
  cutscenes between acts need a treatment that can paint story panels, not
  only sprites and tiles. Rarity needs a convention at a glance: a frame
  colour or material ladder that avoids the founder's ore colours.

## Forks

1. **Staging: tabletop at a slant, cross-section, or a flat stage line.**
   *Settles it:* T3 says whether fight position matters; T6 builds one
   composed fight screen of each; the screen checks (words at rest, clipping,
   a pending choice) and the blind panel rank them [read R2 7.3, 7.4].
2. **Creatures from blocks, or organic creatures in a block world.**
   *Settles it:* a T6 probe of two creatures, four poses each, both ways:
   checklist features kept across poses, the likeness measure between
   creatures [read R10], and the "which game is this" looker. Organic wins
   unless block creatures keep features and are not named as the founder's.
3. **World in code, or generated plates.** *Settles it:* the slice with both
   for one place: hue and busyness checks, the blind rank, and the picture
   count each implies at A4.
4. **Which hue leads.** *Settles it:* T6's hue check, the blind panel, hue
   distance from the first game [read R5], then the owner at stop 1.
5. **Which references the hue gate reads.** *Settles it:* run the gate's
   `hueSpread` [read R12] with all 35 references and with each direction's
   subset against the first game's discarded orange batch, which must fail,
   and the kept cast. Keep the set that fails the orange batch.
6. **Whether brown counts against the orange limit.** *Settles it:* split the
   discarded orange batch the same way. If its orange was vivid light, the
   owner's complaint was about orange light, and brown materials could be
   judged apart; if brown, they count. The owner rules at stop 1.
7. **A status as a stack or as a chip with a number.** *Settles it:* T7's frame
   checks plus a first-look reader on counts 1, 5 and 12; a stack that cannot
   be read at 12 takes a number.
8. **How night looks.** *Settles it:* T2 says what night is in the rules; T6
   paints one night place a treatment; its near-black share must stay within
   its references' range.
9. **The rarity convention.** *Settles it:* a T6 composed row of three cards;
   a first-look reader orders them by rarity with no words.

## Counts

- **Pictures measured.** 30 games x 6 screenshots, less one each for two games
  = 178; 5 Commons sets, 6 each except the brick layouts' 4 = 28. Two more
  sets (12 pictures: a museum's outside walls and isometric line diagrams)
  were excluded from the measures as off-subject; the diagrams are still read
  for the 2:1 step (R48).
- **Warm-led.** Dominant band red or orange: 18 of 30 games (Astroneer, Core
  Keeper, Don't Starve Together, Dorfromantik, Inscryption, Into the Breach,
  LEGO Builder's Journey, Lil Gator Game, Loop Hero, Minecraft Dungeons,
  Monster Train, Papetura, Shogun Showdown, A Short Hike, Slay the Spire,
  Teardown, Townscaper, Wildfrost).
- **Dark.** Near-black 44.5% or more: 12 of 30 (Cloudpunk, Core Keeper, Dome
  Keeper, Don't Starve Together, Inscryption, Into the Breach, Loop Hero,
  Monster Train, Papetura, Shogun Showdown, Slay the Spire, Terraria); 9 of
  them warm-led.
- **Card and tactics.** Slay the Spire, Inscryption, Monster Train, Loop Hero,
  Shogun Showdown, Into the Breach, Wildfrost: 7 of 7 warm-led; 6 of 7 at
  44.5% near-black or more.
- **One ground a picture.** Per-picture median spread and the number of
  different dominant bands in six pictures: Monument Valley 2.5 and 4; LEGO
  Builder's Journey 2.3 and 4; Tiny Glade 2.9 and 5; Astroneer 4.5 and 5.
- **Mean red plus orange** over the 30 games: 14.7% of all pixels (median
  13.8%), against the 40 pulp covers' 34% [read R11]. Mean spread 5.5.
- **The picture plan** [inferred, from the first game's sizes]: 25 regular
  enemies, 9 elites and 3 bosses [read R1 5.1] and about 8 people (my guess)
  make 45 figures; at 4 poses, 180. About 100 cards and 50 to 60 relics
  [read R1 6], about 15 cutscene panels (my guess). T6's style pictures
  (about 80), the slice (15) and the pilot (30) [read R2 7.2].
  - World, places and relics drawn in code: 180 + 100 + 15 + 80 + 15 + 30 =
    420 before redos.
  - Redos: the noir pulp pilot redid 4 of 38 subjects (11%) [read R9]; the earlier
    pipeline budgeted 30% to 50% of poses and 5% of card art [read R7]. That
    adds 25 to 95: about 445 to 515.
  - Relics generated: add 55 and their redos, about 505 to 575. Place plates
    generated as well (the first game had 27 [read R9]): about 530 to 600.
  - So 300 to 500 holds only with the world and items in code and the redo
    rate near the pilot's.

## Not reached

- **Commons.** Anonymous API requests were rate-limited twice (HTTP 429).
  Searches for photographs of Froebel's gifts, of papercraft and of a pile of
  toy bricks returned nothing usable. The "miniature world" exhibition search
  returned the building's outside, so dioramas were measured through games and
  tilt-shift photographs only.
- **The founder's base game** is not on the store measured, so only its two
  spin-offs were measured; its look rests on R49, R50 and those spin-offs. The
  Wikipedia article was read to 100,000 of its 236,000 characters.
- **Other block games** with their own look (Hytale, Vintage Story, Veloren,
  Luanti) and console-only paper games (Paper Mario, Tearaway) were not read.
- **Isometric pixel illustration** beyond the Commons samples was not read.
- **Into the Breach's 2019 design postmortem**: only its announcement was
  reached; the interview R59 was used.
- **Inscryption's wiki page on the scale**: no such title; Wikipedia was used.
- **MineDojo's corpus sizes** are not in the abstract.
- **A published measure of image tools on cube grids, isometric geometry or
  voxel creatures**: none found; the general counting and placement results
  (R64, R65) stand in.
- **No picture was generated** (this stage builds nothing). Every claim about
  how the tool draws block subjects is inferred from published limits and the
  first game's record; T6's probes settle them.
- **Whether the brick and the minifigure shapes are registered trademarks**:
  not established; no source read.

## References

| # | Title | Where | Used for |
|---|---|---|---|
| R1 | YARD brief | `docs/yard/BRIEF.md` (1.6, 5, 5.1, 5.4, 5.10, 5.11, 5.14, 5.16, 6) | Binding rules; "orange/black"; art lessons |
| R2 | The YARD harness design | `docs/yard/harness/DESIGN.md` on the trunk, section 7 | Picture budget, art checks, screen checks |
| R3 | The stage graph | `yard/harness/graph.ts` on the trunk | T1 and T6 gates |
| R4 | Check ledger, row L58 | `docs/yard/harness/DESIGN-check-ledger.md` on the trunk | The builder's references carry its bias |
| R5 | Pipeline design, T6 row | `docs/yard/harness/design-pipeline.md` on the trunk | Hue distance from earlier games |
| R6 | Art generation and animation | `docs/yard/research/art-pipeline.md` | Ink style easiest to palette-lock; tool limits |
| R7 | Art pipeline lessons | `docs/yard/research/art-lessons-local.md` | Sheet failures, drift, drawn text, dark subjects |
| R8 | Art route probe | `docs/yard/noir/style/PROBE.md` | Recipe, identity 60/60, transparency, throughput |
| R9 | Style B packet | `docs/yard/noir/style/packet-B.md` | Pulp colour rules, placement miss, pilot pass rate, ground per place |
| R10 | Art check measure | `yard/tools/art/check/measure.py` on the trunk | The colour method used here |
| R11 | Four Dollars' reference measures | `yard/tools/art/check/references/four-dollars.json` on the trunk | 40 covers; discarded and kept batches |
| R12 | Art check rules | `yard/tools/art/check/rules.ts` on the trunk | How the hue gate reads red plus orange |
| R13 | Terraria (Re-Logic) | Store app 105600; six screenshots | Measured; looked at |
| R14 | Dragon Quest Builders 2 (Square Enix, Koei Tecmo) | Store app 1072420 | Measured; "block-building RPG" |
| R15 | Teardown (Tuxedo Labs) | Store app 1167630 | Measured; looked at |
| R16 | Cube World (Picroma) | Store app 1128000 | Measured; world "made up entirely of cubes" |
| R17 | Trove (gamigo) | Store app 304050 | Measured; looked at |
| R18 | Core Keeper (Pugstorm) | Store app 1621690 | Measured; "mining sandbox" |
| R19 | Dome Keeper (Bippinbits) | Store app 1637320 | Measured; looked at |
| R20 | Don't Starve Together (Klei) | Store app 322330 | Measured; looked at |
| R21 | Monument Valley (ustwo games) | Store app 1927720 | Measured; one hue a level |
| R22 | Townscaper (Oskar Stålberg) | Store app 1291340 | Measured; looked at |
| R23 | Dorfromantik (Toukana Interactive) | Store app 1455840 | Measured; tile stack as interface |
| R24 | Islanders (GrizzlyGames) | Store app 1046030 | Measured; looked at |
| R25 | Astroneer (System Era) | Store app 361420 | Measured; a hue a planet |
| R26 | LEGO Builder's Journey (Light Brick Studio) | Store app 1544360 | Measured; one ground a scene |
| R27 | Into the Breach (Subset Games) | Store app 590380 | Measured; tiles marked on the board |
| R28 | Inscryption (Daniel Mullins Games) | Store app 1092790 | Measured; interface as objects |
| R29 | Wildfrost (Deadpan Games, Gaziter) | Store app 1811990 | Measured; units as cards |
| R30 | Stacklands (Sokpop Collective) | Store app 1948280 | Measured; the green exception |
| R31 | Tiny Glade (Pounce Light) | Store app 2198150 | Measured; "small diorama builder" |
| R32 | Cloudpunk (ION LANDS) | Store app 746850 | Measured; voxel night city |
| R33 | Minecraft Dungeons (Mojang Studios, Double Eleven) | Store app 1672970 | The founder's look, measured |
| R34 | Minecraft Legends (Mojang Studios, Blackbird) | Store app 1928870 | The founder's look and interface, measured |
| R35 | Shogun Showdown (Roboatino) | Store app 2084000 | Measured; intent tiles over heads |
| R36 | Lil Gator Game (MegaWobble) | Store app 1586800 | Measured; cardboard enemies, notebook interface |
| R37 | Papetura (Petums) | Store app 593640 | Measured; paper under warm light |
| R38 | Okami HD (Capcom) | Store app 587620 | Measured; "Sumi-e ink art style" |
| R39 | A Short Hike (adamgryu) | Store app 1055540 | Measured; looked at |
| R40 | Slay the Spire (Mega Crit) | Store app 646570 | Measured; looked at |
| R41 | Loop Hero (Four Quarters) | Store app 1282730 | Measured; cards become terrain |
| R42 | Monster Train (Shiny Shoe) | Store app 1102190 | Measured; stacked floors |
| R43 | Six tilt-shift "miniature fake" photographs | Wikimedia Commons; CC BY 2.0, BY 3.0, BY-SA 2.0, BY-SA 3.0 | Measured; miniature cues |
| R44 | Hokusai, Thirty-six Views of Mount Fuji (Great Wave, four copies; Red Fuji, two) | Wikimedia Commons; public domain | Measured; print look |
| R45 | Hiroshige, One Hundred Famous Views of Edo, six impressions | Wikimedia Commons, The Met; CC0 | Measured; aged paper reads orange |
| R46 | Four brick-toy exhibition layouts (Maastricht 2022, Terrassa 2015, Brighton 2009, Kyiv) | Wikimedia Commons; CC BY 2.0, BY-SA 4.0, CC0 | Measured; brick toys |
| R47 | Six photographs of wooden toy blocks | Wikimedia Commons; CC BY 2.0, BY 4.0, BY-SA 3.0, BY-SA 4.0, CC0 | Measured; raw wood reads orange |
| R48 | Isometric pixel art samples ("Pixel Art Isometric Example" 1 to 3) | Wikimedia Commons | The 2:1 step |
| R49 | Minecraft | Wikipedia | Day length, night spawns, bars, music, renderers |
| R50 | Texture | Minecraft Wiki | 16×16 block textures |
| R51 | Teardown | Wikipedia | Voxel engine, 8-bit material palette, ray tracing |
| R52 | Cube World | Wikipedia | Voxel world, procedural generation |
| R53 | Dragon Quest Builders 2 | Wikipedia | Character artist credited |
| R54 | Monument Valley | Wikipedia | Japanese prints, minimalist sculpture, colour as cue |
| R55 | Townscaper | Wikipedia | Distorted grid, rule-made blocks |
| R56 | Inscryption | Wikipedia | The scale with teeth |
| R57 | Intent | Slay the Spire wiki (Fandom), read through its API | Seven damage-band icons |
| R58 | Counter | Wildfrost wiki | The countdown on each unit |
| R59 | Road to the IGF: Subset Games' Into the Breach | Game Developer, Joel Couture, 2018-02-23 | Why telegraphing |
| R60 | Miniature faking | Wikipedia | What makes a scene read as a model |
| R61 | The Great Wave off Kanagawa | Wikipedia | Prussian blue; seven blocks |
| R62 | Froebel gifts | Wikipedia | Wooden cubes; Bauhaus; Wright |
| R63 | Image generation guide, Limitations | OpenAI developer documentation | Placement, characters, text |
| R64 | Introducing 4o image generation | OpenAI, 2025-03-25 | 10 to 20 objects; listed limits |
| R65 | GenEval (Ghosh, Hajishirzi, Schmidt) | arXiv 2310.11513, 2023 | Counting 0.66, position 0.13: IF-XL's, an open model; the paper tests open models only |
| R66 | How to Tame Your AI Pixel Art (Smirnov) | DEV Community, 2025-07-30 | Fake pixel grids |
| R67 | Generative AI Has a Visual Plagiarism Problem (Marcus, Southen) | IEEE Spectrum, 2024-01-06 | Generic prompts give franchise characters |
| R68 | MineDojo (Fan et al.) | arXiv 2206.08853, 2022 | The founder's web corpus |

### The 28 photographs by file name

Added after the independent check, which found that R43 to R47 named no files
(`check.md` §1.4). Each name is the file's title on Wikimedia Commons
(`commons.wikimedia.org/wiki/File:` plus the name), taken from the fetch
records kept when they were measured; the licence is as recorded then [read:
those records]. A set measured again must use these files, or name its own.

| Set | Commons file names |
|---|---|
| R43, tilt-shift (6) | A photo of Fukuoka Freight Terminal Station using application with fake tilt-shift effects.JPG (CC BY-SA 3.0); Boat miniature fake (tilt-shift) (6568594193).jpg (CC BY 2.0); Fake tilt-shift DVP.jpg (CC BY 2.0); Oregon State Beavers Tilt-Shift Miniature Greg Keene.jpg (CC BY 3.0); People - Tilt-shift Miniature Fake (3211610297).jpg (CC BY-SA 2.0); Yacht Haven - Tilt-shift Miniature Fake (3210741016).jpg (CC BY-SA 2.0) |
| R44, Hokusai (6) | Great Wave off Kanagawa2.jpg; Great Wave unrestored.jpg; Katsushika Hokusai, published by Nishimuraya Yohachi (Eijudō) - Fine Wind, Clear Weather (Gaifū kaisei), also known as Red Fuji, from the series Thirty-six Views o... - Google Art Project - Cropped.jpg; Katsushika Hokusai - Thirty-Six Views of Mount Fuji- The Great Wave Off the Coast of Kanagawa - Google Art Project.jpg; Red Fuji southern wind clear morning.jpg; Tsunami by hokusai 19th century.jpg (all public domain) |
| R45, Hiroshige (6, all CC0, The Met) | The Met's One Hundred Famous Views of Edo files ending MET DP123602.jpg (Sudden Shower over Shin-Ōhashi Bridge and Atake), MET DP121473.jpg (Nihon Embankment at Yoshiwara), MET DP121668.jpg (Jūmantsubo Plain at Fukagawa Susaki), MET DP121662.jpg (Minowa, Kanasugi at Mikawashima), MET DP121526.jpg (Sudden Shower over Shin-Ōhashi Bridge and Atake, a second impression), MET DP121530.jpg (Azuma Bridge from Komagatadō Temple) |
| R46, brick-toy layouts (4) | 2022 Maastricht, CC, Boven het Spoor (16).jpg (CC BY-SA 4.0); Lego Terrassa 2015 - 05.JPG (CC BY-SA 4.0); Lego contemporary town and train - Brighton Modelworld 2009.jpg (CC BY 2.0); Виставка у RLUG UkrBricks музеї мініаютюри Miniland 2025-2026 - 4.jpg (CC0) |
| R47, wooden toy blocks (6) | A pile of alphabet wooden blocks.jpg (CC BY 4.0); Child engaged in creative play with wooden building blocks on a pink play mat in a cozy indoor space.jpg (CC BY 2.0); Wooden Block Letters Vision.jpg (CC0); Wooden Block Love.jpg (CC0); Wooden Block screwed in.JPG (CC BY-SA 3.0); Wooden blocks on a Concrete shelf the Yale School of Architecture, 2018.jpg (CC BY-SA 4.0) |

The Hiroshige titles are long bilingual names; each is found on Commons by
its Met accession number, shown here. The Hokusai Red Fuji title is given as
the record has it, "..." included [read: the fetch records].

## Belongs to one game

Looks, creatures, names and interface signatures that are one game's property
or signature. None appears in ours; the right column is the generic thing to
use. The mechanics list is in `craft-build-dig.md`.

| Not ours | Whose | Use instead |
|---|---|---|
| Minecraft (name, logo, title lettering) | the block-world game | the game's own title (T2) |
| 16×16 pixel block textures; the grass block green on top with earth sides | the block-world game | blocks drawn in code in our own treatment |
| Creatures and people built as boxes with pixel faces; the square-headed figure (Steve, Alex) | the block-world game | organic creatures or another construction (Fork 2) |
| Creeper, Enderman, Ghast, Blaze, Piglin, Warden, Wither, Ender Dragon, Iron Golem, the large-nosed Villager | the block-world game | original creatures and traders (T2) |
| Overworld, Nether, the End; the dark-stone portal frame | the block-world game | surface, caves, the deep; a gate |
| The nine-slot item row, the heart row and drumstick row, the 3x3 crafting grid | the block-world game | our own glyphs and panels (5.4) |
| Tool tiers coloured wood, stone, iron, gold, diamond-cyan, netherite | the block-world game | a rarity and material ladder of our own colours |
| The red striped explosive block with a white label; redstone dust | the block-world game | a charge, a wire |
| Its music (C418, Lena Raine) and the hiss before an explosion | the block-world game | CC0 music and our own synthesized sounds |
| "Vibrant Visuals" and path-traced realistic block lighting as a look | the block-world game, Teardown | stylised light (A to E) |
| Toriyama character designs; the blue smiling drop-shaped slime | Dragon Quest | original designs |
| Studded brick with a brand name on the stud; the minifigure shape | LEGO | unbranded painted cubes and pegs |
| Wall of Flesh, Eye of Cthulhu, Moon Lord, the Guide | Terraria | original bosses and guide |
| The scale with teeth; candles as lives; Leshy; the cabin | Inscryption | our own health glyphs |
| The sword intent icons growing with damage | Slay the Spire | our own intent glyph set |
| The snowflake Counter on cards; Snow | Wildfrost | a countdown of our own drawing |
| Vek; the mechs; Grid Power | Into the Breach | a danger mark of our own drawing |
| Distorted-grid seaside town toy look | Townscaper | our own diorama treatment |
| The hex tile stack with a count | Dorfromantik | our own deck or pile object |
| Sumi-e brush wolf, the celestial brush | Okami | our own ink treatment |
| Ida, the cone-hatted figure, impossible Escher stairs | Monument Valley | original figures and geometry |
| The Great Wave's composition; Red Fuji | Hokusai (public domain, but one famous work) | print technique, not those pictures |
| Gothic scratchy cut-out figures; the brain sanity meter; the dark that kills at night | Don't Starve | our own night rule and look |
| Voxel neon delivery city in the rain | Cloudpunk | a city of our own |
| A glass dome base defended between digs | Dome Keeper | our own base |
