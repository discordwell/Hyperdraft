// The Two Brothers' girder as the page has it (the rule: mechanics/line/spots-bosses.ts `PLANK`): whoever has more health left
// has it over his head, and what stands over his own stands over that. Both are drawn with it as one picture
// (skin/cutouts/pair.ts). What is said here of a plank they stood on is how they were built before (skin/brothers.ts).

import { tilts } from "../mechanics/line/spots-bosses.ts";
import type { EnemyView } from "../../../packages/core/src/index.ts";

/** How high the light one's end is over the ground, as a share of how high he is, when the other's is on it. */
export const RISE = 0.42;
/** How high over the ground a man stands when his end is down: the plank's own end is further out than he is, and that is what lies on the road. */
export const LOW = 0.1;

/** How far up his end each of them is, from 0 on the ground to 1, as the plank lies (`tilts`). Whoever is left when one is down is on the ground, whichever end is his. */
export const upOn = (lies: number, right: boolean): number => (lies <= 0 || lies >= 1 ? 0 : right ? 1 - lies : lies);

type Man = Pick<EnemyView, "uid" | "enemy" | "hp" | "maxHp">;
/** Whether one of a fight's foes has the girder over his head, 1 or 0, or null for anybody else. */
export function upOf(e: Man, foes: readonly Man[]): number | null {
  if (String(e.enemy) !== "brother") return null;
  const [left, right] = foes.filter((x) => String(x.enemy) === "brother");
  if (left === undefined || right === undefined) return 0;
  const lies = tilts(left.hp, right.hp, left.maxHp), his = e.uid === right.uid ? lies : 1 - lies;
  return his > 0.52 ? 1 : 0;
}
/** How the plank lies while a turn is shown: by the health the page has for each of the two, left and right (`ends`), as it stands at that moment. */
export function liesNow(ends: readonly number[], foes: readonly Pick<Man, "uid" | "maxHp">[], shown: readonly Pick<Man, "uid" | "hp">[]): number {
  const [left, right] = ends.map((uid) => shown.find((e) => (e.uid as number) === uid)?.hp ?? 0);
  return tilts(left ?? 0, right ?? 0, foes.find((e) => ends.includes(e.uid as number))?.maxHp ?? 1);
}

/** How high he stands with the girder over his head, in the heights a figure is built in; and how high now, as a share of that. */
export const HIGHEST = 1.53;
export const headOn = (up: number): number => (up > 0 ? 1 : 1.12 / HIGHEST);

/** How far the plank goes on past his middle, in his own heights: past both his feet. */
export const PAST = 0.33;
/** How steep it lies with one end down, up for each across, as far apart as the stage has them. */
export const STEEP = LOW / PAST;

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
