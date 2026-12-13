# The Last Train Out of Hell: style draft-1, *Night Line*

Stage T6 (style) of `last-train`, round 1, seat draft-1, 2026-12-13. One treatment, painted. It takes the research's
direction A, sodium violet (research `look.md` section 6), warmed toward rose, and builds every screen the brief asks
for from its pictures and from parts drawn in code.

## On one page

- **The look.** A richly painted storybook finish with one even plum contour line: solid, glossy forms, no hatching,
  no grain. The night of Cow Hell is violet, lit from below, rose at the horizon; lamps, sparks and the hearts of fires
  are small points of lemon and white; brimstone and furnaces burn pale blue. Nothing is near black and nothing is
  orange.
- **Light and clothes are different hues (L58).** The violet and rose belong to the light and the air only. Figures
  stand in a clear light that keeps their own colours: Daisy's cream and cocoa, the Devil's jade waistcoat, the bone
  coats of his hands, slate iron, steel, ash. The prompts carry the split as two blocks, *Light for places* and
  *Light for figures* (section 2).
- **The train is the hero on a fight's screen (LN221, LN222).** The Devil's engine, painted side-on, at the head of a
  row of carriages, one carriage a card. Every card's carriage is its own painted car of one length, coupled on in
  code from the locomotive to the caboose, so an installed card is seen as its own machine: the coal car heaped and
  glowing, the steam hammer's frame, the scrap and shed of the salvage car, the lit windows of the dining car. Daisy
  looks out of the cab window. Smoke and sparks stream back from the stack.
- **A fight in three depths.** The act's painted far country under the sky; the line, where the train runs; the near
  ground, where foes alongside stand at a nearer scale. A foe aboard stands on a roof. Each figure's plate is under its
  feet and its intent over its head as a glyph and a number; an intent that names a carriage rings it in lemon. Over
  each installed carriage, what it will do as its turn comes, the next to fire ringed.
- **The run is the Devil's chart (B5.27).** His printed chart of the line, pinned in the cab: the way taken blacked
  with soot, the ways open lit like a lamp, every line not taken washed out with a red disc at its switch, every stop's
  railroad sign, every fight's trouble mark, the boss drawn at the end, and the engine where she is.
- **The controls in the game's character (L61).** Energy is the boiler's pressure gauge; End turn is the engine's
  whistle on a disc with the words under it; a card's cost is a small gauge; panels are flat.
- **Where things are.** Pictures: `art-runs/yard-last-train/style/draft-1/final/` (raw, mattes and rejected beside
  it). Screens: `.../draft-1/screens/` with `masks/`. Story pictures: `.../draft-1/scenes/`. Scripts:
  `.../draft-1/compose/`. Pose plan: `.../draft-1/poses.json`.

## 1. The look

### The style paragraph

A painted Western night at the bottom of the underworld. The air is violet, darkest at the top of the sky and rising
to rose along the horizon, as a sodium-lit haze is; the land under it is pale (bone dust, blue-grey slag, ash) and the
far things on it are violet silhouettes that pale with distance. Fire never paints the sky: it is small and hot, lemon
and white at its heart, pale blue in a brand or a furnace mouth. Figures are solid and glossy, drawn round with one
plum line, lit clear so their own colours read true against the violet, with a thin rose rim along their backs where
the night catches them. Iron is slate, steel is pale, cloth is bone and jade. Shapes are big and few; nothing is
hatched; detail is kept to what reads at a glance.

### Colour by role

| Role | Colour | Where it is |
|---|---|---|
| The light and the air | violet, lilac, rose | skies, haze, smoke lit from below, the rim on every figure |
| Lamps, sparks, the heart of a fire | lemon and white | headlamps, cab windows, the firebox, sparks, the coal car's embers, the trestles burning in Act 3 |
| Brimstone and furnaces | pale blue | the branding fires of Act 1, the furnace mouths of Act 2, the brand hand's iron |
| Iron | slate, never black | the engine, the cars, Model One, the Devil's hat and boots, Clinker's soot |
| Steel | pale steel grey | rods, wheels, bands, the cowcatcher, the hound's collar, fittings |
| Cloth and lining | jade, bone | the Devil's waistcoat, Clinker's neckerchief, the engine's lining, the brand hands' dust coats |
| The hero | cream and a red-brown cocoa, a lemon ear tag | Daisy, and only Daisy, wears the lemon tag; her patches are the cast's only red (2% to 3.5% of her pixels) |
| Danger | one red, small | the chart's danger flags, the discs on lines not taken and the Devil's brand stamped on his chart; nothing else |
| The line round every shape | deep plum | every picture; code-drawn parts use the same plum |

Black is drawn as slate or charcoal, and the measured near-black of the cast is in section 7. The one red is drawn by
code on the chart and never painted.

### Each place, dark and light

From story section 5.2, the light and the ground of each act, and what this treatment makes of them.

| Act | Ground | Light | Dark | Drawn here as |
|---|---|---|---|---|
| 1, *The Low Country* | bone-pale dust, grey-green dead grass | the violet dusk that never ends; branding fires burn blue | plum shadow under the pens | rows of empty pens and fences to the horizon, pale blue brand fires on posts, a dead tree, and the Drovers on the skyline as enormous riders in the smoke |
| 2, *The Steerworks* | blue-grey slag, cinder | blue-white furnace fire, white steam | iron blue | foundries, cranes and chimneys in iron blue, furnace mouths burning blue, steam lit rose from below, and the Company Town rolling far off on wheels |
| 3, *Over the Moon* | pale ash, violet rock | a lime moon shining up from below; rose and lemon first light on the rim; the trestles burn | bottle green | violet canyons crossed by trestles, the lime moon in the canyon below the line, a trestle burning lemon-white, the Devil's riders in the smoke |
| Home | the cab's floor | the firebox's lemon-white, the lamp | slate iron | the cab side-on: gauges, throttle, whistle cord, the chart pinned up, his coat on its hook |

## 2. The prompt blocks

Every prompt is put together from these blocks by `art-runs/yard-last-train/style/draft-1/compose/jobs.py`, which
reads the first fence under each heading below. What each figure is and how it stands is in that script. No block
names a game, an artist or a work: the look is said in its own words, and creatures by their silhouettes. A figure
takes *Light for figures*; a place, a card, a story picture and a fitting take *Light for places*.

### Core block

```
Style: a richly painted 2D game illustration, finished like a hand-painted storybook plate: solid, weighty forms modelled with soft painted light and shade, crisp glossy highlights on iron and steel, and a clean contour line of deep plum the same weight round every shape. Shapes stay bold and simple, with big readable silhouettes. No hatching, no engraved lines, no grain, no photographic texture, no fussy small detail. Lamps, sparks and the hearts of fires are small points of lemon and white. Nothing is near black: the darkest tones are a deep slate blue and the deep plum of the line. No orange, no gold, no brass, no copper, no red, no rust and no warm orange-brown anywhere: every fire burns lemon-white, pale blue or rose.
```

### Light for places

```
The light is a violet night lit from below: the sky and the air glow violet and rose like a lamplit haze, and everything standing in it carries a thin rim of pale rose light along its back and top edges.
```

### Light for figures

```
The figure stands in a clear, cool, nearly white light that shows its own colours true: the violet of the night does not tint it, and its greys stay neutral grey. Only a thin rim of pale rose light runs along its back and top edges.
```

### Figure closing

```
One flat colour on each large part, with two soft steps of shade; fur, hair and cloth are drawn as a few big shapes, never as many small strands or folds. Faces are big and clear, the eyes easy to read at a small size.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, rails, cast shadow, reflection, glow, smoke, steam, sparks or motion lines.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### Object closing

```
One object alone, centred, in three-quarter view, filling about 70% of the canvas, drawn as a small treasure in the same painted style. Background: fully transparent, with no shadow, glow, smoke or sparks.
```

### Card closing

```
A card's picture: one clear subject, large and centred, read at a glance at a small size, with a simple background of the place's own sky and ground. No border, no frame, no text, no letters, no numbers.
```

### Panel closing

```
A wide story picture, composed so the main figures are large and read at a glance. No border, no text, no letters, no numbers, no speech balloons.
```

### Backdrop line

```
A wide background for a side-on game scene, seen side-on at eye level, the far distance only: no figures, no animals, no railway track and nothing in the foreground. The horizon sits a little below the middle of the picture, and below it the ground is a plain, flat, quiet band of the place's ground colour with nothing standing on it. No text, no letters.
```

### No-text line

```
No text, letters, numbers, signs with writing, logos or trademarks anywhere.
```

## Character colours

- **Daisy**: Her hide is creamy white with big irregular patches of a true cool cocoa brown, like strong coffee, never mauve, violet or pink and never reddish or orange; one patch covers her left eye and ear. Her muzzle and the inside of her ears are a soft greyish pink, her hooves pale ash grey, her eyes large and dark. A plain bright lemon-yellow plastic tag, a cool greenish yellow and never gold or mustard, hangs in her left ear with nothing written on it.
- **The Devil**: His face and hands are a pale ash grey, never red, with a neat white moustache and small pale lemon eyes. His shirt is white, its sleeves rolled to the elbow; his waistcoat is deep jade green with pale steel buttons, and a thin jade string tie hangs at his collar. His hat, trousers and tall riding boots are a deep charcoal so dark it reads as black, never pure black. His two short horns are pale bone. His thick tally book is bound in jade-green cloth.
- **Clinker**: His whole body is a deep charcoal-grey soot, so dark it reads as black but never pure black, with ash-grey smudges, his big round eyes lemon-white, the inside of his mouth soft greyish pink. His neckerchief is jade green. His shovel's blade is pale steel and its long handle pale ash wood.
- **The brand hand**: His skin is grey-green like dead grass, his long dust coat pale bone with a ragged hem, his wide hat bone grey, his shirt and trousers a dark neutral grey, his gloves and boots ash grey. The end of his long iron burns with a clean pale blue flame like a gas jet.
- **Model One**: Its iron is a muted grey-blue slate with pale steel rivets and bands; the seams of its boiler and its open grate glow lemon-white hot.
- **The hound**: Its short coat is a pale ash grey, a neutral grey with no violet in it, shading to a darker charcoal grey along its back, its muzzle and paws charcoal, its eyes glowing lime green; its collar is pale steel.
- **The engine**: Its iron is a glossy, muted slate: a dark greyish blue that reads as black at a distance but is never near black, its tops and curves catching long pale steel-grey highlights; it is lined with fine jade-green stripes; its rods, rails, bands and cowcatcher are pale steel; its cab and tender sides are the same dark slate with jade lining; its headlamp glass glows lemon-white.
- **The cars**: each car's frame and trucks are the engine's slate with jade lining and steel wheels; a card's car is painted by what the card does: lemon yellow for the cars that make Heat, azure for the cars that strike, jade green for the cars that bring cards and energy. A free car and the caboose stay ash-grey and slate.
- **The herd aboard**: one black and white, one pale dun, one soft grey; real cattle, no tags, no brands.

## 3. The cast, by silhouette

One face, one person: every pose of a figure was painted from its idle or its model sheet given to the image tool as a
reference, and the story pictures from the sheet, the Devil's idle and the engine. Each is read by its outline first.

| Figure | Id | Silhouette | Colours | Pictures |
|---|---|---|---|---|
| Daisy | `player` | a lean dairy cow side-on, square hips, ears out sideways, no horns | cream with cocoa patches (one over her left eye), the lemon tag | sheet, idle, attack (a headlong leap, forehead first), hit (rocked back, eyes shut) |
| The Devil | `villain` | a very tall narrow gentleman, a flat wide hat with two horns through its crown | ash-grey skin, white moustache, white shirtsleeves, jade waistcoat and string tie, charcoal hat and boots, a jade tally book | idle |
| Clinker | `stoker` | a knee-high round imp leaning on a shovel taller than he is | charcoal soot, lemon-white eyes, jade neckerchief, steel shovel | idle |
| A brand hand (Act 1) | `brand_hand` | a tall stooped imp in a long ragged coat and wide hat, with a long iron | grey-green skin, bone coat, the iron's end burning pale blue in the Devil's brand | idle, attack (the iron swung down), hit (knocked back, hat askew) |
| Model One (Act 2) | `model_one` | a fat riveted boiler on four rail wheels with two long jointed crane arms | muted slate, steel rivets, seams and grate glowing lemon-white | idle, attack (one arm slammed down), hit (rocked back, arms flung up) |
| A hound (Act 3) | `hound` | a huge lean greyhound, long jaws, whip tail | ash grey, charcoal muzzle and paws, lime eyes, steel collar | idle, attack (full-stretch leap), hit (thrown back on its haunches) |
| The herd aboard | `herd` | three cows in a row, ears blown back | black and white, dun, grey | idle |
| The engine and tender | `engine` | a long 19th-century side-on locomotive: cowcatcher, square headlamp, tall flared stack, two big drivers and a rod, a tall cab with one square window, a low tender heaped with coal | charcoal slate iron lined in jade, steel rods, a lemon headlamp | idle |
| The cars | `car_*` | one length each, two trucks; what sits on each is its card's machine | charcoal frames, each card's car painted by what it does (section 4) | idle, six of them |

The bystander is Clinker, who stands in the home with Daisy. Model One has a pressure gauge and a grate on its front;
neither is drawn as a face, and it has wheels, not legs (look-19, rails-37).

## 4. The train (LN221, LN222)

**Painted, not built.** The theme's kind of game is not made of blocks, and the owner asked for a fully rendered
locomotive, so every part of the train is painted. A built treatment was not tried (`L13`'s built route takes only
models of cubes; research Q-look-1).

**One picture a part, coupled in code.** The engine and tender are one painted picture. Every card has its own
painted carriage, made from the engine as a reference so its iron, wheels and lining match, and finished to one
length (`CAR_LENGTH`, 0.42 of the engine and tender, in `compose/finish.py`), its wheels' tread on the bottom of its
picture. `compose/screens.py` couples them on in carriage order, the engine at the right, each car to its left with a
coupling's gap, and the caboose at the back. Installing a card couples its car on, and the train grows; a destroyed
car is taken off, and the train closes up (pose plan, section 9).

**How an installed card is seen (Q-look-2, Q-house-7).** By its own outline and by one colour. Its outline is the
card's machine on the car: the coal car's heap and shovel, the steam hammer's frame, the salvage car's shed and scrap,
the dining car's row of lit windows. Its colour is the car's paint, by what its card does, one of three: lemon for
the cars that make Heat, azure for the cars that strike, jade for the cars that bring cards and energy. The same
colour runs as a stripe under the card's picture in the hand. At the smallest size a car is about 125 by 45 px, and it
reads by both. A carriage is a figure on the stage and the place its card sits: a press on it opens the card.

**What it will do, and in what order (Q-order-14).** Over each installed car, a chip says what it will do when its
turn comes, as a glyph and a number (Heat 2, a blow of 12, a card, an energy). The first to fire, the one nearest the
locomotive, is ringed in lemon. Firing runs from the locomotive back to the caboose, which is the screen's right to
left: the order is the train's own.

**Daisy at the cab window (Q-cows-7, Q-look-6).** She drives on four legs. In a fight she is seen at the cab's
window, her head and her lemon tag framed in it: the only cow in the cab, and the only lemon tag. Her full figure
stands in the home and in the story pictures. Her attack and hit poses are her window's attack and hit.

**Smoke, sparks, motion (LN221).** Drawn in code: lilac-grey billows streaming back from the stack, lit rose from
below, with lemon sparks; dust streaks on the ground. The wheels and rods are painted on the engine; turning them is
the client's (pose plan).

**What the herd looks like.** The damned the train has picked up ride on the tender's coal and the roofs, in the
open (story 5.3); the herd figure stands on the tender in the Act 2 and Act 3 fights.

## 5. What is drawn in code

| Part | Where | How |
|---|---|---|
| Near ground, embankment, ballast, ties, the rail; a second, nearer track in Act 2 | `grounds.py` | each act's ground colours (section 1); a plum shade toward the bottom; a few tufts; dust streaks |
| The sky above a backdrop | `grounds.backdrop` | the backdrop's own top colour carried up and darkened |
| Smoke and sparks | `grounds.smoke` | blurred billows, rose underlight, lemon sparks |
| Plates | `parts.plate` | flat plum panel: Block's shield and number, health as numbers and a bar in the owner's ink (jade for the train, rose for a foe), status chips under it |
| Intent tokens and status chips | `parts.chip`, `parts.glyph` | a flat chip, a glyph and the number: a blow (a burst), the Devil's brand, a ladder (boarding), a carriage (what an intent aims at), a broken rail, Heat (a flame), a rise, an energy gauge, a card |
| Target | `screens.Screen.target` | lemon corner brackets round the carriage an intent names |
| Card frames and rarity | `parts.card` | a flat plum card; its frame line and two rivets in its rarity's colour (steel, jade, lemon) and a rivet at its foot; its cost as a small gauge; both uses written on its face (play, install) |
| Energy | `parts.gauge` | the boiler's pressure gauge: a needle and the number (L61) |
| End turn | `parts.whistle_button` | the engine's whistle and a puff on a flat disc, "End turn" under it (L61) |
| Draw and discard | `parts.pile` | a card-stack glyph and the count |
| The run bar | `parts.run_bar` | act and place, health, scrip, the herd aboard, fittings, the deck |
| The Devil's brand | `parts.brand_mark` | a bar with a horn curving up at each end: his own mark, on the chart and in the Brand intent |
| The chart (the run) | `chart.py` | section 6 |

## 6. The screens

Composed by `compose/screens.py` at the size grid's largest and smallest, 2560 by 1440 and 1024 by 768, into
`art-runs/yard-last-train/style/draft-1/screens/`, each with its figure mask in `masks/`; the two story pictures into
`scenes/`. Every number, card text, car order and stop is a stand-in for T3, A1 and T7.

| Screen | What is on it |
|---|---|
| `1-the-Low-Country-fight` | *The Brand Crew*, Aboard: a brand hand on the free flatcar's deck swinging his iron, its intent the Devil's brand on the steam hammer car (ringed); a second running alongside to climb on, a blow of 7 and a ladder. The train: engine, coal car, steam hammer car, a free car, the caboose |
| `2-the-Steerworks-fight` | *Model One*, Alongside, on the works line nearer the camera: two blows of 6 at the salvage car (ringed), stronger by 2. The herd on the tender |
| `3-Over-the-Moon-fight` | *The Hounds*, Alongside: one leaping, a blow of 9; one closing to board the caboose (ringed). Block 12 on the train's plate, Heat 11. The dining car coupled on |
| `4-the-run` | Act 1's chart (section 6.1 below) |
| `5-the-home` | The cab: the firebox, gauges and throttle, the whistle cord, the chart pinned up, his coat on its hook; Clinker at the firebox, Daisy at the throttle; Clinker's line from the call (LN213, as the owner gave it); Carry on and The chart |
| `scenes/1-intro-the-road-down` | The intro's first picture, whole, with the owner's first clause under it (LN210) |
| `scenes/2-the-Devil-rides-up` | Act 1's midpoint: the Devil on his black horse beside the cab, touching his hat; his first line |

**The fight's three depths (Q-look-5, Q-look-7).** The backdrop's horizon is at 44% of the screen's height, the
rails at 50.5%, and a near foe's feet at 74.5%. The train fills the line from edge to edge. Foes alongside stand on
the near ground under it at a nearer, larger scale; a foe aboard stands on a roof at the train's scale; a foe ahead
would stand on the line beyond the locomotive. The hand is along the bottom, the energy gauge at the left, End turn
at the right: the kind's layout, with the train in the hero's place.

### 6.1 The run: the Devil's chart (B5.27-run-page)

His printed chart of the act's line, pinned on the cab wall, in plum ink on bone paper washed rose by the night; the
range along the top in violet, the pens' fences in rows, a dry creek in blue. The line runs left to right, from the
yards (Pen Ultimate) to the boss drawn at its end, the Hangman Express with its crane and hook. Story 6.2's shape:
one line through rows 0 to 2, three lines from the first switch, the junctions at rows 6 and 10 (Cud Junction, Tally
Point), water at row 11.

| What a glance must say | How it is drawn |
|---|---|
| Where she is | the engine itself, small, on her stop, in a lamp's glow |
| The way taken | blacked with soot, thick |
| The ways open | lit lamp-lemon, and the next stops' discs lit |
| The ways shut | washed out, each with a red disc just past its switch; every stop the line can no longer reach washed out |
| What each stop is | the railroad's sign in a bone disc: soot cross (Fight), red danger flag (Hard fight), whistle-stop board (Pick-up), a halt with a question mark (Unknown), a siding with a car (Find), a water tower (Water), a handcar (Shop), the boss drawn whole |
| Where a fight's trouble comes from | a rose mark beside its sign: a gate across the rail (Ahead), two lines side by side (Alongside), a ladder (Aboard) |
| What the signs mean | the key in the corner, in the story's key words |
| Whose chart it is | the Devil's brand stamped in the corner; Clinker's soot smudges by the stops he marked |

## 7. The measures

All from the art check's own code: `pnpm yard art check <folder> --game last-train` for the verdicts, and its
`measure.py` and `screen.py` for each picture's and screen's numbers (outputs in this seat's scratch folder). The
references are the research's 49 (`yard/tools/art/check/references/last-train.json`): red plus orange 12.8%, chroma
6.0 to 19.1, near-black 34.3%. No style is picked yet, so the vibrancy floor, the busy line, the screens' line, the
outline line and the scenes' lines are not recorded, and those readings are undecided.

### The cast and the pictures

`art check final`: UNDECIDED (no part failed).

| Reading | Value | Verdict |
|---|---|---|
| Red plus orange, the cast's 23 pictures | 0.6% (the references 12.8%) | pass |
| Dominant hue of the cast | green 2.5% (yellow 1.9%, azure 1.7%, rose 1.4%) | printed |
| Near-black, the cast | 13.0% (the references 34.3%) | printed |
| Chroma, the cast | 13.9 (the references 6.0 to 19.1) | inside the band |
| Strong colour, the cast | 9.2% | undecided: no floor until a style is picked |
| Busiest plate's figure band | 13.4% (the cab) | undecided: no line |
| Consistency | 22 figures, 0 faults, none touching its canvas's edge | pass |
| Likeness | Daisy's nearest look-alike is the herd (0.355); no pair of different people near | listed |

Each picture (kind as the check reads it: figures inside their alpha, plates cover-cropped to 1920 by 1080):

| Picture | Red + orange | Near-black | Dominant | Chroma | Strong colour | Edges |
|---|---|---|---|---|---|---|
| bg.home.cab | 0.2% | 8.6% | violet | 32.2 | 79.8% | 14.1% / band 13.4% |
| bg.low_country.line | 0.0% | 0.0% | violet | 48.3 | 98.1% | 3.4% / band 6.9% |
| bg.over_the_moon.trestles | 0.4% | 0.2% | violet | 43.3 | 97.4% | 5.1% / band 8.7% |
| bg.steerworks.flats | 0.0% | 0.6% | blue | 48.3 | 98.7% | 6.1% / band 10.8% |
| card.coal_shovel | 0.5% | 30.1% | violet | 36.0 | 64.8% | 24.9% |
| card.dining_car | 2.4% | 11.6% | violet | 51.1 | 86.9% | 29.3% |
| card.runaway_boiler | 0.3% | 0.5% | violet | 54.5 | 94.0% | 41.6% |
| card.steam_hammer | 0.5% | 0.0% | violet | 44.4 | 95.3% | 27.1% |
| char.brand_hand.attack | 0.0% | 13.5% | azure | 8.7 | 4.2% | 28.2% |
| char.brand_hand.hit | 0.0% | 14.0% | azure | 9.0 | 2.4% | 34.4% |
| char.brand_hand.idle | 0.0% | 13.2% | rose | 8.8 | 2.8% | 35.0% |
| char.car_caboose.idle | 0.5% | 16.1% | green | 13.7 | 10.5% | 39.1% |
| char.car_coal_shovel.idle | 0.6% | 9.8% | yellow | 32.1 | 33.5% | 33.8% |
| char.car_dining_car.idle | 0.0% | 8.1% | green | 21.2 | 29.2% | 40.5% |
| char.car_empty.idle | 0.0% | 11.3% | green | 10.8 | 7.8% | 32.4% |
| char.car_salvage_crew.idle | 0.0% | 15.9% | green | 23.5 | 28.7% | 41.2% |
| char.car_steam_hammer.idle | 0.0% | 11.9% | azure | 29.8 | 44.0% | 46.7% |
| char.engine.idle | 0.0% | 28.0% | green | 11.0 | 6.2% | 31.8% |
| char.herd.idle | 2.1% | 9.5% | orange | 12.9 | 4.1% | 19.1% |
| char.hound.attack | 0.3% | 15.5% | rose | 8.4 | 4.6% | 20.7% |
| char.hound.hit | 0.0% | 13.0% | rose | 8.3 | 2.8% | 26.2% |
| char.hound.idle | 0.0% | 13.8% | rose | 7.7 | 3.4% | 21.7% |
| char.model_one.attack | 0.0% | 12.6% | magenta | 10.4 | 2.1% | 43.1% |
| char.model_one.hit | 0.0% | 12.2% | magenta | 10.0 | 1.8% | 44.5% |
| char.model_one.idle | 0.0% | 12.9% | rose | 11.5 | 2.3% | 38.8% |
| char.player.attack | 3.5% | 7.8% | red | 15.1 | 5.0% | 16.0% |
| char.player.hit | 2.4% | 7.8% | red | 15.6 | 3.2% | 16.1% |
| char.player.idle | 2.0% | 7.7% | red | 15.9 | 3.3% | 16.0% |
| char.stoker.idle | 1.0% | 14.1% | emerald | 11.4 | 6.6% | 18.1% |
| char.villain.idle | 0.0% | 26.8% | rose | 10.9 | 1.0% | 27.1% |
| panel.devil_rides_up | 1.6% | 9.3% | magenta | 28.0 | 76.9% | 46.8% |
| panel.intro_road | 3.2% | 3.2% | magenta | 39.0 | 87.9% | 29.1% |
| relic.bell | 0.0% | 13.2% | violet | 31.7 | 80.7% | 21.3% |
| relic.big_whistle | 0.0% | 14.1% | blue | 29.8 | 78.3% | 20.1% |
| relic.headlamp | 0.0% | 16.1% | blue | 28.6 | 66.8% | 21.3% |
| sheet.player | 1.0% | 4.8% | rose | 14.0 | 3.4% | 0.0% |

### The screens

`art check screens`: screens and outline undecided (no line recorded); the four scene readings fail as "read against no
line", because the references record no scene line before a style is picked (section 11).

| Screen | Red + orange | Near-black | Leads | Chroma | Strong colour | Hues held | Figure band | Figures, worst outline (median dE / share under 10) |
|---|---|---|---|---|---|---|---|---|
| `screens/1-the-Low-Country-fight.1024x768.png` | 0.1% | 2.2% | violet | 31.1 | 55.6% | 2.69 | 16.8% | 6; 18.8 / 14.6% |
| `screens/1-the-Low-Country-fight.2560x1440.png` | 0.1% | 1.6% | violet | 29.4 | 51.1% | 2.59 | 14.9% | 6; 37.7 / 5.5% |
| `screens/2-the-Steerworks-fight.1024x768.png` | 0.1% | 2.6% | violet | 33.3 | 62.0% | 3.33 | 18.9% | 6; 19.2 / 6.5% |
| `screens/2-the-Steerworks-fight.2560x1440.png` | 0.0% | 1.6% | violet | 32.0 | 61.9% | 3.22 | 19.2% | 6; 24.6 / 13.8% |
| `screens/3-Over-the-Moon-fight.1024x768.png` | 0.3% | 2.5% | violet | 27.4 | 52.5% | 3.59 | 21.3% | 7; 24.4 / 2.3% |
| `screens/3-Over-the-Moon-fight.2560x1440.png` | 0.4% | 1.7% | violet | 24.9 | 45.9% | 3.44 | 17.3% | 7; 22.1 / 3.4% |
| `screens/4-the-run.1024x768.png` | 0.2% | 3.5% | magenta | 14.1 | 20.2% | 4.14 | 12.4% | - |
| `screens/4-the-run.2560x1440.png` | 0.1% | 1.5% | blue | 14.6 | 25.6% | 3.33 | 7.5% | - |
| `screens/5-the-home.1024x768.png` | 0.4% | 5.5% | violet | 31.0 | 76.6% | 3.82 | 14.1% | 2; 26.5 / 0.4% |
| `screens/5-the-home.2560x1440.png` | 0.3% | 6.8% | violet | 31.1 | 77.6% | 3.68 | 15.5% | 2; 23.4 / 0.1% |
| `scenes/1-intro-the-road-down.1024x768.png` | 2.2% | 2.1% | violet | 35.7 | 91.2% | 2.59 | 12.7% | - |
| `scenes/1-intro-the-road-down.2560x1440.png` | 2.8% | 2.8% | violet | 37.6 | 89.2% | 2.89 | 11.8% | - |
| `scenes/2-the-Devil-rides-up.1024x768.png` | 1.1% | 6.1% | violet | 28.2 | 83.9% | 3.28 | 16.8% | - |
| `scenes/2-the-Devil-rides-up.2560x1440.png` | 1.4% | 8.3% | magenta | 28.1 | 79.1% | 3.85 | 15.4% | - |

Beside the first game's accepted screens (the only accepted screens the harness holds: hues 3.83 at the least, figure
band 12.1% at 1024 and 10.7% at 2560), these fights hold fewer hues (2.6 to 3.6: the violet sky leads every one) and
a busier figure band (15% to 21%: the painted train's wheels and rivets and the Steerworks' cranes). Both are this
treatment's real costs, said in section 12.

**No figure loses its outline.** The worst figure on any screen keeps a median difference of 18.8 at its edge, with
14.6% of its edge under 10 (the brand hand alongside, bone coat on the Low Country's grass, at 1024). The first round's
Model One, slate on slate-blue slag, had 33.7% of its edge under 10; the Steerworks' near ground was lightened for it.

## 8. What belongs to other works, and how this draft keeps off it

From the research's list (`docs/yard/last-train/research/belongs/`); every prompt was checked against its match strings
by `compose/jobs.py` (`banned`) before a job was written, and no prompt names a game, film or person.

| Row | What belongs to that work | How this draft keeps off it |
|---|---|---|
| look-2, look-3 | Darkest Dungeon's side-on line of four heroes against four foes, inked black, torch-lit; its panel and torch meter | one train, not a party; plum line, no black; violet night, no torchlight; the shell's flat plates; energy as a pressure gauge |
| look-4, look-5 | Monster Train's three stacked floors inside a train, the burning heart on top | the train from outside, side-on, one carriage after another along one line; nothing burns on top; violet, not fire-lit iron |
| look-10 | Slay the Spire's painted figures, its banner card frame and round cost gem | the shell's flat card in plum with a rivet rarity mark, the cost as a small pressure gauge, both uses on its face; the kind's layout (hero left, foes right, hand below) is anyone's |
| look-11 | Hard West 2's posse riding beside a train by blue moonlight | a violet night, not blue; the riders are the Devil's own (the Drovers), enormous in the smoke, and the Devil alone rides beside the cab |
| look-18, look-24 | Last Train Home's and Metro Exodus' armoured trains | a 19th-century engine side-on, painted, never armoured |
| look-19, rails-6, rails-37 | a train with a face and legs; a face on a smokebox | the smokebox is a smokebox; no foe has a face on a machine's front (Model One's gauge and grate are kept plain) |
| look-20 | The Final Station's side-on pixel train under pastel skies | painted, not pixel; a violet night, not pastel day; large on screen, each carriage its card's machine |
| look-22 | Sunless Skies' flying locomotive from above | on rails, side-on |
| look-25, look-26 | FTL's cutaway rooms; Spiritfarer's buildings stacked on a deck | the outside of each car, one card a car, along the line |
| underworld-48 | a rider with a flaming skull | the Devil has a face, a moustache and a hat; nothing burns on him |
| underworld-52 | the Devil's herd of red-eyed cattle chased across the sky by ghost cowboys | the enormous riders in the smoke are the Devil's Drovers (story 8.1) on the skyline; no cattle in the sky, nothing chased there |
| underworld-65 | a red trickster Devil | ash-grey skin, a gentleman's clothes, never red |
| rails-16 | Colt Express's roofs-and-insides train | foes stand on roofs; there is no inside layer and no programmed pile |

## 9. The pose plan

`art-runs/yard-last-train/style/draft-1/poses.json` in the pose-plan shape (`yard/games/<game>/style/poses.json`):
painted idle, attack, hit and defeat; a boss adds a contact frame; the shell's code moves do the rest.

| Move | Painted or code | Every figure | The train |
|---|---|---|---|
| Idle | painted; code `bob` or `sway` | standing ready | the engine idles on the line; the rods turn and the smoke streams (the wheels and rods painted as a layer of their own at the full count) |
| Attack | painted contact frame; code `lunge` in and out | the moment of the blow: the iron down, the arm slammed, the leap at full stretch, Daisy's forehead | each installed car fires in carriage order from the locomotive: it lifts on its springs (`bob`), its chip lights, its machine's own effect (the hammer drops, the coal glows) |
| Hit | painted; code `knock`, `flinch`, `shake` | recoiling, eyes shut | the car hit shakes and flashes rose; the train's plate takes it |
| Recover | code `recover` | the hit eased back to the idle | the car settles |
| Defeat | painted at the full count | down or fleeing | a destroyed car tips off the rails and the train closes up (`slide`); installing a card couples its car on from the back (`slide`) |
| Contact (bosses) | painted | the Hangman's hook on the back car; the Town's newest model; the Devil's hand on the cab rail | |

## 10. What it costs, and what the image tool did badly

**This draft.** 71 generations for 36 kept pictures, each about 40 to 60 s of wall time, three at once, so about 20 s
of tool time a picture when the tool is free. The drafts shared the tool: most of the wall time here went queued
behind the other seats' batches on the machine's image lock. Of the 35 not kept, all in `rejected/`: 4 style probes,
25 for one decision (the light split, section 1), 4 cars repainted, and 2 faults (the herd's roof, the dining card's
cows).

**The full count, estimated.** From the story's cast and pool: the hero 5, the Devil 7 (a sheet; on foot and riding,
four poses and a contact), the crew 8, three bosses 16, about 29 foes at 4 poses 116, about 20 people, about 80 card
pictures and 80 car pictures (every card's car is its own picture, LN222), 25 fittings, 10 places, about 40 story
pictures, 10 sheets: about 430 pictures. With one redo in four, about 540 generations: about 3 hours of tool time
with the tool to itself, and about 0.8 GB of raw pictures (1.5 MB each) beside their mattes and finals. The car pictures are the cost this game adds: if 80 is too many, cars can be shared by a card's role (a
dozen bodies with the card's own machine changed), which this draft did not try.

**What the tool did badly.**

| What | How it showed | What fixed it |
|---|---|---|
| The light's hue spread onto every figure | the first cast's figures all violet and magenta, chroma 24, beyond the band, the light and the clothes one hue (L58) | two light blocks: violet for places, a clear light for figures |
| Over-correction | the second cast nearly grey (strong colour 4.9%) | the installed cars painted by role in lemon, azure and jade (strong colour 9.2%) |
| Named colours drift | "lemon" came out mustard-gold; "cocoa" came out mauve, then red-brown; "black" iron came out 60% near-black | naming what not to be ("never gold or mustard", "never near black") |
| A flat, toy finish | "gouache poster" gave a vector-flat engine | "richly painted storybook plate", glossy highlights |
| Things not asked for | a roof under the herd; cattle skulls and bones on the ground of the Devil's panel (twice); the dining car's cows sitting at a table with mugs like people | the herd and the card redone with what must be absent said; the skulls left, and named for the story's reader (section 12) |
| Look-alikes in a crowd | the intro's whole herd is brown and white like Daisy | she is told by her lemon tag and her place at the front; the story's picture asks for nothing else |
| Car lengths | each car a different length in its picture | finished to one length in code |

## 11. The research's questions for T6, answered

| Question | Answer here |
|---|---|
| Q-look-1: painted or rendered? | painted, the train and every ground's far distance; the near ground and the line drawn in code in the same palette (section 4) |
| Q-look-2: how does an installed card change its carriage? | its own outline (its machine on the car) and its car's paint by role (section 4) |
| Q-look-3: which ground keeps fire under the line? | a coloured night: violet sky, fire small and lemon-white or pale blue; every screen 0.4% red plus orange or less |
| Q-look-4: vibrancy against the references' band | the cast sits inside the band (13.9); the vibrancy is the night's (screens' chroma 25 to 33, strong colour 46% to 78%) and the cars' paint |
| Q-look-5: where do foes stand? | alongside on the near ground, aboard on a roof, ahead on the line past the locomotive (section 6) |
| Q-look-6, Q-cows-7: the cow as the hero | on four legs, at the cab window, the only lemon tag; whole in the home and the story pictures |
| Q-look-7: still a deckbuilder's fight? | the hand along the bottom, the plates under the figures, intents over the foes, energy and End turn at the corners |
| Q-look-8: a Gothic underworld that is not busy | no hatching; detail kept to the far plates and the train; the near ground plain. The figure band still reads 15% to 21% (section 7) |
| Q-order-14: which carriage fires next? | the chip over each car, the next ringed in lemon, in the train's own order |
| Q-house-7: a carriage, figure or zone? | both: a painted figure on the line and the place its card sits |
| Q-rails-11: a locomotive of no other work's | no face, no legs, a 4-4-0 of its own in charcoal and jade |
| Q-underworld-9: which Western staples | the brand (his own mark), the round-up's pens and fences, the black horse, the riders in the smoke, the trestles; no crossroads, no poker hands, no Native spirits |
| Q-genre-8: not Monster Train | outside and side-on, violet not fire-lit, the train's order as its firing order |

## 12. Decided here

Each is a choice the owner could have been asked; each says how to overrule it.

| Decided | Instead of | Why | To overrule |
|---|---|---|---|
| Direction A, sodium violet warmed toward rose | B (lime), C (yellow), D (azure), E (engraved grey) | the seat's direction; the research's measures put fire under a lit violet night at 2% to 20% red plus orange | pick another draft's direction |
| Painted, not built | a built train of cubes | the theme's kind is not made of blocks; the owner asked for a fully rendered locomotive | ask for a built treatment |
| The light split: violet for places, a clear light for figures | one light over everything | the first cast took the light's violet (chroma 24, one hue on light and clothes, L58); the split brought it inside the band and kept figures clear of their ground | merge the two light blocks in section 2 |
| Black drawn as charcoal slate | true black, as the story's engine and coat are | near-black: the first engine was 60% near-black | change the iron's colour line |
| Every card has its own painted car, painted by role (lemon Heat, azure strikes, jade cards and energy) | cars drawn in code; one painted train a state; plain cars | LN222: a card reads on the train by outline and colour; the all-grey second cast measured 4.9% strong colour | drop the paint line from `CARS` in `jobs.py`, or set the roles with T3 |
| The fight in three depths, the train along the line edge to edge, foes alongside larger on the near ground | the hero figure at the left, foes at the right | LN221 asks for the whole train side-on; the near ground keeps foes readable at 1024 | move the foes to the line ahead of the locomotive |
| Daisy at the cab window in a fight | her full figure on a roof or the footplate | the story has her driving, on four legs, a hoof on the throttle | stand her on the tender |
| Energy as the boiler's gauge, End turn as the whistle | plain buttons | L61, in the game's own character, plain words kept | swap the parts in `parts.py` |
| The near ground of each act coloured (dead-grass green, pale slag, sage ash) | plain dust | the Steerworks' Model One lost its outline on slate-blue slag (33.7% of its edge under 10) | the `near` colours in `grounds.py` |
| Clinker as the bystander | the Cash Cow | he stands in the home every act opens in | paint the Cash Cow from the sheet's style |

## 13. Open

- **The hues and the busy band, against no line yet.** The fights hold 2.6 to 3.6 hues and a figure band of 15% to 21%;
  the first game's accepted screens held 3.83 and 12.1% at 1024. The violet sky leads every fight; the train's spokes
  and rivets are the band's edges. If the owner reads these as too samey or too busy, the cheapest change is the
  backdrops: the Steerworks plate holds the most detail.
- **The scenes' line.** The scene readings fail "read against no line" before a style is picked: the references record
  no scenes' line (`record.ts --style-scenes`, `--scenes`) for a game with no picked style, while the screens and the
  outline are undecided in the same state. The fault is the check's state, not the pictures; the synthesis records the
  line when it picks a style.
- **The bands of the gate read nothing yet.** `art.hue-spread` and `art.vibrancy-and-busyness` fail at the gate because
  `yard/games/last-train/game.json` names no art run; the synthesis writes it.
- **Not painted:** Buck, Bright, the Cash Cow, the bosses, the Devil on his horse as a figure (he rides only in the
  Act 1 panel), Daisy's defeat, the engine's wheels and rods as a layer of their own, the Hangman Express. The herd
  rides only on the tender.
- **The skulls.** The Devil's panel has cattle skulls and bones on the ground, painted unasked twice. The story keeps
  the slaughterhouse off screen and names no rule on bones; a story reader decides.
- **The relics** were painted in the first round's light (violet steel, chroma about 30). They are things, not cast, and
  sit on the run bar small; a round that keeps this style repaints them in the figure light.
