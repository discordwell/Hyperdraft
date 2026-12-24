# Pelagic, style draft-2: the engraved deep with one living glow

Stage T6, round 1, seat draft-2. Direction E (LN2047). The look is three.js code, built by Codex (model gpt-6.3-astra,
reasoning effort xhigh) in three rounds from this seat's briefs, each round's renders opened by the seat and sent back
with faults (LN2037). No picture tool ran and nothing was downloaded into the treatment (LN2033).

- Code: `yard/games/pelagic/art/look/draft-2/` (LN2040). `README.md` there says what each file holds.
- Renders: `art-runs/yard-pelagic/style/draft-2/` (pictures never committed; `renders.json` lists every one with its
  size and the time it took).
- The one command, from `yard/`:

      node games/pelagic/art/look/draft-2/render.ts --time

  It renders every picture and mask and times the live fight. `--only <names>` renders a few (a trailing `*` takes a
  prefix); `--list` prints the jobs.

## 1. The style

The deep drawn as a nineteenth-century engraving that moves. Every animal is a real form in three dimensions made in
code and lit by the code's own light, and its tone is laid down as line that follows the form and as grey wash at a
middle key. Nothing is coloured but living light, and living light is one ink: a lime glow with a yellow-white core
and a faint green edge, which lights the water round it and rims the grey forms near it. Carmine's pack carries the
story's one other colour, small flecks of madder red that flash as they hunt. The places differ by their ground and
their light, not by hue: sea-glass grey under the sun's last beams in The Blue, violet-grey cut with white line in The
Sparks, pale lilac silt under falling snow at The Bottom. The interface is paper and ink, flat, ruled, with the glow
only where something is ready.

## 2. The brief, as blocks

The look has no prompt: the brief to the code is its prompt. These blocks are what the treatment holds; the full
briefs are the seat's (round 1 sets the design; rounds 2 and 3 are the faults).

**The tools (P13).** three.js 0.180 (the shell's copy), bundled by rolldown; headless Chromium with software GL (the
yard's `SOFTWARE` flags from `yard/loops/picture-diff.ts`) through Playwright, holding the machine's one browser slot
(`yard/packages/lock`); the art check (`pnpm yard art check`). No new pipeline: no image generator, no downloaded
texture, model, font or picture, no binary in the repository. A new picture is a tableau (data) drawn by the same
`stage` function; fonts are the machine's serif stack.

**The plate.** Each place is a grey wash tinted by its ground, every wash and line under CIELAB C* 12 (the brief's
starting values; the code tunes them within these rules):

| Place | Ground | Its light |
|---|---|---|
| The shelf's edge (intro, home) | sand #d8d3c6, bright water #c4cdc6 | the sun from above in pale beams |
| The Blue | sea-glass grey, #aeb8b0 high to #5e6862 at the foot | the sun's last beams thinning with depth; far schools of lanternfish lit along their bellies |
| The Sparks | violet-grey #5f5a6b high to #433e4d at the foot, line cut light (#8f88a0) | no sun; hundreds of sparks, jellies, a siphonophore's chain, Glim's lure |
| The Bottom | silt #b8b1bd to #918b99, water #6f6a7a | the mats on the whale and the old bones; snow lit where it falls near them; the chimneys' faint sulphur shimmer |

**The line.** Hatching follows each form, heavier and closer in shade, crossed only in the deepest shade, the lit
side clean. A dark ink contour (#3b3842, L* 24) on light grounds, a light one on The Sparks. Water is a ruled
horizontal tint.

**Calm where figures stand (L57).** In the band the art check reads (rows 430 to 880 of 1080) every hatch line stays
within about 15 levels of luma of its wash, at least 6 px apart, so only contours count as edges; strong line lives
above and below the band.

**The glow.** One ink for all living light: core toward #f2ffb8, body #b6f03c, falloff #8fd62e, edge toward #63c25a.
A broad soft haze in the water round each light; a lime rim and catch-light on any grey form near one.

**Carmine's red.** Madder #c23b32 and white, flickering, on the pack only, at most a tenth of a pack figure.

**Never black, never orange.** Near-black (L* under 20) only in pupils and mouths, under 3% of a screen. No orange
anywhere; no ground below L* 22 in The Sparks.

## 3. The places, dark and light

- **The Blue is the open sea without blue (LN2047).** It is told by space and light: the slope's wall falling away
  at one side, the sun's beams slanting down as fine ruled lines that thin with depth, the frame lighter above and
  darker below, far schools fading into the haze, snow. The ground is grey-green at C* under 12, so no pixel of it
  counts as coloured; the only colour on the screen is the lanternfish's light. Its screens lead with lime, then
  yellow and green (section 8); blue, cyan and azure hold 0%.
- **The Sparks stays dark without near-black (Q-look-2).** Its ground is a violet-grey wash that darkens downward and
  never goes below L* 22 (its darkest pixel is L* 26); the engraving turns over, its lines cut light on the dark, so
  the eye reads dark tone without a black fill. Its near-black share is under 0.2% of a screen. The dark is made by
  contrast with the glow, which is brightest here.
- **The Bottom** is the palest act, the reverse of the deep games' black floor: lilac silt under snow, the chimneys as
  dark stacks breathing a faint sulphur shimmer at the plain's edge (story section 14: "yellow shimmer, never fire"),
  the whale lying on the silt with the glow's mats on it, and a whale's old skeleton lit the same way.
- **The light changes with depth (Q-look-6):** the sun at the shelf and in The Blue, living light only in The Sparks,
  the mats and their snow at The Bottom.

## 4. The cast, by silhouette

Every figure is built from a few shared builders (a fish swept from a profile with fins; a cephalopod from a mantle,
arms and eyes; a jointed shell), posed by data. Animals that make no light are grey and carry the glow only as
reflected rim.

| Figure | Read by | Colour |
|---|---|---|
| Maren (hero, octopus) | a soft round mantle, big eyes with bar pupils, eight curling arms joined by a web; seven from Glim's fight on, the stump at the front | grey, the strongest lime rim of any figure |
| Bosun (grouper) | a deep heavy body, a jutting lower jaw and thick lips, small high eyes, a broad tail; the tail notched from Act 1's late scene | grey |
| Whisk (goatfish) | a third of Bosun's length, two long chin whiskers, a big eye, a forked tail | grey |
| Old Hollis (sleeper shark) | huge and slow, a blunt snout, small fins, a long upper tail lobe; the copepod's lime point on each clouded eye | grey, one lime point |
| Carmine (villain, squid) | the biggest of the pack: a long arrow of a body, a triangular fin, huge eyes, two clubbed tentacles held forward | grey and white with madder flecks that flicker |
| A squid of the pack | Carmine's build, smaller and paler, fewer flecks | as Carmine, less red |
| Broadbill (swordfish) | a long flat bill, a tall sickle fin, a crescent tail | grey |
| Auntie Glim (anglerfish) | a huge round body, a crescent jaw of needle teeth, a stalk from her brow with the brightest bulb in the game | grey, the hottest glow |
| A gulper | a pelican eel: a slack pouch hanging from a hinged jaw, a tiny head and eye, a whip tail with its light at the tip | grey, one lime point |
| A little lamp | small, slim, fanged jaws, a light on a chin barbel | grey, lime photophores |
| A giant isopod | a flat oval of overlapping plates, two antennae, many short legs, a fan tail | grey |
| Agnes (vampire squid) | small and soft, eight arms webbed into a cloak with a bite out of one corner, two ear-like fins | dark wine-grey (C* under 12; red stays Carmine's) |
| The giant squid | an eye bigger than Bosun opening in the dark, a long pale shape and one long arm behind it | grey |
| A hairy crab | a round shell, long hairy legs and claws | grey |
| The whale | a baleen whale, dead: upside down, slack, flippers limp, jaw hanging, sinking tail-first; on the silt on its side with the mats on it | grey, lime mats at The Bottom |

**One face and one person (hero and villain).** Maren is one builder with one fixed set of parameters, so every
picture of her is the same octopus: the same mantle, the same eyes and bar pupils, the same arm count for the act, the
same rim. Carmine is the same: one build, one set of flecks, scaled from the pack's builder. No seed varies either of
them between pictures. The art check's likeness reader finds no face (it reads people), so the code is the record:
`cephalopods.ts` holds both.

## 5. The pose plan

- **Poses, as data on each figure's parts (`motion.ts`):** idle (a slow loop: breathing, fins, arms), attack (the
  wind-up), contact (the blow lands), hit (thrown back), recover, defeat. Maren and Carmine have every one; the foes
  have idle, attack, hit and leave.
- **A leaving move for each family (LN2044):** the pack darts away below in a flash of red and white; the stingers
  drift on; long teeth turn and slide into the dark; a hunter with a light puts it out; a big mouth sinks away
  closing; a scavenger noses back into the silt; shell and legs crawls off into the snow; the giant's eye closes;
  Agnes pulls her cloak over her head.
- **Every story picture is a tableau (LN2044).** The story asks for 37 wordless pictures and 53 lines with a picture.
  A tableau names a place, a camera, the figures with their poses, positions and facings, and any lights of its own;
  one function renders any tableau (`tableaux.ts`, `stage.ts`). The fights, `intro.1` and `a2.open` are tableaux, so
  a new picture is a few lines of data.

## 6. Drawn in code: the interface

All of it is flat paper and ink (L61), drawn in `print.ts`, `hud.ts`, `cards.ts`, `keepsakes.ts`; every part is on
`parts/parts.sheet.png`. The terrain and ground are code too: layered stone and chimneys in `rock.ts`, ruled water,
beams and silt in `water.ts`, the places' ledges, sea fans, schools and jellies in `places.ts`, snow and sparks in
`glow.ts`.

- **Sources (the energy, L61):** a row of marks of Pelagic's own, one shape a colour: Glow a disc ringed with points
  of light, Drift a small falling cluster of motes, Heat three rising wavering lines. Ready is lit in the glow; used is
  dark, "its light low". They keep their plain meaning: a lit mark is something you can spend.
- **End turn (L61):** a flat roundel with an engraved whorl and the words "End turn", its rim lit in the glow when
  nothing is left to play.
- **Plates** under each figure: health as numbers and a bar (Maren's in the glow, a foe's in ink), a follower's attack
  as a fang mark and a number, Block's shield, a row of status chips.
- **Intents** over each foe: Strike (a fang), Guard (a shell), Rise (a chevron), Sting (a barbed thread), Unknown (a
  closed eye), each with its number on a flat chip.
- **Status chips:** Stung, Slimed, Inked, Hidden, Cold (a shivering curled body; no crystal, no six-fold mark),
  Warm, and the resting mark of a used follower.
- **Cards:** Pelagic's own frame: portrait, paper ground, the picture in an arch, the cost as source marks down the
  arch's left edge, the name on a band under the picture, then a kind line and rules text on the paper, a follower's
  attack and health as two small rings at the bottom corners, a rarity mark centred on the bottom edge (an ink ring,
  a silver pearl, a lit pearl). In the hand at rest a card shows its cost, picture, name and numbers; its kind and
  text show when raised. Card names and text are stand-ins until the pool exists.
- **Keepsakes** shown as the things themselves (LN2016): a glass bottle, a shell, a stone, a tooth, a chip of
  Broadbill's bill, a dark scrap of Glim's light, a red flash of Carmine's skin.
- **The top bar:** health, catch, the depth's name, the keepsakes held.

## 7. The composed screens

Each at 2560 x 1440 and 1024 x 768 in `art-runs/yard-pelagic/style/draft-2/screens/`, each fight with its figure mask
in `screens/masks/`:

- `fight.blue`: Maren with Bosun blocking and Whisk resting, against two squid of the pack.
- `fight.sparks`: Maren and Bosun (torn tail) against a gulper and a little lamp.
- `fight.bottom`: Maren (seven arms), Bosun and Whisk against a giant isopod and a squid pale with cold.
- `fight.boss`: Carmine over the whale's back, his pack round it.
- `run.blue` (B5.27-run-page): the slope's rock face side-on, filling the page, twelve rows of ledges down to
  Broadbill at the foot and the dead whale below. Row 1 is the cold open's three fights, each with its family's mark.
  The stops are things of the face (eyes in a crevice, eyes ringed twice, a light nobody knows, a shell heap at a den
  door, shrimp on a rock, a crevice with a soft light). Maren small at her stop; the way taken a trail of lime lights
  behind her; the ways open faint pale lines down to the next row; the ways shut dark.
- `home`: the shelf's edge, the gang in their crevice, the dead whale sinking past, the wordmark and four buttons.

Story pictures, 1920 x 1080, in `scenes/`: `intro.1` (the shelf's edge, the whale sinking past, the gang in a crevice)
and `a2.open` (*Lights All the Way Down*). Figures alone are in `final/char.*`, places alone in `final/bg.*`, card
pictures in `final/card.*`, the bottle in `final/relic.bottle.png`, the parts in `parts/parts.sheet.png`.

## 8. The measures

The art check (`pnpm yard art check <folder> --game pelagic`, run by the seat on the round 3 renders). Pelagic has no
picked style yet, so the check reads the game's fallback references (`yard/tools/art/check/references/pelagic.json`,
58 references) and leaves every reading that needs a picked style's line undecided.

**The cast and places (`final/`, 47 pictures): UNDECIDED.**

| Reading | This look | The references | Verdict |
|---|---|---|---|
| Hue spread: red plus orange of the cast | 0.5% | 5.5% | pass |
| Lead hue | lime, 13.0% of the cast | | advisory: over the references' lime mean plus 5 points (5.9%), as this direction intends |
| Near-black of the cast | 0.7% | 40.5% | printed |
| Vibrancy: chroma | 10.8 | 4.8 to 25.8 | undecided (no picked style) |
| Vibrancy: strong colour | 13.9% | | undecided |
| Busyness: busiest plate's band | 4.7% (`bg.bottom.boss`) | | undecided (no accepted screens) |
| Coverage, consistency (36 figures) | 0 faults | | pass |
| Likeness | no face found (every figure is an animal) | | listed |

**The composed screens (`screens/`, `--parts screens,outline`): UNDECIDED** (no accepted screens recorded). Strong
colour is the share of pixels at C* 20 or more; the band is the share of Sobel edges over 80 in rows 430 to 880 of the
frame cover-cropped to 1920 x 1080.

| Screen | Strong colour | Hues | Lead | Band | Weakest outline (CIE76) |
|---|---:|---:|---|---:|---:|
| fight.blue 2560 / 1024 | 8.7% / 7.4% | 1.62 / 1.59 | lime | 8.9% / 11.6% | 31.9 / 19.3 |
| fight.sparks 2560 / 1024 | 7.0% / 8.8% | 1.59 / 1.58 | lime | 8.6% / 10.0% | 43.4 / 37.8 |
| fight.bottom 2560 / 1024 | 6.9% / 6.7% | 1.62 / 1.60 | lime | 7.8% / 11.0% | 23.8 / 16.4 |
| fight.boss 2560 / 1024 | 6.9% / 7.1% | 1.74 / 1.65 | lime | 9.5% / 10.9% | 23.8 / 16.4 |
| run.blue 2560 / 1024 | 2.1% / 2.2% | 1.16 / 1.17 | lime | 8.6% / 10.6% | 34.2 / 25.1 |
| home 2560 / 1024 | 1.0% / 1.1% | 1.41 / 1.37 | lime | 11.9% / 14.3% | 30.7 / 23.6 |

- Red plus orange is 0.1% or less on every screen; near-black at most 0.16%; blue, cyan and azure 0%.
- The glow's share across the screens: lime 85%, green 14%, yellow 1%: one ink with a temperature.
- **Scenes (`scenes/`): FAIL, "a scene read against no line"**: the references hold no reading for scenes until the
  picked style's own scenes are recorded. `a2.open` reads 1.30 hues, band 2.2%, strong colour 6.2%; `intro.1` 1.17
  hues, band 13.2%, strong colour 1.0% (the brightest picture, daylight with no living light).
- **Words at rest** on the fight screens: 15 (The Blue, The Bottom, the boss) and 17 (The Sparks), under the owner's
  gate in `yard/harness/targets.ts` (`screen.words-at-rest-fight`). Smallest drawn text at 1024 x 768: 14.4 px; the
  faintest text contrast 9.86 : 1 (Codex's canvas reading; the floors are `screen.text-floor` and
  `screen.contrast-floor`).
- **The stage's gate** (`pnpm yard check --stage T6 --game pelagic`): `art.public-paths` passes (93 files);
  `art.hue-spread` and `art.vibrancy-and-busyness` examine nothing yet, because `yard/games/pelagic/game.json` has no
  art block until the stage's synthesis writes one.
- **Frame time:** 38.3 ms a frame for the live Blue fight at 1920 x 1080 in software GL, the mean of 30 frames each
  waited out by a pixel readback (round 1: 88.4 ms). The still plate is drawn once and cached; the live layer redraws
  the moving figures, the glow's pulse, the snow and the sparks. Software GL on this shared machine varies widely: the
  same loop read 57.9, 112.3 and 163.2 ms on busier runs.

## 9. Beside the named style, the references and the other looks

- **The named style (L58).** The style is the 1870s engraving of the deep. The seat looked at three of the
  references' plates (two of Neuville and Riou's engravings for *Twenty Thousand Leagues Under the Sea*, and
  *Luminous fish of the deep sea*) and sent Codex back to them in round 3. What the look takes from them: water as a
  ruled horizontal tint; form drawn by line that follows it, heavier in shade, the lit side clean; a light drawn as a
  burst of fine radiating lines (Glim's lure, the jellies, the brightest of the school, the rare pearl); the white-line
  cut on a dark ground for The Sparks. Where it parts from them: line in the figure band is held to about 15 levels of
  luma so the stage stays calm (L57), so the figures read as shaded forms with engraved line, and the line is fullest
  in the places, above and below the figures.
- **One hue does not carry both the light and the clothes (L58).** The light is lime; nothing wears lime. The figures
  are grey and carry lime only as reflected rim; the only colour a figure wears is Carmine's madder red, which no light
  uses.
- **The references (LN2034).** The references average 40.5% near-black and 5.5% red plus orange; this look holds 0.7%
  and 0.5% in its cast, and its chroma (10.8) sits inside their band (4.8 to 25.8). It is not orange on black and not
  led by near-black.
- **The yard's other looks (LN2018, LN2034, LN2037).** The distance from this look's screens to each yard look, as
  half the summed absolute difference of the hue shares (T1's measure; LN2037's line is 0.29, delve's voxel look to
  beast's):

  | Yard look | Distance |
  |---|---:|
  | Last Train | 0.82 |
  | Only Skating | 0.96 |
  | Her Mark (backgrounds) | 0.98 |
  | Everybody Back In | 0.98 |
  | The King Below (voxel) | 0.99 |
  | The King Below (print) | 1.00 |

  By eye the nearest is Only Skating's grey-ink fight with yellow accents, which the hue measure cannot see. This
  look parts from it and from the yard's shared frame: a rendered, fogged world in depth rather than flat figures on a
  band; a paper-and-ink interface rather than a dark-slate bar; one living glow rather than a cool gradient.

## 10. What belongs to one game, and how this look holds it

| Row | What it is | How this look holds it |
|---|---|---|
| look-9, SILT | a monochrome ink abyss, a helmeted diver, biomechanical giants and chains | colour where it lives (the glow, Carmine's red), mid-key wash and no black fill, real animals, no diver, no craft, no chain |
| look-1, look-2, Subnautica | an alien sea seen from a diver's mask | no mask, no diver, no alien flora; a side-on stage of real animals |
| look-3, ABZU | a lone diver among vast schools | no diver; the schools are far lights in the haze |
| look-6, Barotrauma | a submarine cutaway and round sonar | no craft, no instrument |
| look-8, In Other Waters | the world as a dive suit's map display | the run page is the slope's rock face drawn as a place, not a contour display |
| look-12, Narcosis; look-13, Diluvion; look-11, Under The Waves | a helmet's view, a brass submarine, a diver and his yellow sub | no helmet, no craft |
| look-14, Slay the Spire's fight screen | hero left facing foes right, an intent over each foe, a fan of cards, an energy orb at bottom left, the map a torn parchment | the hand is a straight row of arched cards (a hand along the bottom is any card game's); the energy is a row of Pelagic's own source marks on paper, not an orb; Maren stands with her followers, who block with a drawn line, as a Magic table does; the map is the slope's face. The intent chip over a foe's head stays an echo of Slay the Spire: open (section 12) |
| owned-9, Magic's card frame | | Pelagic's own: an arch, a name band under it, cost marks down the arch's edge, two rings for attack and health, a rarity pearl |
| owned-10, Magic's mana symbols | | Glow, Drift and Heat as Pelagic's own shapes, lit or dark |
| owned-11, Magic's tap symbol | | a used follower rests, its light low, with the resting mark; nothing turns |
| owned-8, Magic's card back | | no card back drawn yet: open (section 12) |
| owned-39, card art | | every picture is Pelagic's own, built in code |
| Magic's snow mark | six-fold crystal | Cold is a shivering curled body |

## 11. The cost, and what the tools did badly

**What it cost.** No image tool and no spend outside the ChatGPT plan.

| Round | Codex time | Input tokens (cached) | Output tokens | What it did |
|---|---|---|---|---|
| 1 | 36 min | 16.5 M (16.2 M) | 66 k | built the look and its 58 pictures |
| 2 | 27 min | 29.6 M (29.0 M) | 106 k | 11 faults: light, calm, words, scale, injuries, gulper, whale, run page, Cold, scenes, frame time |
| 3 | 21 min | 41.3 M (40.5 M) | 138 k | 10 faults: the whale twice, the stump, the engraving, the lanternfish, the run page's ways, the scenes, the chimneys, three more figures |

Rendering every picture (63, and 13 masks) takes 67 s in software GL: a figure about 0.5 s, a story picture about 2 s,
a composed screen about 3 s. At the full count, the story's 90 pictures (LN2044) are 90 tableaux, a few lines of data
each, and about 3 minutes of rendering; each card's picture is a tableau too. The code is 29 TypeScript files (one
of them the seat's driver), about 4,600 lines.

**What the tools did badly.**

- Codex's sandbox cannot start Chromium (seccomp refuses crashpad's socket call, then the browser traps), so Codex
  could not render its own look. The seat wrote the render driver (`render.ts`, kept unchanged by its hash) and ran a
  watcher outside the sandbox that ran only that driver on Codex's request files. The art check could not run in the
  sandbox either (spawnSync EPERM); the seat ran it. Filed as ask `T6-codex-browser` to the harness.
- Software GL on a shared machine times a frame anywhere from 38 to 163 ms for the same loop; one reading is not a
  measure of the game on a real GPU.
- Codex's first pass took the brief's words over its proportions: Bosun drawn Whisk's size, the whale diving alive,
  a node graph for the run page, a snowflake for Cold. Each needed a round of plain faults to correct. Its own
  readings of the renders were accurate; it did not catch what a looker reads (alive or dead, crystal or shiver).
- Red flecks over lime light mixed to orange pixels in one scene; Codex found and moved them.

## 12. Open

- **The picked style's lines.** Vibrancy, busyness, screens and outline read undecided and scenes fail "against no
  line" until the stage's synthesis records the pick's references and lines; the stage gate's two bands examine
  nothing until `game.json` has an art block.
- **The whale on `home` and `intro.1`** is upside down with limp flippers, a slack jaw and scavengers round it, but its
  body still holds a swimmer's curve; at a glance a looker may read it alive.
- **The intent chip over a foe's head** is Slay the Spire's device (look-14). The story's own is a hunter that
  flashes before it strikes; the screens' stage (T7) can carry the intent as that flash with its number.
- **No card back** is drawn yet (owned-8).
- **Agnes** is drawn dark wine-grey, not the story's dark red, to keep red Carmine's alone.
- **Card names and text** are stand-ins until the pool exists.
- **`home` at 1024 x 768** reads a band of 14.3% and `intro.1` 13.2%, above the 12% the fights keep.
