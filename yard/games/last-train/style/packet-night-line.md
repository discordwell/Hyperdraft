# Last Train: the style packet, `night-line`

Stage T6 (style) of `last-train`, round 1, the synthesis, 2026-12-13. The kept style. It is draft-1's *Night Line*
with what the three judges took from the other two drafts. It is painted. The game's title is Last Train (LN311).

Mended by the slice (T7, 2026-12-14 and 2026-12-15; LN279, from the T6 referee's findings 1 to 5, 7 and 8, and LN290,
LN328, LN357, LN375), in words only, with no picture changed: the chart runs from the bottom right to the top left; a
card's rarity is marked in inks that are none of the paints; the fifth paint, ash; ten flatcars; every foe at one
height, and the Devil riding above it; the Devil's new black coat from Act 2's close; no rose in Act 1's sky or the
cab; each card's picture shows its car; every card's car in the pose plan; and the stage's `renderer` slot. The
pictures these words change are Codex's to paint (LN374): the art tables say which, and
`pnpm yard picture --game last-train --set <table>` hands them on. The art tool reads the blocks at the end of this file (`yard/tools/art/packets.ts`); the pictures it asks for are
in `yard/games/last-train/art/tables.ts`.

Copied where the catalog reads it and amended by the cast stage (G1, 2026-12-20; LN374, LN411), in words and in the
client's skin, with no picture changed: the page round the window and the hand's band are the cab's slate iron, not
the panels' plum; the stage edges every figure in pale steel; and each fight's composed screen is a fight that shows
the act's trouble, not its first frame (section 9). The style stage's own copy, `docs/yard/last-train/style/`, is its
record and is not read by the tools.

Amended by the cast stage's last art round (G1 r3, 2026-12-20), in words only, for the pictures that kept failing: a
car's paint is a band, never its whole machine; a car carries one paint; and a machine rests on its flatcar's deck,
whose top plank carries the paint, with no rail above it (section 3). The art tables' words for 27 cars, 54 pictures,
change with it, and `pnpm yard picture --game last-train --set <table>` hands them to Codex. Buck and Clinker, who speak at the act seams, are given
words for their busts, which the coverage check asks for and which had none (section 2).

## On one page

- **The look.** A richly painted storybook finish with one even plum line: solid, glossy forms, no hatching, no grain.
  The Devil's country is a coloured night lit from below. Fire is small and hot: lemon-white, pale blue or lime. Nothing is near
  black and nothing is orange.
- **Each act has its own night, and the line climbs past the moon.** Act 1 is a violet dusk with a small lime moon
  up in the sky. Act 2 is iron blue, with the moon on the horizon behind the works. Act 3 is bottle green, with the
  moon below the line, shining up. The escape is read off the sky.
- **Light and clothes are different hues (L58).** The night's colour stays in the sky, the smoke and the far country.
  Figures stand in a clear light that keeps their own colours.
- **Raspberry is the Devil's.** His hatband, his waistcoat, his brand, a mark on each of his hands and machines, and
  the driving wheels of his engine. Nothing of Daisy's is raspberry, and no light of Act 1 or of the cab is rose, so
  the hue is his alone (L58). Lemon, azure, jade, bone white and ash are her cars'.
- **The train is the hero of a fight (LN221, LN222).** His engine, side-on and whole, heads screen-left with her cars
  behind it, one painted car a card, the caboose last. Daisy stands whole on the engine's open footplate.
- **The chase runs one way.** The train heads left, so a foe alongside or aboard, facing left as every enemy does,
  runs with it. The rear car is the one nearest the pursuers.
- **The run is the Devil's chart (B5.27).** His printed chart of the line pinned in the cab, climbing from the yards
  at the bottom right to the boss at the top left, the way the train heads.
- **The controls in the game's character (L61).** Energy is the boiler's pressure gauge. End turn is the engine's
  whistle on a disc, with its plain words under it. Panels are flat.

## 1. The look

A painted Western night at the bottom of the underworld. The land is pale and the far things on it are silhouettes
that pale with distance. Figures are solid and glossy, drawn round with one plum line, and lit clear so their own
colours read true. Iron is slate, steel is pale, cloth is bone. Shapes are big and few. Nothing is hatched.

### Colour by role

| Role | Colour | Where it is |
|---|---|---|
| Act 1's night | violet, a cold pale blue at the horizon | the Low Country's sky, smoke and far pens |
| Act 2's night | iron blue, white steam | the Steerworks' sky, works and slag |
| Act 3's night | bottle green, rose and lemon on the far rim | the high range's sky and smoke |
| The moon | lime | small and up in the sky in Act 1, on the horizon in Act 2, below the line in Act 3 |
| Each act's ground | sage green, sea green, ash grey | the open ground under the line, shading to the act's own dark at the bottom edge |
| Lamps, sparks, the heart of a fire | lemon and white | headlamps, the firebox, embers, the trestles burning |
| Brimstone and furnaces | pale blue | the branding fires, the furnace mouths, the brand hand's iron |
| The Devil's own | raspberry, a cool bluish pink | his hatband, waistcoat and tie, his tally book, his brand, his engine's driving wheels, a band or a collar on each of his hands, machines and hounds |
| Iron | slate, never black | the engine, the cars' frames, Model One, his hat and boots, his new coat |
| Steel | pale steel grey | rods, wheels, bands, the cowcatcher |
| The hero | cream and a cool cocoa, a lemon ear tag | Daisy, and only Daisy, wears the lemon tag |
| Her cars | lemon, azure, jade, bone white, ash (smoke lilac, #BCA2FA) | by what a card does: section 3 |
| A card's rarity | steel (uncommon), the moon's lime (rare) | the frame's line and its corner mark: never a paint and never raspberry (section 5) |
| The line round every shape | deep plum | every picture; code-drawn parts use the same plum |

The Devil's black is drawn as charcoal slate. The story asks that he and his horse be the only near-black shapes of
Act 3; here they are the darkest, and still not near black. His new coat is what makes him so (section 2).

### Each place

From story 5.2. Each is painted with its horizon high, so the train runs along it and the foes stand on the open
ground under it. The ground has a colour of its own in each act: a ground of bone grey under a violet sky held two
hues on a screen, both the sky's. The Low Country was painted three times for it (ground, horizon, the moon's place).

| Act | Sky | Far country | Ground | The moon |
|---|---|---|---|---|
| 1, *The Low Country* | violet dusk, paling to a cold pale blue at the horizon, the branding fires' light; no rose | pens and fences, dead trees, blue branding fires, the Drovers as enormous riders in the smoke | sage-green dead grass with bone-pale dust, shading to plum | small, a third of the way down the sky |
| 2, *The Steerworks* | iron blue, white steam | foundries, cranes, chimneys, blue-white furnace mouths, the Company Town rolling far off | pale sea-green slag, cinder ruts, shading to iron blue | on the horizon, behind the works |
| 3, *Over the Moon* | bottle green, rose and lemon on the far rim | violet canyon rims, a trestle burning, the Drovers in green smoke | ash-grey grass, violet rock, shading to bottle green; the line crosses on a low timber trestle | below the line: a lime glow from under the ground, seen between the trestle's timbers |
| Home | the cab: slate walls lined in pale steel, its windows on the act's night, no rose | firebox, gauges, throttle, whistle cord, the chart, his old coat on its hook, charcoal and wholly in the picture | pale ash planks | |

Each fight has a place of its own (`bg.case.<id>`, 14): its act's place, with one thing of that fight's on the
horizon, from the story's scene (the art tables' `places`).

Those are the lands each act's line begins in. Since 29 December 2026 an act has four stretches and a land for each boss
(`client/lands.ts`, `art/lands.py`). The act's hue holds through all of them, and no two of one act share a skyline, a light or a
ground: the drowned forest indigo, the town from behind plum and rose, the felled wood pale lilac. What stands behind the train is
quiet and far, its lamps are lamps that are on, and nobody living is in it.

## 2. The cast, by silhouette

One face, one person: every pose is painted from the figure's own sheet or idle, passed to the image tool by path.

| Figure | Id | Silhouette | Painted |
|---|---|---|---|
| Daisy | `player` | a lean dairy cow side-on, square hips, ears out, no horns | a sheet; idle, attack, hit, facing left |
| The Devil | `villain` | a very tall narrow gentleman, a flat wide hat with two horns through it | idle |
| The Devil riding | `devil` (the boss), `devil_rider` (the style's sample) | the same man in a new black coat on a huge lean horse at a gallop, the tallest figure of a fight | idle, attack, hit; the boss's contact |
| The Hangman Express, the Hook Car, the Company Town | `hangman`, `hook_car`, `company_town` | a Gothic rival engine with its driver in the cab; a crane car with a hook, never a noose; three sheds on great wheels | idle, attack, hit, contact; painted as vehicles |
| Clinker | `stoker` | a huge crimson-red bull on two legs, leaning on his long shovel, a green neckerchief (raw/night-line/sheet.stoker.png) | idle; a bust, painted from the idle |
| Buck | `ox` | an old ox with long horns and a broken half of a wooden yoke on his neck, as the act-close panels draw him | a bust |
| The herd aboard | `herd` | three cows in a row, ears blown back | idle |
| A brand hand (Act 1) | `brand_hand` | a tall stooped imp in a long ragged coat and wide hat, with a long iron | idle, attack, hit |
| Model One (Act 2) | `model_one` | a fat riveted boiler on four rail wheels with two long crane arms | idle, attack, hit |
| A hound (Act 3) | `hound` | a huge lean greyhound, long jaws, whip tail, running | idle, attack, hit |
| The engine and tender | `engine` | a long side-on 19th-century locomotive: cowcatcher, square headlamp, flared stack, four drivers and a rod, an open footplate under a roof on four posts, a tender heaped with coal | idle |
| The cars | `car_*` | one length each, two trucks; what sits on each is its card's machine | at rest, one a card; at work, each card's car that fires |

Model One's front end is a plain boiler dome: its gauge is on its side, and nothing on it reads as a face (the first painting's gauge over a grate did, and was set aside). The engine has no face and no legs.

- **Daisy** is a cow on four legs, never upright, never a mascot. She never smiles.
- **The Devil** is a man's size until Act 3's opening and as tall as the engine from there (story 13). He is in his
  shirtsleeves through Act 1 and the seam after it, since his coat left with the engine and hangs in the cab. From
  Act 2's close he wears a new black coat (story 8.3): a long frock coat of charcoal slate, open over the raspberry
  waistcoat, its tails flying. In Act 3 it makes him the darkest shape on the screen (T6 referee finding 2).

## 3. The fight

**Three depths.** The act's far country under its sky. The line, where the train runs. The open ground under it,
where a foe alongside stands, nearer and larger.

| Part | Where |
|---|---|
| The rail, under every wheel | 39% of the screen's height: row 0.39 of every plate (`compose/plates.py`) |
| The hand's band | the bottom 214 design px, as the client template's: from 72% at 1024 x 768, from 76% at 2560 x 1440 |
| A foe alongside: its feet | 96 design px above the hand's band, its plate in the room under them |
| Every foe: its height at rest | 24.5% of the screen's height wherever it stands, alongside, ahead or aboard, and whatever the train's length, a boss as any other: a struck foe, squashed by the hit, still stands over half the art check's figure band, the least the figure gate asks |
| The Devil riding (the Act 3 boss) | 1.4 times a foe's height, the one foe who breaks it, and taller than the engine |
| Daisy | at the train's scale on her footplate, and never under 4.5% of the screen's height however long the train |
| The line said as a fight opens | in the open ground under the row of plates and over the hand's band, clear of every plate, intent, chip and figure |

The train stands above the rows the art check reads as the figure band (39.8% to 81.5%), and the foes stand in them.
So the band holds the open ground, the foes and their plates, and stays quiet however long the train grows.

Every foe is drawn at one height, never at the train's scale (T6 referee finding 1): the train alone never reaches the
figure gate's line, and two trouble marks of three (Ahead, Aboard) can field a fight with no foe alongside, so a foe
ahead or aboard stands as tall as one alongside.

One foe breaks that height: the Devil riding, in Act 3 (T6 referee finding 3). The story makes him a man's size until
Act 3's opening and then as tall as the engine. Beside foes all drawn at one height, a rider 1.12 times a standing imp
read smaller than a man; at 1.4 times he is the tallest thing on the screen, and his size reads at a glance as the
turn it is. Every other boss, the Hangman Express and the Company Town included, keeps the one height. The client's
layout draws it (`yard/games/last-train/client/layout.tsx`), and the share moves only on what the screens show: an
overprint or a clipped head.

- **The train heads left.** The engine is at the left, then the tender, then each installed card's car in firing
  order, then the caboose at the right. Firing runs from the locomotive to the caboose, which is the reading order.
- **Daisy** stands on the engine's open footplate, whole, facing forward. She is her own figure, stood on the engine
  by her feet: her attack and her hit are her own pictures.
- **A foe alongside** runs on the open ground, facing left, with the train. **A foe aboard** stands on a car's roof
  or deck, at the one foe height, facing the cab. **A foe ahead** stands on the line past the cowcatcher and faces the
  train. The Devil riding is alongside, 1.4 times as tall as any other foe.
- **Plates and intents.** A figure's plate is under its feet. A foe's intent is over its head, a glyph and a number.
  An intent that names a carriage puts lemon brackets round that carriage.
- **A beaten foe is left behind.** The train never stops, so a foe that falls slides off the right edge of the
  screen. No defeat is painted for a foe.

### The train's fit

Every car is drawn at one length, coupler to coupler: 0.42 of the engine and tender. The engine and tender, the cars
and the caboose are coupled in a row with a coupling's gap between them. The row keeps its largest size until it would
pass the screen's edges, and then every vehicle shrinks by the same share so that the row fits the width with a
margin at each end. No foe shrinks with it. Up to ten flatcars and the caboose fit (Long Siding makes ten, LN290).

At its largest the engine is 20% of the screen's height. As composed (`screens/train.fit.json`):

| The train | 1024 x 768: the engine's height, a car's length | 2560 x 1440: the engine's height, a car's length |
|---|---|---|
| Three cars and the caboose | 118 px (15.4%), 154 px | 288 px (20%, its largest), 375 px |
| Four cars and the caboose | 102 px (13.3%), 133 px | 255 px (17.7%), 332 px |
| Five cars and the caboose | 90 px (11.7%), 117 px | 224 px (15.6%), 292 px |
| Eight cars and the caboose | 66 px (8.6%), 86 px | 165 px (11.5%), 215 px |

At eight cars on the smallest screen a car's chip is as wide as its car, and the train still reads as a train and
each car by its paint. Daisy never shrinks under 4.5% of the screen's height (35 px at 1024 x 768, 40 px at 1440 x
900): where the train's scale would draw her smaller, she stands taller than it on her footplate, so the cow is seen
(T7 r1 verifier finding 3; at ten flatcars she had stood 15 px). A foe is 188 px at 1024 x 768, 24.5% as at every
other size. Ten flatcars shrink every vehicle by one share more by the same rule; the chip over each car carries its
card where the car is too small to read (LN290).

### How an installed card is seen (LN222)

By its own outline and by one paint.

- Its outline is its card's machine on the car: the coal car's heap and shovel, the steam hammer's frame, the salvage
  car's shed and scrap, the dining car's lit windows, the boiler, the two flywheels, the tall lever, the turntable.
- Its paint says what its card does. The same colour is a stripe under the card's picture in the hand.

| Paint | The card |
|---|---|
| lemon | makes Heat |
| azure | strikes |
| jade | brings cards and energy |
| bone white | works the train itself, or guards |
| ash (smoke lilac, #BCA2FA; Codex's pick, LN375) | reads the Cinders |

- A free carriage is a bare flatcar.
- A car that sits out a pass (the Drag, a boarder on it) is darkened on its own picture, never under a box over its
  ground: a box darkened the canyon rim with it and the car lost its edge (G1 r2).
- **A car's paint is a band, never its whole machine.** The card's paint is the top plank of the flatcar's low sides
  and one broad band round the machine. The machine itself is slate iron, pale steel or plum, lit lemon-white where it
  burns. A bone car may stay wholly bone, which is pale. Painted whole in lemon, azure, jade or ash, the 22 cars of a
  strong paint read chroma 24.8 on average over their 44 pictures, and they carried the cast to 20.0, over the
  references' band (G1 r1). The three lemon cars alone, painted again, leave the cast at 19.1 to 19.2 (G1 r3), so
  every car of a strong paint is painted again with its paint on a band.
- **One car, one paint.** A boss, a grip, a base or a seal is pale steel, slate or plum. Asked in lemon, those small
  solid parts came out gold, which the core block forbids, and they put Heat's paint on cars that strike, bring cards
  or burn Cinders (G1 r3). Lemon-white light, a lamp, a flame's heart or a flash, is light, not paint.
- **The machine rests on its deck.** The bare flatcar has no rail along its sides: its top plank lies flush on the
  deck's edge, and that plank carries the paint. Asked for "the rail along the top of the flatcar's sides", Codex's
  first pass painted a bar floating over the deck on every one of its 22 cars on the bare flatcar. Each of their 44
  pictures has a slit of background about 3 px tall under it, 412 to 2,532 clear pixels. On Over the Moon's pale rim
  that slit cost Headbutt's car its outline (G1 r2, r3).
- A number under each car gives its place in the firing order, 1 nearest the locomotive. Over each car a chip says
  what it will do when its turn comes, a glyph and a number.
- A car at work is its own picture: the hammer down, the coal blazing, the shed's door flung open, the windows bright.
  It is the car's attack pose.
- Every card's car is painted at rest, and every card whose car fires has its car at work too (the pose plan's
  `pieces`, section 7). The first ten cars are the style's, on their own bodies; the rest stand their machine on the
  bare flatcar, its rail in the card's paint (Codex's first pass, LN375).
- A junk card laid as a dead car (the Cinder, the Ear Tag) is the bare flatcar left unpainted, with its load: dead
  cinders, or her ear tag lashed down. It has no picture at work.

The paints are the mechanic's (`yard/games/last-train/mechanics/types.ts` `Paint`): each card's train data names its
own. A paint means one thing on a card: its rarity is never marked in a paint (section 5).

## 4. The run: the Devil's chart (B5.27-run-page)

His printed chart of the act's line, pinned on the cab wall: plum ink on bone paper. The line climbs the sheet from
the yards at the bottom right to the boss at the top left, since the way out of his country is up and the train heads
left (the synthesis's decision 11; `compose/chart.py` and both chart screens run so; T6 referee finding 5).

| What a glance must say | How it is drawn |
|---|---|
| Where she is | the engine itself, small, on her stop, in a lamp's glow |
| The way taken | blacked with soot, thick |
| The ways open | lit lamp-lemon, and the next stops' discs lit |
| The ways shut | washed out, each with a raspberry disc just past its switch |
| What each stop is | the railroad's sign in a bone disc, and the key in the corner in the story's words |
| Where a fight's trouble comes from | a small mark beside its sign: Ahead, Alongside, Aboard |
| Who waits at the end | the boss drawn whole at the top, with its name printed |
| Whose chart it is | the Devil's brand stamped in raspberry in the corner; Clinker's soot smudges |

Station names stand clear of the line. The trouble marks wait on ask `T2-trouble-mark`.

## 5. The controls (L61)

- **Energy** is the boiler's pressure gauge: a needle and the count.
- **End turn** is the engine's whistle on a flat disc, with "End turn" under it.
- **A card's cost** is a small gauge on its corner.
- **A card** is flat and plum, whole in the hand, its words readable. Its rarity is its frame's line and its corner
  mark, in inks that are none of the five paints and not raspberry: a plain bone line for a starter and a common,
  steel for an uncommon, the moon's lime for a rare (T6 referee finding 7: steel, jade and lemon made lemon and jade
  each mean two things on one card). A coupling mark on its foot says it can be installed.
- **A card's picture shows its car**, side-on and large, as the train carries it, over an act's night (T6 referee
  finding 8). Coal Shovel's, Steam Hammer's, Dining Car's and Runaway Boiler's, carried from draft-1, showed no car,
  and the Dining Car's had a cow at every window where nobody rides shut in: each is to be painted again from the art
  tables' words.
- Panels are flat.

**The marks** (LN305, LN311 to LN313). Each is a transit agency's wordmark in its own lettering and its own mark,
heavy slanted capitals on a deep plum outline and shadow, copying neither Caltrain's artwork nor Caltrans's:

| Mark | Key | Lettering | Its mark |
|---|---|---|---|
| The title | `logo.last_train` | LAST TRAIN, lemon | a locomotive's front seen head-on, a pair of short cow's horns on its smokebox |
| The railway | `logo.cowtrain` | COWTRAIN, cream | a cow's head with two short horns and speed lines |
| The authority | `logo.cowtrans` | COWTRANS, mint jade | a shield holding a T whose crossbar curves up like horns |

Their sources are `yard/games/last-train/art/marks/`.

## 6. Drawn in code

| Part | How |
|---|---|
| The roadbed, ties and rail on each plate; Act 3's timber trestle; the ground's shade toward the bottom edge | `compose/plates.py`, into the plate itself, so the rail is on one row at every size |
| Smoke and sparks | blurred billows streaming back to the right, lemon sparks |
| Plates, intents, chips, order numbers, brackets | flat plum panels, a glyph and a number |
| The page round the window and the hand's band | the cab's iron: deep slate, lined in pale steel, as the home and the chart draw the cab. In plum they were one violet with Act 1's sky, 54% to 61% of a fight's strong colour |
| Every figure on the stage | edged by the stage in pale steel (the skin's keyline), outside the plum line its picture carries: the moonlight the lit rim already is. A plum edge sits on the picture's own line and erases it |
| A story picture not painted yet | the act's painted place with the style's own painted figures stood in it, and what the scene holds besides drawn flat (the Devil's desk: the Low Country plate, the Devil with his ledger, Daisy, the herd; a clerk's desk, its ledger and a lantern in code) |
| Card frames, rarity, cost | flat |
| Energy, End turn, the piles, the run bar | section 5 |
| The Devil's brand | a bar with a horn curving up at each end: his own mark, never a real ranch's |
| The chart | section 4 |

The motion (asks `T6-moving-ground`, `T6-train-stage`; `yard/games/last-train/client/rail/`). The land goes by under a
train that never stops: the sky and its riders slow, the country behind the rail quicker, the track at the train's own
pace, the open ground quicker toward the eye, with painted boulders and a lost driving wheel on it now and then. The
wheels turn and the rods pump at that pace; the smoke streams back and thickens with the Heat, and past 50 the stack
burns; each car dips at the rail's joints and knocks in its turn; a highball gathers speed until strokes of light and
shade run back over the ground, and settles. A run of the train is seen car by car, in a light that goes down the
couplings. A bare flatcar is a low deck, 0.62 of a loaded car's length, and the line runs out to the window's sides, so a
long train is drawn as large as it can be; a fight opens near the engine and draws back until the caboose is in. A foe
stands on what it rides, runs on its own legs, rolls on a second track of its own, or stands on a trolley; it leaps up at
a car, and beaten it is left behind. Once in a while something as tall as the sky goes by in the haze: the drover of the
road down, the works' hoist, a rider of the clouds. The pictures cut for this are in `final/night-line/land/` and
`final/night-line/gear/`, made from the painted ones by `art/land.py`, `art/props.py`, `art/gear.py` and
`art/horses.py`.
At reduced motion, and on a frozen page, all of it stands still.

The stage. The volumetric stage Codex builds (a Theatre, LN328, LN368) plugs into the stage table's `renderer` slot
(`yard/games/last-train/client/art.tsx`) once its commit is named and merged. The slice keeps that slot open and draws
the 2D stage with the painted poses; the 2D stage stays as the fallback, without WebGL2 or with `?nowebgl`, and is what
the screen checks read.

## 7. Motion: the pose plan

`yard/games/last-train/style/poses.json`.

| Move | Painted or code | A foe | The train |
|---|---|---|---|
| Idle | painted; code `bob` | standing or running ready | the engine and each car at rest |
| Attack | painted contact frame; code `lunge` | the moment of the blow | a car firing: its own picture at work, in carriage order |
| Hit | painted; code `knock`, `shake`, `flinch` | recoiling | Daisy's own hit; a car hit shakes |
| Recover | code `recover` | the hit eased back | the car settles |
| Defeat | code `left_behind` | slides off the right edge, left behind | a destroyed car is uncoupled and left behind; the train closes up |
| Couple | code `couple` | | an installed card's car slides in from the right and couples on |
| Contact (bosses) | painted | the Hangman pointing at the car he means to take; the Hook Car's hook on the back car; the Town's newest model rolling out; the Devil's hand on the footplate | |

The plan's `pieces` ask a picture of each card's car (LN357): `char.car_<id>.idle` for every card, and
`char.car_<id>.attack` for each card whose car fires, which is every card but the junk. A new or tuned card that fires
is added there by its id; the art catalog notes one that is missing.

## 8. The asked step and one step beyond (L138)

| Direction | The asked step | One step beyond |
|---|---|---|
| LN221: "Supernatural Western meets industrial Gothic. A fully rendered side-on locomotive tearing through the underworld." | The engine as a 19th-century Western locomotive with Gothic arches on its footplate, on every fight (`3-Over-the-Moon-fight`) | The same engine wholly Gothic, a cathedral on wheels: a spire for a stack, a rose window for a headlamp, braces along the boiler, finials on every dome (`char.engine_gothic.idle`; `6-one-beyond-the-engine`, the same fight) |
| LN222: "Every installed carriage visibly changes your train." | Each installed card is its own painted car, by outline and paint, on every fight (`2-the-Steerworks-fight`) | Each car is seen working as it fires: its own picture at work (four are painted), Daisy shoving the throttle, the blow landing on the foe, and the train's smoke taking the colour of the car that fired last (`7-one-beyond-the-train-fires`, the same fight) |

Both are shown. The step beyond is not built into the kept fights: the owner picks.

## 9. Measured

`pnpm yard art check`, with the game's own references (`docs/yard/last-train/style/references.json`, written by
`compose/refs.mts`). The references are the research's 49; the accepted lines are the first game's, carried until the
owner accepts a screen of this game.

| Reading | The kept style | The line |
|---|---|---|
| Red plus orange, the cast's 34 pictures | 0.9% | at most 12.8% (the references) |
| Dominant hue of the cast | yellow 4.1%, rose 4.0%, green 3.1%, azure 2.3% | printed |
| Near-black, the cast | 14.0% | printed (the references 34.3%) |
| Chroma, the cast | 17.9 | 6.0 to 19.1 (the references) |
| Strong colour, the cast | 16.6% | the floor it sets: 11.5% |
| The busiest plate's figure band | 3.7% (Over the Moon) | at most 6.6% |
| Consistency | 34 figures, 0 faults | |
| Hues a composed screen holds | 3.86 to 4.89 | at least 3.83 |
| A screen's figure band, 1024 wide | 3.3% to 11.7% | at most 12.1% |
| A screen's figure band, 2560 wide | 5.5% to 10.4% | at most 10.7% |
| Strong colour, a screen | 17.7% (the chart) to 86.5% (the home) | the floor it sets: 17.7% |
| The weakest figure's outline | median 21.5, 11.9% of its edge under 10 | the line it sets |
| Hues a scene holds | 2.40 to 4.90 | the floor it sets: 2.40 |
| A scene's figure band | 11.6% to 22.0% | at most 22.2% at 1024 wide, 27.8% at 2560 |

The cast's chroma is near the top of the references' band: the cars' paint is what lifts it. A later batch of strongly
coloured cars is read with the kept cast in it.

Read by the cast stage (G1 r1, 2026-12-20) on Codex's 130 figures and the slice's composed screens:

| Reading | Measured | The line |
|---|---|---|
| Chroma, the cast of 130 | 20.0: the cars 21.3 on average, Runaway Boiler's car 42.8, Coal Shovel's 32.9, Bellows' 31.9 | 6.0 to 19.1 |
| Red plus orange, the cast | 1.3%, violet leading at 8.1% | at most 12.8% |
| Hues a fight screen holds, plum round the window | 3.16 to 3.62 in Acts 1 and 3 | at least 3.83 |
| Hues a fight screen holds, the cab's iron round it, each act's chosen fight | 4.10 to 4.40 | at least 3.83 |

Each fight's screen is composed from a fight that shows the act's trouble (`yard/games/last-train/art/screens.ts`
`FRAMES`): Low Country's fight with a foe ahead, one aboard and one alongside; the Steerworks' Rail Gang tearing up the
line ahead; Over the Moon's ties burning ahead, past the first turn with every flatcar's car coupled. Each act's first
frame opens one foe with no car coupled.

Read by the cast stage's band round (G1 r2, 2026-12-20), on the screens composed again:

| Reading | Measured | The line |
|---|---|---|
| Hues the intro's second scene holds, the Devil's desk stood in from painted figures | 3.76 to 3.83 (drawn in code alone: 2.09 to 2.23) | at least 2.40 |
| Over the Moon's figure band at 1280 by 720, the coupled fight | 10.4% (the first turn, its opening line in the band: 11.8%) | at most 11.4% |
| Low Country's figure band at 1280 by 720 | 12.6%: 6.0 points where the figures stand, 5.3 in the hand's band (a 1280 by 768 box: the band is 27.9% of the height) | at most 11.4% |
| The weakest figure's outline | 3 out: the hound alongside at 1024 by 768, its head under the aboard foe's plate; Headbutt's car at 1024 and 2560, a clear slit in its picture between its rail and its deck | median 21.5, 11.9% under 10 |

Read by the cast stage's last art round (G1 r3, 2026-12-20), picture by picture, on the same 130 figures, before the
54 pictures this packet's section 3 rewords are painted again:

| Reading | Measured | The line |
|---|---|---|
| Chroma, the 22 cars of a strong paint (44 pictures) | 24.8 on average; Runaway Boiler's car 42.8, the lowest Mail Car's 18.0 | |
| Chroma, the bone and bare cars (18 pictures) | 12.8 on average | |
| Chroma, the foes, people, engines and bosses (68 pictures) | 18.8 on average; the Company Town 26 to 28 | |
| The cast, if only the three lemon cars are painted again, at 15 to 18 | 19.1 to 19.2 | 6.0 to 19.1 |
| The cast, if every car of a strong paint is painted again and reads as the kept style's cast did (17.9) | 17.7 | 6.0 to 19.1 |
| The cast, if every such car reads at the band's top (19.1) | 18.1 | 6.0 to 19.1 |
| A slit of background under the deck's painted bar, each picture of a car on the bare flatcar | 44 of 44, 412 to 2,532 clear pixels, about 3 px tall; the bare flatcar itself has none | none |

The banded cars carry less of their paint onto a fight's screen, where the paints add hues to the night's one. Each
act's chosen fight held 4.10 to 4.40 hues against the line of 3.83 (G1 r1). When the cars come back, the screens are
composed again and their hues read before anything else.

## 10. The tools (P13)

Only the yard's own, in `yard/tools/art`. No new pipeline.

| Step | Tool |
|---|---|
| The jobs, from this packet and the art tables | `pnpm art:catalog --game last-train` |
| The pictures | `python3 yard/tools/art/codex_image.py batch <jobs file>` |
| The places' horizon, ground shade, roadbed and rail | `python3 art-runs/yard-last-train/style/night-line/compose/plates.py`, from `raw/night-line/painted/` into `raw/night-line/`; it holds a row for each of the three acts' places, and a fight's place has none yet |
| The finals and their manifest | `pnpm art:finals --game last-train` |
| The grown game's pictures, from the painter's files to every table that draws them | `node games/last-train/art/take-in.ts --asks <the asks' folder> --from <the painted files>` (its header says what it does) |
| The composed screens | `python3 art-runs/yard-last-train/style/night-line/compose/screens.py` |
| The references | `node art-runs/yard-last-train/style/night-line/compose/refs.mts` |
| The checks | `pnpm yard art check <folder> --game last-train`; `python3 art-runs/yard-last-train/style/night-line/compose/test_style.py` |

A vehicle's picture is asked for in a vehicle's own words (the art tables' `vehicles`): the catalog's figure grammar
says "character" and "person". A car is painted from the coal car, passed by path, so the train is one train.

## Belongs to one work

From the research's list (`docs/yard/last-train/research/belongs/`). No prompt names a game, a film, an artist or a
person.

| Row | What belongs to that work | How this style keeps off it |
|---|---|---|
| look-2, look-3 | a side-on line of four heroes against four foes, inked black, torch-lit; its panel and torch meter | one train, not a party; plum line, no black; a coloured night, no torchlight; energy as a pressure gauge |
| look-4, look-5 | three stacked floors inside a train, a burning heart on top | the train from outside, side-on, one carriage after another along one line; nothing burns on top |
| look-10 | painted figures with a banner card frame and a round cost gem | a flat plum card with rivets for rarity, the cost as a small gauge, a coupling mark |
| look-11 | a posse riding beside a train by blue moonlight | the riders are the Devil's own Drovers, enormous in the smoke; the Devil alone rides beside the footplate; the moon is lime |
| look-18, look-24 | armoured trains | a 19th-century engine, never armoured |
| look-19, rails-6, rails-37 | a train with a face and legs; a face on a smokebox | the smokebox is a smokebox; no machine has a face |
| look-20 | a side-on pixel train under pastel skies | painted; a coloured night; each carriage its card's machine |
| look-22 | a flying locomotive seen from above | on rails, side-on |
| look-25, look-26 | cutaway rooms; buildings stacked on a deck | the outside of each car, one card a car |
| underworld-48 | a rider with a flaming skull | the Devil has a face, a moustache and a hat; nothing burns on him |
| underworld-52 | a herd of red-eyed cattle chased across the sky by ghost cowboys | the riders in the smoke are his Drovers on the skyline; no cattle in the sky |
| underworld-65 | a red trickster Devil | ash-grey skin, a gentleman's clothes, never red |
| rails-16 | a roofs-and-insides train with a programmed pile | foes stand on roofs; there is no inside layer |

Draft-codex's Clinker stood near a film's small elder (two judges) and is not kept. Clinker here is draft-1's.

## The blocks the catalog reads

### Core block

```
Style: a richly painted 2D game illustration, finished like a hand-painted storybook plate: solid, weighty forms modelled with soft painted light and shade, crisp glossy highlights on iron and steel, and a clean contour line of deep plum the same weight round every shape. Shapes stay bold and simple, with big readable silhouettes. No hatching, no engraved lines, no grain, no photographic texture, no fussy small detail. Lamps, sparks and the hearts of fires are small points of lemon and white. Nothing is near black: the darkest tones are a deep slate blue and the deep plum of the line. No orange, no gold, no brass, no copper, no scarlet, no rust and no warm orange-brown anywhere: every fire burns lemon-white, pale blue or lime.
```

### Figure closing (sprites, model sheets)

```
The figure stands in a clear, cool, nearly white light that shows its own colours true: no coloured night tints it, its greys stay neutral grey, and no coloured rim of light runs round it. One flat colour on each large part, with two soft steps of shade; fur, hair and cloth are drawn as a few big shapes, never as many small strands or folds. Faces are big and clear, the eyes easy to read at a small size.
```

### Card closing (card pictures, story pictures)

```
One clear subject, large, read at a glance at a small size. The night is coloured and lit from below, never black; its colour stays in the sky, the smoke and the far distance, and the animals, people and machines in the picture keep their own colours in a clear light.
```

### Object closing (fittings)

```
One object alone, drawn as a small treasure in the same painted style, in a clear, cool, nearly white light that shows its own colours true, with no coloured rim of light.
```

### Picture closing (backgrounds), dry

```
Everything in the picture is far away, calm and softly painted, in big simple shapes that pale with distance. The whole lower three fifths of the picture, from the horizon down to the bottom edge, is open, level ground seen from the side: plain, quiet and smooth, one soft colour with only a few low tufts, stones or ruts set far apart, and nothing standing on it. No figures, no animals, no vehicles, no train and no railway track anywhere.
```

### Stage line, Act 1 (backgrounds)

```
A wide background for a side-on game scene, seen side-on at eye level. The horizon is high and dead level, two fifths of the way down the picture, straight from edge to edge. The night here is a violet dusk that never ends: the sky is deep violet at the top and pales to a clear cold blue along the horizon, lit from below by the branding fires, and the smoke in it is violet; nothing in the sky is pink or rose.
```

### Stage line, Act 2 (backgrounds)

```
A wide background for a side-on game scene, seen side-on at eye level. The horizon is high and dead level, two fifths of the way down the picture, straight from edge to edge. The night here is iron blue, the colour of a cold stove: the sky is deep blue at the top and paler azure along the horizon, lit from below by furnaces, and the steam in it is white.
```

### Stage line, Act 3 (backgrounds)

```
A wide background for a side-on game scene, seen side-on at eye level. The horizon is high and dead level, two fifths of the way down the picture, straight from edge to edge. The night here is a deep bottle green: the sky is dark bottle green at the top and paler sea green along the horizon, lit from below by a lime-green light, and the smoke in it is green.
```

### Frame line for relics

```
A single small object for a 2D game, about 60% of the canvas height, centred, in three-quarter view.
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, rails, cast shadow, reflection, glow, smoke, steam, sparks or motion lines.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no table, surface, backdrop, cast shadow, reflection or glow.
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

- **Daisy**: Her hide is creamy white with big irregular patches of a true cool cocoa brown, like strong coffee, never mauve, violet or pink and never reddish or orange; one patch covers her left eye and ear. Her muzzle and the inside of her ears are a soft greyish pink, her hooves pale ash grey, her eyes large and dark. A plain bright lemon-yellow plastic tag, a cool greenish yellow and never gold or mustard, hangs in her left ear with nothing written on it.
- **The Devil**: His face and hands are a pale ash grey, never red, with a neat white moustache and small pale lemon eyes. His shirt is white, its sleeves rolled to the elbow. His waistcoat is a deep cool raspberry pink, a bluish crimson-pink, never scarlet and never orange-red, with pale steel buttons, and a thin raspberry string tie hangs at his collar. His hat is a deep charcoal slate with a raspberry band; his trousers and tall riding boots are the same charcoal, so dark it reads as black but never pure black. His two short horns are pale bone. His thick tally book is bound in raspberry cloth.
- **The Devil riding**: His face and hands are a pale ash grey, never red, with a neat white moustache and small pale lemon eyes. His new long frock coat is a deep charcoal slate, so dark it reads as black but never pure black, worn open over a white shirt. His waistcoat is a deep cool raspberry pink, a bluish crimson-pink, never scarlet and never orange-red, and a thin raspberry string tie hangs at his collar. His hat is a deep charcoal slate with a raspberry band; his trousers and tall riding boots are the same charcoal, never pure black. His two short horns are pale bone. His horse is a glossy deep charcoal slate that reads as black and is never pure black, with long pale steel-grey highlights, small pale lemon eyes, and a raspberry saddle blanket under a charcoal saddle.
- **Clinker** (2026-12-27; a small black imp until then): His hide is a deep crimson red, his forelock and the tuft of his tail charcoal, his short horns pale bone, his heavy-lidded eyes pale lemon, the ring in his nose pale steel, his trousers charcoal with a steel buckle. His neckerchief is jade green. His shovel's blade is pale steel and its long handle pale ash wood.
- **The herd aboard**: One is black and white, one a pale dun, one a soft grey.
- **Buck**: His coat is a deep cool cocoa brown, like strong coffee, never reddish, gold or orange, going grey round his muzzle and eyes. His long curved horns are pale bone, his eyes dark, and the broken half of a plain wooden yoke on his neck is weathered silver-grey.
- **The brand hand**: His skin is grey-green like dead grass, his long dust coat pale bone, his wide hat bone grey with a deep raspberry-pink band, his neckerchief the same raspberry pink, a cool bluish pink and never scarlet, his shirt and trousers a dark neutral grey, his gloves and boots ash grey. The end of his long iron burns with a clean pale blue flame like a gas jet.
- **Model One**: Its iron is a muted grey-blue slate with pale steel rivets and bands, and one broad band of deep raspberry pink, a cool bluish pink and never scarlet, is painted round the middle of its boiler; the seams of its boiler glow lemon-white hot. Its front end is plain slate iron.
- **The hound**: Its short coat is a pale ash grey, a neutral grey with no violet in it, shading to a darker charcoal grey along its back, its muzzle and paws charcoal, its eyes glowing lime green. Its broad collar is deep raspberry pink, a cool bluish pink and never scarlet, with a small pale steel tag.
