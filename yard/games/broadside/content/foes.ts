// The drivers and the groups they come in, as data. A driver is its hull, its size, how far it drives and bends, what
// it wants, and its guns. A group is the run's (an act, a rank, whether it is mild enough to come first) and says where
// each driver begins: x, y, heading, and for a late one the turn it comes in. A fight may mirror the whole of it.

import type { Kind, LineUp } from "../fight/index.ts";
import type { Group } from "../../../packages/run/src/types.ts";

export const FOES = {
  // Quick and thin: the only one that honks ahead, at everything in line.
  courier: { hull: 20, r: 0.6, run: [4, 7.5], turn: 70, wish: "point", want: 2.6, guns: [{ side: "bow", reach: 5, hit: 18 }] },
  // Drives beside you and throws from one side a turn, left, then right: the other side of it is free to pass.
  paper: { hull: 36, r: 0.65, run: [2.5, 5.5], turn: 50, wish: "pass", want: 2.6, swaps: true, guns: [{ side: "port", reach: 3.2, hit: 24 }, { side: "starboard", reach: 3.2, hit: 24 }] },
  // Never bends and never hurries: a wall on the road, to hide behind and to shove things into.
  sunday: { hull: 60, r: 1, run: [2, 2], turn: 0, wish: "pass", cover: true, guns: [{ side: "port", reach: 2.4, hit: 16 }, { side: "starboard", reach: 2.4, hit: 16 }] },
  // Never honks: it leaves the road itself dangerous, for everybody.
  milk: { hull: 26, r: 0.7, run: [4, 6], turn: 50, wish: "cut", guns: [], mines: 16 },
  // Goes wherever you go. What gets between is run into; the shorter its way, the harder it hits itself.
  tailgater: { hull: 40, r: 0.75, run: [3, 6], turn: 100, wish: "follow", guns: [{ side: "touch", hit: 18 }] },
  // Drives a turn with its sides shut, then stands a turn with them open, and nobody near it is safe.
  camper: { hull: 40, r: 0.8, run: [2, 5], turn: 45, wish: "park", parks: true, guns: [{ side: "round", reach: 3.4, hit: 28 }] },
  // The cab bends little, and what it tows cuts the bend: the danger is behind it. Without the cab the rest stays behind.
  rig: { hull: 54, r: 0.85, run: [3.5, 6], turn: 60, wish: "curl", want: 3, chain: 3, guns: [{ side: "touch", hit: 22 }] },
  load: { hull: 36, r: 0.9, run: [3.5, 6], turn: 60, wish: "curl", want: 3, chain: 3, load: true, guns: [{ side: "touch", hit: 22 }] },

  // The Freeway: traffic, in lanes, off one end of the road and in at the other. What is wrecked stays in its lane.
  // Looks at its phone: where it is next turn, and the turn after, is known. Shove it, and it lives in another lane.
  phone: { hull: 36, r: 0.8, run: [7, 7], turn: 0, wish: "on", lanes: true, guns: [{ side: "touch", hit: 24 }] },
  // Will not be passed: it drives what you drive, turn for turn, so whoever steers you steers it as well. Into a wreck, say.
  hog: { hull: 39, r: 0.8, run: [2, 8], turn: 270, wish: "copy", guns: [{ side: "port", reach: 2.6, hit: 16 }, { side: "starboard", reach: 2.6, hit: 16 }] },
  // Gets in before you, and brakes. All of it that hurts is its back: beside it and before it is the place to be.
  weaver: { hull: 30, r: 0.7, run: [5, 8.5], turn: 0, wish: "lead", want: 3, lanes: true, brakes: true, guns: [{ side: "stern", reach: 5, hit: 14 }] },
  // Does no harm itself. What counts is what you stand before when it comes: the rim, a wreck, somebody who waits.
  plow: { hull: 54, r: 1, run: [5, 8.5], turn: 0, wish: "plow", lanes: true, plow: 2, guns: [{ side: "touch", hit: 0 }] },
  // Easy to wreck, and then it is best to be somewhere else, or to have somebody else be there.
  tanker: { hull: 20, r: 0.9, run: [2, 4], turn: 40, wish: "pass", want: 2.4, blows: { reach: 3.8, hit: 19 }, guns: [{ side: "port", reach: 2, hit: 9 }, { side: "starboard", reach: 2, hit: 9 }] },
  // Harmless once it has what it came for, and then it is the one you want most.
  repo: { hull: 26, r: 0.75, run: [4.5, 8], turn: 80, wish: "point", want: 1, takes: true, guns: [{ side: "touch", hit: 9 }] },

  bus: { hull: 84, r: 0.95, run: [4, 6.5], turn: 65, wish: "curl", want: 3, chain: 6, guns: [{ side: "bow", reach: 4.5, hit: 14 }] },
  trailer: { hull: 46, r: 0.8, run: [4, 6.5], turn: 65, wish: "curl", want: 3, chain: 6, shuts: true, guns: [{ side: "port", reach: 2.6, hit: 8 }, { side: "starboard", reach: 2.6, hit: 8 }] },
} as const satisfies Record<string, Kind>;

/** How much tougher drivers are and how much harder they hit, by act, and whether a wreck stays on the road. */
export const ACTS = [{ hull: 1, hits: 1 }, { hull: 1.6, hits: 1.2, wrecks: true }, { hull: 3.2, hits: 1.7 }] as const;

type G = Group & LineUp & { readonly foes: readonly (keyof typeof FOES)[] };
type Rows = Pick<G, "foes" | "at">;

// The road runs from -12 to 12 and from -6.8 to 6.8; you begin at -7, 0 and drive to the right.
const couriers = { foes: ["courier", "paper", "courier", "paper"], at: [[-0.5, 2.5, 195], [1.1, -2.8, 170], [6.5, 0, 180], [11.4, 0, 180, 3]] } as const satisfies Rows;
const sunday = { foes: ["sunday", "courier", "paper"], at: [[0.5, -1.2, 180], [3.5, -2.6, 185], [11.2, 2, 180, 2]] } as const satisfies Rows;
const milk = { foes: ["milk", "paper", "courier"], at: [[2, -2.6, 200], [1.5, 2.6, 185], [11.2, -1, 180, 2]] } as const satisfies Rows;
const brakes = { foes: ["tailgater", "courier", "paper"], at: [[-6.5, 4.6, -40], [2.5, -1.5, 180], [11.2, 1, 180, 2]] } as const satisfies Rows;
const camp = { foes: ["camper", "paper", "courier"], at: [[4, -1, 180], [0.6, 2.6, 188], [0, 6.4, -90, 3]] } as const satisfies Rows;
const wide = { foes: ["rig", "load", "load", "courier"], at: [[1.5, 2.6, 190], [3.6, 3, 190], [5.7, 3.4, 190], [11.2, -2, 180, 2]] } as const satisfies Rows;
const rush = { foes: ["paper", "courier", "milk", "camper", "tailgater", "paper"], at: [[0.7, 2.9, 190], [1.1, -2.3, 170], [4, -3.5, 200], [6, 1, 180], [-11.2, 1.5, 0, 2], [11.4, 0, 180, 3]] } as const satisfies Rows;
const tails = { foes: ["tailgater", "tailgater", "sunday", "courier", "camper"], at: [[-6.5, 4.6, -40], [-11.2, -1.5, 0, 2], [1, 1.4, 180], [5, -2, 180], [11.2, 0, 180, 2]] } as const satisfies Rows;
const jam = { foes: ["rig", "load", "load", "sunday", "milk", "courier"], at: [[2, -3, 170], [4.1, -3.4, 170], [6.2, -3.8, 170], [0.5, 1.6, 180], [6, 2.5, 190], [11.2, 1, 180, 2]] } as const satisfies Rows;

// The Freeway's lanes run at -4.5, -1.5, 1.5 and 4.5, and everybody drives to the right, as you do.
// Traffic to cross: the lanes are never all full, and the one who comes to meet you has to cross them too.
const dial = { foes: ["phone", "phone", "paper", "phone"], at: [[-10.4, -1.5, 0], [-2, 1.5, 0], [8.5, -3, 180], [-9, 4.5, 0, 2]] } as const satisfies Rows;

// Two ships to steer with one wheel: the slow and the straight are what to put the other one into.
const after = { foes: ["hog", "sunday", "phone", "courier"], at: [[-3.1, 2.7, 0], [2.6, 2.6, 180], [-10.6, -4.5, 0], [11.2, -1, 180, 2]] } as const satisfies Rows;

// Whoever is made to brake stands in a lane, and there is somebody in it who never looks up.
const check = { foes: ["weaver", "phone", "weaver", "phone"], at: [[-7.6, 2.6, 0], [-6.5, 4.6, 0], [-6, -4.5, 0], [-9, -1.5, 0, 2]] } as const satisfies Rows;

// Two who wait with their sides open, and one who brings them you.
const snow = { foes: ["plow", "camper", "weaver", "camper"], at: [[-10.6, -2, 0], [4.5, -2.4, 180], [-6, 4.4, 0, 2], [5.5, 2.8, 180]] } as const satisfies Rows;

// Nobody here is hard to wreck. When, and where are you then, and who stands beside it?
const smoke = { foes: ["tanker", "courier", "paper", "tanker"], at: [[1.6, 2.6, 180], [5, -2.6, 175], [6, 2.6, 185], [11.2, -1, 180, 2]] } as const satisfies Rows;
// The one brings the others to you, or you to them.
const special = { foes: ["plow", "tanker", "tanker", "phone"], at: [[-10.8, 2, 0], [3.5, 2.4, 180], [6.5, -2.4, 180], [-9.5, -4.5, 0, 2]] } as const satisfies Rows;

// What will you miss, and how far do you go after it?
const late = { foes: ["repo", "paper", "sunday", "repo"], at: [[3.5, -3, 170], [2.5, 2.8, 185], [6, 0.5, 180], [-6, 6.2, -60, 3]] } as const satisfies Rows;
// One before you who brakes, one beside you, one behind you who does not.
const boxed = { foes: ["plow", "hog", "weaver", "weaver"], at: [[-11, 0.8, 0], [-3.4, -2.8, 0], [-7.4, 2.8, 0], [-9.6, -4.4, 0, 3]] } as const satisfies Rows;

const school = { foes: ["bus", "trailer", "trailer", "trailer", "trailer", "trailer"], at: [[0, 3.6, 180], [2.15, 3, 180], [4.3, 2.4, 180], [6.45, 1.8, 180], [8.6, 1.2, 180], [10.75, 0.6, 180]] } as const satisfies Rows;

export const GROUPS = {
  gate: { act: 1, rank: "fight", soft: true, ...couriers },
  sunday: { act: 1, rank: "fight", soft: true, ...sunday },
  round: { act: 1, rank: "fight", ...milk },
  brakes: { act: 1, rank: "fight", ...brakes },
  pair: { act: 1, rank: "fight", ...camp },
  wide: { act: 1, rank: "fight", ...wide },
  picket: { act: 1, rank: "hard", ...rush },
  tail: { act: 1, rank: "hard", ...tails },
  jam: { act: 1, rank: "hard", ...jam },
  bossOne: { act: 1, rank: "boss", ...school },

  // Until these roads have drivers of their own, they have those of the first, tougher.
  dial: { act: 2, rank: "fight", soft: true, ...dial },
  after: { act: 2, rank: "fight", soft: true, ...after },
  check: { act: 2, rank: "fight", ...check },
  snow: { act: 2, rank: "fight", ...snow },
  smoke: { act: 2, rank: "fight", ...smoke },
  special: { act: 2, rank: "fight", ...special },
  late: { act: 2, rank: "fight", ...late },
  boxed: { act: 2, rank: "fight", ...boxed },
  picketTwo: { act: 2, rank: "hard", ...rush },
  tailTwo: { act: 2, rank: "hard", ...jam },
  bossTwo: { act: 2, rank: "boss", ...school },

  gateThree: { act: 3, rank: "fight", soft: true, ...brakes },
  roundThree: { act: 3, rank: "fight", ...camp },
  pairThree: { act: 3, rank: "fight", ...wide },
  picketThree: { act: 3, rank: "hard", ...tails },
  tailThree: { act: 3, rank: "hard", ...jam },
  bossThree: { act: 3, rank: "boss", ...school },
} as const satisfies Record<string, G>;
