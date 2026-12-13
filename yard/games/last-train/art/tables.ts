// Last-train's art tables: what `pnpm art:catalog --game last-train` paints and `pnpm art:finals --game last-train`
// finishes (tools/art/catalog.ts and finals.ts read this module through the game's manifest). The style stage (T6)
// wrote it for the kept style's sample: the hero, the villain on foot and riding, the stoker, the herd aboard, a foe
// of each act, the engine, ten cars, three places, the home's picture, three story pictures, and a few cards and
// fittings painted ahead of the content. The colours of each person and beast are the style packet's
// (`docs/yard/last-train/style/packet-night-line.md`, "Character colours"); a figure's `look` here is its shape. A
// vehicle's paint is in its own words here, since each car's paint is its card's.
//
// The train runs toward screen-left: the engine at the left, the caboose at the right. So the hero faces screen-left,
// and a foe alongside or aboard, facing screen-left as every enemy is painted, runs with the train (the packet, "The
// fight").
//
// The ids are the story's keys where it gives one (`player`, `villain`, `stoker`). The foes' ids and the cars' are
// this stage's: the pool (T4, A3) names its own, and the art stage after it moves these rows to them. A car's id is
// `car_<its card's id>`.
//
// A figure's `height` is its idle's share of the hero's idle on the finals' canvas, which sets its pixels. The size
// a vehicle is drawn at is the client's: the engine by the train's fit, each car by one length (the packet, "The
// train's fit").

import type { GameArt, TableCtx } from "../../../tools/art/catalog.ts";
import { tablesFromData } from "../../../tools/art/catalog.ts";
import type { ArtTables, Picture } from "../../../tools/art/jobs.ts";
import { SIZE, cardPicture, relicPicture } from "../../../tools/art/jobs.ts";
import type { Repaint } from "../../../tools/art/scenes.ts";
import { placePicture } from "../../../tools/art/scenes.ts";

const WORLD = "a comic Western game set in Cow Hell, the underworld where dead cattle go, which a cow is escaping on a stolen steam train";
const LEFT = "three-quarter view facing screen-left";

const DAISY =
  "A plain, lean, bony dairy cow on four legs: a long straight back, big square hip bones, a deep barrel body, a small udder, thin straight legs with neat hooves, and a long tail with a tuft. Her head is long and calm, with big dark eyes under heavy lids and a level, dry, unimpressed look, and big ears held out sideways; she has no horns. She has no brand, no clothes, no harness and no bell. She is plainly a real animal drawn in a painted style, not a mascot: never standing upright, no hands, no smile";

const DEVIL =
  "A very tall, lean gentleman, a head taller than any man, long-legged and narrow, with a long lean face, a neat moustache and a thin, polite smile. He wears a wide flat-brimmed hat with two holes cut in its crown, and two short curved horns come up through them. He is in his shirtsleeves, with a waistcoat and a string tie and no coat, in trousers and tall riding boots. He is not a monster: no tail, no wings, no fangs, no hooves, no red skin; only the horns through his hat";

/** The frame of a vehicle's picture: side-on, whole, its wheels on one line. */
const VEHICLE_FRAME = "One wide 2D game sprite of a whole railway vehicle, side-on in exact profile, the whole of it in frame from end to end, centred, filling about 85% of the canvas width, with clear margins on every side.";

/** A car painted from another car of the same train, passed by path, so its trucks, wheels, length and iron match. */
const CAR_REFERENCE =
  "The reference image is the side view of one car of a train. Paint another car of the same train in the same painted style, at the same scale and the same length from coupler to coupler, on the same two small four-wheeled trucks with the same pale steel wheels and the same slate iron frame; only what the car carries and its paint are new, as described below. This is a new image, not an edit of the reference.";

/** A car at work, painted from its own picture at rest. */
const FIRING_REFERENCE =
  "The reference image is the side view of one railway car at rest. Paint that same car again, matching its shape, length, wheels, trucks, paint and every part exactly, at the same scale and in the same place on the canvas, now at work as described below. This is a new image, not an edit of the reference.";

const CAR_BODY = "A railway car on two small four-wheeled iron trucks whose wheels all sit on one straight line along the bottom, with a coupler at each end. Its frame and trucks are a muted slate-blue iron with one fine jade-green lining stripe and pale steel wheels. No rails, no smoke, nobody on it.";

type Car = { readonly name: string; readonly what: string; readonly firing?: string };

/**
 * The cars: one a card, painted by what its card does. Lemon makes Heat, azure strikes, jade brings cards and energy,
 * bone white works the train itself. The first six are draft-1's pictures, carried.
 */
const CARS: Readonly<Record<string, Car>> = {
  car_empty: { name: "A free carriage", what: "A plain empty flatcar: a low flat bed of pale ash-grey planks with low plank sides, nothing on it." },
  car_caboose: {
    name: "The caboose",
    what: "A caboose, the last car of the train: a short wooden car with a small raised cupola on its roof, pale ash-grey wooden sides with jade lining, small square windows lit lemon-white, a little railed platform at each end and a lemon-white tail lamp at the back.",
  },
  car_coal_shovel: {
    name: "Coal Shovel's car",
    what: "A coal car: a low open wagon heaped high with coal, lemon-white embers glowing between the lumps, and a big iron coal shovel stuck upright in the heap. Its wooden sides are freshly painted a bright lemon yellow, the colour of the cars that make Heat.",
    firing: "the whole heap of coal blazing lemon-white from within, far brighter than at rest, with a fountain of lemon-white embers leaping up from it and the shovel tossed up above the heap, scattering glowing coals",
  },
  car_steam_hammer: {
    name: "Steam Hammer's car",
    what: "A steam-hammer car: a flatcar carrying a tall pale steel steam-hammer frame like a pile driver, two upright girders with a heavy iron hammer head raised between them, a small boiler and pipes at its foot. Its girders and its flatcar's sides are freshly painted a bright azure blue, the colour of the cars that strike.",
    firing: "the heavy hammer head slammed all the way down onto its anvil block, with a burst of lemon-white sparks flying out sideways from the blow and two jets of white steam shooting from its cylinder",
  },
  car_salvage_crew: {
    name: "Salvage Crew's car",
    what: "A salvage car: a flatcar with a small wooden tool shed at one end, a hanging lantern glowing lemon-white, and a pile of salvaged scrap iron, spare wheels and rail ends lashed down with rope. Its tool shed and its flatcar's sides are freshly painted a bright jade green, the colour of the cars that bring cards and energy.",
    firing: "the tool shed's door flung wide open with bright lemon-white light pouring out of it, the lantern swinging, and one salvaged cogwheel tossed up into the air above the scrap pile, the ropes snapped loose",
  },
  car_dining_car: {
    name: "Dining Car's car",
    what: "A short dining car: a closed passenger car with a gently curved roof, its wooden sides freshly painted a bright jade green, the colour of the cars that bring cards and energy, and a row of tall windows lit lemon-white from inside, white tablecloths and table lamps showing through them; nobody inside.",
    firing: "every window blazing far brighter lemon-white than at rest, the end door standing open with light spilling out, and three small puffs of white steam rising from the roof vents",
  },
  car_runaway_boiler: {
    name: "Runaway Boiler's car",
    what: "A boiler car: a flatcar carrying one fat horizontal riveted boiler tank lying lengthwise, bulging with pressure, with a big round pressure gauge on its side, a safety valve on top with a small plume of white steam, and seams that glow lemon-white. The boiler tank and its flatcar's sides are freshly painted a bright lemon yellow, the colour of the cars that make Heat, with pale steel bands round the tank.",
  },
  car_double_shift: {
    name: "Double Shift's car",
    what: "A flywheel car: a flatcar carrying two big identical spoked pale steel flywheels standing upright side by side along its length, joined to each other by one long steel connecting rod, with a small shift bell on a post between them. Its flatcar's sides and the flywheels' frames are freshly painted bone white, the colour of the cars that work the train itself.",
  },
  car_dead_mans_switch: {
    name: "Dead Man's Switch's car",
    what: "A switch car: a flatcar with one very tall railway switch lever standing upright at its middle in a curved steel quadrant frame, a round grip handle at its top and a heavy counterweight at its foot, and one small signal lamp on a short post glowing lemon-white. Its flatcar's sides and the lever's frame are freshly painted bone white, the colour of the cars that work the train itself.",
  },
  car_coupling_rod: {
    name: "Coupling Rod's car",
    what: "A turntable car: a flatcar carrying a low round turntable ring of pale steel lying flat on its bed, with one long heavy steel coupling rod resting across it on two cradles, a big coupling hook at each end of the rod. Its flatcar's sides and the turntable's rim are freshly painted bone white, the colour of the cars that work the train itself.",
  },
};

const ENGINE_LOOK =
  "The Devil's own steam locomotive and its coal tender, coupled, side-on in exact profile facing screen-left, the whole engine in frame from the tip of the cowcatcher at the left to the back of the tender at the right: a long, tall nineteenth-century American steam locomotive with a big cowcatcher at the front, a big square headlamp on the smokebox, a tall flared smokestack, a long boiler with a steam dome and a sand dome, a bell, four large spoked driving wheels in a row joined by one long connecting rod, and two small leading wheels. Behind the boiler, where a cab would be, is an open footplate: a flat, bare iron deck at the height of the top of the driving wheels, completely open on the near side from the deck up to the roof, with no wall, no door, no window and no railing on the near side, under a curved roof held up by four slim iron corner posts. The deck is long and tall enough for a cow to stand on it, and it is empty: nobody and nothing stands on it. Behind the footplate a low tender heaped with coal, on two small four-wheeled trucks. All the wheels sit on one straight line along the bottom. No face on the smokebox, no legs, no driver, no smoke, no steam, no rails";

const ENGINE_PAINT =
  "Its iron is a glossy, muted slate: a dark greyish blue that reads as black at a distance but is never near black, its tops and curves catching long pale steel-grey highlights. Its four big driving wheels are painted a deep cool raspberry pink (a bluish crimson-pink, never scarlet, never orange-red) with pale steel rims; its connecting rod, rails, bands and cowcatcher are pale steel; its headlamp glass glows lemon-white; the tender's side carries one fine raspberry lining stripe.";

export const art: GameArt = {
  world: WORLD,
  game: "a comic Western card game set in Cow Hell, the underworld where dead cattle go, which a cow is escaping on a stolen steam train",
  cast: {
    player: {
      name: "Daisy",
      kind: "Daisy, a dairy cow who died, went to Cow Hell and stole the Devil's own train",
      noun: "cow",
      look: DAISY,
      hero: true,
      facing: "left",
      wide: true,
      poses: {
        idle: "standing four-square in exact profile facing screen-left, head up and level into the wind, ears blown back toward screen-right, calm and watchful, tail streaming back toward screen-right",
        attack: "the contact frame of a hard shove: in exact profile facing screen-left, leaning her whole weight forward, head lowered and thrust forward toward screen-left so her forehead leads, one front hoof stamped down hard in front of her, ears flattened back, eyes narrowed and set",
        hit: "struck from screen-right, from behind: jolted forward and down in exact profile facing screen-left, her hind end knocked up, her head turned back over her shoulder toward screen-right with her eyes squeezed shut and her ears pinned back, one hind hoof lifted off the ground",
      },
    },
    villain: {
      name: "The Devil",
      kind: "the Devil, a courteous old cattleman who bought every cow in Cow Hell",
      noun: "gentleman",
      look: `${DEVIL}. He holds a small thick tally book closed against his chest in one hand, and his other thumb is hooked in his waistcoat pocket`,
      from: "idle",
      height: 1.7,
      poses: {
        idle: `standing very straight with his weight on one hip, looking down toward screen-left with polite interest, the tally book held against his chest; ${LEFT}`,
      },
    },
    stoker: {
      name: "Clinker",
      kind: "Clinker, the stoker of the Devil's own engine, a small imp",
      noun: "imp",
      look: "A small imp about as tall as a man's knee, round-bellied and short-legged, with a big round head, two stubby horns, big round eyes, a wide mouth, long thin arms with big hands and a thin pointed tail. He carries a coal shovel taller than he is, held upright beside him",
      from: "idle",
      facing: "right",
      height: 0.6,
      poses: {
        idle: "standing in three-quarter view facing screen-right, leaning on the upright shovel with both hands, looking up, unimpressed",
      },
    },
    herd: {
      name: "The herd aboard",
      kind: "the herd aboard, three cows the stolen train has picked up",
      noun: "cows",
      look: "Three cows standing close together side by side in a row, braced against the wind with their eyes half shut, plainly glad to be going. One is old and bony. They are real cattle drawn in a painted style, on four legs, with no tags, no brands and no clothes. It is read by its silhouette: three cows in a row",
      from: "idle",
      wide: true,
      height: 0.8,
      poses: {
        idle: "standing in a row, all three side-on in exact profile facing screen-left, their hooves on one level line, their ears and tails blown back toward screen-right; nothing under their hooves: no roof, no car, no floor",
      },
    },
    brand_hand: {
      name: "The brand hand",
      kind: "a brand hand, one of the Devil's stockyard crew, an imp",
      noun: "imp",
      look: "A lanky, stooped imp as tall as a man, with very long thin limbs, knobbly knees and elbows, two small horns, a long narrow face and a sly grin of small teeth. He wears a long dust coat with a ragged hem, a wide flat-brimmed hat with a band, a neckerchief and heavy work gloves, and carries a long iron branding iron as long as he is tall, its end shaped into a short bar with a small curved horn rising at each end. It is read by its silhouette: a tall stooped figure in a long coat and a hat, with a long pole",
      from: "idle",
      height: 1.6,
      poses: {
        idle: `standing stooped and sly, the long branding iron held upright in both gloved hands, its burning end up beside his hat; ${LEFT}`,
        attack: `the contact frame of a downward strike: lunging toward screen-left, the long branding iron swung down in both hands at arm's length, its burning end thrust forward low at the height of his knees; ${LEFT}`,
        hit: `struck from screen-left: jolted backward, hat knocked askew, knees buckling, the branding iron flung up and away from him in one hand; ${LEFT}`,
      },
    },
    model_one: {
      name: "Model One",
      kind: "Model One, a brand-new works machine from the Devil's foundries",
      noun: "machine",
      look: "A squat iron steam machine on four small flanged rail wheels, as tall as a man and twice as wide, with a fat riveted boiler body lying lengthwise, a short stack, one small round pressure gauge high on its side, and two long jointed iron crane arms ending in heavy grab claws. Its front end, toward screen-left, is a plain smooth domed boiler end with nothing on it at all: no gauge, no grate, no grille, no lamp, no door, nothing that could read as an eye or a mouth. It is a machine, not an animal or a person: no face, no eyes, no mouth, no teeth, no legs. It is read by its silhouette: a fat boiler on wheels with two long arms",
      from: "idle",
      wide: true,
      act: 2,
      height: 1.3,
      poses: {
        idle: `standing on its four wheels, both crane arms raised and folded, grab claws open; ${LEFT}`,
        attack: `the contact frame of a smash: one crane arm slammed down and forward at full reach toward screen-left with its grab claw closed, the other arm raised behind; its whole body tipped forward on its front wheels; ${LEFT}`,
        hit: `struck from screen-left: rocked back onto its back wheels, both crane arms flung up and bent the wrong way, a rivet popping off; ${LEFT}`,
      },
    },
    hound: {
      name: "The hound",
      kind: "one of the Devil's hounds, a huge hunting hound",
      noun: "hound",
      look: "A huge lean hunting hound as big as a pony, built like a greyhound, with a deep narrow chest, long thin legs, a long narrow head with long jaws, ears laid back and a long whip tail. It wears a broad collar with a small tag. It is read by its silhouette: a long, lean hound",
      from: "idle",
      wide: true,
      act: 3,
      height: 1,
      poses: {
        idle: "running flat out in exact profile facing screen-left, all four legs gathered under it in mid-stride, head low and level, ears back, tail streaming out straight behind",
        attack: "the contact frame of a lunge: at full stretch in mid-leap toward screen-left, front legs reaching forward, long jaws wide open, ears flat, tail streaming; exact profile facing screen-left",
        hit: "struck from screen-left: thrown back onto its haunches, head twisted away and jaws shut, legs splayed, tail tucked; exact profile facing screen-left",
      },
    },
    // The engine and each car are figures of the stage: the shell stands each by its feet and its height, so a car
    // coupling on, firing and leaving are the stage's own beats. Their pictures are made below (`vehicles`), in a
    // vehicle's own words; these rows give the finals their facing and their pixels.
    engine: { name: "The engine", kind: "the Devil's own steam locomotive and its tender", look: ENGINE_LOOK, from: "idle", wide: true, facing: "left", height: 1.1, poses: { idle: "at rest on the line, side-on" } },
    engine_gothic: { name: "The engine, one step beyond", kind: "the Devil's own steam locomotive and its tender", look: ENGINE_LOOK, from: "idle", wide: true, facing: "left", height: 1.15, poses: { idle: "at rest on the line, side-on" } },
    // The Devil riding, Act 3's boss, as tall as the engine (story 3.2): his pictures are made below (`rider`).
    devil_rider: { name: "The Devil riding", kind: "the Devil on his horse", look: DEVIL, from: "idle", wide: true, act: 3, height: 1.9, poses: { idle: "galloping", attack: "reaching", hit: "rearing" } },
    ...Object.fromEntries(
      Object.entries(CARS).map(([id, c]) => [id, { name: c.name, kind: "a railway car", look: c.what, from: "idle" as const, wide: true, facing: "left" as const, height: 0.9, poses: { idle: "at rest on the line, side-on", ...(c.firing === undefined ? {} : { attack: c.firing }) } }]),
    ),
  },
  panels: {
    // The home between fights: the cab, shown whole, with Daisy and Clinker standing in it. A picture shown whole and
    // not a fight's plate, so it is a panel. Painted again from draft-1's cab with the lower half kept plain where the
    // two stand.
    home_cab: {
      act: 1,
      scene:
        "The inside of the cab of the Devil's steam locomotive, seen side-on, a cosy cramped iron room at night: on the left the round firebox door in the back of the boiler, half open, its fire glowing lemon-white; gauges, valves and a long throttle lever on the boiler's back; a whistle cord hanging from the roof; on the right wall a large printed railroad chart pinned up beside a window, and a long charcoal frock coat hanging on an iron hook; through the windows a violet night sky glowing rose low down. The iron walls are deep slate blue with raspberry-pink lining stripes, the wooden floor pale ash. Nobody is in the cab.",
      // Painted twice from draft-1's cab: the first repaint moved the fittings up and took the lining to raspberry; the
      // home's screen still read busier where the two stand than the art check's screens line, so the second calms it.
      repaint: {
        from: "home_cab.r1.png",
        change:
          "the whole lower two thirds of the picture is plain and calm: a wide bare floor of pale ash planks drawn with only three long plank lines, and above it a plain, smooth slate-blue wall with no rivets, no pipes and no panel lines; the firebox door is one plain round door with no rivets round it and no pipes under it, and the lever beside it is one simple shape; the coat is one simple shape with no buttons; the windows show a clear jade-green and rose dawn sky",
      },
    },
    // The intro's first picture (story 8.1), draft-1's picture, carried: the owner's first clause is its caption.
    intro_road: {
      act: 1,
      scene:
        "The first picture of the story, the road down. Night. A long dusty road winds down a canyon toward a violet glow far below. A long line of cattle walks down it nose to tail, driven by enormous dark riders on horseback, as tall as the canyon walls, whose hats are lost in violet smoke. Near the front of the line, a brown-and-white dairy cow with a lemon-yellow ear tag is turned half round, looking back up the road at the last pale rose light on the rim above. The cattle are all real cattle, on four legs.",
      cast: [{ file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" }],
    },
    // Act 1's midpoint (story 7.1): he rides up beside the cab. The train heads screen-left, as in every fight.
    devil_rides_up: {
      act: 1,
      scene:
        "Side-on, a long slate-blue steam locomotive with raspberry-pink driving wheels runs toward screen-left across pale dust and grey-green dead grass, under a deep violet dusk sky that glows rose along the horizon, with a small lime-green full moon high up. A brown-and-white dairy cow with a lemon-yellow ear tag stands on the engine's open footplate, looking round at the rider. Beside the footplate, on the near side, a very tall gentleman rides a huge charcoal horse at a gallop toward screen-left, keeping pace, touching the brim of his wide hat to her with two fingers and smiling politely; he is in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his hat. The cow keeps her own cream and cocoa-brown colours and the man his white, raspberry and charcoal: the violet of the dusk stays in the sky and the dust. The ground is bare: no bones, no skulls, no fences near.",
      cast: [
        { file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" },
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman in shirtsleeves and a wide hat" },
        { file: "char.engine.idle.png", who: "the locomotive", place: true },
      ],
    },
    // Act 3's opening (story 7.3): the owner's own sentence in one picture (LN221). From draft-2's panel, in this style.
    act3_open: {
      act: 3,
      scene:
        "Side-on and from a little below, a long slate-blue steam locomotive with raspberry-pink driving wheels thunders toward screen-left across a tall wooden trestle bridge high over a canyon of violet rock, sparks streaming back from its stack. The trestle behind it is on fire: tall lemon-white flames with pale lime edges climb its timbers at the right of the picture. A huge lime-green full moon hangs below the bridge, down in the canyon, shining up through the trestle's timbers. The night sky is a deep bottle green, with pale rose and lemon first light along a far rim. Beside the engine, galloping in the air level with its footplate and as tall as the engine itself, an enormous gentleman on an enormous charcoal horse rides toward screen-left, one long arm reaching out for the footplate; he is in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat. A brown-and-white dairy cow with a lemon-yellow ear tag stands on the engine's open footplate, facing forward, not looking at him. Far off in the green smoke, enormous dark riders on horseback, as tall as hills.",
      cast: [
        { file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" },
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman in shirtsleeves and a wide hat" },
        { file: "char.engine.idle.png", who: "the locomotive", place: true },
      ],
    },
  },
  // The finals' hero is Daisy, a cow: her idle stands 0.24 of a plate's height on the finals' canvas (452 px), which
  // sets every figure's pixels by its `height`. The stage a fight is drawn on is the client's (the packet, "The fight").
  finals: { stage: { head: 0.4, feet: 0.64, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92] } },
};

/**
 * The three places, one an act (story 5.2). The generator's picture goes to `raw/<style>/painted/`;
 * `art-runs/yard-last-train/style/night-line/compose/plates.py` puts its horizon on the rail's row and draws the
 * roadbed and the rail, and writes the plate the finals finish (the packet, "The places").
 */
const PLACES: Readonly<Record<string, { readonly act: number; readonly scene: string; readonly repaint?: Repaint }>> = {
  "bg/low_country/line": {
    act: 1,
    scene:
      "The Low Country, the bottom of Cow Hell. Along the horizon, long rows of empty cattle pens and stockyard fences in plum-violet silhouette, a few dead trees, and small clean pale blue branding fires burning like gas flames on posts. In the sky, enormous dark riders on horseback, as tall as hills, half lost in violet smoke, and a small lime-green full moon high up near the top of the picture. The moon is a third of the way down the sky, well clear of the top edge. The lower third of the sky, down to the horizon, is a wide band of clear rose pink. The ground below the horizon is a soft sage green, the colour of dead grass, plainly green and not grey, with a few bone-pale patches of dust.",
    // The first painting's ground was bone grey and its sky violet to the horizon: a fight on it held 2.5 hues, two
    // of them the sky's (the art check's screens line asks 3.83). Painted again from it, the place the same.
    // The second painting put the moon at the picture's top edge, behind the run bar: painted a third time from it.
    repaint: {
      from: "bg.low_country.line.r2.png",
      change: "the small lime-green full moon sits lower in the sky, a third of the way down from the top edge to the horizon, well clear of the top edge, in the left half of the picture; nothing else changes",
    },
  },
  "bg/steerworks/flats": {
    act: 2,
    scene:
      "The Steerworks, the Devil's works on the slag flats. Along the horizon, foundries, rolling mills, cranes and tall chimneys stacked like haystacks in iron-blue silhouette, their furnace mouths burning blue-white, with white steam rising from them. A huge lime-green full moon sits exactly on the horizon behind the works, half of it showing, its light catching the edges of the steam. Far off, a whole town of chimneys and sheds rolls along on great iron wheels as tall as houses. The ground below the horizon is pale blue-green slag with a few dark cinder ruts.",
  },
  "bg/over_the_moon/trestles": {
    act: 3,
    scene:
      "Over the Moon, the high range at the rim of Cow Hell, so high that the moon is below it. Along the horizon, far canyon rims of violet rock, with pale rose and lemon first light along the farthest rim, and one far wooden trestle bridge burning with tall lemon-white flames. In the sky, enormous dark riders on horseback, as tall as hills, half lost in green smoke. There is no moon in the sky. The ground below the horizon is a level shelf of pale ash-grey grass and violet rock, and from a wide crack in it just under the horizon a strong lime-green glow shines upward, as if a huge moon were below the ground.",
  },
};

/** The Devil's model figure, passed to the pictures that show him. */
const DEVIL_RIDER_REFERENCE =
  "The reference image is a full-length figure of this gentleman on foot. Paint the same man, matching his face, moustache, hat, horns, clothes, colours and proportions exactly, now on horseback as described below. This is a new image, not an edit of the reference.";

/**
 * Cards and fittings painted ahead of the content, for the style's sample: the pool (T4, A3) has no card yet. Each
 * is dropped here when the content holds a card or relic of its id, whose brief is then `subjects/cards.json`'s. The
 * first four cards are draft-1's pictures, carried.
 */
const AHEAD_CARDS: Readonly<Record<string, { readonly subject: string; readonly sheets?: readonly { readonly who: string; readonly file: string }[] }>> = {
  coal_shovel: { subject: "in the cab of a steam locomotive at night, a small soot-black imp with a jade-green neckerchief flings a big shovelful of coal into the open round firebox door, which blazes lemon-white; sparks fly; the cab's iron walls are deep slate blue" },
  steam_hammer: { subject: "in a foundry, a huge pale steel steam hammer slams down onto a bar of lemon-white hot iron on an anvil, a burst of lemon and white sparks flying; blue-grey slag walls and white steam behind" },
  dining_car: { subject: "a short jade-green dining car of a train at night, seen side-on from outside as it rushes along, its row of tall windows lit lemon-white from inside, and at every window the head of a cow riding along looking out at the night with her ears blown back, content. The cows are real cattle: no hands, no mugs, no clothes" },
  runaway_boiler: { subject: "a huge riveted lemon-yellow boiler shaking on its flatcar, its safety valves screaming white steam, its seams glowing lemon-white, as the train crosses a burning wooden trestle high over a violet canyon under a lime-green moon" },
  coupling_rod: {
    subject:
      "seen side-on at night, two railway cars of a moving train swap places in mid-air over the track: a bright azure-blue steam-hammer car and a bright lemon-yellow coal car arc past each other, lifted on one long pale steel coupling rod that turns like the hand of a clock, lemon-white sparks flying from its two hooks. Behind them a deep bottle-green night sky and far violet canyon rims. Only the two cars and the rod are in the picture: no locomotive, no driver, no animals and no people",
  },
  double_shift: {
    subject:
      "seen side-on at night, a bone-white flatcar carrying two big pale steel flywheels spinning so fast their spokes blur, joined by one long connecting rod, with a small bell on a post ringing between them and a ring of lemon-white sparks round each wheel. Behind it an iron-blue night sky, white steam, and far foundry chimneys in iron-blue silhouette. Only the one flatcar is in the picture: no locomotive, no driver, no animals and no people",
  },
};
const CARRIED_CARDS = new Set(["coal_shovel", "steam_hammer", "dining_car", "runaway_boiler"]);

const AHEAD_RELICS: Readonly<Record<string, string>> = {
  headlamp: "a big locomotive headlamp: a square iron lamp box of muted slate blue with a round glass lens glowing lemon-white, a little chimney on top and a bracket below to bolt it onto an engine, with pale steel bolts and one raspberry-pink lining stripe",
  bell: "a locomotive bell in its yoke: a big pale steel bell hung in a curved slate-blue iron yoke on a bracket, with a short jade-green pull rope, polished and gleaming",
  big_whistle: "a big steam whistle: a tall pale steel whistle with three chimes of different lengths side by side on one slate-blue valve, with a short lever and a jade-green pull cord",
};

/** A vehicle's picture, in a vehicle's own words, in place of the data's figure picture of the same key. */
function vehicle(ctx: TableCtx, o: { readonly id: string; readonly pose: string; readonly lines: readonly string[]; readonly reference?: { readonly sentence: string; readonly file: string }; readonly act?: number }): Picture {
  return {
    key: `char/${o.id}/${o.pose}`,
    kind: "char",
    need: "figure",
    file: `char.${o.id}.${o.pose}`,
    size: SIZE.landscape,
    transparent: true,
    head: [o.reference?.sentence ?? "", VEHICLE_FRAME, ...o.lines],
    body: [...ctx.recipe.style("figure", o.act ?? 1, { hero: false, accent: "one small detail of the vehicle" }), ctx.recipe.spriteBackground],
    ...(o.reference === undefined ? {} : { refs: [{ raw: o.reference.file }] }),
  };
}

/** Every vehicle's pictures: the engine, the engine one step beyond (L138), and each car at rest and, where given, firing. */
function vehicles(ctx: TableCtx): readonly Picture[] {
  const out: Picture[] = [
    vehicle(ctx, { id: "engine", pose: "idle", lines: [`From ${WORLD}: ${ENGINE_LOOK}. ${ENGINE_PAINT} The roof posts of the footplate are joined at their tops by small pointed arches.`] }),
    // One step beyond the asked look (L138, LN221): the same engine wholly Gothic, as a cathedral on wheels.
    vehicle(ctx, {
      id: "engine_gothic",
      pose: "idle",
      reference: {
        sentence:
          "The reference image is the side view of a steam locomotive and its tender. Paint that same locomotive again, at the same scale and in the same place on the canvas, with the same wheels, the same length, the same open footplate, the same tender and the same colours, and change only its ironwork as described below. This is a new image, not an edit of the reference.",
        file: "char.engine.idle.png",
      },
      lines: [
        `From ${WORLD}: ${ENGINE_LOOK}. ${ENGINE_PAINT} Its ironwork is Gothic, like a cathedral on wheels: the smokestack is a slender spire ringed with small pointed finials; the headlamp is a round rose window of lemon-white glass in an iron tracery frame; a row of slim flying buttresses braces the boiler along its side; the domes end in pointed finials; the cowcatcher is a row of tall lancet arches; and the footplate's roof is a steep pointed roof on four slim clustered columns with pointed arches between them. Every part is still big, simple and readable, with no fussy small detail.`,
      ],
    }),
  ];
  const ids = Object.keys(CARS);
  for (const id of ids) {
    const c = CARS[id]!;
    // A car is painted from a car already kept, so the train is one train: the coal car, draft-1's, for every new one.
    out.push(vehicle(ctx, { id, pose: "idle", lines: [`From ${WORLD}: ${c.what} ${CAR_BODY}`], ...(id === "car_coal_shovel" ? {} : { reference: { sentence: CAR_REFERENCE, file: "char.car_coal_shovel.idle.png" } }) }));
    if (c.firing !== undefined) out.push(vehicle(ctx, { id, pose: "attack", reference: { sentence: FIRING_REFERENCE, file: `char.${id}.idle.png` }, lines: [`From ${WORLD}: ${c.what} ${CAR_BODY}`, `At work: ${c.firing}.`] }));
  }
  return out;
}

/** The Devil riding (Act 3's boss, story 3.2): painted from his figure on foot, so he is one man; then each pose from the rider's idle. */
function rider(ctx: TableCtx): readonly Picture[] {
  const who = `From ${WORLD}: the Devil riding beside the train. ${DEVIL}. He rides a huge, lean, long-legged horse at a full gallop, with a plain saddle and a saddle blanket.`;
  const paint = ctx.recipe.paint("The Devil riding") ?? "";
  const body = [...ctx.recipe.style("figure", 3, { hero: false, accent: "one small detail of the rider" }), ctx.recipe.spriteBackground];
  const frame = "One full-body 2D game character sprite of one rider on one horse, the whole horse and rider in frame from the top of the hat to the hooves and from nose to tail, centred, filling about 80% of the canvas width, with clear margins.";
  const pose = (name: string, words: string, ref: { readonly sentence: string; readonly file: string }): Picture => ({
    key: `char/devil_rider/${name}`,
    kind: "char",
    need: "figure",
    file: `char.devil_rider.${name}`,
    size: SIZE.landscape,
    transparent: true,
    head: [ref.sentence, frame],
    pose: words,
    body: [who, paint, ...body],
    refs: [{ raw: ref.file }],
  });
  const again = { sentence: "The reference image is this rider and his horse. Paint the same rider and the same horse, matching his face, hat, horns, clothes and colours and the horse's shape and colour exactly, now in the pose below. This is a new image, not an edit of the reference.", file: "char.devil_rider.idle.png" };
  return [
    pose("idle", "the horse at a full gallop in exact profile facing screen-left, all four hooves off the ground; he sits easy and upright in the saddle, reins in one hand, touching the brim of his hat with two fingers of the other, smiling politely toward screen-left", { sentence: DEVIL_RIDER_REFERENCE, file: "char.villain.idle.png" }),
    pose("attack", "the contact frame of a grab: the horse at a full gallop in exact profile facing screen-left; he leans far out of the saddle toward screen-left, one long arm stretched out at full reach with the hand open to seize something, the other hand on the reins, his smile gone thin", again),
    pose("hit", "struck from screen-left: the horse rearing back on its hind legs in profile facing screen-left, its head thrown up; he is rocked back in the saddle, one hand clamping his hat to his head, the other hauling on the reins, his eyes shut", again),
  ];
}

/** The data's tables, with the vehicles in their own words, the rider, the places, and the cards and fittings painted ahead of the content. */
export function artTables(ctx: TableCtx): ArtTables {
  const t = tablesFromData(ctx, art);
  const own = [...vehicles(ctx), ...rider(ctx)];
  const mine = new Map(own.map((p) => [p.key, p]));
  const places: Picture[] = Object.entries(PLACES).map(([key, p]) => {
    const file = key.replaceAll("/", ".");
    return { ...placePicture({ key, kind: "place", file, act: p.act, scene: p.scene, ...(p.repaint === undefined ? {} : { repaint: p.repaint }) }, ctx.recipe), out: `painted/${file}.png` };
  });
  const ahead: Picture[] = [
    ...Object.entries(AHEAD_CARDS)
      .filter(([id]) => !(id in ctx.content.cards))
      .map(([id, c]) => cardPicture({ key: `card/${id}`, file: `card.${id}`, subject: c.subject, game: art.game, ...(c.sheets === undefined ? {} : { sheets: c.sheets }) }, ctx.recipe)),
    ...Object.entries(AHEAD_RELICS)
      .filter(([id]) => !(id in ctx.content.relics))
      .map(([id, subject]) => relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject }, ctx.recipe)),
  ];
  const pictures = [...t.pictures.map((p) => mine.get(p.key) ?? p), ...own.filter((p) => !t.pictures.some((q) => q.key === p.key)), ...places, ...ahead];
  return { ...t, pictures, notes: [...t.notes, `carried from draft-1, not painted from this packet: ${[...CARRIED_CARDS].map((c) => `card.${c}`).join(", ")}, sheet.player, char.stoker.idle, panel.intro_road, and the cars car_empty, car_caboose, car_coal_shovel, car_steam_hammer, car_salvage_crew, car_dining_car at rest`] };
}
