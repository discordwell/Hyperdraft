# Only Skating: style draft-1, *Arc Haze*

Stage T6 (style) of `only-skating`, round 1, seat draft-1, 2026-12-13. One treatment, painted. It takes the research's
direction A, *cold blue haze: the finish* (research `look.md` section 7), which carries the owner's fan-film finish
(LN267): weight, grit and cinematic light, on the game's own designs. Every screen the brief asks for is built from
its pictures and from parts drawn in code.

## On one page

- **The look.** Heavy, worn, solid forms with the weight of a frame from a high-end computer-animated war film. The air
  is a cold blue haze lit from behind: searchlights, arc lamps and work lamps in fog. Every figure carries a hard
  white-cyan rim from behind and keeps its own colour in front. Sparks are the only hot things, and they are tiny and
  white-yellow. Nothing is near black: the darkest tone is a deep slate blue.
- **Light and clothes are different hues (L58).** Blue and azure belong to the light and the air only. Nobody wears
  blue. Each party is told by its own colour as well as its shape: Scuff lemon, the Levy olive, the Unbending ivory,
  the Greedyguts moss green, the Attendants plum and silver, Velvet black velvet worn violet, Wheels jade.
- **Three acts, three lights, one direction.** Act 1 is deep blue haze with violet windows; Act 2 a cold white
  overcast and white flares over pale concrete; Act 3 the dome's painted azure noon over bleached concrete. Each
  place's colour is taken from the story's own ground and sky (story 5.2), never orange on black.
- **The armoured knights are on a picture every run sees (LN281).** The intro's first picture puts a row of the
  Unbending on the city wall. They are giants in powered armour of the game's own design: an arched door of a helm
  with one slit, flat shoulder lames close to the body, a plain tabard, a stone-headed hammer, nothing on the back.
- **The run is the zine's double page (B5.27).** A worn paper page in a cold light, many inks: Scuff's lemon pen line
  behind her, the old skaters' dotted pencil ahead, shut roads scribbled out, a road the Unbending closed stamped
  BUST, a lifted spot a square hole with its chain drawn up, every stop drawn by its kind, the boss drawn big.
- **The controls in the game's character (L61).** Energy is a skate wheel with the count on its hub and the word
  Energy under it; End turn is a skateboard deck from above with END TURN on its grip; a card's cost sits on a small
  wheel; panels are flat.
- **Where things are.** Pictures: `art-runs/yard-only-skating/style/draft-1/final/` (raw and mattes beside it).
  Screens: `.../draft-1/screens/` with `masks/`. Story pictures: `.../draft-1/scenes/`. Scripts and the prompt blocks:
  `.../draft-1/compose/`. Pose plan: `.../draft-1/poses.json`.

## 1. The look

### The style paragraph

A gothic far future at war, seen with a cold, observing eye. Forms are heavy and solid, with real mass: chipped enamel,
scratched steel, scuffed slate and concrete, grime, grit in the air. The air is a blue haze lit from behind, by
searchlights, arc lamps and work lamps in fog, so far things stand as flat pale-blue silhouettes and light comes in
shafts. Every figure is rimmed from behind by a hard white-cyan line and lit from the front by a soft neutral light
that shows its own colour true; none of them wears blue. Fire is never the light: a spark is a tiny point of
white-yellow, the smallest hot thing on the screen. The darkest tone is a deep slate blue. Shapes are big and few, and
detail is kept to what reads at a glance.

This is the research's answer to Q-look-1 and Q-style-1 built out: the finish's weight in pose and mass, a hard
backlight through haze, a cool grade with coloured practical light (violet windows, azure noon, white flares) in place
of the fire and black that make the finish's own games orange on black (research `look.md` findings 1 and 2, section 5).

### Colour by role

| Role | Colour | Where it is |
|---|---|---|
| The light and the air | blue and azure, deep slate blue at the darkest; the places measure azure-led (section 6) | every sky, haze and shaft of light; the rim on every figure is white-cyan |
| Coloured practical light | violet (Act 1's windows), white (Act 2's flares), azure (Act 3's painted noon) | one per act, from the story's own light (story 5.2) |
| Sparks and embers | tiny white-yellow points | a grind's trucks, a distant cooking fire; never a source |
| The hero | lemon, with grey and olive-grey | Scuff's coat and wheels; lemon is hers alone, and her pen on the zine |
| The Levy | dull olive-khaki | their greatcoats; mismatched steel helmets; flat empty sacks |
| The Unbending | chipped ivory enamel, gunmetal, charcoal | their plate; their tabards |
| The Greedyguts | strong moss green | their skin; pale canvas bibs, grey scrap |
| The Attendants | silver, deep plum velvet, white gloves | their bodies; their coats, caps and the dome's ropes |
| Velvet | black velvet worn pale violet, silver-white hair | his coat at the elbows, cuffs and shoulders |
| Wheels | jade, grey, chrome, lemon wheels | her cardigan; her struts |
| The dark gods' price | a crack of dark light: a deep violet core in a violet glow | her board, a chip on her plate, Velvet's board at the end |
| The interface | flat slate-blue panels, pale ink, steel; hero's health lemon, foes' ice | every plate, card, chip and bar |

### Each place's colour, from the story's ground (story 5.2)

| Act | Ground, dark and light | Sky, fog, water, stone | How it is painted |
|---|---|---|---|
| 1, *Holy Ground* | wet grey slate paving catching the haze; black marble read as deep blue-grey | cold blue haze, searchlight shafts, violet nave windows, stone spires fading to pale blue | `bg.holy_ground.stair`, with the near slate drawn in code |
| 2, *No Man's Land* | pale grey concrete and dried grey mud | a flat white overcast tinted pale blue; white flares on smoke trails; one small far cooking fire | `bg.no_mans_land.trench`, with the trench floor drawn in code |
| 3, *The Deep End* | sun-bleached pale concrete, stone plinths | the dome's painted azure noon, cloudless; deep plum velvet ropes on silver posts | `bg.deep_end.dome` (its ropes painted), with the plinth's concrete drawn in code |
| Home of Act 1 | the oldest rail's slate landing | blue haze in a passage under a buttress; one caged white-blue work lamp | `bg.home.rail`, with the landing drawn in code |

## 2. The prompt blocks

Every prompt is put together from the same blocks by `compose/jobs.py`, so the tool returns one look across pictures.
A prompt is: what the picture is, the setting in one line, its subject, the finish, whose light it is, and what is
never drawn. No word names a game, a film, a studio or an artist; creatures are described by silhouette. The blocks
as written:

- **WORLD.** "From a game about a teenage skateboarder crossing a vast gothic world of the far future that has been at
  war for longer than anyone remembers: cathedral cities of endless stairs and spires, trench lines and shell craters,
  and an ancient dome. Everybody fights; she only skates."
- **FINISH.** "Style: a cinematic painted game illustration with the weight of a frame from a high-end
  computer-animated war film: heavy, solid forms with real mass, worn and chipped surfaces, scuffed stone, scratched
  steel and grime, grit in the air, a cold and observing eye. Shapes stay big, few and readable at a small size;
  detail is kept to what reads at a glance. The darkest tones are a deep slate blue and charcoal, never pure black. No
  orange, no gold, no brass, no copper, no rust and no warm brown anywhere: a spark or an ember is a tiny point of
  white-yellow, the smallest hot thing in the picture."
- **LIGHT_FIGURE** (every figure, relic and the sheet). "Light: a hard, cold white-cyan backlight draws a thin bright
  rim along the figure's back, shoulders and top edges, and a soft neutral light from the front shows its own colours
  true. Nothing it wears is blue: the blue belongs to the light only."
- **LIGHT_PLACE** (places, cards, story pictures). "Light: the air is a cool blue haze lit from behind, by
  searchlights, arc lamps and work lamps in fog, making shafts and halos of white-blue light; the sky is a lit blue
  haze, never black. Far things fade into the haze as flat pale blue silhouettes."
- **NEVER.** "No text, letters, numbers, logos, emblems, badges, skulls used as ornaments, eagles or heraldry
  anywhere."
- **What the picture is.** FIGURE (one full-body sprite on a tall canvas; every figure but the skaters and Wheels adds
  ON_FOOT: "It stands on its own feet on the ground: no skateboard, no wheels"),
  CLEAR (a fully transparent ground: no floor, shadow, glow, haze or motion lines), WIDE (a place's far and middle
  distance, its lower quarter a plain band of its ground for the code to draw over), CARD (one square scene, no frame),
  RELIC (one object, transparent), PANEL (one wide cinematic frame), SHEET (three views at one scale on flat pale
  blue-grey).
- **The people, by silhouette.** One block a figure, in `jobs.py` (`SCUFF`, `VELVET`, `UNBENDING`, `LEVY`, `BRUTE`,
  `ATTENDANT`, `WHEELS`), each naming its own colour and what it must not carry (section 9).
- **Poses.** One line a pose, `POSES` in `jobs.py`: the idle; the attack at its contact frame; the hit.
- **References.** A pose of the hero carries the sheet; an enemy's attack and hit carry its idle; a card carries the
  sheet; the story pictures carry the sheet, the villain and the figures they show. The line that leads such a prompt
  says to match the reference and that this is a new image, not an edit.

The batch files in `jobs/` hold every prompt exactly as it ran (each picture's provenance, `raw/<name>.png.json`,
holds the same); `jobs.py` holds the blocks as they stand after the two fixes of section 11.
`python3 yard/tools/research/belongs.py check --dir docs/yard/only-skating/research` reads every job file and script
of this draft and finds no name on the research's lists.

## 3. The pictures

All made through `yard/tools/art/codex_image.py` (batches `jobs/probe.json`, `a.json`, `b.json`, `c.json`, `d.json`), each with
its provenance beside it (`raw/<name>.png.json`), finished into `final/` by `compose/finish.py` with the tool's own
matte. Every picture was opened and looked at; what was wrong with any of them is in section 11.

| What the brief asks | The pictures | What they show |
|---|---|---|
| The hero in idle, attack and hit | `sheet.player`, `char.player.idle`, `.attack`, `.hit` | Scuff on her board in every one: rolling with her back foot on the tail; the contact frame of an ollie kicked into a foe; rocked back, her board tipping, an arm up |
| The villain | `char.villain.idle`, and in `panel.deep_end` | Velvet, tall and thin, silver-white hair, black velvet worn violet at elbows, cuffs and shoulders, hands in pockets, on a pale old board |
| An enemy of each act, idle, attack, hit | Act 1 `char.unbending.*`; Act 2 `char.brute.*`; Act 3 `char.attendant.*` | the Unbending (LN281): a pillar of ivory plate, the stone hammer upright, then down on the ground at contact, then rocked with enamel chips flying. The Greedyguts: hunched, tusked, bib and napkin, fork; the lunge with the fork at full reach; reeling with a hand on his jaw. The Attendant: silver skeleton in a plum museum guard's coat and cap, palm up for "stop"; the broom's low sweep at its end; knocked askew |
| A bystander | `char.wheels.idle` | Wheels on her chrome struts and lemon wheels, jade cardigan, tool apron, arms folded |
| Besides | `char.levy.idle` | a conscript of the Levy: oversized olive greatcoat, a dented mismatched helmet, a long rifle, a flat empty sack, on foot |
| Card pictures across the places | `card.ollie` (Act 1, the stair), `card.rail_grind` (Act 1, a violet window), `card.trench_air` (Act 2, flares), `card.seven_twenty` (Act 3, the pool under the painted noon) | Scuff mid-trick in each act's light; the 720 drawn as two turns with a faint spiral |
| Relics | `relic.soft_wheels`, `relic.bearings`, `relic.old_trucks` | board parts, the run's relics (story 6.6): lemon urethane wheels, steel bearings, an old truck with lemon bushings |
| Places | `bg.holy_ground.stair`, `bg.no_mans_land.trench`, `bg.deep_end.dome`, `bg.home.rail` | each act's far and middle distance in its own light (section 1), the lower band left plain for the code's ground |
| The intro's first picture | `panel.intro_city` | the city of spires and mile-long stairs in cold haze and searchlights; columns of soldiers on every bridge; a row of the Unbending standing still on the wall; Scuff tiny and lemon, grinding a handrail high above them (story 8.1, LN281) |
| A cutscene panel | `panel.deep_end` | Act 3's late scene, the turn: Scuff with her tail over the coping, Velvet beside her hovering a finger's width up, looking down; Attendants tipping the first cart of sand |

## 4. What is drawn in code

Everything a screen holds that is not a picture above is drawn by the scripts in `compose/`, in the palette of
`compose/kit.py`. Panels are flat: one fill, one line, no bevel or texture (L61).

| Part | Script | How it is drawn |
|---|---|---|
| Ground under the feet | `grounds.py` | Act 1 wet slate flags in perspective, the haze and the violet windows caught as long soft streaks; Act 2 pale concrete with the trench floor's camber and two long cracks; Act 3 bleached concrete with the plinth's edge; home the landing's slate; each blends into the painted ground above it; a soft deep-blue contact shadow under each figure, never black |
| Plates (the shell's) | `parts.plate` | a flat slate plate under each figure's feet: its name, its health as a bar (Scuff's lemon, a foe's ice) with the number on it, its block as a steel shield beside it, its statuses under it |
| Intent tokens | `parts.intent` | a flat token over each foe's head: a symbol and a number. Strike (a heavy falling wedge), guard (a shield), grab (an open sack: the Levy and the Greedyguts want something off her), sweep (a broom: the Attendants take her footing) |
| Status chips | `parts.chip` | small flat chips with a symbol and a count: speed (two lemon chevrons), wobble (a wave), rooted (the Unbending's upright bar), owes (a crack of dark light on a violet-edged chip) |
| What she owes | `parts.crack` | a crack of dark light along her board (a deep violet core in a violet glow), drawn over her picture, one a debt (story 6.5); shown in the Act 3 fight |
| Card frames and rarity | `parts.card` | a flat slate card, its picture inset, its name and words; its cost on a small skate wheel; its rarity as one, two or three notches cut in the top edge in steel, mint or lemon, and the frame's line in the same colour above common, so rarity reads by count as well as colour |
| Energy (L61) | `parts.wheel` | a big lemon skate wheel seen face-on, its hub steel, the count on the hub (3/3), the word Energy on a chip under it |
| End turn (L61) | `parts.end_turn` | a skateboard deck from above, slate grip, steel truck bolts at both ends, END TURN stencilled on it in lemon |
| Piles, run bar, cans | `parts.pile`, `run_bar`, `can` | draw and discard as small stacks with counts; along the top her skin (a plaster), her coin, her board parts, her cans (small spray cans from Wheels's cart), the act's name, and the zine, which opens from any screen |
| Item icons | `parts.glyph` | every symbol above, and the cans; relics are pictures |
| The zine (the run page) | `zine.py` | section 5 |

## 5. The screens

`compose/screens.py` builds every screen from the finals and the parts above at the size grid's largest and smallest
sizes, 2560 by 1440 and 1024 by 768 (`SIZE_GRID` in `yard/harness/targets.ts`), into `screens/` with a mask of each
figure's alpha in `screens/masks/`, and the two story pictures as shown into `scenes/`. The stage fills the screen;
the furniture stands in the shell's design box. The numbers, card words and stops are stand-ins for T3, T4 and T7.

| Screen | What it shows |
|---|---|
| `1-Holy-Ground-fight` | the stair under searchlights; Scuff at the left on her board; two of the Unbending at the right (a hard fight, *The Unbending*), one about to strike 14, one guarding 12, each rooted; plates under all three; the hand |
| `2-No-Mans-Land-fight` | the trench under flares, a crater hanging on chains; two Greedyguts, one striking 9, one grabbing 6 and wobbling; Scuff with 1 speed |
| `3-Deep-End-fight` | a plinth of the dome under the painted noon, plum ropes behind; two Attendants, one sweeping 6, one guarding 8; Scuff owing one debt, its crack in her board and its chip on her plate |
| `4-the-run` | the zine's double page for Act 1 (B5.27): her lemon pen line from Wheels's shop through the first fight and the stash to *Wanted*, where a small drawing of her stands; the two ways open next named (*The Bell Tower*, *The Provost*); every road she can no longer take scribbled out; the Unbending's road to the lift stamped BUST; a lifted spot a square hole with its chain; each stop by its kind and its party's face; the row of rests; the Pay Wagon drawn big; DON'T blotted in the margins; the key along the bottom |
| `5-the-home` | the stash under the oldest rail: Wheels and Scuff on the landing, Velvet by the recess with his board a finger's width up and his shadow on the slate below; his line in a flat panel |
| `scenes/1-intro-the-city` | the intro's first picture full-screen, the narration's line in a flat band |
| `scenes/2-the-Deep-End` | the cutscene panel full-screen, "I can't, kid." |

## 6. The measures

All from the art check's own code: `pnpm yard art check <folder> --game only-skating` for the verdicts, and its
`measure.py` and `screen.py` for each picture's and screen's numbers (their outputs are in this seat's scratch folder).
The references are the research's 52 (`yard/tools/art/check/references/only-skating.json`): red plus orange 9.8%,
chroma 6.6 to 22.9 (p10 to p90), near-black 32.2%. No style is picked yet, so the vibrancy floor, the busy line, the
screens' line, the outline line and the scenes' lines are not recorded, and those readings are undecided (the scenes
"fail" as read against no line, as any scene does before a pick). For scale, the only accepted screens the harness
holds are the first game's: 3.83 hues at the least, and a figure band of 12.1% at 1024 wide and 10.7% at 2560
(`yard/tools/art/check/references/four-dollars.json`, `accepted.screens`).

### The cast and the pictures

`art check final`: UNDECIDED (no part failed).

| Reading | Value | Verdict |
|---|---|---|
| Red plus orange, the cast's 16 pictures | 1.6% (the references 9.8%) | pass |
| Dominant hue of the cast | yellow 5.2% (lime 1.6%, orange 1.5%); no band over the references' mean plus 5 points | printed |
| Near-black, the cast | 22.4% (the references 32.2%) | printed |
| Chroma, the cast | 8.4 (the references 6.6 to 22.9) | inside the band, in its lower third |
| Strong colour, the cast | 9.6% | undecided: no floor until a style is picked |
| Busiest place's figure band | 13.9% (`bg.no_mans_land.trench`) | undecided: no line |
| Consistency | 15 figures, 0 faults; `char.brute.hit` in two pieces (the dropped fork), listed | pass |
| Likeness | 5 faces; the nearest pairs are the conscript and Scuff (0.356) and the brute and Velvet (0.342), listed for a reader; no face is found in the knight's helm or the Attendant's skull | listed |

Each picture (kind as the check reads it: figures inside their alpha, places cover-cropped to 1920 by 1080):

| Picture | Red + orange | Near-black | Dominant | Chroma | Strong colour | Edges |
|---|---|---|---|---|---|---|
| bg.deep_end.dome | 0.0% | 0.0% | azure | 33.6 | 95.4% | 6.1% / band 10.1% |
| bg.holy_ground.stair | 0.0% | 1.7% | azure | 28.7 | 91.1% | 8.8% / band 10.8% |
| bg.home.rail | 0.0% | 11.5% | azure | 22.8 | 50.8% | 5.6% / band 8.4% |
| bg.no_mans_land.trench | 0.0% | 0.0% | azure | 18.3 | 43.8% | 7.2% / band 13.9% |
| card.ollie | 0.0% | 1.3% | azure | 21.3 | 67.3% | 21.3% |
| card.rail_grind | 0.5% | 3.9% | azure | 22.0 | 60.1% | 24.8% |
| card.seven_twenty | 0.2% | 0.3% | azure | 23.8 | 72.3% | 21.4% |
| card.trench_air | 0.7% | 1.1% | yellow | 12.9 | 2.9% | 27.2% |
| char.attendant.attack | 0.0% | 55.3% | magenta | 10.0 | 4.9% | 36.7% |
| char.attendant.hit | 0.0% | 52.5% | magenta | 10.4 | 8.8% | 34.5% |
| char.attendant.idle | 0.0% | 54.5% | magenta | 9.5 | 4.6% | 40.0% |
| char.brute.attack | 0.1% | 12.3% | lime | 9.8 | 15.8% | 27.8% |
| char.brute.hit | 0.1% | 9.5% | yellow | 9.1 | 10.1% | 26.6% |
| char.brute.idle | 0.0% | 14.8% | lime | 9.9 | 14.8% | 24.9% |
| char.levy.idle | 0.0% | 16.3% | cyan | 4.2 | 0.0% | 20.9% |
| char.player.attack | 8.3% | 9.2% | yellow | 12.2 | 20.4% | 41.4% |
| char.player.hit | 2.3% | 9.3% | yellow | 11.9 | 20.9% | 39.4% |
| char.player.idle | 10.2% | 9.2% | yellow | 13.8 | 26.8% | 41.5% |
| char.unbending.attack | 0.0% | 18.3% | cyan | 3.4 | 0.5% | 40.7% |
| char.unbending.hit | 0.0% | 15.3% | azure | 3.3 | 0.4% | 39.6% |
| char.unbending.idle | 0.0% | 18.3% | cyan | 3.4 | 0.5% | 40.9% |
| char.villain.idle | 0.0% | 43.5% | azure | 5.4 | 0.0% | 31.1% |
| char.wheels.idle | 0.0% | 13.5% | yellow | 5.4 | 3.0% | 40.0% |
| panel.deep_end | 0.9% | 2.8% | azure | 15.6 | 29.8% | 31.0% |
| panel.intro_city | 0.0% | 0.4% | azure | 18.1 | 41.0% | 41.9% |
| relic.bearings | 0.0% | 10.3% | cyan | 3.0 | 0.1% | 14.9% |
| relic.old_trucks | 0.0% | 11.9% | yellow | 4.8 | 4.5% | 11.0% |
| relic.soft_wheels | 0.1% | 2.6% | yellow | 33.3 | 74.2% | 9.1% |
| sheet.player | 3.9% | 6.2% | yellow | 12.3 | 22.4% | - |

What the table says. The places carry the colour: 44% to 95% strong colour, chroma 18 to 34, all azure-led, no red or
orange. The figures carry their own colour against them, and most are muted: the knight (chroma 3.4), the conscript
(4.2), Velvet and Wheels (5.4) are the finish's grey, ivory and black; Scuff (12 to 14, yellow-led), the brutes (9 to
10, lime and yellow) and the soft wheels (33) are the strong colour. The Attendants' plum coats and Velvet's black
velvet are their figures' darkest mass (44% to 55% near-black), and still read on every ground (the outline column
below). The cast's chroma, 8.4, sits low in the band: the vibrancy here is the places' and the hero's.

### The screens

`art check screens`: screens and outline undecided (no line recorded); the four scene readings fail as read against no
line.

| Screen | Red + orange | Near-black | Leads | Chroma | Strong colour | Hues held | Figure band (above the feet + under them) | Figures, worst outline (median dE / share under 10) |
|---|---|---|---|---|---|---|---|---|
| `screens/1-Holy-Ground-fight.1024x768.png` | 0.1% | 3.6% | azure | 22.4 | 57.0% | 1.33 | 15.5% (9.6 + 5.9) | 3; 26.0 / 0.0% |
| `screens/1-Holy-Ground-fight.2560x1440.png` | 0.1% | 2.7% | azure | 21.8 | 51.7% | 1.25 | 12.6% (8.3 + 4.3) | 3; 25.7 / 1.1% |
| `screens/2-No-Mans-Land-fight.1024x768.png` | 0.1% | 3.7% | azure | 15.7 | 39.0% | 1.59 | 15.3% (10.1 + 5.1) | 2; 27.1 / 0.2% |
| `screens/2-No-Mans-Land-fight.2560x1440.png` | 0.1% | 2.2% | azure | 14.3 | 33.6% | 1.48 | 14.2% (10.2 + 4.0) | 2; 25.6 / 2.1% |
| `screens/3-Deep-End-fight.1024x768.png` | 0.1% | 4.3% | azure | 24.2 | 59.9% | 1.27 | 17.5% (12.4 + 5.2) | 3; 35.0 / 0.9% |
| `screens/3-Deep-End-fight.2560x1440.png` | 0.1% | 2.7% | azure | 22.1 | 55.2% | 1.19 | 15.7% (11.3 + 4.4) | 3; 34.4 / 0.7% |
| `screens/4-the-run.1024x768.png` | 0.0% | 1.9% | azure | 7.7 | 20.2% | 1.19 | 12.2% | - |
| `screens/4-the-run.2560x1440.png` | 0.0% | 0.3% | azure | 9.2 | 27.8% | 1.11 | 6.8% | - |
| `screens/5-the-home.1024x768.png` | 0.1% | 6.2% | azure | 20.0 | 43.3% | 1.10 | 11.0% (11.0 + 0.0) | 3; 21.5 / 11.0% |
| `screens/5-the-home.2560x1440.png` | 0.1% | 5.7% | azure | 19.8 | 40.0% | 1.08 | 8.7% (8.5 + 0.2) | 3; 21.2 / 12.5% |
| `scenes/1-intro-the-city.1024x768.png` | 0.0% | 0.0% | azure | 19.6 | 60.2% | 1.00 | 13.9% | - |
| `scenes/1-intro-the-city.2560x1440.png` | 0.0% | 0.3% | azure | 18.7 | 51.0% | 1.00 | 18.0% | - |
| `scenes/2-the-Deep-End.1024x768.png` | 1.2% | 3.7% | azure | 17.1 | 35.9% | 1.20 | 10.9% | - |
| `scenes/2-the-Deep-End.2560x1440.png` | 0.9% | 2.9% | azure | 16.9 | 35.2% | 1.17 | 15.5% | - |

What the table says.

- **Off orange and off black, everywhere.** 0.0% to 1.2% red plus orange and 0.0% to 6.2% near-black on every screen
  and scene. No screen is led by orange or by near-black.
- **Vivid places.** The fights hold chroma 14 to 24 and 34% to 60% strong colour; the Deep End is the most vivid, No
  Man's Land's white overcast the least.
- **No figure loses its outline.** The worst figure on any fight keeps a median difference of 25.6 at its edge with at
  most 2.1% of the edge under 10; the home's worst, Velvet's dark coat on the slate, 21.2 with 12.5% under 10.
- **One hue.** Azure leads every screen with 89% to 100% of its saturated pixels, so each holds 1.0 to 1.6 hues, against
  the first game's accepted 3.83. This is the direction itself, a cold haze over every place, and it is this
  treatment's largest cost: the second colours on a screen are the hero's lemon, each party's own colour and the
  interface's accents, and they are small.
- **Busier than the first game where the figures stand.** The fights' figure band is 15.3% to 17.5% at 1024 wide and
  12.6% to 15.7% at 2560, against 12.1% and 10.7%; about two thirds of it is the figures and the place above their
  feet (the knights' plates, the brutes' muscles, the stair's rails), a third the plates and the hand under them. The
  home and the run page sit at or under the first game's line (6.8% to 12.2%).

## 7. One face, one person

Scuff is painted from her sheet in every picture that shows her (the sheet is a reference of every pose, card and
story picture): the same round freckled face, plaster across the nose, blunt fringe, lemon coat with grey patches,
bone satchel with the zine, cut-off olive-grey trousers, pale high-tops, an ash-wood board on lemon wheels. Velvet's
long silver-white hair, young face and heavy-lidded eyes, and his velvet worn violet at the elbows, cuffs and
shoulders, carry from his figure to the Deep End's panel, where he stands beside her at the coping. Each enemy's attack
and hit carry its idle as a reference, and each reads as the same figure (section 3). The art check's likeness reading
is in section 6.

## 8. The pose plan

`poses.json` (in the finals' schema: `painted`, `roles`, `enemies`, `code`) plans motion from the start:

| Pose | Painted or code | What it is |
|---|---|---|
| Idle | painted | Scuff rolls in place, back foot on the tail; in code `roll` drifts her board a few pixels and turns its wheels. A foe stands in its trope's stance; `bob` is a slow breath |
| Attack | painted at its contact frame | the moment the blow lands: Scuff's board kicked into the foe, the stone hammer on the ground, the fork at full reach, the broom at the end of its sweep. In code `anticipate` (the idle drawn back), `lunge` (a slide toward the target), the contact held 90 ms, then back |
| Hit | painted | thrown back, guarding; in code `knock` and `shake` |
| Recover | code | `recover` eases the hit back to the idle over 220 ms; no frame is painted |
| Defeat | painted at the full count | the knight kneels still upright; the brute sits in the mud; the Attendant folds up neatly and lies straight; Scuff bails off her board. In code `fall` drops and fades into the place's haze. Not painted in this draft |
| A boss's second contact | painted | `roles.boss: ["contact"]`: the Pay Wagon's cannon at the recoil, the Cook's cleaver at the cut, the lord's gloved hand as the floor heaves |

This keeps the fan film's own quality that a still cannot (research Q-style-1): its weight is in the contact frame
and the slow knight; its silence is the knight's stand-still and Velvet's hover, which make no sound.

## 9. What belongs to others, and how every prompt keeps off it

A kind of look is anyone's; one game's creatures, characters, textures, interface and names are not. The rows are the
research's (`docs/yard/only-skating/research/belongs/`); the right-hand column is what this draft's prompts and parts
do about each. The finish is the owner's ask (LN267); the setting the theme sends up is held off by LN266, LN274 and
LN281.

| Belongs to | What is its own (row) | What this draft does instead |
|---|---|---|
| Astartes (the fan film) | its armoured squad, its ship, its chapter, its shots, its story, its title (style-1, style-2) | only the finish: weight, a cold observing eye, haze-lit light, on the game's own figures. No prompt names it |
| Warhammer 40,000 | the armoured knight as that game draws him: rounded shoulder guards with a badge, an eagle across the chest, wax seals, a backpack, the boxy rifle (grimdark-9, grimdark-11, LN281) | the Unbending: an arched-door helm with one straight slit, flat angular shoulder lames lying close, a plain charcoal tabard with no emblem, a stone-headed hammer, nothing on the back, no gun; NEVER bars badges, eagles, skulls as ornament and heraldry |
| Warhammer 40,000 | its conscript's regiment patterns (grimdark-12 to grimdark-14) | the Levy: an oversized olive greatcoat, a mismatched dented helmet, a long thin rifle, a flat empty sack, a gaunt face plainly seen, no gas mask over it, no insignia |
| Warhammer 40,000 | its machine priest's cog-and-skull, its warrior nun's helm crest, its commissar's death's-head cap, the skull as the empire's ornament, the two-headed eagle (grimdark-16, -18, -20, -36, -37) | none drawn; the zine's party faces are the story's own cues: a hood with a wheel, a tall starched headdress, a peaked cap with no badge |
| Warhammer 40,000 | the green fungal brute with clan glyphs, teeth-money and red paint, its accent (xenos-1, xenos-13) | the Greedyguts: a hunched giant with knee-long arms, a tusked underbite, a canvas bib with a napkin, rope-strapped grey scrap, a three-pronged fork; "no tattoos, no painted marks, no fungus, no clan signs, no war paint" |
| Warhammer 40,000; The Terminator; Doctor Who | the metal dead with ankhs, green light and pyramids; the chrome T-800 skull; the Cybermen (xenos-29, xenos-66, xenos-87) | the Attendants: tall thin tarnished-silver skeletons of their own skull, in plum velvet museum guards' coats and caps with white gloves and a broom; "no ankh, no staff, no green light, no glowing lines in the metal" |
| Warhammer 40,000 | its dark gods' star, marks and colours (chaos-38 to chaos-64) | the gods have no colour or sign: their price is a crack of dark light, drawn in code |
| Warhammer 40,000 (xenos-40) | a dark-elf gang on bladed trophy boards | Velvet's board is an old, beautifully kept wooden deck that hovers a finger's width up; no blades, no chains |
| Dead Space, HELLDIVERS 2 (look-1, look-4) | health on a suit's spine of lights; caped visored divers | health is the shell's plate under the feet; nobody wears a cape or visor |
| Skate Story, Rollerdrome, Bomb Rush Cyberfunk, Jet Set Radio (look-17 to look-22) | a glass skater under a red moon; a skater shooting in arenas; cel-shaded graffiti crews and a trick-combo count | a painted girl on a wooden board in a cold far future; no graffiti crew, no combo counter, no guns on the hero |
| Slay the Spire (look-23) | its painted figures, its banner card frame and round cost gem | the shell's plates and hand; a flat slate card with notches for rarity and its cost on a skate wheel; the kind's layout (hero left, foes right, hand below) is anyone's |
| 2000 AD, Blade Runner, Aliens, Saving Private Ryan (style-6, -8, -10, -15) | their designs, cities, marines and staging | only cinema's common tools: backlight, smoke, shafts of light, a cool grade |

## 10. The research's questions for T6, answered

| Question | Answer here |
|---|---|
| Q-look-1 (LN267): the fan film's weight and light without orange on black? | a cold haze lit from behind, a hard white-cyan rim on every figure, sparks the only warm points (section 1); the measures in section 6 |
| Q-look-3 (LN258): where does the skater ride? | in the story's own places, each a skating ground: the city's stairs and rails, the trenches as half-pipes, the dome's kept plazas and pools |
| Q-look-4 (LN269, LN273): how is each party told at a glance on one direction's ground? | by silhouette first (a pillar of a knight, a hunched giant, a thin skeleton in a long coat), then by its own colour, never the light's: ivory, moss, plum, olive |
| Q-look-5 (L57): vivid inside the references' band? | the cast's chroma and strong colour are in section 6; the colour comes from the figures' own hues and the coloured practical light, not from saturating the haze |
| Q-look-6 (L57): graffiti, tracery and hatching out of the figure band? | the near ground is drawn in code as a few large slabs or seams in low contrast; tracery stays in the far distance, softened by haze; no graffiti anywhere |
| Q-look-7 (B5.25-kind): a fight that reads as skating? | Scuff stands on her board in every picture; her attack is an ollie kicked into the foe; energy is a wheel and End turn a deck; cards are tricks; the run is a skate zine |
| Q-style-1: which parts of the finish a still carries? | weight in pose and mass, a hard backlight through haze, a cool grade with one coloured practical light an act; the silence and motion go to the pose plan (section 8) |
| Q-style-3: vivid, calm and off orange on black? | coloured practical light through haze, and each party's own colour against it |
| Q-style-6: a trope known at a glance in the finish? | as a backlit silhouette in haze: the knights read as pillars, the brutes as a hunched mass, the Attendants as thin vertical lines |

## 11. What it costs, and what the image tool did badly

**This draft.** 33 generations for 29 kept pictures: 3 probes, 16 in batch a, 11 in batch b, 2 in batch c and 1 in
batch d. Each took 35 to 85 s of the tool's time (56 s on average, 31 minutes in all) and 53 to 108 s of wall time,
three at once, so about 20 s of tool time a picture when the tool is free. The drafts shared the tool on the machine's
image lock, and most of this seat's wall time was spent queued behind the other seats' batches (about 12 minutes
before batch a). The 4 not kept are in `rejected/`. On disk: 56 MB of raw pictures and their provenance (about 2 MB a
picture), 31 MB of mattes, 36 MB of finals, 29 MB of screens and scenes.

**The full count, estimated from the story.** The hero 5 (a sheet and four poses); Velvet 4 (a sheet, his figure, his
fall and his drift out); about 8 people who talk (Wheels, Nibs, the sergeant, the lord, the Colonel, the Cook, an
Attendant, the gods' shapes); 3 bosses at 5 (four poses and a contact) 15; about 18 foe designs across the 15 parties
at 4 poses 72; about 75 card pictures (T4's pool); about 25 board parts; about 24 places (a ground for each act's spot
kinds, three homes, three boss grounds); about 27 story pictures (the intro's three, the call, the seams, each act's
midpoint and late scene, the ending's five, the three losses); about 10 sheets. About 265 pictures; with one redo in
eight, as here (4 of 33), about 300 generations: about 1.6 hours of the tool's time with the tool to itself, and about 0.6 GB of
raw pictures beside their mattes and finals. Nothing in this treatment is built, so every picture spends from the
image plan.

**What the tool did badly.**

| What | How it showed | What fixed it |
|---|---|---|
| Everyone on a board | the Levy's conscript came standing on a skateboard: batch a's figure block said "and the skateboard under them when there is one", and the setting line names a skateboarder | the board named only in the skaters' own blocks; every other figure says "It stands on its own feet on the ground: no skateboard, no wheels"; the conscript redone |
| Named colours drift warm in shade | "bright lemon yellow" came out mustard in the folds of the hero's idle and hit: 20% and 14% of their pixels in the orange band, against the sheet's 4%; repainted with the coat's colour held, the hit came to 2%, the idle only to 14%, its grime still brown | two lines in the SCUFF block: "a clean lemon yellow with a slight cool green cast, never mustard, ochre, gold or orange, even in its folds and shadows, which are olive-grey, never brown", then "its wear is grey dust and grey patches, never brown stains or grime"; the third idle is yellow-led (16% yellow, 10% orange; about a quarter of the orange is her hair and face, the rest her arms and the coat's deepest shade) |
| Dark clothes read near black | the Attendants' plum velvet coats and Velvet's black velvet: 53% to 55% and 44% of their pixels near black, each figure's darkest mass | kept: both still read by a lit silhouette (the outline reading in section 6 holds at 21 and up); the cast as a whole is 22% near black against the references' 32% |
| A cloudless sky with clouds | the Deep End's panel painted soft clouds in the dome's noon; the story says cloudless | left; named here for the story pictures' briefs at the full count |
| "720" as text | the prompts ban text, so the pool's wall carries a faded painted spiral, not the number | kept: the number is the zine's and the card's to write, in code |
| The finish's grime browns everything | the FINISH block's "grime" turned the hero's coat brown in its stains (above) | named per figure where its own colour must hold; at the full count the hero's and the brutes' blocks keep the grey-wear line |
| A pull to cinema's orange | none: with the light blocks the places measure 0% red plus orange and the sparks stay white-yellow points | the FINISH block bans orange, gold, brass, copper, rust and warm brown, and names sparks as the smallest hot thing |

## 12. The owner's rows and the lines this stage carries

| Row | How this draft holds it |
|---|---|
| `L13-style` | the style exists as one whole treatment before the mechanic (T3) |
| `L57` | composed screens at both sizes for the judges to set side by side; the colour is vivid in the places (screens' chroma and strong colour in section 6) and the ground is kept quiet (figure band in section 6) |
| `L58` | the light is blue and azure, and no figure wears blue (section 1); the places match real works of the finish's light (research direction A); the cast's hue spread is in section 6 |
| `L61` | energy as a skate wheel with its word, End turn as a deck with its words, a card's cost on a wheel; panels flat (section 4) |
| `P13` | every picture through `yard/tools/art/codex_image.py`, mattes by its `matte`, measures by `pnpm yard art check` and its `measure.py` and `screen.py`, paths by `paths.py`; the compose scripts only lay out finished pictures and draw the parts the brief puts in code |
| `P17` | the report ends with what was done and what is open |
| `B5.27-run-page` | the run page is the zine's double page: the way taken, the ways open, the ways shut, every stop by its kind, the boss, where she is (section 5) |
| `B5.25-kind` | a skater on a board in every picture, tricks as cards, the run a skate zine, the controls a wheel and a deck |
| `B5.26-send-up` | nothing of any work's names, designs or layout; the list in section 9 |
| `LN258` | a gothic far future at war, and she skates in every picture |
| `LN266`, `LN274`, `LN281` | the knights are on the intro's first picture, in a design of the game's own with none of the cues LN281 names; every party is its trope by silhouette and its own colour, no faction taken (section 9) |
| `LN267` | the finish: weight, grit and cinematic light on the game's own designs (sections 1 and 2) |
| `LN269`, `LN273` | the armoured knights, the conscripts, the skeletal metal undead and the green brutes are each drawn and told at a glance; the dark gods are their price, a crack of dark light |
| `LN271`, `LN272` | the eighties candidate is another seat's direction (research direction B); this seat takes the finish |

