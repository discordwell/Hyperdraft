# Sea-glass and Stone: a painted tabletop

Style draft-2 for *The Buried Sun* (working id `delve`), stage T6, round 1. It is research.md 4.2's direction A,
worked out whole as LN15 asks. The game is played as carved, painted figures on a slab of the act's own ground, set
on a sea-glass table. The run between fights is direction E's cross-section of the ground Wren digs.

Everything is under `art-runs/yard-delve/style/draft-2/`:

| Folder | Holds |
|---|---|
| `raw/` | The 27 generated pictures, each with its provenance file (`<picture>.png.json`) |
| `sprites/` | The figures and keepsakes, matted with `codex_image.py matte` |
| `finals/` | The cast after the treatment's grade (`scripts/grade.py`): what the screens use |
| `screens/` | Five screens at 1440x900 and 1024x768, and the three bare fight plates |
| `measure/` | `measures.json` (every number below), `tables.txt` (the script's printout) |
| `review/` | Contact sheets: `contact.raw.png` (every picture), `contact.screens.png`, the grade and the vivid trial |
| `scripts/` | `jobs.py` (every prompt), `turns.py` (takes turns at the shared tool), `sprites.py`, `grade.py`, `paint.py` and `compose.py` (the drawn parts and the screens), `measure_all.py` |

To rebuild: in `scripts/`, run `python3 sprites.py`, then `python3 grade.py`, then `python3 compose.py`, then
`python3 measure_all.py`. The last one prints the verdict and exits 1 if any line fails.

## The look in one paragraph

Each person and creature is a hand-carved wooden figure, painted all over and standing on a thin round base. Its
forms are smooth and rounded, with a few large parts, and its paint is chalky with worn pale edges. No bare wood
shows. The light is high, soft and cool, from the upper left, and casts no hard shadow. Each place's ground is a slab
of painted stones. The slab sits on a sea-glass table, the one colour every screen shares. Blur, glow, the dark at
the light's edge and the moonlight on a figure's rim are all drawn in code. The pictures contain none of them. Faces
are simple painted faces: dot eyes, coral cheeks and peach skin. Act 1's Fell is frost-white flagstone under a
blue night with green curtains of light. Act 2's Salt is sea-glass and lilac crust lit cold cyan from the pools.
Act 3's Noon Hall is violet gem-rock under a white glare from everywhere, so nothing there casts a shadow. The sun
and the splinter stay small and white, with a touch of pale lemon.

## 1. The prompt blocks

Every prompt is built in `scripts/jobs.py` from these blocks. It asserts that no prompt holds *blocky*, *voxel*,
*cube*, *pixel*, the founder's name or *lego*. Creatures are described by silhouette and a few large parts.

**Style, for a figure** (`STYLE`):

> Style: a hand-carved, hand-painted wooden figurine, painted as a soft, clean illustration, as if a small toy stood
> on a games table. Smooth, rounded carved forms with softened edges that catch the light; a few large simple parts
> and no fine detail. Every surface is painted: matte chalky paint in flat areas of local colour with soft tonal
> shading. Worn edges show a pale chalk-white undercoat, never bare wood. Soft, even overcast light from high upper
> left, cool white; gentle shading, no hard shadows, no outlines. Each thing keeps its own paint colour in light and
> in shade. Palette: sea-glass teal, cyan, chalk white, lilac grey, slate blue and sage green, with small accents of
> coral pink and pale lemon. No orange, no brown, no tan, no gold, no bare wood, and no black: the darkest tone is a
> deep slate indigo.

**Style, for a scene** (`SCENE_STYLE`, used for cards and panels) uses the same words for a small tabletop diorama
seen from slightly above. It adds: "The near and far edges of the scene are softly out of focus, like a photograph of
a miniature, with the subject sharp."

**Frames.** Each kind of picture has one frame sentence:

- `FIGURE`: a tall picture, the whole figure to the bottom of its base, transparent background; no ground, shadow,
  glow, smoke, sparks, debris, motion lines or text.
- `SHEET`: three views at one scale on flat mid-grey.
- `CARD`: one subject, close, against a ground of one clear colour.
- `PANEL`: a wide story panel with no speech bubbles.
- `OBJECT`: a keepsake on a transparent background.

Each figure also gets `BASE` ("It stands on a thin round base painted chalk white").

**Likeness.** A pose is drawn from the model sheet passed by path (`LIKE_SHEET`) with the full appearance block. An
enemy's attack and hit are drawn from its own idle (`LIKE_IDLE`).

**Appearance blocks.** `WREN`, `STOWE`, `KELD`, `STONE`, `EEL` and `TENDER` are in `jobs.py`. Each names every
asymmetric detail: Wren's scarf tail over her left shoulder and the caged white shard on its cord; Stowe's bandaged
right hand and the pail of daylight in his left.

**For the full batch, change two sentences** (section 5, vibrancy). The paint sentence becomes "clear, saturated satin
paint in flat areas of strong local colour". The palette becomes "strong sea-glass teal, bright cyan, deep slate
blue, clear lilac, fresh sage green and chalk white, with small accents of coral pink and lemon. Colours are clear and
saturated, never greyed or dusty." The model sheets are remade in these words, since a pastel sheet holds a
character's colours whatever the pose prompt says. The trial is in `jobs.py` (`vivid`).

## 2. The pictures

27 pictures were made, all through `python3 yard/tools/art/codex_image.py batch`, three at a time. `turns.py` waited
before every turn of three until no other image session was running; the waits were 0 to 180 seconds. No job failed.
The tool never hit a usage limit, and the image tool was present every time.

| LN15 asks | Picture (`raw/`) | Notes |
|---|---|---|
| Wren in idle, attack, hit | `char.wren.idle`, `char.wren.attack`, `char.wren.hit` | from `sheet.wren` |
| Stowe | `char.stowe.idle` | from `sheet.stowe`; the boss on the Noon Hall screen |
| Act 1's enemy | `char.stone.idle`, `.attack`, `.hit` | a risen stone (story 5.2) |
| Act 2's enemy | `char.eel.idle`, `.attack`, `.hit` | a salt-eel (story 5.2) |
| Act 3's enemy | `char.tender.idle`, `.attack`, `.hit` | a cage-tender, a made thing of ripened metal (story 5.2) |
| A bystander | `char.keld.idle` | Agnes Keld the smith, who stands in the home |
| Four card pictures | `card.lampstone` (Fell), `card.wall` (Fell), `card.knocker` (Salt), `card.colour.r2` (Noon Hall) | `card.colour` was the first try and was refused (section 8) |
| Two keepsakes | `relic.bell` (Amos's hand bell), `relic.lamp` (Pip's moss-lamp) | |
| The intro's well | `panel.intro.well` | Wren winds up the bucket with the splinter in it |
| One cutscene panel | `panel.call.stowe` | Act 1's call: Stowe climbs up the well with the pail of daylight |
| Model sheets | `sheet.wren`, `sheet.stowe` | |
| Vibrancy trial | `trial.vivid.wren.idle`, `trial.vivid.eel.idle` | section 5 |

Every picture was opened and looked at (`review/contact.raw.png`).

## 3. Drawn in code

`scripts/paint.py` holds the palette and every drawn part; `scripts/compose.py` builds the places. Nothing below is
generated.

- **Palette.** The colours are named in `paint.P`. The darkest, slate indigo `#343A63`, sits above L* 20, so the drawn
  parts hold no near-black. The table is sea-glass `#5FBFAE`. The accents are coral `#EC8E8B` and lemon `#F3E486`.
- **Terrain and ground.** Each fight stands on a slab of painted flagstones in perspective. The flagstones share
  jittered corners, so they do not read as a grid of keys. Every stone has a top face, a side face, a lit upper-left
  rim and a soft shadow. The slab's front shows the place in section as painted strata.
- **Backdrops.**
  - Fell: a night sky, green curtains of light, a round moon, snow-capped ridges, the ridge's standing stones and
    Wintergill's cottages with moss-lit windows.
  - Salt: salt shelves with sea-glass crust, glowing brine, and salt hanging from the roof. Far down the wall, one
    pail of daylight shows on the stair: Maren, waiting.
  - Noon Hall: six-sided violet columns, the cage with a small white sun, and light broken into violet and green.
- **Light.** A soft pool of lampstone light covers the board. Past it the ground darkens toward the act's own dark:
  night blue on the Fell, deep teal in the Salt, never black. The Noon Hall has no dark, only glare. In the Hall no
  figure casts a shadow, as story 5.3 says. Tilt-shift blur is graded toward the top and bottom of the frame, and the
  band where figures stand stays sharp.
- **Item icons.** Slate, quartz, lampstone, bluesilver, the pick, a drystone wall, bread, a coin, a pail of daylight
  and a whetstone.
- **Card frames.** A card is a painted tile with a picture window, a cost disc, a name and its effect as a glyph and a
  number. *Rarity is the frame's paint plus pips on the top edge*, so it reads without colour too:
  - common: chalk, one pip
  - uncommon: sea-glass, two pips
  - rare: lilac, three lemon pips

  No founder ore colour is used.
- **Intent tokens.** A painted disc on a peg stand over each enemy shows a glyph and a number. Strike is a pick head;
  guard is a short drystone wall; mend is a cross. A figure at the edge of the light shows its token turned away, a
  `?` on slate: what stands there cannot be read until it is lit (story 5.3, Act 1). Stowe's token in the Hall is
  also `?`, because in the glare his moves do not show.
- **Status chips.** A status is a short stack of painted discs beside a figure's feet, and its height is the count.
  The kinds drawn are guard, frost, lit and sleep.
- **Health.** A painted plaque under each figure shows the number and a bar. No heart row is used.
- **Ending the turn.** Amos's bell hangs on a post beside the board, labelled *Ring*. On the home screen it is
  labelled *Down*.
- **The house, the cross-section and the moonlight rim.** The rim is drawn on any figure dimmed past the light, so it
  keeps its outline (section 5).

## 4. The screens

All five are built by `compose.py` at 1440x900 and 1024x768 (`screens/`).

| Screen | What it shows |
|---|---|
| `fight.fell` | Wren near left on the Fell's slab, a risen stone in the light (strike 7), and a second risen stone at the light's edge, dimmed and rimmed, its token turned away. Guard and frost chips, the hand, draw and spent piles, the bell. |
| `fight.salt` | Wren and two salt-eels (strike 5, guard 6) on sea-glass crust with brine pools; Wren carries a lit chip. |
| `fight.hall` | Wren, a cage-tender (mend 6) and Aldous Stowe (88 / 96, his move hidden in the glare). There are no shadows. |
| `run.fell` | Act 1's layer in section under the Fell's night. The well's burnt bore runs down with the Hanging House on its chain. Wren's tunnels are carved hollows joined to the well. The lit cells beside them show their content on a token (a fight, a vein, a cave, a find, a person); unlit cells show only stone. The throat sits at the bottom with the Great Tor's stone hand. Depth bands mark the top, the midpoint, late and the throat. The kit panel holds health, the pack, the keepsakes and the deck. |
| `home` | The Hanging House opened at the front like a carved toy house, in the well's bore with every floor in section on both walls. It shows the bunk, Keld's hearth holding the splinter's white heat (no flame), the anvil, and the larder raised this act. Keld and Wren stand inside. *Raise one thing* is on the left. The services are along the bottom, and the bell to go down is on the right. |

**Staging.** Figures stand in depth on a board, as pieces on a table. Wren is at the near left. Enemies stand across
the slab, nearer or farther and larger or smaller. Those in the dark stand past the light's edge. Arrivals come from
the dark at the light's edge, so this staging can show them where they stand. It is not the reference game's flat line
of hero and enemies. Whether position matters in a fight is T3's to say. If it does, the flagstones can carry it.

## 5. The measures

Every number comes from the art check's own measure (`yard/tools/art/check/measure.py`), run by
`scripts/measure_all.py`, except the outline reading, which is that script's own (below). "Direction A's references"
are the six sets that `docs/yard/delve/research/references/references.json` tags A: Townscaper, Islanders, LEGO
Builder's Journey, Tiny Glade, Dorfromantik and the tilt-shift photographs (36 pictures). The cast is the two model
sheets and the fourteen figures.

| Set | n | red + orange | near-black | dominant hue | cyan + azure | chroma | strong colour | edge share, figure band |
|---|---|---|---|---|---|---|---|---|
| cast, as made | 16 | 1.9% | 0.0% | blue 4.0% | 0.8% | 10.4 | 10.7% | — |
| **cast, graded** (what the screens use) | 16 | 2.1% | 0.0% | azure 13.8% | 17.3% | **17.1** | **37.5%** | — |
| vivid trial | 2 | 3.1% | 0.2% | cyan 9.1% | 12.0% | 12.4 | 21.8% | — |
| keepsakes | 2 | 2.1% | 0.0% | green 10.2% | 1.7% | 16.4 | 22.9% | — |
| cards | 4 | 0.5% | 0.1% | blue 20.7% | 20.3% | 19.0 | 48.7% | — |
| panels | 2 | 0.0% | 0.0% | azure 36.8% | 36.9% | 17.3 | 39.0% | — |
| screens | 10 | 0.2% | 0.0% | azure 32.5% | 42.7% | 22.7 | 57.0% | 5.8% |
| bare fight plates | 6 | 0.0% | 0.0% | azure 21.0% | 41.2% | 24.3 | 61.0% | 2.4% (most 4.1%) |
| direction A's references | 36 | 17.5% | 7.8% | orange 14.1% | 12.8% | 25.0 (p10 16.6, p90 35.6) | 51.1% | 13.3% |
| all 43 reference sets | 43 | 15.7% | 31.0% | — | — | 20.6 (p10 11.0, p90 28.7) | 37.5% | 14.1% |

| Reference set (A) | red + orange | near-black | dominant | chroma | edge share, figure band |
|---|---|---|---|---|---|
| lego-builders-journey | 15.9% | 3.6% | orange | 25.2 | 4.1% |
| townscaper | 14.8% | 5.0% | red | 21.2 | 27.4% |
| dorfromantik | 31.4% | 5.7% | orange | 22.8 | 19.6% |
| islanders | 11.5% | 4.1% | cyan | 31.3 | 6.7% |
| tiny-glade | 10.6% | 19.3% | blue | 27.1 | 8.8% |
| tilt-shift | 20.9% | 8.9% | orange | 22.3 | 13.0% |

**Beside the discarded palettes (L58).** The graded cast is 2.1% red plus orange. The first game's discarded
B-orange batch was 62.3%, and its C batch was 24.2%. Four of the six direction-A reference sets are led by red or
orange, and this treatment is led by neither.

**Dominant hue by place.** Fell screens are azure (52.6%), Salt screens cyan (24.6%), Noon Hall screens violet
(31.8%), the cross-section and the home azure. Direction A's target was "cyan plus azure the largest share, red plus
orange at most 15%". Across the screens cyan plus azure is 42.7% and red plus orange 0.2%.

**The verdict, as `measure_all.py` prints it:**

- Not led by orange: pass. Every set's dominant hue is blue, azure, cyan or green.
- Red plus orange at most the references': pass (cast 2.1% against 17.5%).
- Not led by near-black: pass (the most near-black of any set is 0.2%).
- Cast chroma inside the references' spread: pass (17.1 against 16.6 to 35.6). Strong colour is 37.5%, above the
  first game's floor of 33.1%.
- Every figure keeps its outline: pass (lowest median ΔE across an edge is 16.5).
- Every plate's figure band is no busier than the first game's accepted screens: pass (the busiest plate is 4.1%
  against 6.55%).

**Three faults found here and fixed in the treatment.**

1. **The cast came back chalky.** It measured chroma 10.4, under both reference spreads. The paint words ("matte
   chalky", "lilac grey", "slate blue", "sage") grey every figure, and the white subjects (the eel, Stowe's coat)
   carry almost no colour.
   - *Fix 1, in code:* `grade.py` multiplies CIELAB chroma by 1.7 outside painted skin's hues and by 1.1 inside them,
     with lightness unchanged. Faces stay peach and do not drift toward orange.
   - *Fix 2, at the source:* the vivid words in section 1. The trial lifts the eel from 5.5 to 14.0. Wren rises only
     from 7.8 to 10.8, because her pastel sheet held her colours; so the sheets are remade in the vivid words.
   - Even graded, Wren is the palest figure in the cast (chroma 12.3; section 9).
2. **The risen stone at the light's edge lost its outline.** Dimmed 55% toward the night, its median ΔE across its
   edge was 10.0, and half its edge was under 10. A moonlight rim drawn in code on any figure past the light, with
   the dimming at 50%, brought it to 19.9, with 7% of its edge under 10.
3. **The first board was too busy for the owner's anchor.** Small flagstones, white grain and dark grout put the Fell
   plate at 7.6% and the Hall plate at 9.5%. That is over the 6.55% of the first game's accepted screens (delve has
   none yet). Larger stones, no grain and grout near the stones' own value brought every plate to 4.1% or less.

**Outlines.** For each figure stood on a screen, the script takes the CIELAB colour just inside its edge and just
outside it, as local 9-pixel means over 4-pixel rings, and finds the CIE76 difference along the whole edge. The
rows below are for 1440x900; 1024x768 is in `tables.txt`.

| Screen | Figure | Median ΔE across its edge | Share of edge under ΔE 10 |
|---|---|---|---|
| fight.fell | Wren | 20.2 | 6.8% |
| fight.fell | risen stone | 17.3 | 14.2% |
| fight.fell | risen stone at the light's edge | 19.9 | 7.0% |
| fight.salt | Wren | 19.1 | 14.9% |
| fight.salt | salt-eel, near | 16.9 | 15.9% |
| fight.salt | salt-eel, far | 20.0 | 1.6% |
| fight.hall | Wren | 32.2 | 0.0% |
| fight.hall | cage-tender | 26.7 | 0.7% |
| fight.hall | Aldous Stowe | 39.0 | 0.4% |
| run.fell | Wren | 26.0 | 3.6% |
| home | Wren | 25.8 | 2.5% |

**Every picture.** The as-made and graded cast are both listed. Edges are measured inside the silhouette for a
figure, and at 300 px wide for a picture.

| Picture | Set | red + orange | near-black | dominant | chroma | strong colour | edges |
|---|---|---|---|---|---|---|---|
| sheet.wren | cast | 3.3% | 0.1% | orange 3.3% | 6.8 | 3.4% | — |
| sheet.stowe | cast | 0.4% | 0.0% | yellow 8.7% | 6.8 | 9.0% | — |
| char.wren.idle | cast | 3.8% | 0.1% | orange 3.6% | 7.8 | 3.8% | 27.9% |
| char.wren.attack | cast | 1.9% | 0.0% | orange 1.8% | 7.2 | 1.9% | 19.7% |
| char.wren.hit | cast | 3.6% | 0.1% | orange 3.5% | 7.1 | 3.6% | 25.1% |
| char.stowe.idle | cast | 2.2% | 0.0% | yellow 7.3% | 7.5 | 9.6% | 18.6% |
| char.keld.idle | cast | 11.8% | 0.0% | azure 11.7% | 15.8 | 23.8% | 18.4% |
| char.stone.idle | cast | 0.0% | 0.0% | azure 0.2% | 12.0 | 0.2% | 10.0% |
| char.stone.attack | cast | 0.2% | 0.0% | azure 0.4% | 12.0 | 0.5% | 10.6% |
| char.stone.hit | cast | 0.1% | 0.0% | azure 0.3% | 11.5 | 0.3% | 10.1% |
| char.eel.idle | cast | 0.0% | 0.0% | — | 5.5 | 0.0% | 8.1% |
| char.eel.attack | cast | 0.0% | 0.0% | yellow 0.1% | 7.2 | 0.1% | 12.7% |
| char.eel.hit | cast | 0.0% | 0.0% | — | 6.3 | 0.0% | 11.6% |
| char.tender.idle | cast | 1.2% | 0.1% | blue 19.6% | 17.6 | 38.6% | 27.9% |
| char.tender.attack | cast | 1.1% | 0.1% | blue 32.5% | 17.9 | 38.6% | 21.7% |
| char.tender.hit | cast | 1.1% | 0.1% | violet 22.4% | 17.2 | 37.6% | 26.3% |
| sheet.wren, graded | cast, graded | 3.6% | 0.1% | orange 3.5% | 10.4 | 5.4% | — |
| sheet.stowe, graded | cast, graded | 0.6% | 0.0% | yellow 10.4% | 9.8 | 11.0% | — |
| char.wren.idle, graded | cast, graded | 4.2% | 0.1% | orange 4.1% | 12.3 | 12.0% | 28.1% |
| char.wren.attack, graded | cast, graded | 2.5% | 0.0% | blue 3.2% | 11.6 | 7.0% | 19.9% |
| char.wren.hit, graded | cast, graded | 4.1% | 0.1% | orange 4.0% | 11.2 | 6.5% | 25.3% |
| char.stowe.idle, graded | cast, graded | 1.6% | 0.0% | yellow 10.1% | 10.9 | 11.7% | 18.5% |
| char.keld.idle, graded | cast, graded | 11.9% | 0.0% | azure 44.6% | 24.6 | 65.5% | 18.8% |
| char.stone.idle, graded | cast, graded | 0.2% | 0.0% | azure 48.3% | 20.5 | 66.1% | 10.5% |
| char.stone.attack, graded | cast, graded | 0.2% | 0.0% | azure 51.6% | 20.4 | 67.3% | 11.0% |
| char.stone.hit, graded | cast, graded | 0.3% | 0.0% | azure 40.6% | 19.6 | 59.5% | 10.4% |
| char.eel.idle, graded | cast, graded | 0.1% | 0.0% | blue 0.8% | 9.3 | 1.6% | 8.2% |
| char.eel.attack, graded | cast, graded | 0.5% | 0.0% | blue 9.7% | 12.1 | 21.7% | 12.9% |
| char.eel.hit, graded | cast, graded | 0.7% | 0.0% | blue 6.6% | 10.8 | 9.1% | 11.7% |
| char.tender.idle, graded | cast, graded | 1.2% | 0.1% | blue 40.2% | 29.8 | 88.1% | 27.8% |
| char.tender.attack, graded | cast, graded | 1.1% | 0.1% | blue 40.2% | 30.4 | 84.4% | 21.7% |
| char.tender.hit, graded | cast, graded | 1.1% | 0.0% | blue 34.4% | 29.2 | 83.8% | 26.3% |
| trial.vivid.wren.idle | trial | 4.5% | 0.4% | orange 4.5% | 10.8 | 6.0% | 31.6% |
| trial.vivid.eel.idle | trial | 1.7% | 0.0% | cyan 18.3% | 14.0 | 37.5% | 15.3% |
| relic.bell | keepsake | 4.3% | 0.0% | red 2.6% | 12.6 | 4.4% | 11.5% |
| relic.lamp | keepsake | 0.0% | 0.0% | green 20.4% | 20.2 | 41.5% | 12.2% |
| card.lampstone | card | 1.5% | 0.1% | azure 45.7% | 16.5 | 47.6% | 16.1% |
| card.wall | card | 0.0% | 0.2% | blue 45.9% | 20.7 | 63.3% | 14.1% |
| card.knocker | card | 0.0% | 0.0% | cyan 10.7% | 14.2 | 19.9% | 9.1% |
| card.colour.r2 | card | 0.5% | 0.0% | blue 36.0% | 24.6 | 64.2% | 14.6% |
| panel.intro.well | panel | 0.0% | 0.0% | azure 29.8% | 16.6 | 30.4% | 28.1% |
| panel.call.stowe | panel | 0.0% | 0.0% | azure 43.9% | 18.0 | 47.6% | 28.9% |

| Screen (1440x900 / 1024x768) | red + orange | near-black | dominant | chroma | strong colour | edge share, figure band |
|---|---|---|---|---|---|---|
| fight.fell | 0.1% / 0.1% | 0% | azure 52.6% / 54.7% | 22.2 / 22.3 | 62.1% / 63.6% | 7.4% / 5.5% |
| fight.salt | 0.1% / 0.1% | 0% | cyan 24.6% / 25.8% | 17.8 / 17.8 | 29.2% / 29.6% | 5.8% / 4.0% |
| fight.hall | 0.2% / 0.2% | 0% | violet 31.8% / 31.8% | 26.9 / 27.5 | 64.5% / 66.0% | 6.8% / 4.7% |
| run.fell | 0.2% / 0.2% | 0% | azure 55.5% / 52.7% | 22.6 / 22.0 | 63.4% / 60.5% | 3.9% / 3.5% |
| home | 0.2% / 0.3% | 0% | azure 53.5% / 52.9% | 23.8 / 24.1 | 65.5% / 65.7% | 7.9% / 8.2% |
| plate.fell | 0% / 0% | 0% | azure 63.0% / 62.7% | 23.3 / 23.4 | 70.6% / 71.2% | 4.1% / 2.4% |
| plate.salt | 0% / 0% | 0% | cyan 35.2% / 35.5% | 19.1 / 19.1 | 36.0% / 36.4% | 2.1% / 1.0% |
| plate.hall | 0% / 0% | 0% | violet 37.1% / 36.5% | 30.6 / 30.5 | 76.0% / 75.8% | 3.1% / 1.5% |

A whole screen's edge share includes figures, cards and text. The busyness check reads plates.

## 6. One face a person

**Wren is recognisable across all seven of her pictures by eye:** the sheet, idle, attack, hit, two cards and the
well panel. Each shows the white cap with its teal band, the indigo bob with a straight fringe, the teal scarf, the
caged white shard and the lilac quilted coat. The art check's likeness measure found a face in all seven. Each one's
best match is another Wren picture, 7 of 7. Wren-to-Wren pairs have a median likeness of 0.335 (range 0.14 to 0.61).
Pairs across people have a median of 0.24.

**Stowe is recognisable across his three pictures by eye:** the sheet, the figure and the call panel. Each shows the
long chalk-white coat, the lemon cuffs and sash, the white bandage on his right hand, the lemon pail with its white
cloth, a long lined face and cropped white hair. The measure separates him poorly, though. It found no face in the
panel, where his face is small and turned. Sheet to figure scores 0.380, but the figure's best match is Wren's attack
pose (0.409). On carved figures the likeness measure gives a weak reading.

## 7. The pose plan

The pictures are idle, attack and hit for every figure that fights. Code does the rest. The motions are a carved toy's
on its base.

| Beat | Source | How |
|---|---|---|
| idle | picture | Code adds a 2 px breathing bob and a slow 1° rock on the base. |
| attack, wind-up | code | The idle tips back 6° and lifts 4 px over 120 ms. |
| attack, contact | picture (`attack`) | The frame where the weapon lands: Wren's pick at the full reach of her arms, the tender's tongs open, the eel's open mouth, the stone's fist at full reach. The figure lunges 30 px toward its target. For a figure that raises a weapon, the attack picture is the contact frame and the wind-up is code. |
| recover | code | A 200 ms tween back to idle with a 3% squash as the base lands. |
| hit | picture (`hit`) | Code adds an 80 ms chalk-white flash and a 4° rock back on the base. There is no red tint and no knockback (founder rows). |
| defeat | code | The piece is lifted off the board: it rises 24 px, tilts 8° and fades into the act's dark over 500 ms. It never tips onto its side and leaves no smoke puff (founder rows). |

The figures without limbs, the risen stone and the eel, read weakly in their attack and hit pictures (section 8). For
them the code's lunge and rock carry the beat.

## 8. Cost, and what the image tool did badly

**Cost.** The pictures averaged 54 seconds a call from start to finish, 30 seconds of it in the image tool. At three
calls at once, that is about three pictures a minute when no other draft is waiting. The research counted about 445 to
515 pictures with redos for the whole game, with places, terrain and item icons in code (look.md, "Counts"). That is
about 2.5 to 3 hours of the tool. Two things add to it in this treatment:

- Each person and enemy kind needs a model sheet, remade in the vivid words: about one picture more per subject.
- The grade, the drawn world, the rim, the blur and the light are code and add no pictures.

In this draft 1 of 25 pictures was refused (4%). Counting the two weak stone poses I would redo, it is 3 of 25 (12%),
near the first game's 11% redo allowance.

**What the tool did badly.**

1. **A sheet as reference can override the scene.** `card.colour` came back as Wren standing on her base against
   violet, as on her sheet, with no lampstone and no hall. The redo `card.colour.r2` put the scene first, named the
   pose and said "without a base", and it worked.
2. **The paint words greyed the cast** (section 5). A pastel sheet keeps a character pastel even when the pose prompt
   asks for strong colour.
3. **Limbless figures barely pose.** The risen stone's attack differs little from its idle, and its hit (arms flung
   up) reads like a cheer. The eel's hit is close to its idle. For these, motion is code's job.
4. **Facing.** Keld was asked to face screen-left and came back facing screen-right. Code mirrors her for the screens,
   but the finals tool's consistency rule shows figures unmirrored. In production she is regenerated facing left, or
   her table entry says she faces right.
5. **Stronger colour spread into small parts.** The vivid eel's salt mound grew coral and gems, which makes it busier.
   The vivid words need "one strong colour on each large part; small parts plain".
6. **Faces drift with age.** Wren's face is carved and simple. Stowe's, and the villagers' in the call panel, are
   modelled and lined, nearer a clay figure than a carved one. Both still read as one world.
7. **It did well:** no picture held text, a watermark or a stray piece. Every transparent call returned real alpha,
   and every matte left one clean piece. The style held across sheets, poses, cards and panels without a model-sheet
   reference for the enemies.

## 9. Open in this treatment

- **Wren is the palest of the cast** (chroma 12.3 graded). Her coat and trousers are greyed by design. Remaking her
  sheet in the vivid words is untested beyond one trial picture, which stayed pastel because the old sheet held it.
- **The grade's K of 1.7 was set on this batch.** A batch made in the vivid words is measured again, and K is set so
  the cast's chroma lands inside the spread.
- **Which existing game does this look like?** By my own eye, the board's soft painted stones are nearest to Tiny
  Glade and Townscaper, both references and neither owned in its stones. Carved figures on round bases read as
  tabletop miniatures in general. They are not the minifigure shape, not Paper Mario's flat cut-outs and not box
  figures. No blind looker was asked; the synthesis's panel is the reader.
- **The staging and the bell** are this treatment's proposals. T3 decides whether position matters.

## 10. Names

Every name on these screens is the story's (synthesis section 10) or a plain word: the Fell, the Salt, the Noon
Hall, the Hanging House, the Throat, Wren, Keld, lampstone, bluesilver, drystone wall, knockers (folk), Pick,
Coloured Light, Ring, Down. Checked against research.md's "Belongs to one game", none is listed there. No square sun
or moon, no hotbar, no heart row, no grass-block top and no ten-step crack is drawn. "Block" appears in no prompt and
on no card.
