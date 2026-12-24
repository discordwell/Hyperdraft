// The Two Brothers' plank as the page has it (the rule: mechanics/line/spots-bosses.ts `PLANK`): how it lies between them,
// and how high each stands on his end of it. The place (skin/spots/camp.ts) draws the plank by it, their bodies
// (skin/brothers.ts) go up and down with their ends, and what stands over their heads stays there.

import { tilts } from "../mechanics/line/spots-bosses.ts";
import type { EnemyView } from "../../../packages/core/src/index.ts";

/** How high the light one's end is over the ground, as a share of how high he is, when the other's is on it. */
export const RISE = 0.42;
/** How high over the ground a man stands on an end that lies on it: the plank's own thickness. */
export const THICK = 0.03;

/** How far up his end each of them is, from 0 on the ground to 1, as the plank lies (`tilts`). Whoever is left when one is down is on the ground, whichever end is his. */
export const upOn = (lies: number, right: boolean): number => (lies <= 0 || lies >= 1 ? 0 : right ? 1 - lies : lies);

type Man = Pick<EnemyView, "uid" | "enemy" | "hp" | "maxHp">;
/** How far up one of a fight's foes is on the plank, or null for anybody else. */
export function upOf(e: Man, foes: readonly Man[]): number | null {
  if (String(e.enemy) !== "brother") return null;
  const [left, right] = foes.filter((x) => String(x.enemy) === "brother");
  return left === undefined || right === undefined ? 0 : upOn(tilts(left.hp, right.hp, left.maxHp), e.uid === right.uid);
}
/** How high his head is then, as a share of how high it is with his end all the way up. */
export const headOn = (up: number): number => (1 + RISE * up) / (1 + RISE);

/** Something that goes where it is asked to by the stage's own clock, quick at first; there at once on a stage that stands still, and as it is first asked. */
export function eased(rate = 5): (to: number, time: number) => number {
  let is = Number.NaN, at = 0;
  return (to, time) => {
    const by = time - at;
    is = Number.isNaN(is) || time === 0 || by < 0 || by > 1 ? to : is + (to - is) * (1 - Math.exp(-by * rate));
    at = time;
    return is;
  };
}
