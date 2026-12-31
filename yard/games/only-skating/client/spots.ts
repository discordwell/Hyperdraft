// The places the fights stand in, one line a spot: which fights stand there, whose country it lies in (its sky, its far
// skyline, its inks and the flat picture a page with no 3D draws), what she rides, and where everybody's feet are. The
// layout (table.tsx, phone/table.ts) reads it through shape.tsx `SET`, the stage by the fight's backdrop, and the page
// fetches a spot's set ahead of the fight by it (sets-ahead.ts). A fight with no line stands in its act's own place.
//
// A spot's set is `skin/spots/<its id>.ts`, found by that name (skin/sets.ts): a new spot is one line here and one file
// there, or one line that names another's set (`set`) for the same place at another hour. A line whose file is not written yet stands in its country's near set, at the line's own levels.

import { likeOf } from "../content/keys.ts";
import type { SetLevels, Share } from "./shape.tsx";
import { TIPPED } from "./tips.ts";

/** Whose sky, skyline and inks: the place a fight of the act stands in with no spot of its own. */
export type Country = "holy-ground" | "no-mans-land" | "deep-end" | "last-park" | "undercity";

/** Where a ring is chalked; how big, of the ring's own size: smaller on a thing that is narrow; and whether in ink, on paper. */
export type Sign = Share & { readonly size?: number; readonly pen?: true };

export type Spot = SetLevels & {
  readonly in: Country;
  /** The fights that stand here, by their keys in the story. */
  readonly fights: readonly string[];
  /** Whose set it is, where it is another spot's at another hour, or that place broken: the set knows which by `k.id`. */
  readonly set?: string;
  /** The thing under her wheels. No two sets of an act have her ride the same. */
  readonly rides: string;
  /** The hour, weather and light, by its name in skin/hours.ts. */
  readonly hour: string;
  /** How far across the foes of its fights stand, for the light behind each (up to three): three men's places where it does not say. */
  readonly lit?: readonly number[];
  /** Something of the place hangs over each man who came in here, so whoever is left keeps his place when another goes. */
  readonly keeps?: true;
  /** What they stand on is a picture (skin/painted.ts), so nothing of its set is built at their floor. */
  readonly painted?: true;
  /**
   * Where the spot's trick is chalked, on the thing it is done to: the stage lays it on whatever surface is there
   * (skin/chalk.ts). Null where that is somebody in the row, who has his own plate and button, or where every trick she does
   * is it.
   */
  readonly sign: Sign | null;
  /** The same on a phone, where her line lies over the top of the stage and the plates over its foot. */
  readonly near?: Sign;
  /** What moves here when the spot's trick is done, by the names spot-play.ts `play` takes: its set draws every one. */
  readonly moves: readonly string[];
};

/** Where everybody's feet are in a country's own place: what a fight with no spot stands on, and a spot whose set is not drawn yet. */
export const LEVELS: Readonly<Record<Country, SetLevels>> = {
  "holy-ground": { hero: { x: 0.165, y: 0.613 }, floor: 0.733, perches: [{ x: 0.638, y: 0.683 }] },
  "no-mans-land": { hero: { x: 0.165, y: 0.639 }, floor: 0.74, perches: [{ x: 0.85, y: 0.654 }] },
  "deep-end": { hero: { x: 0.165, y: 0.625 }, floor: 0.728, perches: [{ x: 0.63, y: 0.654 }] },
  "last-park": { hero: { x: 0.157, y: 0.56 }, floor: 0.726, perches: [{ x: 0.38, y: 0.524, air: 0.62 }, { x: 0.817, y: 0.54 }] },
  undercity: { hero: { x: 0.165, y: 0.625 }, floor: 0.735, perches: [{ x: 0.85, y: 0.668 }] },
};
/** Over the open middle of the stage, between her and the foes: where a trick's sign stands until its set says better. */
const SIGN: Sign = { x: 0.395, y: 0.3 };

export const SPOTS = {
  // ---- Act 1, Holy Ground.

  // The foot of the longest stair in the city, straight up out of the picture; a Wright's barrow, heaped with wheels, left at the bottom of it.
  stair: { in: "holy-ground", fights: ["a1-new-boots", "a1-first-boots"], rides: "the two planks laid down it for barrows' wheels", hour: "rain-before-day", ...LEVELS["holy-ground"], sign: { x: .404, y: .33 }, near: { x: .385, y: .37, size: .85 }, moves: ["helmets", "pram"] },
  // A handbell on every tenth step.
  "stair-dawn": { in: "holy-ground", set: "stair", fights: ["a1-first-bell"], rides: "the two planks laid down it for barrows' wheels", hour: "first-light", ...LEVELS["holy-ground"], sign: { x: .392, y: .235, size: .85 }, near: { x: .398, y: .3, size: .55 }, moves: ["bell"] },
  // The Wrights have leaned a row of cart wheels against it.
  "stair-dusk": { in: "holy-ground", set: "stair", fights: ["a1-first-shrine"], rides: "the two planks laid down it for barrows' wheels", hour: "late-dusk", ...LEVELS["holy-ground"], sign: { x: .405, y: .34, size: .9 }, near: { x: .39, y: .36, size: .85 }, moves: ["pram"] },
  // Half way up: a saint's foot in bronze, big as a tram, its toe kissed bright.
  foot: { in: "holy-ground", fights: ["a1-pilgrims"], rides: "the handrail polished by hands", hour: "candle-smoke", ...LEVELS["holy-ground"], sign: { x: .46, y: .5, size: .85 }, near: { x: .45, y: .5, size: .55 }, moves: ["steps"] },
  // The candles are all the light there is.
  "foot-night": { in: "holy-ground", set: "foot", fights: ["a1-knees"], rides: "the handrail polished by hands", hour: "candles-only", ...LEVELS["holy-ground"], sign: { x: .46, y: .5, size: .85 }, near: { x: .45, y: .5, size: .55 }, moves: ["flight"] },
  // One spoked wheel as high as the hall, small ones hung round it like bells.
  shrine: { in: "holy-ground", fights: ["a1-hung"], rides: "the altar rail", hour: "oil-lamps", ...LEVELS["holy-ground"], sign: { x: .395, y: .33 }, near: { x: .395, y: .33, size: .65 }, moves: ["wheels"] },
  // The great wheel is down on the work table, half its spokes out.
  "shrine-late": { in: "holy-ground", set: "shrine", fights: ["a1-rite"], rides: "the altar rail", hour: "oil-lamps-low", ...LEVELS["holy-ground"], sign: { x: .405, y: .457, size: .85 }, near: { x: .406, y: .457, size: .55 }, moves: ["wheel"] },
  // Her own face in torn paper, four floors high, with a price.
  wanted: { in: "holy-ground", fights: ["a1-poster"], rides: "the curl of old posters at the wall's foot", hour: "street-light-drizzle", ...LEVELS["holy-ground"], sign: { x: 0.372, y: 0.548, size: 1.15, pen: true }, near: { x: 0.372, y: 0.52, size: 0.85, pen: true }, moves: ["poster"] },
  // The great cracked bell in the open top of the tower, and the ramp of old bells down from it.
  bells: { in: "holy-ground", fights: ["a1-bells"], rides: "the lip of a ramp of old bells", hour: "windy-dusk", hero: { x: 0.165, y: 0.588 }, floor: 0.733, perches: [{ x: 0.86, y: 0.676 }], keeps: true, sign: { x: 0.395, y: 0.3 }, moves: ["great-bell", "bell-1", "bell-2", "bell-3", "fall-1", "fall-2", "fall-3"] },
  // A wall full of bullet holes at the height of wheels, and before it a post with a skateboard tied to it, blindfold on.
  square: { in: "holy-ground", fights: ["a1-example"], rides: "the top beam of a row of stocks", hour: "grey-noon", ...LEVELS["holy-ground"], sign: { x: 0.325, y: 0.48 }, near: { x: 0.335, y: 0.45, size: 0.8 }, moves: [] },
  // A blackout: a tin hood over the street lamp, black cloth nailed over every window.
  "square-asleep": { in: "holy-ground", set: "square", fights: ["a1-curfew"], rides: "the top beam of a row of stocks", hour: "after-curfew", ...LEVELS["holy-ground"], sign: { x: .326, y: .39, size: .85 }, near: { x: .333, y: .45, size: .65 }, moves: ["windows"] },
  // A pair of grain scales as high as a house, a pile of boots in one pan.
  scales: { in: "holy-ground", fights: ["a1-shares"], rides: "the sack chute down from the loft", hour: "dusty-afternoon", ...LEVELS["holy-ground"], sign: { x: .3625, y: .328 }, near: { x: .366, y: .33, size: .65 }, moves: ["scales"] },
  // The press gang's tram, iron shutters on its windows.
  tram: { in: "holy-ground", fights: ["a1-sacks"], rides: "the granite edge of the tram stop", hour: "wet-headlamp", ...LEVELS["holy-ground"], sign: { x: 0.425, y: 0.5 }, moves: ["doors"] },
  // The tram out in the dark with its one lamp, and then it runs through.
  "tram-night": { in: "holy-ground", set: "tram", fights: ["a1-again"], rides: "the granite edge of the tram stop", hour: "dark-one-lamp", ...LEVELS["holy-ground"], sign: { x: .477, y: .485, size: .85 }, near: { x: .488, y: .47 }, moves: ["tram"] },
  // A censer as big as a boat, swinging on its chain.
  nave: { in: "holy-ground", fights: ["a1-marble"], rides: "the lid of a knight's black marble tomb", hour: "coloured-window", ...LEVELS["holy-ground"], sign: { x: .405, y: .34, size: .85 }, near: { x: .397, y: .4, size: .62 }, moves: ["reflection"] },
  // Brass stoppers along the tomb, and a label on everything.
  "nave-labelled": { in: "holy-ground", set: "nave", fights: ["a1-label"], rides: "the lid of a knight's black marble tomb", hour: "coloured-window-low", ...LEVELS["holy-ground"], sign: { x: 0.297, y: 0.53 }, near: { x: 0.297, y: 0.5 }, moves: ["stopper"] },
  // A rider with no head, and the head in the basin.
  statue: { in: "holy-ground", fights: ["a1-statue"], rides: "the lip of the dry fountain", hour: "hard-moon", ...LEVELS["holy-ground"], sign: { x: .398, y: .32, size: .9 }, near: { x: .388, y: .36, size: .7 }, moves: ["statue"] },
  // A drawbridge stuck half up, its chains straining.
  bridge: { in: "holy-ground", fights: ["a1-bridge"], rides: "the broken end of the parapet", hour: "fog-red-lamp", ...LEVELS["holy-ground"], sign: { x: .225, y: .665, size: .8 }, near: { x: .557, y: .52, size: .7 }, moves: ["parapet"] },
  // Organ pipes going up out of the picture.
  organ: { in: "holy-ground", fights: ["a1-walker"], rides: "the longest pipes, bent into a quarter pipe", hour: "thunder", ...LEVELS["holy-ground"], sign: { x: 0.392, y: 0.3 }, moves: [] },
  // Twelve statues of the Unbending in a row, and one empty plinth.
  parade: { in: "holy-ground", fights: ["a1-orders"], rides: "the empty plinth", hour: "stiff-frost", ...LEVELS["holy-ground"], sign: { x: 0.318, y: 0.45 }, near: { x: 0.393, y: 0.42 }, moves: [] },
  // The only gate, its portcullis over the wagon.
  gate: { in: "holy-ground", fights: ["a1-boss"], rides: "the gate's old oak bar", hour: "torches", ...LEVELS["holy-ground"], sign: null, moves: [] },
  // The square before the same gate, with a clock tower standing in the way out.
  "gate-clock": { in: "holy-ground", fights: ["a1-clock"], rides: "the beam that barred the gate", hour: "clock-dusk", ...LEVELS["holy-ground"], perches: [{ x: 0.7, y: 0.69 }], sign: null, moves: [] },
  // The same gate, and whoever sits in it: the way out leads between his feet.
  "gate-giant": { in: "holy-ground", set: "gate-clock", fights: ["a1-giant"], rides: "the beam that barred the gate", hour: "gate-dusk", ...LEVELS["holy-ground"], perches: [{ x: 0.765, y: 0.733 }], sign: null, moves: [] },

  // ---- The undercity.

  // The mouth of the drain, choked with everything the city ever washed down, all of it dry (docs/yard/only-skating/cast.md, 1).
  drain: { in: "undercity", fights: ["a1-under-robe"], rides: "the fat rusted pipe", hour: "drain", ...LEVELS["undercity"], sign: { x: .397, y: .425, size: .8 }, near: { x: .396, y: .425, size: .6 }, moves: ["bones"] },
  // A tiled hall with benches in rows, every seat taken, and a clock with no hands.
  safety: { in: "undercity", fights: ["a1-under-safety"], rides: "the front bench, tipped over: its seat is the ramp", hour: "night-light", ...LEVELS["undercity"], sign: { x: 0.36, y: 0.2 }, near: { x: 0.36, y: 0.46 }, moves: ["rules"] },
  // A dry brick cistern as big as a church: two pillars and a gap, two and a gap.
  reading: { in: "undercity", fights: ["a1-under-hush"], rides: "the low wall between the pillars", hour: "reading-lamp", ...LEVELS["undercity"], sign: { x: .372, y: .617, size: .75 }, near: { x: .37, y: .6, size: .36 }, moves: ["lamp"] },
  // The end of the drain, a round shaft walled with NO SKATING signs from the floor to the grating.
  no: { in: "undercity", fights: ["a1-under-last"], rides: "the rim of the oldest sign, a stone one, fallen flat", hour: "drain-red", ...LEVELS["undercity"], sign: null, moves: [] },

  // ---- Act 2, No Man's Land.

  // A landing ship nose down in the mud.
  lander: { in: "no-mans-land", fights: ["a2-first-scouts"], rides: "its dropped ramp", hour: "rain-first-light", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: .323, y: .28, size: .78 }, near: { x: 0.262, y: 0.285, size: 0.55 }, moves: ["furrow"] },
  // A concrete stair with a bite out of it.
  bitten: { in: "no-mans-land", fights: ["a2-first-swarm"], rides: "what is left of its landing", hour: "sick-dusk", hero: { x: 0.165, y: 0.592 }, floor: 0.736, perches: [{ x: 0.85, y: 0.664 }], sign: { x: .38, y: .527 }, near: { x: .335, y: .54, size: .8 }, moves: ["holes"] },
  // Six steps left, a rope round them.
  "bitten-more": { in: "no-mans-land", set: "bitten", fights: ["a2-rubble"], rides: "what is left of its landing", hour: "sick-dusk-late", hero: { x: 0.165, y: 0.592 }, floor: 0.736, perches: [{ x: 0.85, y: 0.664 }], sign: { x: .405, y: .64, size: .7 }, near: { x: .361, y: .51, size: .55 }, moves: ["steps"] },
  // The trench running away to a point, signposts for streets it has not got.
  trench: { in: "no-mans-land", fights: ["a2-trench"], rides: "its sandbag lip", hour: "flares", hero: { x: 0.165, y: 0.604 }, floor: 0.738, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.3478, y: 0.534 }, near: { x: .3478, y: .53, size: .64 }, moves: ["daylight"] },
  // A toll booth on each side, the striped poles down.
  "trench-tolls": { in: "no-mans-land", set: "trench", fights: ["a2-fees"], rides: "its sandbag lip", hour: "flares-out", hero: { x: 0.165, y: 0.604 }, floor: 0.738, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.49, y: 0.645, size: 0.85 }, near: { x: 0.49, y: 0.645, size: 0.65 }, moves: ["poles"] },
  // A rubber stamp as tall as a house, on a gibbet.
  toll: { in: "no-mans-land", fights: ["a2-seal"], rides: "the licence office's counter", hour: "sunless-noon", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: .387, y: .348, size: .85 }, near: { x: 0.39, y: 0.348, size: 0.68 }, moves: ["stamp"] },
  // A second storey of forms, and the stamp come down.
  "toll-more": { in: "no-mans-land", set: "toll", fights: ["a2-bigger"], rides: "the licence office's counter", hour: "sunless-evening", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.384, y: 0.352, pen: true }, near: { x: .374, y: .352, size: .62, pen: true }, moves: ["forms"] },
  // A whole crater lifted out of the ground on four chains.
  crater: { in: "no-mans-land", fights: ["a2-bowl"], rides: "its rim", hour: "searchlight-under", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: .292, y: .465 }, near: { x: .292, y: .465, size: .8 }, moves: ["chains"] },
  // The same crater, let down beside the ground the Levy fight for money on: chains for ropes, and a lamp over it.
  "crater-ring": { in: "no-mans-land", set: "crater", fights: ["a2-ring"], rides: "its rim", hour: "ring-lamp", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [], lit: [0.745], painted: true, sign: null, moves: ["chains", "fists"] },
  // A tank gun pointing straight up, and a man floating over it.
  gun: { in: "no-mans-land", fights: ["a2-air"], rides: "the barrel fallen flat beside it", hour: "still-blue", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.398, y: 0.504, size: 0.9 }, near: { x: 0.396, y: 0.504, size: 0.62 }, moves: ["floater"] },
  // Burnt, and the man's harness empty.
  "gun-embers": { in: "no-mans-land", set: "gun", fights: ["a2-debt"], rides: "the barrel fallen flat beside it", hour: "embers", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.398, y: 0.454, size: 0.9 }, near: { x: 0.396, y: 0.454, size: 0.62 }, moves: ["letters"] },
  // The engine that brings the gravy up the line, and boils it in its tank on the way.
  engine: { in: "no-mans-land", fights: ["a2-gravy"], rides: "the last rail of its line", hour: "railhead", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.437, y: 0.47 }, near: { x: 0.387, y: 0.47, size: 0.8 }, moves: ["lid"] },
  // Four shelves up into the dark, tinned men's boots on every one.
  larder: { in: "no-mans-land", fights: ["a2-larder"], rides: "the second shelf", hour: "cold-store", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.336, y: 0.525 }, near: { x: .336, y: .525, size: .66 }, moves: ["shelves"] },
  // An army's washing-up, stood up as high as a house.
  pots: { in: "no-mans-land", fights: ["a2-pots"], rides: "the rim of the sink", hour: "steam-lamps", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: .378, y: .38, size: .74 }, near: { x: .378, y: .38, size: .5 }, moves: ["pots"] },
  // The road ending in the air, a lorry hanging off it.
  flyover: { in: "no-mans-land", fights: ["a2-gap"], rides: "the crash barrier to the broken end", hour: "high-wind", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.704 }], sign: { x: .395, y: .24, size: .6 }, near: { x: .355, y: .374, size: .66 }, moves: ["gap", "lorry"] },
  // One girder across a pit, and the pit looks back.
  girder: { in: "no-mans-land", fights: ["a2-road"], rides: "the girder", hour: "black-eyes", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.4, y: 0.5 }, moves: [] },
  // A dead tree hung with skateboards, all with teeth marks.
  wood: { in: "no-mans-land", fights: ["a2-hunt"], rides: "the trunk felled next to it", hour: "ash-snow", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.4035, y: 0.426 }, near: { x: .4028, y: .426, size: .66 }, moves: [] },
  // The pot that covers four lanes.
  camp: { in: "no-mans-land", fights: ["a2-boss"], rides: "the old highway's middle rail", hour: "cook-fires", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.85, y: 0.66 }], sign: { x: .412, y: .56, size: .9 }, near: { x: .386, y: .555, size: .55 }, moves: [...Object.keys(TIPPED), "dips", "heat"] },

  // The same highway on another day, and nothing across it but a plank over an oil drum.
  "camp-plank": { in: "no-mans-land", set: "camp", fights: ["a2-plank"], rides: "the old highway's middle rail", hour: "cook-fires", hero: { x: 0.165, y: 0.6 }, floor: 0.736, perches: [{ x: 0.54, y: 0.736 }, { x: 0.712, y: 0.736 }], keeps: true, lit: [0.54, 0.712], sign: null, moves: ["plank", "plank2"] },

  // ---- Act 3, the Deep End.

  // A museum of plinths, one of them with a rope round nothing.
  plinths: { in: "deep-end", fights: ["a3-first-brooms"], rides: "the tops of three plinths", hour: "white-morning", hero: { x: 0.165, y: 0.588 }, floor: 0.73, perches: [{ x: 0.85, y: 0.66 }], lit: [0.592, 0.867], sign: { x: 0.403, y: 0.57 }, near: { x: 0.408, y: 0.57, size: 0.7 }, moves: ["case", "kept"] },
  // Lights off, and one lamp a long way down it, over a plinth with nothing on it.
  "plinths-far": { in: "deep-end", set: "plinths", fights: ["a3-lost"], rides: "the tops of three plinths", hour: "one-spot", hero: { x: 0.165, y: 0.588 }, floor: 0.73, perches: [{ x: 0.85, y: 0.66 }], sign: { x: .402, y: .428, size: .72 }, near: { x: .418, y: .43, size: .54 }, moves: [] },
  // The dome's inner door, round, of steel, as high as a house, with three locks as big as cartwheels (docs/yard/only-skating/cast.md, 3).
  cart: { in: "deep-end", fights: ["a3-first-play"], rides: "the sill of the door, which runs up like a ramp", hour: "footlights", hero: { x: 0.165, y: 0.592 }, floor: 0.732, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.326, y: 0.491 }, near: { x: 0.323, y: 0.521, size: 0.7 }, moves: ["sea", "sun-1", "sun-2", "sun-3"] },
  // The same door from inside, shut behind her, and in the wall beside it a niche exactly her size.
  "cart-again": { in: "deep-end", set: "cart", fights: ["a3-rewrite"], rides: "the same sill", hour: "footlights-red", hero: { x: 0.165, y: 0.592 }, floor: 0.732, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.326, y: 0.491 }, near: { x: .328, y: .52, size: .55 }, moves: ["curtain"] },
  // Where his guns were tried: steel plates one behind the other, each twice as thick as the one before.
  stalls: { in: "deep-end", fights: ["a3-review"], rides: "the rail the big gun ran back on", hour: "house-lights-down", hero: { x: 0.165, y: 0.586 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.405, y: 0.345 }, near: { x: 0.405, y: 0.345, size: 0.72 }, moves: ["stars"] },
  // A hundred white ledges and not a scratch on them.
  plaza: { in: "deep-end", fights: ["a3-ledges"], rides: "the nearest ledge", hour: "hard-noon", hero: { x: 0.165, y: 0.6 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: .408, y: .302 }, near: { x: .408, y: .302, size: .8 }, moves: ["ledges"] },
  // Her scratch has a rope round it, and a paper label.
  "plaza-roped": { in: "deep-end", set: "plaza", fights: ["a3-seen"], rides: "the nearest ledge", hour: "closing-time", hero: { x: 0.165, y: 0.6 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: .408, y: .302 }, near: { x: .408, y: .302, size: .8 }, moves: ["rope", "rope2"] },
  // A sundial with the shadow of somebody who is not there.
  dial: { in: "deep-end", fights: ["a3-masks"], rides: "the blade of the dial", hour: "long-shadow", hero: { x: 0.165, y: 0.594 }, floor: 0.73, perches: [{ x: 0.85, y: 0.662 }], lit: [0.592, 0.867], sign: { x: 0.424, y: 0.33 }, moves: ["shadow"] },
  // A storm drain cut out whole and set on a plinth.
  ditch: { in: "deep-end", fights: ["a3-ditch"], rides: "its concrete lip", hour: "gallery-lamp", hero: { x: 0.165, y: 0.578 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.402, y: 0.46 }, moves: ["water", "level"] },
  // A wall of black iron four storeys high that pulls, and everything steel that ever came near it.
  frame: { in: "deep-end", fights: ["a3-hook"], rides: "a tram rail it has torn up", hour: "picture-lights", hero: { x: 0.165, y: 0.596 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.4215, y: 0.268 }, near: { x: 0.4215, y: 0.47, size: 0.8 }, moves: ["frame"] },
  // The same wall stripped for moving: what hung on it lies in two heaps.
  "frame-sold": { in: "deep-end", set: "frame", fights: ["a3-bids"], rides: "the torn rail, laid from heap to heap", hour: "sale-lights", hero: { x: 0.165, y: 0.596 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.4175, y: 0.245, size: 0.92 }, near: { x: 0.4215, y: 0.47, size: 0.8 }, moves: ["paddle"] },
  // A wall of letters never delivered.
  post: { in: "deep-end", fights: ["a3-blind"], rides: "the sorting bench", hour: "grey-skylight", hero: { x: 0.165, y: 0.594 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], sign: { x: 0.399, y: 0.293, pen: true }, near: { x: .399, y: .373, size: .62, pen: true }, moves: ["letter"] },
  // A passage between two walls of black stone, wide enough for one, and a stone door at the end of it.
  queue: { in: "deep-end", fights: ["a3-next"], rides: "the brass handrail, which curls into a bowl at the mouth of the passage", hour: "strip-light", hero: { x: 0.165, y: 0.582 }, floor: 0.732, perches: [{ x: 0.85, y: 0.662 }], lit: [0.592, 0.867], sign: { x: 0.393, y: 0.541 }, near: { x: .396, y: .522, size: .62 }, moves: ["number"] },
  // The lowest cellar: the whole dome rests on one slab, and the slab on the shoulders of whoever stands in here.
  buffet: { in: "deep-end", fights: ["a3-private"], rides: "a piece of the slab that has come down already", hour: "chandelier", hero: { x: 0.165, y: 0.594 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: .428, y: .3, size: .88 }, near: { x: .432, y: .32, size: .62 }, moves: ["cloth"] },
  // A stone hand as big as a bus that has let go of a sword.
  sword: { in: "deep-end", fights: ["a3-oath"], rides: "the sword, flat", hour: "cold-behind", hero: { x: 0.165, y: 0.596 }, floor: 0.734, perches: [{ x: 0.74, y: 0.664 }], lit: [0.74], sign: { x: 0.424, y: 0.4 }, moves: ["hand", "fist"] },
  // A room with everything taken, pale shapes where it hung.
  empty: { in: "deep-end", fights: ["a3-early"], rides: "the last radiator", hour: "bare-bulb", hero: { x: 0.165, y: 0.592 }, floor: 0.732, perches: [{ x: 0.85, y: 0.66 }], sign: { x: 0.371, y: 0.32 }, moves: ["shapes"] },
  // Twelve steps under glass, and a rail everybody has seen a picture of.
  "old-stairs": { in: "deep-end", fights: ["a3-famous"], rides: "the low wall down the side of them", hour: "flashbulb", hero: { x: 0.165, y: 0.588 }, floor: 0.734, perches: [{ x: 0.85, y: 0.664 }], lit: [0.592, 0.867], sign: { x: 0.3, y: 0.674, size: 0.8 }, near: { x: .368, y: .45, size: .47 }, moves: ["wall"] },
  // The Deep End itself, the sand carts tipping into it. No ring: on his white floor it is black, and reads as the first of her marks.
  pool: { in: "deep-end", fights: ["a3-boss"], rides: "the coping", hour: "sand-dust", hero: { x: 0.165, y: 0.584 }, floor: 0.734, perches: [{ x: 0.87, y: 0.71 }], sign: null, moves: ["marks", "sand1", "sand2"] },
  // The same pool with four pieces of the park hung over it: each comes loose, comes down on her, and stands there from then on.
  hung: { in: "deep-end", fights: ["a3-collection"], rides: "the coping, under his collection", hour: "sand-dust", hero: { x: 0.165, y: 0.584 }, floor: 0.734, perches: [{ x: 0.85, y: 0.695 }], sign: null, moves: ["loose-spin", "fall-spin", "loose-grind", "fall-grind", "loose-hands", "fall-hands", "loose-flip", "fall-flip", "hauls", "aside"] },
  // The same pool, and there is more of it: its wall goes down in steps, and his cart hangs over her.
  deep: { in: "deep-end", fights: ["a3-deep"], rides: "the coping of one step after another", hour: "sand-dust", lit: [0.86], hero: { x: 0.165, y: 0.584 }, floor: 0.734, perches: [{ x: 0.85, y: 0.695 }], sign: null, moves: ["deep", "cart", "boom"] },
} as const satisfies Readonly<Record<string, Spot>>;

export type SpotId = keyof typeof SPOTS;

export const SPOT_IDS = Object.keys(SPOTS) as SpotId[];
export const spotOf = (id: SpotId): Spot => SPOTS[id];

const BY_FIGHT: ReadonlyMap<string, SpotId> = new Map(SPOT_IDS.flatMap((id) => spotOf(id).fights.map((f) => [f, id] as const)));

/** The spot a fight has of its own, by the fight's key in the story ("a1-bells"), or null. A boss's other way to fight has the one he is `like`, where it has none. */
export const spotOfFight = (key: string): SpotId | null => BY_FIGHT.get(key) ?? BY_FIGHT.get(likeOf(key)) ?? null;

/** From how many times as wide as it is high a stage is a phone's. */
export const PHONE_WIDE = 2.8;
/** Under what hangs from the top on a phone. */
const CLEAR = 0.34;
/** Where a spot's trick is chalked on a stage so many times as wide as it is high, or null where nothing of the place is. */
export function signOf(id: SpotId, wide: number): Sign | null {
  const s = spotOf(id);
  if (wide <= PHONE_WIDE || s.sign === null) return s.sign;
  return s.near ?? { ...s.sign, y: Math.max(s.sign.y, CLEAR) };
}

const PLATE = "spot/";
/** A spot's backdrop key (`StageScene.backdrop`), and the spot of one. */
export const plateOfSpot = (id: SpotId): string => PLATE + id;
export function spotOfPlate(key: string): SpotId | null {
  const id = key.startsWith(PLATE) ? key.slice(PLATE.length) : "";
  return id in SPOTS ? (id as SpotId) : null;
}
