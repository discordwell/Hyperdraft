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
8. **Every enemy carries a light value mass.** The backgrounds are mostly near-black, so a dark-clothed figure separates only by its outline. In the mocks the navy hoodlum's body median luminance was 34 against a surround of 39 to 51, and the black-green cultist's 27 against 28 (`mock/contrast_report.json`). Give each enemy a pale or mid-value area at least the size of the head (a light coat, a bone mask, a white shirt front), or let the renderer add a code-side edge light.
9. **Backgrounds need the anti-photo sentence.** The first alley, made without it, came back as a textured semi-photoreal render (`rejected/bg_alley_v1.png`). The sentence is now in both background blocks below. The kept lodge was made before it was added and passed anyway.

## Prompt blocks

Every request carries its layer's style block word for word. A sprite also carries its character's appearance block and the transparent-background line.

### Figure style block (sprites, model sheets)

```
Style: 1940s theatrical cel animation, drawn for a hard-boiled crime cartoon. A clean, confident black ink outline of even weight around every shape. Flat cel colour fills, each colour with exactly one hard-edged shadow tone on the side away from a single light above and in front, no gradients, no texture, no rim light, no glow. Bold geometric simplification: broad angular shoulders, long torso, tapered legs, small feet, square jaw. Large solid black shadow shapes, such as the hat brim's shadow falling across the upper face. Muted period palette: dusty tan, charcoal, off-white, oxblood red, warm skin.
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
Style: a single frame from 1940s theatrical cel animation. The subject is a cel drawing with a clean, even black ink outline around every shape, flat colour fills and one hard-edged shadow tone per colour. Behind it is a background painted light-on-black in soft airbrushed gouache, with no outlines, mostly deep black, and Art Deco geometry. Muted period palette: dusty tan, charcoal, off-white, oxblood red, warm skin, sodium amber. No text, letters or numbers.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### Detective appearance block

```
The detective: a lean, tall man in his forties with a long, tired face, heavy-lidded tired eyes, dark stubble shading his square jaw and cheeks, and short dark brown hair showing at the temples; a charcoal-grey fedora with a black band, its brim pulled low; a long dusty-tan trench coat that falls below the knee, worn open, with wide lapels and its belt hanging loose and untied at both sides; a rumpled off-white shirt with the top button undone; a dark oxblood-red tie, loosened, its knot pulled down a hand's width below the open collar; charcoal trousers; scuffed dark brown shoes. Both hands are bare.
```

## Key colour

Primary: none. Every sprite uses `transparent_background: true` and goes through `matte` (PROBE.md recipe step 2 and 3).

Fallback key: **magenta `#FF00FF`**. Pure blue is the noir default, but this palette is built on night blues, and the probe saw the model draw key blue into a figure. Act 3 swaps to green, so `#00FF00` is out too. No palette colour is violet or pink, so magenta stays foreign. Expect a 30-level border gradient: use `--tol 40` (the saturated-key default).

## Normalisation

Crop every sprite to its alpha bounding box, scale by one constant per character from its idle pose, and stand the feet on a shared baseline. Ask for 70% of canvas height.
