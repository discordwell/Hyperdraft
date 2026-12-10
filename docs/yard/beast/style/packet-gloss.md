# Everybody Back In: the style packet, `gloss`

The kept style of `beast`, picked at stage T6 on 2026-12-10. The art tool reads this file: `pnpm art:catalog --game
beast gloss` takes each prompt block from the first fence under its `###` heading (`yard/tools/art/packets.ts`), and
the game's art tables (`yard/games/beast/art/tables.ts`) say who and what is painted.

## On one page

- **The look.** A flat-colour cartoon with one even ink line of deep bottle green, laid like gloss paint under tube
  light. The Site is bright, cold and washable: pool-tile cyan, institutional green, cream, slate blue. Nothing hides
  in shadow, so the horror is what stands in plain light. The same tile is a studio to the Beast and a morgue to
  everyone else.
- **The clash (LN11).** The Site plays it straight in its colours. The Beast is the one hot thing in it: plum fur, and
  a hot magenta pink that is his alone, on his chalk, his tallies and the tag on every cage he fills.
- **Painted, not built (LN16).** The story puts most of the Beast in his face. A flat line carries a grin, a wince
  and a sulk at any size, and a face of cubes does not. The grounds are drawn in code as flat gloss colour, so painted
  figures and drawn rooms are one finish.
- **Caged, not killed (LN12 (3)).** A beaten thing's `defeat` pose is the thing sat in its cage, with his pink tag
  on it. Nothing in the style shows a death.
- **Where things are.** The pictures: `art-runs/yard-beast/final/gloss/`. The composed screens:
  `art-runs/yard-beast/style/gloss/screens/`. The pose plan: `yard/games/beast/style/poses.json`. The references and
  the lines the art check holds: `docs/yard/beast/style/references.json`.

## 1. The look

One ink line, deep bottle green, the same weight round every shape of every figure. No black: the darkest tone
anywhere is a deep green or a deep night blue. Colour is flat, with one soft step of shade. Light falls from straight
above, flat, bright and cool. Shapes are chunky, silhouettes are big, faces are big.

- **The Site's colours** are the ground's own: pool-tile cyan, institutional green gloss, cream paint and tile,
  slate-blue steel, blue-grey concrete, night blue. Hazard yellow is the Site's too, on the gate's stripes and on
  caution marks, and nowhere large.
- **The Beast's colour** is hot magenta pink. Nobody and nothing else wears it. It is not in the core block: a
  prompt names it only where the picture shows one of his things.
- **His colour grows.** A shut door keeps his chalk. A filled cage keeps its tag on the screen. The top bar counts
  the floor in his marks. So Act 1's first fight is the plainest screen in the game, and the Yard at the end has
  his cages along its fence.
- **The Porter's colour** is a deep blue-violet, and the Yard's sky takes it at the hill's edge: the last act has a
  colour of its own.
- **Comic shots far, dread close** (story 5.2). A card that is funny is seen from across the room. A card that is
  frightening fills its frame.

## 2. The places

Each is one plate, drawn in code (`art-runs/yard-beast/style/gloss/compose/grounds.py`), from the story's own ground
(synthesis 5.2).

| Place | Plate | Ground | Light |
|---|---|---|---|
| Act 1, the Deep Cells | `bg.cells.hall` | Cream paint, green gloss, a pool-tile dado, slate-blue cell doors, blue-grey concrete | White tubes, one dead; a pale green-white glow along the wall's foot; the hall's ends fall to deep green |
| Act 2, the Offices | `bg.offices.filing` | Cream paint over a tiled dado, sage cabinets, a notice board, a grey-blue carpet, paper | Every tube on: the brightest place |
| Act 3, the Yard | `bg.yard.gate` | A night-blue sky going blue-violet at the hill's edge, a hedge and a fence, the gatehouse in the Site's green, wet slate concrete, the gate in hazard stripes | Two white floodlights, each with a pale cyan pool on the concrete |
| Home, his block | `bg.block.home` | His cell's wall with ninety-nine chalk marks, his door with no lock, Cell One in faded lilac with a shadow far too big | Tubes, all on |

**A ground carries no ink line where figures stand.** The ink line belongs to figures, doors and things. A wall meets
its floor by a change of hue and a soft step of value, not by a line. Tile joints are a few steps of luma off the
tile. This is why the fights are calm: the composed fights read 8.0% to 10.8% in the figure band, with the figures
standing in it.

## 3. The cast

The art tables hold each figure's shape, and "Character colours" below holds its colours. Painted in this round:

| Figure | Key | Pictures |
|---|---|---|
| The Beast | `player` | a model sheet; idle, attack (the contact frame), hit, defeat (sat on the floor, sulking) |
| The Porter | `villain` | a model sheet; idle, holding a door |
| A hall moth (Act 1) | `hall_moth` | idle, attack, hit, defeat (in its cage) |
| An office guard (Act 2) | `office_guard` | idle, attack, hit |
| A kennel dog (Act 3) | `kennel_dog` | idle, attack, hit |
| A fence walker (Act 3) | `fence_walker` | idle, attack, hit (draft-1's three pictures, carried) |
| Nan | `trader` | seated in her armchair |

**The Beast.** A mop of plum fur with no neck, no horns and no nose: two small eyes and a grin of square teeth. His
boilersuit is the Site's issue, a deep teal, far too small. The number on its chest is scrubbed over in his chalk, and
his fingertips are pink with it. He looks like no real person and no other work's monster (LN12 (1)).

**One face, one person.** Every pose of the Beast and the Porter is painted from its model sheet, passed by path.
Every other figure's poses are painted from its own idle.

## 4. Drawn in code

Nothing here is generated. The tokens are in `art-runs/yard-beast/style/gloss/compose/kit.py`.

- **Every ground** (section 2), and the run's fire plan: rooms by what the player knows of them (his green for a door
  he shut, with its tally; cream for a door in reach, with what is behind it; white for one he walked past; pale blue
  for one out of reach), and one small red lamp over a worse door.
- **The interface.** It is light and sits on the room's own floor: there is no dark panel under the stage. A plate
  under each figure (its health as a number on its bar, its block, its statuses as chips). An intent over each enemy's
  head, a symbol and a number. The top bar: health, prize money, keepsakes, the act, the floor as door boxes chalked in
  his pink, the deck, the plan.
- **A card.** Its cost, its name, its picture in a two-to-one window, what it does as a glyph and a number, and its
  rarity as a hanging tag with one, two or three punched holes, which reads without colour. A rare card's tag is
  his pink.
- **The glyphs**: a blow, a net, a door, a shield, a cage, a tally, a drop of sweat, an eye, a person, a crate, and the
  top bar's.

The shell draws its own plate and card. These drawings say how they look in this style; the game's skin and client
(T7) make them.

## 5. The cage

- A cage is a flat steel base, a flat steel top and four thick upright bars, with one ink line round every part, and
  his pink paper tag on a string. Never mesh across a figure (story, the Combat screen's mark).
- **A caged figure is one picture:** its `defeat` pose is painted in its cage. The stage already plays a `defeat` pose
  where a figure has one, so the cage needs nothing new from the shell to be seen.
- The art check reads the cage and what is in it as one figure, because it is one picture. The caged moth on the
  composed screens reads a median of 24.5 across its edge at 1024 wide and 40.1 at 2560 wide.
- A cage that drops from above, and a caged figure that stays on the stage after its fight, are the shell's to give
  (ask `T6-cage-stays`): its defeat looks all take the figure away.

## 6. Motion: the pose plan

`yard/games/beast/style/poses.json`, in the art check's shape.

- **Painted for every enemy:** idle, attack, hit, defeat. The defeat is the enemy in its cage.
- **A boss adds** a contact frame.
- **Made in code:** walk, lunge, knock, shake, flinch, bob, recover.
- The Beast's own four are in the art tables: idle, attack (drawn as his contact frame, a cage door slammed), hit,
  and defeat (sat on the floor with his arms folded, for the loss).

## 7. The screens

`art-runs/yard-beast/style/gloss/screens/`, each at 2560 x 1440 and 1024 x 768, with its figure mask in `masks/`
(`compose/screens.py`). Every picture on a screen is a kept final.

1. The Deep Cells fight: the Beast, a hall moth diving, and a hall moth in its cage.
2. The Offices fight: the Beast slamming a cage door, a guard knocked back, a guard ready.
3. The Yard fight: the Beast hit, a fence walker, a kennel dog, and the Porter at the gate.
4. The run: the floor's fire plan.
5. The home: his block, with Nan in front of Cell One.

The layout is this stage's mock. The turn's furniture is the mechanic's (T3) and the client's (T7): the hand of five,
the cost on a card, End turn and the piles are stand-ins, and so is every number.

## 8. Measured

By the art check (`pnpm yard art check`), against `docs/yard/beast/style/references.json`.

| Line | Reading | Held to |
|---|---|---|
| Red plus orange, the cast | 0.0% | at most the references' 12.5% |
| Dominant hue, the cast | cyan 13.4%, then magenta 7.4%, yellow 5.7%, emerald 4.2% | printed |
| Near-black, the cast | 9.1% | printed; the references hold 40.3% |
| Chroma, the cast | 18.2 | inside the references' 8.7 to 26.5 |
| Strong colour, the cast | 39.8% | the floor this style sets: 27.2% |
| The busiest plate's figure band | 3.9% | at most 6.6% |
| Hues a composed screen holds | 4.26 to 5.28 | at least 3.83 |
| A fight's figure band, 2560 wide | 8.0% to 10.3% | at most 10.7% |
| A fight's figure band, 1024 wide | 8.8% to 10.8% | at most 12.1% |
| The weakest figure's outline | median 17.7, 6.0% of its edge under 10 | the line this style sets |

The references are the research's 41. The plates' line, the screens' lines and their widths are the first game's,
carried until the owner accepts a screen of this game. The strong-colour floor and the outline line are this style's
own, set on these pictures, so neither can fail here; they bind the batches that follow.

## 9. The tools

Every picture is made with the art tools in `yard/tools/art`, and no other pipeline is to be written.

- `pnpm art:catalog --game beast gloss` writes the jobs from this packet and the art tables.
- `python3 yard/tools/art/codex_image.py batch <jobs>` paints them, three at a time, one batch at a time.
- `pnpm art:finals --game beast gloss` mattes and sizes them into `final/gloss` with its manifest.
- `pnpm yard art check <folder> --game beast` measures a batch or a folder of screens.
- A figure that comes back wearing a colour its description does not name is painted again from its prompt. It is
  never recoloured in code.
- The grounds, the screens and the references file are made by the scripts in
  `art-runs/yard-beast/style/gloss/compose/` (`grounds.py`, `screens.py`, `refs.mts`), which draw with Pillow and
  measure with the art check's own functions.

## 10. Cost

- **This round:** 24 sessions of the image tool for the kept style. 23 pictures were kept and one was set aside (a
  card that came back with pink tallies; the card closing named his pink then, and no longer does). Six pictures are
  carried from the drafts: the fence walker's three and three keepsakes. No usage limit was met. A session took 35 to
  68 seconds.
- **At the full count** (an estimate; `pnpm art:plan --game beast` counts it once the pool exists): the story's kinds
  give about 24 enemies in four poses, three bosses with a contact frame, about 26 model sheets, the people, about 17
  story pictures, and the cards and keepsakes the pool makes. That is about 250 pictures, near 75 minutes of the
  image tool at three at once, before the redo allowance. Every ground costs nothing from the image plan.

## Belongs to one work

What the look draws near, and how it is held off. The research's list is `docs/yard/beast/research/belongs/`.

| Near | Row | Held off by |
|---|---|---|
| The real man's face, clothes and channel look | `format-2`, `format-17` | The Beast has no human face, skin, hair or beard, and no mark on his clothes; his number is scrubbed out |
| Monsters, Inc.'s Sulley | `comedy-29` (a name row) | No horns, no nose, no spots, no tail; a mop with no neck, in a boilersuit; plum and teal, not blue |
| Fall Guys | `look-2` | No bean figure, no inflatable course; a tiled public building |
| Squid Game's guards and tracksuits | `format-27` | Guards in slate-blue uniform with nets; no masks, no numbered tracksuits, no pink on anyone but him |
| Lobotomy Corporation's cut-away facility | `look-16` | The plan is one floor on paper, light on light, with no neon frames and no hazard panels |
| Five Nights at Freddy's, its feeds and its clock | `look-9`, `look-10`, `comedy-7` | No screen is drawn through a camera; no mascots; no clock |
| Portal's test chambers | `look-17` | Glazed square tile and gloss paint, doors with handles; no white panels, no ovals, no robot |
| Slay the Spire's turn and its Merchant | `comedy-41` | The screens' furniture is a stand-in for T3 and T7; Nan sits in an armchair in a cell |
| A real brick-toy figure | none | The cast is painted, with faces and fur, never built of blocks |

## 11. Decided here

Each with how to overrule it. The report of the style stage's first round gives the evidence.

1. **The style is draft-2's line and bet, on draft-1's bright Site.** To overrule: name another style in
   `yard/games/beast/game.json` and write its packet.
2. **Pink, not lemon, is his colour.** To overrule: change the pink in "Character colours", the art tables and
   `PINK` in `kit.py`.
3. **His suit is the Site's teal.** To overrule: the Beast's line in "Character colours".
4. **The hall moth is cream and lemon.** To overrule: its line in "Character colours".
5. **Hazard yellow is the Site's.** To overrule: `LEMON` in `kit.py` and the moth's line.
6. **Painted cages, one picture a caged figure.** To overrule: `CAGED` in the art tables and `poses.json`.
7. **The Porter's buttons are silver, where the story says brass.** A warm metal came back gold or orange in the
   drafts. To overrule: his line in "Character colours".

## The blocks the catalog reads

### Core block

One for every act. The line and the paint are draft-2's, which made its measured cast. The palette is the kept one:
a bright, cold, washable building. The Beast's pink is not named here, so no other figure's prompt carries the word.

```
Style: a flat-colour cartoon illustration with a clean, even ink line of deep bottle green, the same weight everywhere, round every shape. Colour is laid in flat areas with one soft step of shade, like gloss paint under a strip light: the light falls from straight above, flat, bright and cool white; no texture, no grain, no gradients beyond that one step. Simple, chunky shapes with big readable silhouettes and few details; big expressive faces. The palette is clean, cold and bright, the colours of a washable public building: pool-tile cyan, sea-green teal, institutional green, cream, slate blue and night blue. A figure's own colours are the ones its description names; a colour named neither there nor here stays out of the picture. No orange, no brown, no red, no gold, and no black: the darkest tone is a deep bottle green.
```

### Figure closing (sprites, model sheets, busts)

```
One flat colour on each large part, with one step of shade: fur, feathers and cloth are drawn as a few big shapes, never as many small locks or folds, and no hatching. Mouths, tongues and the insides of ears are a pale mauve-grey.
```

### Card closing (card pictures, story panels)

```
A few large flat shapes. What is funny is seen whole from across the room; what is frightening is seen close. The place takes its colour from its own tile, gloss paint, concrete and sky, under flat bright tube light; where it is dark, the dark is a deep green or a deep night blue. No hot colour is anywhere in the picture unless the scene names it, and then only on the things it names.
```

### Object closing (keepsakes)

```
One flat colour on each large part, with one step of shade, few lines inside a shape and no hatching.
```

### Frame line for relics

```
A single small object for a 2D game, about 60% of the canvas height, centred, in three-quarter view.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, glow, smoke, dust or motion lines.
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
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no numbers, no signs with writing, no signature.
```

## Character colours

Each line is how this style paints a figure, under the game's name for it. The catalog finds a line by that name and
adds it to the figure's description from the art tables. The Beast faces right; every other figure faces left.

- **The Beast**: His fur is deep plum violet with paler mauve tips, drawn as a few heavy locks. His eyes are white with dark green pupils, and his teeth are big, flat, square and white. His palms and the soles of his feet are pale lilac-grey. His boilersuit is the Site's own issue, a deep sea-green teal, with a plain rectangular patch on the chest scrubbed over in hot magenta pink chalk where a number was. A fat stick of hot magenta pink chalk (a cool bluish pink, never red, never coral) is tucked into the fur at the side of his head, and the fingertips of his right hand are dusted with the same pink. The pink is his alone.
- **The Porter**: His long hall porter's coat and his peaked cap are a deep blue-violet, the coat's two rows of small round buttons and the cap's plain badge a pale silver, his narrow cuffs cream. His hair and his small clipped moustache are white. His skin is pale and cool, almost lilac-grey. His shoes are polished slate blue.
- **Hall Moth**: Its fur is cream white. Its wings are a pale lemon yellow (a cool, greenish lemon, never gold, never orange), each forewing with one large round eye-spot of deep slate blue ringed in cream. Its legs, its feathery antennae and its big round glossy eyes are deep slate blue.
- **Office Guard**: His uniform jacket, trousers and round helmet are slate blue, his shoulder flashes, belt and boots pale grey, with nothing written on them. His face is pale. The pole of his catch net is pale grey and its mesh grey-green.
- **Kennel Dog**: Its short smooth coat is pale bone white with slate-grey patches on its back and over one ear. Its eyes are small and pale. Its collar is sage green with a plain round silver tag.
- **Fence Walker**: Its four stilt legs and its hunched body are a wet slate teal, the torn chain-link mesh draped over it a pale cream-grey, and its round flat face-plate a pale cyan with two small dark teal eye dots and no mouth.
- **Nan**: Her wing-backed armchair is faded teal velvet. Her cardigan is a soft lavender grey over a sage-green dress, her stockings thick and cream, her slippers small and grey. Her hair is white, in a neat bun. Her eyes are pale, flat and unblinking behind round spectacles.
