// What stands on the water round the hand of a fight, drawn with the relics' pen (relic-art/kit.ts): the dish the turn's
// energy burns in, one of its flames, the board the turn ends on and the lamp on it whose wick may catch.

import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import type { Pen } from "../relic-art/kit.ts";
import { drawn, oval, slab } from "../relic-art/kit.ts";
import { fires, stuff } from "../skin-sprites.ts";

const { brass, glass, hole, night, oil, rim, rope, wood } = stuff;
/** The same things with no fire near them: what the moon leaves of them. */
const cold = {
  brass: { light: "#a39787", base: "#625766", dark: "#2c2741" },
  cork: { light: "#6f7389", base: "#434a66", dark: "#20284a" },
};
const cork = { light: "#d3ab7e", base: "#93694c", dark: "#432f3b" };
const sign = { light: "#2f5288", base: "#1b3464", dark: "#0b183a" };

const once = new Map<string, string>();
const urlOf = (key: string, w: number, h: number, paint: (p: Pen) => string): string => {
  const known = once.get(key);
  if (known !== undefined) return known;
  const url = svgUrl(drawn(paint).replace('viewBox="0 0 200 200"', `viewBox="0 0 ${w} ${h}"`));
  once.set(key, url);
  return url;
};

/** Seen a little from above: 260 by 190, the oil's middle at 130, 70, the water at 168. */
export const DISH = { w: 260, h: 190, oil: { x: 130, y: 72 } } as const;
/** A wide oil dish of beaten brass on a ring of cork bound with rope. */
export const dishUrl = (lit: boolean): string => urlOf(`dish ${lit}`, DISH.w, DISH.h, (p) => {
  const b = lit ? brass : cold.brass, c = lit ? cork : cold.cork;
  const side = "M28 70C40 112 58 146 84 160H176C202 146 220 112 232 70Z", bed = oval(130, 70, 101, 17);
  return (
    p.fill(oval(130, 170, 128, 16), hole, 0.5) +
    p.solid("M8 146C8 122 252 122 252 146V156C252 186 8 186 8 156Z", c, { lit: 2.5, shade: 5 }) +
    p.line("M40 132C36 144 37 160 41 175M52 129C48 142 49 162 53 178M208 129C212 142 211 162 207 178M220 132C224 144 223 160 219 175", lit ? rope.base : rope.dark, 5) +
    p.solid(side, b, { lit: 3, shade: 12 }) +
    p.inside(side, p.line("M34 96C80 118 180 118 226 96", b.dark, 3, 0.45) + (lit ? p.glow(96, 62, 104, fires.warm.heart, 0.6) : "")) +
    p.solid(oval(130, 68, 113, 23), b, { lit: 3.5, shade: 2 }) +
    p.fill(bed, hole) +
    p.inside(bed, p.fill(oval(130, 78, 101, 16), lit ? oil.lit : oil.dark, lit ? 0.95 : 0.5) + (lit ? p.glow(130, 78, 88, fires.warm.heart, 0.95) : p.line("M66 79Q100 73 140 78", rim, 2, 0.28)))
  );
});

/** 60 by 100, standing on 30, 98. `last`: the one that lights the wick. */
export const flameUrl = (last: boolean): string => urlOf(`flame ${last}`, 60, 100, (p) =>
  last ? p.flame(29, 98, 96, "warm") + p.at(29, 97, p.at(-29, -97, p.flame(29, 97, 78, "cold"), {}), { size: 0.62 }) + p.fill("M22 84C16 70 28 62 28 44C38 58 42 74 34 84C31 88 25 88 22 84Z", fires.warm.heart) : p.flame(29, 98, 96, "warm"));

export const BOARD = { w: 242, h: 112 } as const;
/** A ship's name board lashed to two posts that stand in the water. */
export const boardUrl = (): string => urlOf("board", BOARD.w, BOARD.h, (p) =>
  p.solid("M28 0H43V112H28ZM199 0H214V112H199Z", wood, { lit: 2, shade: 5 }) +
  p.fill("M26 104H45V112H26ZM197 104H216V112H197Z", hole, 0.45) +
  p.solid("M6 13C40 9 92 11 122 9C164 8 204 11 236 8L239 52L235 97C200 100 156 97 118 99C74 100 36 97 7 99L3 54Z", brass, { lit: 2, shade: 3 }) +
  p.solid("M12 18C52 14 166 14 230 14L233 52L229 91C176 94 72 94 13 93L9 54Z", sign, { lit: 1.5, shade: 5 }) +
  p.line("M14 42C70 39 156 43 230 39M13 69C66 72 158 67 230 71", night.dark, 2, 0.5) +
  p.line("M26 3L45 10M26 9L45 16M197 9L216 3M197 16L216 9", rope.base, 4.5) + p.line("M26 2L44 8.5M198 8L216 2", rope.light, 1.8));

/** Its lamp, 60 by 90, the wick dark or alight. */
export const lampUrl = (lit: boolean): string => urlOf(`lamp ${lit}`, 60, 90, (p) => {
  const house = "M17 34C9 44 9 62 18 71H42C51 62 51 44 43 34Z";
  return (
    p.bar("M20 26C18 4 42 4 40 26", brass, 3.5) +
    p.fill(house, hole, 0.8) +
    (lit ? p.glow(30, 54, 27, fires.warm.heart, 0.95) + p.flame(30, 69, 33, "warm") : p.fill(slab(28.4, 55, 3.2, 14, 1), cold.brass.light) + p.line("M30 53C27 48 33 45 30 40", rim, 1.6, 0.35)) +
    p.glass(house, { tint: lit ? fires.warm.body : glass, fill: 0.08, shine: "M19 42C16 50 16 58 20 65L23 62C20 56 20 49 23 43Z" }) +
    p.solid("M15 27H45V35H15ZM12 70H48L51 80H9Z", brass, { lit: 2, shade: 4 })
  );
});
