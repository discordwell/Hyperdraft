# Style B: pulp cover gouache, cleared

Painted, saturated and lurid, like a 1930s pulp magazine cover: one hot light, cold shadows, visible brushwork. Act 3 drifts toward weird-fiction covers: sickly pastels and stippled shadows. Each picture is cleared out: one light, one focal thing, large restful areas.

The catalog (`yard/tools/art`, `pnpm art:catalog B`) reads every block below by its heading and copies it word for word into the prompts, so renaming a heading fails the catalog loudly. Change a block here and the next catalog run changes every prompt that carries it.

## What changed from B as first shown, and why

The owner, on 2026-12-03, of the four directions shown: "I love the vibrancy of B I just wish it weren't so busy". A probe (`art-runs/yard-noir/style/B2/notes.md`) then looked for the version that keeps B's paint and colour and clears each picture out, and called it "cleared". This packet is that treatment. Its blocks are word for word those the probe used (`art-runs/yard-noir/style/B2/cleared/blocks.md`), except the one sentence of Act 3's stage line ruled below.

- **Most of B's busyness was what the pictures held and where, not the brush.** B's alley drew every brick, painted rain and steam, and stood the figures in front of crates, a lamp's yellow cone and the hottest lit brick. Painted in B's own style block, a cleared alley scene dropped from 15.1% edge pixels to 4.2%. The cleared screens measure 10.7% to 12.3% edge pixels against B's 21.8%, and keep B's colour (chroma 41 against 40.5).
- **The paint** is B's style block with one sentence changed: "Visible, confident brushstrokes and dry-brush texture inside every form" became broad, unhurried strokes with texture where the light falls and quieter paint in shadow. The grey-metal sentence moved into the core, because the hot key turned a pewter flask to brass. Each layer adds its closing sentences after the core, joined by one space.
- **Backgrounds** open with a stage line that gives the figure band as fractions of the picture, then a scene that names its one light source, its focal thing and three or four other things, all above the band or low and dark inside it. The probe's three plates kept the band dark (band L* 11.5 to 12.7 against B's 34.8) and put no light behind a head.
- **Figures** are painted in large, simple cloth shapes with clean faces and hands. **Cards** show one subject close, against two or three broad areas of colour. **Relics** are one object in a few large shapes.
- **The stage** (the maintainer's ruling, 2026-12-03): a plate is shown whole, behind the whole encounter screen, with the characters' heads at about 40% of its height, their feet at about 82%, and the hand of cards over its bottom edge. The client will be changed to match. The probe's note on refitting the fractions to the client's letterbox crop is superseded.
- **Added by the catalog, not tried by the probe:** the scenes for every plate (`yard/tools/art/scenes.ts`) and story panels drawn with the card closing.
- **The characters** are the story's (`docs/yard/noir/bible/02-story.md` §2, §7 and §10), painted by the lines under Character colours below. The probe's sample detective, hoodlum and nightbird were tests of the treatment, not cast.

What the probe found prompts could not fix:

- A small detail on one side of a figure, such as a plaster on one cheek or which hand holds what, was unreliable in a model sheet's front view (five front-view plaster faults across B, quiet and cleared) and in one pose (the hoodlum's hands swapped). Character colours below prefer details that survive any view, and a sheet is judged on its three-quarter view, which the poses use.
- A lit tan coat stays textured ("texture where the hot light falls"), so the detective's coat is the busiest thing on screen.
- A grey metal's lit side can still glow orange.

**Act 3's light (ruling, 2026-12-03).** B lights Act 3 from below, and the stage line keeps every light above the band; the probe left the two in conflict, untested. Ruled: Act 3's sick light comes from one low source at the left side of the frame, outside the band, just out of frame at the lower left, below the characters' feet. Its light rakes upward across the things above the band, and the band stays in shadow. Act 3's stage line says so in place of the sentence that put the light source above the band. The left side keeps the key on the same side of the screen in every act, so no sprite is ever mirrored.

## Palette

### Acts 1 and 2: pulp night

| Role | Name | Hex |
|---|---|---|
| Key light | Chrome yellow | `#F5C02C` |
| Lamp spill | Cadmium orange | `#E8741E` |
| Danger, ties, UI masthead | Cadmium red | `#C8281E` |
| Deep red | Oxblood | `#7A1E1A` |
| Skin, lit | Flesh | `#E9A77A` |
| Detective's coat | Trench tan | `#B8894A` |
| Mid warm | Raw umber | `#6B4A2B` |
| Darkest warm | Burnt umber | `#3A2416` |
| Shadow | Ultramarine | `#2B3A8C` |
| Night walls, sky | Prussian night | `#1B2547` |
| Darkest cool | Deep violet | `#2A1838` |
| Secondary cool | Harbour teal | `#1F6E6A` |
| Highlights, UI paper | Pulp cream | `#F2E4C4` |

### Act 3: weird

| Role | Name | Hex |
|---|---|---|
| Sick light | Bile chartreuse | `#C8D46A` |
| Cool light | Absinthe seafoam | `#93D1B8` |
| Robes, mist | Pallid lilac | `#CDBFE0` |
| Mid | Mauve | `#A97FA6` |
| Flesh | Corpse pink | `#E6B3AE` |
| Highlights | Bone | `#ECE4CC` |
| Shadow | Bruised plum | `#4B2C4E` |
| Stipple dots, darkest | Stipple violet | `#2A1F38` |
| Gold that has gone wrong | Sick ochre | `#B89A4A` |

No asset uses pure black (`#000000`) or a neutral grey. The darkest darks are deep violet, burnt umber and stipple violet.

## Line and shading rules

- **No ink outlines.** A silhouette is defined by value and colour against its neighbour. Every silhouette edge is crisp and solid, painted, never feathered, so the alpha edge stays 1 to 2 px.
- **One light, in screen space.** Every asset is lit by one warm key from the upper left of the screen, including enemies that face left. Shadows go cool: ultramarine, then deep violet. Code never mirrors a sprite, because the light would flip: every pose is generated facing the way it is shown (the detective screen-right, every enemy and boss screen-left).
- **Three value planes.** Light, half-tone and shadow, each laid in flat with broad strokes. No airbrush gradients and no soft blending between planes. Texture where the light falls, quieter paint in shadow, clean planes on faces and hands.
- **Saturation lives in the light.** Lit planes are saturated (yellow, orange, red). Shadows are saturated too, but cool. Mid-tones carry the muted local colour.
- **A figure reads against the band.** Behind the figures a plate is deep ultramarine and violet, so no large part of a figure is navy or violet: dark clothes are warm (umber, oxblood) or catch the hot key on their lit planes, and every figure keeps a light or hot area at least the size of its head. The probe's detective lost his navy trousers against the band.
- **Act 3.** The palette moves to the pastels above, the light comes from one low source at the left (the ruling above), and shadows are stippled along their edges and left as plain plum planes in their depths.
- **Atmosphere stays out of sprites.** Sprites get no rain, smoke, glow or rim light (PROBE.md recipe). Backgrounds carry the lurid light, but no painted rain, steam or mist either.
- **Grade, do not quantise.** Gouache has thousands of colours, so per-act changes use a colour grade (a lookup table in the client, a matrix plus stipple in the mock scripts), never a palette remap.

## Prompt blocks

Every prompt ends with the core block for its act, the closing for its layer joined to the core by one space, and its background or no-text line. In order, by kind:

- **Model sheet:** the catalog's sheet frame, the character (the story's description, then the line under Character colours), core and figure closing, the model-sheet background line.
- **Pose:** the reference sentence (the approved sheet passed by path), the sprite frame and the pose (the catalog's words, or the line under Pose words below), the character, core and figure closing, the sprite background line.
- **Bust:** the bust frame, the character, core and figure closing, the sprite background line.
- **Card:** the card frame and the card's picture brief (`yard/tools/art/subjects/cards.json`, fitted to the card closing: one subject close on a plain ground), core and card closing, the no-text line. A card that shows the detective opens with the reference sentence and passes his approved sheet, as the probe's haymaker did.
- **Relic:** the relic frame line and the relic's picture brief, core and object closing, the object background line.
- **Background (district or case plate):** the stage line for its act, the scene (one light source, one focal thing, three or four other things), core and picture closing, the no-text line.
- **Story panel:** the panel frame and its scene, core and card closing, the no-text line. A panel is a full picture, not a stage, so it takes the card's one close subject.

### Core block, Acts 1 and 2

```
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in ultramarine blue and deep violet. No pure black anywhere; the darkest darks are deep blue-violet and burnt umber. Visible, confident brushstrokes, broad and unhurried rather than hatched, with dry-brush texture where the hot light falls and quieter, smoother paint in the shadows. Bold simplified planes and strong value contrast. Grey metals such as pewter, steel and lead keep a cool colour: their planes are cool ultramarine and violet, with a pale cream highlight where the hot light catches them, never brass, copper or gold. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Core block, Act 3

```
Style: a painted 1930s weird-fiction pulp-magazine cover illustration in gouache with fine ink stipple. Sickly pastel colour: bile chartreuse, pallid lilac, mauve, seafoam green and corpse pink, with bruised plum and deep violet shadows modelled in fine stippled dots along their edges and left as plain plum planes in their depths. No pure black anywhere. Visible brushstrokes, broad and unhurried rather than hatched, with texture where the sick light falls and quieter, smoother paint in the shadows. Bold simplified planes and an unhealthy light from below. Grey metals such as pewter, steel and lead keep a cool colour: their planes are pallid lilac and bruised plum, with a bone highlight where the light catches them, never brass, copper or gold. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Figure closing (sprites, model sheets, busts)

```
The figure is painted in large, simple shapes of cloth with a few big folds, laid in with broad strokes, not cut into many small faceted planes. The face and hands are painted cleanly in simple planes, without texture. Pattern only where the description names it. No glow, no rim light, no smoke, no rain.
```

### Picture closing (backgrounds)

```
The picture has one light source and one focal thing, and the eye goes there first. Inside the band where the characters stand, brick, stone and boards are suggested by a few broad strokes, not drawn one by one. No painted rain, no steam, no mist, no glare or bright puddles where the characters stand, and no small clutter such as bins, crates, pipes, litter or signs.
```

### Card closing (card illustrations, story panels)

```
One subject, seen close, against a simple painted ground of two or three broad areas of colour, with no props, scenery or other figures.
```

### Object closing (relics)

```
One object, seen close, painted in a few large shapes so it reads at a glance at a small size. No glow, no rim light, no sparkle.
```

### Stage line, Acts 1 and 2 (backgrounds)

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout, with heights measured down from the top edge of the picture: characters will stand in front of it across the whole width, their heads at about 40% and their feet at about 82%. The band from 38% to 82% is in shadow, cooler and darker than the warm-lit figures: deep ultramarine and violet, with no lamp, window, lit wall, glow or bright reflection inside it, so no light falls behind the characters' heads and shoulders. Anything the scene places inside the band stays low and dark, in that shadow. The one light source and the other named things sit above the band, in the top 38% of the picture. The bottom 18% is a plain floor running straight across the whole width, dark where the characters stand. No people, no figures, no silhouettes, no animals.
```

### Stage line, Act 3 (backgrounds)

The probe's Act 3 stage line word for word, except the sentence on the light source (the ruling above).

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout, with heights measured down from the top edge of the picture: characters will stand in front of it across the whole width, their heads at about 40% and their feet at about 82%. The band from 38% to 82% is in shadow, cooler and darker than the warm-lit figures: bruised plum and deep violet, with no lamp, window, lit wall, glow or bright reflection inside it, so no light falls behind the characters' heads and shoulders. Anything the scene places inside the band stays low and dark, in that shadow. The one light source is low at the left side of the frame and outside the band: just out of frame at the lower left, below the characters' feet, so the source itself is not seen and its sick light rakes upward from the lower left across the things above the band. The other named things sit above the band, in the top 38% of the picture. The bottom 18% is a plain floor running straight across the whole width, dark where the characters stand. No people, no figures, no silhouettes, no animals.
```

### Frame line for relics

The catalog adds `Object:` and the relic's picture brief after it.

```
One object for a small game icon, seen from slightly above at a three-quarter angle, centred, filling about 70% of the canvas, with clear margins.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no backdrop, table, surface, cast shadow, reflection or glow.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### No-text line for pictures

```
No border, no frame, no text, no letters, no numbers, no logo.
```

## Character colours

The catalog adds a character's line here to every prompt that draws them, after the story's description (`02-story.md` §2, §7 and §10). The story says who each person is; these lines say how this style paints them: colours from the palette, which hand holds what, and the small details a sheet alone does not carry. They never change who a character is. Each figure keeps a hot or light area at least the size of its head, so it reads against the band, and none asks for black or grey.

An enemy faces screen-left and so shows its left side: its main prop is in its left hand, toward the viewer. The detective faces screen-right and shows his right side. Where the hand does not matter, a line names none: in the model sheets (2026-12-03) the Pickpocket's reach went to his far arm in the three-quarter view whatever the line said, and the Peacoat's "brass buttons" came back silver beside the core's "never brass, copper or gold".

- **Augie Sloane**: The overcoat is trench tan, hanging open off his stooped shoulders, its sleeves long over his wrists; the mismatched brass police button is the top button in the row of buttons down his right front edge: a plain round brass button the same size as the others, with no star or emblem, not a badge, and every other button is plain burnt umber. The fedora is dark umber-brown felt, its crown crushed in. A rumpled pulp-cream shirt, the collar open. Warm raw-umber brown trousers and scuffed burnt-umber shoes. The knuckles of his left hand are wound in pulp-cream cloth tape; his right hand is bare. A long, tired face, the nose broken crooked at the bridge, his stubble painted in cool blue-violet strokes along the jaw and cheeks.
- **Sewer Rat**: An animal on all fours, with no clothes. Fur in raw umber and burnt umber, wet and laid in a few broad clumps, with cool ultramarine in its shadows and a pale cream shine along its back where the light falls. A flesh-pink belly, a long bare pink tail, small pink feet and small dark beady eyes.
- **Pickpocket**: A thin, quick man in his early twenties. A raw-umber brown tweed newsboy cap. A cadmium-orange overcoat that is too long for him, hanging past his knees, its sleeves over his wrists. A pulp-cream shirt, a harbour-teal scarf, raw-umber trousers, worn brown shoes. One arm reaches out ahead of him toward screen-left, its hand holding a lifted brass pocket watch on its chain; his other hand is in his coat pocket.
- **Mugger**: A burly man in his thirties with a heavy brow, a flattened nose and a dark unshaven jaw. An oxblood knit cap pulled down to his eyebrows. A short harbour-teal wool jacket, buttoned, the collar up, its lit planes catching the hot light, a pulp-cream undershirt at the collar. Raw-umber trousers rolled at the ankle, heavy burnt-umber work boots. A lead pipe raised high in his left hand.
- **Goon**: A big, thick-necked man in his thirties. An ultramarine-blue flat cap. A collarless pulp-cream undershirt with its sleeves rolled to the elbow, cadmium-red braces, raw-umber trousers, heavy burnt-umber boots. Bare forearms, and both big fists planted on his hips.
- **Nightbird**: An adult woman in her thirties, tall and poised, dressed against a cold night, her coat closed to the throat. A long pale face, dark red lipstick and a short dark-auburn bob under a small close-fitting plum cloche hat. A russet fox stole across her shoulders. A long cadmium-red wool coat to mid-calf, belted at the waist. Dark stockings and dark brown heeled shoes. Her left hand holds a cigarette high at shoulder height, with no smoke; her right hand holds a small cream clutch bag low at her side.
- **Mack**: A lean man in his thirties. Dark hair slicked back with pomade, with one flat cream shine shape. A double-breasted oxblood suit with thin pulp-cream pinstripes, a pulp-cream shirt, a narrow chrome-yellow tie, two-tone cream-and-brown shoes. One shoulder pushed forward, and a folding straight razor held low in his left hand, its steel blade open.
- **Jungle Buzzard**: An old hobo, a grown man, with a long bushy beard and wild hair, both pale cream streaked with umber. Layer on layer of rags in trench tan, raw umber, cadmium orange and faded harbour teal, a torn oxblood blanket round his shoulders. A brown glass bottle broken off at the neck in his left hand.
- **Yard Bull**: A heavy-set railroad policeman. A long mustard-yellow oilskin rain slicker to the shins, buttoned. An ultramarine-blue peaked railroad cap. Burnt-umber boots. A brass railroad lantern with flat amber glass and no glow in his left hand, a short raw-umber wooden club in his right.
- **Ragpicker**: A stooped old man bent under a huge bulging sack of patched pulp-cream canvas slung over his back, rising above his head. A patched cadmium-orange coat, a raw-umber cap, raw-umber trousers, boots wrapped in rags. A long wooden pole with a steel hook on its end in his left hand.
- **The Butler**: A tall, thin old man with white hair. A tailcoat of burnt umber whose lit shoulders catch the hot light, a pulp-cream shirt front, waistcoat and bow tie, dark umber trousers, polished umber shoes, pulp-cream gloves. A silver tray of loose pulp-cream papers held out in both hands.
- **Big Sal**: A huge, heavy man in his fifties, jowled and clean-shaven. A pale camel-hair overcoat in light warm cream-tan, draped over his shoulders like a cape with its sleeves hanging empty. Under it a chocolate burnt-umber three-piece suit, a pulp-cream shirt, a cadmium-red tie and a gold watch chain. A pale cream fedora with an umber band. Gold rings on his thick fingers.
- **The Peacoat**: A giant, broad sailor, laughing with his mouth wide open. An ultramarine pea coat worn open, its lit planes catching the hot light, with big round buttons. A pulp-cream cable-knit roll-neck sweater. A cadmium-red knit watch cap. Pulp-cream canvas bell-bottom trousers, burnt-umber boots. Big bare fists.
- **The Professor**: A frail old man, thin and bent, with white hair, white side-whiskers and round wire spectacles. A deep plum mortarboard with a chrome-yellow tassel. A long faded scarlet academic gown, moth-eaten with small ragged holes. An umber suit and a pulp-cream wing collar under the gown. A long thin wooden pointer raised in his left hand.
- **The Ragman**: A broad, squat old man in a coat made of fifty coats sewn together: patches, sleeves and collars of trench tan, raw umber, cadmium orange, oxblood, mustard and harbour teal piled over one another, the whole heap wider than tall. A narrow, sly, pale face with stubble under a dirty umber wool cap. A thick ledger bound in oxblood leather chained to his left wrist by a steel chain. A long wooden pole with a steel hook on its end in his right hand.
- **Chorister**: An adult man, a choir singer of a secret society. A long bone-white surplice over a floor-length cassock of bruised plum. Corpse-pink skin, his mouth open in song. A hymnal bound in mauve leather with sick-ochre edges, held high in both hands.
- **Dot Pruitt**: The red hair is cadmium orange-red, hacked short. The boy's tweed coat is raw umber, too big at the shoulders.
- **Ida Pruitt**: The housedress is a faded ultramarine blue under a raw-umber cardigan; her hands are red and cracked, painted in flesh and cadmium red.
- **Old Tuesday**: The army greatcoat is raw umber, newspaper showing cream at the collar; the eyepatch is burnt umber; the chalk behind his ear is chrome yellow.
- **Lieutenant Abel Strand**: The suit is a cool ultramarine-blue with a pulp-cream shirt; the rimless spectacles catch one cream highlight; the fountain pen is oxblood.
- **Rosa Quill**: The Marcel waves are dark auburn; the beaded dress is harbour teal, beads shown as a few flat highlights; the apron and the bar towel are pulp cream.
- **Doc Lyle Hennessy**: The rubber apron is oxblood over a pulp-cream shirt; his hair is thin and white.
- **Sergeant Benny Lusk**: The tight uniform is ultramarine blue with brass buttons; the gold tooth is one warm highlight; the envelope is pulp cream.
- **Mayor Ambrose Hale**: The silver hair is pale cream with cool lilac shadows; the sash is cadmium red over an umber evening coat; the carnation is pulp cream.

## Pose words

The catalog's words for an enemy pose (`yard/tools/art/jobs.ts`, `enemyPose`), replaced in this style by the line under the pose's name. A pose with no line keeps the catalog's words. In the pilot (2026-12-03) the catalog's hit, "recoiling from a blow that came from screen-left, thrown back toward screen-right and off balance", drew the Nightbird mid-stride with a calm face: her poised stance from the sheet won, and nothing in the picture said she had been struck. The line below names what a struck body shows.

- **hit**: reeling back from a hard blow that came from screen-left, still facing screen-left in three-quarter view: the head knocked back, the eyes squeezed shut and the mouth open in pain, the body thrown backward toward screen-right and off balance, one arm or forepaw flung out wide, the weight on the back foot, with no blood, cuts or wounds

## Key colour

- **Sprites:** real alpha (`--transparent`), cleaned with `matte`. Gate on `review.py`'s `edge_px`, not on the matte's `fringe_px`. The gouache edge is one pixel of partial alpha (median about 115), then two rings at alpha 240 to 249. Those pixels are 96% opaque, but the matte's snap starts at 250, so `fringe_px` reads 3 for about half of B's sprites, the probe's kept ones included. `edge_px` counts the outer rings whose median alpha is under 224, and a sprite passes at 2 or less. In the pilot every sprite measured 1, and none showed a halo over the band's violet at 2x.
- **Fallback key: magenta `#FF00FF`.** This style paints its shadows in ultramarine, so pure blue is out (PROBE.md rule 4). Magenta is far from every colour above: the nearest, mauve `#A97FA6`, differs by 127 in green. Expect a gradient border (PROBE.md measured drift up to 31 levels) and match at tolerance 40. The key line: `Background: a perfectly flat solid magenta (#FF00FF), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, gradient, text or letters.`
- **Model sheets:** flat light grey `#C4C4C4`. A sheet is only a reference, and a neutral ground casts no colour into a painted figure. A saturated ground would show up as reflected light in gouache. Neither palette uses a neutral grey, so the key cannot collide.
