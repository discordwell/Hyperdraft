# Style C: Dark Deco cel

Clean-line cel figures over backgrounds painted light-on-black with Art Deco geometry. In Act 3 the backgrounds turn Expressionist: the same paint, but the architecture leans, the perspective skews and the light goes absinthe green. Lineage, described in words only: 1940s theatrical cel animation, early-1990s animated crime television that painted its backgrounds on black paper, and mid-century crime comics drawn with a brush and a few flat tones.

Two rendering modes, kept strictly apart:

| Layer | Mode | Edges | Shading |
|---|---|---|---|
| Figures, props on figures, card-art subjects | Cel | Even black outline on every shape | Flat fill plus exactly one hard shadow tone per colour, plus solid black for the deepest shadow |
| Backgrounds, card-art backdrops | Painted light-on-black | No outlines | Soft airbrushed gouache light laid onto black |
| Interface (frames, icons, track, markers) | Procedural vector | Gilt hairlines, stepped corners | Flat; no gradients except one metallic sheen on gilt |

## Palette

### Figures (cel)

| Token | Hex | Use |
|---|---|---|
| ink | `#0E0C10` | All outlines; solid shadow masses (hat-brim shadow over the eyes, coat interior) |
| coat | `#A8916B` | Detective's trench coat, base |
| coat-shade | `#6B5A43` | Trench coat, cel shadow |
| felt | `#3B3A40` | Fedora, trousers |
| felt-shade | `#1F1E24` | Fedora and trousers, cel shadow |
| shirt | `#DCD3BE` | Shirt, cuffs, eye whites |
| shirt-shade | `#A39A86` | Shirt, cel shadow |
| tie | `#7E2626` | Oxblood tie |
| tie-shade | `#4E1618` | Tie, cel shadow |
| skin | `#D19D78` | Skin, base |
| skin-shade | `#94644A` | Skin, cel shadow |
| stubble | `#6F6A72` | Stubble tone laid over the jaw |
| shoe | `#3A2A20` | Shoes, belts |
| navy | `#26324A` | Hoodlum pea coat (Act 1 enemies) |
| steel | `#7E8790` | Lead pipe, metal |
| robe | `#1C2418` | Cultist robe, a black-green |
| gilt | `#C9A54A` | Deco trim on cult regalia |
| bone | `#E2D8BC` | Cult masks, bone |

### Backgrounds (painted light-on-black)

| Token | Hex | Use |
|---|---|---|
| paper | `#06070A` | The black the background is painted onto; at least half of every background stays at or near it |
| night-1 | `#141B26` | First light out of the black |
| night-2 | `#263447` | Lit walls, wet stone |
| night-3 | `#4B6380` | Moonlit planes, reflections |
| mist | `#8FA3B5` | Rain, fog, highest cool light |
| sodium | `#E3A14A` | Street lamps, windows |
| sodium-hi | `#F7D58F` | Lamp cores, hot reflections |
| neon | `#C23B33` | The one red accent per scene |
| cream | `#EFE4C9` | Brightest highlight |

### Act 3 shift (Expressionist)

| Token | Hex | Use |
|---|---|---|
| absinthe | `#9BBF4E` | The occult light, replacing sodium |
| absinthe-deep | `#3E5A22` | Green-lit walls |
| bile | `#C8D27A` | Hottest occult light |
| oxblood | `#5E1519` | Drapes, blood |
| gilt | `#C9A54A` | Lodge ornament |
| bone | `#E2D8BC` | Masks, marble |

### Interface

| Token | Hex | Use |
|---|---|---|
| ui-black | `#0A0A0D` | Panels |
| ui-gilt | `#C9A54A` | Frames, hairlines, icons |
| ui-gilt-hi | `#F0D99A` | Gilt sheen, active states |
| ui-cream | `#EFE4C9` | Text, numbers |
| ui-oxblood | `#8E2B2B` | Health, attack intent |
| ui-sodium | `#E3A14A` | Energy |
| ui-absinthe | `#9BBF4E` | Act 3 accents, debuff intent |

Type: a geometric sans (Futura) for numbers and labels, a high-contrast Didone (Bodoni or Didot) for card titles.

## Line and shading rules

1. **Figures have an even black outline around every shape.** Weight is constant: about 1/200 of the figure's height (5 px on a 1,000 px figure). Interior lines are thinner and only mark folds that change the silhouette. No hatching, no crosshatching, no line-weight swells.
2. **One light, from upper front.** Each colour gets exactly one hard-edged shadow tone, placed on the side away from the light. No gradients, no texture, no rim light, no glow, no highlights except an eye glint.
3. **Big black shapes are the signature.** The hat brim throws a solid black shadow across the upper face; under the coat, lapels and arms the shadow tone may drop straight to ink. Tired eyes show as heavy lids under that shadow.
4. **Geometric simplification.** Broad angular shoulders, long torsos, tapered legs, small feet; square jaws; hands as simple mitten-like shapes with clear fingers. Shapes read as cut from a few clean curves and straight lines.
5. **Backgrounds have no outlines.** Everything starts black; light is painted onto it in soft airbrushed gouache. More than half the frame stays near `paper`. Architecture is Art Deco: tall verticals, stepped setbacks, sunburst fans, chevrons, fluted pilasters, strong one- or two-point perspective.
6. **Act 3 bends the geometry, not the method.** Same light-on-black paint, but verticals lean, perspectives skew, shadows are painted on as sharp jagged shapes, and sodium gives way to absinthe green. Figures stay cel: the occult lives in the backgrounds, the palette and the enemies' design.
7. **Atmosphere lives only in backgrounds.** Sprites carry no smoke, glow, rain or rim light.
8. **Every enemy carries a light value mass.** The backgrounds are mostly near-black, so a dark-clothed figure separates only by its outline. In the mocks the navy hoodlum's body median luminance was 34 against a surround of 39 to 51, and the black-green cultist's 27 against 28 (`mock/contrast_report.json`). Give each enemy a pale or mid-value area at least the size of the head (a light coat, a bone mask, a white shirt front), or let the renderer add a code-side edge light. The figure block now says so, and each line under Character colours names that area.
9. **Backgrounds need the anti-photo sentence.** The first alley, made without it, came back as a textured semi-photoreal render (`rejected/bg_alley_v1.png`). The sentence is now in both background blocks below. The kept lodge was made before it was added and passed anyway.
10. **A card's backdrop holds only the people its subject names.** In the pilot (2026-12-03), Absinthe's close-up of a glass and a fountain came back with a pin-up woman and a smoking man painted half-real in the backdrop, and Jab's rail yard came back with gravel texture. The card block now carries the anti-photo sentence and says the backdrop has no other figures.

## Prompt blocks

Every request carries its layer's style block word for word: the figure block for sprites, model sheets and busts, the object block for relics, a background block for plates, the card block for cards and story panels that show people. A sprite or sheet also carries the story's description of its character, the character's line from Character colours below, and its background line. The catalog (`yard/tools/art`) reads every block and line below by its heading, so renaming a heading fails the catalog loudly.

### Figure style block (sprites, model sheets, busts)

```
Style: 1940s theatrical cel animation, drawn for a hard-boiled crime cartoon. A clean, confident black ink outline of even weight around every shape. Flat cel colour fills, each colour with exactly one hard-edged shadow tone on the side away from a single light above and in front, no gradients, no texture, no rim light, no glow. Bold geometric simplification: people have broad angular shoulders, long torsos, tapered legs, small feet and square jaws; hands are simple shapes with clear fingers. Large solid black shadow shapes: where a figure wears a hat, the brim's shadow falls across the upper face. The figure will stand in front of night scenes painted on black, so no garment is black on its lit side: a dark coat or suit is a clear mid navy, charcoal or steel grey where the light falls, with its shadow tone dropping to black, and every figure keeps a pale or mid-tone area at least the size of its head, such as skin, a shirt front, a light coat or a mask. Muted period palette: dusty tan, charcoal, navy, steel grey, off-white, oxblood red, warm skin.
```

### Object style block (relics)

```
Style: a prop drawing from 1940s theatrical cel animation, drawn for a hard-boiled crime cartoon. A clean, confident black ink outline of even weight around every shape. Flat cel colour fills, each colour with exactly one hard-edged shadow tone on the side away from a single light above and in front, no gradients, no texture, no rim light, no glow, no shine. Bold geometric simplification: the object is cut from a few clean curves and straight lines, seen from slightly above at a three-quarter angle so its shape reads at a glance at a small size. The object is lit as if it will sit on near-black, so its lit side is never black. Muted period palette: dusty tan, charcoal, navy, steel grey, off-white, oxblood red, brass, sodium amber.
```

### Background style block, Acts 1 and 2

```
Style: a background painting for 1940s theatrical cel animation, painted light-on-black. The whole picture begins as black paper and light is painted onto it in soft airbrushed gouache, so more than half of the frame stays deep black and only the lit planes emerge. No outlines. Simplified graphic shapes and flat planes of light, hand-painted with an airbrush and gouache on black paper, with no photographic detail, no brick or stone texture and no realistic 3D rendering. Art Deco geometry: tall verticals, stepped setbacks, sunburst fans, chevrons, fluted pilasters, seen in strong perspective. Palette: deep night blues, a few warm sodium-amber lamps, one small accent of red neon, cream highlights. No people, no characters, no text, letters or readable signs.
```

### Background style block, Act 3

```
Style: a background painting for 1940s theatrical cel animation, painted light-on-black, turned Expressionist. The whole picture begins as black paper and light is painted onto it in soft airbrushed gouache, so more than half of the frame stays deep black. No outlines. Simplified graphic shapes and flat planes of light, hand-painted with an airbrush and gouache on black paper, with no photographic detail, no brick or stone texture and no realistic 3D rendering. The Art Deco architecture has warped: verticals lean and tilt, perspectives skew, sharp jagged shadows are painted onto walls and floor, as in a 1920s German silent horror film set. Palette: black, sickly absinthe green light, oxblood red, gilt gold ornament, bone white. No people, no characters, no text, letters or readable symbols.
```

### Card illustration block

```
Style: a single frame from 1940s theatrical cel animation. The subject is a cel drawing with a clean, even black ink outline around every shape, flat colour fills and one hard-edged shadow tone per colour. Behind it is a background painted light-on-black in soft airbrushed gouache, with no outlines, mostly deep black, and Art Deco geometry: simplified graphic shapes and flat planes of light, with no photographic detail, no brick, stone or gravel texture and no realistic 3D rendering. The only people in the picture are the ones the subject names; the background has no other figures, faces or silhouettes. Muted period palette: dusty tan, charcoal, off-white, oxblood red, warm skin, sodium amber. No text, letters or numbers.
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

### Framing line for pictures (backgrounds, cards, story panels)

```
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.
```

## Character colours

The catalog (`pnpm art:catalog C`) adds a character's line here to every prompt that draws them, after the story's description (`02-story.md` §2 and §10). The story says who each person is. These lines say how this style paints them: colours from the palette, which hand holds what, and the small details a reference sheet alone does not carry. They never change who a character is. A dark costume is lit with the navy and steel tokens and lit planes, so it reads on black (rule 8).

Augie's coat is dusty tan: the owner saw the tan coat in `mock/battle_act1.png` and chose this style (2026-12-03), and a charcoal coat disappears against backgrounds painted on black. The story's Look line says the same.

- **Augie Sloane**: The overcoat hangs open off his stooped shoulders, its sleeves long; the mismatched brass police button is the top button in the row of buttons down his right front edge: a plain round brass button the same size as the others, with no star or emblem, not a badge, and every other button is plain dark brown. The fedora is dark brown felt. A rumpled off-white shirt, the collar open. Charcoal trousers, scuffed dark brown shoes. The tape is off-white cloth wound round the knuckles of his left hand only; his right hand is bare. A long, tired face, the nose broken crooked at the bridge, gray stubble on his jaw and cheeks.
- **Sewer Rat**: An animal on all fours, with no clothes. Fur painted steel grey on its lit side with a dark navy shadow tone, a pale bone-white belly, a long bare pink tail, small pink feet and small black eyes.
- **Pickpocket**: A thin, quick man in his early twenties. A grey tweed newsboy cap. A rust-brown overcoat that is too long for him, hanging past his knees, its sleeves over his wrists. An off-white shirt, a steel-grey scarf, charcoal trousers, worn brown shoes. His reaching right hand holds a lifted brass pocket watch on its chain.
- **Mugger**: A burly man in his thirties with a heavy brow, a flattened nose and a dark unshaven jaw. An oxblood knit cap pulled down to his eyebrows. A short navy wool jacket, buttoned, collar up, its lit planes a clear steel blue, a cream undershirt at the collar. Charcoal trousers rolled at the ankle, heavy black work boots. A steel-grey lead pipe in his right hand.
- **Goon**: A big, thick-necked man in his thirties. A steel-grey flat cap. A collarless off-white undershirt with its sleeves rolled to the elbow, navy braces, charcoal trousers, heavy black boots. Bare forearms and big bare hands.
- **Nightbird**: An adult woman in her thirties, dressed against a cold night, her coat closed to the throat. A russet fox stole round her shoulders. A small close-fitting oxblood cloche hat. A long steel-blue coat to mid-calf, dark stockings, black heeled shoes. Pale skin, dark red lipstick. A cigarette in her right hand, with no smoke.
- **Mack**: A lean man in his thirties. Black hair slicked back with pomade, with one flat steel-grey shine shape. A navy double-breasted suit with thin steel-grey pinstripes, a white shirt, a narrow oxblood tie, black-and-white shoes. A folding straight razor in his right hand, its steel blade open.
- **Jungle Buzzard**: An old hobo, a grown man, with a long grey beard and wild grey hair. Layer on layer of rags in dusty tan, faded navy, rust and grey, a torn blanket round his shoulders. A brown glass bottle broken off at the neck in his right hand.
- **Yard Bull**: A heavy-set railroad policeman. A long steel-grey rubber rain slicker to the shins, buttoned. A navy peaked railroad cap. Black boots. A brass railroad lantern with flat amber glass and no glow in his left hand, a short wooden club in his right.
- **Ragpicker**: A stooped old man bent under a huge bulging sack of off-white patched canvas slung over his back, rising above his head. A patched rust-brown coat, a grey cap, charcoal trousers, boots wrapped in rags. A long wooden pole with a steel hook on its end in his right hand.
- **The Butler**: A tall, thin old man with grey hair. A black tailcoat whose lit side is dark navy, a white shirt front, white waistcoat and white bow tie, grey striped trousers, black shoes, white gloves. A silver tray of loose off-white papers held out in both hands.
- **Big Sal**: A huge, heavy man in his fifties, jowled and clean-shaven. A light camel-hair overcoat, a pale warm tan, draped over his shoulders like a cape with its sleeves hanging empty. Under it a navy three-piece suit with steel-grey pinstripes, a white shirt, an oxblood tie and a gold watch chain. A pale grey fedora with a black band. Rings on his thick fingers.
- **The Peacoat**: A giant, broad sailor, laughing with his mouth wide open. A navy pea coat worn open, its lit planes a clear steel blue, with brass buttons. A cream cable-knit roll-neck sweater. A cream knit watch cap. Navy bell-bottom trousers, black boots. Big bare fists.
- **The Professor**: A frail old man, thin and bent, with white hair, white side-whiskers and round wire spectacles. A black mortarboard with a black tassel. A long black academic gown, moth-eaten with small ragged holes, its lit side a dark navy grey. A grey suit and an off-white wing collar under the gown. A long thin wooden pointer in his right hand.
- **The Ragman**: A broad, squat old man in a coat made of fifty coats sewn together: patches, sleeves and collars of dusty tan, navy, rust, oxblood, grey and brown piled over one another. A narrow, sly, pale face with grey stubble under a dirty grey wool cap. A thick ledger bound in oxblood leather chained to his left wrist by a steel chain. A long wooden pole with a steel hook on its end in his right hand.
- **Chorister**: An adult man, a choir singer of a secret society. A long white surplice over a floor-length black-green cassock whose lit side is a dark green. Pale skin. A hymnal bound in oxblood with gilt edges, held high in both hands.

## Key colour

Primary: none. Every sprite uses `transparent_background: true` and goes through `matte` (PROBE.md recipe step 2 and 3).

Fallback key: **magenta `#FF00FF`**. Pure blue is the noir default, but this palette is built on night blues, and the probe saw the model draw key blue into a figure. Act 3 swaps to green, so `#00FF00` is out too. No palette colour is violet or pink, so magenta stays foreign. Expect a 30-level border gradient: use `--tol 40` (the saturated-key default).

## Normalisation

Crop every sprite to its alpha bounding box, scale by one constant per character from its idle pose, and stand the feet on a shared baseline. Ask for 70% of canvas height.
