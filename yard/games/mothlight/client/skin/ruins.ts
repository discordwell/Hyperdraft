// Which part of the drowned church a fight of the second act is named for. Apart from what the parts are made of (church.ts): the light reads this for
// the title (light.ts), and the title waits for no 3D.

/** By the fight: the part, and how far along x it stands so that it is seen between two foes or beside one. A fight that is not here has the open sea: the first one of the coast, and whoever is the thing itself. */
const OF = {
  porch: ["doors", 1.3], pier: ["fallen", 0], mast: ["cock", 0.9], pool: ["stalls", 0], font: ["font", -1], nave: ["nave", 0], crypt: ["tombs", -1.1], aisle: ["nave", 0], jetty: ["bell", -0.9], reef: ["tombs", -1.1], shoal: ["nave", -0.4], racks: ["racks", 0],
  vestry: ["racks", 0], rafters: ["rafters", 0], stair: ["stair", 0.6], pulpit: ["pulpit", -1.9], gate: ["doors", -1], stoup: ["font", -1], evensong: ["stalls", 0], bones: ["tombs", -1.1], deep: ["organ", 1], stalls: ["stalls", 0], candles: ["racks", 0], under: ["fallen", 0], doors: ["doors", 1.3],
  choirs: ["stalls", 0],
} as const satisfies Readonly<Record<string, readonly [string, number]>>;
export type Ruin = (typeof OF)[keyof typeof OF][0];
const FIGHTS = Object.keys(OF), PARTS: readonly (readonly [Ruin, number])[] = Object.values(OF);

/** The fight's number, as a page's mood carries it; 0: the open sea. */
export const ruinOf = (fight: string): number => 1 + FIGHTS.indexOf(/^moth_2_(\w+)$/.exec(fight)?.[1] ?? "");
export const ruinAt = (at: number): readonly [Ruin, number] => PARTS[at - 1]!;
