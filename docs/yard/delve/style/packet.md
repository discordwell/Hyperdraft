# The Buried Sun: the style packet (print)

The kept style of `delve` is **print**: the myth told in colour relief prints. It is draft-1 of T6 round 1 (research.md
4.2, direction B), picked by the round's three judges, with grafts from draft-2 and the judges. Round 2 amends it on the
maintainer's rulings (late note LN16): the world is cut and stacked in blocks, each place takes its own hue, every
composed screen is measured, the fight's furniture is a placeholder, and the print is offered at two strengths. Round 3
amends it on round 2's referee and late note LN18: the figures are printed calm (flat inks, from calm model sheets), the
Salt and the Noon Hall fights are under the busyness line, the step further lands on the pictures and the walls, and the
references, the pose plan and the screens are where the harness reads them. Every later art stage reads this packet. Change it here, by amending the packet (DESIGN 2.2, T6's fail edge), and the next job
that carries a block changes with it.

| Part | Where |
|---|---|
| The art run | `art-runs/yard-delve/` (`game.json` `art.run`) |
| The kept style's pictures | `art-runs/yard-delve/final/print/`: draft-1's 28 kept pictures under the catalog's names, eight of them pulled again calm in round 3 (both model sheets, the five idles the screens stand, and Keld: `style/packet/pulls/`, `style/packet/scripts/pull.py`), and the three block grounds (`style/synthesis/scripts/keep.py`) |
| The treatment whole | `docs/yard/delve/style/draft-1.md`, `art-runs/yard-delve/style/draft-1/` |
| The references and anchors | `docs/yard/delve/style/references.json`, named by that path in `yard/games/delve/game.json` (`art.references`): the art check and the gate read it in the lane they run in |
| The pose plan, as data | `yard/games/delve/style/poses.json` (section 8) |
| The game's own dull batch, for the art plant | `art-runs/yard-delve/plants.json` names `style/draft-2/raw` |
| The screens | `art-runs/yard-delve/style/packet/screens/picked/` and `.../further/`, five screens each at 1440x900 and 1024x768, built by `style/packet/scripts/screens.py` from `final/print`, round 3's full-strength pulls and the drawn parts (`style/packet/scripts/kit.py`) |
| The screens the theme stop's page shows | `art-runs/yard-delve/style/print/screens/`: the print as picked, the print one step further, and the tabletop's, five each, each named for what it is (`style/packet/scripts/stop_look.py`) |
| The screens' measures | `style/packet/measure/screens.md` and `screens.json` (`style/packet/scripts/measure_screens.py`, which exits 1 on a fault), beside the first game's accepted screens (`style/packet/measure/anchors.json`) |
| The tests | `style/packet/scripts/test_screens.py` |
| Round 1's screens | `art-runs/yard-delve/style/draft-1/screens/`, and `style/synthesis/screens/fight_fell.rim.*.png`: kept as the record, replaced by round 2's |

## 1. The look

Every picture is a hand-pulled colour relief print, cut in lino and wood: flat inks with carved edges, laid side by
side and overprinted where two meet. A figure is printed calm: one strong ink on each large part, few cut-lines, and no
hatching, grain or small marks inside a shape (round 3; round 1's figures carried the paper's grain and gouge marks, and
a composed fight read busier than any screen the owner accepted). Nothing is shaded and nothing glows. Form is a second, darker ink and a carved cut-line. One deep indigo keyline outlines every figure
and object, so a figure keeps its edge on any ground. There is no black: the dark is deep indigo and violet.

The world is cut and stacked in blocks (LN16 (1)). A block is a carved, inked face seen straight on: a square of flat
ink with its corners cut a little, a keyline, and its material's mark, so slate, salt, gem-rock, ore and lampstone read
at a glance. A dug cell is a block taken out. The home is raised in blocks, and so is anything built in a fight. Only the
world is blocks: creatures and people stay organic single silhouettes.

Each place takes its own hue, and every thing on a screen takes its own strong colour (LN16 (2)). A ground is printed
in calm inks, under the strong-colour line, so the strong colour sits on the things: the cast, the cards, the lights,
the ore in the blocks and the stamps. The Fell is night blue, with the dark at the room's sides in indigo and violet.
The Salt is cyan and sea-green, with lilac for its dark. The Noon Hall is a white noon, gold at the caged sun, and
violet only at its corners, its shadows. A
madder rose is the one warm ink: heather on the Fell's turf, salt-iron in the Salt, an intent's strike, an enemy's
health, the noise below. Soft gold is the sun's: the heart of the splinter, and the caged sun's heart and the ring round
it, never a ground, a costume or a button.

People are plain working folk with full faces. Creatures are big single silhouettes, organic and uneven: a standing
stone that leans like a worn tooth, an eel coiled in an S, a blind mole-thing with a star of feelers. None is built
from boxes.

On screen the same print carries the interface. Each place's ground is a wall of blocks, the fight in a room dug into
it, block by block. Light is a flat shape: rings of ink, never a glow; inside a ring the blocks are printed in the
light's ink. Intents are square stamps, statuses are chips, a card is a printed slip with its rarity cut into its frame,
and the run is a dig grid of blocks beside the well, with Wren's tunnel dug through it.

## 2. The inks

The drawn parts use only these. The hex values are in the style block and in `style/draft-1/scripts/print_kit.py`.

| Ink | Hex | Where |
|---|---|---|
| Deep indigo keyline | `#232B5E` in a prompt; `#2A3468` in code (L* 23.5, over the near-black line) | every outline and carved cut-line |
| Prussian blue | `#1E4D8C` | Wren's cap; the night; card backs; the cost seal |
| Azure | `#3A8FD6` | Wren's jacket; ore veins; the uncommon rule |
| Pale sky blue | `#B9D8EE` | snow and frost light; coins; moonlight, and the rim on a figure past the light |
| Sea-glass green | `#6CCBB0` | the Salt's crusts; health; Keld's shirt; the pail |
| Moss green | `#4FBF7A` | moss-lamps; the sky's curtains |
| Brine cyan | `#3CC6D6` | the brine pools' light |
| Violet | `#6B55B8` | the Roots' gem-rock; Stowe; the rare band |
| Lilac | `#BCA9E3` | the Salt's shadow; Stowe's patches; the unread stamp |
| Flesh tint | `#EBD3C2` | faces and hands only |
| Cool white paper | `#EEF2F4` | the paper under everything; salt; card faces |
| Soft gold | `#E8C35A` | the splinter's heart and the caged sun's, nothing else |

Three cool bands lead the cast almost equally (violet, azure, blue), so the colour that sets one screen apart from
another is in the ground's light and in the drawn parts. Round 2's inks, each with the hue band measure.py puts it in:

| Ink | Hex | Band | Where |
|---|---|---|---|
| Night blue | `#2B3A7A` | blue | the Fell's sky (the same at both strengths) |
| Night violet | `#4A3478` | violet | the Fell's dark where a fight stands in it, and the hill's root round the throat ("deep indigo and violet, never black") |
| Lampstone's ring | `#7FD3A6` | emerald | the rings of a lampstone set down; inside them the blocks print in lampstone's green |
| Sea-green crust | `#3FB88A`, `#86D4B4` | emerald | the old sea's crust, a course through the salt |
| Brine's ring | `#4DBFCF` | cyan | the brine pool's rings; inside them the salt prints in the brine's cyan |
| Madder rose | `#C4527F`, `#E7A9C2` | rose | heather, salt-iron, the strike glyph, an enemy's health bar, the noise below, a fight on the run's map |
| Gem violet | `#7A4FC4` | violet | gem-rock, the Noon Hall's shadows, the rare band. The packet's violet (`#6B55B8`) reads in the blue band. |
| Sun's ring | `#F2DC9A` | orange | the ring round the caged sun's heart, and nothing else |
| Pale crust | L* 90, C* 24, hue 167 | emerald | the Salt's floor course, the old sea's crust at the salt's own value: a second strong ink under the figures, and no new edge |
| Lilac dark | L* 72, C* 24, hue 304 | violet | the Salt's dark, a narrow band at the room's sides: the place's third ink |

The grounds' own inks are calm (CIELAB C* under 20, the two above apart), written as L*, C* and hue for each strength
in `style/packet/scripts/kit.py` (`GROUND_LCH`): slate blue-grey on the Fell, white salt in the Salt, white stone in the
Noon Hall. A block's carved cut is 4 L* under its face, a back wall's joint 4 L* under the wall, and the floor line the
figures stand on 7 L* under the floor's face: each is seen, and each stays under the busyness measure's line (a step of
about 20 in luma). Round 2 ruled the floor line in the keyline across the whole screen, the longest edge in the band the
figures stand in.

## 3. Each place: ground, dark and light

From the story (synthesis 5.2 and 5.3). The grounds go round the wheel: blue, then cyan, then violet.

| Act | Ground | The dark | The light | On the fight screen |
|---|---|---|---|---|
| 1, the Fell | frost-white turf with rose heather, laid over the top course as one band; slate blocks in calm blue-grey; a quartz seam through the roof; bluesilver and lampstone in the blocks | night violet, closing in from the room's sides | the night sky's green curtains and moon; lampstone's green rings round a block of it set down | night blue leads. An arrival past the light is printed in the unread ground's ink with a moonlight rim, its stamp a dashed `?` |
| 2, the Salt | white salt blocks, courses of sea-green crust, the floor's course crusted pale sea-green, salt-iron in madder; a shell carved in the roof | lilac, a narrow band at the room's sides | the brine pool's cyan rings; inside them the salt prints cyan | cyan leads, then lilac and sea-green: the place holds the hue line with the row of cards left out. A drystone wall of salt blocks built in front of Wren stands for the fight |
| 3, the Noon Hall | white stone laid in running bond (a built hall); gem-rock in violet only at the corners, its shadows (four blocks of the top course at each side, two courses under the floor at each side), never down the side walls beside the figures; roots-metal in the gem-rock | none: the glare | the caged sun's white, hung high on two chains, gold at its heart and in a ring round it; lampstone's green rings round a block set down | violet leads the strong colour, on white. No figure casts a shadow, except in lampstone's green (story 5.3); Stowe's stamp is unread in the glare |

There is no flame anywhere: no torch, candle, hearth fire or lamp flame, and no warm-lit window. Wood is grey and
weathered; lit windows are green, by moss-lamps.

## 4. The prompt blocks

A figure's prompt is: the reference sentence (when a sheet or idle is passed), the figure line, the facing and pose,
the appearance block, the style block, the sun line (where the splinter is in it), and the background line. A
picture's prompt is: the subject, the act's block, the style block, the sun line where the sun is in it, the empty
line where no person is named, the card closing for a card, and the framing line. The style block and the figure
closing below are round 3's, word for word what made the two model sheets, the five idles and Keld in `final/print`
(`style/packet/scripts/pull.py`). The other poses, the cards, the keepsakes and the panels were made in round 1 with
the block as it then stood: the same words, with ", with the paper's grain and small gouge marks showing through them"
after "as an old hand-pulled print's are" and " with a faint grain" after "(#EEF2F4)", and no closing. Batch 1 pulls
every picture with the blocks below. Two blocks are marked **new**: no picture has tested them yet.

**Style block (every picture)**

> Style: a hand-pulled colour relief print from an old book of mountain myths, cut in linoleum and wood and printed in a few transparent inks on cool white paper. Flat areas of ink with crisp carved edges, overprinted where two inks meet; the inks are soft and a little chalky, as an old hand-pulled print's are. No gradients, no airbrush, no glow, no cast light and no rendered shading. Form is shown only by a second, darker ink and by bold carved cut-lines. One deep indigo keyline (#232B5E), carved slightly uneven, outlines every figure and object; nothing is printed in black. The inks: Prussian blue (#1E4D8C), azure (#3A8FD6), pale sky blue (#B9D8EE), sea-glass green (#6CCBB0), moss green (#4FBF7A), brine cyan (#3CC6D6), violet (#6B55B8), lilac (#BCA9E3), and a pale warm flesh tint (#EBD3C2) for faces and hands, on cool white paper (#EEF2F4). Bold simple silhouettes, large flat shapes, little interior detail, calm and clear.

**Figure closing (every figure and model sheet, straight after the style block)**

> One strong ink on each large part, small parts plain: few cut-lines, no hatching and no small marks inside a shape.

**The style block one step further (section 13)**: the same block, with "the inks are soft and a little chalky, as an
old hand-pulled print's are" replaced by:

> the inks are printed solid and at their full strength, each a clear strong colour

**Sun line**

> The splinter of the sun is pure white with a tiny touch of soft gold (#E8C35A) at its heart, kept small, with no rays and no glow around it.

**Act 1 block**

> The Fell at night: frost-white turf over blue-grey slate, seams of white quartz, a deep Prussian-blue night sky with green curtains of light at its edge and a pale moon. The dark is printed in deep indigo and violet, never black.

**Act 2 block**

> The Salt, the floor of a sea that dried long ago, deep underground: white salt, sea-glass green brine crusts, lilac shadows, and pools of brine that glow a cold cyan.

**Act 3 block**

> The Roots, the first floor of the world, deep underground: violet and indigo gem-rock veined with pale metals, lit by a white noon that falls from everywhere at once, so nothing casts a shadow; crystal breaks the white into violet and green. There are no tree roots: the Roots are stone.

**Figure line**

> A single full-length figure for a 2D game, about 70% of the canvas height, centred, with clear space all round.

**Reference sentence (a pose made with a model sheet)**

> The reference image is a character model sheet showing one <girl | old man | woman | man> from the front, in three-quarter view and in profile. Draw that same character, matching the face, hair, clothes, props, colours and proportions exactly. This is a new image, not an edit of the reference.

**Reference sentence (a model sheet cut again from a sheet)**

> The reference image is a character model sheet of one <girl | old man | woman | man>. Draw that same character again as a new model sheet, matching the face, hair, clothes, props, colours and proportions exactly, and print it plainer than the reference: flat inks, with no hatching, no grain and no small marks inside a shape. This is a new image, not an edit of the reference.

**Facing, for a pose that faces left and passes a sheet** (a sheet's profile faces right, and the tool copies it: both
first pulls of Stowe faced right)

> Facing LEFT: he looks toward the left edge of the picture, his beard and the toes of his boots pointing left, his tied-back hair behind him to the right.

**Reference sentence (a creature pose made with its idle)**

> The reference image shows one <creature>. Draw that same creature, matching its shape, proportions, markings and colours exactly, in a new pose. This is a new image, not an edit of the reference.

**Sprite background line**

> Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.

**Object background line (keepsakes)**

> Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow.

**Model-sheet background line**

> Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.

**Empty line (every picture that names no person; draft-1's two redos used it and held)**

> No person is seen anywhere.

**Card closing (new: every card picture)**

> One subject seen close, in a few large flat shapes: one strong ink on each large part, small parts plain, few cut-lines and no hatching inside a shape.

**Framing line (cards, the intro, panels)**

> The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.

**Appearance: Wren**

> Wren, a girl of seventeen, a digger's daughter: slim and quick, with a round face, straight dark brows, a small determined mouth and dark brown hair cut short at the jaw under a close-fitting knitted cap of Prussian blue with a pale sky-blue band. She wears a hip-length padded wool jacket of faded, chalky azure with a high collar and a row of bone toggles, a long frost-white scarf wound once round her neck with its end thrown over her LEFT shoulder, dark slate-blue breeches, thick lilac-grey stockings and laced boots. A belt with a small pale grey canvas pouch on her RIGHT hip. In her RIGHT hand a short digging pick with a pale ash handle and a steel-blue head. On a cord round her neck hangs a little iron cage the size of a walnut holding the splinter of the sun, a white sliver of light.

**Appearance: Aldous Stowe**

> Aldous Stowe, a man of seventy, the old master digger: tall, broad-shouldered and a little stooped, with a long gentle face, deep-set pale eyes under heavy white brows, a short white beard and long white hair tied back. He wears a long digger's coat of dusky grey-violet wool down to his shins, patched at both elbows in lilac, over a lilac waistcoat, a wide belt hung with small chisels, and tall slate-blue boots. His LEFT hand is wrapped in a pale bandage where the splinter burned it, and holds by its handle a lidded tin pail with white daylight showing round the rim of its lid. His RIGHT hand holds a long-handled master's pick, its head worn bright.

**Appearance: Agnes Keld** (the tongs' last clause held in round 3: the kept picture holds tongs)

> Agnes Keld, the smith, a woman of fifty: short, very broad and strong, with cropped grey hair, a strong jaw, a broken nose and forearms like a digger's. She wears a heavy slate-blue leather apron over a sea-glass green work shirt with the sleeves rolled to the elbow, thick gauntlets tucked into her belt, and heavy boots. In her RIGHT hand she holds a long pair of forge tongs resting on her shoulder: two long iron arms hinged near their jaws, never a spanner or a wrench; her LEFT hand is on her hip.

**Appearance: a risen stone (Act 1)**

> A risen stone: one of the ridge's standing stones, a night thing that every dawn once turned to stone, now walking. A tall, tapering, lopsided standing stone of blue-grey slate about twice a man's height, rounded and worn at the top like an old tooth, leaning forward, with frost-white rime and pale green lichen in patches and a narrow seam of white quartz running down its face. Near the top, two small round hollows for eyes and a long crack for a mouth. Two long thin arms of the same stone hang almost to the ground and end in broad flat hands. Its base is split into two short stumps of rock that it shuffles on. A bold flat organic silhouette, uneven and weathered.

**Appearance: a salt-eel (Act 2)**

> A salt-eel: a long eel of a sea that dried before the first hill rose, white as salt and as thick as a man's waist, its body raised in a loose S-curve with its tail coiled beneath it. A blunt rounded head with a wide underslung mouth of fine pale teeth and small milky eyes, a frill of translucent sea-glass green fin along its back, crusts of salt crystal flaking off its skin with lilac shadows, and a faintly cyan belly. A bold flat organic silhouette.

**Appearance: one of the heat-hungry (Act 3)**

> One of the heat-hungry: a blind crawling thing of the world's first floor, as big as a bear, long and low like a giant mole crossed with a salamander. Soft pale violet skin; a broad eyeless head whose snout ends in a star of pale pink-lilac feelers, always sniffing; huge spade-like front claws; a short thick tail; its back ridged with a crust of violet and indigo gem-rock veined with thin lines of pale metal. A bold flat organic silhouette.

**Words no prompt carries.** blocky, voxel, cube, pixel, lego, and the founder's name. A prompt names no flame, torch
or candle. A creature is described by its silhouette and a few large parts, never by its construction. The job
writer's lint fails on the listed words before a batch runs (`style/packet/scripts/pull.py --check` fails on
all of them, and on torch, flame and candle; batch 1's job writer keeps that lint).

## 5. One face a person

Each person has a model sheet, made first, and every pose passes it by path with the appearance block (PROBE.md's
recipe). A sheet carries its finish into every pose. Pulled from round 1's hatched sheets with the calm block, Wren read
no calmer (46.3% edges inside the figure against 46.1%) and Stowe little (45.0% against 49.8%); pulled with no sheet they
read 34.6% and 36.6%, with other faces. So round 3 cut both sheets again, calm, from the kept sheets (the same faces,
flat inks), and the idles pulled from those read 37.2% and 39.1%. The calm sheets are the kept sheets
(`final/print/sheet.player.png`, `sheet.villain.png`); every new person's sheet is made with the figure closing. Old men drift to Stowe's face: Amos and the Great Tor both came out bearded like him. Their sheets set them
apart:

- **Stowe** alone has a white beard and long white hair tied back.
- **Amos Brack**, the winder: no beard, a thick dark-grey moustache only, a flat cloth cap, a heavy rope over one shoulder.
- **The Great Tor**: a crag for a face, brows and jaw of broken slate; no beard and no hair.

A creature needs no sheet: its idle is its reference. Facing is painted, never mirrored: Wren faces right, enemies
face left. A figure painted facing the wrong way is redone.

## 6. Drawn in code, not generated

Grounds, terrain, item icons, frames, intent stamps, status chips and the run are drawn in code (LN9, LN15). Only
what has a face, and the story's pictures, are generated.

- **Blocks.** A block is drawn face on, never as a cube's top and two sides: a square of flat ink, corners cut a
  little, a keyline, printed a hair off it. Its material reads by its mark: slate a single gouge along the bedding;
  bluesilver two azure lenses with a pale sky edge (rime on the metal); lampstone pale green-white with three carved rays
  and a moss heart; salt one crystal cut; crust a sea-green course through the block's lower third; salt-iron a madder
  lens; gem-rock violet, a lilac facet on one block in five; roots-metal a vein of the noon's white through dark
  gem-rock. What can be dug for keeps its keyline in a calm ground, so it reads at a glance. Nothing here is the
  founder's: no 16-pixel texture, no green cap on a block (turf is one band laid over the courses), no crack overlay, no
  black outline on an aimed block, no cyan gem tier.
- **Grounds.** A fight's ground is a field of blocks: solid courses above and below, a room dug out of them block by
  block (a stepped roof), and the room's back wall the same grid one step back and darker. Each light is printed by
  printing the whole field in that light and keeping it where the light falls, as a relief print keeps a light where the
  dark block was cut away: the place's own light everywhere, its dark at the room's sides, a light set down as two rings.
  The Noon Hall's back wall is laid in running bond, a hall that was built; the Fell and the Salt keep the dig grid.
  The floor line is a carved cut in the floor's own ink, not a keyline. Nothing stands in the band the figures stand in
  but the figures, what a fight built, the light, and the bars, chips and stamps.
- **Built in a fight.** Stacked blocks: a drystone wall is salt or slate blocks laid without mortar; lampstone set down
  is a block of it on the floor, its rings printed round it; a prop is a slate block on a slate post.
- **The ladder reads by the block**: bluesilver (azure lens in slate), salt-iron (madder lens in salt), roots-metal
  (white vein in gem-rock). The home shows the three on a shelf by the forge.
- **Light** is a flat shape, never a glow: rings of ink on the floor around a lampstone, the brine's cyan rings, the
  sky's curtains as bands. A light that grows draws a bigger ring, so the ring can carry a number if T3 makes light
  countable.
- **The intro's light.** The splinter stays small and white (story 5.3). Its light leads the frame as large flat rings
  of white and pale sky drawn over the picture, not as a bigger splinter and not as gold.
- **A figure past the light** is printed in the unread ground's ink (`g_fell_dark_b`) with a moonlight rim: its outer
  3 px (at 1440x900, scaled with the screen) in pale sky blue. That keeps its outline on the dark (section 9).
- **Item icons**: health a sea-glass drop (not a heart), bread, bluesilver ore as a rounded nugget with blue veins
  (an item is never a faceted cube; the block it is dug from is the block), coin (silver, holed), slate, lampstone, the
  splinter. No tool head is drawn cyan.
- **Intent stamps**: a square stamp with a glyph and a number (strike, guard, rise, rime). The strike's head is printed
  in the madder rose. An unread intent is a dashed stamp holding `?`: what stands past the light on the Fell, and anything
  in the Noon Hall's glare.
- **Health bars**: Wren's fills sea-glass, an enemy's madder rose, Stowe's gem violet: whose health a bar is reads at a
  glance. Her health is one number on a screen, on the top bar and under her (`screens.WREN_HP`).
- **Status chips**: a glyph and a numeral, under the owner's health bar. A status always shows its count as a numeral.
- **Card frames and rarity**: common is one indigo keyline and a hollow seal; uncommon adds an azure rule inside the
  keyline and a half-filled seal; rare a violet band with four morning-star corners and a full seal with a star.
  Rarity reads by shape as well as ink. A card with no picture shows its glyph on a slate window. No cost seal is drawn
  (section 7).
- **The run**: direction E's cross-section of the act's layer, as a dig grid of blocks. The well bored down the left
  with the Hanging House on its chain; Wren's tunnel is blocks taken out; her lampstone's light shows the blocks round
  the tunnel in their own colours (bluesilver, lampstone) and what each cell holds (a fight as a rose stamp, a person, a
  cave, a cairn); the rest of the layer is unread, printed in the dark's calm ink with its keylines only. Depth marks,
  the noise as rose rings under the deepest dug cells, and the hill's root round the throat in the night's violet.
- **The Hanging House**: raised in blocks. Side walls a block thick, two floors of slate slabs, a back wall of pale
  stone in running bond, a slate roof, the chain and Amos's bell under the eave. The bunk under a madder quilt, Keld's
  forge built of slate blocks on the splinter's white heat, Tansy's counter of salt blocks, the lampstone lantern hung
  under the floor (Act 1's raised thing) with its green rings down the shaft, and dashed lilac places for what is not
  raised yet.
- **Sound, not a drawing**: Amos's bell (one to pull up, three to let down) is the cue for going down and coming home.
  No bell is drawn on a post beside a fight.

## 7. The screens

Five screens, each at 1440x900 and 1024x768 and at both strengths (section 13), built from `final/print` and the
drawn parts by `style/packet/scripts/screens.py`: a fight in each act's place, the run's cross-section, and the home.
A fight's stage (its blocks, figures and lights) scales with the screen as its furniture does, so a 4:3 screen shows the
same fight with more ground above and below it; round 2 scaled the stage by the height alone, and three figures crowded
the Noon Hall at 1024x768. The theme stop's page shows the 1440x900 screens from
`art-runs/yard-delve/style/print/screens/`, with the tabletop's five beside them.

**The fight's furniture is a placeholder (LN16 (4)).** The turn is not designed: T3 decides it, and may want places on
a bench. The row along the bottom shows five card faces laid flat (one of each rarity, one with no picture) as specimens
of the frame. No energy, no cost seal, no draw or discard pile and no End turn is drawn, and each screen's caption says
so. The row's top sits just under the band the figures stand in, and every fight is also measured with the row left
out (section 9). A fight uses 12 or 13 words at rest.

**Staging is not part of the style.** The screens stand Wren on the left and the enemies on the right because that is
the client's row today. Research lists that screen (hero left, enemies right, the hand along the bottom, End Turn at
the bottom right) as the reference game's (research.md, "Belongs to one game"), and fork K29 is T3's. The cards along
the bottom, the hand of five and the piles are the reference game's turn too, so they are placeholders of the same
kind. The stamps,
chips, bars and the rim work in any staging, so T3 may stand the fight another way (in depth, as draft-2 proposed, or
across the room's floor) without a change here.

## 8. Motion

The poses are planned from the start. Every figure that fights has idle, attack and hit painted; a figure with a tool
or weapon also has a painted contact frame. Everything else is code, on the stage's own channels (breath scale, lean,
lunge, flash toward a colour).

| Move | Who | Painted or code | What |
|---|---|---|---|
| idle | everyone | painted | a calm, readable stance; code adds the breath, each figure on its own phase |
| attack, wind-up | anyone with a tool or weapon (Wren, Stowe, the Noonmen, Maren) | painted | the weapon raised, shown during the anticipation |
| attack, contact | the same | painted | the blow landing, shown on the cue that shows the damage |
| attack | creatures whose blow is the body (risen stones, salt-eels, the heat-hungry) | painted, as the contact frame | the slam, the lunge, the claw at the moment it lands; the anticipation is code (a lean back of 4 to 6 degrees, a squash), and the lunge carries the beat where the painted pose is weak |
| hit | everyone | painted | knocked back, guard up, eyes shut; code adds a recoil and a flash toward pale sky, never a red tint |
| recover | everyone | code | an ease from the hit painting back to idle in about 220 ms |
| defeat | people | code | the print lifts: two tinted copies of the figure slip 6 px apart, out of register, and fade to paper over about 500 ms |
| defeat | risen stones and the Great Tor | code | stone again, the story's own death: the inks go to slate grey and a carved crack crosses them; the figure stays standing |

**The plan as data** is `yard/games/delve/style/poses.json`, which the art check's coverage reads: every enemy is
painted in idle, attack and hit; the villain adds a painted contact frame; recover and defeat are code. The content has
no enemy but the scaffold's yet. When A3 names the others who carry a tool or weapon (the Noonmen, Maren), it adds each
id under `enemies` with `contact`. Wren is not an enemy: her contact frame is kept in `final/print` and asked for by
this section.

No figure tips onto its side or puffs into smoke, and no struck figure is tinted red. Weight classes, so no two move
alike: small (salt-eels, knockers), medium (Wren and the people), heavy (risen stones, the heat-hungry, the
shell-beast), boss (the Great Tor, Maren, Stowe).

## 9. The gate, and what the kept style reads

The stage's checks (`art.hue-spread`, `art.vibrancy-and-busyness`) read `final/print` against the game's own
references, `docs/yard/delve/style/references.json`, which `game.json` names by path (`art.references`). Round 2's gate
failed vibrancy with "no picked style": the manifest then named a bare file in the harness's folder, which holds the
research's measures and no pick. That was a fault of the reference's name, and no picture was redrawn for it. The file
is written by `style/synthesis/scripts/refs.mts` with the art check's own functions:

- **The references** are direction B's 23 pictures (Monument Valley, Okami HD, Hokusai prints, Hiroshige prints), one
  entry a picture, as T1 measured them by the same `measure.py`. This is the first game's recording: the named
  style's own pictures, one entry each.
- **The picked style** is `final/print`'s cast: two model sheets, eighteen figures and the bystander. Its floor of
  strong colour is its own mean less two standard errors, recorded again in round 3 on the cast as it now stands.
- **The busyness anchor** is the first game's accepted plates, the owner's only verdict on busy, until the owner
  accepts a screen of delve's.
- **The discarded palettes** are the first game's two, the owner's verdict on orange.

`pnpm yard art check art-runs/yard-delve/final/print --game delve --parts hue,vibrancy,busyness` gives:

| Part | Reading | Held to | |
|---|---|---|---|
| Hue spread | red plus orange 1.3% of the cast's pixels; dominant violet (23.5%), azure 22.7%, blue 16.8% | the references' 14.2% | pass |
| Vibrancy | chroma 29.2; strong colour 70.9% | the references' 11.7 to 33.7; the picked floor 65.7% | pass |
| Busyness | the busiest plate's figure band 2.9% (the Fell's block ground) | the accepted screens' 6.55% | pass |

Beside the discarded palettes: 1.3% against B-orange's 62.3% and C's 24.1%. Near-black is 11.1% of the cast, the
keylines. Round 1's cast read chroma 28.3 and strong colour 72.2%, with a floor of 66.7%; the cast as it now stands
clears that floor too.

**Two treatments were made, and both are cool.** Draft-1's cast reads violet 23.5%, azure 22.7% and blue 16.8%: a
cool lead shared three ways. Draft-2's cast is blue as made and azure as graded. They share one hue family. The third
treatment, meant to differ in dominant hue and in light, was never made (its seat ended before its tool ran), and by the
maintainer's ruling it is not made now (LN16 (5)). In its place the print is offered at two strengths (section 13).

**The composed screens (LN16 (2), (3)).** The owner judges composed screens, so each is measured whole with
measure.py's own measure (`style/packet/scripts/measure_screens.py`), beside the first game's accepted screens: B
cleared's three composed fights, of which the owner said "that's fine". The lines:

- **Hues.** Every screen holds at least 3.83 hues (the exponent of the entropy of the saturated pixels' hue bands; the
  accepted screens hold 3.83 to 5.74), and every fight holds them with the placeholder row of cards left out.
- **Busy.** A fight's figure band is at most as busy as the busiest accepted screen read at the same width. The measure
  scales every screen up to 1920x1080, and that fattens its edges: the accepted screens, which are 1920 wide, read at
  most 10.5% edges as they are, 11.2% resized to 1440 wide and 12.1% resized to 1024 wide. Round 2 held screens 1440 and
  1024 wide to 10.5%. Each fight is also composed at 1920x1200, the measure's own width, and held to 10.5%.
- **Orange.** No screen is led by red plus orange.

| Screen | as picked, 1440x900 | as picked, 1024x768 | further, 1440x900 | further, 1024x768 |
|---|---|---|---|---|
| Fell fight | 4.46 hues, blue; 8.4% | 4.39, blue; 9.5% | 4.36, blue; 8.7% | 4.13, blue; 9.6% |
| Salt fight | 4.77, cyan; 9.3% | 4.70, cyan; 10.6% | 4.45, cyan; 9.6% | 4.44, cyan; 11.1% |
| Noon Hall fight | 4.66, violet; 10.4% | 4.63, violet; 11.6% | 4.99, violet; 10.5% | 4.96, violet; 11.6% |
| The run | 4.56, blue | 4.50, blue | 4.87, blue | 4.76, blue |
| The home | 4.04, azure | 4.23, azure | 4.10, azure | 4.31, azure |

| Fight | hues with the row left out (1440x900, 1024x768) | figure band composed at 1920x1200 |
|---|---|---|
| Fell, as picked | 4.39, 4.30 | 7.7% |
| Salt, as picked | 4.28, 4.26 | 8.2% |
| Noon Hall, as picked | 4.15, 4.15 | 9.1% |
| Fell, further | 4.28, 4.02 | 7.9% |
| Salt, further | 3.93, 3.97 | 8.5% |
| Noon Hall, further | 4.44, 4.43 | 9.3% |

Every screen is on the right side of every line, and `measure_screens.py` exits 0. Red plus orange is at most 0.2% of
any screen. The three places differ in dominant hue: blue, cyan, violet. What brought the Salt and the Noon Hall
under the busy line, in order of weight:

1. **The figures, printed calm.** The edge share inside a figure fell: the salt-eel 37.2% to 26.2%, the heat-hungry
   25.8% to 15.1%, the risen stone 33.9% to 25.0%, Wren 46.1% to 37.2%, Stowe 49.8% to 39.1%, Keld 39.3% to 26.6%
   (`style/packet/pulls/measure.json`). The grain-and-gouge clause carried it in creatures, the hatched model sheet in
   people (section 5).
2. **The floor line** as a carved cut, not a keyline: 0.8 points of the Salt's band and 1.1 of the Noon Hall's at
   1440x900 (the Fell's floor is a step of value already).
3. **The Noon Hall's corners.** Gem-rock no longer runs down the side walls beside the figures, and no crystal stands at
   the wall's foot: about 1.1 points at 1024x768.
4. **The stage scaled with the screen** at 4:3, and the row's top set under the band.

The screens' own chroma is 10.5 to 27.9 and their strong colour 12% to 57%, against the accepted screens' 40 to 41 and
39% to 45%: the grounds are calm, so strong colour sits on the things (round 2's referee, reading R2; section 13 says
how far the step further goes and where it stops).

**Outlines.** Every lit figure keeps its outline on its block ground: at most 3.2% of a screen's edge samples are lost
(draft-1's measure, under dE 10; the home at 1024x768), and at most 2.3% on a fight. The figure past the light, printed
in the unread ground's ink with the moonlight rim, loses 0.3% at most.

**Where batch 1 can fail.** The floor is set on 20 pictures. Wren's own pictures read 55% to 66% strong colour, under
it; the creatures read 58% to 92%. A batch that holds more people than creatures can fall under the floor with no
change in the look. Keep batch 1's people and creatures in about the style batch's mix, and record the floor again on
batch 1's cast with `refs.mts`. At the top, the calm heat-hungry reads chroma 37.3 and the full-strength one 41.0. If a
batch drifts over 33.7, give the brightest creatures more paper inside the figure and fewer, fuller inks (the salt-eel
reads 20 to 23 with about a third of it paper, and still reads vivid), before any ink is softened. `final/print` holds
two finishes until batch 1: the eight pictures round 3 pulled are calm, and the other poses, the cards, the keepsakes
and the panels are round 1's.

## 10. The tools, and what they did badly

Every picture is made through `yard/tools/art/codex_image.py` (`gen`, or `batch` at `-j 3`), on the owner's own login,
and matted with its `matte`. Check `pgrep` before every batch; the tool is shared. Never `codex login` or `logout`,
never `sr`. A usage limit or a missing image tool is reported, not looped on. Every picture is measured with
`yard/tools/art/check/measure.py` and judged with `pnpm yard art check`. No new pipeline: a script that writes jobs or
composes screens calls these tools and changes no pixel of a generated picture. (`pnpm art:finals` reads the first
game's catalog today, so delve's finals are copied by `keep.py` until it reads a game's own table: ask
`T6-finals`.)

What the image tool does badly, and the standing fix:

1. **It adds people nobody asked for.** The empty line in every picture that names no person.
2. **Its inks run hotter than the references.** The style block's "soft and a little chalky" sentence holds the cast
   inside the band. Cards run 32 to 42 and the band does not hold them; the card closing aims to flatten them.
3. **It reads names literally.** "The Roots" grew tree roots and "an edge" a sword. Name what a thing is ("a mason's
   chisel"), and say what it is not.
4. **Warm wood creeps back.** Name grey weathered wood and green-lit windows.
5. **It swaps a prop.** Keld's tongs became a spanner; her block now says what tongs are, and round 3's pull holds
   tongs.
6. **Old men converge on Stowe's face** (section 5).
7. **A soft halo in the alpha**, about 3 px. `matte` drops the alpha under 16; no figure shows a glow on any ground.
8. **Lichen in stepped blobs** on the risen stone, which could read as one game's square pixels. Look for it in every
   creature with patches.
9. **Card pictures are dense with cut-lines** (42% to 46% edge share at 300 px). The card closing, and the lampstone
   card as the measure.
10. **A model sheet carries its finish into every pose.** A hatched sheet gives hatched poses whatever the style block
    says. Make every sheet with the figure closing, and cut an old one again from itself (section 4).
11. **A pose copies the sheet's profile.** The sheet's profile faces right, so a figure that must face left takes the
    facing sentence of section 4. Stowe's first two pulls from his sheet faced right and were pulled again; they are in
    `style/packet/pulls/raw/rejected/`.
12. **Full-strength inks drift warm in small parts.** The full-strength risen stone's quartz seam came out cream, and
    the heat-hungry's claws a pale gold (red plus orange 4.8% of that figure). Name such parts white in batch 1's
    blocks if the step further is picked.

## 11. Cost at the full count

From draft-1's count, with the story's enemies and people and guesses for A3's cards and keepsakes. Every place, the
run, the home, frames, icons, stamps and chips are code and cost no call.

| Kind | How many | Calls each | Calls |
|---|---|---|---|
| Creature enemies | about 13 | 3 (idle, attack as contact, hit; the idle is the reference) | about 39 |
| Enemies with a tool or weapon | about 8 | 5 (sheet, idle, wind-up, contact, hit) | about 40 |
| Wren | 1 | 6 (the five, and a guard pose) | 6 |
| People who do not fight (Amos, Hester, Keld, Marl, Tansy, Pip, a knocker) | 7 | 3 (sheet, idle, bust) | 21 |
| Cards | about 80, until A3 | 1 | 80 |
| Keepsakes | about 30, until A3 | 1 | 30 |
| Panels (the intro, the call, four seams, the ending's fixed panels) | about 35 | 1 | 35 |
| Pool pieces with no fight | about 12 | 1 | 12 |
| Total | | | about 263; about 300 at draft-1's redo rate (15%) |

At about 20 s a picture three at a time, that is about 100 minutes of the tool and about 1.5 GB of raw and matted
pictures.

## 12. Names

Every name drawn or written on these screens is the story's or a plain word: the Fell, Wintergill, the Salt, the Noon
Hall, the Roots, the Hanging House, the throat, Wren, Stowe, Keld, Amos, lampstone, bluesilver, risen stone, salt-eel,
heat-hungry, moss-lamp, the Shell's pearl, Slate Prop, Salt Wall, Roots Edge, Rest, Trade, Forge, Raise, Dig,
Go home, heather, salt-iron, roots-metal, drystone wall. Each was checked against research.md's "Belongs to one game":
none is there. Nothing on its list is drawn: no square sun or moon, no anvil, no hotbar, no heart row, no grey bevelled
slot, no grass-block top, no 16-pixel texture, no top-plus-two-sides cube, no ten-step crack, no black outline on an
aimed block, no cyan tool head or gem tier, no figure built from boxes, no red hit tint, no tip-over death.

## 13. Two strengths

The owner loved B's vibrancy, and both treatments made in round 1 are cool. In place of a third treatment, the print
is shown at two strengths, as composed screens (LN16 (5)):

- **As picked** (`style/packet/screens/picked/`): the packet's inks, the kept figures, calm grounds.
- **One step further in colour** (`style/packet/screens/further/`). Round 2 moved only the drawn things, and the step
  could not be told from the pick (its referee, F3). Now it moves three things. The figures are pulled again in
  full-strength inks (`style/packet/pulls/sprites/*.idle.full.png`: the style block one step further, section 4). Each
  place's back wall and its dark are printed in the place's own strong ink (the Fell's wall night blue at C* 40, the
  Salt's lit wall and lilac dark fuller, the Noon Hall's lampstone light fuller). And, as in round 2, every coloured ink
  of the drawn parts is at 1.4 times its CIELAB chroma (a light set down at 1.16 times), with the intent stamps filled
  in rose.

How far the step goes, as picked to further at 1440x900: the Fell's mean colour difference is 6.7 dE with 22% of the
screen moved by more than 10 (round 2: 0.6 to 2.5, and 2% to 9%); the Salt 6.6 and 10%; the Noon Hall 4.2 and 11%. Screen
chroma rises 23.1 to 27.8, 15.6 to 19.9 and 11.8 to 14.1, and strong colour 40% to 57%, 33% to 41% and 20% to 23%.

Where it stops. The run and the home barely move (0.9 and 1.0 dE). Their screens are nearly all ground, and a ground
printed strong in one ink takes the screen under the hue line: with the Fell's courses at C* 24 the run holds 2.6 hues
and the home 1.8, against the line of 3.83. So the solid courses stay calm at both strengths, and the step lands on the
fights. The people move least: the calm sheet fixes their inks (Wren's chroma 29.2 as picked, 29.6 further).

If the owner picks the step further, batch 1 uses the further style block for every picture, and its cast is held to
the vibrancy band's top (33.7) before any ink is softened again.
