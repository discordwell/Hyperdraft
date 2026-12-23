// Last-train's art tables: what `pnpm art:catalog --game last-train` paints, `pnpm art:finals --game last-train`
// finishes and `pnpm art:handoff --game last-train` hands to the painter (tools/art/catalog.ts, finals.ts and handoff.ts
// read this module through the game's manifest). The style stage (T6) wrote it for the kept style's sample; the slice
// (T7) gave words to every picture the game draws: each card's car at rest and at work, the three logos, the bosses, the
// fights' places and the act seams' pictures (LN375, LN374). The colours of each person and beast are the style packet's
// (`docs/yard/last-train/style/packet-night-line.md`, "Character colours"); a figure's `look` here is its shape. A
// vehicle's paint is in its own words here, since each car's paint is its card's.
//
// The pictures are Codex's to paint (LN371, LN374): the handoff reads the words below from the `art` data (a figure's
// look and pose, a place's and a panel's scene, a logo's subject), so a picture whose words change here is listed there
// as changed. A picture to paint again from changed words says so in its comment, with the row that asks for it.
//
// The train runs toward screen-left: the engine at the left, the caboose at the right. So the hero faces screen-left,
// and a foe alongside or aboard, facing screen-left as every enemy is painted, runs with the train (the packet, "The
// fight").
//
// The ids are the story's keys where it gives one (`player`, `villain`, `stoker`) and the content's for its foes and
// cards. A car's id is `car_<its card's id>`. `brand_hand`, `model_one`, `hound` and `devil_rider` are the style's
// sample figures, painted before the content named its own.
//
// A figure's `height` is its idle's share of the hero's idle on the finals' canvas, which sets its pixels. The size
// a vehicle is drawn at is the client's: the engine by the train's fit, each car by one length (the packet, "The
// train's fit").

import type { GameArt, TableCtx } from "../../../tools/art/catalog.ts";
import { tablesFromData } from "../../../tools/art/catalog.ts";
import type { ArtTables, Picture, Skip } from "../../../tools/art/jobs.ts";
import { SIZE, cap, cardPicture, isSkip, relicPicture, sentence } from "../../../tools/art/jobs.ts";
import { personBust } from "../../../tools/art/people.ts";
import type { GrownFigure, Like } from "./grown.ts";
import { readGrown } from "./grown.ts";

/** The grown game's cards, foes, riders and fittings, in the words their pictures were painted from (take-in.ts). */
const GROWN = readGrown();

const WORLD = "a comic Western game set in Cow Hell, the underworld where dead cattle go, which a cow is escaping on a stolen steam train";
const LEFT = "three-quarter view facing screen-left";

const DAISY =
  "A plain, lean, bony dairy cow on four legs: a long straight back, big square hip bones, a deep barrel body, a small udder, thin straight legs with neat hooves, and a long tail with a tuft. Her head is long and calm, with big dark eyes under heavy lids and a level, dry, unimpressed look, and big ears held out sideways; she has no horns. She has no brand, no clothes, no harness and no bell. She is plainly a real animal drawn in a painted style, not a mascot: never standing upright, no hands, no smile";

const DEVIL_MAN =
  "A very tall, lean gentleman, a head taller than any man, long-legged and narrow, with a long lean face, a neat moustache and a thin, polite smile. He wears a wide flat-brimmed hat with two holes cut in its crown, and two short curved horns come up through them.";
const DEVIL_NOT = "He is not a monster: no tail, no wings, no fangs, no hooves, no red skin; only the horns through his hat";

/** The Devil through Act 1 and the seam after it: his coat left with the engine and hangs in the cab (story 13). */
const DEVIL = `${DEVIL_MAN} He is in his shirtsleeves, with a waistcoat and a string tie and no coat, in trousers and tall riding boots. ${DEVIL_NOT}`;

/**
 * The Devil from Act 2's close on: "the Devil on his horse, in a new black coat" (story 8.3). LN279, T6 referee finding 2
 * (2026-12-15): his Act 3 pictures showed him in shirtsleeves; `char.devil.*`, `char.devil_rider.*` and
 * `panel.act3_open` are to be painted again in it.
 */
const DEVIL_COATED = `${DEVIL_MAN} He wears a new long black frock coat, worn open over his waistcoat and string tie, its tails flying out behind him, with trousers and tall riding boots. ${DEVIL_NOT}`;

/** The frame of a vehicle's picture: side-on, whole, its wheels on one line. */
const VEHICLE_FRAME = "One wide 2D game sprite of a whole railway vehicle, side-on in exact profile, the whole of it in frame from end to end, centred, filling about 85% of the canvas width, with clear margins on every side.";

/** A car painted from another car of the same train, passed by path, so its trucks, wheels, length and iron match. */
const CAR_REFERENCE =
  "The reference image is the side view of one car of a train. Paint another car of the same train in the same painted style, at the same scale and the same length from coupler to coupler, on the same two small four-wheeled trucks with the same pale steel wheels and the same slate iron frame; only what the car carries and its paint are new, as described below. This is a new image, not an edit of the reference.";

/** A car whose machine stands on the bare flatcar's deck, painted from the bare flatcar, so every such car is one car. */
const FLATCAR_REFERENCE =
  "The reference image is the side view of one bare flatcar of a train. Paint that same flatcar again, matching its deck, its low plank sides, its slate iron frame with its fine jade lining stripe, its two trucks and its pale steel wheels exactly, at the same scale and in the same place on the canvas, now carrying what is described below on its deck. This is a new image, not an edit of the reference.";

/** A car at work, painted from its own picture at rest. */
const FIRING_REFERENCE =
  "The reference image is the side view of one railway car at rest. Paint that same car again, matching its shape, length, wheels, trucks, paint and every part exactly, at the same scale and in the same place on the canvas, now at work as described below. This is a new image, not an edit of the reference.";

/** A boss that is a machine, each pose painted from its own picture at rest. */
const MACHINE_REFERENCE =
  "The reference image is the side view of this same machine at rest. Paint it again, matching its shape, length, wheels, paint and every part exactly, at the same scale and in the same place on the canvas, now in the pose described below. This is a new image, not an edit of the reference.";

const CAR_BODY = "A railway car on two small four-wheeled iron trucks whose wheels all sit on one straight line along the bottom, with a coupler at each end. Its frame and trucks are a muted slate-blue iron with one fine jade-green lining stripe and pale steel wheels. No rails, no smoke, nobody on it.";

/** A car's paint is its card's (`mechanics/types.ts` `Paint`; the packet, "How an installed card is seen"). */
const PAINT = {
  lemon: "a bright lemon yellow, the colour of the cars that make Heat",
  azure: "a bright azure blue, the colour of the cars that strike",
  jade: "a bright jade green, the colour of the cars that bring cards and energy",
  bone: "bone white, the colour of the cars that work the train itself or guard it",
  // Codex's smoke lilac, #BCA2FA (LN375).
  ash: "a soft pale smoke lilac, the colour of the cars that burn Cinders",
  // #F7A6C8 (client/skin.tsx).
  pink: "a soft candy pink, the colour of the cars that carry cows",
} as const;

/** A paint's colour in one word, for "no other part of the car is painted <colour>". */
const COLOUR = { lemon: "yellow", azure: "blue", jade: "green", bone: "white", ash: "lilac", pink: "pink" } as const satisfies Record<keyof typeof PAINT, string>;

type Car = { readonly name: string; readonly what: string; readonly firing?: string; readonly flatcar?: true };

/**
 * The machine on the bare flatcar's deck, and where the paint goes. G1 r3, the amend-packet round (2026-12-20; the
 * packet, "How an installed card is seen"): the words asked for "the rail along the top of the flatcar's sides", which
 * the bare flatcar does not have, so every picture of Codex's first pass on it (44) came with a painted bar floating
 * over the deck and a slit of background under it, 412 to 2,532 clear pixels, the outline fault of Headbutt's car on
 * Over the Moon's pale rim. The paint is now the flatcar's own top plank, flush on the deck, and the machine rests on
 * the planks.
 */
const ON_DECK =
  "The machine rests on the flatcar's deck, its foot flat on the planks with no gap under it: no background shows between the machine and the deck, or between the deck and the top plank of its sides, which lies flush along the deck's edge and is not a separate rail above it.";

/**
 * A car's paint is a band, never its whole machine (G1 r3, 2026-12-20; art.vibrancy, L57): painted whole in lemon,
 * azure, jade or ash, the 22 cars of a strong paint read chroma 24.8 on average, and the cast 20.0, over the references'
 * band. A bone car stays wholly bone, which is pale.
 */
const flatcarPaint = (paint: keyof typeof PAINT): string =>
  paint === "bone"
    ? `${ON_DECK} The machine and the top plank of the flatcar's sides are freshly painted ${PAINT.bone}.`
    : `${ON_DECK} The top plank of the flatcar's sides and one broad band round the machine are freshly painted ${PAINT[paint]}; the rest of the machine is muted slate-blue iron and pale steel, and no other part of the car is painted ${COLOUR[paint]}.`;

/** A car whose machine stands on the bare flatcar, its deck's top plank and one band of the machine in its card's paint. */
const onFlatcar = (name: string, machine: string, paint: keyof typeof PAINT, firing?: string): Car => ({
  name,
  what: `${machine} ${flatcarPaint(paint)}`,
  ...(firing === undefined ? {} : { firing }),
  flatcar: true,
});

/**
 * A car of Wide open's nine cards (2026-12-22): its machine wholly in its card's paint, where the first pass wears a band
 * (`flatcarPaint`), over one low plank of the same paint along a bare flatcar, so nine small jokes read at the size of a
 * car. The nine finals' chroma is 19.8 on average beside the other cars' 20.8, so the cast keeps to its band. The words are
 * the ones the finals were painted from, but for the deck's, which are every car's (`ON_DECK`).
 */
const enamelled = (name: string, machine: string, paint: keyof typeof PAINT, firing: string): Car => ({
  name,
  what: `${machine} ${ON_DECK} One low plank painted the same ${COLOUR[paint]}, with a row of small round pale steel bolts, lies flush on the deck along its near edge from end to end; the flatcar's own sides stay bare ash-grey planks. Nothing is written anywhere on the car.`,
  firing,
  flatcar: true,
});

/** A junk card laid as a dead car (the Cinder, the Ear Tag): the bare flatcar, unpainted, since it does nothing. */
const deadCar = (name: string, load: string): Car => ({
  name,
  what: `A dead car: the bare flatcar, its planks and sides left unpainted ash grey, ${load}. Nothing on it works.`,
  flatcar: true,
});

/**
 * The cars: one a card, painted by what its card does. Lemon makes Heat, azure strikes, jade brings cards and energy,
 * bone white works the train itself, ash burns the Cinders. The first six are draft-1's pictures, carried; the four
 * after them are the style's; the rest are Codex's first pass (LN375), each on the bare flatcar, their words written
 * from the finals. A card whose car fires has its car at work too (the pose plan's `pieces`, LN357).
 *
 * One car, one paint (G1 r3, 2026-12-20; the packet, "How an installed card is seen"): a boss, a grip, a base or a seal
 * is pale steel, slate or plum, never another paint. Asked in lemon, those small solid parts came out gold, which the
 * core block forbids, and put Heat's paint on cars that strike, bring cards or burn Cinders. Lemon-white light (a lamp,
 * a flame's heart, a flash) is light, not paint.
 */
const CARS: Readonly<Record<string, Car>> = {
  car_empty: { name: "A free carriage", what: "A plain empty flatcar: a low flat bed of pale ash-grey planks with low plank sides, nothing on it." },
  car_caboose: {
    name: "The caboose",
    what: "A caboose, the last car of the train: a short wooden car with a small raised cupola on its roof, pale ash-grey wooden sides with jade lining, small square windows lit lemon-white, a little railed platform at each end and a lemon-white tail lamp at the back.",
  },
  // To be painted again from these words (G1 r2, art.vibrancy, L57): its sides wholly lemon, it read chroma 31 to 33
  // where the cast's mean is 20, and the three lemon cars carried the cast over the references' 19.1.
  car_coal_shovel: {
    name: "Coal Shovel's car",
    what: "A coal car: a low open wagon heaped high with coal, lemon-white embers glowing between the lumps, and a big iron coal shovel stuck upright in the heap. Its wooden sides are a muted slate-blue iron, with one broad band along their top rail freshly painted a bright lemon yellow, the colour of the cars that make Heat; the rest of the car is not yellow.",
    firing: "the whole heap of coal blazing lemon-white from within, far brighter than at rest, with a fountain of lemon-white embers leaping up from it and the shovel tossed up above the heap, scattering glowing coals",
  },
  // To be painted again from these words (G1 r3, 2026-12-20, art.vibrancy, L57): its girders and sides wholly azure, it
  // read chroma 26 to 28; the paint is now a band, as on every car (`flatcarPaint`).
  car_steam_hammer: {
    name: "Steam Hammer's car",
    what: `A steam-hammer car: a flatcar carrying a tall pale steel steam-hammer frame like a pile driver, two upright girders with a heavy iron hammer head raised between them, a small boiler and pipes at its foot. The girders are pale steel with one broad band round each near its top, and that band and the top plank of the flatcar's sides are freshly painted ${PAINT.azure}; no other part of the car is painted blue.`,
    firing: "the heavy hammer head slammed all the way down onto its anvil block, with a burst of lemon-white sparks flying out sideways from the blow and two jets of white steam shooting from its cylinder",
  },
  // To be painted again from these words (G1 r3, 2026-12-20, art.vibrancy, L57): its shed and sides wholly jade, it
  // read chroma 23 to 24; the paint is now a band.
  car_salvage_crew: {
    name: "Salvage Crew's car",
    what: `A salvage car: a flatcar with a small wooden tool shed at one end, a hanging lantern glowing lemon-white, and a pile of salvaged scrap iron, spare wheels and rail ends lashed down with rope. The shed's planks are a muted slate blue under a slate roof; one broad band under its roof and the top plank of the flatcar's sides are freshly painted ${PAINT.jade}; no other part of the car is painted green.`,
    firing: "the tool shed's door flung wide open with bright lemon-white light pouring out of it, the lantern swinging, and one salvaged cogwheel tossed up into the air above the scrap pile, the ropes snapped loose",
  },
  // To be painted again from these words (G1 r3, 2026-12-20, art.vibrancy, L57): its sides wholly jade, its picture at
  // work read chroma 28; the paint is now a band.
  car_dining_car: {
    name: "Dining Car's car",
    what: `A short dining car: a closed passenger car with a gently curved roof and a row of tall windows lit lemon-white from inside, white tablecloths and table lamps showing through them; nobody inside. Its wooden sides are a muted slate blue, with one broad band below the windows freshly painted ${PAINT.jade}; no other part of the car is painted green.`,
    firing: "every window blazing far brighter lemon-white than at rest, the end door standing open with light spilling out, and three small puffs of white steam rising from the roof vents",
  },
  // To be painted again from these words (G1 r2, art.vibrancy, L57): its tank and sides wholly lemon, it read chroma 42
  // to 43, the cast's brightest by far, where the cast's mean is 20.
  car_runaway_boiler: {
    name: "Runaway Boiler's car",
    what: "A boiler car: a flatcar carrying one fat horizontal riveted boiler tank lying lengthwise, bulging with pressure, with a big round pressure gauge on its side, a safety valve on top with a small plume of white steam, and seams that glow lemon-white. The boiler tank is pale steel grey with two broad bands round it freshly painted a bright lemon yellow, the colour of the cars that make Heat, and the top plank of its flatcar's sides, flush along the deck's edge and not a separate rail above it, is the same lemon; the rest of the car is not yellow.",
    firing: "big clouds of white steam bursting from the safety valve, the gauge's needle swung hard over, and lemon-white sparks crackling round the tank",
  },
  car_double_shift: {
    name: "Double Shift's car",
    what: "A flywheel car: a flatcar carrying two big identical spoked pale steel flywheels standing upright side by side along its length, joined to each other by one long steel connecting rod, with a small shift bell on a post between them. Its flatcar's sides and the flywheels' frames are freshly painted bone white, the colour of the cars that work the train itself.",
    firing: "both flywheels turning hard, a lemon-white streak curving over each of them to show it, the bell swinging",
  },
  car_dead_mans_switch: {
    name: "Dead Man's Switch's car",
    what: "A switch car: a flatcar with one very tall railway switch lever standing upright at its middle in a curved steel quadrant frame, a round grip handle at its top and a heavy counterweight at its foot, and one small signal lamp on a short post glowing lemon-white. Its flatcar's sides and the lever's frame are freshly painted bone white, the colour of the cars that work the train itself.",
    firing: "the signal lamp flaring up in a tall pale blue flame, lemon-white sparks round the lamp and the lever",
  },
  car_coupling_rod: {
    name: "Coupling Rod's car",
    what: "A turntable car: a flatcar carrying a low round turntable ring of pale steel lying flat on its bed, with one long heavy steel coupling rod resting across it on two cradles, a big coupling hook at each end of the rod. Its flatcar's sides and the turntable's rim are freshly painted bone white, the colour of the cars that work the train itself.",
    firing: "the turntable turning under the rod, two lemon-white streaks sweeping in from its ends to show the swing",
  },
  car_armour_plate: onFlatcar(
    "Armour Plate's car",
    "An armour car: a flatcar carrying four tall armour plates standing on edge in a leaning row along its deck, each crossed by one slate iron band with a round pale steel boss.",
    "bone",
    "the four plates snapped bolt upright side by side into one solid wall, lemon-white glints flashing off their faces",
  ),
  car_ash_hopper: onFlatcar(
    "Ash Hopper's car",
    "A hopper car: a deep open-topped hopper of sheet iron on the flatcar's deck, heaped with dark cinders, with a round spoked grate wheel on its side.",
    "ash",
    "the hopper tipped forward on its pivot, pouring its cinders over its front lip, small pale blue flames licking up from them",
  ),
  // To be painted again from these words (G1 r2, art.vibrancy, L57): its bellows in bands of lemon, it read chroma 29 to
  // 32 where the cast's mean is 20.
  // G1 r3 (2026-12-20): its words asked for a rail the bare flatcar does not have (`ON_DECK`).
  car_bellows: {
    name: "Bellows' car",
    what: `A bellows car: a flatcar carrying a huge pair of forge bellows lying lengthwise, its folded leather sides deep plum, its two wooden boards slate grey, a round pale steel nozzle at its front end toward screen-left. ${ON_DECK} Only the top plank of the flatcar's sides and one band round the bellows' nozzle are freshly painted ${PAINT.lemon}; the rest of the car is not yellow.`,
    firing: "the bellows squeezed flat, two round puffs of pale blue air blasting from its nozzle",
    flatcar: true,
  },
  car_blowdown: onFlatcar(
    "Blowdown's car",
    "A blowdown car: a flatcar carrying a small round boiler drum with a round pressure gauge on its side and a short stack on top, and a long pale steel blowdown pipe angled up off its front with a valve at its end.",
    "ash",
    "the blowdown valve thrown open and a puff of pale blue steam blowing from the top of the drum",
  ),
  car_brace: onFlatcar(
    "Brace's car",
    "A brace car: a flatcar carrying three tall braced plates standing on edge side by side, each crossed by one slate iron band with a round pale steel boss.",
    "bone",
    "the three plates swung out into a fan, lemon-white glints flashing off them",
  ),
  car_clinkers_rake: onFlatcar(
    "Clinker's Rake's car",
    "A rake car: a flatcar with a huge fire rake lying across its deck at a slant, its head with five pale steel tines pointing down and its long handle deep plum wood.",
    "ash",
    "the rake swung up and dragged back toward screen-right, a lemon-white spark flashing at its tines",
  ),
  car_cowcatcher: onFlatcar(
    "Cowcatcher's car",
    "A cowcatcher car: a flatcar carrying a big slanted cowcatcher grille of pale bars in a slate iron frame, its point toward screen-left.",
    "bone",
    "a sharp lemon-white flash at the grille's point, as at a blow",
  ),
  car_cut_loose: onFlatcar(
    "Cut Loose's car",
    "A shears car: a flatcar carrying a giant pair of pale steel shears lying open in an X above its deck, their two round handles ringed in deep plum.",
    "bone",
    "the shears snapped shut, blades together, a sharp lemon-white flash at their tips",
  ),
  car_firebox_blast: onFlatcar(
    "Firebox Blast's car",
    "A firebox car: a flatcar carrying a squat iron firebox with one wide round-cornered window, pale blue flames with lemon hearts burning inside it.",
    "azure",
    "the flames bursting up out of the window and over the firebox's top, pale blue with lemon hearts",
  ),
  car_flywheel: onFlatcar(
    "Flywheel's car",
    "A flywheel car: a flatcar carrying one big spoked flywheel of dark slate iron on a low stand, with a long pale steel crank rod across its face.",
    "azure",
    "the crank rod swung round across the wheel, lemon-white sparks round it",
  ),
  car_headbutt: onFlatcar(
    "Headbutt's car",
    "A butting car: a flatcar carrying a short ram, a block at the front with one curved bone-white horn rising from it, driven by a pale steel piston from a square block at the back with a round pale steel boss.",
    "azure",
    "the piston thrust out so the horned block butts forward toward screen-left, a lemon-white flash at its front",
  ),
  car_hot_box: onFlatcar(
    "Hot Box's car",
    "A hot box car: a flatcar carrying an iron box with rounded corners and a barred window, pale blue flames with lemon hearts burning behind the bars.",
    "lemon",
    "the flames bursting through the bars and up over the box's top",
  ),
  car_mail_car: onFlatcar(
    "Mail Car's car",
    "A mail car: a flatcar carrying a giant sealed envelope standing on its long edge, bone white, closed with a round deep plum seal; its band is a mail band round the envelope.",
    "jade",
    "the envelope tipped up on one corner and flying open, a small sealed letter shooting out of it",
  ),
  car_open_her_up: onFlatcar(
    "Open Her Up's car",
    "A throttle car: a flatcar carrying a low valve chest with a big spoked wheel on its side and a short pale steel throttle pipe angled up from it, capped with a round lid.",
    "ash",
    "the throttle thrown wide, its pipe raised high, lemon-white sparkles round it",
  ),
  car_pressure_valve: onFlatcar(
    "Pressure Valve's car",
    "A pressure car: a flatcar carrying a fat tank lying lengthwise in pale steel bands, a big spoked valve wheel on its side and a small valve box on top.",
    "jade",
    "the valve wheel spun round and a puff of pale blue steam blowing from the valve box",
  ),
  car_ram: onFlatcar(
    "Steer Into It's car",
    "A battering-ram car: a flatcar carrying a heavy ram, a square block at the back driving a thick pale steel piston into a square head at the front with a round pale steel boss.",
    "azure",
    "the ram shoved hard forward toward screen-left, a lemon-white flash at its front",
  ),
  car_rivet_gun: onFlatcar(
    "Rivet Gun's car",
    "A rivet-gun car: a flatcar carrying a giant rivet gun on a slate cradle, its long pale steel barrel pointing toward screen-left and a pale steel grip at its back.",
    "azure",
    "a lemon-white flash at the muzzle as it fires",
  ),
  car_scalding_jet: onFlatcar(
    "Scalding Jet's car",
    "A steam-jet car: a flatcar carrying a round boiler drum with a round pressure gauge and a short stack, and a long pale steel nozzle angled forward and up toward screen-left with a wide mouth.",
    "azure",
    "a jet of pale blue steam blasting from the nozzle's mouth",
  ),
  // Codex's first pass gave the arm a raspberry band; raspberry is the Devil's alone (the packet, "Raspberry is the
  // Devil's"), so the band is plum here and `char.car_semaphore.*` is to be painted again (2026-12-15).
  car_semaphore: onFlatcar(
    "Semaphore's car",
    "A signal car: a flatcar carrying a short slate signal post with a long semaphore arm across it, held level on a round jade pivot, with one deep plum band near the arm's end.",
    "bone",
    "the arm swung down to a slant, its pivot lamp lit lemon-white, lemon-white sparkles round it",
  ),
  car_spark_shower: onFlatcar(
    "Spark Shower's car",
    "A spark-thrower car: a flatcar carrying a low slate housing and, over it, a half-round fan of slate iron vanes.",
    "ash",
    "pale blue flames spraying up between the fanned vanes",
  ),
  car_stokers_pride: onFlatcar(
    "Stoker's Pride's car",
    "A stoker's car: a flatcar carrying an iron box with one wide window, in which a pale steel coal shovel stands in a small pale blue fire.",
    "lemon",
    "the fire roaring up round the shovel and out of the window, pale blue with lemon hearts",
  ),
  car_whistle_stop: onFlatcar(
    "Whistle Stop's car",
    "A whistle car: a flatcar carrying three tall whistle chimes of different heights side by side on one long slate base.",
    "azure",
    "a puff of pale blue steam blowing from the chime at the back",
  ),
  // The two junk cards, laid as dead cars (architect T7 r1 p0, "look"): no picture yet; the client draws the bare
  // flatcar with the card's chip until one is painted.
  car_cinder: deadCar("A Cinder laid as a car", "heaped with dead grey cinders and lumps of clinker, cold and dull, a faint smoke-lilac sheen on the ash"),
  car_ear_tag: deadCar("The Ear Tag laid as a car", "with one giant plain lemon-yellow plastic cattle ear tag lying flat across its deck, lashed down with rope, nothing written on it"),
  // Wide open's nine cards (2026-12-22).
  car_ash_blanket: enamelled(
    "Ash Blanket's car",
    "A blanket car: a flatcar carrying an old-fashioned iron bed standing lengthwise, its head end toward screen-right, tall round-knobbed posts at the head and shorter ones at the foot. A thick quilt of plain squares is tucked tight over it and hangs to the planks on the near side, and at the head end three rough lumps of dark slate-grey clinker, with thin lemon-white cracks glowing in them, lie in a row on a long pillow with the quilt drawn up under them; the smallest wears a little nightcap with a bobble. They are lumps, with no faces. Its head posts rise about as high above the deck as the flatcar itself is from its wheels to its deck, and it takes up three quarters of the deck's length. The bedstead, the quilt, the pillow and the nightcap are all bone white, the colour of the cars that guard the train, with soft pale grey only in the folds.",
    "bone",
    "the quilt thrown up off the bed and standing taut in the air at the foot end, toward screen-left, one tall broad square like a shield wall, two lemon-white glints on its face; the three lumps bounced up a little above the bare white mattress, glowing brighter, the nightcap in the air over the smallest",
  ),
  car_buckshot: enamelled(
    "Buckshot's car",
    "A scatter-gun car: a flatcar carrying a short, very fat blunderbuss on a curved slate rest like a rocking horse's: its barrel, with two pale steel bands, points toward screen-left and opens in a wide pale steel trumpet mouth, twice as wide as the barrel, and its thick deep-plum stock slopes down at the back. Strapped on top of the barrel is a small empty riding saddle of plum leather with one pale steel stirrup hanging down the near side. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The barrel is freshly painted a bright azure blue, the colour of the cars that strike.",
    "azure",
    "the gun has fired and bucks like a colt: rocked back on its curved rest with its trumpet mouth kicked up, a lemon-white flash in the mouth and seven round pale steel balls spreading from it toward the upper left in a wide fan; the saddle has jumped clear off the barrel and hangs in the air above it, its stirrup flung up",
  ),
  car_cow_tipping: enamelled(
    "Cow Tipping's car",
    "A roly-poly car: a flatcar carrying a giant tin toy cow of the kind that cannot be pushed over: one fat egg-shaped body, wider at the bottom, with a small round head facing screen-left, two stubby pale horns, two ears held out sideways, and no legs, its round weighted base sitting down in a shallow slate ring bolted to the planks. It stands bolt upright, and its painted eyes are two calm closed curves: it is asleep. It is plainly a toy of painted iron, not an animal. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The toy's body and head are freshly painted a bright azure blue, the colour of the cars that strike, with three big bone-white patches on it.",
    "azure",
    "the toy has rolled far over toward screen-left in its ring, leaning at half a right angle, and butts with its forehead: a sharp lemon-white flash with four short points just in front of its horns. Its eyes are still closed; it has not woken",
  ),
  car_cowhand: enamelled(
    "Cowhand's car",
    "A hand car: a flatcar carrying a giant iron hand, a ranch hand's work glove made as a machine, on a short thick jointed arm that rises from a round slate turntable at the back of the deck and reaches forward toward screen-left: the hand lies open and level, palm up and empty, four thick fingers a little curled and the thumb standing up, with round pale steel joints at the knuckles and a wide slate cuff at the wrist. Round its first finger a piece of white string is tied in a bow, as one does so as not to forget something. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The hand and the arm are freshly painted a bright azure blue, the colour of the cars that strike.",
    "azure",
    "the arm shot out straight and level toward screen-left and the hand shut in a great square fist, knuckles first, with a sharp lemon-white flash of four points at the knuckles; the ends of the white bow stream out behind the finger",
  ),
  car_kerosene: enamelled(
    "Kerosene's car",
    "A kerosene car: a flatcar carrying one giant watering can, side-on, its long straight spout reaching up and forward toward screen-left and ending in a wide round rose, its high arched handle at the back, a pale steel hoop round its foot and another round its neck. Close under the spout, out of a crack between two planks of the deck, one small flame has come up in the shape of a tulip, pale blue with a lemon heart, on a thin green stem with two leaves. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The can, its spout and its handle are freshly painted a soft pale smoke lilac, the colour of the cars that burn Cinders; its rose is slate iron.",
    "ash",
    "the can tipped forward on the front edge of its foot, pouring from its rose toward screen-left a short shower of long pale shining drops, and along the front of the deck where they fall a row of five flame tulips standing up tall, pale blue with lemon hearts, the nearest to the spout the tallest",
  ),
  car_kitchen_car: enamelled(
    "Kitchen Car's car",
    "A galley car: a flatcar carrying a ship's cook's kitchen in the open: a low square cast-iron range with one round-cornered oven door on its side and a pale blue glow behind the door's bars, a thin slate stovepipe at its back end with a kink in it and a little pointed cap, and on the hob one enormous round frying pan, far too big for it, leaning up on its edge with its underside to the viewer like a round shield and its long pale steel handle up toward screen-right. In the pan's middle is a dent in the shape of a flat-brimmed hat with two short horns. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The range and the pan are freshly painted a bright azure blue, the colour of the cars that strike; the hob's edge and the pan's rim are pale steel.",
    "azure",
    "the frying pan has swung down flat and forward on the hob toward screen-left and tossed four white dinner plates into the air ahead of it, one behind another in a rising curve; the oven door has dropped open with lemon-white light in it, and the stovepipe's cap has jumped off its pipe",
  ),
  car_powder_car: enamelled(
    "Powder Car's car",
    "A powder car: a flatcar carrying three fat powder kegs lying on their sides with their round ends to the viewer, two on the deck and one on top in the dip between them, a neat heap of three big discs held by one rope. Each round end is a lid of planks inside a broad pale steel hoop, with nothing written or drawn on it. Out of the bung of the top keg comes its fuse, and the fuse is a plaited cream rope that is the very picture of a cow's tail, hanging over the back of the heap toward screen-right in a lazy curve and frayed into a long tuft at its end, not lit. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The kegs' lids and staves are freshly painted a bright azure blue, the colour of the cars that strike.",
    "azure",
    "it goes up: the top keg has burst into one big round ball of lemon-white fire with a scalloped pale blue edge, six azure staves and one steel hoop flying up and outward from it; the rope tail stands straight up in the air with its tuft alight, and the two lower kegs bulge, lemon-white light in all their seams",
  ),
  car_trip_hammer: enamelled(
    "Trip Hammer's car",
    "A trip-hammer car: a flatcar carrying a blacksmith's trip hammer that lies along the deck like a seesaw: one long thick beam on a low slate pivot block at its middle, a heavy square pale steel hammer head at its front end toward screen-left, held up in the air over a small slate anvil, and behind its tail, toward screen-right, a spoked slate iron wheel with four pegs round its rim, each peg a pale steel cow's hoof, one hoof resting on the beam's tail to hold it down. The raised hammer head stands about as high above the deck as the flatcar itself is from its wheels to its deck, and the whole machine takes up three quarters of the deck's length. The beam is freshly painted a bright azure blue, the colour of the cars that strike, and so is the bracket that carries the wheel.",
    "azure",
    "the wheel has turned an eighth of a turn, its hoof has slipped off the beam's tail, and the hammer head has come down flat on the anvil with a burst of short lemon-white sparks out to both sides; the beam now slopes the other way, its tail high",
  ),
  car_well_done: enamelled(
    "Well Done's car",
    "A grill car: a flatcar carrying one big round kettle grill, a deep bowl with a domed lid shut down on it, a small round vent on the lid's top with pale blue light in it, three short stout pale steel legs and one big pale steel hinge at the back. A long-handled fork hangs on a hook on its side, and its two tines curve like a pair of cow's horns. It rises above the deck about one and a half times as high as the flatcar itself is from its wheels to its deck, and takes up the middle two-thirds of the deck's length. The bowl and the lid are freshly painted a bright azure blue, the colour of the cars that strike; the rim between them is pale steel.",
    "azure",
    "the domed lid flung right up and back on its hinge, and one great tongue of pale blue flame with a lemon heart roaring up out of the bowl and bending forward over its rim toward screen-left; the horned fork swinging on its hook",
  ),
  ...Object.fromEntries(Object.entries(GROWN.cards).map(([id, c]) => [`car_${id}`, enamelled(`${c.name}'s car`, c.car, c.paint, c.work)])),
};

const ENGINE_LOOK =
  "The Devil's own steam locomotive and its coal tender, coupled, side-on in exact profile facing screen-left, the whole engine in frame from the tip of the cowcatcher at the left to the back of the tender at the right: a long, tall nineteenth-century American steam locomotive with a big cowcatcher at the front, a big square headlamp on the smokebox, a tall flared smokestack, a long boiler with a steam dome and a sand dome, a bell, four large spoked driving wheels in a row joined by one long connecting rod, and two small leading wheels. Behind the boiler, where a cab would be, is an open footplate: a flat, bare iron deck at the height of the top of the driving wheels, completely open on the near side from the deck up to the roof, with no wall, no door, no window and no railing on the near side, under a curved roof held up by four slim iron corner posts. The deck is long and tall enough for a cow to stand on it, and it is empty: nobody and nothing stands on it. Behind the footplate a low tender heaped with coal, on two small four-wheeled trucks. All the wheels sit on one straight line along the bottom. No face on the smokebox, no legs, no driver, no smoke, no steam, no rails";

// T7 r2 looker-rules 10 (LN310, LN313): CowTrain's mark stands where the railway would paint it, on the engine Daisy
// stole from it; until now it stood on the title page alone.
const ENGINE_PAINT =
  "Its iron is a glossy, muted slate: a dark greyish blue that reads as black at a distance but is never near black, its tops and curves catching long pale steel-grey highlights. Its four big driving wheels are painted a deep cool raspberry pink (a bluish crimson-pink, never scarlet, never orange-red) with pale steel rims; its connecting rod, rails, bands and cowcatcher are pale steel; its headlamp glass glows lemon-white; the tender's side carries one fine raspberry lining stripe and, in its middle, the railway's mark painted small in cream with a plum outline: a cow's head seen from the front with two short horns and three speed lines trailing from it, the mark of the CowTrain logo, with no lettering.";

/**
 * The bosses that are machines, painted as vehicles (their words written from Codex's first pass), each with its contact
 * frame (the pose plan's boss role; the packet, "Motion": the Hangman's hook on the back car, the Town's newest model).
 */
type Machine = { readonly name: string; readonly kind: string; readonly act: number; readonly look: string; readonly poses: Readonly<Record<"idle" | "attack" | "hit" | "contact", string>> };
const MACHINES: Readonly<Record<string, Machine>> = {
  hangman: {
    name: "The Hangman Express",
    kind: "a rival steam locomotive and its driver",
    act: 1,
    look: "The Hangman Express, a rival steam locomotive and its coal tender, side-on in exact profile facing screen-left: a long Gothic nineteenth-century locomotive of glossy charcoal slate, with a tall ornate stack, a square headlamp with a round lemon-white lens, a slanted cowcatcher, small pointed finials on its domes, five big spoked driving wheels painted a deep cool raspberry pink with pale steel rims, and an open cab under a roof held up by a row of slim pointed arches; a low tender heaped with coal behind it. In its cab stands its driver, the Hangman, a tall thin devil in a long charcoal coat and a tall charcoal hat with a raspberry band, holding a raspberry ledger. It carries no noose anywhere. No face on the smokebox, no legs",
    poses: {
      idle: "running at full steam toward screen-left, a plume of white steam trailing back from its stack, its driver standing in the cab with his ledger",
      attack: "the contact frame of a charge: surging forward toward screen-left with a great plume of white steam from its stack, its driver leaning into the run",
      hit: "struck from screen-left: rocked back on its wheels, the steam from its stack knocked flat, its driver thrown back against a post of the cab",
      contact: "the contact frame of the theft: at full steam toward screen-left, its whistle blowing a long plume of white steam, its driver leaning far out of the cab with one long arm pointing back toward screen-right at the car he means to take, his ledger open in the other hand",
    },
  },
  hook_car: {
    name: "Hook Car",
    kind: "the Hangman Express's crane car",
    act: 1,
    look: "The Hangman Express's crane car: a flatcar with a tall pale steel lattice crane at its back end, its long jib raised toward screen-left, a big spoked winch wheel at its foot and a smaller pulley at the jib's top, and a heavy pale steel hook hanging from the jib's end on a short raspberry block; the crane's base is banded in deep cool raspberry pink. A hook, never a noose",
    poses: {
      idle: "at rest on its line, the jib raised high toward screen-left and the big hook hanging open",
      attack: "the contact frame of a swing: the jib swung low and forward toward screen-left at full reach, the hook thrust out ahead of it",
      hit: "struck from screen-left: the crane rocked back, its jib thrown up and back, the hook swinging wild",
      contact: "the contact frame of the grab: the jib swung far out toward screen-left and down, the big hook dropped low and closed hard round a car's coupling just out of the picture, the cable drawn taut, lemon-white sparks at the hook's point",
    },
  },
  company_town: {
    name: "The Company Town",
    kind: "a whole works town on wheels",
    act: 2,
    look: "The Company Town, a whole works town on wheels, side-on in exact profile facing screen-left: three sheds with peaked slate roofs in a row on one long chassis banded in deep cool raspberry pink, each shed with a row of round-topped windows lit pale blue, tall pale steel chimneys with raspberry bands, a lemon loudspeaker horn at each end, rolling on three great iron wheels as tall as the sheds; in the hub of each of the two biggest wheels an ox is seen walking the wheel. No face anywhere",
    poses: {
      idle: "rolling along toward screen-left, white steam rising from its chimneys, its windows lit pale blue",
      attack: "the contact frame of a blast: every chimney blowing a big puff of pale blue smoke at once, its windows flaring lemon-white, its loudspeakers turned toward screen-left",
      hit: "struck from screen-left: rocked back on its great wheels, its chimneys knocked askew, its windows gone dim",
      contact: "the contact frame of a delivery: a wide door in the side of its front shed flung open and a small new works machine on rail wheels rolling out of it down a short ramp toward screen-left, white steam puffing from every chimney",
    },
  },
};

/** The idle's share of the hero's, which sets a grown figure's pixels (not the size it is drawn at), by what it was painted beside. */
const PIXELS: Readonly<Record<Like, number>> = { machine: 1.3, train: 1.1, imp: 1.6, devil: 1.7, horseman: 1.5, animal: 1.2, cow: 1.1, cows: 1.1 };
/** A foe or a rider of the grown game. The words that frame it are the kit's (the painter's README), so these are what it is, not its whole prompt. */
const grownFigure = (f: GrownFigure) => ({ name: f.name, kind: f.who, look: f.look, from: "idle" as const, ...(f.wide === true ? { wide: true } : {}), height: PIXELS[f.like], poses: f.poses });

/** What the story's scenes share: who is in them as the packet paints them, and where a wide window cuts them. */
const STORY = {
  engine: "a long slate-blue steam locomotive with raspberry-pink driving wheels",
  daisy: "A brown-and-white dairy cow with a lemon-yellow ear tag stands on the engine's open footplate",
  daisyShort: "a brown-and-white dairy cow with a lemon-yellow ear tag",
  devil: "a very tall gentleman in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat,",
  buck: "An old brown ox with long pale horns and a broken half of a wooden yoke on his neck",
  buckShort: "an old brown ox with long pale horns and a broken half of a wooden yoke on his neck",
  morning: "The light is a clear cool morning: soft lemon-white and pale blue, never orange, gold or pink.",
  band: "Every person, animal and train is on four legs, on two feet or on rails, whole and inside the middle band of the picture: above them only sky and below them only ground. The cattle are all real cattle, on four legs.",
} as const;
const CAST = {
  daisy: { file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" },
  devil: { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman in shirtsleeves and a wide hat" },
  engine: { file: "char.engine.idle.png", who: "the locomotive", place: true },
  stoker: { file: "char.stoker.idle.png", who: "Clinker, a small soot-black imp with a shovel" },
  buck: { file: "char.ox.idle.png", who: "Buck, an old brown ox with half a wooden yoke" },
  herd: { file: "char.herd.idle.png", who: "three cows of the herd" },
  town: { file: "char.company_town.idle.png", who: "the Company Town, a town on two great wheels", place: true },
  hook: { file: "char.hook_car.idle.png", who: "the crane car with the hook", place: true },
} as const;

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
    // T7 r2 first-timer 17: the Cash Cow spoke the shop's line and was never pictured.
    trader: {
      name: "The Cash Cow",
      kind: "the Cash Cow, a dairy cow who keeps a shop on a railway handcar",
      noun: "cow",
      look: "A plump, sleek, well-fed dairy cow on four legs, black and white, with a little gold ring through one ear, a bright cream apron tied round her middle and a small pair of half-moon spectacles on her nose. Beside her stands a low railway handcar heaped with wooden crates and a cash box. She is plainly a real cow drawn in a painted style: never standing upright, no hands",
      from: "idle",
      facing: "right",
      height: 1,
      poses: {
        idle: "standing side-on facing screen-right beside her handcar, looking over her spectacles with a shrewd, friendly look",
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
    // Buck himself (a player's run, 2026-12-22: cut out of the herd's picture with his belly drawn over, he had a flat grey
    // patch and a loose outline, and he was a cow). The people's words for him, whole.
    ox: {
      name: "Buck",
      kind: "Buck, an old working ox who laid the Devil's railway track and now rides the stolen train",
      noun: "ox",
      look: "An old working ox on four legs, big and heavy-boned, with a deep chest, a low broad belly and a heavy dewlap, a broad heavy head, long curved horns of pale bone, heavy-lidded patient dark eyes and a grizzled face going grey round his muzzle and eyes. His coat is a deep cool cocoa brown, like strong coffee, never reddish, gold or orange. On his neck he still wears a broken half of a plain wooden yoke, weathered silver-grey. He is plainly a real animal drawn in a painted style: no clothes, no hands, no smile, and no udder",
      from: "idle",
      wide: true,
      height: 1.25,
      poses: {
        idle: "standing four-square in exact profile facing screen-left, his head level, one ear turned forward, weary and steady; nothing under his hooves",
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
    // Its raw pictures are mirrored (2026-12-22): it stands ahead of the train and pours toward it. Paint it with the lip to screen-right the next time.
    slag_ladle: {
      name: "Slag Ladle",
      kind: "Slag Ladle, one of the works' own machines, sent out along the line to pour white-hot slag across it",
      noun: "machine",
      look: "A great open iron pot, as wide as it is tall, hung between two stout uprights on a low chassis with four small flanged rail wheels. The pot has the shape of a gravy boat, made for a giant's table: a broad pouring lip drawn out long toward screen-left, a deep round belly and a high curled handle at the back toward screen-right. It is brim-full of molten slag, smooth and lemon-white, with a thin edge of pale blue flame. Over the curled handle hangs a folded napkin, as over a waiter's arm. It is a machine, not an animal or a person: no face, no eyes, no mouth, no teeth, no arms, no legs, and nothing on it that could read as a face. Nothing is written on it. It is read by its silhouette: a huge gravy boat on wheels. Its iron is a muted grey-blue slate with pale steel rivets and bands, and one broad band of deep raspberry pink, a cool bluish pink and never scarlet, is painted round the pot's belly; the seam under its rim glows lemon-white hot. The napkin is bone white with one raspberry stripe",
      from: "idle",
      wide: true,
      act: 2,
      height: 1.3,
      poses: {
        idle: `standing level on its four wheels, the pot upright between its uprights and full to the brim, one fat drop of slag just hanging from the end of its lip; ${LEFT}`,
        attack: `the contact frame of the pour: the pot tipped far forward toward screen-left, its lip low and its curled handle high, and a thick smooth tongue of lemon-white slag with a pale blue edge pouring out of the lip, forward and down. The slag ends in the air in four heavy round drops, all of them higher than the bottom of the wheels: it lands on nothing and makes no pool. All four wheels stay on one level line; ${LEFT}`,
        hit: `struck from screen-left: the whole machine rocked back on its two back wheels with its front wheels off the ground, the pot swung the wrong way so that its lip points at the sky, a big lemon-white slop of slag thrown up out of it and back over the handle, the napkin blown off the handle and open in the air behind; one rivet popping off. No slag falls below the wheels; ${LEFT}`,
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
    ...Object.fromEntries([...Object.entries(GROWN.foes), ...Object.entries(GROWN.riders)].map(([id, f]) => [id, grownFigure(f)])),
    // The engine and each car are figures of the stage: the shell stands each by its feet and its height, so a car
    // coupling on, firing and leaving are the stage's own beats. Their pictures are made below (`vehicles`), in a
    // vehicle's own words; these rows give the finals their facing and their pixels, and the handoff their words.
    engine: { name: "The engine", kind: "the Devil's own steam locomotive and its tender", look: ENGINE_LOOK, from: "idle", wide: true, facing: "left", height: 1.1, poses: { idle: "at rest on the line, side-on" } },
    engine_gothic: { name: "The engine, one step beyond", kind: "the Devil's own steam locomotive and its tender", look: ENGINE_LOOK, from: "idle", wide: true, facing: "left", height: 1.15, poses: { idle: "at rest on the line, side-on" } },
    // The Devil riding, Act 3's boss: `devil` is the content's (The Devil Himself), `devil_rider` the style's sample of
    // him. Both wear the new black coat (LN279, finding 2). Their pictures are made below (`rider`).
    devil: { name: "The Devil riding", kind: "the Devil on his horse", look: DEVIL_COATED, from: "idle", wide: true, act: 3, height: 1.9, poses: { idle: "galloping", attack: "reaching", hit: "rearing", contact: "his hand on the footplate" } },
    devil_rider: { name: "The Devil riding", kind: "the Devil on his horse", look: DEVIL_COATED, from: "idle", wide: true, act: 3, height: 1.9, poses: { idle: "galloping", attack: "reaching", hit: "rearing" } },
    ...Object.fromEntries(Object.entries(MACHINES).map(([id, m]) => [id, { name: m.name, kind: m.kind, look: m.look, from: "idle" as const, wide: true, act: m.act, poses: m.poses }])),
    ...Object.fromEntries(
      Object.entries(CARS).map(([id, c]) => [id, { name: c.name, kind: "a railway car", look: c.what, from: "idle" as const, wide: true, facing: "left" as const, height: 0.9, poses: { idle: "at rest on the line, side-on", ...(c.firing === undefined ? {} : { attack: `at work: ${c.firing}` }) } }]),
    ),
  },
  // The two who speak at the act seams (content/seams.ts PEOPLE), each with a face of their own (B5.14-skin). G1 r3
  // (2026-12-20): with no words here, `bust.ox` and `bust.stoker` waited for words in every handoff, and coverage failed
  // on both each round. Buck is drawn as the act-close panels draw him; Clinker's bust is painted from his figure
  // (`artTables`), so he is one face.
  people: {
    ox: {
      who: "Buck, an old working ox who laid the Devil's railway track and now rides the stolen train",
      look: "An old ox with a broad, heavy head, long curved horns of pale bone, heavy-lidded patient dark eyes and a grizzled face going grey round his muzzle and eyes. His coat is a deep cool cocoa brown, like strong coffee, never reddish, gold or orange. On his neck he still wears a broken half of a plain wooden yoke, weathered silver-grey. He is plainly a real animal drawn in a painted style: no clothes, no hands, no smile",
    },
    stoker: {
      who: "Clinker, the stoker of the Devil's own engine, a small imp",
      look: "A small round-bellied imp with a big round head, two stubby horns, big round eyes and a wide mouth. His whole body is a deep charcoal-grey soot, so dark it reads as black but never pure black, with ash-grey smudges; his big round eyes are lemon-white and the inside of his mouth soft greyish pink. He wears a jade-green neckerchief, and the top of his long shovel's pale ash-wood handle shows at his shoulder. He looks up, unimpressed",
    },
  },
  places: {
    // The three acts' places (story 5.2). Each is painted into `raw/<style>/painted/`;
    // `art-runs/yard-last-train/style/night-line/compose/plates.py` puts its horizon on the rail's row and draws the
    // roadbed and the rail, and writes the plate the finals finish (the packet, "Each place").
    "bg/low_country/line": {
      act: 1,
      scene:
        "The Low Country, the bottom of Cow Hell. Along the horizon, long rows of empty cattle pens and stockyard fences in plum-violet silhouette, a few dead trees, and small clean pale blue branding fires burning like gas flames on posts. In the sky, enormous dark riders on horseback, as tall as hills, half lost in violet smoke, and a small lime-green full moon high up near the top of the picture. The moon is a third of the way down the sky, well clear of the top edge. The lower third of the sky, down to the horizon, pales to a clear cold blue, the light of the branding fires; nothing in the sky is pink or rose. The ground below the horizon is a soft sage green, the colour of dead grass, plainly green and not grey, with a few bone-pale patches of dust.",
      // The first painting's ground was bone grey and its sky violet to the horizon: a fight on it held 2.5 hues, two
      // of them the sky's (the art check's screens line asks 3.83). The second painting put the moon at the picture's
      // top edge, behind the run bar. The third's rose band at the horizon is the Devil's raspberry (L58; LN279, T6
      // referee finding 4, 2026-12-15): to be painted a fourth time from it, set aside as r3.
      repaint: {
        from: "bg.low_country.line.r3.png",
        change: "the wide band of rose pink low in the sky, down to the horizon, is a clear cold blue, the light of the branding fires, and nothing in the sky or the smoke is pink, rose or magenta; nothing else changes",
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
    // Each fight's own place (the content's `bg/case/<id>`): its act's place, the same sky, moon and ground, with one
    // thing of its own on the horizon (the story's scene of that fight). No picture yet; the client draws the act's.
    ...casePlaces(),
  },
  panels: {
    // The home between fights: the cab, shown whole, with Daisy and Clinker standing in it. A picture shown whole and
    // not a fight's plate, so it is a panel. Painted again from draft-1's cab with the lower half kept plain where the
    // two stand.
    home_cab: {
      act: 1,
      scene:
        "The inside of the cab of the Devil's steam locomotive, seen side-on, a cosy cramped iron room at night: on the left the round firebox door in the back of the boiler, half open, its fire glowing lemon-white; gauges, valves and a long throttle lever on the boiler's back; a whistle cord hanging from the roof; on the right wall a large printed railroad chart pinned up beside a window, and the Devil's long charcoal frock coat hanging on an iron hook, wholly inside the picture; through the windows a violet night sky paling to a cold blue low down. The iron walls are deep slate blue with pale steel lining stripes, the wooden floor pale ash. Nothing in the cab is pink or rose. Nobody is in the cab.",
      // Painted twice from draft-1's cab: the first repaint moved the fittings up; the home's screen still read busier
      // where the two stand than the art check's screens line, so the second calmed it. Its raspberry lining and rose
      // sky made the Devil's colour the cab's light (L58; LN279, T6 referee findings 4 and 10, 2026-12-15): to be
      // painted a third time from the second, set aside as r2.
      repaint: {
        from: "home_cab.r2.png",
        change:
          "the raspberry-pink lining stripes on the walls and round the windows are pale steel grey; the windows show a violet night sky paling to a cold blue low down, with no pink or rose anywhere; the frock coat on its hook is a deep charcoal slate, not violet, and hangs wholly inside the picture, clear of the right edge; nothing else changes",
      },
    },
    // The intro's first picture (story 8.1), draft-1's picture, carried: the owner's first clause is its caption. Its
    // last light was rose, Act 1's sky's (LN279, finding 4, 2026-12-15): to be painted again from it, set aside as r1.
    intro_road: {
      act: 1,
      scene:
        "The first picture of the story, the road down. Night. A long dusty road winds down a canyon toward a violet glow far below. A long line of cattle walks down it nose to tail, driven by enormous dark riders on horseback, as tall as the canyon walls, whose hats are lost in violet smoke. Near the front of the line, a brown-and-white dairy cow with a lemon-yellow ear tag is turned half round, looking back up the road at the last cold blue light on the rim above. Nothing in the sky is pink or rose. The cattle are all real cattle, on four legs.",
      cast: [{ file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" }],
      repaint: { from: "intro_road.r1.png", change: "the last light on the rim and the glow in the smoke are a cold blue and violet, with no pink, rose or magenta anywhere; nothing else changes" },
    },
    // The intro's second picture (story 8.1, a1-intro: "the Devil's desk at the foot of the road"), where he takes her
    // name (T7 r1 p1, looker-rules 2, 2026-12-15).
    devil_desk: {
      act: 1,
      scene:
        "The second picture of the story, the foot of the road down. Night, under a violet sky paling to a cold blue low down. At the bottom of the canyon road a tall plain wooden clerk's desk stands in the open dust under one hanging lantern, a huge open ledger on it. Behind the desk, a very tall gentleman in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat, writes in the ledger with a long pen, looking up politely. In front of the desk stands a brown-and-white dairy cow with a lemon-yellow ear tag, side-on, looking at him. Behind her, the line of cattle waits on the road, nose to tail. Nothing in the sky is pink or rose. The cattle are all real cattle, on four legs.",
      cast: [
        { file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" },
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman in shirtsleeves and a wide hat" },
      ],
    },
    // Act 1's midpoint (story 7.1): he rides up beside the cab, in his shirtsleeves. The train heads screen-left, as in
    // every fight. Its rose horizon is Act 1's sky's (LN279, finding 4, 2026-12-15): to be painted again, set aside as r1.
    devil_rides_up: {
      act: 1,
      scene:
        "Side-on, a long slate-blue steam locomotive with raspberry-pink driving wheels runs toward screen-left across pale dust and grey-green dead grass, under a deep violet dusk sky that pales to a cold blue along the horizon, with a small lime-green full moon high up. A brown-and-white dairy cow with a lemon-yellow ear tag stands on the engine's open footplate, looking round at the rider. Beside the footplate, on the near side, a very tall gentleman rides a huge charcoal horse at a gallop toward screen-left, keeping pace, touching the brim of his wide hat to her with two fingers and smiling politely; he is in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his hat. The cow keeps her own cream and cocoa-brown colours and the man his white, raspberry and charcoal: the violet of the dusk stays in the sky and the dust, and nothing in the sky or the smoke is pink or rose. The ground is bare: no bones, no skulls, no fences near.",
      cast: [
        { file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" },
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman in shirtsleeves and a wide hat" },
        { file: "char.engine.idle.png", who: "the locomotive", place: true },
      ],
      repaint: { from: "devil_rides_up.r1.png", change: "the sky low down along the horizon and the smoke are a cold blue and violet, with no pink, rose or magenta anywhere; nothing else changes" },
    },
    // Act 1's close, *Till the Cows Come Home* (story 8.2): the seam's picture (`scene/a1-close`).
    a1_close: {
      act: 1,
      scene:
        "Side-on at night, a long slate-blue steam locomotive with raspberry-pink driving wheels and its train of cars runs toward screen-left across pale dust and grey-green dead grass, under a deep violet sky that pales to a cold blue along the horizon. A brown-and-white dairy cow with a lemon-yellow ear tag stands on the engine's open footplate. An old brown ox with long horns and a broken half of a wooden yoke on his neck stands on the flat last car, looking back. Far behind them, at the right of the picture, a rival black locomotive lies on its side in a gully, the big hook of its crane car hanging empty. Beside the footplate a very tall gentleman rides a huge charcoal horse at a gallop toward screen-left, in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat, speaking down to the cow. Far ahead, at the left of the picture, the sky over the horizon glows blue-white with distant furnaces.",
      cast: [CAST.daisy, CAST.devil, CAST.engine, CAST.buck],
    },
    // Act 2's close, *Shift's Over* (story 8.3): the first picture of him in his new black coat (LN279, finding 2).
    a2_close: {
      act: 2,
      scene:
        "Side-on at night on the pale slag flats under an iron-blue sky full of white steam. At the right of the picture the Company Town, a whole town of sheds and chimneys on great iron wheels, has sat down in the slag like a tired animal, its furnaces going dark. Oxen climb out of its great wheels and walk toward the train. In front, a long slate-blue steam locomotive with raspberry-pink driving wheels and its cars run toward screen-left, a small brown-and-white spotted cow standing in its open cab; on the flat deck of the last car two old oxen stand side by side, one brown and one thin and grey, each with half of one broken wooden yoke on his neck. On a low ridge on the horizon, a very tall gentleman sits a huge charcoal horse, watching without a word, in a new long black frock coat of deep charcoal slate open over a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat; his long shadow reaches all the way down the slag to the line. He and his horse are small enough to stand whole in the middle of the picture's height, his hat well below the top: the top fifth of the picture is only sky and steam, and the train's rails lie no lower than four fifths of the way down, with open slag under them.",
      cast: [
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman, here in a new long black frock coat over his waistcoat" },
        CAST.engine,
        { file: "panel.a2_late.png", who: "the two old oxen, each with half of one yoke, and a wheel of the Company Town" },
        { file: "panel.a2_open.png", who: "the spotted cow in the open cab, and the Company Town, a town on great wheels" },
      ],
    },
    // The rest of the story's scenes, each a picture of its own (a player's run, 2026-12-22: the Devil riding beside the
    // cab was one picture four times, still in the Low Country's dusk among the works, and trains stood on the grass with
    // the only track behind them). Each keeps its people and its train to the picture's middle band, since a wide window
    // cuts the sky and the ground.
    // The talk each act begins on (bible a1-call, a2-call, a3-call, 2026-12-22). The first is the introduction's last
    // screen, where Clinker says the owner's line to a new driver.
    a1_call: {
      act: 1,
      scene: `Side-on and close at night, the open footplate of ${STORY.engine} running toward screen-left on its rails: only the back half of the engine and the front half of its coal tender are in the picture, large. At the left of the footplate ${STORY.daisyShort} has one front hoof at the open firebox and has turned her head right round to look at who is behind her, one ear up. At the right a small round-bellied soot-black imp with a jade-green neckerchief is climbing down over the front of the coal heap toward her, half awake, with a dent in the coal behind him where he was asleep, his long shovel over one shoulder; a few lumps of coal roll down ahead of him. The two of them look straight at each other across the middle of the picture. The firebox lights them from below, lemon-white. Behind them pale dust and grey-green dead grass, a far fence, and a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.stoker, CAST.engine],
    },
    a2_call: {
      act: 2,
      scene: `Side-on and close at night in the Devil's steelworks, the open footplate of ${STORY.engine} running toward screen-left on its rails: only the back half of the engine, its coal tender and the front of one flat car behind it are in the picture, large. Beside the line a tall iron pole leans in over the cab with two great pale steel loudspeaker horns on it, pointed down at the train. A small round-bellied soot-black imp with a jade-green neckerchief stands in the middle of the footplate with his shovel upright in both hands and his mouth a little open, gazing up at the horns like somebody who has been offered the moon. ${STORY.daisyShort} beside him at the throttle looks at him sideways, one eyebrow up. On the flat car ${STORY.buckShort} looks away from them both, toward the works. Far behind, small, a row of imps in overalls on an iron gantry have all put down their hammers and turned to look at the train. An iron-blue sky full of white steam, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white. ${STORY.band}`,
      cast: [CAST.daisy, CAST.stoker, CAST.engine, CAST.buck],
    },
    a3_call: {
      act: 3,
      scene: `Side-on under a deep bottle-green sky with green smoke low on the horizon, a train runs toward screen-left on its rails: the coal tender of ${STORY.engine} at the left edge of the picture and one low open flat car behind it, large and close, bare planks with no walls. On the flat car the two old oxen, one brown and one grey, each with long pale horns and half of the same broken wooden yoke on his neck, lie side by side with their shoulders touching: the grey one has turned his head to the brown one with a small dry smile, and the brown one looks straight ahead, perfectly solemn. On top of the coal a small round-bellied soot-black imp with a jade-green neckerchief sits hugging his shovel and looks back over his shoulder, uneasy. Behind them all, across the pale ground, a very tall gentleman in a long black frock coat and a wide hat rides a huge black horse level with the train, far bigger than he should be, his face still and turned straight ahead, saying nothing. ${STORY.band}`,
      cast: [
        { file: "panel.a2_late.png", who: "Buck and Bright, the two old oxen, each with half of one yoke" },
        CAST.stoker,
        CAST.engine,
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman, here in a long black frock coat over his waistcoat" },
      ],
    },
    a1_mid: {
      act: 1,
      scene: `Side-on and close at dusk, the open footplate of ${STORY.engine} running toward screen-left on its rails, only the back half of the engine and the front of its coal tender in the picture. ${STORY.daisy}, looking straight down at the rider, unmoved. A small round-bellied soot-black imp with a jade-green neckerchief peers over the coal behind her, holding a long shovel. At the right, level with the footplate and large in the picture, ${STORY.devil} leans down from his saddle with one forearm on his knee, his wide hat lifted off in his other hand in greeting, the two short bone horns showing in his white hair, smiling politely up at her; his huge charcoal horse keeps pace at an easy canter. Behind them stockyard fences and bare trees go by under a violet dusk sky with a small lime-green moon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.devil, CAST.engine, CAST.stoker],
    },
    a1_late: {
      act: 1,
      scene: `Side-on at dusk on the pale dead grass of the Low Country, two railway tracks run side by side. On the nearer track ${STORY.engine} pulls away toward screen-left at the left of the picture, ${STORY.daisyShort} on its open footplate looking back over her shoulder. At the right, on the farther track, a black crane car has swung its long jib across, and its big iron hook has hold of the train's last car, a bare flat car, and lifts it clear of the rails, tilted. ${STORY.buck} stands braced on the tilting deck, his head up, calling after her. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine, CAST.buck, CAST.hook],
    },
    a2_open: {
      act: 2,
      scene: `Side-on at night on the pale slag flats under an iron-blue sky full of white steam, foundries burning blue-white along the horizon and a huge lime-green moon half risen behind them. At the right the Company Town, a whole town of sheds and chimneys built on one iron frame on two great iron wheels, taller than any building, with a loudspeaker horn of pale steel at each end and cattle walking inside its wheels, rolls across the slag toward the line. At the left, much smaller, ${STORY.engine} and three flat cars run toward screen-left on their rails; ${STORY.daisyShort} stands on the footplate and ${STORY.buckShort} on the first flat car, both looking up at the Town. ${STORY.band}`,
      cast: [CAST.engine, CAST.town, CAST.daisy, CAST.buck],
    },
    a2_mid: {
      act: 2,
      scene: `Side-on at night in the Devil's steelworks: an iron-blue sky with white steam, cranes and chimneys in iron-blue silhouette and furnace mouths burning blue-white. ${STORY.engine} runs toward screen-left on its rails with two flat cars behind it, and on the flat cars stands a small herd of real cattle, black and white, grey and brown, close together. ${STORY.daisy}, looking back at the rider. Beside the flat cars, large at the right of the picture, ${STORY.devil} rides his huge charcoal horse at an easy gallop toward screen-left, and points at the cattle with one long finger, counting them, no longer smiling. ${STORY.band}`,
      cast: [CAST.daisy, CAST.devil, CAST.engine, CAST.herd],
    },
    a2_late: {
      act: 2,
      scene: `Side-on and close at night on the pale slag flats, an iron-blue sky full of white steam behind. The right two thirds of the picture is one great iron wheel of the Company Town, as tall as a house, a treadmill with spokes and plank treads, sheds and lit blue-white windows above it; inside the wheel an old grey ox, thin, with long pale horns and the other half of a broken wooden yoke on his neck, walks and turns his head to look out between the spokes. At the left, on the flat deck of a railway car running on its rails beside the wheel, ${STORY.buck} stands with his neck stretched out toward him. ${STORY.band}`,
      cast: [CAST.buck, CAST.town],
    },
    a3_mid: {
      act: 3,
      scene: `Side-on under a deep bottle-green sky with green smoke, at the rim of the range. At the left of the picture a wide cattle guard, a flat bridge of pale iron bars, lies across a gap in the rock, and beyond it one bright line of lemon first light. In front of it a long still row of real cattle, black and white, grey and brown, stands shoulder to shoulder with their heads low, looking across the bars, and not one of them has set a hoof on them. At the right ${STORY.engine} comes slowly toward them on its rails; ${STORY.daisyShort} stands on its open footplate, and ${STORY.buckShort} on the flat car behind, both looking at the row of cattle. ${STORY.band}`,
      cast: [CAST.engine, CAST.daisy, CAST.buck, CAST.herd],
    },
    a3_late: {
      act: 3,
      scene: `Side-on and close under a deep bottle-green sky, ${STORY.engine} tears toward screen-left on its rails, its stack streaming lemon-white sparks. ${STORY.daisyShort} stands on the open footplate with her forehead against the long throttle lever, pushing it wide open. Beside her a small round-bellied soot-black imp with a jade-green neckerchief throws a shovel of coal into the glowing firebox with his whole body, grinning with joy. Far ahead at the left of the picture a tall wooden trestle bridge burns from end to end, lemon-white flames with pale lime edges, and far off on a ridge behind the train a tall rider on a dark horse watches. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine, CAST.stoker],
    },
    // The stops between the fights (the bible's Unknown stops and the Devil's offers, 2026-12-22): each a whole scene, found
    // by its scene's key (client/pages.tsx `panelKey`).
    a1_desk: {
      act: 1,
      scene: `A lost property office for cattle, standing out in the open beside the railway with no building round it: one long worn wooden counter in the dead grass, and behind it a wall of deep wooden shelves twice as high as a cow. The shelves are crammed with what cows lose: bells, horns, ear tags, milk pails, one lace-up boot, an umbrella; and among the luggage, on the middle shelf, two real cows lie folded up with a big blank paper tag tied to an ear each, quite patient, one with a cobweb from her horn to the wall. At the counter one small grey imp in sleeve garters and tiny round spectacles writes in a ledger without looking up. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} leans out of it, looking along the shelves. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a1_form: {
      act: 1,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `A little wooden signal box on tall stilts stands close beside the line, and a thin grey imp in a pale green eyeshade leans so far out of its window that only his boots are still inside, holding down to the train a sheet of bare paper as long as a towel and a pen on a string. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} stands on it, her head level with his, and looks at the pen, not at him. Behind him in the box the shelves bulge with rolled papers, and a drift of loose sheets has grown up round the feet of the stilts like snow. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a1_trough: {
      act: 1,
      scene: `In the middle of pale dead grass stands one long clean iron trough heaped high with the only good feed for a thousand miles: deep green clover, fat pale oats and small lemon flowers, with a soft clear light on it. The trough stands on the plate of a great cattle weighing scale, whose tall steel dial with a needle and bare face rises behind it, and at its far end a neat ramp leads up into a little dark shed with its door just open. On a low flat car behind the engine, at the right, three real cows stretch their necks out toward the feed as far as necks go; ${STORY.daisyShort}, on the footplate in front of them, has seen the scale and has not moved. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.herd, CAST.engine],
    },
    a1_yard: {
      act: 1,
      scene: `A yard where dead locomotives have been left: two long rows of old steam engines, all of one make, pale ash-grey and lilac-grey, sunk to their axles in tall dead weeds, their stacks leaning, their round lamps blank, nose down like horses asleep on their feet. A family of black crows has a nest in the nearest one's stack and looks out of it, offended. The line runs between the rows, and down it, at the right, comes ${STORY.engine} with its lamp lit, whole and bright; ${STORY.daisyShort} on its footplate has her head low, and on the flat car behind her an old brown ox with long pale horns and a broken half of a wooden yoke has taken a long look and shut his eyes. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.buck, CAST.engine],
    },
    a1_deal: {
      act: 1,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `Side-on and close: at the left a very tall gentleman in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat, rides a great black horse at an easy walk beside the train, his saddlebags hanging open. On the flat of one gloved hand he holds out across the gap a perfect little railway carriage no bigger than a hat, its windows lit, as you hold out sugar to a horse; from the open saddlebag behind his knee stick a bundle of folded bare papers with raspberry wax seals, a steel steam whistle and a glass jar with one small lemon-white flame in it. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} looks at the little carriage, not at him, and her ears are back. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.devil, CAST.engine],
    },
    a2_wages: {
      act: 2,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `The foot of an immense iron-blue factory wall, windowless as a cliff, and in it, very low down, one tiny barred pay window with a light in it. A queue of grey imps in overalls waits along the wall from the window to the edge of the picture: the first few are young, the next have grey beards, and the ones nearest the window have white beards that reach the ground, with cobwebs from their hats to the wall. A pale hand comes out between the bars holding one very small coin. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: a small round-bellied soot-black imp with a jade-green neckerchief, leaning right off its step by one arm, has his other hand stretched out toward the window as they go by, and ${STORY.daisyShort} holds him by the back of his neckerchief in her teeth. The Steerworks at night: pale slag flats, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white, an iron-blue sky full of white steam. ${STORY.band}`,
      cast: [CAST.stoker, CAST.daisy, CAST.engine],
    },
    a2_store: {
      act: 2,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `A company shop open on one side to the railway, like a stage: under one hard white lamp a small grey imp in a striped apron, with a pencil behind each ear, stands on a box at a steel cash register three times his own size and beams. Behind him, under three glass domes on a counter, gleam three splendid engine parts of azure-blue enamel and pale steel: a bell, a valve wheel, a whistle. Everything else in the shop is paper: blank slips on spikes, in bundles, in drifts up to the ceiling, and one paper roll that has run out of the till, over the counter, off the step and away along the track side out of the picture. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} looks along the paper to see where it ends. The Steerworks at night: pale slag flats, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white, an iron-blue sky full of white steam. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a2_grill: {
      act: 2,
      scene: `A grand steakhouse beside the line, all lit up: a long low building of dark slate-blue boards with tall windows of lemon-white light, and on its roof the outline of a smiling cow in pale steel tubes, wearing a cook's hat. In every window stands the black shape of a diner with two short horns and a napkin, knife and fork upright, and every one of them has turned to look out at the train. In front, large, two low open flat cars roll by toward screen-left: five real cows stand on them shoulder to shoulder, all staring very hard the other way, straight at us, with wide eyes; and an old brown ox with long pale horns and a broken half of a wooden yoke has put his big head in front of the smallest one's face so that she can't see. The Steerworks at night: pale slag flats, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white, an iron-blue sky full of white steam. ${STORY.band}`,
      cast: [CAST.buck, CAST.herd, CAST.engine],
    },
    a2_bar: {
      act: 2,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `A saloon bar with no saloon: one polished dark slate-blue counter with a pale steel rail runs along beside the railway line, dead level with the footplate, from one edge of the picture to the other and out of sight. Behind it shelves of milk: tall bottles, short bottles and churns, white and cool in clear light. A stout grey imp barman with a splendid white moustache, a white apron and a cloth over his arm has just sent a tall glass of milk sliding along the counter, and it keeps up with the train, a small splash standing up behind it. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} has her head out over the bar and watches the glass come alongside, her lips already out. The Steerworks at night: pale slag flats, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white, an iron-blue sky full of white steam. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a2_union: {
      act: 2,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `A meeting of a rail gang in the lee of a slag heap, round one hanging lamp: nine stout grey imps in overalls sit on kegs and sleepers in a ring, their long hammers stacked in the middle like tent poles, their tin lunch pails open beside them and every pail empty. On an upturned crate stands the smallest of them, a very serious imp in spectacles with a hand bell, holding up his arm for a vote, and every arm in the ring has gone up with his; two of the gang have put up both. One has seen the train and nudges the next. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} looks out over their heads. The Steerworks at night: pale slag flats, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white, an iron-blue sky full of white steam. ${STORY.band}`,
      cast: [CAST.daisy, CAST.buck, CAST.engine],
    },
    a2_deal: {
      act: 2,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `Side-on and close: at the left a very tall gentleman in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat, rides a great black horse beside the train and holds out a pen, handle first, with a small polite bow from the saddle. In his other hand is the top of a contract, a strip of bare pale paper that has unrolled over his arm, down the horse's flank and away behind them both along the ground, on and on, out of the picture, with one raspberry wax seal as big as a dinner plate hanging from it. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} has followed the paper with her eyes all the way back and has not looked at the pen. The Steerworks at night: pale slag flats, chimneys and cranes in iron-blue silhouette, furnace mouths burning blue-white, an iron-blue sky full of white steam. ${STORY.band}`,
      cast: [CAST.daisy, CAST.devil, CAST.engine],
    },
    a3_moon: {
      act: 3,
      scene: `The whole middle of the picture is one gigantic lime-green full moon standing on the crest of a bare hill, so near that its craters are as big as ponds, and across its face, high up, one small scuffed hoofprint. The railway line runs up the hill straight at it, and the crest curls up at the end like a ramp. In front, near us, one low open flat car rolls toward screen-left with the two old oxen on it, one brown and one grey, each with long pale horns and half of the same broken wooden yoke on his neck; they stand side by side with their backs half turned to us and their heads tipped back at the same angle, looking up at it. Over the Moon at night: high dark-green range under a deep bottle-green sky with thin green smoke, and far off at the left one low bright line of lemon first light, the rim. ${STORY.band}`,
      cast: [{ file: "panel.a2_late.png", who: "Buck and Bright, the two old oxen, each with half of one yoke" }, CAST.engine],
    },
    a3_wait: {
      act: 3,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `A level crossing on the open range at night, its long white gate shut across a cart road. Behind the gate, politely waiting for the train to go by, sits Death in a small neat black pony trap: a tall lean figure in a plain long dust coat of pale grey, with the clean white skull of a longhorn steer for a face, a scythe laid across his knees with a little cloth tied over its blade; an old pale horse, all ribs, stands in the shafts and crops the grass. He lifts his wide flat hat to the train like an old neighbour. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} looks across at him and gives him one short nod. Over the Moon at night: high dark-green range under a deep bottle-green sky with thin green smoke, and far off at the left one low bright line of lemon first light, the rim. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a3_auction: {
      act: 3,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `An auction held out on the dark range beside the line: on a high auctioneer's stand built up on a railway handcar stands the Cash Cow, exactly as in the reference, with a small wooden hammer in her teeth, raised to strike. Round her stand the lots, each with a blank ticket tied on: a grandfather clock, a stuffed pike in a case, a church bell, a single wagon wheel, a throne. In front of her are six neat rows of empty folding chairs in the grass, and in the very middle one sits one vulture, holding up a paddle. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} watches from the footplate, taking care not to nod. Over the Moon at night: high dark-green range under a deep bottle-green sky with thin green smoke, and far off at the left one low bright line of lemon first light, the rim. ${STORY.band}`,
      cast: [{ file: "char.trader.idle.png", who: "the Cash Cow, who sells from a handcar" }, CAST.daisy, CAST.engine],
    },
    a3_tent: {
      act: 3,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `A great white revival tent stands on the dark range beside the line with its front thrown open and a clear lemon-white light pouring out of it. Inside, rows and rows of round white sheep on benches sing with their eyes shut and their mouths wide open. On a barrel at the tent's mouth stands the preacher, a very thin old billy goat with a long white beard, in a black coat and a white collar, his front hooves up on a lectern, one of them flung out to point straight at the engine. A sheep at the end of the front row holds out a steel collection plate toward the train. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} looks behind her to see who he means. Over the Moon at night: high dark-green range under a deep bottle-green sky with thin green smoke, and far off at the left one low bright line of lemon first light, the rim. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a3_wreck: {
      act: 3,
      // Mirrored after the painting: the engine heads toward screen-left.
      scene: `In deep dark-green grass beside the line lies an old steam locomotive on its side, from long ago, a rounder and smaller make than ours, pale lilac-grey, grown over with weeds and small white flowers, two of its cars behind it folded into the bank. Its round lamp is still alight: one thin lemon beam goes out from it low over the grass, straight toward the bright line of the rim at the left, and never reaches it. A small round-bellied soot-black imp with a jade-green neckerchief has got down and stands in front of its firebox door, his shovel planted, his neckerchief off and held in both hands. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture, moving at a crawl: ${STORY.daisyShort} has her head bowed. Over the Moon at night: high dark-green range under a deep bottle-green sky with thin green smoke, and far off at the left one low bright line of lemon first light, the rim. ${STORY.band}`,
      cast: [CAST.stoker, CAST.daisy, CAST.engine],
    },
    a3_camp: {
      act: 3,
      scene: `A riders' camp on the dark range, just left, with nobody in it: a small neat fire of lemon-white flame in a ring of stones, a steel coffee pot on it steaming hard, five tin cups set round it, one of them knocked over and still rolling, five bedrolls thrown open, five pairs of tall boots standing in a row. Three black saddle horses are tied to a rail behind and look at the empty boots. Far off on the skyline five tiny figures in long white underwear are running for the hills. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture: ${STORY.daisyShort} looks down at the camp, and beside her a small round-bellied soot-black imp with a jade-green neckerchief is already holding out a mug. Over the Moon at night: high dark-green range under a deep bottle-green sky with thin green smoke, and far off at the left one low bright line of lemon first light, the rim. ${STORY.band}`,
      cast: [CAST.daisy, CAST.stoker, CAST.engine],
    },
    a1_points: {
      act: 1,
      scene: `A railway switch in the dead grass, the track dividing in two: one line runs on level into the distance, and the other, the left one, goes round a bend and stops short in the air at the broken end of a trestle over a dark gully, plain to see. Between them, big in the middle of the picture, a lean dun-coloured steer with one crumpled horn stands on his four legs, leaning a shoulder against the tall steel switch lever with his front hooves crossed, a straw in his mouth, an old lilac waistcoat with folded pale paper money sticking out of its pocket. He nods toward the broken line with a wide, warm, far too honest smile. At the right edge of the picture the open footplate of ${STORY.engine} rolls slowly by on its rails toward screen-left, only the cab end of it in the picture, coming up behind him: ${STORY.daisyShort} looks out with one eyebrow up. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [CAST.daisy, CAST.engine],
    },
    a1_sorry: {
      act: 1,
      scene: `By a siding in the dead grass stands the lean dun-coloured steer with one crumpled horn and the old lilac waistcoat, the same one, on his four legs with his head hung low, looking up at the train from under his brows, very sorry and rather hopeful. On his head is a wide grey cowhand's hat much too big for him, that rests on his ears. Behind him, badly hidden under a bit of sacking, lies a heap of shining new engine parts of pale steel and azure-blue enamel, with drag marks in the dust that lead away from it to a far-off railway line. At the left edge of the picture is the back part of ${STORY.engine} that runs toward screen-left on its rails: its long boiler runs off the left edge of the picture, and only its open footplate, the back end of it, is whole in the picture, so that whoever is on it looks back toward the right at what the train is passing: ${STORY.daisyShort} looks down at him for a long moment. The Low Country at dusk: pale dust and grey-green dead grass, bone-white fences far off, a deep violet sky paling to a cold blue along the horizon. ${STORY.band}`,
      cast: [{ file: "panel.a1_points.png", who: "the steer at the points" }, CAST.daisy, CAST.engine],
    },
    // The ending (bible a3-end), a line a picture: out over the cattle guard, into a morning.
    a3_end_1: {
      act: 3,
      scene: `Side-on at first light at the rim of the range, the green smoke thinning and a pale clear blue morning coming up along the horizon. ${STORY.engine} rolls at a walking pace toward screen-left over a flat bridge of pale iron bars, with three flat cars behind it. Real cattle, black and white, grey and brown, are stepping up from the grass onto the slow flat cars, and ${STORY.buckShort} stands on the first car making room for them. ${STORY.daisyShort} stands on the footplate looking back at them. ${STORY.band}`,
      cast: [CAST.engine, CAST.daisy, CAST.buck, CAST.herd],
    },
    a3_end_2: {
      act: 1,
      scene: `Early morning, a wide open field of deep green grass under a huge pale clear blue sky with soft white cloud and a low lemon-white sun. The railway track runs in from the right of the picture and simply ends in the grass. ${STORY.engine} stands still at the very end of the rails, one thin thread of white steam going straight up from its stack, its flat cars behind it. ${STORY.daisyShort} has stepped down and stands in the grass in front of the engine, quite small, looking out over the field. Nobody else is near. It is very quiet. ${STORY.morning} ${STORY.band}`,
      cast: [CAST.engine, CAST.daisy],
    },
    // Painted twice: the first had another train, heading right, and a cow for Bright.
    a3_end_3: {
      act: 1,
      scene: `Morning, a wide open field of deep green grass under a pale clear blue sky with a low lemon-white sun. In the middle distance ${STORY.engine}, facing screen-left, stands still on its rails with a row of low open flat cars behind it, bare planks with no walls and no roofs. Real cattle, black and white, grey and brown, step down from the flat cars and wander out into the grass, some already grazing, one kicking up her heels. In front, large, the two old working oxen of the first reference stand side by side facing screen-left, their shoulders touching: ${STORY.buckShort}, and an old thin grey ox with long pale horns and the other half of the same yoke on his neck, a bull-necked ox with no udder; both watch the others go. ${STORY.morning} ${STORY.band}`,
      cast: [{ file: "panel.a2_late.png", who: "Buck and Bright, the two old oxen, each with half of one yoke" }, CAST.engine, CAST.herd],
    },
    a3_end_4: {
      act: 1,
      scene: `The inside of the cab of a steam locomotive in the morning, seen side-on: on the left the round firebox door stands open and the fire in it has burned down to a few dim lilac-grey embers. A small round-bellied soot-black imp with a jade-green neckerchief sits on the floor in front of it with his long shovel laid across his knees, looking into it, his shoulders loose for the first time. ${STORY.daisyShort} stands beside him with her nose near his shoulder. Through the windows a pale blue morning sky and a line of green field; soft white daylight falls across the wooden floor. The iron walls are deep slate blue with pale steel lining stripes. ${STORY.morning} ${STORY.band}`,
      cast: [CAST.daisy, CAST.stoker, { file: "panel.home_cab.png", who: "the cab", place: true }],
    },
    a3_end_5: {
      act: 3,
      scene: `Side-on at first light at the rim of the range. A flat bridge of pale iron bars, a cattle guard, lies across a gap in the rock in the middle of the picture. On its near side at the right, under the last of the bottle-green smoke, a very tall old gentleman stands on foot, alone, in white shirtsleeves and a raspberry-pink waistcoat, with pale ash-grey skin, a white moustache, his wide hat in his hand and two short bone horns in his white hair, looking at his own long black frock coat, which hangs on the last wooden post beside the bars. On the far side at the left, small and bright, a green field under a pale blue morning, with a slate-blue locomotive standing still in it and cattle grazing round it. ${STORY.band}`,
      cast: [CAST.devil],
    },
    // The last page's field, empty: the train the run built, Daisy and the herd are stood on it (client/staged.tsx
    // `atRest`), so nobody is painted in it.
    last_field: {
      act: 1,
      scene: `Side-on, a wide open field of deep green grass in the morning under a huge pale clear blue sky with a little soft white cloud and a low lemon-white sun near the left edge. One single straight railway track, two pale steel rails on short dark ties, crosses the whole picture from the left edge to the right edge, perfectly level, seen exactly side-on, a little above the middle of the picture. Far low blue hills and a line of trees behind it; in front of it only mown grass, a few small white flowers and one flat grey stone. Nobody and nothing stands in the picture: no train, no cattle, no people, no buildings. ${STORY.morning}`,
    },
    // Act 3's opening (story 7.3): the owner's own sentence in one picture (LN221). From draft-2's panel, in this style.
    // He wears his new black coat from Act 2's close (LN279, finding 2, 2026-12-15): to be painted again, set aside as r1.
    act3_open: {
      act: 3,
      scene:
        "Side-on and from a little below, a long slate-blue steam locomotive with raspberry-pink driving wheels thunders toward screen-left across a tall wooden trestle bridge high over a canyon of violet rock, sparks streaming back from its stack. The trestle behind it is on fire: tall lemon-white flames with pale lime edges climb its timbers at the right of the picture. A huge lime-green full moon hangs below the bridge, down in the canyon, shining up through the trestle's timbers. The night sky is a deep bottle green, with pale rose and lemon first light along a far rim. Beside the engine, galloping in the air level with its footplate and as tall as the engine itself, an enormous gentleman on an enormous charcoal horse rides toward screen-left, one long arm reaching out for the footplate; he wears a new long black frock coat of deep charcoal slate open over a raspberry-pink waistcoat, its tails flying, with pale ash-grey skin, a white moustache and two short bone horns through his wide hat. A brown-and-white dairy cow with a lemon-yellow ear tag stands on the engine's open footplate, facing forward, not looking at him. Far off in the green smoke, enormous dark riders on horseback, as tall as hills.",
      cast: [
        { file: "sheet.player.png", who: "Daisy, a brown-and-white dairy cow" },
        { file: "char.villain.idle.png", who: "the Devil, a very tall gentleman, here in a new long black frock coat over his waistcoat" },
        { file: "char.engine.idle.png", who: "the locomotive", place: true },
      ],
      repaint: { from: "act3_open.r1.png", change: "the gentleman on the horse wears a new long black frock coat of deep charcoal slate, open over his raspberry-pink waistcoat, its tails flying out behind him, in place of his white shirtsleeves; nothing else changes" },
    },
  },
  // 2026-12-15, T7 r1 verifier finding 9 (LN305, "a similar logo but cow-themed"): the title's mark was a lightning bolt,
  // the one mark of the three with nothing of a cow; its words now ask for the engine's front with a cow's horns.
  // The title's mark and the world's two (LN305, LN311, LN312, LN313; LN375: Codex's first pass, sources in
  // `yard/games/last-train/art/marks/`). Each in the look of a transit agency's wordmark, in its own lettering and its
  // own mark, copying neither Caltrain's nor Caltrans's artwork.
  logos: {
    last_train: {
      name: "Last Train",
      subject:
        "the words LAST TRAIN in heavy slanted capitals, lemon yellow with a thick deep plum outline and a deep plum drop shadow, led by one simple mark in the same lemon and plum: a locomotive's front seen head-on, round smokebox door and headlamp, with a pair of short curved cow's horns on its smokebox, in the look of a transit agency's wordmark: its own lettering and its own mark",
    },
    cowtrain: {
      name: "CowTrain",
      subject:
        "the word COWTRAIN in heavy slanted capitals, cream white with a thick deep plum outline and a deep plum drop shadow, led by one simple mark: a cow's head seen from the front with two short horns, three speed lines trailing from it, in cream and plum; a railway's wordmark in its own lettering and its own mark",
    },
    cowtrans: {
      name: "CowTrans",
      subject:
        "the word COWTRANS in heavy slanted capitals, mint jade with a thick deep plum outline and a deep plum drop shadow, led by one simple mark: a shield holding a T whose crossbar curves up at both ends like a pair of horns, in mint jade and plum; a roads authority's wordmark in its own lettering and its own mark",
    },
  },
  // The finals' hero is Daisy, a cow: her idle stands 0.24 of a plate's height on the finals' canvas (452 px), which
  // sets every figure's pixels by its `height`. The stage a fight is drawn on is the client's (the packet, "The fight").
  finals: { stage: { head: 0.4, feet: 0.64, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92] } },
};

/**
 * Each fight's place: its act's place with one thing of its own on the horizon, from the story's scene of that fight
 * (`bible/story.ts`; the architect T7 r1 p0, "look"). Nothing stands on the ground and no figure is in it: the fight's
 * foes are figures of their own.
 */
function casePlaces(): Readonly<Record<string, { readonly act: number; readonly scene: string }>> {
  const act: Readonly<Record<number, string>> = {
    1: "the Low Country, the bottom of Cow Hell: a violet dusk sky paling to a clear cold blue along the horizon, nothing in it pink or rose, a small lime-green full moon a third of the way down the sky, stockyard fences and small pale blue branding fires in plum-violet silhouette along the horizon, and below the horizon soft sage-green dead grass with a few bone-pale patches of dust.",
    2: "the Steerworks, the Devil's works on the slag flats: an iron-blue sky with white steam, foundries, cranes and chimneys in iron-blue silhouette along the horizon with their furnace mouths burning blue-white, a huge lime-green full moon half risen on the horizon, and below the horizon pale blue-grey slag with a few dark cinder ruts.",
    3: "Over the Moon, the high range at the rim of Cow Hell: a deep bottle-green sky with green smoke, no moon in the sky, far canyon rims of violet rock along the horizon, and below the horizon a level shelf of pale ash-grey grass and violet rock with a lime-green glow shining up from a crack just under the horizon.",
  };
  const own: Readonly<Record<string, readonly [number, string]>> = {
    a1_gate: [1, "At the left of the picture, ahead of the line, the tall timber arch of the stockyard gate stands on the horizon, its two great gates swung half shut."],
    a1_heelers: [1, "Long low kennel sheds and a dog run stand behind the fences, with a long trail of dust kicked up along the horizon."],
    a1_rustlers: [1, "A rustlers' camp stands far off by a dry creek bed: three low tents, a ring of stones round a small pale blue fire and a line of empty corral posts."],
    a1_inspector: [1, "A long low brand office stands on the horizon with one lit window, a tall branding post outside it and a row of pale blue branding fires beside it."],
    a1_hangman: [1, "A tall iron railway crane stands on a siding on the horizon, an empty hook hanging from its jib, and a line of telegraph poles runs along the horizon beside it."],
    a2_gang: [2, "Stacks of rails and ties are piled along the horizon beside a pile driver's tall frame and a gang's row of low tents, all in iron-blue silhouette."],
    a2_committee: [2, "A tall works office with a long row of lit windows and a clock tower stands on the horizon, and loudspeakers on tall poles stand in a row along it."],
    a2_repo: [2, "A repossession yard stands on the horizon behind a tall iron fence and a locked gate: stacked wheels, boilers and pieces of seized machines under a crane."],
    a2_town: [2, "The deep wheel ruts of the Company Town cross the far slag toward the horizon, where a huge iron shed, the Town's berth, stands open and empty."],
    a3_ties: [3, "Far ahead, at the left of the picture, a long low fire burns along the horizon, lemon-white with pale lime edges, its smoke streaming back across the sky."],
    a3_outriders: [3, "Riders' cairns stand on the far canyon rims, and one signal fire burns lime-green on a butte, its smoke trailing."],
    a3_coyotes: [3, "Coyote dens show in the far canyon walls, dark holes under overhangs of violet rock."],
    a3_drovers: [3, "The green smoke is thick here and hides the farthest rims, and in it enormous dark riders on horseback, as tall as hills, are close."],
    a3_devil: [3, "Far ahead, at the left of the picture, a gap in the farthest rim shines with lemon and pale lime first light, and a cattle guard's pale bars glint across it."],
  };
  return Object.fromEntries(Object.entries(own).map(([id, [a, words]]) => [`bg/case/${id}`, { act: a, scene: `${words} The rest is its act's place, ${act[a]}` }]));
}

/** The Devil's model figure, passed to the pictures that show him riding. */
const DEVIL_RIDER_REFERENCE =
  "The reference image is a full-length figure of this gentleman on foot, in his shirtsleeves. Paint the same man, matching his face, moustache, hat, horns, waistcoat, colours and proportions exactly, now in a new long black frock coat and on horseback as described below. This is a new image, not an edit of the reference.";

/**
 * The card pictures the tables give words to, where `art/subjects/cards.json` gives none: the style's own two, and the
 * four carried from draft-1, which showed no car of the train (LN279, T6 referee finding 8, 2026-12-15): each shows its
 * card's car, side-on and large, as the train carries it, and is to be painted again from these words. The four cars
 * carry their paint as a band, as the train does (G1 r3, 2026-12-20).
 */
const CARD_WORDS: Readonly<Record<string, string>> = {
  coal_shovel:
    "Coal Shovel's car, side-on and large, filling the picture: a low open wagon with muted slate-blue sides, one broad band along their top painted bright lemon yellow, heaped high with coal, lemon-white embers glowing between the lumps and a big iron coal shovel stuck upright in the heap, lemon-white sparks streaming back from it as the train rushes along. Behind it a violet Low Country night, pale blue branding fires on the far horizon. Only the one car is in the picture: no locomotive, no animals and no people",
  steam_hammer:
    "Steam Hammer's car, side-on and large, filling the picture: a flatcar carrying a tall pale steel steam-hammer frame of two girders, each with one broad bright azure-blue band near its top and the top plank of the flatcar's sides the same azure, its heavy iron hammer head slamming down onto its anvil block in a burst of lemon-white sparks, white steam jetting from its cylinder. Behind it an iron-blue night, foundry chimneys in silhouette and white steam. Only the one car is in the picture: no locomotive, no animals and no people",
  dining_car:
    "Dining Car's car, side-on and large, filling the picture: a short closed passenger car with a gently curved roof and muted slate-blue wooden sides with one broad bright jade-green band below its windows, its row of tall windows lit lemon-white from inside, white tablecloths and table lamps showing through them, and nobody at any window. Behind it an iron-blue night with white steam. Only the one car is in the picture: no locomotive, no animals and no people",
  runaway_boiler:
    "Runaway Boiler's car, side-on and large, filling the picture: a flatcar carrying one fat riveted pale steel boiler tank with two broad bright lemon-yellow bands round it, the top plank of the flatcar's sides the same lemon, its seams glowing lemon-white, its safety valve screaming white steam and its gauge's needle hard over, as the train crosses a burning wooden trestle high over a violet canyon under a deep bottle-green sky. Only the one car is in the picture: no locomotive, no animals and no people",
  coupling_rod:
    "seen side-on at night, two railway cars of a moving train swap places in mid-air over the track: a bright azure-blue steam-hammer car and a bright lemon-yellow coal car arc past each other, lifted on one long pale steel coupling rod that turns like the hand of a clock, lemon-white sparks flying from its two hooks. Behind them a deep bottle-green night sky and far violet canyon rims. Only the two cars and the rod are in the picture: no locomotive, no driver, no animals and no people",
  double_shift:
    "seen side-on at night, a bone-white flatcar carrying two big pale steel flywheels spinning so fast their spokes blur, joined by one long connecting rod, with a small bell on a post ringing between them and a ring of lemon-white sparks round each wheel. Behind it an iron-blue night sky, white steam, and far foundry chimneys in iron-blue silhouette. Only the one flatcar is in the picture: no locomotive, no driver, no animals and no people",
  // Wide open's nine cards (2026-12-22), in the words their pictures were painted from.
  ash_blanket:
    "An old-fashioned iron bed, painted bone white, seen from the side and a little from above, with round knobs on its posts, and over it a thick quilt of bone-white squares, tucked in smooth and tight, falling in one big soft shape that fills most of the picture. Tucked up in it in a row, their tops on one long white pillow, lie three hot cinders: rough many-sided lumps of dark slate-grey clinker with thin bright lemon-white cracks glowing in them, no faces, no eyes, only lumps. The smallest, at the end, wears a little white nightcap with a bobble. A thread of pale smoke goes up from under the quilt's edge, as quiet as a snore. The picture is nearly all white against an iron-blue night of far chimneys and steam, soft and out of focus, with a pale halo round the bed and only two or three sparks.",
  buckshot:
    "A short fat blunderbuss as big as a calf, side-on, firing toward the left and bucking like a colt: its barrel, azure-blue enamel with two pale steel bands, kicks up steeply to the left and opens in a wide pale steel trumpet mouth, and its thick deep-plum stock points down to the right. Out of the mouth burst a lemon-white flash and seven round pale steel balls, spreading in a wide fan, each ball big enough to be counted. Strapped on the gun's back is a small riding saddle, and it is empty: its two stirrups fly up in the air, and over it hangs the rider's wide bone-grey hat, all that is left of him. The trumpet mouth and the fan of balls are what is seen first. No hand and nobody is in the picture. The night between the blurred boiler and the smoke is deep violet, with a pale halo round the gun.",
  cow_tipping:
    "A giant tin roly-poly toy in the shape of a sitting cow, the kind that cannot be pushed over because its round bottom is full of lead: one fat egg-shaped body of glossy azure-blue enamel with three big bone-white patches, a small round head with two stubby horns and two ears held out, and no legs. It has been pushed, and has swung back: it leans hard over toward the left, huge and heavy, at the very end of its roll. Its painted eyes are closed in two calm curves, for it is fast asleep. From under the edge of its round base, at the left, stick out two long thin ash-grey boots, toes up, and beside them lies a flattened bone-grey hat with a raspberry-pink band. The toy is the one large thing in the picture; the boots are found second. Around it a pale halo, a short lemon-white flash where it struck, and behind it the violet dusk with its fences, out of focus.",
  cowhand:
    "A giant iron hand, a ranch hand's work glove made as a machine, in glossy azure-blue enamel with pale steel knuckle joints and a wide slate cuff at the bottom right: it comes up from the lower right and lies open, palm up, fingers a little curled, as steady as a floor. On the palm stands one small black-and-white cow on her four legs, a real cow, side-on, not in the least surprised to be there. She has the tip of the iron thumb in her mouth and is chewing it, her eyes half closed. The hand is the big shape and fills four fifths of the height; the cow is a third as tall as the picture and stands clear against the sky above the palm. Behind them the violet dusk of the first reference, blurred, with a pale halo round the hand and the cow, and a few lemon-white sparks blowing past.",
  kerosene:
    "One big garden watering can, side-on, tipped forward toward the left and pouring: a round-shouldered can painted a soft smoke lilac all over, with a pale steel hoop round its foot, a high arched handle, and a long straight spout ending in a wide round rose. What falls from the rose is kerosene, in long shining pale drops, and where the drops land along the bottom of the picture they have come up as flowers: a neat row of four flames in the shape of tulips, pale blue with lemon hearts, each on a thin green stem with two leaves. It is all as peaceful as a garden. The can fills the upper three quarters of the picture, a clear lilac shape against the dark bottle-green night, with a pale halo round it and a few lemon-white sparks going up from the tulips. No hand holds the can and nobody is in the picture.",
  kitchen_car:
    "One enormous frying pan, its round azure-blue enamelled underside turned full to the viewer, its long pale steel handle running down to the lower right, caught at the end of a mighty swing and ringing: two short curved lemon-white strokes stand off its rim. In the middle of the pan is a deep dent, beaten in where it met somebody, and the dent is exactly the shape of somebody's head in a wide flat-brimmed hat with two short horns. A single white dinner plate, unbroken, spins in the air at the upper left. The pan is a great plain disc that fills four fifths of the height, and stands in front of the lime-green moon so that its blue edge is sharp against it. No hand holds it and nobody is in the picture. The works and their white steam are soft shapes in an iron-blue night, with a few lemon-white sparks.",
  powder_car:
    "One very fat powder keg, lying on its side and bulging, painted a bright glossy azure blue, with four broad pale steel hoops strained tight and thin lemon-white light showing in the seams between its staves. Its fuse comes out of the round end at the right, and the fuse is a length of plaited cream rope that is the very picture of a cow's tail: thick at the root, swinging up in one big lazy S over the top of the keg, frayed out at its tip into a long tuft, and the tuft is alight, a hard bright star of lemon and white with sparks jumping off it. The keg and the curl of the rope over it make the whole silhouette, filling four fifths of the height. No cow is to be seen, nothing is written on the keg and nobody is near. Behind, soft bottle-green smoke and a far glow of lime, and a pale halo round the keg.",
  trip_hammer:
    "A blacksmith's trip hammer, side-on, large, and lying across the picture like a seesaw: one long thick azure-blue beam on a pale steel pivot, at its left end a heavy square pale steel hammer head lifted high, at its right end a slate iron wheel that trips it, and the four pegs round that wheel are four neat pale steel cow's hooves, one of them just now pressing down on the beam's tail. Under the great raised head stands a small slate anvil, and on the anvil, waiting, one white boiled egg in a white egg cup. The beam and the head make one bold slanting shape that reads at once; the egg is small and perfectly calm. Nobody is in the picture. Behind, the violet dusk of the Low Country, soft and out of focus, a pale glow round the hammer, and small lemon-white sparks drifting across.",
  well_done:
    "One big round kettle grill of glossy azure-blue enamelled iron, seen from the side and tilted a little, filling four fifths of the picture's height: a deep round bowl on three short pale steel legs, its domed lid thrown right back on its hinge, and a crown of pale blue flames with lemon hearts standing up all round the rim. On the grate, in the place of the steak, lies one tall pointed cowboy boot, cooked through: charred deep slate, its toe curled up and one thin curl of white smoke rising from it, with a neat white paper frill round its top, as a cook dresses a chop. There is no meat anywhere and nobody in the picture. Behind it the bottle-green night of the reference, blurred to soft shapes, with a pale halo of light close round the grill and a few small slanting lemon-white sparks.",
};
const REPAINT_CARDS: readonly string[] = ["coal_shovel", "steam_hammer", "dining_car", "runaway_boiler"];

const AHEAD_RELICS: Readonly<Record<string, string>> = {
  headlamp: "a big locomotive headlamp: a square iron lamp box of muted slate blue with a round glass lens glowing lemon-white, a little chimney on top and a bracket below to bolt it onto an engine, with pale steel bolts and one raspberry-pink lining stripe",
  bell: "a locomotive bell in its yoke: a big pale steel bell hung in a curved slate-blue iron yoke on a bracket, with a short jade-green pull rope, polished and gleaming",
  big_whistle: "a big steam whistle: a tall pale steel whistle with three chimes of different lengths side by side on one slate-blue valve, with a short lever and a jade-green pull cord",
};

/** A vehicle's picture, in a vehicle's own words, in place of the data's figure picture of the same key. */
function vehicle(ctx: TableCtx, o: { readonly id: string; readonly pose: string; readonly words?: string; readonly lines: readonly string[]; readonly reference?: { readonly sentence: string; readonly file: string }; readonly act?: number }): Picture {
  return {
    key: `char/${o.id}/${o.pose}`,
    kind: "char",
    need: "figure",
    file: `char.${o.id}.${o.pose}`,
    size: SIZE.landscape,
    transparent: true,
    head: [o.reference?.sentence ?? "", VEHICLE_FRAME, ...o.lines],
    ...(o.words === undefined ? {} : { pose: o.words }),
    body: [...ctx.recipe.style("figure", o.act ?? 1, { hero: false, accent: "one small detail of the vehicle" }), ctx.recipe.spriteBackground],
    ...(o.reference === undefined ? {} : { refs: [{ raw: o.reference.file }] }),
  };
}

/** Every vehicle's pictures: the engine, the engine one step beyond (L138), each car at rest and, where given, at work, and the bosses that are machines. */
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
  for (const [id, c] of Object.entries(CARS)) {
    // A car is painted from a car already kept, so the train is one train: the coal car, draft-1's, for the style's
    // cars; the bare flatcar for every car whose machine stands on its deck.
    const base = id === "car_coal_shovel" ? {} : { reference: c.flatcar === true ? { sentence: FLATCAR_REFERENCE, file: "char.car_empty.idle.png" } : { sentence: CAR_REFERENCE, file: "char.car_coal_shovel.idle.png" } };
    out.push(vehicle(ctx, { id, pose: "idle", lines: [`From ${WORLD}: ${c.what} ${CAR_BODY}`], ...base }));
    if (c.firing !== undefined) out.push(vehicle(ctx, { id, pose: "attack", reference: { sentence: FIRING_REFERENCE, file: `char.${id}.idle.png` }, lines: [`From ${WORLD}: ${c.what} ${CAR_BODY}`, `At work: ${c.firing}.`] }));
  }
  for (const [id, m] of Object.entries(MACHINES)) {
    for (const [pose, words] of Object.entries(m.poses)) {
      const again = pose === "idle" ? {} : { reference: { sentence: MACHINE_REFERENCE, file: `char.${id}.idle.png` } };
      out.push(vehicle(ctx, { id, pose, words, act: m.act, lines: [`From ${WORLD}: ${m.look}.`], ...again }));
    }
  }
  return out;
}

/** The Devil riding (Act 3's boss, story 3.2), in his new black coat: painted from his figure on foot, so he is one man; then each pose from the rider's idle. */
function rider(ctx: TableCtx, id: "devil" | "devil_rider"): readonly Picture[] {
  const who = `From ${WORLD}: the Devil riding beside the train. ${DEVIL_COATED}. He rides a huge, lean, long-legged horse at a full gallop, with a plain saddle and a saddle blanket.`;
  const paint = ctx.recipe.paint("The Devil riding") ?? "";
  const body = [...ctx.recipe.style("figure", 3, { hero: false, accent: "one small detail of the rider" }), ctx.recipe.spriteBackground];
  const frame = "One full-body 2D game character sprite of one rider on one horse, the whole horse and rider in frame from the top of the hat to the hooves and from nose to tail, centred, filling about 80% of the canvas width, with clear margins.";
  const pose = (name: string, words: string, ref: { readonly sentence: string; readonly file: string }): Picture => ({
    key: `char/${id}/${name}`,
    kind: "char",
    need: "figure",
    file: `char.${id}.${name}`,
    size: SIZE.landscape,
    transparent: true,
    head: [ref.sentence, frame],
    pose: words,
    body: [who, paint, ...body],
    refs: [{ raw: ref.file }],
  });
  const again = { sentence: "The reference image is this rider and his horse. Paint the same rider and the same horse, matching his face, hat, horns, coat, clothes and colours and the horse's shape and colour exactly, now in the pose below. This is a new image, not an edit of the reference.", file: `char.${id}.idle.png` };
  return [
    pose("idle", "the horse at a full gallop in exact profile facing screen-left, all four hooves off the ground; he sits easy and upright in the saddle, reins in one hand, touching the brim of his hat with two fingers of the other, smiling politely toward screen-left, his coat tails flying", { sentence: DEVIL_RIDER_REFERENCE, file: "char.villain.idle.png" }),
    pose("attack", "the contact frame of a grab: the horse at a full gallop in exact profile facing screen-left; he leans far out of the saddle toward screen-left, one long arm stretched out at full reach with the hand open to seize something, the other hand on the reins, his smile gone thin", again),
    pose("hit", "struck from screen-left: the horse rearing back on its hind legs in profile facing screen-left, its head thrown up; he is rocked back in the saddle, one hand clamping his hat to his head, the other hauling on the reins, his eyes shut", again),
    ...(id === "devil"
      ? [pose("contact", "the contact frame of his hand on the footplate: the horse at a full gallop in exact profile facing screen-left; he leans far out of the saddle toward screen-left and down, one long arm at full reach with his open hand planted flat on something level with his knee, the other hand on the reins, his smile gone, his coat tails flying", again)]
      : []),
  ];
}

/** Clinker's bust, painted from his figure (`char.stoker.idle`, draft-1's), so the stoker on the footplate and the face at the seams are one imp (B5.14-skin; G1 r3, 2026-12-20). */
function clinkerBust(ctx: TableCtx): Picture {
  const p = art.people!["stoker"]!;
  return personBust(
    {
      key: "bust/stoker",
      file: "bust.stoker",
      lines: [sentence(cap(p.who)), p.look],
      act: 1,
      accent: "one small detail of their clothes",
      ref: {
        sentence: "The reference image is a full-length figure of this small imp. Paint the same imp, matching his face, eyes, horns, colours and neckerchief exactly, now as a head-and-shoulders portrait. This is a new image, not an edit of the reference.",
        from: { raw: "char.stoker.idle.png" },
      },
    },
    ctx.recipe,
  );
}

/** The data's tables, with the vehicles in their own words, the rider, every place through the style's plates, and the card pictures the tables give words to. */
export function artTables(ctx: TableCtx): ArtTables {
  const t = tablesFromData(ctx, art);
  const cards = Object.entries(CARD_WORDS)
    .filter(([id]) => id in ctx.content.cards)
    .map(([id, subject]) => cardPicture({ key: `card/${id}`, file: `card.${id}`, subject, game: art.game }, ctx.recipe));
  // Ahead of the content too: a picture may come before its card.
  const grown = [
    ...Object.entries(GROWN.cards).map(([id, c]) => cardPicture({ key: `card/${id}`, file: `card.${id}`, subject: c.card, game: art.game }, ctx.recipe)),
    ...Object.entries(GROWN.fittings).map(([id, f]) => relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject: f.object }, ctx.recipe)),
  ];
  const own = [...vehicles(ctx), ...rider(ctx, "devil"), ...rider(ctx, "devil_rider"), ...cards, ...grown, clinkerBust(ctx)];
  const mine = new Map(own.map((p) => [p.key, p]));
  // Every place is painted into `painted/`, where `compose/plates.py` puts its horizon on the rail's row and its roadbed.
  const plated = (p: Picture | Skip): Picture | Skip => (!isSkip(p) && p.kind === "place" ? { ...p, out: `painted/${p.file}.png` } : p);
  const ahead: Picture[] = Object.entries(AHEAD_RELICS)
    .filter(([id]) => !(id in ctx.content.relics))
    .map(([id, subject]) => relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject }, ctx.recipe));
  const pictures = [...t.pictures.map((p) => mine.get(p.key) ?? plated(p)), ...own.filter((p) => !t.pictures.some((q) => q.key === p.key)), ...ahead];
  // A card of content whose car fires and that the pose plan asks no car at work of (LN357: a tuned or new card, LN381).
  const firing = Object.entries(ctx.content.cards as Readonly<Record<string, { readonly type: string; readonly mech?: Readonly<Record<string, { readonly coupled?: unknown } | undefined>> }>>)
    .filter(([, c]) => c.type !== "junk" && c.mech?.["train"]?.coupled !== undefined)
    .map(([id]) => id);
  const unasked = ctx.poses === null || ctx.poses === undefined ? [] : firing.filter((id) => !(ctx.poses!.pieces[id] ?? []).some((p) => p.endsWith(".attack")));
  return {
    ...t,
    pictures,
    notes: [
      ...t.notes,
      `carried from draft-1, not painted from this packet: sheet.player, char.stoker.idle, panel.intro_road, and the cars car_empty, car_caboose, car_coal_shovel, car_steam_hammer, car_salvage_crew, car_dining_car at rest`,
      `to paint again from these words (LN279): ${REPAINT_CARDS.map((c) => `card.${c}`).join(", ")}, char.devil.*, char.devil_rider.*, char.car_semaphore.*, bg.low_country.line, panel.home_cab, panel.intro_road, panel.devil_rides_up, panel.act3_open`,
      ...(unasked.length === 0 ? [] : [`cards whose car fires with no car at work in style/poses.json pieces: ${unasked.join(", ")}`]),
    ],
  };
}
