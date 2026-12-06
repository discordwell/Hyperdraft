# Style A: Ink and one lamp

Flat black ink on cream paper, cut by hard shadow shapes, lit by one lamp. Each act owns one spot colour, and nothing else in the frame is coloured. The references are *Sin City*'s spot-colour pages, Mignola's carved black masses and the stage staging of Darkest Dungeon. The prompts describe the look in words and never name an artist.

## Palette

The whole game draws from five inks. Generated art is projected onto them in code (see "Palette lock"), so drift in the model's colours never reaches the screen.

| Ink | Hex | Used for |
|---|---|---|
| Ink | `#0F0D0C` | Every outline, every shadow mass, night sky, UI frames |
| Paper | `#EFE4CB` | Every lit surface: skin, shirts, the detective's coat, rain, UI fields |
| Sodium amber, Act 1 | `#E8931C` | Act 1 street lamps, Act 1 enemies' one accent, whisky, Act 1 UI accents |
| Blood red, Act 2 | `#A3161A` | The same jobs in Act 2 |
| Absinthe green, Act 3 | `#8FC43A` | The same jobs in Act 3: sigils, the summoned, the lodge lamps |
| Key (fallback only) | `#0000FF` | Never drawn. Pure blue is far from all five inks |

Only one spot colour is ever on screen at once: the current act's. Ink and paper are constant.

Against ink, amber has a contrast ratio of 7.9:1 and absinthe 9.3:1, but blood red only 2.5:1. In Act 2, red goes on large areas and on paper. Small marks (icons, captions, numbers) stay paper on ink, never red on ink.

## Rules

1. **Three flat inks per image, at most.** Ink, paper and the act's spot. No greys, no gradients, no soft shading, no hatching, no paper texture, no glow. Mid-tones do not exist: a surface is lit (paper) or in shadow (ink).
2. **One lamp, overhead.** The light comes from high above, so shadows pool under hat brims, jaws, arms, coat folds and furniture. Overhead light is symmetric left to right, so code may mirror a sprite without its lighting going wrong. The brim's shadow stops at the brows so the eyes still read.
3. **The detective carries no colour.** He is ink and paper only. That keeps him correct in every act and makes him the fixed point the act colour moves around. Each act's enemies carry one small accent of that act's spot.
4. **Black masses read as shapes, not as dark.** Characters stand in front of lit wall or floor, never in front of solid black. Backgrounds put their heaviest black at the frame edges and top, and keep the middle band behind the combatants lit (paper or spot).
5. **Outlines.** Bold black brush outline around every shape, thicker on the shadow side. Interior detail is cut as shapes, not drawn as thin lines.
6. **No atmosphere inside sprites.** Smoke, rain, light shafts and glow live in backgrounds or in code (PROBE.md, "Avoid these").
7. **Faces.** Paper with a carved ink shadow on one side of the nose, under the brows and under the jaw. Stubble is a cut black shape along the jaw, or ink dots, never grey.

## Prompt block

Every request carries one INKS sentence and the STYLE block, word for word. The INKS sentence is the only part that changes.

INKS, the detective (no spot):

> Only two flat colours: solid black ink (#0F0D0C) and warm cream paper (#EFE4CB). Skin, shirt and coat are all cream paper; there is no other colour on this figure.

INKS, any act asset (`<spot>` is `sodium amber (#E8931C)`, `blood red (#A3161A)` or `absinthe green (#8FC43A)`; `<where>` names the one or two things that carry it):

> Only three flat colours: solid black ink (#0F0D0C), warm cream paper (#EFE4CB) and one spot colour, <spot>, used only on <where>.

STYLE:

> Style: stark graphic-novel ink illustration. Big solid black shadow masses with hard, angular, carved edges, lit by a single lamp high overhead, so shadow pools under brims, jaws, arms and folds. Bold black brush outlines of varying weight. Black clothes and dark objects are solid black ink, with their folds, seams and the edges between overlapping parts cut out of the black as thin cream highlight shapes. No gradients, no grey tones, no soft shading, no hatching or crosshatching, no paper texture, no rim light, no glow.

The "Black clothes" sentence was added after the first hoodlum (v2). Without it the model drew a charcoal coat whose form lived in the mid-tone, and the lock flattened coat and arms into one black blob. The detective's sheet and poses were made with v1. His dark trousers already carried cream cut lines, so his set was not regenerated.

Sprite background line (PROBE.md recipe step 2):

> Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow.

Model-sheet background line (light grey, as in the probe; the sheet is only a reference):

> Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.

Card and background framing line:

> The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.

## Key colour

Sprites use real alpha (`--transparent`). If transparency regresses (an RGB result from a flag-true call), the fallback key is pure blue `#0000FF`, matted with `matte --key auto` at its saturated defaults (tolerance 40, every enclosed region keyed). Blue is not in the palette, so no figure pixel can match it.

## Palette lock

`scripts/palette_lock.py` projects every pixel onto the nearest segment between two of the asset's inks and snaps the ends, so anti-aliased edges survive as true ink-to-paper blends while every off-palette hue goes. An asset is locked against its own inks: the detective against ink and paper only, an Act 1 asset against ink, paper and amber. The lock is also how one asset changes act: swap the spot ink after locking, and an amber card becomes red or green with no new generation.

## Character facing and scale

The detective faces screen-right. Enemies face screen-left. Every pose asks for about 70% of the canvas height and is normalised in code: crop to the alpha box, scale by one constant per character taken from its idle pose, set the feet on one baseline.

The idle-height constant held for the punch (hat brim 70 px against idle's 73 px on screen) but not for the bent examine pose, whose head came out about 16% larger (85 px). Scale each pose by its hat brim or head width against the idle's, not by figure height.

## Staging

Write the background prompt for the stage: "the middle band, where three characters will stand side by side, … the back wall is plain, flat, lit <spot> across most of the picture's width, with nothing drawn on it". Keep every emblem, sigil and lamp in the top third. The first lodge put a black-and-green sigil disc behind the middle enemy, and both Act 3 enemies lost their silhouettes against it. A lit wall behind the figures is what makes black masses read.

## Animation

Swap poses hard. A crossfade between two poses shows a brown double exposure, which breaks the three-ink rule (`mock/tween_crossfade_50.png`). The hit flash is the target's own silhouette filled with paper. A smear is a few ink speed lines, never a blur. Breathing (1 to 1.5% vertical scale), pull-back, lunge, shake and knockback are plain transforms and keep the inks.
