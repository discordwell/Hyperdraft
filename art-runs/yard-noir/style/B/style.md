# Style B: pulp cover gouache

Painted, saturated and lurid, like a 1930s pulp magazine cover: one hot light, cold shadows, visible brushwork. Act 3 drifts toward weird-fiction covers: sickly pastels and stippled shadows.

The prompt blocks below are copied word for word by `scripts/blocks.py`, which builds every job file. Change a block there and here together.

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
- **One light, in screen space.** Every asset is lit by one warm key from the upper left of the screen, including enemies that face left. Shadows go cool: ultramarine, then deep violet. Code never mirrors a sprite, because the light would flip.
- **Three value planes.** Light, half-tone and shadow, each laid in flat with visible strokes. No airbrush gradients and no soft blending between planes. Dry-brush texture on cloth, wet opaque strokes on skin.
- **Saturation lives in the light.** Lit planes are saturated (yellow, orange, red). Shadows are saturated too, but cool. Mid-tones carry the muted local colour.
- **Act 3.** The palette moves to the pastels above, the light comes from below, and shadows are built from fine stippled dots instead of strokes.
- **Atmosphere stays in backgrounds and code.** Sprites get no rain, smoke, glow or rim light (PROBE.md recipe). Backgrounds carry the lurid light.
- **Grade, do not quantise.** Gouache has thousands of colours, so per-act changes use a colour grade (a lookup table in the client, a matrix plus stipple in the mock scripts), never a palette remap.

## Prompt blocks

Every request ends with a style block and a background line. Pose requests open with a reference sentence and a frame line and carry the character's full appearance block.

### Style block, Acts 1 and 2

```
Style: a painted 1930s pulp-magazine cover illustration in opaque gouache. Saturated, lurid colour: one hot key light from the upper left in chrome yellow and orange, and cool shadows in ultramarine blue and deep violet. No pure black anywhere; the darkest darks are deep blue-violet and burnt umber. Visible, confident brushstrokes and dry-brush texture inside every form, bold simplified planes and strong value contrast. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Style block, Act 3

```
Style: a painted 1930s weird-fiction pulp-magazine cover illustration in gouache with fine ink stipple. Sickly pastel colour: bile chartreuse, pallid lilac, mauve, seafoam green and corpse pink, with bruised plum and deep violet shadows modelled in dense stippled dots. No pure black anywhere. Visible brushstrokes inside every form, bold simplified planes and an unhealthy light from below. Crisp, solid painted silhouette edges, never feathered. No ink outlines, no airbrush gradients, no photo-realism, no text.
```

### Sprite extras

Every sprite appends this to its style block, following PROBE.md's "no atmosphere in sprites":

```
No glow, no rim light, no smoke, no rain.
```

### Background lines

- Sprite (every sprite, with `--transparent`): `Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.`
- Model sheet: `Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.`
- Key fallback for a sprite: `Background: a perfectly flat solid magenta (#FF00FF), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, gradient, text or letters.`

## Key colour

- **Sprites:** real alpha (`--transparent`), cleaned with `matte`.
- **Fallback key: magenta `#FF00FF`.** This style paints its shadows in ultramarine, so pure blue is out (PROBE.md rule 4). Magenta is far from every colour above: the nearest, mauve `#A97FA6`, differs by 127 in green. Expect a gradient border (PROBE.md measured drift up to 31 levels) and match at tolerance 40.
- **Model sheets:** flat light grey `#C4C4C4`. A sheet is only a reference, and a neutral ground casts no colour into a painted figure. A saturated ground would show up as reflected light in gouache. Neither palette uses a neutral grey, so the key cannot collide.

## Characters

### Detective (appearance block, word for word)

```
The detective: a lean, rangy man in his mid-forties with a long hollow-cheeked face, a once-broken nose, heavy-lidded tired eyes with dark bags under them, and two days of dark stubble on his jaw; short dark-brown hair greying at the temples. A battered charcoal-brown fedora with a black band, tilted low. A long tan trench coat with wide lapels and shoulder epaulettes, its belt tied in a loose knot at the front, not buckled. A rumpled off-white shirt with the collar open and a loosened oxblood-red tie pulled askew. Dark navy trousers and scuffed brown oxford shoes. A steel wristwatch on his right wrist; nothing on his left wrist. A small white sticking plaster on his right cheekbone; his left cheek is bare.
```

Asymmetric details, spelled out because a sheet alone does not carry them: the watch on the right wrist and the plaster on the right cheekbone. A screen-right figure shows its right side, so both stay visible.

### Dockside hoodlum (appearance block, word for word)

```
The hoodlum: a burly, thick-necked dockside thug in his thirties with a flattened nose, a heavy stubbled jaw, a swollen cauliflower left ear and small mean eyes under a dark slate-blue flat cap. A navy-and-cream horizontally striped sailor's jersey under an open, worn mustard-yellow oilskin dock jacket. Brown canvas work trousers held up by red braces, and heavy dark-brown work boots. A dull grey lead pipe, as long as his forearm, gripped in his left hand. His right hand is bare, with a dirty white bandage wrapped around the knuckles.
```

A screen-left figure shows its left side, so the pipe and the ear face the camera.

### Society cultist, Act 3 (appearance block)

```
The cultist: a tall, gaunt gentleman of the city's elite in a floor-length pale lilac silk ceremonial robe with a deep pointed hood, worn open over a deep plum tailcoat, white tie and a starched white shirt front. Under the hood, a smooth porcelain-white mask with a fixed, serene smile and empty eye-holes. Long, pale greenish fingers, a heavy gold signet ring on his left hand, and a gold chain of office across his chest with a pendant shaped like an open eye. Polished evening shoes show under the robe's hem.
```
