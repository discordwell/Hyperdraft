# Only Skating, style treatment draft-1: Iron Haze

Stage T6 (style), round 3, the draft `draft-1`, 2026-12-19. This round answers the owner's send-back of the look:
"make the graphics grimdark" (LN518), "it should evoke 40k more directly" (LN519), and that the skeletal metal
undead "look like they're wielding fucking plungers" (LN520). By LN526 a treatment this round is code: a three.js scene that a Codex agent wrote
from this seat's brief, rendered in headless Chromium with software GL and measured on its renders. No image tool was
used, and no texture, model, font or picture file was downloaded or copied.

| What | Where (from the lane's root) |
|---|---|
| The look's code, to be committed | `yard/games/only-skating/look/draft-1/` |
| Its renderer (the seat's lever) | `yard/games/only-skating/look/draft-1/render.ts` |
| Its pose plan, as data | `yard/games/only-skating/look/draft-1/poses.json` |
| The renders, on disk and not committed | `art-runs/yard-only-skating/style/draft-1/r3/` |
| This document | `docs/yard/only-skating/style/draft-1.md` |

Round 1's `draft-1` pictures stay tracked in `art-runs/yard-only-skating/style/draft-1/`. This round's renders sit in
`r3/` under it, so the two are never read as one batch, and a `.gitignore` there keeps the renders out of a commit
(LN526 point 4).

## 1. In one line

A cold, grounded war-film finish in three dimensions: colossal black gothic city, mud front and black-ribbed dome,
lit **from behind** through azure-slate haze, with heavy weathered figures known by silhouette, small hard warm points
only, and one hazard-yellow skater rolling through it.

## 2. The direction

- **The seat's direction is the research's A, the cold haze lit from behind** (`docs/yard/only-skating/research/look.md`
  section 7; the fan film's finish, LN267), made grimdark (LN518, LN519). Its dominant hue is **azure** (the haze and
  the painted noon, 200 to 220 degrees) and its light is **hard backlight through haze**, low and cold in front.
- **Why it answers the owner.** The research found that the finish's games are orange on black and that cold light
  keeps the grit and drops the orange (look.md findings 1 and 2, section 5). Grimdark here is value and mass: fights
  read 29 to 33 in lightness with coloured darks, never black-led, and the warm light is candles and furnace mouths
  the size of a fingernail.
- **Kept off the yard's other looks.** Delve owns blue and violet; the haze is held in azure, not blue. Measured on
  the kept casts (section 9), this look's hue sits further from every other yard look than delve's sits from the
  Beast's.

## 3. The style paragraph (the brief's core block)

A cold, grounded, cinematic world rendered in 3D. Colossal gothic architecture of black stone, iron and soot recedes
into a lit blue haze; everything is old, scarred, wet and heavy. The key light is hard and comes from behind and above
the figures: cold blue-white searchlights cutting shafts through smoke, so every figure reads as a heavy dark
silhouette edged with a bright cold rim, and faces catch a small cold eye-light. The air between near and far is
thick, coloured haze, never empty black. Warm light exists only as small hard points: candles in high windows, a
furnace mouth, sparks; it never washes a surface. The grade is desaturated and cold with a blue cast and rich darks,
like a war film shot through smoke, but the darks are coloured (deep slate), so the picture reads dark without going
black. Figures are massive and weighty, built from heavy chamfered forms, read first by silhouette. Scale is the
menace: the buildings, the knights and the brutes dwarf the small skater, and she rolls through it anyway.

**Light rules.** (1) Every screen has a backlight and a rim on every figure from it; a figure never sits dark on a dark
ground. (2) Fill from the front is low and cold; contact shadows under feet. (3) Exponential haze in the place's air
colour, searchlight shafts as soft cones. (4) Warm points tiny, hue 30 to 45 degrees, never a glow over a wall or a
figure. (5) Post: bloom on the lights only, grain, a vignette, a cold grade.

**Colour anchors** (sRGB).

| Part | Colour | Note |
|---|---|---|
| Lit haze, Act 1 | `#44597a` to `#7d93b3` | azure, real chroma: where a screen's colour lives |
| Deep air, far stone | `#263449` to `#2b3a52` | dark and coloured, above near-black |
| Black stone, wet slate | `#1d232d` to `#3a4352` | wet sheen catches the cold light |
| Cold light | `#dce6f2`, `#eaf4ff` | searchlights, rims, eye-lights, the Attendants' blades |
| Act 2 sky lit by flares | `#5d6670` to `#9aa4ad` | cold grey |
| Act 2 mud, wire, concrete, old bone | `#3a3a34`, `#4a4a44`, `#8d8a80`, `#b9b3a3` | low chroma; rust stays desaturated |
| Act 2 furnace points | core `#ffd27a`, edge `#ff8a3a` | tiny, few, far |
| Act 3 painted noon | `#3f7fc2` to `#6fa3d8` | even, cold, shadowless: the only blue sky left |
| Act 3 ribs, plinth undersides | `#161a20` to `#232a33` | black metal |
| Act 3 pale concrete, old tiles | `#a9a9a2`, `#b9c9c8` | worn |
| The gods' light | heart `#07050b`, edge `#8b4dff` to `#c49bff` | a crack, black at its heart and violet at its edges, in every act |
| Scuff's parka | hazard yellow `#c9c23a`, dirty and darker in folds | the one bright cloth: she is found at a glance |
| The Greedyguts' skin | olive green, darker and mottled | the loudest colour of Act 2 |
| Velvet's coat | black velvet with a wine-violet sheen | the bible's "long black velvet coat" |

No hue carries both the light and the clothes (L58): the light is cold azure-white, so no figure wears a strong blue;
the one strong cloth is Scuff's yellow; violet is the gods' light alone.

## 4. The places: ground, dark and light

Each place's colour comes from the story's own ground and light (story synthesis 5.2 and section 12), from sky, fog,
mud and stone. The band where figures stand (rows 430 to 880 of a 1080 frame) is kept calm; the busy detail lives
above it and in the far haze.

| Place | Ground | Its dark | Its light | Sky, fog, stone |
|---|---|---|---|---|
| Act 1, Holy Ground (`bg.city.stair`) | a landing of the mile-long stair: black marble and wet slate, worn and cracked, shallow puddles | the stone between lamps, the undersides of buttresses, the far city in haze | searchlights crossing in smoke from behind; candles in high windows; far gun flashes cold white on the cloud | azure-slate haze; spires, flying buttresses, bell towers and smokestacks; pipes and cables up the buttresses; loudspeaker horns on poles; torn plain banners; cowled armoured saints with swords; the Unbending in a row on the wall |
| Act 2, No Man's Land (`bg.front.trench`) | grey mud and broken duckboards, puddles mirroring the flares; old bone in the mud | the trench walls, the wreck's belly | hanging flares turning a low overcast white; the brutes' camp furnace mouths, small and far | a cold grey sky, wire on stakes, a generic boxy wreck, the broken end of a flyover in the air |
| Act 3, The Deep End (`bg.dome.pool`) | the drained pool's pale concrete and old tiles, "720" faded up its far wall | under the plinths, where Attendants stand at rest | a painted, even azure noon between black ribs; the Attendants' blades lit cold white in the dark | black metal ribs, plinths behind dark ropes on tarnished brass posts |
| Home, Act 1 (`bg.home.rail`) | under the oldest rail, beneath a viaduct arch | the arch | candles in a niche; the haze of the city through the arch | a sleeping bag, a blot of ink with DON'T over it |

## 5. The cast (one face, one person; weapons read as weapons)

Every figure is built in code from heavy procedural forms (lathe, extrude, chamfered boxes, tubes) on a joint rig, so
a pose is data. Materials are procedural: creases, stains, pitting, edge wear, a wet sheen where the light grazes,
grime toward the feet.

| Figure | Trope | The design (this game's own) | What it holds |
|---|---|---|---|
| **Scuff** (hero) | the kid skater | small; a messy dark mop with a fringe; a worn hazard-yellow patched parka; dark trousers torn at the knee; scabbed elbows; a bag across her back | her board, always |
| **Velvet** (villain) | the dark gods' salesman | tall and thin; long pale hair; a gaunt pale face with a thin smile; a long black velvet coat with a wine sheen; his board a hand's breadth above whatever is under it, a crack of the gods' light beneath | his board |
| **Wheels** (bystander) | the old trader | old, sharp; a grey-green work coat; steel leg struts on skate wheels; her cart of boards | the cart's handle |
| **The Levy** | the empire's conscript infantry | thin young conscripts, hollow-cheeked; long greatcoats in muddy olive-drab caked at the hem; mismatched steel helmets; webbing; an empty hessian sack | a long bolt-action rifle with a long bayonet |
| **The Unbending** | the armoured knights of a fanatic empire | three and a half metres, as broad as pillars; plate in thick angular lames like cut stone; a deep gorget; a tall smooth helm shaped like a church bell; a long sooted ash-white tabard and a chain | a war hammer with a banded haft and a cast bell-shaped head, flat face and back spike |
| **The Attendants** | the skeletal metal undead | tall skeletons of dark ancient metal in long charcoal museum guards' coats; deep sockets with a cold pinprick, never green | a long dark-metal staff ending in a long curved blade, its core a slit lit cold white |
| **Lord Alabaster** | their keeper, Act 3's boss | a very tall, thin skeleton of dark ancient metal in a black frock coat, white gloves, a lens on a chain | nothing: his gloved hands |
| **The Greedyguts** | the green brutes | huge and wide, grimy mottled green skin, scars, a heavy jaw of blunt teeth, small deep-set eyes, riveted scrap plates strapped on, a filthy bib | a cleaver as big as a door; a meat hook |
| **The Bailiff** | the daemon collector | taller and hunched, digitigrade legs on hooves, a long tail, heavy curving horns, a long black coat, the gods' violet-edged cracks in its hide | two long hooked blades |

**The owner's plungers (LN520, LN524).** The Attendants' weapon is a glaive: a long haft and a long, narrow, curved
blade with an edge, a point and a lit core, read from its silhouette at 1024 wide. Their intent token on screen is the
blade. Nothing anyone holds has a cup, a pad or a brush at its end. The brutes carry a cleaver and a hook, never a fork
or a shovel; the Levy's bayonets are longer than a forearm; the knights' hammer has a striking face and a spike.

**The parties' bulk and the barred cues (LN553).** The knights' weight comes from height, breadth and stacked plate,
not from any barred cue (section 7). Not drawn this round but held for whoever draws them: the Wrights' robes are
soot-grey canvas over iron with verdigris at the seams (never rust-red, never tendrils, no cog sigil), and the
Huntsman's trophies are wheels, boards and helmet badges on his belt (no skulls, no film hunter's mask).

## 6. Drawn in three dimensions, and drawn as canvas or SVG

- **Three dimensions (three.js 0.180.0, the shell's):** every figure and its weapon, every place, the ground, the
  haze, the shafts, the rain, the card pictures (Scuff posed in a slice of a place) and the two scenes.
- **Canvas and SVG over the canvas:** the run bar, the plates (health, Block's shield, statuses), the intents (a
  symbol and a number), the hand (iron-grey frames on bone paper, cost, name, kind, a rarity mark of one to three
  diamonds, one line of rule), Energy as a scarred skate wheel in an iron hub, End turn as a kicktail-shaped iron
  plate with a hazard-yellow stencil, the piles, the home's caption and Continue, the relics and the gift, and the
  whole run page. Panels are flat (L61).
- **Type:** the yard's own League Gothic, Courier Prime and Source Serif 4 from the client's packages.

## 7. What belongs to others, and is never drawn

From the research's belongs lists (`docs/yard/only-skating/research/belongs/`) and the maintainer's rows. Every model
and the brief are held to this list.

| Row | What belongs to another | What this look does instead |
|---|---|---|
| grimdark-1, -2, LN266, LN274 | the wargame's names, insignia, emblems, heraldry, models and character designs | the tropes only, each in a design of the game's own |
| grimdark-11, LN281 | the armoured knight as the wargame draws him: rounded shoulder domes with badges, backpack power unit, eagle or winged skull on the chest, chapter numerals, grilled or beaked helm, boxy rifle, wax seals | angular stacked plate, a smooth bell helm, a bell hammer, an ash tabard |
| grimdark-14 | the conscript regiments' own patterns (a full-face mask with a spiked helmet and trench coat together) | mismatched steel helmets, greatcoats, a cloth over the mouth, bolt-action rifles |
| grimdark-16 | the death's-head cap badge | (the Provosts are not drawn this round) |
| grimdark-18 | the cog-and-skull sigil, rust-red robes with tendrils | soot-grey canvas robes for the Wrights |
| grimdark-37 | skulls hung on everything as the empire's ornament | no skull ornament; old bone only in the front's mud |
| grimdark-39 | banners from a walking building's waist, giant purity seals | torn plain banners on buttresses, no seals anywhere |
| xenos-13, xenos-62 | the wargame's fungal brute with glyphs, red paint and its accent; another game's clan orc | a green brute of blunt teeth and scrap plate, no tusks, paint or glyphs |
| xenos-22, xenos-73 | the collector as the wargame draws him, his staff | a thin metal skeleton in a frock coat with a lens, nothing in his hand |
| xenos-29, xenos-66 | green-lit metal dead with their weapons and Egyptian tomb dress; the film robot's chrome skull | dark ancient metal in museum coats, cold white light, no ankh or pyramid |
| xenos-40 | a dark-elf gang on bladed trophy boards | Velvet's plain old wooden board, hovering |
| xenos-44, xenos-89 | holo-suit harlequins; the film hunter and his skull trophies | (not drawn this round; held for the Mummers and the Huntsman) |
| the dark gods' rows 27, 60 to 64 | the eight-arrow star, the gods' marks and colours, the turned knight with trophies, the greater and lesser daemon designs | a crack of dark light with violet edges; a Bailiff of horns, hooves and a tail in a long coat |
| look-1, -4, -5, -12, -24 | a spine of health lights; caped visored troopers; an olive armoured slayer; acid-yellow-and-black page design; another deckbuilder's painted figures and fight screen | plates under the feet; the kind's hand and intents in this game's iron and bone |
| style-1, style-2 | the fan film's title, armour, squad, ship, shots and story | its weight, its cold observing eye and haze-lit light on this game's figures |

## 8. The pose plan

`yard/games/only-skating/look/draft-1/poses.json` holds every pose of every figure as data (joint rotations, the hip,
the spine, the deck), the same data the code draws from. Every figure has **idle, attack with its contact frame, hit,
recover and defeat**. Scuff also has **roll, pop, spin, grab, grind and land**, so a played trick's kind has a pose
(LN331: a pose beat on the acting figure before an attack beat). Her contact frame is the trick landing home; a foe's
is the blade, hammer, cleaver or bayonet at full reach. The board stays under her feet or in her hand in every pose.

## 9. The measures

All by the art check (`pnpm yard art check`, against `docs/yard/only-skating/style/references.json`) on the final
renders, 67 pictures. The render folder holds the pictures and `screens/` the screens and scenes, so the check runs
twice: `--parts hue,vibrancy,busyness,consistency,weather,likeness` on the folder, `--parts screens,scenes,outline` on
`screens/`. Both pass. Lightness and near-black are the check's own `measure.py`, read per picture.

**The cast** (31 figures in their poses, alone on no ground).

| Reading | Value | Held to |
|---|---|---|
| Red plus orange | 0.6% | at most the references' 9.8%: pass |
| Dominant hue | yellow 6.9% (Scuff's parka), then azure 5.9% (the cold rims and steel) | printed; not orange |
| Chroma | 13.5 alone; 14.5 read with the kept cast | 6.6 to 22.9: pass |
| Strong colour | 14.9% alone; 16.1% read with the kept cast | the floor 12.2%: pass |
| Near-black | 40.1% | printed, deciding nothing; the references hold 32.2% (open, section 13) |
| Consistency | 31 figures, 0 faults | pass |
| Likeness | 3 faces found; Scuff and Velvet 0.387, two people | listed |

**The places alone.** Busiest figure band 3.1% (`bg.city.stair`), line 6.6%: pass. Lightness 26 to 31, near-black 3%
to 6%, azure leading each.

**The screens and scenes.** Every screen holds its hues, stays under its width's busy line and over the strong-colour
floor; every scene holds its hues and its busy line; 24 masked figures keep their outline, the weakest at a median of
24.5 with 10.3% of its edge under 10 (lines 23.7 and 17.5%).

| Screen | Size | Hues (line 3.83) | Figure band (line) | Strong | Lightness | Near-black | Leading strong hues |
|---|---|---|---|---|---|---|---|
| 1, Holy Ground fight | 1024x768 | 4.83 | 7.1% (12.1%) | 8.0% | 32.4 | 27.5% | azure, yellow, cyan |
| | 2560x1440 | 4.43 | 7.8% (10.7%) | 6.4% | 29.6 | 24.6% | azure, yellow, cyan |
| 2, No Man's Land fight | 1024x768 | 4.75 | 7.5% | 8.3% | 33.1 | 24.7% | azure, yellow, cyan |
| | 2560x1440 | 4.25 | 8.2% | 6.4% | 30.1 | 29.0% | azure, yellow, cyan |
| 3, The Deep End fight | 1024x768 | 4.23 | 6.3% | 10.0% | 30.5 | 23.3% | azure, yellow, cyan |
| | 2560x1440 | 4.05 | 8.5% | 7.0% | 29.9 | 21.1% | azure, yellow, cyan |
| 4, the run | 1024x768 | 4.87 | 10.1% | 5.5% | 33.0 | 25.3% | azure, orange, rose |
| | 2560x1440 | 4.20 | 8.8% | 5.4% | 32.2 | 21.9% | azure, rose, orange |
| 5, the home | 1024x768 | 4.21 | 8.3% | 7.7% | 29.2 | 27.2% | azure, magenta, emerald |
| | 2560x1440 | 4.00 | 6.3% | 6.0% | 27.1 | 28.3% | azure, magenta, emerald |
| Scene, the intro's city | 1024 / 2560 | 2.11 / 2.46 (line 2.02) | 15.5% / 15.7% (22.2% / 27.8%) | 6.5% / 7.1% | 31.9 / 30.4 | 9.6% | azure, cyan |
| Scene, the Lift | 1024 / 2560 | 2.12 / 2.70 | 5.7% / 6.7% | 5.9% / 5.6% | 31.5 / 29.8 | 17.0% | azure, cyan |

No screen is led by orange: azure leads every one. The run page's orange and rose are its red marks and the gods'
blots; the home's magenta is Velvet's coat.

**Against the yard's other looks (LN526 point 5).** No tool reads this yet (ask `T6-look-near`, filed by another seat).
Measured here with the art check's `measure.py` on each kept cast: delve's `voxel` (100), the Beast's `gloss` (41), the
first game's `B` (202), this game's `hot-rose` (18), pulled read-only from the art store, against this draft's 31.

| L1 distance of hue alone (each band's share of the strong pixels; 0 the same, 2 no hue shared) | delve | beast | noir B | hot-rose |
|---|---|---|---|---|
| delve | | **1.170** (the line) | 1.539 | 1.587 |
| Iron Haze | 1.647 | 1.506 | 1.602 | 1.835 |

On hue this look is further from every kept look than delve is from the Beast's. On the whole composition (the twelve
bands with near-black, near-white, neutral and muted) it reads 0.645 from noir's B and 0.828 from the Beast's, under
delve to the Beast's 1.238; but that measure puts the Beast's and noir's own kept looks 0.819 apart, so it cannot be
the line's measure, and it is printed, not held. Lightness and chroma: Iron Haze's cast 28.4 and 13.5, delve's 45.9 and
34.3, the Beast's 55.2 and 16.6, noir's B 38.2 and 20.6.

## 10. The rounds with Codex

Codex (`gpt-6.3-astra`, reasoning `xhigh`, the model LN526 names, which the route served) worked in its
workspace-write sandbox on one thread, resumed for each round. Its sandbox cannot start Chromium, so the seat ran a
small service outside it that takes a request file in the render folder and runs the pinned `render.ts` (refusing a
changed one) or the art check. Codex opened its own renders throughout; the seat opened every final picture of each
round and sent back what it saw.

| Round | Wall time | Tokens (input, of it cached, output) | Sent back after it |
|---|---|---|---|
| 1 | 31 min | 15.5M, 15.0M, 62k | 19 faults: pale fog (fights at lightness 38 to 42), plush felt cloth, big heads and mitten hands, the knights as tyre stacks with a horn for a hammer, cartoon skulls, Act 2 led by orange (a quarter of its strong pixels), a red End turn, no mask on the run page |
| 2 | 24 min | 26.2M, 25.6M, 101k | 9 faults: a sticker outline round every figure, Velvet's block of hair and his seat in the air, hard white beam planes over Act 1 and a dim wall of boxes for a city, rain over the UI, goggle eyes, tyre bands on the brutes, Scuff's face lost under her hair, the run page lighter than every fight, a red Continue |
| 3 | 21 min | 38.4M, 37.3M, 130k | none: three rounds at most (LN526) |

What each round fixed, in the renders: round 2 took the fights to lightness 29 to 33 with coloured darks, rebuilt the
knights in stone-cut plate with bell helms and a cast bell hammer, put the Levy in mud-caked olive, gave the Bailiff
its own hunched hooved mass, Velvet the bible's black velvet coat, Act 1 its factory-cathedral skyline and Act 2 grey
mud. Round 3 replaced the outline with a rim from the backlight, gave Velvet long pale hair and a face and sat him on
the rail, softened the shafts, raised the colossal knights on the wall, moved the rain under the UI, sank the skulls'
sockets, dimmed the run page under one lamp, and made Continue the iron kicktail.

## 11. What it costs at the full count, and what the tools did badly

**This round:** 9 figure rigs in 57 poses, 4 places, 4 card pictures, 4 things, the UI, 10 screens, 8 masks and 4
scenes: 76 minutes of one Codex agent over three rounds, and 31.7 seconds to render all 67 pictures in software GL
(1.2 seconds a 2560 screen). Nothing is spent from the image plan.

**At the full count** (the art check's coverage lists 185 keys: 27 enemies in 87 poses, 9 people, 33 cards, 12
relics, 44 places): 21 more enemy rigs and 6 more people at the rate of round 1 (about 3 to 5 minutes of agent time a
rig, posed from the same joint rig); the 44 places are spots of the three acts' sets dressed again (a stair, a rail,
ledges, a bowl, a ramp, a gap, a floor in each act); 29 more card pictures are a pose in a slice of a place, nearly free
once the poses exist; 8 more relics are canvas drawings. About two to four more rounds of 30 minutes, one to two hours
of agent time, and about three minutes of rendering for every picture and screen. A changed pose or light is a
re-render, never a repaint.

**What the tools did badly.**
- Codex's sandbox cannot start Chromium (Playwright's Chromium aborts under it), and the art tools have no route that
  renders a code-drawn look: each seat builds its own (ask `T6-sandbox-render`).
- The shared browser slot (one for the machine) held Codex's renders while other seats rendered.
- `pnpm yard art check` on a render folder does not read its `screens/` and `scenes/`; read together with `--parts`,
  each batch fails on the parts that read nothing, so it takes two calls. Without `--parts`, coverage fails 134 of 185
  keys for a style batch that was never meant to cover the game.
- The likeness finder sees no face on 6 of 9 procedural figures (metal skulls, bell helms, brutes, Wheels).
- Codex built every face and hair from faceted primitives: at a close crop they read low-poly; grime on Scuff's parka
  came out as a mottle that reads near camouflage; the brutes keep a soft, rounded mass.

## 12. The owner's rows

| Row | Verdict | How |
|---|---|---|
| `L13-style` | answered | A complete candidate exists before the mechanic goes round again |
| `L57` | answered | Composed screens at both sizes, each fight with figures, plates, intents and a hand; vibrancy and busy lines pass |
| `L58` | answered | Red plus orange 0.6% against 9.8%; the light is cold azure-white, the one strong cloth yellow, violet the gods' light alone |
| `L61` | answered | Energy is a scarred skate wheel in an iron hub, End turn a kicktail iron plate stencilled in yellow; panels flat |
| `P13` | answered, read with LN526 | No image tool and no new picture pipeline: the look is code, measured by `yard/tools/art/check`; the treatment's script renders it as LN526 asks |
| `P17` | answered | The report ends with what was done and what is open |
| `B5.27-run-page` | answered | The zine's double page under one lamp: the city drawn across the top, her pen line behind her, dotted roads ahead, a scribbled road, a lifted spot as a hole with a chain, her own drawing where she is, the key in plain words |
| `B5.25-kind` | answered | A deckbuilder's fight (hand, intents, energy, plates), a skater on her board in every picture and a pose for every kind of trick, in a grim dark far future |
| `B5.26-send-up` | answered | No real name, face, logo or layout |
| `LN258` | answered | She skates through a cathedral city, a front and a dome at war |
| `LN266`, `LN274`, `LN281` | answered | Section 7; the knights carry none of the barred cues |
| `LN267` | answered | The finish's weight, grit and backlit haze on the game's own designs |
| `LN269` | answered | Knights, conscripts, metal dead, green brutes and the gods' collector each known by silhouette |
| `LN271`, `LN272` | read with LN518 | The eighties candidate is no longer drawn: the owner asked for grimdark, not the bright ink; no picture or design of the wargame's maker is copied |
| `LN518` | answered | Fights at lightness 29 to 33, coloured darks, soot, rust kept dull, candle and furnace points only |
| `LN519` | answered | Colossal factory-cathedrals, searchlights, bell-helmed knights in a row, conscript ranks with bayonets, metal dead with glaives, chains and loudspeakers: the grim far future at a glance, in designs of the game's own |
| `LN520`, `LN524` | answered | The Attendants carry glaives with lit blades; the intent token is the blade |
| `LN526` | answered | Code under `look/draft-1/`, written by Codex from this brief, three rounds, rendered in software GL, measured beside the references and the other looks |
| `LN553` | answered | The knights' bulk in plate; the Wrights' and the Huntsman's safe designs written (section 5) |

## 13. What is open

1. **The cast alone is darker than the references:** near-black 40.1% of its pixels against their 32.2%. The dark
   metal figures alone lead with near-black (the lord 71%, the Bailiff 59%, the Attendants 58%, Velvet 64%), as they
   stand on no ground and in no haze. On every screen near-black is 21% to 29% and azure leads. Lift the metal's
   cold sheen and the coat's sheen in the portraits if the pick holds the cast to its screens.
2. **Faces and hair are faceted** at a close crop; the brutes read soft; Scuff's grime reads near camouflage.
3. **Not drawn this round:** the Wrights, the Sisters, the Provosts, the Teeming, the Bought, the Licensed, the
   Huntsman, the Mummers, the Oathless, the Forewarned, Nibs, Tolley, Grimshaw and Suet; Velvet's and Wheels's other
   poses as pictures (their poses are in `poses.json`).

## 14. Carried from the last result, and dropped

- **Carried:** Energy as a skate wheel and End turn as a kicktail; the hand with a rarity mark on each frame; intents
  by each party's want (the sack, the jaw, the blade, the glove); the run page's grammar (three lanes across the
  double page, a party's face over its spot's shape, a scribbled road, a lifted spot as a hole with a chain, the key
  along the bottom); the knights as pillars under church bells, safe under LN281, in the intro and on Act 1's wall;
  Velvet on the rail at home; the board in every picture; the Levy's empty sack; the yard's League Gothic and
  Courier Prime.
- **Dropped:** the bright ink on pale paper (LN518); every painted picture and the image tool (LN526); the rose hero,
  now hazard yellow, the one strong cloth on a cold stage; the Attendants' polishing tools, now glaives (LN520); the
  lemon and verdigris inks added to each place, now each place's own ground and light from the story.
