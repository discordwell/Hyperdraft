// The drivers and the groups they come in, as data. A driver is its hull, its size, how far it drives and bends, what
// it wants, and its guns. A group is the run's (an act, a rank, whether it is mild enough to come first) and says where
// each driver begins: x, y, heading, and for a late one the turn it comes in. A fight may mirror the whole of it.

import type { Kind, LineUp } from "../fight/index.ts";
import type { Group } from "../rules/types.ts";

export const FOES = {
  courier: { hull: 14, r: 0.6, run: [4, 7.5], turn: 70, wish: "point", want: 2.6, guns: [{ side: "bow", reach: 5, hit: 11 }] },
  wagon: { hull: 30, r: 0.8, run: [2.5, 5], turn: 40, wish: "pass", want: 2.6, guns: [{ side: "port", reach: 3, hit: 14 }, { side: "starboard", reach: 3, hit: 14 }] },
  camper: { hull: 20, r: 0.7, run: [2, 3.5], turn: 35, wish: "point", want: 8, guns: [{ side: "bow", reach: 13, hit: 18 }] },
  milk: { hull: 18, r: 0.7, run: [4, 6], turn: 50, wish: "cut", guns: [], mines: 10 },
  tailgater: { hull: 26, r: 0.75, run: [4, 9], turn: 30, wish: "hit", guns: [{ side: "touch", hit: 21 }] },
  bus: { hull: 42, r: 0.95, run: [4, 6.5], turn: 65, wish: "curl", want: 3, chain: true, guns: [{ side: "bow", reach: 4.5, hit: 12 }] },
  trailer: { hull: 26, r: 0.8, run: [4, 6.5], turn: 65, wish: "curl", want: 3, chain: true, guns: [{ side: "port", reach: 2.6, hit: 7 }, { side: "starboard", reach: 2.6, hit: 7 }] },
} as const satisfies Record<string, Kind>;

/** How much tougher drivers are and how much harder they hit, by act. */
export const ACTS = [{ hull: 1, hits: 1 }, { hull: 1.7, hits: 1.25 }, { hull: 2.5, hits: 1.5 }] as const;

type G = Group & LineUp & { readonly foes: readonly (keyof typeof FOES)[] };
type Rows = Pick<G, "foes" | "at">;

const gate = { foes: ["courier", "wagon", "courier", "wagon"], at: [[-0.5, 2.5, 195], [1.1, -2.8, 170], [6.5, 0, 180], [11.4, 0, 180, 3]] } as const satisfies Rows;
const round = { foes: ["milk", "wagon", "courier"], at: [[2, -2.6, 200], [1.5, 2.6, 185], [11.2, -1, 180, 2]] } as const satisfies Rows;
const pair = { foes: ["wagon", "camper", "courier"], at: [[0.6, 2.4, 188], [8, -2, 180], [0, 6.4, -90, 3]] } as const satisfies Rows;
const picket = { foes: ["wagon", "courier", "milk", "camper", "tailgater", "wagon"], at: [[0.7, 2.9, 190], [1.1, -2.3, 170], [4, -3.5, 200], [8.5, 2, 180], [0, -6.4, 90, 2], [11.4, 0, 180, 3]] } as const satisfies Rows;
const tail = { foes: ["tailgater", "wagon", "camper", "courier", "tailgater"], at: [[2.4, -3.4, 200], [1.6, 2.6, 186], [8.5, -1, 180], [11.4, 1, 180, 2], [0, 6.4, -90, 3]] } as const satisfies Rows;
const school = { foes: ["bus", "trailer", "trailer", "trailer", "trailer", "trailer"], at: [[0, 3.6, 180], [2.15, 3, 180], [4.3, 2.4, 180], [6.45, 1.8, 180], [8.6, 1.2, 180], [10.75, 0.6, 180]] } as const satisfies Rows;

export const GROUPS = {
  gate: { act: 1, rank: "fight", soft: true, ...gate },
  round: { act: 1, rank: "fight", ...round },
  pair: { act: 1, rank: "fight", ...pair },
  picket: { act: 1, rank: "hard", ...picket },
  tail: { act: 1, rank: "hard", ...tail },
  bossOne: { act: 1, rank: "boss", ...school },

  gateTwo: { act: 2, rank: "fight", soft: true, ...gate },
  roundTwo: { act: 2, rank: "fight", ...round },
  pairTwo: { act: 2, rank: "fight", ...pair },
  picketTwo: { act: 2, rank: "hard", ...picket },
  tailTwo: { act: 2, rank: "hard", ...tail },
  bossTwo: { act: 2, rank: "boss", ...school },

  gateThree: { act: 3, rank: "fight", soft: true, ...gate },
  roundThree: { act: 3, rank: "fight", ...round },
  pairThree: { act: 3, rank: "fight", ...pair },
  picketThree: { act: 3, rank: "hard", ...picket },
  tailThree: { act: 3, rank: "hard", ...tail },
  bossThree: { act: 3, rank: "boss", ...school },
} as const satisfies Record<string, G>;
