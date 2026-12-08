# The Buried Sun: the style packet (print)

The kept style of `delve` is **print**: the myth told in colour relief prints. It is draft-1 of T6 round 1 (research.md
4.2, direction B), picked by the round's three judges, with grafts from draft-2 and the judges. Every later art stage
reads this packet. Change it here, by amending the packet (DESIGN 2.2, T6's fail edge), and the next job that carries a
block changes with it.

| Part | Where |
|---|---|
| The art run | `art-runs/yard-delve/` (`game.json` `art.run`) |
| The kept style's pictures | `art-runs/yard-delve/final/print/`: draft-1's 28 kept pictures and its three grounds, under the catalog's names (`style/synthesis/scripts/keep.py`) |
| The treatment whole | `docs/yard/delve/style/draft-1.md`, `art-runs/yard-delve/style/draft-1/` |
| The references and anchors | `docs/yard/delve/style/references.json`, for the harness to record as `yard/tools/art/check/references/delve.json` (ask `T6-refs`) |
| The screens | `art-runs/yard-delve/style/draft-1/screens/`; the Act 1 fight with the moonlight rim, `style/synthesis/screens/fight_fell.rim.*.png` |

## 1. The look

Every picture is a hand-pulled colour relief print, cut in lino and wood: flat inks with carved edges, laid side by
side and overprinted where two meet, with the paper's grain and small gouge marks showing through. Nothing is shaded
and nothing glows. Form is a second, darker ink and a carved cut-line. One deep indigo keyline outlines every figure
and object, so a figure keeps its edge on any ground. There is no black: the dark is deep indigo and violet.

Prussian blue, azure and pale sky blue lead on the Fell; sea-glass green and brine cyan in the Salt; violet and lilac
in the Noon Hall. Moss green is the Fell's lamps and the sky's curtains. Soft gold is the sun's alone: a speck at the
heart of the splinter and of the caged sun, never a ground, a costume or a button.

People are plain working folk with full faces. Creatures are big single silhouettes, organic and uneven: a standing
stone that leans like a worn tooth, an eel coiled in an S, a blind mole-thing with a star of feelers. None is built
from boxes.

On screen the same print carries the interface. Each place's ground is a printed cross-section, the fight in a room
cut into it. Light is a flat shape: rings of ink on the floor, never a glow. Intents are square stamps, statuses are
chips, a card is a printed slip with its rarity cut into its frame, and the run is the layer beside the well with
Wren's own tunnels carved through it.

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

Three cool bands lead the cast almost equally (violet, azure, blue). Keep the moss green and the brine cyan in every
screen's light, so the game is not one blue.

## 3. Each place: ground, dark and light

From the story (synthesis 5.2 and 5.3). The grounds go round the wheel: blue, then cyan, then violet.

| Act | Ground | The dark | The light | On the fight screen |
|---|---|---|---|---|
| 1, the Fell | frost-white turf; slate in three blues; white quartz seams | deep indigo, closing in from the room's sides | moonlight, the sky's green curtains, lampstone's pale green rings | the night sky above the turf; an arrival past the light, printed in the dark's ink with a moonlight rim, its stamp a dashed `?` |
| 2, the Salt | white salt; lilac shadow bands; sea-glass crust lenses | lilac and dusky violet at the room's sides | the brine pool's cyan rings | a salt wall built in front of Wren stands for the fight |
| 3, the Noon Hall | violet and indigo gem-rock, pale metal veins, crystals | none: the glare | the caged sun's white, from everywhere | no figure casts a shadow; Stowe's stamp is unread in the glare |

There is no flame anywhere: no torch, candle, hearth fire or lamp flame, and no warm-lit window. Wood is grey and
weathered; lit windows are green, by moss-lamps.

## 4. The prompt blocks

A figure's prompt is: the reference sentence (when a sheet or idle is passed), the figure line, the facing and pose,
the appearance block, the style block, the sun line (where the splinter is in it), and the background line. A
picture's prompt is: the subject, the act's block, the style block, the sun line where the sun is in it, the empty
line where no person is named, the card closing for a card, and the framing line. Every block below is word for word
what made `final/print`, except the three marked **new**, which no picture has tested yet.

**Style block (every picture)**

> Style: a hand-pulled colour relief print from an old book of mountain myths, cut in linoleum and wood and printed in a few transparent inks on cool white paper. Flat areas of ink with crisp carved edges, overprinted where two inks meet; the inks are soft and a little chalky, as an old hand-pulled print's are, with the paper's grain and small gouge marks showing through them. No gradients, no airbrush, no glow, no cast light and no rendered shading. Form is shown only by a second, darker ink and by bold carved cut-lines. One deep indigo keyline (#232B5E), carved slightly uneven, outlines every figure and object; nothing is printed in black. The inks: Prussian blue (#1E4D8C), azure (#3A8FD6), pale sky blue (#B9D8EE), sea-glass green (#6CCBB0), moss green (#4FBF7A), brine cyan (#3CC6D6), violet (#6B55B8), lilac (#BCA9E3), and a pale warm flesh tint (#EBD3C2) for faces and hands, on cool white paper (#EEF2F4) with a faint grain. Bold simple silhouettes, large flat shapes, little interior detail, calm and clear.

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

**Appearance: Agnes Keld** (new: the tongs' last clause, after the tool drew a spanner)

> Agnes Keld, the smith, a woman of fifty: short, very broad and strong, with cropped grey hair, a strong jaw, a broken nose and forearms like a digger's. She wears a heavy slate-blue leather apron over a sea-glass green work shirt with the sleeves rolled to the elbow, thick gauntlets tucked into her belt, and heavy boots. In her RIGHT hand she holds a long pair of forge tongs resting on her shoulder: two long iron arms hinged near their jaws, never a spanner or a wrench; her LEFT hand is on her hip.

**Appearance: a risen stone (Act 1)**

> A risen stone: one of the ridge's standing stones, a night thing that every dawn once turned to stone, now walking. A tall, tapering, lopsided standing stone of blue-grey slate about twice a man's height, rounded and worn at the top like an old tooth, leaning forward, with frost-white rime and pale green lichen in patches and a narrow seam of white quartz running down its face. Near the top, two small round hollows for eyes and a long crack for a mouth. Two long thin arms of the same stone hang almost to the ground and end in broad flat hands. Its base is split into two short stumps of rock that it shuffles on. A bold flat organic silhouette, uneven and weathered.

**Appearance: a salt-eel (Act 2)**

> A salt-eel: a long eel of a sea that dried before the first hill rose, white as salt and as thick as a man's waist, its body raised in a loose S-curve with its tail coiled beneath it. A blunt rounded head with a wide underslung mouth of fine pale teeth and small milky eyes, a frill of translucent sea-glass green fin along its back, crusts of salt crystal flaking off its skin with lilac shadows, and a faintly cyan belly. A bold flat organic silhouette.

**Appearance: one of the heat-hungry (Act 3)**

> One of the heat-hungry: a blind crawling thing of the world's first floor, as big as a bear, long and low like a giant mole crossed with a salamander. Soft pale violet skin; a broad eyeless head whose snout ends in a star of pale pink-lilac feelers, always sniffing; huge spade-like front claws; a short thick tail; its back ridged with a crust of violet and indigo gem-rock veined with thin lines of pale metal. A bold flat organic silhouette.

**Words no prompt carries.** blocky, voxel, cube, pixel, lego, and the founder's name. A prompt names no flame, torch
or candle. A creature is described by its silhouette and a few large parts, never by its construction. The job
writer's lint fails on the listed words before a batch runs (`style/draft-1/scripts/jobs.py --check` does it for the
four; the two more are added where batch 1's jobs are written).

## 5. One face a person

Each person has a model sheet, made first, and every pose passes it by path with the appearance block (PROBE.md's
recipe). Old men drift to Stowe's face: Amos and the Great Tor both came out bearded like him. Their sheets set them
apart:

- **Stowe** alone has a white beard and long white hair tied back.
- **Amos Brack**, the winder: no beard, a thick dark-grey moustache only, a flat cloth cap, a heavy rope over one shoulder.
- **The Great Tor**: a crag for a face, brows and jaw of broken slate; no beard and no hair.

A creature needs no sheet: its idle is its reference. Facing is painted, never mirrored: Wren faces right, enemies
face left. A figure painted facing the wrong way is redone.

## 6. Drawn in code, not generated

Grounds, terrain, item icons, frames, intent stamps, status chips and the run are drawn in code (LN9, LN15). Only
what has a face, and the story's pictures, are generated.

- **Grounds.** Each place's ground is printed in the same finish as the figures: keyline-edged large shapes, a second
  ink for form, carved cut-lines kept near the ground's own value, no fine grain. A plate stays at or under the
  accepted screens' busyness in the figure band (section 9). Draft-1's grounds (`final/print/bg.*`) are flat bands and
  pass that line easily; the carved ground is **new** and is drawn and measured where the client's skin is built.
- **Light** is a flat shape, never a glow: rings of ink on the floor around a lampstone, the brine's cyan rings, the
  sky's curtains as bands. A light that grows draws a bigger ring, so the ring can carry a number if T3 makes light
  countable.
- **The intro's light.** The splinter stays small and white (story 5.3). Its light leads the frame as large flat rings
  of white and pale sky drawn over the picture, not as a bigger splinter and not as gold.
- **A figure past the light** is printed in the dark's ink (`#3A4684`) with a moonlight rim: its outer 3 px (at
  1440x900, scaled with the screen) in pale sky blue. That keeps its outline on the dark (section 9).
- **Item icons**: health a sea-glass drop (not a heart), bread, bluesilver ore as a rounded nugget with blue veins
  (never faceted: a faceted one read as a cube), coin (silver, holed), slate, lampstone, the splinter. No tool head is
  drawn cyan.
- **Intent stamps**: a square stamp with a glyph and a number (strike, guard, rise, rime). An unread intent is a dashed
  stamp holding `?`: what stands past the light on the Fell, and anything in the Noon Hall's glare.
- **Status chips**: a glyph and a numeral, under the owner's health bar. A status always shows its count as a numeral.
- **Card frames and rarity**: common is one indigo keyline and a hollow seal; uncommon adds an azure rule inside the
  keyline and a half-filled seal; rare a violet band with four morning-star corners and a full seal with a star.
  Rarity reads by shape as well as ink. A card with no picture shows its glyph on a slate window.
- **The run**: direction E's cross-section of the act's layer. The well bored down the left with the Hanging House on
  its chain; Wren's tunnel carved out from it as rounded passages; lit pockets beside it show what they hold (a fight,
  a vein, a cave, a cairn, a person, plain ground); unlit ground shows only its stone. No grid is shown and no cell is
  square. Depth bands, noise rings under the deepest dug cells, the throat at the bottom.
- **The Hanging House**: grey-blue planks, a slate roof, the chain and Amos's bell under the eave, the bunk, Keld's
  forge on the splinter's white heat, Tansy's counter, and the mounts for what is raised each act.
- **Sound, not a drawing**: Amos's bell (one to pull up, three to let down) is the cue for going down and coming home.
  No bell is drawn on a post beside a fight.

## 7. The screens

Five screens, each at 1440x900 and 1024x768, built from the pictures and the drawn parts by
`style/draft-1/scripts/compose.py`: a fight in each act's place, the run's cross-section, and the home. Every fight
holds the same hand of five printed cards (one of each rarity, one with no picture), draw and discard piles with their
counts, and uses 14 or 15 words at rest.

**Staging is not part of the style.** The screens stand Wren on the left and the enemies on the right because that is
the client's row today. Research lists that screen (hero left, enemies right, the hand along the bottom, End Turn at
the bottom right) as the reference game's (research.md, "Belongs to one game"), and fork K29 is T3's. The stamps,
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

No figure tips onto its side or puffs into smoke, and no struck figure is tinted red. Weight classes, so no two move
alike: small (salt-eels, knockers), medium (Wren and the people), heavy (risen stones, the heat-hungry, the
shell-beast), boss (the Great Tor, Maren, Stowe).

## 9. The gate, and what the kept style reads

The stage's checks (`art.hue-spread`, `art.vibrancy-and-busyness`) read `final/print` against `references/delve.json`.
The file this packet hands the harness, `docs/yard/delve/style/references.json`, is written by
`style/synthesis/scripts/refs.mts` with the art check's own functions:

- **The references** are direction B's 23 pictures (Monument Valley, Okami HD, Hokusai prints, Hiroshige prints), one
  entry a picture, as T1 measured them by the same `measure.py`. This is the first game's recording: the named
  style's own pictures, one entry each.
- **The picked style** is `final/print`'s cast: two model sheets, eighteen figures and the bystander.
- **The busyness anchor** is the first game's accepted plates, the owner's only verdict on busy, until the owner
  accepts a screen of delve's.
- **The discarded palettes** are the first game's two, the owner's verdict on orange.

`pnpm yard art check art-runs/yard-delve/final/print --game delve --refs docs/yard/delve/style/references.json --parts
hue,vibrancy,busyness` gives:

| Part | Reading | Held to | |
|---|---|---|---|
| Hue spread | red plus orange 1.2% of the cast's pixels; dominant violet (22.7%), azure 21.8%, blue 20.5% | the references' 14.2% | pass |
| Vibrancy | chroma 28.3; strong colour 72.2% | the references' 11.7 to 33.7; the picked floor 66.7% | pass |
| Busyness | the busiest plate's figure band 4.8% (the Noon Hall's ground) | the accepted screens' 6.55% | pass |

Beside the discarded palettes: 1.2% against B-orange's 62.3% and C's 24.1%. Near-black is 8.4% of the cast, mostly
the keylines. The two treatments of the round differ in dominant hue (draft-1 violet, draft-2 azure graded, blue as
made).

**Outlines.** Every lit figure keeps its outline on its ground: at most 2.2% of a fight screen's edge samples are lost
(draft-1 section 9, under dE 10). The figure past the light lost 33.2% of its edge as draft-1 drew it; with the
moonlight rim it loses 3.2% at 1440x900 and 0.0% at 1024x768 (`style/synthesis/measure/rim.json`, by draft-1's own
measure on draft-1's own composer).

**Where batch 1 can fail.** The floor is set on 20 pictures. Wren's own pictures read 55% to 66% strong colour, under
it; the creatures read 60% to 92%. A batch that holds more people than creatures can fall under the floor with no
change in the look. Keep batch 1's people and creatures in about the style batch's mix, and record the floor again on
batch 1's cast (ask `T6-refs`). At the top, the heat-hungry alone reads chroma 35.6 to 37.6. If a batch drifts over
33.7, give the brightest creatures more paper inside the figure and fewer, fuller inks (the salt-eel reads 21 to 23
with about a third of it paper, and still reads vivid), before any ink is softened.

## 10. The tools, and what they did badly

Every picture is made through `yard/tools/art/codex_image.py` (`gen`, or `batch` at `-j 3`), on the owner's own login,
and matted with its `matte`. Check `pgrep` before every batch; the tool is shared. Never `codex login` or `logout`,
never `sr`. A usage limit or a missing image tool is reported, not looped on. Every picture is measured with
`yard/tools/art/check/measure.py` and judged with `pnpm yard art check`. No new pipeline: a script that writes jobs or
composes screens calls these tools and changes no pixel of a generated picture. (`pnpm art:finals` reads the first
game's catalog today, so delve's finals are copied by `keep.py` until it reads a game's own table.)

What the image tool does badly, and the standing fix:

1. **It adds people nobody asked for.** The empty line in every picture that names no person.
2. **Its inks run hotter than the references.** The style block's "soft and a little chalky" sentence holds the cast
   inside the band. Cards run 32 to 42 and the band does not hold them; the card closing aims to flatten them.
3. **It reads names literally.** "The Roots" grew tree roots and "an edge" a sword. Name what a thing is ("a mason's
   chisel"), and say what it is not.
4. **Warm wood creeps back.** Name grey weathered wood and green-lit windows.
5. **It swaps a prop.** Keld's tongs became a spanner; her block now says what tongs are.
6. **Old men converge on Stowe's face** (section 5).
7. **A soft halo in the alpha**, about 3 px. `matte` drops the alpha under 16; no figure shows a glow on any ground.
8. **Lichen in stepped blobs** on the risen stone, which could read as one game's square pixels. Look for it in every
   creature with patches.
9. **Card pictures are dense with cut-lines** (42% to 46% edge share at 300 px). The card closing, and the lampstone
   card as the measure.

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
heat-hungry, moss-lamp, the Shell's pearl, Slate Prop, Salt Wall, Roots Edge, Rest, Trade, Forge, Raise, Dig, End
turn. Each was checked against research.md's "Belongs to one game": none is there. Nothing on its list is drawn: no
square sun or moon, no anvil, no hotbar, no heart row, no grey bevelled slot, no grass-block top, no ten-step crack,
no cyan tool head, no figure built from boxes, no red hit tint, no tip-over death.
