# B2 quiet: prompt blocks, exactly as used

Written by `../scripts/blocks.py md` from the same strings that built the job files. The appendix holds every prompt as it was sent; each raw image's `.json` sidecar records the prompt the tool received.

## Style blocks

Each layer's block is the core block followed by that layer's closing sentences, joined by one space.

### Core

```
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Figure closing (sprites and model sheets)

```
Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, no smoke, no rain.
```

### Picture closing (backgrounds)

```
The picture has one focal area, where the hot light falls, and large restful areas of nearly even, saturated deep blue and violet around it, never grey or muddy. It is built from a few big simple shapes laid in with broad, calm strokes; walls, brick and stone are flat planes of colour, with no individual bricks, stones or cobbles drawn. No rain, no steam, no smoke, no mist, no clutter.
```

### Card closing (card illustrations)

```
The subject stands against two or three large flat shapes of colour and nothing else: no props, no scenery, no other figures, no texture behind it.
```

### Object closing (relics)

```
Few details: the object is a few large shapes, so it reads at a glance at a small size. Grey metals such as pewter, steel and lead keep a cool colour: their planes are cool ultramarine and violet, with a pale cream highlight where the hot light catches them, never brass, copper or gold. No glow, no rim light, no sparkle.
```

The grey-metal sentence was added after the first flasks came back brass-orange. The rejected flasks (`rejected/relic_flask_r1.png.json`) hold the wording without it. No other block changed during the run.

## Shared with the other treatment

### Stage line (backgrounds; replaces B's)

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout: a low eye level; the bottom third of the picture is an open, flat floor running straight across the whole width, empty and uncluttered. Across the middle band of the picture, where characters will stand in front of it, the scene is a plain, darker, cooler band of deep ultramarine and violet shadow with no objects and no bright light, so warm-lit figures stand out clearly against it. The few details and the hot light sit in the upper part of the picture. No people, no figures, no silhouettes, no animals.
```

### Scene: alley

```
Scene: a back alley by the docks in a 1930s port city at night. Two tall brick walls run back to a narrow opening at the centre of the picture, where the dark shape of a harbour crane stands against a deep blue night sky. High on the left wall, a single street lamp throws hot chrome-yellow and orange light across the upper left wall and onto the middle of the wet floor in one warm pool. The cobbled floor is one smooth dark plane with a few long reflections of the lamp. Nothing else in the alley: no crates, no bins, no fire escapes, no pipes, no doors, no signs, no rain, no steam.
```

### Scene: office

```
Scene: the back office of a waterfront speakeasy in a 1930s port city at night. A plain plaster back wall over bare floorboards. High on the left, one tall window with a half-drawn blind; the hot chrome-yellow and orange light of a neon sign outside pours through it in one long slanted shape across the upper back wall. High on the right wall, one plain shelf holding a few ledgers. A single teal-shaded lamp hangs unlit from the ceiling at the top centre. The floorboards are one smooth plane catching a little of the window's warm light. Nothing else in the room: no desk, no chairs, no boxes, no papers, no smoke.
```

### Scene: rye

```
Scene: a still life on a bar top late at night. A single heavy cut-glass tumbler holds two fingers of amber rye whiskey and one ice cube. Hot orange light from an unseen neon sign rakes across the glass from the upper left. Behind it, the bar is two or three large flat shapes of deep ultramarine and violet shadow. Nothing else: no ashtray, no cigarette, no matchbook, no bottles.
```

### Scene: haymaker

```
Scene: an explosive close-up seen from a low angle. The detective throws a huge looping haymaker with his right fist that smashes into the jaw of a burly thug in a flat cap; the thug's head snaps sideways and spit flies. The detective's face is grim and exhausted.
```

### Relic frame line (followed by the catalog brief)

```
One object for a small game icon, seen from slightly above at a three-quarter angle, centred, filling about 70% of the canvas, with clear margins. Object: A curved pewter hip flask with a deep dent in one side and its screw cap hanging open on a tiny hinge.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no backdrop, table, surface, cast shadow, reflection or glow.
```

## Taken from B word for word (`../../B/scripts/blocks.py`, `../../B/style.md`)

Detective and hoodlum appearance blocks, both reference sentences, the sprite frame line, the idle and attack pose lines, the sheet layout sentence, the card opening sentence, the no-text line, and the background lines for sprites and model sheets.

### Detective

```
The detective: a lean, rangy man in his mid-forties with a long hollow-cheeked face, a once-broken nose, heavy-lidded tired eyes with dark bags under them, and two days of dark stubble on his jaw; short dark-brown hair greying at the temples. A battered charcoal-brown fedora with a black band, tilted low. A long tan trench coat with wide lapels and shoulder epaulettes, its belt tied in a loose knot at the front, not buckled. A rumpled off-white shirt with the collar open and a loosened oxblood-red tie pulled askew. Dark navy trousers and scuffed brown oxford shoes. A steel wristwatch on his right wrist; nothing on his left wrist. A small white sticking plaster on his right cheekbone; his left cheek is bare.
```

### Hoodlum

```
The hoodlum: a burly, thick-necked dockside thug in his thirties with a flattened nose, a heavy stubbled jaw, a swollen cauliflower left ear and small mean eyes under a dark slate-blue flat cap. A navy-and-cream horizontally striped sailor's jersey under an open, worn mustard-yellow oilskin dock jacket. Brown canvas work trousers held up by red braces, and heavy dark-brown work boots. A dull grey lead pipe, as long as his forearm, gripped in his left hand. His right hand is bare, with a dirty white bandage wrapped around the knuckles.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

## Assembly order

- Model sheet: sheet layout sentence, appearance block, figure block, sheet background line.
- Pose (with the sheet passed as `--ref`, `--transparent`): reference sentence, frame line + pose, appearance block, figure block, sprite background line.
- Background: stage line + scene, picture block, no-text line.
- Card: (haymaker only: reference sentence) card opening sentence + scene, (haymaker only: detective block), card block, no-text line.
- Relic (`--transparent`): relic frame line + brief, object block, object background line.

## Appendix: every prompt as sent

### detective_sheet

```
Character model sheet for a 2D game: the same film-noir private detective drawn three times side by side at the same scale and height, left to right: front view, three-quarter view facing screen-right, and profile view facing screen-right. Full body in every view, from hat to shoes, standing straight with arms relaxed, evenly spaced with clear gaps between the views.
The detective: a lean, rangy man in his mid-forties with a long hollow-cheeked face, a once-broken nose, heavy-lidded tired eyes with dark bags under them, and two days of dark stubble on his jaw; short dark-brown hair greying at the temples. A battered charcoal-brown fedora with a black band, tilted low. A long tan trench coat with wide lapels and shoulder epaulettes, its belt tied in a loose knot at the front, not buckled. A rumpled off-white shirt with the collar open and a loosened oxblood-red tie pulled askew. Dark navy trousers and scuffed brown oxford shoes. A steel wristwatch on his right wrist; nothing on his left wrist. A small white sticking plaster on his right cheekbone; his left cheek is bare.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, no smoke, no rain.
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### hoodlum_sheet

```
Character model sheet for a 2D game: the same dockside hoodlum drawn three times side by side at the same scale and height, left to right: front view, three-quarter view facing screen-left, and profile view facing screen-left. Full body in every view, from hat to shoes, standing straight with arms relaxed, evenly spaced with clear gaps between the views.
The hoodlum: a burly, thick-necked dockside thug in his thirties with a flattened nose, a heavy stubbled jaw, a swollen cauliflower left ear and small mean eyes under a dark slate-blue flat cap. A navy-and-cream horizontally striped sailor's jersey under an open, worn mustard-yellow oilskin dock jacket. Brown canvas work trousers held up by red braces, and heavy dark-brown work boots. A dull grey lead pipe, as long as his forearm, gripped in his left hand. His right hand is bare, with a dirty white bandage wrapped around the knuckles.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, no smoke, no rain.
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### bg_alley

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout: a low eye level; the bottom third of the picture is an open, flat floor running straight across the whole width, empty and uncluttered. Across the middle band of the picture, where characters will stand in front of it, the scene is a plain, darker, cooler band of deep ultramarine and violet shadow with no objects and no bright light, so warm-lit figures stand out clearly against it. The few details and the hot light sit in the upper part of the picture. No people, no figures, no silhouettes, no animals. Scene: a back alley by the docks in a 1930s port city at night. Two tall brick walls run back to a narrow opening at the centre of the picture, where the dark shape of a harbour crane stands against a deep blue night sky. High on the left wall, a single street lamp throws hot chrome-yellow and orange light across the upper left wall and onto the middle of the wet floor in one warm pool. The cobbled floor is one smooth dark plane with a few long reflections of the lamp. Nothing else in the alley: no crates, no bins, no fire escapes, no pipes, no doors, no signs, no rain, no steam.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. The picture has one focal area, where the hot light falls, and large restful areas of nearly even, saturated deep blue and violet around it, never grey or muddy. It is built from a few big simple shapes laid in with broad, calm strokes; walls, brick and stone are flat planes of colour, with no individual bricks, stones or cobbles drawn. No rain, no steam, no smoke, no mist, no clutter.
No border, no frame, no text, no letters, no numbers, no logo.
```

### bg_office

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout: a low eye level; the bottom third of the picture is an open, flat floor running straight across the whole width, empty and uncluttered. Across the middle band of the picture, where characters will stand in front of it, the scene is a plain, darker, cooler band of deep ultramarine and violet shadow with no objects and no bright light, so warm-lit figures stand out clearly against it. The few details and the hot light sit in the upper part of the picture. No people, no figures, no silhouettes, no animals. Scene: the back office of a waterfront speakeasy in a 1930s port city at night. A plain plaster back wall over bare floorboards. High on the left, one tall window with a half-drawn blind; the hot chrome-yellow and orange light of a neon sign outside pours through it in one long slanted shape across the upper back wall. High on the right wall, one plain shelf holding a few ledgers. A single teal-shaded lamp hangs unlit from the ceiling at the top centre. The floorboards are one smooth plane catching a little of the window's warm light. Nothing else in the room: no desk, no chairs, no boxes, no papers, no smoke.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. The picture has one focal area, where the hot light falls, and large restful areas of nearly even, saturated deep blue and violet around it, never grey or muddy. It is built from a few big simple shapes laid in with broad, calm strokes; walls, brick and stone are flat planes of colour, with no individual bricks, stones or cobbles drawn. No rain, no steam, no smoke, no mist, no clutter.
No border, no frame, no text, no letters, no numbers, no logo.
```

### card_rye

```
A landscape card illustration for a card game, wider than tall, with the subject filling the frame edge to edge. Scene: a still life on a bar top late at night. A single heavy cut-glass tumbler holds two fingers of amber rye whiskey and one ice cube. Hot orange light from an unseen neon sign rakes across the glass from the upper left. Behind it, the bar is two or three large flat shapes of deep ultramarine and violet shadow. Nothing else: no ashtray, no cigarette, no matchbook, no bottles.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. The subject stands against two or three large flat shapes of colour and nothing else: no props, no scenery, no other figures, no texture behind it.
No border, no frame, no text, no letters, no numbers, no logo.
```

### relic_flask (transparent)

```
One object for a small game icon, seen from slightly above at a three-quarter angle, centred, filling about 70% of the canvas, with clear margins. Object: A curved pewter hip flask with a deep dent in one side and its screw cap hanging open on a tiny hinge.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. Few details: the object is a few large shapes, so it reads at a glance at a small size. Grey metals such as pewter, steel and lead keep a cool colour: their planes are cool ultramarine and violet, with a pale cream highlight where the hot light catches them, never brass, copper or gold. No glow, no rim light, no sparkle.
Background: fully transparent. Only the object, with no backdrop, table, surface, cast shadow, reflection or glow.
```

### detective_idle (refs ../quiet/raw/detective_sheet.png, transparent)

```
The reference image is a character model sheet showing one detective from the front, three-quarter and side. Draw that same character, matching his face, stubble, hair, hat, coat, belt, shirt, tie, watch, plaster, trousers, shoes, colours and proportions exactly. This is a new image, not an edit of the reference.
One full-body 2D game character sprite, one figure only. Full body in frame, hat to shoes, centred, filling about 70% of the canvas height, with clear margins. Pose: standing in a tired, wary fighting stance in a three-quarter view facing screen-right, weight on the back foot, shoulders a little hunched, both fists loosely raised in front of his chest.
The detective: a lean, rangy man in his mid-forties with a long hollow-cheeked face, a once-broken nose, heavy-lidded tired eyes with dark bags under them, and two days of dark stubble on his jaw; short dark-brown hair greying at the temples. A battered charcoal-brown fedora with a black band, tilted low. A long tan trench coat with wide lapels and shoulder epaulettes, its belt tied in a loose knot at the front, not buckled. A rumpled off-white shirt with the collar open and a loosened oxblood-red tie pulled askew. Dark navy trousers and scuffed brown oxford shoes. A steel wristwatch on his right wrist; nothing on his left wrist. A small white sticking plaster on his right cheekbone; his left cheek is bare.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, no smoke, no rain.
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### hoodlum_idle (refs ../quiet/raw/hoodlum_sheet.png, transparent)

```
The reference image is a character model sheet showing one dockside thug from the front, three-quarter and side. Draw that same character, matching his face, ear, cap, jersey, jacket, braces, trousers, boots, pipe, bandage, colours and proportions exactly. This is a new image, not an edit of the reference.
One full-body 2D game character sprite, one figure only. Full body in frame, cap to boots, centred, filling about 70% of the canvas height, with clear margins. Pose: standing in a menacing slouch in a three-quarter view facing screen-left, feet planted wide, the lead pipe in his left hand resting on his left shoulder, his bandaged right fist hanging at his side.
The hoodlum: a burly, thick-necked dockside thug in his thirties with a flattened nose, a heavy stubbled jaw, a swollen cauliflower left ear and small mean eyes under a dark slate-blue flat cap. A navy-and-cream horizontally striped sailor's jersey under an open, worn mustard-yellow oilskin dock jacket. Brown canvas work trousers held up by red braces, and heavy dark-brown work boots. A dull grey lead pipe, as long as his forearm, gripped in his left hand. His right hand is bare, with a dirty white bandage wrapped around the knuckles.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, no smoke, no rain.
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### hoodlum_attack (refs ../quiet/raw/hoodlum_sheet.png, transparent)

```
The reference image is a character model sheet showing one dockside thug from the front, three-quarter and side. Draw that same character, matching his face, ear, cap, jersey, jacket, braces, trousers, boots, pipe, bandage, colours and proportions exactly. This is a new image, not an edit of the reference.
One full-body 2D game character sprite, one figure only. Full body in frame, cap to boots, centred, filling about 70% of the canvas height, with clear margins. Pose: swinging the lead pipe in a vicious downward blow toward screen-left, three-quarter view facing screen-left, lunging forward onto his bent front leg, his left arm sweeping the pipe down and forward in front of his body, his bandaged right fist pulled back, mouth open in a snarl.
The hoodlum: a burly, thick-necked dockside thug in his thirties with a flattened nose, a heavy stubbled jaw, a swollen cauliflower left ear and small mean eyes under a dark slate-blue flat cap. A navy-and-cream horizontally striped sailor's jersey under an open, worn mustard-yellow oilskin dock jacket. Brown canvas work trousers held up by red braces, and heavy dark-brown work boots. A dull grey lead pipe, as long as his forearm, gripped in his left hand. His right hand is bare, with a dirty white bandage wrapped around the knuckles.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. Few details: folds and seams are a few large shapes, not many small ones. No glow, no rim light, no smoke, no rain.
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### card_haymaker (refs ../quiet/raw/detective_sheet.png)

```
The reference image is a character model sheet of the detective. Draw that same man, matching his face, stubble, hat, coat, shirt, tie, watch and plaster. This is a new image, not an edit of the reference.
A landscape card illustration for a card game, wider than tall, with the subject filling the frame edge to edge. Scene: an explosive close-up seen from a low angle. The detective throws a huge looping haymaker with his right fist that smashes into the jaw of a burly thug in a flat cap; the thug's head snaps sideways and spit flies. The detective's face is grim and exhausted.
The detective: a lean, rangy man in his mid-forties with a long hollow-cheeked face, a once-broken nose, heavy-lidded tired eyes with dark bags under them, and two days of dark stubble on his jaw; short dark-brown hair greying at the temples. A battered charcoal-brown fedora with a black band, tilted low. A long tan trench coat with wide lapels and shoulder epaulettes, its belt tied in a loose knot at the front, not buckled. A rumpled off-white shirt with the collar open and a loosened oxblood-red tie pulled askew. Dark navy trousers and scuffed brown oxford shoes. A steel wristwatch on his right wrist; nothing on his left wrist. A small white sticking plaster on his right cheekbone; his left cheek is bare.
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache, painted with restraint. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in saturated ultramarine blue and deep violet. No pure black and no grey anywhere; the darkest darks are deep blue-violet and burnt umber. Bold simplified planes and strong value contrast. Every form is painted in three flat value planes, light, half-tone and shadow, each laid in with a few broad, smooth strokes so that the paint inside a plane is nearly even: no hatching, no scratchy dry-brush, no scumbled or speckled texture, no small busy marks. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text. The subject stands against two or three large flat shapes of colour and nothing else: no props, no scenery, no other figures, no texture behind it.
No border, no frame, no text, no letters, no numbers, no logo.
```
