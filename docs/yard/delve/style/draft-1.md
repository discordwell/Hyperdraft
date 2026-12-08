# The Buried Sun, style draft-1: the myth told in prints

Stage T6 (style), round 1, draft-1. Direction B of `docs/yard/delve/research/research.md` 4.2, as LN15 assigns it:
deep blue inks on cool paper, bold flat organic creatures, the myth told in prints. The run between fights is staged
as direction E's cross-section. Everything is under `art-runs/yard-delve/style/draft-1/`.

## 1. The treatment

The Buried Sun looks like a book of the Fell's own myth, printed by hand. Every picture is a colour relief print cut
in lino and wood: flat inks with carved edges, laid side by side and overprinted where two meet, with the paper's
grain and small gouge marks showing through. Nothing is shaded and nothing glows; form is a second, darker ink and a
carved cut-line. One deep indigo keyline outlines every figure and object, so a figure keeps its edge on any ground.
There is no black: the dark is deep indigo and violet. The keyline, eight inks, a pale flesh tint and a speck of gold
do everything. Prussian blue,
azure and pale sky blue lead on the Fell; sea-glass green and brine cyan in the Salt; violet and lilac in the Noon
Hall. Moss green is the Fell's lamps and the sky's curtains. Soft gold is kept for the sun alone, a speck at the heart
of the splinter and the caged sun, never a ground. People are drawn as plain working folk with full faces. Creatures
are big single silhouettes, organic and uneven: a standing stone that leans like a worn tooth, an eel coiled in an S,
a blind mole-thing with a star of feelers. None is built from boxes.

On screen the same print carries the interface. The ground of each place is drawn in code as a printed
cross-section: floors of ink between carved wavy lines, the fight in a room cut into them. Intents are square stamps
with a glyph and a number. Statuses are chips under their owner. A card is a printed slip with its rarity cut into its
frame. The run is the layer beside the well, with Wren's own tunnels carved through it.

## 2. Why it looks like its own game

| Look it could be taken for | What keeps it apart |
|---|---|
| The founder (research.md, "Belongs to one game") | No textures in tiles, no figure or creature built from boxes, no grid shown in the run (a lit cell is a rounded pocket, a dug cell a carved passage), no square sun. Colour comes from sky, water, fog and glow, never from earth or flame. No prompt carries blocky, voxel, cube or pixel: `scripts/jobs.py --check` fails on them. |
| Hokusai and Hiroshige (direction B's own references) | A Western relief print, not a Japanese woodblock: a carved keyline, chalky flat inks, no bokashi gradient, no wave composition, no lone peak set in the frame's centre. |
| Okami | No brush and no sumi-e; the line is cut, not painted. No wolf is drawn. |
| Don't Starve | No scratchy gothic cut-outs; the line is even and the inks are bright. |
| Paper Mario | Figures are full figures on a ground, not paper-thin cut-outs on a theatre stage. |
| Four Dollars (our first game) | Cool paper and blue inks, not warm pulp gouache; no orange. |

## 3. The inks

The hex values are in the prompt and in `scripts/print_kit.py`; the drawn parts use only these.

| Ink | Hex | Where |
|---|---|---|
| Deep indigo keyline | `#232B5E` in the prompt (L* 19.6); `#2A3468` in code (L* 23.5, over the near-black line of 20) | every outline; the carved cut-lines |
| Prussian blue | `#1E4D8C` | Wren's cap; the night; card backs; the cost seal |
| Azure | `#3A8FD6` | Wren's jacket; ore veins; the uncommon rule |
| Pale sky blue | `#B9D8EE` | snow and frost light; coins; the moonlit rock |
| Sea-glass green | `#6CCBB0` | the Salt's crusts; health; Keld's shirt; the pail |
| Moss green | `#4FBF7A` | moss-lamps; the sky's curtains |
| Brine cyan | `#3CC6D6` | the brine pools' light |
| Violet | `#6B55B8` | the Roots' gem-rock; Stowe; the rare band |
| Lilac | `#BCA9E3` | the Salt's shadow; Stowe's patches; the unlit stamp |
| Flesh tint | `#EBD3C2` | faces and hands only |
| Cool white paper | `#EEF2F4` | the paper under everything; salt; card faces |
| Soft gold | `#E8C35A` | the splinter's heart and the caged sun's, nothing else |

## 4. Each place: ground, dark and light

From the story (synthesis 5.2, 5.3). The ground colours go round the wheel: blue, then cyan, then violet.

| Act | Ground (inks) | The dark | The light | On the fight screen |
|---|---|---|---|---|
| 1, the Fell | frost-white turf; slate in three blues; white quartz seams | deep indigo closing in from the room's sides | moonlight, the sky's green curtains, a lampstone set down: flat rings of pale green and sky | the night sky shows above the turf; an arrival waits unread past the light, its stamp a dashed `?` |
| 2, the Salt | white salt; lilac shadow bands; sea-glass crust lenses; a coiled shell kept in the salt | lilac and dusky violet at the room's sides | the brine pool's cyan rings | a salt wall built in front of Wren stands for the fight |
| 3, the Noon Hall | violet and indigo gem-rock with pale metal veins and crystals | none: the glare | the caged sun's white, from everywhere | no figure casts a shadow; Stowe's intent is unread in the glare |

## 5. The prompt blocks

Every prompt is assembled by `art-runs/yard-delve/style/draft-1/scripts/jobs.py` from these blocks, word for word.
A figure's prompt is: the reference sentence (when a sheet or idle is passed), the figure line, the facing and pose,
the appearance block, the style block, the sun line (Wren only), and the background line. A picture's prompt is: the
subject, the act's block, the style block, the sun line where the sun is in it, and the framing line. The recipe is
`docs/yard/noir/style/PROBE.md`'s, unchanged: sheet first, poses with the sheet passed by path, every sprite with
`--transparent`, one pose a call.

**Style block (every picture)**

> Style: a hand-pulled colour relief print from an old book of mountain myths, cut in linoleum and wood and printed in a few transparent inks on cool white paper. Flat areas of ink with crisp carved edges, overprinted where two inks meet; the inks are soft and a little chalky, as an old hand-pulled print's are, with the paper's grain and small gouge marks showing through them. No gradients, no airbrush, no glow, no cast light and no rendered shading. Form is shown only by a second, darker ink and by bold carved cut-lines. One deep indigo keyline (#232B5E), carved slightly uneven, outlines every figure and object; nothing is printed in black. The inks: Prussian blue (#1E4D8C), azure (#3A8FD6), pale sky blue (#B9D8EE), sea-glass green (#6CCBB0), moss green (#4FBF7A), brine cyan (#3CC6D6), violet (#6B55B8), lilac (#BCA9E3), and a pale warm flesh tint (#EBD3C2) for faces and hands, on cool white paper (#EEF2F4) with a faint grain. Bold simple silhouettes, large flat shapes, little interior detail, calm and clear.

**Sun line (where the splinter or the sun is in the picture)**

> The splinter of the sun is pure white with a tiny touch of soft gold (#E8C35A) at its heart, kept small, with no rays and no glow around it.

**Act 1 block (cards, the intro, panels)**

> The Fell at night: frost-white turf over blue-grey slate, seams of white quartz, a deep Prussian-blue night sky with green curtains of light at its edge and a pale moon. The dark is printed in deep indigo and violet, never black.

**Act 2 block (cards, the intro, panels)**

> The Salt, the floor of a sea that dried long ago, deep underground: white salt, sea-glass green brine crusts, lilac shadows, and pools of brine that glow a cold cyan.

**Act 3 block (cards, the intro, panels)**

> The Roots, the first floor of the world, deep underground: violet and indigo gem-rock veined with pale metals, lit by a white noon that falls from everywhere at once, so nothing casts a shadow; crystal breaks the white into violet and green. There are no tree roots: the Roots are stone.

**Figure line**

> A single full-length figure for a 2D game, about 70% of the canvas height, centred, with clear space all round.

**Reference sentence (a pose made with a model sheet)**

> The reference image is a character model sheet showing one <girl | old man> from the front, in three-quarter view and in profile. Draw that same character, matching the face, hair, clothes, props, colours and proportions exactly. This is a new image, not an edit of the reference.

**Reference sentence (a creature pose made with its idle)**

> The reference image shows one <creature>. Draw that same creature, matching its shape, proportions, markings and colours exactly, in a new pose. This is a new image, not an edit of the reference.

**Sprite background line**

> Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.

**Object background line (relics)**

> Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow.

**Model-sheet background line**

> Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.

**Framing line (cards, the intro, panels)**

> The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.

**Appearance: Wren**

> Wren, a girl of seventeen, a digger's daughter: slim and quick, with a round face, straight dark brows, a small determined mouth and dark brown hair cut short at the jaw under a close-fitting knitted cap of Prussian blue with a pale sky-blue band. She wears a hip-length padded wool jacket of faded, chalky azure with a high collar and a row of bone toggles, a long frost-white scarf wound once round her neck with its end thrown over her LEFT shoulder, dark slate-blue breeches, thick lilac-grey stockings and laced boots. A belt with a small pale grey canvas pouch on her RIGHT hip. In her RIGHT hand a short digging pick with a pale ash handle and a steel-blue head. On a cord round her neck hangs a little iron cage the size of a walnut holding the splinter of the sun, a white sliver of light.

**Appearance: Aldous Stowe**

> Aldous Stowe, a man of seventy, the old master digger: tall, broad-shouldered and a little stooped, with a long gentle face, deep-set pale eyes under heavy white brows, a short white beard and long white hair tied back. He wears a long digger's coat of dusky grey-violet wool down to his shins, patched at both elbows in lilac, over a lilac waistcoat, a wide belt hung with small chisels, and tall slate-blue boots. His LEFT hand is wrapped in a pale bandage where the splinter burned it, and holds by its handle a lidded tin pail with white daylight showing round the rim of its lid. His RIGHT hand holds a long-handled master's pick, its head worn bright.

**Appearance: Agnes Keld (the bystander)**

> Agnes Keld, the smith, a woman of fifty: short, very broad and strong, with cropped grey hair, a strong jaw, a broken nose and forearms like a digger's. She wears a heavy slate-blue leather apron over a sea-glass green work shirt with the sleeves rolled to the elbow, thick gauntlets tucked into her belt, and heavy boots. In her RIGHT hand she holds a long pair of forge tongs resting on her shoulder; her LEFT hand is on her hip.

**Appearance: A risen stone (Act 1)**

> A risen stone: one of the ridge's standing stones, a night thing that every dawn once turned to stone, now walking. A tall, tapering, lopsided standing stone of blue-grey slate about twice a man's height, rounded and worn at the top like an old tooth, leaning forward, with frost-white rime and pale green lichen in patches and a narrow seam of white quartz running down its face. Near the top, two small round hollows for eyes and a long crack for a mouth. Two long thin arms of the same stone hang almost to the ground and end in broad flat hands. Its base is split into two short stumps of rock that it shuffles on. A bold flat organic silhouette, uneven and weathered.

**Appearance: A salt-eel (Act 2)**

> A salt-eel: a long eel of a sea that dried before the first hill rose, white as salt and as thick as a man's waist, its body raised in a loose S-curve with its tail coiled beneath it. A blunt rounded head with a wide underslung mouth of fine pale teeth and small milky eyes, a frill of translucent sea-glass green fin along its back, crusts of salt crystal flaking off its skin with lilac shadows, and a faintly cyan belly. A bold flat organic silhouette.

**Appearance: One of the heat-hungry (Act 3)**

> One of the heat-hungry: a blind crawling thing of the world's first floor, as big as a bear, long and low like a giant mole crossed with a salamander. Soft pale violet skin; a broad eyeless head whose snout ends in a star of pale pink-lilac feelers, always sniffing; huge spade-like front claws; a short thick tail; its back ridged with a crust of violet and indigo gem-rock veined with thin lines of pale metal. A bold flat organic silhouette.

## 6. The pictures

28 pictures kept, all made through `yard/tools/art/codex_image.py` (37 calls; section 12). Raw files are in
`raw/`, matted figures and relics in `sprites/`, and every picture on one sheet in `contact/all.png`. Each was opened
and looked at; the verdict column is that look.

| # | Picture | File (`raw/`) | By eye |
|---|---|---|---|
| 1 | Wren, model sheet | `sheet.wren.png` | Third try: the first two ran over the chroma band (sections 9 and 12). Cap, scarf over her left shoulder, bone toggles, pouch on her right hip, pick in her right hand, the caged splinter. |
| 2 | Wren, idle | `wren.idle.png` | Profile facing right, hand at the splinter, pick low. Same girl. |
| 3 | Wren, attack (wind-up) | `wren.attack.png` | Pick raised over her right shoulder with both hands. |
| 4 | Wren, contact | `wren.contact.png` | Pick brought down at full stretch, scarf flying. |
| 5 | Wren, hit | `wren.hit.png` | Knocked back, forearm up, eyes shut. |
| 6 | Stowe, model sheet | `sheet.stowe.png` | White hair tied back, white beard, dusky violet coat with lilac patches, bandaged left hand on the pail, long pick. |
| 7 | Stowe, idle | `stowe.idle.png` | Profile facing left, pick upright like a staff. Gentle and certain. |
| 8 | Stowe, attack (wind-up) | `stowe.attack.png` | Pick high in one hand, pail held back. |
| 9 | Stowe, contact | `stowe.contact.png` | Pick driven into the ground ahead, with carved impact marks. |
| 10 | Stowe, hit | `stowe.hit.png` | Staggers, pail clutched to his chest. |
| 11 | Risen stone, idle | `stone.idle.png` | A leaning standing stone with long arms, eye hollows and a quartz seam. Its lichen is printed in stepped blobs (section 12). |
| 12 | Risen stone, attack | `stone.attack.png` | Both hands slammed down: the contact frame. |
| 13 | Risen stone, hit | `stone.hit.png` | Rocked back, chips off its shoulder. |
| 14 | Salt-eel, idle | `eel.idle.png` | White eel in an S, sea-glass fin, cyan belly, lilac salt crusts. |
| 15 | Salt-eel, attack | `eel.attack.png` | A full-length lunge, jaws open. |
| 16 | Salt-eel, hit | `eel.hit.png` | Kinked back, salt flakes bursting off. |
| 17 | Heat-hungry, idle | `hungry.idle.png` | Pale violet mole-salamander, a star of pink-lilac feelers, a gem-rock back with pale metal veins. |
| 18 | Heat-hungry, attack | `hungry.attack.png` | Reared, claw coming down. |
| 19 | Heat-hungry, hit | `hungry.hit.png` | Flattened, curled sideways. |
| 20 | Agnes Keld (bystander) | `keld.idle.png` | A broad smith in a slate-blue apron. The tool gave her a spanner, not tongs. |
| 21 | Card: Lampstone (Act 1) | `card.lampstone.png` | The lampstone set down by a cave mouth under the curtains and moon. The clearest print of the set. |
| 22 | Card: Bluesilver Pick (Act 1) | `card.bluesilver_pick.png` | Second try: a rime-furred pick striking quartz. The first added a hooded woman. |
| 23 | Card: Salt Wall (Act 2) | `card.salt_wall.png` | A drystone wall of rounded salt slabs beside a cyan pool. |
| 24 | Card: Roots Edge (Act 3) | `card.roots_edge.png` | Second try: a veined violet mason's chisel among crystals. The first drew tree roots and a sword. |
| 25 | Relic: moss-lamp | `relic.moss_lamp.png` | A glass jar of glowing green moss. The cork is the only tan in the set. |
| 26 | Relic: the Shell's pearl | `relic.shell_pearl.png` | A cyan pearl in a white coiled shell. |
| 27 | Intro: the well and the splinter | `intro.well.png` | Second try: Wren kneels at the well lifting the bucket, Amos at the windlass, cottage windows lit green. The first had warm yellow windows and tan wood. The splinter is small. |
| 28 | Cutscene panel: *Down Through the Throat* | `panel.down_the_throat.png` | Third try: a grey-blue plank house on the chain passes the stone giant's reaching hand, with the Salt's pools below. The first had tan planks; the second put an unasked woman at the window. |

Set aside, with their sidecars: `raw/v1/` (the first probe: chroma over the references' top), `raw/v2/` (Wren's
second sheet, still too saturated), `raw/rejected/` (the five content faults named above).

## 7. Drawn in code, not generated

`scripts/print_kit.py` and `scripts/places.py` (LN9, LN15 item 3). A plate is drawn at twice the size and reduced, so
curves are clean; each flat ink is printed 1 to 2 px off its keyline, as a two-block print registers; the paper grain is
faint enough (sigma 3 levels) that the edge measure does not count it.

- **Ground and strata of each place**, its room, its dark and its light (section 4). The night sky over the Fell with
  its curtains and moon. The caged sun's bars. The cottages of Wintergill.
- **Item icons**: health (a sea-glass drop, not a heart), bread, bluesilver ore (a rounded nugget with blue veins: an
  early faceted version read as a cube and was replaced), coin (silver, holed), slate, lampstone, the splinter.
- **Intent stamps**: a square stamp, a glyph and a number (strike, guard, rise, rime). An unread intent is a dashed
  stamp holding `?`: what stands past the light in the Fell, and anything in the Noon Hall's glare.
- **Status chips**: glyph and count, under the owner's health bar.
- **Card frames and the rarity convention**: common is one indigo keyline and a hollow seal; uncommon adds an azure
  rule inside the keyline and a half-filled seal; rare a violet band with four morning-star corners and a full seal
  with a star. Rarity reads by shape as well as ink. A card without a picture shows its glyph on a slate window
  (Slate Prop, in every hand), as DESIGN 7.2 asks.
- **The cross-section**: the layer, its tunnels and lit pockets, the throat, the depth bands, the noise.
- **The Hanging House**: grey-blue planks (no raw wood), a slate roof, the chain and Amos's bell, the bunk, Keld's forge
  on the splinter's white heat, Tansy's counter, the lampstone lantern raised under the floor and the empty mounts of
  the other three.

## 8. The screens

`scripts/compose.py` builds every screen from the pictures and the drawn parts, at 1440x900 and 1024x768
(`screens/<screen>.<size>.png`). Layout is proportional, so nothing leaves the window at either size.

| Screen | What stands where | Words at rest |
|---|---|---|
| `fight_fell` (Act 1, the Fell, depth 4) | Wren left of centre with a lampstone set down in front of her and its flat rings of light. A risen stone right of centre with its intent stamp (strike 12), health and a guard chip. Past the light at the right, a second stone printed in the dark's ink only: an arrival, its stamp a dashed `?`. The night sky and its curtains show above the turf. | 14 |
| `fight_salt` (Act 2, the Salt, depth 8) | Wren with a salt wall built in front of her (it stays for the fight) and a guard of 9 beside her health. A salt-eel with a two-hit intent (7x2) and a rime chip. Between them, the brine pool's cyan light. | 14 |
| `fight_noon` (Act 3, the Noon Hall, depth 11) | Wren, one of the heat-hungry (strike 9) and Stowe before the caged sun, whose intent is unread in the glare. No figure casts a shadow. | 15 |
| `cross_section` (the run, Act 1) | The surface, the night sky and Wintergill's cottages. The well bored straight down the left with the house at its top on the chain. Wren's tunnel is carved out from the well; lit pockets next to it show a fight, a vein, a cave, a cairn, a person or plain ground; unlit ground shows only its stone. Midpoint and late bands on the well's side. Noise rings under the deepest dug cells. The throat at the bottom, with the Great Tor's fingers over its rim. Wren small at the end of her tunnel. | 7 |
| `home` (the Hanging House) | Upper floor: the bunk with the deck and the pack (Rest), the larder's empty mount, Tansy's counter (Trade) with her shelves' empty outline. Lower floor: Keld's forge on the splinter's white heat (Forge), Keld, Wren, the workbench's empty mount (Raise). Under the floor, the lampstone lantern raised in Act 1, lighting the shaft. Amos's bell under the eave. | 9 |

Every fight screen carries the same hand: five printed cards, one of each rarity convention (common, uncommon, rare)
and one card with no picture drawn in code. Draw and discard piles have their counts on chips. The fight screen's
word budget is 30 (DESIGN 7.4), and these use 14 or 15. The staging (Wren left, enemies right) is a placeholder until
T3 says whether position matters (research fork K29); the stamps, chips and bars work in any staging.

## 9. Measures

Every number below is the art check's own measure (`yard/tools/art/check/measure.py`, imported unchanged by
`scripts/measure_all.py`). Each picture is in `measure/measures.md`, and the raw readings are in
`measure/measures.json`. References: `docs/yard/delve/research/references/references.json` (all 43, and direction
B's four: Monument Valley, Okami HD, Hokusai, Hiroshige). Brown, tan and vivid orange use `measure_refs.py`'s split.

**By set, beside the references**

| Set | n | Red + orange (brown / tan / vivid) | Near-black | Dominant | Chroma | Strong colour | Edges |
|---|---|---|---|---|---|---|---|
| **cast** (sheets and figures: what the gate reads) | 20 | **1.2%** (0.0 / 1.1 / 0.0) | **8.4%** | **violet** (azure 21.8%, blue 20.5%, violet 22.7%) | **28.3** | 72.2% | figure 20 to 50% inside the silhouette |
| cards | 4 | 0.0% | 2.2% | azure | 37.7 | 79.0% | 42 to 46% at 300 px |
| relics | 2 | 2.9% (the cork) | 0.5% | blue | 30.6 | 72.6% | 15 to 19% |
| intro, panel | 2 | 0.0% | 6.5%, 1.2% | blue | 32.4, 37.3 | 66 to 87% | 74%, 49% |
| each place's ground alone (drawn in code) | 3 | 0.0% | 0.0% | azure / blue / blue | 23.5 / 9.3 / 34.9 | | figure band **2.4% / 3.2% / 4.8%** |
| composed screens | 10 | 0.0 to 0.2% | 0.0 to 0.2% | azure or blue | 12.4 to 30.3 | | figure band **5.8 to 21.0%** |
| References, all 43 | 43 | 15.7% (line) | 31.0% | warm-led | 20.6 (p10 11.0, p90 28.7) | 37.5% | screens' figure band 14.1% (p10 6.4%, p90 22.1%) |
| References, direction B | 4 | 14.2% | 15.9% | blue, yellow, azure, orange | 19.4 | 35.3% | 22.1% |
| Four Dollars' anchors | | discarded B-orange 62.3%, discarded C 24.2%, kept cast 26.3% | | | kept cast 20.8 | | accepted plates at most 6.55% |

**What the gate's two checks would read** (they cannot run yet; section 13):

- *Hue spread* (`art.hue-spread`): the cast's red plus orange is 1.2%, against the references' 15.7%: a pass, about
  thirteen times under the line. Beside the discarded palettes: 1.2% against 62.3% and 24.2%. The dominant hue is
  violet, with azure and blue close behind. Not led by orange, and not by near-black (8.4%, against the references'
  31.0%). The advisory per-band reading lists azure, blue and violet over the references' mean plus 5 points. That
  is the point of the treatment, since the references are warm-led.
- *Vibrancy* (`art.vibrancy-and-busyness`): cast chroma 28.3, inside the references' 11.0 to 28.7, with 0.4 to
  spare. Strong colour is 72.2% of the cast's pixels, nearly twice the references' mean; the floor is set on the
  picked style once there is one. The first probe's inks ran at 29.5 and 37.8 and would have failed the top of this
  band. The style block's "soft and a little chalky" sentence brought them down (section 12).
- *Busyness*: each place's ground alone is at most 4.8% in the figure band, under the accepted plates' 6.55%. The
  composed screens, with figures, cards and interface, run 5.8% (the run) to 21.0% (the Noon Hall at 1024x768),
  inside the references' screens (6.4% to 22.1%). The Noon Hall is the busiest: three figures, the cage and the
  crystals.

**Outlines on their ground** (`measure_all.py outline`, every fight screen and the home). For each ground pixel 3 to
7 px outside a figure, the nearest pixel of the figure's keyline ring and of its body ring are compared (dE 1976). An
outline is lost where both differ from the ground by less than dE 10.

| Screen | Ground L* | Keyline L* | dE keyline | dE body | Lost |
|---|---|---|---|---|---|
| fight_fell 1440 / 1024 | 73.5 / 69.1 | 28.2 / 27.5 | 37.8 / 37.3 | 28.7 / 29.2 | 2.2% / 1.7% |
| fight_salt 1440 / 1024 | 91.5 / 91.9 | 27.4 / 27.4 | 58.5 / 57.9 | 32.6 / 32.4 | 1.5% / 0.9% |
| fight_noon 1440 / 1024 | 88.7 / 88.5 | 33.3 / 32.2 | 59.3 / 60.2 | 39.1 / 36.4 | 0.0% / 0.0% |
| home 1440 / 1024 | 90.4 / 90.4 | 25.5 / 25.5 | 51.6 / 55.1 | 39.8 / 42.6 | 1.0% / 1.8% |

Every figure keeps its outline: at most 2.2% of a screen's edge samples are lost. The
indigo keyline vanishes only on the dark's own indigo, where the light body still reads (`contact/halo_check.png`).
That is why the fight stages figures in the lit middle of the room. The unread arrival is printed in the dark's ink on
purpose and is left out of this measure.

## 10. One face a person

**By eye: both hold** (`contact/wren_poses.png`, `contact/stowe_poses.png`, `contact/all.png`). Wren keeps her cap
with its pale band, short brown hair, white scarf, bone toggles, grey pouch, lilac stockings and the caged splinter in
her sheet, all four poses and the intro. Stowe keeps his white hair tied back, his short white beard, the dusky violet
coat with lilac elbow patches, the bandage on his left hand, the pail in that hand and the long pick in his sheet and
all four poses. I found no pose that dropped or moved an asymmetric detail. The text block names each one and the reference carries
the rest, as PROBE.md found.

**The likeness measure** (`measure.py likeness`, in `measure/measures.json`). Between two poses of one person: Wren
0.26 to 0.52, Stowe 0.25 to 0.53. Between Wren and Stowe: 0.07 to 0.28. Most same-person pairs are above every
cross-person pair. The lowest few (Wren's wind-up against her idle, 0.26; Stowe's wind-up against his hit, 0.25) fall
just under the highest cross pairs (0.27 and 0.28). Both idles are strict profiles and the other poses turn, so the
measure loses them there. Wren's sheet against her poses reads 0.06 to 0.08, and Stowe's 0.17 to 0.28: on a sheet the
face finder takes one of three small faces. The measure is a list for a reader (rules.ts). Here the eye is the
stronger evidence, and the profile idles are what to watch.

**A risk for batch 1.** Two other old men came out with Stowe's white beard: Amos in the intro and the Great Tor's
stone face in the panel. One face a person needs their sheets to set them apart. Amos could be clean-shaven with a dark
moustache and the knitted cap; the Tor could have a crag for a face, with no beard.

## 11. The pose plan, from the start

The first game learned late that an attack which raises a weapon needs a second painting where the blow lands, and
that hit, recover and defeat need a plan before batch 1 (`docs/yard/harness/process/workflow-scripts/yard-43-art-topup-4.js`).
This treatment plans them now.

| Move | Who | Painted or code | What |
|---|---|---|---|
| idle | everyone | painted | a calm, readable stance; code adds the breath (chest rise, scarf or coat lag), each figure on its own phase |
| attack, wind-up | anyone with a tool or weapon: Wren, Stowe, the Noonmen, Maren | painted | the weapon raised; shown during the anticipation |
| attack, contact | the same | painted | the weapon brought down, the blow landing; shown on the cue that shows the damage |
| attack | creatures whose blow is the body: risen stones, salt-eels, the heat-hungry | painted, as the contact frame | the slam, the lunge, the claw at the moment it lands; the anticipation is code (a lean back of 4 to 6 degrees, a squash) |
| hit | everyone | painted | knocked back, guard up, eyes shut; code adds a recoil and a flash in the treatment's own ink (pale sky, never a red tint) |
| recover | everyone | code | an ease from the hit painting back to idle in about 220 ms |
| defeat | people | code | the print lifts: the figure's inks slip out of register by 6 px and fade to paper over about 500 ms, leaving the shadow a beat |
| defeat | risen stones and the Great Tor | code | stone again (the story's own death): the inks go to slate grey and a carved crack crosses them, the figure stays standing |

No figure tips onto its side or puffs into smoke, and no struck figure is tinted red: those belong to the founder.
Weight classes, so no two move alike: small (salt-eels, knockers), medium (Wren and the people), heavy (risen stones,
the heat-hungry, the shell-beast), boss (the Great Tor, Maren, Stowe).

## 12. Cost at the full count, and what the image tool did badly

**What this draft cost.** 37 calls for 28 kept pictures. Four calls went on tuning the style before the poses (the
first probe and Wren's second sheet). Five went on content faults, each redone once or twice. The median call takes
57.7 s of wall time, 33.4 s of it in the image tool. At three at a time, a batch of 15 took 4 min 53 s and a batch of
12 took 3 min 56 s, about 20 s a picture. The other drafts share the tool, so most of the waiting was in its queue.
The draft's folder is 140 MB: 80 MB of raw pictures, at about 2 to 3.3 MB each.

**At the full count.** The count comes from the content (DESIGN 7.2). The enemies and people below are the story's
(synthesis sections 4 and 7). Cards and keepsakes are A3's, so those two rows are guesses. Every place, the run, the
home, frames, icons, stamps and chips are drawn in code and cost no call.

| Kind | How many | Calls each | Calls |
|---|---|---|---|
| Creature enemies (risen stones, wolves, bears, the thawing thing, salt-eels, shell-beast, road-crawlers, serpent, cage-tenders, heat-hungry, the First Thing, the Great Tor, knockers) | about 13 | 3: idle, attack as its contact frame, hit; the idle is the reference, with no sheet | about 39 |
| Enemies with a tool or weapon (Noonmen, the captain, the stair watch, Maren's second, Maren, the household, the steward, Stowe) | about 8 | 5: sheet, idle, wind-up, contact, hit | about 40 |
| Wren | 1 | 5, and a guard pose | 6 |
| People who do not fight (Amos, Hester, Keld, Marl, Tansy, Pip, a knocker) | 7 | 3: sheet, idle, bust | 21 |
| Cards | about 80 (a guess until A3) | 1 | 80 |
| Keepsakes | about 30 (a guess until A3) | 1 | 30 |
| Panels: the intro, the call, four seams, the ending's fixed panels | about 35 | 1 | 35 |
| Pool pieces with no fight (the cache, the knocking, the wreck, the names in the salt, and others) | about 12 | 1 | 12 |
| Total | | | about 263; about 300 with this draft's redo rate (5 of 33 content calls, 15%) |

That is about 100 minutes of image-tool time at three at a time, and about 1.5 GB of raw and matted pictures. It is
under research.md's 445 to 515 because the places are code and a creature needs no model sheet.

**What the image tool did badly.**

1. **It adds people nobody asked for.** A hooded woman wielding the Bluesilver Pick, and a woman at the window of the
   house in the panel. Neither is in the cast, so each breaks one face a person. Fix: every picture without a person
   says so ("No person is seen anywhere"); both redos kept to it.
2. **Its inks run hotter than the references.** The first sheets measured chroma 29.5 and 37.8, over the top of the
   references' band (28.7). "Soft and a little chalky ... the paper's grain and small gouge marks showing through"
   brought the cast to 28.3. Cards still run 32 to 42; the band does not hold them.
3. **It reads names literally.** "The Roots" grew tree roots and "an edge" became a sword. The Act 3 block now says
   "There are no tree roots: the Roots are stone," and the card asks for a mason's chisel.
4. **Warm wood creeps back.** The house planks, the bucket and lit windows came out tan and warm yellow, though the
   story has no flame. The prompts now name grey weathered wood and windows lit green by moss-lamps.
5. **It swaps a prop.** Keld's tongs became a spanner. Left as is here; her sheet at G1 fixes it.
6. **The splinter stays tiny.** The style says no glow, so the light in the well, the story's first image, is a small
   white sliver in the bucket. The intro's code should carry its light in flat rings, as the lampstone's are.
7. **A soft halo in the alpha.** Most figures have a 3 px fringe, where PROBE.md's gate asks at most 2. Matte drops
   the alpha under 16, and no figure shows a glow on any ground.
8. **Lichen in stepped blobs.** The risen stone's lichen patches have stair-stepped edges, which a viewer could read
   as one game's square pixels. Watch for it in batch 1.
9. **Heavy keylines read as near-black.** Wren's figures measure 15 to 25% near-black at the measure's scale (the
   prompt's keyline ink is L* 19.6). The cast stays at 8.4%.

## 13. What is open

Worst first.

1. **The stage's gate cannot read a treatment yet.** `pnpm yard check --stage T6 --game delve` fails both checks with
   "delve has no art run on disk". Its verdict is kept at `measure/gate-T6-verdict.json`. The synthesis names the art
   run and the kept style in `game.json` (LN15). The references the checks read,
   `yard/tools/art/check/references/delve.json`, are the harness's to record (ask `T1-refs`, open). Section 9 gives
   the numbers those checks would read.
2. **Vibrancy has little room.** Cast chroma is 28.3 against a top of 28.7, and the heat-hungry alone runs at 36.
   Batch 1 can drift over. Keep the style block's "soft and chalky" sentence and give bright creatures paler skins.
3. **Unasked people in pictures** (section 12, item 1). It happened in 2 of the 10 pictures that are not figures.
4. **Old men's faces converge on Stowe's** (section 10). Amos and the Great Tor need sheets that set them apart.
5. **The staging is a placeholder** until T3 says whether position matters in a fight (fork K29).
6. **No looker has been asked** "which existing game does this look like?" (research.md 4.2, What chooses). That is the
   judges' job.
7. **The ask `T1-art-poses`** (to graphics: count idle, attack and hit in the art check's coverage) is a change to
   `yard/tools/art/check/game.ts`, and a draft changes no code. This treatment makes all three poses for every
   figure, and a contact frame for those with a weapon.
