# Style B: pulp cover, painted

An early-1930s detective pulp-magazine cover painted in oil, with the strong, clean colour of a freshly printed cover: one white or cream light, each thing in its own colour, each place on its own strong ground and deep band colour, the cast spread across the colour wheel. Act 3 drifts toward weird-fiction covers: sickly pastels and stippled shadows. Each picture is cleared out: one light, one focal thing, large restful areas.

The catalog (`yard/tools/art`, `pnpm art:catalog B`) reads every block below by its heading and copies it word for word into the prompts, so renaming a heading fails the catalog loudly. Change a block here and the next catalog run changes every prompt that carries it. The catalog's tests also read the two tables under "Grounds and bands" and "Legs and shoes".

## Pulp (2026-12-03): what changed from cleared, and why

The owner, 2026-12-03, in order:

- Of B, a painted pulp cover: "I love the vibrancy of B I just wish it weren't so busy". The answer was the cleared layout (the next section), and of its screens: "that's fine".
- "maybe a bit less orange--for whatever reason all of your designs are primarily orange/black. Go for authentic pupl novel cover".
- "if you can do the rain effects for scenes where it's raining I kinda dig it. ... Like, keep the style of B we just don't want rain all the time! Occasionally is good!"

A first art run in cleared's palette was stopped at 126 images on the second of these. A probe (`art-runs/yard-noir/style/B3/notes.md`) then measured 40 real detective pulp covers of 1928 to 1936 and found this version, called pulp. Its blocks below are word for word those of the probe's last round (`art-runs/yard-noir/style/B3/pulp/blocks.md`) with the maintainer's four rulings written in; its cast is the probe's recast (`art-runs/yard-noir/style/B3/pulp/cast.md`). What changed from cleared:

- **The light.** On the covers the lightest 3% of every picture is white or cream (median L* 92, C* 17); on cleared's sprites it was a saturated orange (C* 52 to 73). Now one clear light, warm white to pale cream, "never orange or amber".
- **Local colour.** Each thing keeps its own colour in light and in shadow; the light no longer tints everything orange. The cast is recoloured across the hue wheel (Character colours below). Cleared dressed about 12 of the 16 characters in tan, orange, red or brown: 60% of the old sheets' figure area was red or orange, against 34% of the covers'.
- **The darks carry the place's colour.** Cleared's darks were violet and blue-black everywhere, and read as black over half the screen. The probe's greyed slate and brown-black bands cost dark-legged figures 15 to 25% of their outline. Now the darkest areas are a rich, saturated colour of the place, plainly that colour and never near black, and each scene names its band colour. With named, saturated bands every figure in the probe kept its outline (detective 0% lost, enemies 0 to 6%).
- **Cool colours are clear and strong** (Prussian blue, peacock blue, bottle green, deep teal), not greyed: the scans' greyed cools are faded ink.
- **One strong ground per place.** The scene names a ground colour; the large areas above the band are painted in it, and the places spread across the wheel so a run moves through colour.
- **Paint.** Oil, broadly handled, with soft modelling inside each form; cleared's broad, unhurried strokes and texture only where the light falls stay. Crisp silhouette edges stay, because sprites are matted.
- **Rain, occasionally.** A plate is dry unless its scene rains. Four of the 27 plates rain (the table below), all outdoor night places in Act 1. A raining plate takes the raining stage line and picture closing; the client lays its own rain over it (`pnpm art:finals` writes each scene's `raining` into the manifest).
- **Grey metal.** The core leaves brass and gold to the description, because Augie's police button and the Peacoat's buttons are brass by the story.

Kept from cleared word for word: the figure closing (one sentence added after it), the object closing, the layout of the stage line (heads at 40%, feet at 82%, the band from 38% to 82% in shadow with no lamp, window, lit wall, glow or bright reflection, things in it low and dark, the light and named things above it, the plain floor in the bottom 18%, no people), the picture closing's one light and one focal thing, broad strokes in the band and no steam, mist, glare or clutter, and the card closing's one subject seen close with no props, scenery or other figures.

**The maintainer's rulings on what the probe left open (2026-12-03).**

1. **The detective's coat.** The probe's came back lemon-gold; the story says tan. It is a warm golden tan, plainly a colour and plainly not yellow. No enemy wears a yellow, mustard or tan main garment unless the story fixes it: Big Sal's camel coat stays, pale. The probe's sample hoodlum is not in the cast.
2. **The band** is "deeper than the lit figures, in the place's band colour", not "cooler": two places, Lantern Row and the wine cellar, have wine-red bands. The stage lines below say so in place of the probe's "cooler and darker than the lit figures".
3. **A yellow ground** is chrome yellow on the lemon side, never orange. Fulton Street at Dawn takes the probe's round 4 dawn scene, not round 5's, which came back orange. The two rounds name the yellow in the same words ("a cadmium yellow, neither lemon nor orange"), so that one clause now says what this ruling says.
4. **Gates.** A gate that failed in the probe by measure but not by eye does not block: a band at lightness 13 to 16 that is plainly blue or green is not near-black. What blocks is a picture led by orange, an orange light, a grey or black band, a figure that loses its outline, or a picture as busy as B first was.

**Act 3's light (2026-12-03).** The ruling below (one low source at the left, outside the band) keeps its place and takes the pulp rule: the light itself is pale, a cold white, and the place's sickly colour does the work. Act 3's core differs from the probe's (which left Act 3 unchanged) in three places: "with texture where the light falls" for "where the sick light falls"; the light from below is "itself pale, a cold white, never orange or amber", the sickly colour belonging to the things and the place; and its shadows are bruised plum only, the place's colour, without the probe's "and deep violet". Its stage line is the Acts 1 and 2 line with the light sentence of the ruling, the light pale.

**The pulp pilot (2026-12-03)** (`yard/notes/art-pulp.notes.md`) made 42 images of 38 subjects, every kind; 34 passed as first made and the other 4 on their second attempt. What it changed:

- **A cream ground is paper, never warm.** The wine cellar's "warm cream" vault under an oil lantern came back apricot. Every cream ground (`scenes.ts` `paperCream`) is now "a pale cream like fresh paper ..., never peach or apricot", and no plate is lit by a lantern's flame; the cellar's light is a caged electric bulb.
- **Nothing lit spans the band.** The Cut's timber cross-brace, "high above the band", came down to 45 to 50% of the height with a lit top edge behind every head. A thing that crosses the whole width sits wholly in the top 38% or stays unlit in the band.
- **A brief paints a cast member in its sheet's colours.** Three briefs still dressed the Yard Bull, the Mugger and the Pickpocket in their pre-sheet colours; the catalog's test now checks every brief that shows one.
- **Hands alone in a card are named as hands.** "Two big hands" came back as a whole second man in a blue suit and fedora, who reads as a detective who is not Augie; the brief now says the fists reach in from the left edge, cut off by the frame at the wrists.

**The touch-up (2026-12-03)** (`yard/notes/art-touchup.notes.md`). The finished set's contact sheets showed navy bands on 12 of the 27 plates, and two card pairs that look alike at hand size. The maintainer's changes (not owner instructions):

- **Four plates leave the navy band**, each keeping its ground, its named things and its layout: Ashworth's study takes an oxblood band (a leather-and-mahogany study, the maintainer's "deep oxblood / wine red") under its teal wall, with a fireplace that is never a pale mass in it; Big Sal's back office a deep teal under its plum wall, with no red in the band beside his wine-red suit; the Ragman's cart a deep bottle green, where the Ragpicker's blue coat and the Yard Bull's black one were hard to see on navy; and Fulton Street at Dawn the peacock blue this table always gave it, which came out navy while the band sentence called it "plainly blue". It now says "plainly blue-green". Oxblood (`#721C22`) is browner than the wine cellar's wine and measures ΔE 24.3 from the detective's oxblood-brown shoes, the tightest pairing.
- **Walk It Off** moves from signal red, where it matched Dutch Courage (the detective three-quarter on in his tan coat with a hand at his face), to bottle green, and shows his back as he walks away with his collar up.
- **The relic Calling Card**, near-blank cream paper like Blank Check that faded into the paper tile at 64 px, is now a small white card on a round silver salver.

## Cleared (2026-12-03, earlier): the layout, and why

The owner, on 2026-12-03, of the four directions shown: "I love the vibrancy of B I just wish it weren't so busy". A probe (`art-runs/yard-noir/style/B2/notes.md`) then looked for the version that keeps B's paint and colour and clears each picture out, and called it "cleared". Its colour is superseded by pulp above; its layout stands.

- **Most of B's busyness was what the pictures held and where, not the brush.** B's alley drew every brick, painted rain and steam, and stood the figures in front of crates, a lamp's yellow cone and the hottest lit brick. A cleared alley scene dropped from 15.1% edge pixels to 4.2%. The cleared screens measure 10.7% to 12.3% edge pixels against B's 21.8%.
- **Backgrounds** open with a stage line that gives the figure band as fractions of the picture, then a scene that names its one light source, its focal thing and three or four other things, all above the band or low and dark inside it, then its ground and band colours and its floor.
- **Figures** are painted in large, simple cloth shapes with clean faces and hands. **Cards** show one subject close, against a ground of one clear colour. **Relics** are one object in a few large shapes.
- **The stage** (the maintainer's ruling, 2026-12-03): a plate is shown whole, behind the whole encounter screen, with the characters' heads at about 40% of its height, their feet at about 82%, and the hand of cards over its bottom edge.
- **Added by the catalog, not tried by a probe:** the scenes for every plate (`yard/tools/art/scenes.ts`) and story panels drawn with the card closing. Each card's brief names its ground colour; the catalog notes one that does not.
- **The characters** are the story's (`docs/yard/noir/bible/02-story.md` §2, §7 and §10), painted by the lines under Character colours below. The probes' sample detective, hoodlum and nightbird were tests of the treatment, not cast.

What the probes found prompts could not fix:

- A small detail on one side of a figure, such as a plaster on one cheek or which hand holds what, was unreliable in a model sheet's front view and in one pose (the hoodlum's hands swapped). Character colours below prefer details that survive any view, and a sheet is judged on its three-quarter view, which the poses use.
- A grey metal's lit side can pick up the light's colour.

**Act 3's light (ruling, 2026-12-03).** B lights Act 3 from below, and the stage line keeps every light above the band. Ruled: Act 3's light comes from one low source at the left side of the frame, outside the band, just out of frame at the lower left, below the characters' feet. Its light rakes upward across the things above the band, and the band stays in shadow. Act 3's stage line says so in place of the sentence that put the light source above the band. The left side keeps the key on the same side of the screen in every act, so no sprite is ever mirrored. Under pulp the light itself is pale (above).

## Palette

### Acts 1 and 2: pulp

| Role | Name | Value |
|---|---|---|
| Light | Warm white to pale cream | the covers' lightest 3%: L* 92, C* 17 |
| Grounds | One strong colour per place | the table under Grounds and bands |
| Band: Flats nights, Smoke, the coal cellar, the paddy wagon | Prussian blue | `#1C4470` |
| Band: Fulton Street at Dawn, the water tower, under the viaduct on payday | Peacock blue | `#0B5A6E` |
| Band: the Narrows, the vault, the school, the pier, Big Sal, coffee in the jungle, Act 2's alley | Deep teal | `#145A55` |
| Band: the night court, the Anchor and the street outside it, the pawnshop, the Ragman's cart | Bottle green | `#1D5A34` |
| Band: the morgue, Ninth Street | Sea green | `#1C5E48` |
| Band: the Cut, the warehouse, the roofs, the corner | Indigo | `#2A2E78` |
| Band: Dot's room, the ledger cage, the trolley stop, the jungle under the viaduct, Act 1's back street | Plum | `#5A2453` |
| Band: Lantern Row, the wine cellar | Wine | `#6A1E33` |
| Band: the study | Oxblood | `#721C22` |

No asset uses pure black (`#000000`), and no band or shadow is black, grey, slate or brown-black. Black clothes (shoes, a tailcoat, a bob) are painted as the covers painted them, and legs and shoes are chosen against every band (Legs and shoes below).

### Act 3: weird

| Role | Name | Hex |
|---|---|---|
| Light | Pale cold white | (the light is never coloured) |
| Sick colour of things and grounds | Bile chartreuse | `#C8D46A` |
| Cool colour | Absinthe seafoam | `#93D1B8` |
| Robes, sky | Pallid lilac | `#CDBFE0` |
| Mid | Mauve | `#A97FA6` |
| Flesh | Corpse pink | `#E6B3AE` |
| Highlights | Bone | `#ECE4CC` |
| Shadow and band | Bruised plum | `#4B2C4E` |
| Gold that has gone wrong | Sick ochre | `#B89A4A` |

## Light, colour and paint

- **No ink outlines.** A silhouette is defined by value and colour against its neighbour. Every silhouette edge is crisp and solid, painted, never feathered, so the alpha edge stays 1 to 2 px.
- **One light, in screen space.** Every asset is lit by one clear light from the upper left of the screen, warm white to pale cream where it falls, never orange or amber, including enemies that face left. Code never mirrors a sprite, because the light would flip: every pose is generated facing the way it is shown (the detective screen-right, every enemy and boss screen-left).
- **Local colour.** Each thing keeps its own colour in light and in shadow; the shadow on a thing is a deeper, richer shade of its own colour. A picture is carried by its ground, a face and the figures' garments, each a clear colour.
- **The darks belong to the place.** The darkest areas of a picture are a rich, saturated colour of its place, plainly that colour, never black, grey, slate or brown-black. Each plate names its ground and its band colour (the table below).
- **A figure reads against the band** by its own colour. Each character wears one main colour family on its largest garment and neutrals elsewhere, and its legs and shoes differ from every band it can stand on by a CIELAB ΔE of 20 or more (the table under Legs and shoes; the catalog's test checks every pairing the story and the case-to-plate map make).
- **Paint.** Oil, broadly handled: visible, confident strokes, broad and unhurried rather than hatched, soft modelling inside each form, texture only where the light falls and smooth paint in the shadows; faces and hands in clean, simple planes.
- **Act 3.** The palette moves to the pastels above, the light comes from one low source at the left (the ruling above) and is itself pale, and shadows are stippled along their edges and left as plain plum planes in their depths.
- **Rain, only where it rains.** Sprites get no rain, smoke, glow or rim light (PROBE.md recipe). A dry plate has no painted rain, steam or mist; a raining plate has thin slanted streaks and a wet floor, from the raining stage line, and still no steam or mist.
- **Grade, do not quantise.** Oil has thousands of colours, so per-act changes use a colour grade (a lookup table in the client, a matrix plus stipple in the mock scripts), never a palette remap.

## Prompt blocks

Every prompt ends with the core block for its act, the closing for its layer joined to the core by one space, and its background or no-text line. In order, by kind:

- **Model sheet:** the catalog's sheet frame, the character (the story's description, then the line under Character colours), core and figure closing, the model-sheet background line.
- **Pose:** the reference sentence (the approved sheet passed by path), the sprite frame and the pose (the catalog's words, or the line under Pose words below), the character, core and figure closing, the sprite background line.
- **Bust:** the bust frame, the character, core and figure closing, the sprite background line.
- **Card:** the card frame and the card's picture brief (`yard/tools/art/subjects/cards.json`), which names its ground colour, core and card closing, the no-text line. A card that shows the detective opens with the reference sentence and passes his approved sheet.
- **Relic:** the relic frame line and the relic's picture brief, core and object closing, the object background line.
- **Background (district or case plate):** the stage line for its act and weather, the scene (one light source, one focal thing, three or four other things, the ground and band colours, the floor), core and the picture closing for its weather, the no-text line.
- **Story panel:** the panel frame and its scene, core and card closing, the no-text line. A panel is a full picture, not a stage, so it takes the card's one close subject.

### Core block, Acts 1 and 2

```
Style: a painted early-1930s detective pulp-magazine cover illustration in oil paint, with the strong, clean colour of a freshly printed cover. One strong, clear light from the upper left, warm white to pale cream where it falls, never orange or amber: lit planes go pale and clean. The colour comes from the local colour of things, not from the light: each thing keeps its own colour in light and in shadow. Colour is strong and saturated: a picture is carried by its ground, a face and the figures' garments, each a clear colour. Cool colours are clear and strong, such as Prussian blue, peacock blue, bottle green and deep teal. The darkest areas of a picture are a rich, saturated colour that belongs to its place, at middle depth and plainly that colour, never near black, such as a Prussian blue night, a bottle-green room or a plum interior, never black, grey, slate or brown-black; the shadow on a thing is a deeper, richer shade of its own colour. Flesh is warm peach and pink, ruddy red-brown on its shadow side, with a near-white highlight. The oil paint is handled broadly: visible, confident strokes, broad and unhurried rather than hatched, soft modelling inside each form, texture only where the light falls and smooth paint in the shadows. Simple masses and strong value contrast. Grey metals such as pewter, steel and lead stay a cool grey with a white highlight; only what the description calls brass or gold is painted brass or gold. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Core block, Act 3

The probe's Act 3 core with the pale light and plum shadows ruled above (2026-12-03).

```
Style: a painted 1930s weird-fiction pulp-magazine cover illustration in gouache with fine ink stipple. Sickly pastel colour: bile chartreuse, pallid lilac, mauve, seafoam green and corpse pink, with bruised plum shadows modelled in fine stippled dots along their edges and left as plain plum planes in their depths. No pure black anywhere. Visible brushstrokes, broad and unhurried rather than hatched, with texture where the light falls and quieter, smoother paint in the shadows. Bold simplified planes and an unhealthy light from below, itself pale, a cold white, never orange or amber: the sickly colour belongs to the things and the place, not to the light. Grey metals such as pewter, steel and lead keep a cool colour: their planes are pallid lilac and bruised plum, with a bone highlight where the light catches them; only what the description calls brass or gold is painted brass or gold. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Figure closing (sprites, model sheets, busts)

```
The figure is painted in large, simple shapes of cloth with a few big folds, laid in with broad strokes, not cut into many small faceted planes. The face and hands are painted cleanly in simple planes, without texture. Pattern only where the description names it. No glow, no rim light, no smoke, no rain. Each garment keeps the colour the description gives it, lighter where the light falls and darker in shadow, never tinted orange or violet by the light.
```

### Picture closing (backgrounds), dry

```
The picture has one light source and one focal thing, and the eye goes there first. One ground colour carries the picture: the scene names it, and the large areas above the band are painted in it, clear and strong, flat and simple, as a cover's ground is. Inside the band where the characters stand, brick, stone and boards are suggested by a few broad strokes, not drawn one by one. No painted rain, no steam, no mist, no glare or bright puddles where the characters stand, and no small clutter such as bins, crates, pipes, litter or signs.
```

### Picture closing (backgrounds), raining

```
The picture has one light source and one focal thing, and the eye goes there first. One ground colour carries the picture: the scene names it, and the large areas above the band are painted in it, clear and strong, flat and simple, as a cover's ground is. Inside the band where the characters stand, brick, stone and boards are suggested by a few broad strokes, not drawn one by one. No steam, no mist, no glare or bright puddles where the characters stand, and no small clutter such as bins, crates, pipes, litter or signs.
```

### Card closing (card illustrations, story panels)

```
One subject, seen close, against a flat painted ground of one clear colour, which the picture names, with no props, scenery or other figures.
```

### Object closing (relics)

```
One object, seen close, painted in a few large shapes so it reads at a glance at a small size. No glow, no rim light, no sparkle.
```

### Stage line, Acts 1 and 2 (backgrounds), dry

The probe's, with ruling 2's band phrase in place of "cooler and darker than the lit figures".

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout, with heights measured down from the top edge of the picture: characters will stand in front of it across the whole width, their heads at about 40% and their feet at about 82%. The band from 38% to 82% is in shadow, deeper than the lit figures, in the place's band colour: the rich, saturated colour of this place that the scene names, at middle depth like coloured enamel in shade, plainly that colour and never near black, so black hats and black shoes stand out darker than it; never grey, slate or brown-black, with no lamp, window, lit wall, glow or bright reflection inside it, so no light falls behind the characters' heads and shoulders. Anything the scene places inside the band stays low and dark, in that shadow. The one light source and the other named things sit above the band, in the top 38% of the picture. The bottom 18% is a plain floor running straight across the whole width, dark where the characters stand. No people, no figures, no silhouettes, no animals.
```

### Stage line, Acts 1 and 2 (backgrounds), raining

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout, with heights measured down from the top edge of the picture: characters will stand in front of it across the whole width, their heads at about 40% and their feet at about 82%. The band from 38% to 82% is in shadow, deeper than the lit figures, in the place's band colour: the rich, saturated colour of this place that the scene names, at middle depth like coloured enamel in shade, plainly that colour and never near black, so black hats and black shoes stand out darker than it; never grey, slate or brown-black, with no lamp, window, lit wall, glow or bright reflection inside it, so no light falls behind the characters' heads and shoulders. Anything the scene places inside the band stays low and dark, in that shadow. The one light source and the other named things sit above the band, in the top 38% of the picture. The bottom 18% is a plain floor running straight across the whole width, dark where the characters stand. It is raining: thin, straight, slanted streaks of rain fall across the whole picture, pale where they cross the light and faint where they cross the band, and the floor is wet, with long soft reflections of the light running down into it, but no bright pool where the characters stand. No people, no figures, no silhouettes, no animals.
```

### Stage line, Act 3 (backgrounds)

The dry stage line of Acts 1 and 2, with the light sentence of Act 3's ruling, the light pale. No Act 3 place rains.

```
A wide landscape background painting for a side-view 2D battle screen, in a 16:9 composition, wider than tall. Stage layout, with heights measured down from the top edge of the picture: characters will stand in front of it across the whole width, their heads at about 40% and their feet at about 82%. The band from 38% to 82% is in shadow, deeper than the lit figures, in the place's band colour: the rich, saturated colour of this place that the scene names, at middle depth like coloured enamel in shade, plainly that colour and never near black, so black hats and black shoes stand out darker than it; never grey, slate or brown-black, with no lamp, window, lit wall, glow or bright reflection inside it, so no light falls behind the characters' heads and shoulders. Anything the scene places inside the band stays low and dark, in that shadow. The one light source is low at the left side of the frame and outside the band: just out of frame at the lower left, below the characters' feet, so the source itself is not seen and its pale light rakes upward from the lower left across the things above the band. The other named things sit above the band, in the top 38% of the picture. The bottom 18% is a plain floor running straight across the whole width, dark where the characters stand. No people, no figures, no silhouettes, no animals.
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

## Grounds and bands

Every plate's ground (the large areas above the band) and band (38% to 82% of the height, where the characters stand), as `yard/tools/art/scenes.ts` paints them; the catalog's test checks this table against it. Act 1's places and the districts are the probe's (`cast.md`), with four changes: no ground is named as fog, haze, smoke or glow, so none asks for mist or a coloured light; the Flats' and the Anchor's yellows are chrome yellow on the lemon side (ruling 3); Sorkin's pawnshop moves from lemon-mustard to crimson, because Smoke over Tar Street, beside it in the lead board, is the act's one orange-yellow ground; and the Roofs, which rain, are lit by a lamp, not the moon. Acts 2 and 3 play on their district plates (Lantern Row, the Narrows and the Cut in Act 2, Crown Hill in Act 3). Lantern Row, where Act 2 opens after Act 1's boss, takes rose-magenta neon, unlike every boss plate (cobalt, cream, brick red) and unlike the other two Act 2 districts (sea green, cream); the Cut, where Act 2 ends, is unlike Crown Hill (lilac), where Act 3 begins. In story order, no two places next to each other share a ground: a cold open and the wine cellar, the wine cellar and either of its follow-ups, the water-tower chain (the Flats, the warehouse, the morgue), Sorkin and the boss it opens, each boss and Lantern Row. Street cases can fall anywhere in Act 1, so they are spread over the wheel instead.

Four plates rain: outdoor night places where rain suits the story (a chase over wet roofs, a pier's end, a drunk fight in the street, a paddy wagon). No spine case, chain lead or district plate rains, so the likely path through Act 1 meets at most one raining place, the Roofs, at its end.

| Plate | Act | Ground | Band | Band colour | Raining |
|---|---|---|---|---|---|
| bg/district/flats | 1 | chrome yellow night sky over the viaduct, lemon side | Prussian blue | `#1C4470` | dry |
| bg/district/narrows | 1, 2 | sea-green night sky and upper walls | teal | `#145A55` | raining |
| bg/district/lantern_row | 2 | rose-magenta: the neon's colour on the sky and upper storeys | wine red | `#6A1E33` | dry |
| bg/district/cut | 2 | pale cream night sky over the trench | indigo | `#2A2E78` | dry |
| bg/district/crown_hill | 3 | pallid lilac dusk sky, bile-chartreuse stone | bruised plum | `#4B2C4E` | dry |
| bg/case/somebodys_been_in_her_room | 1 | dusty rose wallpaper | plum | `#5A2453` | dry |
| bg/case/night_court | 1 | institutional mint-to-emerald plaster | bottle green | `#1D5A34` | dry |
| bg/case/fulton_street_at_dawn | 1 | chrome yellow dawn sky, lemon side | peacock blue | `#0B5A6E` | dry |
| bg/case/wine_cellar | 1 | pale cream brick vault under a white bulb | wine red | `#6A1E33` | dry |
| bg/case/closing_time_at_the_anchor | 1 | chrome yellow bar walls, lemon side | bottle green | `#1D5A34` | dry |
| bg/case/ashworth_study | 1 | peacock-teal walls | oxblood red | `#721C22` | dry |
| bg/case/the_gray_homburg | 1 | pale cream warehouse wall | indigo | `#2A2E78` | dry |
| bg/case/a_clean_pair_of_hands | 1 | pale mint tile | sea green | `#1C5E48` | dry |
| bg/case/smoke_over_tar_street | 1 | the fire's orange-yellow, the act's one orange ground | Prussian blue | `#1C4470` | dry |
| bg/case/sorkin_writes_everything_down | 1 | crimson flock wallpaper | bottle green | `#1D5A34` | dry |
| bg/case/big_sals_back_office | 1 | plum wallpaper | teal | `#145A55` | dry |
| bg/case/the_school_on_cable_street | 1 | chalk blue vault | teal | `#145A55` | dry |
| bg/case/the_roofs | 1 | cobalt night sky | indigo | `#2A2E78` | raining |
| bg/case/sorkins_vault | 1 | cream loft walls and rafters | teal | `#145A55` | dry |
| bg/case/the_ledger_cage | 1 | brick-red loft walls | plum | `#5A2453` | dry |
| bg/case/shell_game_act1 | 1 | magenta-violet night sky | indigo | `#2A2E78` | dry |
| bg/case/rats_in_the_coal_cellar_act1 | 1 | blue-green brick vault | Prussian blue | `#1C4470` | dry |
| bg/case/a_truck_off_pier_nine_act1 | 1 | peacock-blue harbour night | teal | `#145A55` | raining |
| bg/case/two_drunks_swinging_act1 | 1 | sea-green bar front and night sky | bottle green | `#1D5A34` | raining |
| bg/case/the_paddy_wagon_act1 | 1 | cobalt tenement night | Prussian blue | `#1C4470` | raining |
| bg/case/the_ragmans_cart_act1 | 1 | pale cream night sky over the pier | bottle green | `#1D5A34` | dry |
| bg/case/dips_on_the_trolley_act1 | 1 | brick-red shop fronts | plum | `#5A2453` | dry |
| bg/case/chalk_on_the_water_tower | 1 | lavender-violet night sky over the rail yards | peacock blue | `#0B5A6E` | dry |
| bg/case/the_jungle_under_the_viaduct | 1 | pale cream dusk sky through the viaduct's arches | plum | `#5A2453` | dry |
| bg/case/coffee_in_the_jungle_act1 | 1 | cerulean morning sky over the rail yards | teal | `#145A55` | dry |
| bg/case/twelve_dollars_and_a_watch | 1 | spring-green night sky beyond the viaduct | peacock blue | `#0B5A6E` | dry |
| bg/case/ninth_street_shakedown | 1 | sweet-pea pink evening sky over the street | sea green | `#1C5E48` | dry |
| bg/act/1 | 1 | emerald night sky over a Flats back street | plum | `#5A2453` | dry |
| bg/act/2 | 2 | electric-violet night sky over a Lantern Row alley | teal | `#145A55` | dry |
| bg/act/3 | 3 | absinthe-seafoam dusk sky over a Crown Hill gate, pallid lilac stone | bruised plum | `#4B2C4E` | dry |
| bg/case/last_call_at_the_gilded_bell | 2 | jade-green ceiling and upper walls of a speakeasy | plum | `#5A2453` | dry |
| bg/case/rosa_hears_things | 2 | oxblood back-room walls under a green lamp | teal | `#145A55` | dry |
| bg/case/union_hall_thursday_night | 2 | cold cerulean hall walls under bare bulbs | wine red | `#6A1E33` | dry |
| bg/case/sluice_gate_nine | 2 | viridian brick vault | indigo | `#2A2E78` | dry |
| bg/case/the_hill_account | 2 | pale cream marble bank walls | bottle green | `#1D5A34` | dry |
| bg/case/the_deacons_furnace | 2 | cobalt girders and walls of a bottling plant | oxblood red | `#721C22` | dry |
| bg/case/pour_night | 2 | blue-violet night sky over the dig | sea green | `#1C5E48` | dry |
| bg/case/glass_plates | 2 | deep Prussian-blue darkroom walls under a red safelight | plum | `#5A2453` | dry |
| bg/case/section_four | 2 | clay yellow tunnel, lemon side | Prussian blue | `#1C4470` | dry |
| bg/case/the_civic_improvement_ball | 3 | pallid lilac ballroom, chartreuse gilt | plum | `#5A2453` | dry |
| bg/case/the_reading_room | 3 | mauve shelves and walls | indigo | `#2A2E78` | dry |
| bg/case/stop_press | 3 | absinthe-seafoam composing room walls | plum | `#5A2453` | dry |
| bg/case/the_athenaeum_choir | 3 | corpse-pink marble rotunda | sea green | `#1C5E48` | dry |
| bg/case/every_death_in_harrow | 3 | bone plaster walls | bottle green | `#1D5A34` | dry |
| bg/case/under_crown_hill | 3 | bile-chartreuse brick vault | bruised plum | `#4B2C4E` | dry |
| bg/case/down_number_nine | 2 | cold cobalt rock walls of a deep mine heading | sea green | `#1C5E48` | dry |

## Legs and shoes

A garment's colour in light and shade together, as the character's line under Character colours paints it (the probe's `cast.md`, with the Chorister added and the Yard Bull in black), and the family of the character's largest garment (Main). The catalog's test checks that legs and shoes each differ from every band the character can stand on by a CIELAB ΔE76 of 20 or more (the probe's outline measure calls an edge lost under 15). Where a character can stand: the detective on every plate; an enemy on each case content puts it in (its slots, and everything those enemies and the case's scene call in), on that case's plate (a district case on its district's); a Debtor on Mack, Goon, Mugger, Pickpocket and Nightbird (story §10: "Another Act 1 sprite with a name and portrait inset"); and for an act whose cases content does not have yet, every enemy of that act on every district plate of that act.

| Character | Legs | Legs colour | Shoes | Shoes colour | Main |
|---|---|---|---|---|---|
| Augie Sloane | light dove-grey suit trousers | `#A6A6A0` | dark oxblood-brown shoes | `#4A2822` | golden tan |
| Sewer Rat | wet slate-grey fur (the whole low body) | `#6E7072` | pink feet | `#D59A92` | grey |
| Pickpocket | mid-grey trousers | `#7E7A74` | black shoes | `#1C1A1A` | green |
| Mugger | mid-grey trousers rolled at the ankle | `#8A8984` | black work boots | `#1E1C1B` | red |
| Goon | mid-grey trousers | `#7F7E78` | black boots | `#1E1C1B` | white |
| Nightbird | dark stockings | `#3A2F2E` | black heels | `#161414` | red |
| Mack | light slate-blue pinstripe trousers | `#5D7190` | white-and-black two-tone shoes | `#D8D4CA` | blue |
| Jungle Buzzard | blue-grey rags | `#7D8694` | feet wrapped in light grey rags | `#9C9A94` | blue-grey |
| Yard Bull | black oilskin slicker to the shins | `#1D1B1A` | black boots | `#1D1B1A` | black |
| Ragpicker | light grey trousers | `#9A9790` | boots wrapped in pale grey rags | `#A8A59E` | blue |
| The Butler | dove-grey striped trousers | `#9C9C97` | black shoes | `#151414` | black |
| Big Sal | wine-red suit trousers | `#7A2633` | black shoes | `#171515` | wine and cream |
| The Peacoat | off-white canvas bell-bottoms | `#E6E0D0` | black boots | `#1E1C1B` | blue |
| The Professor | dusty-violet gown to the ankle | `#6E5A80` | black shoes | `#171515` | violet |
| The Ragman | patched light-grey trousers under the heap of coats | `#8E8B85` | black boots | `#1E1C1B` | patchwork |
| Chorister | seafoam-green cassock to the floor | `#93D1B8` | the cassock's hem over his feet | `#93D1B8` | white |
| Bridget | navy-blue dress to mid-calf over dark stockings | `#24305A` | plain black shoes | `#1A1818` | blue |
| The landlady | thick grey stockings under a sage-green housedress | `#8A8A86` | black lace-up shoes | `#1C1A1A` | green |
| Mrs. Daly | black stockings under a deep teal dress | `#1E1C1B` | black lace-up shoes | `#1A1818` | teal |
| Lottie Brandt | white cotton nightdress to mid-calf | `#E8E4DA` | grey felt slippers | `#8E8C88` | white |
| June Lacey | the dark walnut bench she sits on | `#4A3226` | navy-blue shoes | `#1E2440` | blue |
| Old Tuesday | the grey steel oil drum before him | `#7A7C80` | worn brown boots | `#4A3424` | olive |
| Abe Sorkin | the dark walnut counter before him | `#4A3226` | hidden by the counter | `#4A3226` | blue |
| The driver | wet white baker's trousers | `#C9C6BC` | plain black shoes | `#1C1A1A` | white |
| The drifter | worn brown trousers under a grey greatcoat to the shins | `#5C4A3A` | worn brown boots | `#4A3424` | grey |
| The desk sergeant | the dark walnut desk before him | `#4A3226` | hidden by the desk | `#4A3226` | blue-grey |
| The brakeman | grey-and-white hickory-striped overalls | `#8C8C88` | heavy black work boots | `#1E1C1B` | grey |
| The motorman | mid-grey uniform trousers | `#7A7874` | black shoes | `#1C1A1A` | grey |
| The super | grey-brown work trousers | `#6A5E52` | scuffed black boots | `#1C1A1A` | white |
| The housekeeper | a long black dress to the ankles | `#1E1C1E` | black lace-up shoes | `#1A1818` | black |
| The Debtor June Lacey | sheer stockings | `#B8907C` | plain navy-blue shoes | `#1E2440` | blue |
| The Debtor Leon Hatch | light slate-blue pinstripe trousers | `#5D7190` | white-and-black two-tone shoes | `#D8D4CA` | blue |
| The Debtor Fritz Haller | mid-grey trousers | `#7F7E78` | heavy black boots | `#1E1C1B` | white |
| The Debtor Stanley Kowalczyk | baggy brown corduroy trousers | `#6A4A34` | scuffed black shoes | `#1C1A1A` | blue |
| The first yard man | dark brown trousers | `#4A3426` | worn black boots | `#1C1A1A` | green |
| The second yard man | shiny brown tweed trousers | `#7A5A40` | black shoes | `#151414` | brown |
| The third yard man | patched dark brown trousers under a light grey overcoat | `#5C4A3A` | worn black boots | `#1E1C1B` | grey |
| Bootlegger | chestnut-brown duck coveralls | `#7A4E30` | heavy black work boots | `#1E1C1B` | brown |
| Torpedo | pale dove-grey chalk-stripe trousers | `#A8A6A0` | black-and-white shoes | `#D8D4CA` | grey |
| Sandhog | trousers caked in pale grey tunnel mud | `#9A968E` | grey-mudded boots | `#8A867E` | red |
| Picket Captain | grey work trousers | `#8A8984` | black boots | `#1E1C1B` | green |
| Flatfoot on the Take | clear mid police-blue trousers, lighter than any night shadow | `#5470B0` | black shoes | `#1C1A1A` | police blue |
| Precinct Dick | mid-grey trousers under a dusty violet raincoat | `#7E7A74` | black shoes | `#1C1A1A` | violet |
| Bouncer | black dinner-suit trousers | `#1C1A1E` | black shoes | `#151414` | black |
| Bookkeeper | mid-grey trousers | `#7E7A74` | black shoes | `#1C1A1A` | teal |
| Leland Coyle, the Deacon | black trousers under a black frock coat to the knee | `#1E1C1E` | black boots | `#171515` | black |
| Gus the Bricklayer | faded mid-blue denim overalls | `#5A7AA0` | heavy black boots | `#1E1C1B` | blue |
| Sergeant Benny Lusk | police-blue trousers | `#2E4A86` | black shoes | `#1C1A1A` | police blue |
| Harlan Dunne | black rubber hip waders to the thigh | `#26262A` | the waders' black rubber feet | `#26262A` | green |
| Lamplighter | white stockings under pallid lilac breeches | `#E4E0DC` | black buckled shoes | `#171515` | lilac |
| Masked Guest | black evening trousers | `#1C1A1E` | black patent shoes | `#151414` | black and white |
| Usher | dove-grey striped trousers | `#9C9C97` | black shoes | `#1A1818` | plum-black |
| Hollow Man | washed-out grey trousers | `#A4A4A0` | bare pale feet | `#D8C8C0` | grey |
| Guest from Below | the same plum-black dark as its body | `#18121C` | the dark's feet | `#18121C` | shadow |
| Pale Crawler | bone-white body flat to the floor | `#E4DCD0` | bone-white feet | `#E4DCD0` | white |
| Alderman Corwin Ashworth | charcoal suit trousers under a dove-grey overcoat | `#8E8C88` | black shoes | `#171515` | dove grey |
| Honoria Vail | a pale silver satin gown to the floor | `#C8C8CC` | the gown's hem over her feet | `#C8C8CC` | silver |
| Recorder Josiah Penhallow | black trousers under a rusty black frock coat | `#2A2224` | black shoes | `#171515` | brown |
| Mayor Ambrose Hale | black evening trousers | `#1C1A1E` | black patent shoes | `#151414` | black and red |
| Dot Pruitt | dark stockings under a dark grey skirt | `#3A2F2E` | scuffed black strap shoes | `#161414` | grey |
| Rosa Quill | sheer stockings under an emerald dress to mid-calf | `#B8907C` | black shoes | `#161414` | green |
| The chairman | dark grey trousers | `#5A5A5C` | black boots | `#1E1C1B` | white |
| Emil Ostrow | dark grey trousers | `#5A5A5C` | black shoes | `#1C1A1A` | white |
| The men in the forms | the grey wet concrete they stand in | `#9A9A96` | the timber form's front | `#7A5A3A` | mixed |
| Dot Pruitt in the League's coat | dark stockings under a pallid lilac coat to the shins | `#3A2F2E` | black shoes | `#161414` | lilac |
| The night foreman | the dark walnut wicket before him | `#4A3226` | hidden by the wicket | `#4A3226` | ink blue |
| Doc Lyle Hennessy | a black rubber apron to the shins over dark grey trousers | `#2A2A2E` | black shoes | `#171515` | black |
| Ida Pruitt | thick tan cotton stockings under a faded slate-blue housedress | `#A88C70` | worn black lace-up shoes | `#1C1A1A` | blue |
| The newsstand man | one leg in mid-grey trousers, the other pinned at the knee | `#7E7A74` | a black boot | `#1E1C1B` | navy blue |
| The Runner | light grey trousers under the long wine-red coat's hem | `#9A9790` | cracked black boots | `#1E1C1B` | wine red |
| Debtor | mid-grey trousers, the pockets turned out | `#7E7A74` | worn black boots | `#1E1C1B` | violet |
| Hale's Shadow | the same plum-black dark as its body | `#18121C` | the dark's feet | `#18121C` | shadow with a wine sash |
| The old sandhog | dark trousers caked pale grey at the knees | `#5E5A56` | black boots | `#1E1C1B` | grey |
| The trapped sandhog | the pale lemon-yellow clay heaped over him | `#C8C27A` | the fallen timber beam across him | `#7A5A3A` | blue |
| The Deep Shift | dark canvas trousers caked pale grey at the knees | `#4E4A48` | black work boots | `#1E1C1B` | dull violet |
| The Diver | a stiff sage-green rubberised canvas suit | `#7E9070` | heavy lead-soled boots in dull grey | `#6E6E6E` | sage green |
| Nell Pacek | a dark grey skirt | `#4A4A4E` | black boots | `#1E1C1B` | black and cornflower blue |
| The striking miners | dark canvas trousers soaked dark | `#3E3A36` | work boots | `#1E1C1B` | mixed |
| The old miner | dark trousers caked pale grey at the knees | `#5E5A56` | black boots | `#1E1C1B` | grey |
| The laundry driver | dark trousers soaked through | `#3A3A40` | black shoes | `#1C1A1A` | lilac grey |
| Corwin Ashworth at the ball | black evening trousers | `#1C1A1E` | black patent shoes | `#151414` | black and white |
| The company guard | khaki trousers under an olive-drab greatcoat to the knees | `#8C8466` | black boots | `#1E1C1B` | olive drab |
| Lt. Abel Strand | mid-grey suit trousers | `#7E7C7A` | black shoes | `#171515` | grey |
| Corwin Ashworth at the lectern | the polished mahogany lectern before him | `#4A2A22` | hidden by the lectern | `#4A2A22` | black and white |
| The forty-first | seafoam-green cassock to the floor | `#93D1B8` | the cassock's hem over its feet | `#93D1B8` | white |
| The marked man | brown trousers under a worn brown overcoat | `#6E5A48` | black shoes | `#1C1A1A` | brown |
| The black candle | the iron stand's grey shaft | `#6E6E6E` | the stand's three grey feet | `#6E6E6E` | black |
| Hale's portrait in crepe | the easel's dark wooden legs | `#4A2A22` | the easel's feet | `#4A2A22` | gilt and black |
| The strikebreakers' wagon | the wagon's grey-brown wheels | `#7A6A58` | the wheels' rims on the ground | `#7A6A58` | grey-brown |

## Character colours

The catalog adds a character's line here to every prompt that draws them, after the story's description (`02-story.md` §2, §7 and §10). The story says who each person is; these lines say how this style paints them: their colours, which hand holds what, and the small details a sheet alone does not carry. They never change who a character is. The lines are the probe's recast (`cast.md`): each character wears one main colour family on its largest garment and neutrals for the rest, the cast spread across the wheel, the detective unlike every enemy, and no two characters who share a screen in one family (the Main column above; the catalog's test checks every case content stages). Legs and shoes are chosen against the bands. Changed from the probe's recast by the pulp sheets (2026-12-03): the Pickpocket's jade-green coat, the Mugger's teal jacket and the Yard Bull's sea-green slicker came back one blue-green family, and they share Fulton Street, Ninth Street, the corner and the paddy wagon, so the Mugger wears crimson and the Yard Bull black; the Butler's black tailcoat came back navy, which the study's Prussian band would swallow, so his line and the Yard Bull's say true black.

An enemy faces screen-left and so shows its left side: its main prop is in its left hand, toward the viewer. The detective faces screen-right and shows his right side. Where the hand does not matter, a line names none: in the model sheets (2026-12-03) the Pickpocket's reach went to his far arm in the three-quarter view whatever the line said, and in the pulp sheets (2026-12-03) Mack's razor and the Mugger's pipe went to the right hand in all three views.

- **Augie Sloane**: The overcoat is a warm golden tan, dusty and soft like a well-worn trench coat, the pale tawny colour of a lion's hide: plainly a colour, but gentler than the strong colours around it, and plainly not yellow, mustard or orange; it hangs open off his stooped shoulders, its sleeves long over his wrists; the mismatched brass police button is the top button in the row of buttons down his right front edge: a plain round brass button the same size as the others, with no star or emblem, not a badge, and every other button is plain dark brown horn. Under the coat a rumpled light dove-grey suit, its trousers light enough to stand out against any deep shadow. The fedora is dark brown felt with a wide cream hatband, its crown crushed in, the top of the crown catching the light. A rumpled off-white shirt, the collar open. Dark oxblood-brown shoes. The knuckles of his left hand are wound in white cloth tape; his right hand is bare. A long, tired face, the nose broken crooked at the bridge, grey stubble along the jaw and cheeks.
- **Sewer Rat**: An animal on all fours, with no clothes. Wet slate-grey and grey-brown fur laid in a few broad clumps, with a pale wet shine along its back where the light falls. A pink belly, a long bare pink tail, small pink feet and small dark beady eyes.
- **Pickpocket**: A thin, quick man in his early twenties. A grey tweed newsboy cap. A clear, light jade-green overcoat, a cool green leaning to blue, never olive or yellow-green, that is too long for him, hanging past his knees, its sleeves over his wrists. An off-white shirt, a pale lemon-yellow scarf, mid-grey trousers, worn black shoes. One arm reaches out ahead of him toward screen-left, its hand holding a lifted brass pocket watch on its chain; his other hand is in his coat pocket.
- **Mugger**: A burly man in his thirties with a heavy brow, a flattened nose and a dark unshaven jaw. A mustard knit cap pulled down to his eyebrows. A short wool jacket of a strong crimson red, buttoned, the collar up, an off-white undershirt at the collar. Mid-grey trousers rolled at the ankle, heavy black work boots. A lead pipe raised high in one hand.
- **Goon**: A big, thick-necked man in his thirties. A slate-grey flat cap. A collarless white undershirt with its sleeves rolled to the elbow, red braces, mid-grey trousers, heavy black boots. Bare forearms, and both big fists planted on his hips.
- **Nightbird**: An adult woman in her thirties, tall and poised, dressed against a cold night, her coat closed to the throat. A long pale face, dark red lipstick and a short black bob under a small close-fitting cloche hat of pale dove-grey felt. A silver fox stole across her shoulders, pale grey and white with dark tips. A long clear red wool coat to mid-calf, belted at the waist. Dark stockings and black heeled shoes. Her left hand holds a cigarette high at shoulder height, with no smoke; her right hand holds a small white clutch bag low at her side.
- **Mack**: A lean man in his thirties. Black hair slicked back with pomade, with one flat white shine shape. A double-breasted suit of a clear, light slate blue with thin white pinstripes, lighter than any night shadow, a white shirt, a narrow lemon-yellow tie, two-tone white-and-black shoes. One shoulder pushed forward, and a folding straight razor held low in one hand, its steel blade open.
- **Jungle Buzzard**: An old hobo, a grown man, with a long bushy beard and wild hair, both grey and white. Layer on layer of rags in faded blue-grey, light grey and dirty off-white, a torn, faded red blanket round his shoulders, his feet wrapped in light grey rags. A brown glass bottle broken off at the neck in his left hand.
- **Yard Bull**: A heavy-set railroad policeman. A long oilskin slicker of true black, never navy or blue, to the shins, buttoned, its shoulders catching the light in a soft grey. A Prussian-blue peaked railroad cap. Black boots. A brass railroad lantern with flat pale glass and no glow in his left hand, a short dark wooden club in his right.
- **Ragpicker**: A stooped old man bent under a huge bulging sack of patched off-white canvas slung over his back, rising above his head. A long patched coat of faded denim blue, a grey cap, light grey trousers, boots wrapped in pale grey rags. A long wooden pole with a steel hook on its end in his left hand.
- **The Butler**: A tall, thin old man with white hair. A tailcoat of true black, never navy or blue, its shoulders catching the light in a soft grey. A white shirt front, a white waistcoat and a white bow tie. Dove-grey striped trousers, black shoes, white gloves. A silver tray of loose white papers held out in both hands.
- **Big Sal**: A huge, heavy man in his fifties, jowled and clean-shaven. A pale camel-hair overcoat, nearly cream, draped over his shoulders like a cape with its sleeves hanging empty. Under it a deep wine-red three-piece suit, a white shirt, a slate-blue tie and a gold watch chain. A pearl-grey fedora with a black band. Gold rings on his thick fingers.
- **The Peacoat**: A giant, broad sailor, laughing with his mouth wide open. A mid cobalt-blue pea coat, lighter than any night shadow, worn open, with big round dark buttons. A white cable-knit roll-neck sweater. A red knit watch cap. Off-white canvas bell-bottom trousers, black boots. Big bare fists.
- **The Professor**: A frail old man, thin and bent, with white hair, white side-whiskers and round wire spectacles. A black mortarboard with a lemon-yellow tassel. A long faded dusty-violet academic gown, moth-eaten with small ragged holes. A light grey suit and a white wing collar under the gown. A long thin wooden pointer raised in his left hand.
- **The Ragman**: A broad, squat old man in a coat made of fifty coats sewn together: patches, sleeves and collars of faded blue, bottle green, mustard, grey, off-white, dusty violet and brick red piled over one another, no two neighbours alike, the whole heap wider than tall. Patched light-grey trousers and black boots under the heap. A narrow, sly, pale face with stubble under a dirty grey wool cap. A thick ledger bound in oxblood leather chained to his left wrist by a steel chain. A long wooden pole with a steel hook on its end in his right hand.
- **Chorister**: An adult man, a choir singer of a secret society. A long bone-white surplice over a floor-length cassock of seafoam green whose hem hides his feet. Corpse-pink skin, his mouth open in song. A hymnal bound in mauve leather with sick-ochre edges, held high in both hands.
- **Dot Pruitt**: The red hair is a strong, clear red, hacked short, the one strong colour. The boy's coat is grey herringbone tweed, too big at the shoulders.
- **Ida Pruitt**: The housedress is a faded slate blue under a man's grey cardigan; her hands are red and cracked.
- **Old Tuesday**: The army greatcoat is olive drab, newspaper showing off-white at the collar; the eyepatch is black; the chalk behind his ear is lemon yellow.
- **Lieutenant Abel Strand**: The suit is mid-grey with a white shirt; the rimless spectacles catch one white highlight; the fountain pen is black.
- **Rosa Quill**: The Marcel waves are dark auburn; the beaded dress is emerald green, beads shown as a few flat highlights; the apron and the bar towel are white.
- **Doc Lyle Hennessy**: The rubber apron is black with a grey sheen, over a white shirt; his hair is thin and white.
- **Sergeant Benny Lusk**: The tight uniform is police blue with brass buttons; the gold tooth is one warm highlight; the envelope is white.
- **Mayor Ambrose Hale**: The silver hair has soft grey shadows; the sash is red over a black evening coat; the carnation is white.

## Pose words

The catalog's words for a pose (`yard/tools/art/jobs.ts`), replaced in this style by the line under the pose's name: an enemy's pose by its name, the detective's as "detective" and its name. A pose with no line keeps the catalog's words. In the pilot (2026-12-03) the catalog's hit, "recoiling from a blow that came from screen-left, thrown back toward screen-right and off balance", drew the Nightbird mid-stride with a calm face: her poised stance from the sheet won, and nothing in the picture said she had been struck. The hit line below names what a struck body shows. The detective's idle is the probe's (2026-12-03): the story's "cupping a match" read on the mock screens as coughing.

- **hit**: reeling back from a hard blow that came from screen-left, still facing screen-left in three-quarter view: the head knocked back, the eyes squeezed shut and the mouth open in pain, the body thrown backward toward screen-right and off balance, one arm or forepaw flung out wide, the weight on the back foot, with no blood, cuts or wounds
- **detective idle**: standing ready, as upright as his stoop allows, his weight on both feet, his shoulders squared under the open coat, both fists loosely raised in front of his chest, both hands in full view: the taped left fist and the bare right fist

## Key colour

- **Sprites:** real alpha (`--transparent`), cleaned with `matte`. Gate on `review.py`'s `edge_px`, not on the matte's `fringe_px`. The painted edge is one pixel of partial alpha (median about 115), then two rings at alpha 240 to 249. Those pixels are 96% opaque, but the matte's snap starts at 250, so `fringe_px` reads 3 for about half of B's sprites, the probe's kept ones included. `edge_px` counts the outer rings whose median alpha is under 224, and a sprite passes at 2 or less. In the cleared pilot every sprite measured 1, and none showed a halo over the band at 2x.
- **Fallback key: magenta `#FF00FF`.** This style paints Prussian, peacock and cobalt blues, so pure blue is out (PROBE.md rule 4). Magenta is far from every figure colour above: the nearest, mauve `#A97FA6`, differs by 127 in green. Expect a gradient border (PROBE.md measured drift up to 31 levels) and match at tolerance 40. The key line: `Background: a perfectly flat solid magenta (#FF00FF), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, gradient, text or letters.`
- **Model sheets:** flat light grey `#C4C4C4`. A sheet is only a reference and is never matted, and a neutral ground casts no colour into a painted figure, where a saturated ground would show up as reflected light. The pulp cast wears greys (Augie's dove-grey suit, grey trousers and caps), which read against it in the probe's sheets.
