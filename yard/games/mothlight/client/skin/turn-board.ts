// The board a turn ends by, drawn with the relics' pen (relic-art/kit.ts): a ship's name board, blue as the plates of the
// lamp room are (lamp-room.ts), and on it the lamp whose wick the last flame of energy lights.

import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import type { Pen } from "../relic-art/kit.ts";
import { drawn, slab } from "../relic-art/kit.ts";
import { fires, stuff } from "../skin-sprites.ts";

const { brass, glass, hole, night, rim, rope, wood } = stuff;
const sign = { light: "#2f5288", base: "#1b3464", dark: "#0b183a" };

const urlOf = (w: number, h: number, paint: (p: Pen) => string): string => svgUrl(drawn(paint).replace('viewBox="0 0 200 200"', `viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none"`));

/** A ship's name board lashed to two posts that stand in the water. */
export const boardUrl = (): string => urlOf(242, 112, (p) =>
  p.solid("M28 0H43V112H28ZM199 0H214V112H199Z", wood, { lit: 2, shade: 5 }) +
  p.fill("M26 104H45V112H26ZM197 104H216V112H197Z", hole, 0.45) +
  p.solid("M6 13C40 9 92 11 122 9C164 8 204 11 236 8L239 52L235 97C200 100 156 97 118 99C74 100 36 97 7 99L3 54Z", brass, { lit: 2, shade: 3 }) +
  p.solid("M12 18C52 14 166 14 230 14L233 52L229 91C176 94 72 94 13 93L9 54Z", sign, { lit: 1.5, shade: 5 }) +
  p.line("M14 42C70 39 156 43 230 39M13 69C66 72 158 67 230 71", night.dark, 2, 0.5) +
  p.line("M26 3L45 10M26 9L45 16M197 9L216 3M197 16L216 9", rope.base, 4.5) + p.line("M26 2L44 8.5M198 8L216 2", rope.light, 1.8));

/** A smaller one hung from the quay by two ropes, 96 by 76: what was done at a stop is taken back on it (string.tsx). */
export const backUrl = (): string => urlOf(96, 76, (p) =>
  p.line("M19 0V26M77 0V26", rope.base, 5) + p.line("M18 0V25M76 0V25", rope.light, 2) +
  p.solid("M4 20C30 17 66 18 92 16L94 46L91 71C64 74 32 71 5 73L2 47Z", brass, { lit: 2, shade: 3 }) +
  p.solid("M8 24C34 22 64 22 88 21L90 46L87 67C62 69 34 67 9 68L6 47Z", sign, { lit: 1.5, shade: 4 }) +
  p.line("M8 45C34 43 62 47 89 44", night.dark, 2, 0.45));

/** Its lamp, 60 by 90, the wick dark or alight. */
export const lampUrl = (lit: boolean): string => urlOf(60, 90, (p) => {
  const house = "M17 34C9 44 9 62 18 71H42C51 62 51 44 43 34Z";
  return (
    p.bar("M20 26C18 4 42 4 40 26", brass, 3.5) +
    p.fill(house, hole, 0.8) +
    (lit ? p.glow(30, 54, 27, fires.warm.heart, 0.95) + p.flame(30, 69, 33, "warm") : p.fill(slab(28.4, 55, 3.2, 14, 1), "#a39787") + p.line("M30 53C27 48 33 45 30 40", rim, 1.6, 0.35)) +
    p.glass(house, { tint: lit ? fires.warm.body : glass, fill: 0.08, shine: "M19 42C16 50 16 58 20 65L23 62C20 56 20 49 23 43Z" }) +
    p.solid("M15 27H45V35H15ZM12 70H48L51 80H9Z", brass, { lit: 2, shade: 4 })
  );
});
