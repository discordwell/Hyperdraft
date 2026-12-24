export type Pose = "idle" | "attack" | "contact" | "hit" | "recover" | "defeat" | "leave" | "reach" | "hide";
export type Animal =
  | "maren"
  | "rank"
  | "carmine"
  | "bosun"
  | "whisk"
  | "hollis"
  | "broadbill"
  | "glim"
  | "lamp"
  | "gulper"
  | "isopod"
  | "whale"
  | "jelly"
  | "lanternfish"
  | "crab"
  | "agnes"
  | "giant"
  | "hatchetfish";
export type Family =
  | "pack"
  | "stingers"
  | "long teeth"
  | "hunters with lights"
  | "big mouths"
  | "scavengers"
  | "shell and legs"
  | "giant";
export type Parts = { arms?: 8 | 7; torn?: boolean; cold?: boolean; mat?: boolean; signal?: boolean };
export const departures: Record<
  Family,
  { roll: number; yaw: number; dy: number; dx: number; lid: number; flash: number; gape: number; lamp: number }
> = {
  pack: { roll: -1.02, yaw: -.31, dy: -.95, dx: .38, lid: .2, flash: 1.8, gape: .1, lamp: 1 },
  stingers: { roll: .11, yaw: .24, dy: .49, dx: -.56, lid: 0, flash: 1, gape: 0, lamp: 1 },
  "long teeth": { roll: .36, yaw: 2.48, dy: -.16, dx: -.67, lid: .12, flash: 1, gape: 0, lamp: 1 },
  "hunters with lights": { roll: -.52, yaw: -.56, dy: -.4, dx: -.4, lid: .55, flash: 1, gape: .09, lamp: 0 },
  "big mouths": { roll: -.67, yaw: -.17, dy: -.88, dx: -.15, lid: .66, flash: 1, gape: .02, lamp: .2 },
  scavengers: { roll: -.88, yaw: .36, dy: -.49, dx: .38, lid: .47, flash: 1, gape: .16, lamp: 1 },
  "shell and legs": { roll: .19, yaw: 2.56, dy: -.25, dx: -.61, lid: .08, flash: 1, gape: 0, lamp: 1 },
  giant: { roll: .28, yaw: .3, dy: -.38, dx: -.45, lid: 1, flash: 1, gape: .06, lamp: 0 },
};
// Roll, yaw, recoil, lift, lid closure, flash, jaw opening and reach.
const poses = {
  idle: [0, 0, 0, 0, 0, .86, .87, 0],
  attack: [.29, -.25, .32, .06, .27, 1.32, 1.12, -.39],
  contact: [-.15, .08, -.53, -.09, .1, 1.52, 1.26, 1],
  hit: [.56, -.54, .61, .29, .68, .67, .45, -.7],
  recover: [-.26, .13, .08, -.06, .3, .85, .65, .21],
  defeat: [-2.53, .36, .03, -.4, 1, .34, .21, -.5],
  hide: [-.069, .238, -.03, .08, 1, .8, 0, -.8],
  reach: [-.24, -.05, 0, 0, 0, .8, .87, .4],
} as const;
export type Motion = ReturnType<typeof motion>;
export function motion(id: Animal, pose: Pose, family?: Family) {
  if (pose === "leave") {
    const f = family ??
      ({
        jelly: "stingers",
        rank: "pack",
        carmine: "pack",
        gulper: "big mouths",
        lamp: "hunters with lights",
        glim: "hunters with lights",
        isopod: "shell and legs",
        crab: "shell and legs",
        agnes: "stingers",
        giant: "giant",
        maren: "giant",
      } as Partial<Record<Animal, Family>>)[id] ?? "long teeth";
    return { ...departures[f], reach: f === "pack" ? .43 : -.43, pose };
  }
  const [roll, yaw, back, dy, lid, flash, gape, reach] = poses[pose];
  return { roll, yaw, dx: -back, dy, lid, flash, gape, reach, pose, lamp: pose === "defeat" ? 0 : 1 };
}
