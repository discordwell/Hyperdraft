# Under the Green Moon: style draft-2 for *The Last Train Out of Hell*

Stage T6 (style), round 1, draft-2, written 2026-12-13. Direction B of `docs/yard/last-train/research/look.md` (section
6, "Moonlit lime: Remington's range"). No late note assigns the seats, so this seat took the second direction, as the
second seat did on the third game (`docs/yard/beast/style/draft-2.md`). The places are the story's own
(`docs/yard/last-train/story/synthesis.md` 5.2, 8 and 13). Paths are from the graphics lane's root; everything is under
`art-runs/yard-last-train/style/draft-2/`.

| Folder | Holds |
|---|---|
| `raw/` | The 30 pictures the image tool made and this draft keeps, each with its provenance (`<picture>.png.json`) |
| `final/` | What the check reads and the screens are built from: figures matted and trimmed, the six cars cut from their two sheets, cards, panels, relics, the two model sheets, the four places drawn in code, and `manifest.json` |
| `screens/` | Five composed screens at 2560 x 1440 and 1024 x 768, their figure masks in `screens/masks/`, and `screens.json` |
| `compose/` | The scripts: `jobs.py` (every prompt, and the packet below), `finals.py`, `grounds.py` (the places), `frame.py` (the drawn parts), `chart.py` (the run page), `screens.py`, `measures.py` |
| `jobs/` | The three stages of image jobs as asked; `stage1.json` is the record of the first ask (section 12) |
| `measure/` | The art check's output on the finals and the screens, and `table.md`, every picture's and screen's measures |
| `poses.json` | The pose plan (section 9) |

## On one page

- **The look.** A painted Western in broad flat planes, like a moonlit oil sketch cut down to poster shapes. Every
  figure has a thin bottle-green line and a bright rim of lime moonlight on its top and left edges. The light of the
  whole game is a huge lime-green moon. Hell's fire burns cold: the stolen engine's fire is lime-white, the Devil's
  branding fires and furnaces blue-white. The one warm colour is a raspberry rose, and it marks only what the Devil
  owns: the tag in Daisy's ear, his hatband, his brands, his danger flags, his engine's wheels. Nothing is black, and
  nothing is orange.
- **The moon climbs.** The moon is in every act, and the line climbs past it: high over the pens in Act 1, on the
  horizon behind the works' steam in Act 2, below the trestles in Act 3. The act called *Over the Moon* is seen
  coming from the first fight.
- **The train is the player.** The Devil's engine, charcoal plum with raspberry-rose driving wheels and pale steel
  rods, runs side-on along the rail with Daisy's head out of its Gothic cab window. Behind it come her cars, in
  weathered silver wood and sage iron: each installed card is a car of its own shape (a coal car, a steam hammer, an
  open dining car, a boiler, a caboose), a free carriage is a bare flatcar, and a number under each says when it
  fires, engine first (LN215, LN222).
- **The places are the story's.** A violet dusk over grey-green range (Act 1), iron-blue smoke over blue-grey slag
  (Act 2), a bottle-green night over violet rock with the moon underneath (Act 3), and the cab for home. All are drawn
  in code, flat and calm where the figures stand.
- **The controls are the engine's.** Energy is the boiler's pressure gauge with the count on its face; End turn is
  the whistle's pull handle on an iron plate; both say their plain words (L61). The hand is printed waybills with
  signal lamps for rarity. The run is the Devil's own printed chart of his line, pinned in the cab, with Clinker's
  soot on the way taken and a red disc on every way shut (B5.27).
- **Measured.** On the cast (23 figures and sheets): red plus orange 0.2% against the references' 12.8%, near-black
  7.4% against their 34.3%, lime the lead hue, chroma 13.9 inside their 6.0 to 19.1. Every fight screen holds its
  figures' outlines (weakest median difference 24.0); the figure band reads 16% to 20% edges on the fights and 3% to
  7% on the run and the home.
- **Cost.** 42 asks of the image tool for 30 kept pictures, about 58 s each; the places, the chart, the frames and
  every token cost no picture. The whole game is about 390 asks, two hours of the tool alone (section 12).

## 1. The direction, and why

The research offered five directions, none led by orange or near-black (`look.md` section 6). This seat takes B,
moonlit lime, and works it out inside the story's own places. Two facts decide how.

- **The story already holds a lime moon.** Synthesis 5.2 gives Act 3 "a huge lime-green moon shining up from below"
  and calls the act *Over the Moon*. This treatment makes that moon the light of the whole game, so the cow puns'
  oldest joke is the game's one light source, and the climb out of Cow Hell can be read off the sky.
- **Each place keeps its own colours.** The story names a violet dusk and blue fires for the Low Country, blue-white
  furnace light for the Steerworks, rose and lemon at the rim. The moon is added to each; nothing the story set is
  taken away. So the screens lead violet in Act 1, azure in Act 2 and lime in Act 3, and the cast, lit by one moon,
  leads lime in every act.

The research's warnings for B (`look.md` 6.B) were met so. Lime is a ground in one reference only, and a whole lime
ground loses the figures' outlines: here lime is the light, on the tops and edges of things and in the moon, and
never a figure's own colour, so the outline check reads every figure (section 11). Lime sits near the third game's
bottle green: that game leads cyan with a green line; this one leads lime with a rose second colour and plum darks.

## 2. The style paragraph

Broad flat planes, like a moonlit oil sketch simplified to poster shapes: big simple shapes, a few confident strokes,
no texture, hatching or grain. Every figure and machine is drawn in full and reads as one solid shape with a thin
bottle-green line, and its top and left edges carry a bright rim of lime moonlight. Shade is light and coloured, a
dusky sage or mauve at a middle value, so a figure keeps its own colour in shadow. Nothing is black: the Devil's own
black (his coat, his hat, his horse, his engine's iron) is a dark charcoal plum that takes the lime on its edges, and
in Act 3 he and his horse are the darkest shapes on the screen, as the story asks (synthesis 5.2). Hell's fire burns
cold: lime-white in the stolen engine, blue-white in the Devil's irons and furnaces, lime-white and lemon on the
burning trestles. Raspberry rose marks what he owns and nothing else, so the end of the game (the brands fading off the
herd in the sun) is the rose going out of the picture. Creatures are described by silhouette: a long lean hound
stretched like a coyote, a riveted boiler on two legs with a furnace grille for a chest, a cowhand thin as a rail.

No word in any prompt names a game, a studio or an artist. The blocks are at the end of this file in the packet
format (`yard/tools/art/packets.ts`); `compose/jobs.py` builds every prompt from them and prints them (`python3
compose/jobs.py packet`), so the file and the jobs cannot differ.

## 3. What belongs to one work, and how each is held

A kind of look is anyone's: a side-on train, a hero on the left and foes on the right with a hand along the bottom, a
moonlit Western, a Gothic arch. From the research's lists (`docs/yard/last-train/research/belongs/`), these are one
work's own, and every prompt and drawn part is held to the line beside each.

| Near | Row | Held off by |
|---|---|---|
| Monster Train's train as a cutaway of three stacked floors with a burning heart on top | `look-4`, `look-5` | The train is drawn whole from outside, side-on, car after car along one rail. No floors, no heart to defend; the only fire on it is the lime-white firebox |
| Darkest Dungeon's line of four heroes facing four foes, its hero sheet and torch meter | `look-2`, `look-3` | One train and its foes on the act's own lit ground. Plates and hand are the shell's; Energy is the boiler's pressure gauge; there is no torch meter and no black ground |
| Slay the Spire's painted figures and card frames | `look-10` | The card is a printed waybill with signal lamps for its rarity. Hero left, foes right, hand below is the kind's, not one game's |
| Cobalt Core's two ships with a number under each column | `look-6` | Cars along one rail; the number under each car is its place in the firing order, engine first |
| The Final Station's side-on pixel train under pastel skies | `look-20` | Painted flat planes, not pixels; lime moonlight, a violet dusk, iron-blue smoke and a bottle-green night |
| Hard West 2's posse riding beside a train by blue moonlight | `look-11` | The Devil rides alone, the owner's own boss; the moonlight is lime, not blue; no posse |
| West of Dead's black ground and burning-skulled gunslinger; a rider with a flaming skull | `look-14`, `underworld-48` | No skull burns anywhere; the Devil has a face, ash-grey and polite; nothing on any screen is solid black |
| Choo-Choo Charles' spider train with a face; an engine with a face on its smokebox | `look-19`, `rails-6`, `rails-37` | No engine has a face, eyes or legs, the stolen one or the Hangman Express; the chart draws the Hangman Express as an engine with a crane and a hook |
| Last Train Home's armoured train from above; Sunless Skies' flying engine; Spiritfarer's stacked deck; FTL's cutaway; Unrailed!'s cubes | `look-18`, `look-22`, `look-26`, `look-25`, `look-21` | Side-on, on rails, seen from outside, cars one after another; painted, not built of cubes |
| The Laughing Cow's red cow with round ear tags | `cows-40` | Daisy is brown and white; her tag is a flat rectangular tab, raspberry rose, with nothing written on it |
| Milka's lilac cow | `cows-42` | No cow is lilac or purple: the violet stays in the Act 1 sky and the Act 3 rock |
| Chick-fil-A's sign-holding cows | `cows-38` | No cow holds a sign; no picture carries painted words |
| Ghost Riders in the Sky: red-eyed cattle chased across the sky by ghost cowboys | `underworld-51`, `underworld-52` | The Drovers are enormous dark riders on the ground, lost in smoke, with no eyes; the cattle walk the road; nothing stampedes in the sky |
| Calcifer, the fire demon in the hearth | `rails-28` | Clinker is a small soot-grey imp with a shovel; the fire is in the firebox, not in him |
| Cow and Chicken's red Devil in disguises | `underworld-65`, `cows-3` | The Devil is never red-skinned (story 13): ash-grey skin, a cattleman's black coat and hat |
| Thomas and Friends' engines with faces | `rails-36` | No face on any engine |

## 4. The places

Each place takes its colour from the story's own ground, sky, light and dark (synthesis 5.2 and 13), and from its
smoke, steam, stone and fire. The lime moon is in every one of them, and it moves: high over the pens in Act 1, on the
horizon behind the works' steam in Act 2, and below the line in Act 3. So the act called *Over the Moon* is seen
coming from the first fight: the line climbs until the moon is under it. Every place is drawn in code
(`compose/grounds.py`), as flat planes with soft gradients, and the busy work is kept out of the band where figures
stand.

| Place | Ground | Sky | Light | Fire | Dark |
|---|---|---|---|---|---|
| Act 1, *The Low Country* | bone-pale dust under the line, grey-green dead grass lit lime on its tops, pens in rows to the horizon, a wire fence | a violet dusk that never ends | the moon high over the pens | small blue-white branding fires far off | plum, under the pens and the fence |
| Act 2, *The Steerworks* | blue-grey slag flats, a cinder bed, loudspeakers on poles by the line | iron-blue smoke over sawtooth sheds and chimneys stacked like haystacks | the moon on the horizon behind white steam, which it lights lime | blue-white furnace mouths | iron blue |
| Act 3, *Over the Moon* | a timber trestle over the canyon, an ash-grey ridge ahead level with the track, violet buttes | deep bottle green, pale rose and lemon at the rim far ahead | the moon below the line, lighting everything from beneath | the trestle burning lime-white and lemon behind the train | bottle green; the Drovers are enormous darker riders in the smoke |
| The cab (home) | black-green iron with steel rivets, the iron footplate, a heap of coal at the tender's door | the violet dusk and the moon through a pointed Gothic window | the firebox's lime-white fire | the open firebox | bottle green |
| The chart (the run) | the Devil's printed sheet, bone paper and green print, pinned in the cab | the cab's wall round it | the headlamp's lime on the stops ahead | none | soot |

## 5. The cast, one face to one person

| Who | Pictures (`final/`) | How the style paints them |
|---|---|---|
| Daisy, the hero | `sheet.player`, `char.player.idle`, `.attack`, `.hit`; in `card.coal_shovel`, `card.full_steam`, `panel.intro_1`, `panel.act3_open` | A real dairy cow on four legs, white with big coffee-brown patches (one over her left eye and ear), short pale horns, a plain rectangular raspberry tag in her left ear, no brand and no clothes. Never upright and never cute (story 13). Every picture of her was painted from her model sheet, passed by path, and the patches, horns and tag hold across all of them |
| The Devil, the villain | `sheet.villain`, `char.villain.idle` (riding); in `panel.act3_open` | Very tall and thin, ash-grey skin (never red), a neat pointed beard, pale lime eyes, a wide flat-brimmed hat with a raspberry hatband and two bone horns through the brim, a long frock coat in his own charcoal plum. On his huge plum-black horse with a raspberry saddle cloth he is as tall as the engine (story 8.3). Both of his later pictures were painted from his sheet: the hat, horns, band, beard and coat hold |
| The engine | `char.engine.idle` | The Devil's own: a long 4-4-0-like engine side-on with its tender, charcoal plum iron, pale steel bands and rods (never brass), four raspberry driving wheels, a spiked stack crown, a lime headlamp and firebox, a pointed Gothic cab window left open for Daisy's head. No face, no eyes, no legs |
| Daisy's cars | `char.car_coal`, `car_hammer`, `car_dining`, `car_flat`, `car_boiler`, `car_caboose` (each `.idle`) | Weathered silver-grey planks and sage iron, lighter than the engine they are coupled to: the train reads as his engine pulling her cars. Each car's shape says its card. All six were painted two sheets of three, so they share a wheel and a length |
| Act 1: a brand hand | `char.hand.idle`, `.attack`, `.hit` | A lanky ash-grey devil cowhand in a battered hat with horns through it, canvas apron and chaps, carrying an iron whose head is the Devil's mark glowing blue-white |
| Act 2: a Company machine | `char.machine.idle`, `.attack`, `.hit` | A riveted gunmetal boiler on two legs, a Gothic-arch furnace grille for a chest glowing blue-white, two piston arms with clamps, the Devil's mark on a raspberry plate. No face |
| Act 3: one of his hounds | `char.hound.idle`, `.attack`, `.hit` | A long lean hound like a coyote stretched thin, ash grey with mauve shade, small lime eyes (never red), a raspberry tag on its collar |
| A bystander: Clinker | `char.stoker.idle`; in `card.coal_shovel`, `card.runaway_boiler` | A knee-high soot-grey imp with a plum cast, a ticking-striped cap, a grey neckerchief and a shovel taller than he is, lime coals on its blade. Not made of fire |

**The Devil's mark** is a plain ring with two short horns on top: on the hand's iron, the machine's plate, the card
backs, and as the intent of a foe that brands a car. It is no real ranch's brand and holds no letter.

**The Drovers** (Act 3, and the intro's riders) are drawn in code from the mounted rider's own painted outline,
filled with the act's dark and softened by smoke: enormous shapes moving through the smoke (LN221) with no face and
no eyes (`underworld-52`).

## 6. The controls, the frame and the drawn parts (L61)

Everything here is drawn in code (`compose/frame.py`), flat, in the game's own type (Superclarendon, the period's
railroad and range poster face, for names and numbers; PT Serif for lines).

- **Energy** is the boiler's pressure gauge: a steel-rimmed cream dial, a needle at the pressure left, a raspberry
  red line at the top of its scale, and the count in plain figures on its face ("3/3"), with the word Energy under it.
- **End turn** is the whistle's pull handle: a lime T-handle on its cord, on a riveted iron plate, and the words End
  turn.
- **The hand** is five printed waybills: bone paper, a green printed border, the cost on an iron badge, the picture,
  the name, one line of words, and a coupling mark in the corner that says the card can go in a carriage (LN214).
- **Rarity** is signal lamps on the frame's top rail: one bone lamp for common, two steel-blue for uncommon, three
  lime for rare. The count carries it for a player who cannot tell the colours.
- **Plates** sit under the feet: health as numbers and a bar (lime for the train, raspberry for the Devil's own),
  Block as a steel-blue shield, status chips under it (lime-edged when they help, raspberry-edged when they hurt).
  No names: the picture says who it is.
- **Intents** stand over a foe's head: a bone token with a raspberry symbol and a number. The symbols are the game's
  own troubles (LN219): a burst for a hit, a boot on a rung for boarding, a broken rail for the track ahead, a hook
  for taking a car, the Devil's mark for branding one.
- **The train's order** is a small number under each car, 1 for the car behind the tender; a free carriage's number
  is an empty ring.
- **The run bar** across the top: the act and place, Daisy's health, scrip (his paper money), the herd aboard (a
  cow's head and a count), the fittings bolted on the engine (the relics' own pictures), the deck.
- **Smoke and sparks** from the stack are drawn in code over each fight, above the roofline, so no car is hidden.

## 7. The run between fights (B5.27-run-page)

`screens/4-the-run.*`. The Devil's own printed chart of his line, one sheet for the act, pinned by its corners to the
cab's iron wall (story 6.1). The country is printed faint on it: blocks of pens, the range's rises as contours, a dry
creek. The line runs left to right from where the act comes in to the boss at the end of the line, drawn there in
print (the Hangman Express: an engine with a crane and a hook, no face), and it splits at switches in gentle curves
as a railroad lays them. Each stop shows its kind by the railroad's sign: a soot cross for a Fight, the cross in a
raspberry danger flag for a Hard fight (with what it pays drawn small), a whistle-stop board with a cow's head for a
Pick-up, a halt with Clinker's question mark for an Unknown, a siding with a car for a Find, a water tower, a handcar
for the Shop. Under every fight is Clinker's mark for where its trouble comes from: a chevron for Ahead, two rails for
Alongside, a boot for Aboard (story 6.1, LN219). A glance says the rest: the way taken is blacked with Clinker's soot,
every way shut at a switch passed has a red disc on it, the train is inside his soot ring, and the stops it can go to
next are lit lime by the headlamp. The key sits in the chart's corner in plain words. The chart's word for the last
stop is the story's "Boss"; LN276 hands that word to T7.

## 8. Painted, drawn in code, built

- **Painted** (`yard/tools/art/codex_image.py batch`, no other route): every figure, the engine, the cars, the cards,
  the relics and the two panels. 30 pictures kept, from 42 asks.
- **Drawn in code**: the four places (`grounds.py`), the run's chart (`chart.py`), every frame, plate, intent, chip,
  icon, gauge, handle and order number (`frame.py`), the smoke and sparks, and the Drovers' shapes.
- **Built**: nothing. The theme's kind of game is not made of blocks, and "fully rendered" (LN221) is met by the
  painted engine drawn in full (research 8 reads the phrase both ways).

## 9. The pose plan for motion (`poses.json`)

| Pose | How |
|---|---|
| idle | Painted. Code adds a sway: the whole train rocks on the rail at the wheel beat, and every figure on it with it |
| attack | Painted as the contact frame (the iron at its lowest, the clamp at full reach, the jaws closing, Daisy's bellow with her hoof down). Code leans the idle back for the wind-up (about 120 ms), cuts to the contact frame, holds it two frames with a lime burst at the point of contact, and eases back |
| hit | Painted. Code shoves the figure away from the blow and flashes it bone-white for one frame |
| recover | Code: from the hit picture back to the idle in about 220 ms, with a small overshoot |
| defeat | Code, and the game's own: the train never stops, so a beaten foe is left behind: its hit picture tips and slides off to the left with the ground until it is out of the frame. For Daisy, the loss: the firebox's lime goes dark, the rods slow, and the train stands still (story 8.5) |
| the train | At the art stage the engine is painted in layers (body, four driving wheels, main rod, coupling rod) so code turns the wheels and pumps the rods ("connecting rods pumping", LN221). Each car is painted at rest and firing. When the cars fire, a lime light runs from the engine back along the train and each car jolts into its firing picture as its turn comes (LN215) |

## 10. The screens

Each at 2560 x 1440 and 1024 x 768 (the size grid's largest and smallest), with its figure mask
(`screens/masks/`). The furniture is a stand-in for T3's mechanic and T7's client: the cards' names are the owner's
own examples (LN216, LN217), and every number is invented.

| Screen | What it shows |
|---|---|
| `1-the-Low-Country-fight` | Act 1, the cold open *The Brand Crew*. The train with a coal car, the dining car and a free flatcar before the caboose; Daisy in the cab. Two brand hands ahead on the line, one swinging his iron (intent: brand a car), one waiting (a hit of 7). Clinker's line from the story. The violet dusk, the moon high over the pens |
| `2-the-Steerworks-fight` | Act 2. The train has grown a steam hammer and a boiler car; Daisy bellows out of the cab. Two of the Company Town's models on the line, one punching (a hit of 11), one with Block about to break the track ahead. The Company Town's own line over its loudspeakers. The moon on the horizon behind the steam |
| `3-Over-the-Moon-fight` | Act 3, the Devil himself. Five cars and the caboose on a timber trestle, the moon below it, the trestle burning behind; Daisy jolted in the cab. A hound leaping to board, the Devil galloping beside the train as tall as the engine (intent: take a car). Buck's line from the story; the Devil says nothing in Act 3 |
| `4-the-run` | Section 7 |
| `5-the-home` | The cab as Act 1 opens: the firebox's lime fire, Clinker before it, Daisy on the iron floor by the throttle, the Devil's coat on its hook, the violet dusk and the moon through the Gothic window. Clinker gives the rules of the road in the owner's words (LN213). One button, To the chart |

The intro's first picture (`final/panel.intro_1`) and the Act 3 opening (`final/panel.act3_open`, *The Last Offer*,
the turn) are panels. They are not composed into `scenes/`: the art check fails every scene while the game's
references hold no line for scenes, so they are read as panels with the finals.

## 11. The measures

`pnpm yard art check <folder> --game last-train`, on the finals and on the screens; the outputs are
`measure/check.final.txt` and `measure/check.screens.txt`. Every picture's and screen's own numbers, by the check's
own `measure.py` and `screen.py`, are in `measure/table.md` (`compose/measures.py`). The references are the game's 49
(`yard/tools/art/check/references/last-train.json`): red plus orange 12.8%, chroma 6.0 to 19.1, near-black 34.3%,
figure-band edges 7.5% to 33.6% (research `look.md` 10).

**The verdicts.** On the finals: hue spread passes (red plus orange 0.2% of the cast's pixels against 12.8%);
vibrancy and busyness are undecided, since the game has no picked style and no accepted screens recorded yet; coverage
and consistency pass (21 matted figures, the manifest). On the screens: both parts are undecided for the same reason.
The stage gate (`pnpm yard check --stage T6 --game last-train`) passes `art.public-paths` and cannot read the two band
checks until the synthesis names the kept art run in the manifest.

**The cast** (23 pictures: every `char.*` and the two sheets): lead hue lime, 5.1% of all pixels, then yellow 3.5%,
green 2.0%, emerald 1.0%; red plus orange 0.2%; near-black 7.4% (the references 34.3%); chroma 13.9 (the references
6.0 to 19.1); strong colour 13.4%. The Devil's riding picture is the darkest at 21.9% near-black, as the story asks of
him in Act 3; every other figure is at 12% or under. No picture holds more than 0.9% red plus orange.

**The screens**, by the check's own `screen.py` (outline: the CIE76 difference across each figure's edge; the train
is one figure):

| Screen | Red + orange | Near-black | Strong colour | Lead hue | Hues held | Figure band edges | Figures: outline median (weakest), share of edge under 10 |
|---|---|---|---|---|---|---|---|
| `1-the-Low-Country-fight.1024x768.png` | 0.0% | 0.2% | 42.3% | violet | 2.75 | 19.1% | 3: 26.2, 7.0% |
| `1-the-Low-Country-fight.2560x1440.png` | 0.0% | 0.1% | 42.3% | violet | 2.71 | 19.9% | 3: 25.2, 7.4% |
| `2-the-Steerworks-fight.1024x768.png` | 0.0% | 1.3% | 27.7% | azure | 2.09 | 18.9% | 3: 24.0, 2.8% |
| `2-the-Steerworks-fight.2560x1440.png` | 0.0% | 0.7% | 30.7% | azure | 1.83 | 18.5% | 3: 32.1, 3.2% |
| `3-Over-the-Moon-fight.1024x768.png` | 0.0% | 1.5% | 28.6% | lime | 2.90 | 16.1% | 3: 30.7, 4.5% |
| `3-Over-the-Moon-fight.2560x1440.png` | 0.0% | 2.0% | 29.9% | lime | 2.89 | 17.2% | 3: 30.3, 4.1% |
| `4-the-run.1024x768.png` | 0.0% | 4.1% | 2.1% | lime | 3.71 | 3.9% | none |
| `4-the-run.2560x1440.png` | 0.0% | 4.5% | 0.8% | emerald | 3.46 | 3.4% | none |
| `5-the-home.1024x768.png` | 0.0% | 2.7% | 27.6% | green | 2.69 | 6.1% | 2: 17.7, 24.7% |
| `5-the-home.2560x1440.png` | 0.0% | 1.8% | 27.0% | green | 2.77 | 6.4% | 2: 20.5, 0.2% |

What they say:

- **Never orange, never black.** No screen holds red or orange; the most near-black on any is 4.5% (the run's soot).
- **The lead hue follows the place**: violet for the Low Country's dusk, azure for the Steerworks, lime over the moon,
  green in the cab. The strong colour of a fight is 28% to 42% of the screen. The run page is paper and holds almost
  none: it is the one screen meant to read as a printed thing.
- **Every fight keeps its figures' outlines**: the weakest median difference is 24.0 (a Company machine at 1024
  wide), and at most 7.4% of any fight figure's edge is under 10. The weakest figure of all is Daisy on the home screen at 1024
  wide, 17.7 with 24.7% under 10, where her shaded belly meets the green wall; at 2560 wide she reads 20.5 with 0.2%.
- **Busyness.** The figure band reads 16% to 20% edges on the fights, inside the references' 7.5% to 33.6%, and most of
  it is the train itself, its spokes, rods and rivets: the place under it is 8.1% at the busiest. The run and the home
  read 3% to 7%.

## 12. What it costs, and what the image tool did badly

**This treatment.** 42 asks of the image tool in five batches: 30 pictures kept, 12 asked again. Wall time per ask
59 s on average (median 58 s, the longest 106 s), 35 s of it the tool itself; three at once, so about 14 minutes of
the tool for the whole treatment, plus waiting on the other drafts' batches for the lock. On disk: 42 MB raw, 44 MB
final, 9 MB of screens. The places, the chart, the cab, the frames, the tokens, the gauges and the Drovers cost no
picture.

**The whole game, at this treatment's rate.** One card picture a card and one car a card is this game's own cost
(LN222): a pool of about 90 cards is 90 card pictures, and 90 cars at rest and firing, painted three to a sheet, 60
asks. Then the engine in layers (3), a fitting's picture for each of about 30 relics (30), 36 foes across three acts
at three poses (108), the hero and the villain (10), two bosses that are not the Devil at three poses (6), the
recurring cast and the people of a scene (about 15), and 15 story pictures (the intro's three, two seams, the
ending's five, the loss). About 340 asks, and about 390 with a re-ask rate of 15% (the content re-asks here were 4 of
30). At 58 s each and three at once that is about two hours of the tool alone on it, and about 1 GB on disk raw and
final. The places stay free.

**What the image tool did badly.**

- **"Nothing is black" took the black away from what is black.** Asked for no black, it painted the Devil's coat and
  his engine dark green, and with the cars and the stoker green too the cast was one family of hue. The core now
  names the Devil's own black as a charcoal plum.
- **It paints shade far darker than asked.** With "deep bottle green or deep plum" for shade, the first cars, hound
  and machine read 31% to 42% near-black and the cast 32%: dark shapes, against a rule that fails a treatment led by
  near-black. Asking for "light and soft shade, a dusky sage or mauve at a middle value" brought the cast to 7.4%.
- **It adds what was not asked when a scene suggests it.** A card of the dining car came back with a second engine
  driven by a red-skinned devil (the story bars both); the steam hammer card came back with another engine and a
  driver; a card asked for Daisy "at the throttle" reared her onto her hind legs (never upright, story 13). Each was
  asked again with what must not be in it said outright.
- **One transparent figure came back on a painted backdrop** (the hound's hit) and was asked again unchanged.
- **The cars' sheets came back as asked**: six cars at one length and one wheel size, which is what lets the train be
  scaled by length.

## 13. Decisions and what is open

- **The fight's foes stand at their own scale**, about one and a half times the train's, so a hand is about 0.16 of
  the screen's height while the engine fits the train into 70% of the width. Side by side the scales differ; the
  alternative, foes at the train's scale, makes a cowhand 90 px tall at 1024 wide.
- **The train is fitted to the width.** With five cars the engine is about 0.17 of the screen's height at 2560 wide
  and Daisy's head about 50 px in its window. A sixth or seventh car shrinks it again; the shell needs a rule for it
  (ask `T6-train-figure`).
- **The run page and the home are drawn in code**, as every place is. The cab is the plainest screen of the five.
- **The Act 1 screens lead violet** (the story's dusk), Act 2 azure and Act 3 lime; the cast leads lime in all three.

## The packet

The blocks every request carries, word for word, in the one packet format (`yard/tools/art/packets.ts`), printed by
`python3 art-runs/yard-last-train/style/draft-2/compose/jobs.py packet`. Stage 1's first nine asks used the earlier
core block (`CORE_V1` in `jobs.py`); everything kept but Daisy's sheet was asked with the one below.

### Core block, Acts 1 to 3

```
Style: a painted illustration for a Western horror comedy, in broad flat planes like a moonlit oil sketch simplified to poster shapes: big simple shapes, a few confident strokes, no fine texture, no hatching, no grain. Every figure and machine is drawn in full and reads as one solid shape, with a thin deep bottle-green contour line, and the edges that face the moon (its top and its left side) carry a thin bright rim of lime-green moonlight. The light is a huge lime-green moon, a yellow-green halfway between lemon and leaf green: it lays a clear yellow-green on every lit top and edge. Shade is light and soft, never deep: a shadow side is a dusky sage green or a dusky mauve at a middle value, so every part keeps its own colour in shadow, and only the thin contour line is dark. Nothing is black. The Devil's own black (his coat, hat and boots, his horse, and his engine's iron) is a dark charcoal plum with lighter plum-grey planes where it turns, and the lime on its edges. Colours are clear where the moon falls. Hell's fire burns cold: the stolen engine's firebox, lamps and sparks burn lime-white, and the Devil's branding fires and furnaces burn blue-white. The one warm colour is a deep raspberry rose (a cool crimson-pink leaning to magenta, never scarlet, never orange), and it marks only what the Devil owns: his tags, his brands, his danger flags and the driving wheels of his engine. No orange, no gold, no brass, no copper, no yellow-orange, no red-orange and no warm brown light anywhere.
```

### Figure closing

```
One flat colour on each large part with one step of shade and the lime rim; hair, cloth and hide are a few big shapes, never many small locks or folds. A figure's own colours are the ones its description names; the moon only lights them.
```

### Card closing

```
A few large flat shapes and wide calm areas of sky and ground; nothing small and busy. The place takes its colour from its own ground, sky, smoke and stone under the lime moon; where it is dark, the dark is a dusky bottle green, plum or iron blue at a middle value, never black. The rose is only on what the Devil owns.
```

### Object closing

```
One object alone, drawn whole and centred, seen slightly from the side, with its lime rim; a few flat planes; no hands, no figure and no scenery.
```

### Frame line for relics

```
An object for a Western horror comedy card game set in Cow Hell, a fitting bolted onto a stolen steam engine. Object:
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, glow, smoke, steam, dust or motion lines.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no backdrop, table, shadow, reflection, glow or smoke.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### No-text line for pictures

```
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no numbers, no signs with writing, no signature.
```

## Character colours

- **Daisy**: Daisy, a dairy cow: a real cow's shape on four legs, never standing upright, never a mascot: a long body, a deep chest, a straight back with a bony hip, thin legs with cloven hooves, a long face with a broad muzzle, big dark eyes, ears held out sideways and two short curved pale horns. She is white with big irregular patches of dark, cool coffee brown: one over her left eye and ear, a big one on her side and one on her rump. Her muzzle is pale grey-pink. In her left ear is a plain flat rectangular tag, a tab shape and never round, of deep raspberry rose with no writing on it. No brand, no collar, no bell, no clothes. She is plain, dry and set on getting out: a level gaze, never cute.
- **The Devil**: the Devil as a courteous cattleman: very tall and thin, long-legged, in a long black frock coat to his knees, a black waistcoat, a white shirt with a thin black string tie, black trousers and tall black riding boots, and a wide flat-brimmed black hat with a low crown and a deep raspberry-rose hatband; two short curved horns of pale bone come up through two holes cut in the brim. His skin is the pale grey of cold ash, never red; a long narrow face with high cheekbones, a neat pointed black beard and a thin moustache, pale lime-green eyes and a small polite smile. Long thin pale-grey hands. His coat, waistcoat, trousers, boots and hat are the Devil's own black, a dark charcoal plum with plum-grey planes where the cloth turns, never green.
- **The Devil's horse**: his horse: a magnificent black horse, the Devil's own dark charcoal plum with plum-grey planes on its muscles, huge, long-legged and powerful, its long mane and tail streaming, its eyes pale lime-green, with a black saddle and bridle and a deep raspberry-rose saddle cloth
- **Clinker**: Clinker, the Devil's stoker: a small imp about as tall as a cow's knee, soot-grey: a dusky charcoal grey with a faint plum cast, never green, paler grey on his belly, round-bellied, with thin arms and legs, big flat feet, a big round head with two stubby horns, pointed ears, big round pale eyes, a wide mouth and a thin tail ending in a tuft. He wears a little peaked cap of grey-and-white ticking stripes and a grey neckerchief. He holds a coal shovel taller than he is, with a few lime-white coals glowing on its blade. He is a small creature, not made of fire.
- **A brand hand**: one of the Devil's brand crew: a lanky devil cowhand, thin as a rail, with long arms and legs, in a battered wide-brimmed grey hat with two short black horns through holes in its brim, a dusty grey-green shirt with rolled sleeves, a canvas apron, chaps of grey canvas and boots with spurs. His skin is the pale grey of ash; a long thin face with a mean grin and a thin pointed tail. He carries a long iron branding iron whose head, the Devil's own mark (a plain ring with two short horns on top), glows blue-white hot.
- **A Company machine**: a machine of the Company Town's own make: a tall narrow riveted iron boiler standing on two thick jointed iron legs with flat round feet, a short smokestack on top, a pointed Gothic-arch grille in its chest through which a blue-white furnace glows, and two long jointed iron piston arms ending in heavy iron clamps. Its iron is gunmetal blue-grey at a middle value with lighter steel-blue planes where it is lit, riveted, with pale steel pistons, and a small raspberry-rose plate with the Devil's mark (a plain ring with two short horns on top) is bolted on its chest. It has no face and no eyes: its front is a furnace grille.
- **A hound**: one of the Devil's hounds: a long, lean, long-legged hound like a coyote stretched thin, with a narrow head, big pointed ears, a long thin muzzle, a ragged ridge of hair along its spine and a thin tail. Its coat is ash grey with soft mauve shadow, its eyes small and pale lime-green, never red; a small raspberry-rose tag hangs from the ring of its plain grey collar.
- **The engine**: the Devil's own steam locomotive, a long tall nineteenth-century American engine, with its tender coupled behind it: four big driving wheels, a tall flared smokestack with a crown of iron spikes, a big square headlamp, a pointed cowcatcher of iron bars at the front, a long high boiler with two domes, a bell and a whistle, and a tall cab with a curved roof and a big open side window with nobody in it. Its iron is the Devil's own black, a polished dark charcoal plum with plum-grey planes where it curves, never green, with pale silver-grey steel trim, never brass and never gold: the boiler bands, the handrails and the long connecting rods are pale steel. The four driving wheels are painted deep raspberry rose with pale steel rims and spokes. The firebox under the cab glows lime-white through its grate and the headlamp burns lime-white. Gothic iron: pointed arches over the cab window and a row of small iron spikes along the cab roof. The tender is a low iron box heaped with coal glowing faintly lime between the lumps, on its own small wheels. No face on the front of the smokebox, no eyes and no legs.

## Place lines

- **cab**: inside the cab of the stolen locomotive at night: black-green iron walls with pale steel rivets, the round firebox door open on a lime-white fire, the iron footplate, a coal shovel, gauges with pale steel rims, the whistle cord, and a long black frock coat on a hook; through the cab window the violet dusk of Cow Hell and the lime-green moon
- **low**: the Low Country at the bottom of Cow Hell: grey fence pens in rows to the horizon, dead range of grey-green grass, bone-pale dust, black-green wire fences and dry creek beds, under a violet dusk that never ends, with a huge lime-green moon high in it lighting the grass tops lime; small blue-white branding fires far off; the shadows are deep plum
- **works**: the Steerworks on the slag flats: blue-grey slag, gunmetal iron, cinder roads, foundries, cranes and chimneys stacked like haystacks, under a sky of iron-blue smoke; furnace mouths glow blue-white, white steam rises, and a huge lime-green moon sits on the horizon behind the steam and lights it lime; the shadows are iron blue
- **high**: the high range over the moon: pale ash-grey grass and violet rock canyons crossed by tall wooden trestles, the line so high that a huge lime-green moon hangs below it and lights everything from beneath; burning trestles flame lime-white and lemon, never orange; far ahead along the rim the first light is pale rose and lemon; the shadows are deep bottle green

