# Style D: Shadow theatre

Silhouettes with a few cream or spot-colour details, cut and jointed like a 1920s paper puppet film, standing in front of layered backlit scenery lit through venetian blinds.

The whole look rests on one rule: **black figures in front of light.** A silhouette reads only against something paler than itself, so every background keeps its brightest plane behind the band where characters stand. Everything else follows from treating the screen as a lit sheet with paper in front of it.

## Palette

| Role | Hex | Where it goes |
|---|---|---|
| Ink black | `#0D0B0A` | Every figure, every prop, the nearest scenery plane, card and UI cut-outs |
| Cream paper | `#F1E6CC` | Small cut-through details in figures; card paper; UI text on black |
| Sodium amber (spot, Act 1) | `#E3A23B` | The detective's tie (all acts); Act 1 light and accents |
| Blood red (spot, Act 2) | `#A62A24` | Act 2 light and accents |
| Absinthe green (spot, Act 3) | `#A8C64A` | Act 3 light, the summoned thing's filigree |

Scenery ramps, back light to front. Each plane is one flat tint; the last plane is always ink black.

| Act | Back light | Plane 2 | Plane 3 | Plane 4 | Front |
|---|---|---|---|---|---|
| 1 Sodium | `#F6DCA4` | `#E0A65A` | `#A8682E` | `#5A3518` | `#0D0B0A` |
| 2 Blood | `#F2CDB8` | `#D07A62` | `#9A3328` | `#4E1612` | `#0D0B0A` |
| 3 Absinthe | `#E4EDB4` | `#B4CC62` | `#6E8A34` | `#2F3F1A` | `#0D0B0A` |

There is no blue and no neutral grey anywhere in the palette.

## Line and shading rules

- **No lines.** There are no outlines and no ink strokes. The only line is the cut edge between a shape and what is behind it.
- **No shading inside a shape.** A figure is one flat black. Depth comes only from which plane a thing sits on and that plane's tint.
- **Detail lives in the outline.** Fingers, hat brims, coat hems, stray hairs and stubble are cut into the silhouette's edge, not drawn inside it.
- **Cut-throughs are few and small.** At most five cream cut-outs per figure (eye, hatband, collar and the like), and at most one spot colour per figure, covering no more than about 3% of it.
- **Profile first.** Characters are drawn in strict profile, the way a shadow puppet is cut. Front views exist only on model sheets.
- **Light comes through blinds.** In scenery and card art, light falls in long parallel bands of paler tint, as if through venetian blinds. Sprites carry no light at all.
- **Procedural UI uses the same materials.** Cream paper cards, black cut-out frames with scalloped or lace-cut edges, icons as black silhouettes on cream or cream cut-outs in black, and hard offset shadows (flat colour, no blur) to suggest stacked paper. No gradients except the scenery tints, no glows.
- **Type.** Bodoni 72 Smallcaps for names and titles, Futura Condensed ExtraBold for numbers. Both stand in for whatever web fonts the client ships.

## Prompt blocks

Every request carries the **core block** word for word. Sprites add the **sprite background line**; scenery and card art add the **scenery block** with the act's ramp.

### Core block (every request)

```
Style: shadow theatre. Everything is flat cut paper, like a 1920s silhouette puppet film. Characters and props are solid flat black (#0D0B0A) cutouts drawn in strict profile wherever possible, with crisp scissor-cut edges, elegant tapering shapes and fine detail cut into the outline itself: fingers, hat brims, coat hems, stray hairs, stubble. A few small details are cut through the black to show cream paper (#F1E6CC) or a single spot colour; nothing else carries colour inside a figure; all the black in a figure is the same flat black. Stage every figure so its silhouette reads on its own: hands, arms and props are held clear of the body wherever possible, and where a hand or arm must cross in front of the body it stays solid black and is separated from the body by a thin cut gap. No outlines, no interior shading, no gradients inside a shape, no texture, no rim light, no glow.
```

The staging sentence was added after the first sheet came back with the profile view's near hand drawn as a background-coloured hole: a limb in front of a black body is invisible in pure silhouette, so the model inverted it. Shadow puppeteers solve this by staging limbs clear of the body; the cut gap is the fallback.

### Sprite background line (every sprite; from PROBE.md recipe step 2)

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.
```

### Scenery block (backgrounds and card art)

```
The scene is a backlit cut-paper diorama: four or five flat paper planes stacked in depth, each plane one flat tint, palest at the back light and darker toward the viewer, the nearest plane solid black (#0D0B0A). Light falls through unseen venetian blinds as long parallel bands of paler tint across the planes. Palette: <ramp, back to front>, with <spot> as the only accent colour.
```

Act 1 ramp: `#F6DCA4, #E0A65A, #A8682E, #5A3518, #0D0B0A`, spot sodium amber `#E3A23B`.
Act 3 ramp: `#E4EDB4, #B4CC62, #6E8A34, #2F3F1A, #0D0B0A`, spot absinthe green `#A8C64A`.

### Reference sentence (pose calls, PROBE.md recipe step 5, adapted)

```
The reference image is a character model sheet showing one <character> from the side, the front and in a close-up of the head in profile. Draw that same character, matching his face, hat, coat, collar, tie, hands, shoes, cut-out details, colours and proportions exactly. This is a new image, not an edit of the reference.
```

## Key colour

- **Sprites: none.** Every sprite is made with `transparent_background: true` and cleaned with `matte` (real-alpha path).
- **Fallback key: pure blue `#0000FF`.** The palette has no blue, so a saturated blue key can be keyed hard (tolerance 40, every enclosed region keyed).
- **Model sheets: light grey `#C4C4C4`.** A sheet is a reference, not a sprite. Black on light grey is unambiguous to the model, which a transparent reference may not be (how the tool reads alpha in a reference is untested). The palette has no greys, so the sheet still mattes cleanly at tolerance 16 when it needs to.

## Character appearance blocks

Each block goes into every call for that character, word for word.

### The detective

```
The detective: a lean, slightly stooped man in his forties, tall and narrow-shouldered, with a long straight nose, a heavy brow, a firm chin and a strong jaw rough with stubble, and tired, heavy-lidded eyes. He wears a black fedora with a pinched crown and the brim snapped down at the front, with a cream hatband; a long black trench coat falling to mid-calf, with wide lapels, the collar turned up and a belt tied loosely at the waist with its loose end hanging; a cream shirt collar open at the throat; a loosened sodium-amber (#E3A23B) tie, its knot pulled down and hanging slightly askew; black trousers and plain black shoes. In silhouette his face reads through its profile edge: the nose, the brow, a short bristly fringe of stubble cut along the jaw and chin, and one small cream cut-out eye, a narrow drooping slit under a heavy lid, with a thin cream bag line beneath it. Cream appears only in the hatband, the shirt collar, the eye and the bag line. Amber appears only in the tie.
```

### The dockside hoodlum (Act 1)

```
The hoodlum: a burly dockside thug in his thirties, thick-necked and barrel-chested, with a broken boxer's nose, a heavy jutting jaw, a stubbled chin and a cauliflower ear cut out in cream. He wears a flat newsboy cap pulled low with a button on top; a short double-breasted wool peacoat with the collar turned up and two rows of three small round cream buttons; a cream neckerchief knotted at the throat with its two points hanging down; trousers rolled up in wide cuffs above heavy laced work boots with small cream eyelets. A cream cigarette stub hangs from his lip. He carries a two-foot lead pipe in his right hand: the pipe is black, with one thin cream highlight along its length and a cream threaded collar at its end. In silhouette his face reads through its profile edge and one small cream cut-out eye, a mean narrow slit under a low brow. Cream appears only in the ear, the buttons, the neckerchief, the cigarette, the eye, the boot eyelets and the pipe's highlight and collar. He has no spot colour.
```

The sheet was generated from a shorter block. The model added the buttons, the cream ear and the boot eyelets, which break the five-cut-out rule. They were adopted into this block rather than regenerated, because the pose calls send the sheet and the text together and the two must agree.

### The thing the lodge summoned (Act 3)

```
The summoned thing: a towering, gaunt shadow about twice a man's height, hunched forward. Its head is a long, narrow, skull-like mask crowned with branching antlers like bare winter trees. A column of five small cream eyes runs down the middle of its face. It has four long thin arms with many-jointed spidery fingers spread like lace, two arms raised and two hanging. Its body is a tattered cloak of long black paper ribbons that ends in a tangle of curling tendrils instead of legs. Delicate lace-like filigree is cut through its chest and cloak in a pattern of concentric rings and many-pointed stars, and every one of those cut-outs is filled with flat absinthe green (#A8C64A). Cream appears only in the eyes. Green appears only in the filigree.
```

## Pipeline notes for this style

- **Sheets: three views.** Full-body profile, full-body front, and a head-and-shoulders close-up in profile. A silhouette's identity lives in the profile edge of the face, so the close-up carries more than a back view would.
- **Palette snap after `matte` (G4).** Every opaque pixel goes to the nearest colour in that character's palette, except neutral greys (channel spread under 32). Those go to black below mean 190 and to cream above it. Without the grey rule, the model's grey cut-gap lines on the detective's belt snap to amber. Alpha of 240 or more becomes 255. `scripts/normalise.py` does this.
- **Stage line.** The generated backgrounds put the floor's far edge at about 73% of the height. The battle layout needs it at about 68%, so the mocks scale each background 1.2x from the bottom and crop the sky. Later background prompts should state the floor line.
- **Figure-ground.** The mocks measure the scene's luminance behind each figure (`mock/contrast.json`). Keep the mean above about 90 and keep under 3% of the figure over luminance below 60.
- **Hit flash.** Flash a struck figure fully cream for two frames, not a partial blend. A partial blend turns a silhouette grey.
