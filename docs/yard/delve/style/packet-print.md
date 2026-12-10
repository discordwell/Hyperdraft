# The Buried Sun: the print's prompt packet

The kept style of `delve` is `print` (`yard/games/delve/game.json`, `art.style`). This file is its packet in the one
format (`yard/tools/art/packets.ts`): the art catalog finds it by that name and reads each prompt block from the fence
under its `###` heading, so an edit to a block changes every prompt that carries it. Its words are `packet.md`'s, the
style stage's packet, which stays as the record of the look: the inks, each place's ground, dark and light, what is
drawn in code, the screens, motion, the gate's readings, the tool's faults, cost and names. Where the two differ, this
file is the prompt of record.

The print paints no places: every ground is drawn in code (`packet.md` section 6). So this packet has no stage line and
no picture closing, and the catalog refuses a place's plate, naming what is missing.

## What a prompt holds, in order

These are the orders that made the kept pictures in `art-runs/yard-delve/final/print` (`packet.md` section 4).

- **A creature's pose.** No model sheet: its idle is the reference of every other pose. The creature reference
  sentence (not on the idle), the figure line, `Facing left.` and the pose, the creature's line under Character
  colours, the core block, the figure closing, the sprite background line.
- **A person's pose.** The person reference sentence (the model sheet passed by path), the figure line, the facing and
  the pose (the facing sentence when the pose faces left), the person's line, the core block, the figure closing, the
  sun line where the splinter is in it, the sprite background line.
- **A model sheet.** The person's line, the core block, the figure closing, the model-sheet background line. A sheet
  cut again from an older sheet opens with the sheet reference sentence.
- **A card or a story panel.** The subject, then its act's block, the sun line where the sun is in it and the empty
  line where no person is named (the three go in the card's brief or the panel's scene), the core block, the card
  closing, the no-text line.
- **A keepsake.** The frame line for relics, `Object:` and its brief, the core block, the object closing, the object
  background line.

A figure carries no act's block: the act's sky and ground would come into a sprite. The catalog's own figure frame and
reference sentences (`yard/tools/art/people.ts`) are not the print's. The kept cast was made with the print's, below,
and so is the Starving Wolf (`art-runs/yard-delve/jobs/wolf.mts`).

## The blocks the catalog reads

### Core block

The style block, round 3's, word for word what made the calm finals (`style/packet/scripts/pull.py`). One for every act.

```
Style: a hand-pulled colour relief print from an old book of mountain myths, cut in linoleum and wood and printed in a few transparent inks on cool white paper. Flat areas of ink with crisp carved edges, overprinted where two inks meet; the inks are soft and a little chalky, as an old hand-pulled print's are. No gradients, no airbrush, no glow, no cast light and no rendered shading. Form is shown only by a second, darker ink and by bold carved cut-lines. One deep indigo keyline (#232B5E), carved slightly uneven, outlines every figure and object; nothing is printed in black. The inks: Prussian blue (#1E4D8C), azure (#3A8FD6), pale sky blue (#B9D8EE), sea-glass green (#6CCBB0), moss green (#4FBF7A), brine cyan (#3CC6D6), violet (#6B55B8), lilac (#BCA9E3), and a pale warm flesh tint (#EBD3C2) for faces and hands, on cool white paper (#EEF2F4). Bold simple silhouettes, large flat shapes, little interior detail, calm and clear.
```

### Figure closing (sprites, model sheets, busts)

```
One strong ink on each large part, small parts plain: few cut-lines, no hatching and no small marks inside a shape.
```

### Card closing (card pictures, story panels)

New in `packet.md`: no picture has tested it yet.

```
One subject seen close, in a few large flat shapes: one strong ink on each large part, small parts plain, few cut-lines and no hatching inside a shape.
```

### Object closing (keepsakes)

New: the figure closing's words, for an object. Round 1's two keepsakes were made with no closing.

```
One strong ink on each large part, small parts plain: few cut-lines, no hatching and no small marks inside a shape.
```

### Frame line for relics

Round 1's, which made the two kept keepsakes (`style/draft-1/jobs/stage2.json`). The catalog follows it with
`Object:` and the keepsake's brief.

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
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.
```

## Character colours

Each line is the figure's appearance as the print paints it, under the game's name for it (the content's `name`; the
catalog finds a line by that name). The lines are `packet.md` section 4's, word for word, except the Starving Wolf's,
which is new in T7. A table that describes one of these figures gives only its kind, because this line carries its
look. Wren faces right; every other figure faces left.

- **Wren**: Wren, a girl of seventeen, a digger's daughter: slim and quick, with a round face, straight dark brows, a small determined mouth and dark brown hair cut short at the jaw under a close-fitting knitted cap of Prussian blue with a pale sky-blue band. She wears a hip-length padded wool jacket of faded, chalky azure with a high collar and a row of bone toggles, a long frost-white scarf wound once round her neck with its end thrown over her LEFT shoulder, dark slate-blue breeches, thick lilac-grey stockings and laced boots. A belt with a small pale grey canvas pouch on her RIGHT hip. In her RIGHT hand a short digging pick with a pale ash handle and a steel-blue head. On a cord round her neck hangs a little iron cage the size of a walnut holding the splinter of the sun, a white sliver of light.
- **Aldous Stowe**: Aldous Stowe, a man of seventy, the old master digger: tall, broad-shouldered and a little stooped, with a long gentle face, deep-set pale eyes under heavy white brows, a short white beard and long white hair tied back. He wears a long digger's coat of dusky grey-violet wool down to his shins, patched at both elbows in lilac, over a lilac waistcoat, a wide belt hung with small chisels, and tall slate-blue boots. His LEFT hand is wrapped in a pale bandage where the splinter burned it, and holds by its handle a lidded tin pail with white daylight showing round the rim of its lid. His RIGHT hand holds a long-handled master's pick, its head worn bright.
- **Agnes Keld**: Agnes Keld, the smith, a woman of fifty: short, very broad and strong, with cropped grey hair, a strong jaw, a broken nose and forearms like a digger's. She wears a heavy slate-blue leather apron over a sea-glass green work shirt with the sleeves rolled to the elbow, thick gauntlets tucked into her belt, and heavy boots. In her RIGHT hand she holds a long pair of forge tongs resting on her shoulder: two long iron arms hinged near their jaws, never a spanner or a wrench; her LEFT hand is on her hip.
- **Risen Stone**: A risen stone: one of the ridge's standing stones, a night thing that every dawn once turned to stone, now walking. A tall, tapering, lopsided standing stone of blue-grey slate about twice a man's height, rounded and worn at the top like an old tooth, leaning forward, with frost-white rime and pale green lichen in patches and a narrow seam of white quartz running down its face. Near the top, two small round hollows for eyes and a long crack for a mouth. Two long thin arms of the same stone hang almost to the ground and end in broad flat hands. Its base is split into two short stumps of rock that it shuffles on. A bold flat organic silhouette, uneven and weathered.
- **Salt-Eel**: A salt-eel: a long eel of a sea that dried before the first hill rose, white as salt and as thick as a man's waist, its body raised in a loose S-curve with its tail coiled beneath it. A blunt rounded head with a wide underslung mouth of fine pale teeth and small milky eyes, a frill of translucent sea-glass green fin along its back, crusts of salt crystal flaking off its skin with lilac shadows, and a faintly cyan belly. A bold flat organic silhouette.
- **Heat-Hungry**: One of the heat-hungry: a blind crawling thing of the world's first floor, as big as a bear, long and low like a giant mole crossed with a salamander. Soft pale violet skin; a broad eyeless head whose snout ends in a star of pale pink-lilac feelers, always sniffing; huge spade-like front claws; a short thick tail; its back ridged with a crust of violet and indigo gem-rock veined with thin lines of pale metal. A bold flat organic silhouette.
- **Starving Wolf**: A starving wolf of the Fell: a night thing that no dawn sent home, starved gaunt. A long, lean wolf with long thin legs and big paws, a narrow head carried low, ears laid back, pale sky-blue eyes and never yellow ones, bony shoulders and hips, a belly drawn up tight and a long ragged tail hanging low. Its rough winter coat is printed in one lilac ink all over, its form cut in a few indigo lines, with a large ruff of frost-white rime round its neck and shoulders, a pale frost-white muzzle, and a thin madder-rose tongue. A bold flat organic silhouette, lean and uneven.

## The words the catalog does not place

The print's own lines, which made the kept pictures. The wolf's job writer reads them here by their labels
(`quoteAfter` in `packets.ts`).

**Figure line**

> A single full-length figure for a 2D game, about 70% of the canvas height, centred, with clear space all round.

**Creature reference sentence** (a creature's pose made with its idle; `<creature>` is what it is, "risen stone")

> The reference image shows one <creature>. Draw that same creature, matching its shape, proportions, markings and colours exactly, in a new pose. This is a new image, not an edit of the reference.

**Person reference sentence** (a person's pose made with their model sheet; `<who>` is girl, old man, woman or man)

> The reference image is a character model sheet showing one <who> from the front, in three-quarter view and in profile. Draw that same character, matching the face, hair, clothes, props, colours and proportions exactly. This is a new image, not an edit of the reference.

**Sheet reference sentence** (a model sheet cut again from an older sheet)

> The reference image is a character model sheet of one <who>. Draw that same character again as a new model sheet, matching the face, hair, clothes, props, colours and proportions exactly, and print it plainer than the reference: flat inks, with no hatching, no grain and no small marks inside a shape. This is a new image, not an edit of the reference.

**Facing sentence** (Stowe's pose that faces left and passes his sheet: a sheet's profile faces right, and the tool
copies it)

> Facing LEFT: he looks toward the left edge of the picture, his beard and the toes of his boots pointing left, his tied-back hair behind him to the right.

**Sun line** (where the splinter or the sun is in a picture)

> The splinter of the sun is pure white with a tiny touch of soft gold (#E8C35A) at its heart, kept small, with no rays and no glow around it.

**Empty line** (every picture that names no person)

> No person is seen anywhere.

**Act 1 block** (in a card's brief or a panel's scene)

> The Fell at night: frost-white turf over blue-grey slate, seams of white quartz, a deep Prussian-blue night sky with green curtains of light at its edge and a pale moon. The dark is printed in deep indigo and violet, never black.

**Act 2 block**

> The Salt, the floor of a sea that dried long ago, deep underground: white salt, sea-glass green brine crusts, lilac shadows, and pools of brine that glow a cold cyan.

**Act 3 block**

> The Roots, the first floor of the world, deep underground: violet and indigo gem-rock veined with pale metals, lit by a white noon that falls from everywhere at once, so nothing casts a shadow; crystal breaks the white into violet and green. There are no tree roots: the Roots are stone.

**One step further** (`packet.md` section 13: if the owner picks it, this clause replaces "the inks are soft and a
little chalky, as an old hand-pulled print's are" in the core block, for every picture)

> the inks are printed solid and at their full strength, each a clear strong colour

## Words no prompt carries

No prompt carries block, blocky, voxel, cube, pixel or lego, the founder's name, or torch, flame or candle (LN7,
LN9). A creature is described by its silhouette and a few large parts, never by how it is built. The image tool reads
a figure of speech literally (`packet.md` section 10, fault 3), so the wolf is "gaunt" in a prompt, never "thin as a
rake". The wolf's job writer fails on these words before it writes a job, with `pull.py --check`'s list.
