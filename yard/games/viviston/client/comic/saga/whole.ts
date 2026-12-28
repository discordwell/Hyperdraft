// She as she stands in this run, whole, on a page that is painted: her hull as the game draws it, and as many arms as she has, each with the part that is in its
// hand. On two of those pages a ship with five plain arms was painted, whatever she had become by then (two players, 2026-12-28).

import type { Point } from "../page.ts";
import { type Hand, type Thing, nameOfShot } from "./shot.ts";

/** Her measures (`look/flank.ts`), and where her arms come out of her: from the last post at her stern to the first at her bow. */
const HER = { w: 1736, h: 493 } as const, POSTS = [364.9, 1077] as const, MID = (POSTS[0] + POSTS[1]) / 2, FOOT = 210;
/** The hand with this part in it: a palm, or nothing, is a plain open one. */
const inHand = (part: string): string => (part === "" || part === "palm" ? "plain-bare" : part);
/** From -1 at her stern to 1 at her bow. */
const along = (i: number, many: number): number => (many === 1 ? 0 : (2 * i) / (many - 1) - 1);
/** With many arms each of them is a little smaller, so that no hand lies on the next. */
const sizeOf = (many: number, most: number): number => most * Math.min(1, 6.6 / Math.max(1, many));
const FIVE = ["", "", "", "", ""] as const;

/** All of them up, over the field. The panel is 1104 by 1000, and she lies on the ground in the middle of it. */
export function handsUp(arms: readonly string[] = FIVE): string {
  const many = arms.length, k = 0.463, size = sizeOf(many, 168);
  const up = arms.map((part, i): Hand => { const v = along(i, many), x = MID + (v * (POSTS[1] - POSTS[0])) / 2; return { part: inHand(part), from: [x, FOOT], bend: [x + 115 * v, -110], to: [x + 330 * v, -330 - (i % 2) * 95 + 70 * v * v], turn: -90 + 13 * v, size }; });
  return nameOfShot({ w: 1104, h: 1000, sky: "clear", at: [HER.w / 2, HER.h / 2 - 176 / k], k, things: [{ t: "her", shut: true, lid: 0.85, looks: [-0.75, 0.65], arms: up }] });
}
/** She comes down, and her hands reach the ground before her: every other one beyond her. The panel is 1104 by 600. */
export function comesDown(arms: readonly string[] = FIVE): string {
  const many = arms.length, k = 0.365, tilt = -5, size = sizeOf(many, 150), a = (-tilt * Math.PI) / 180;
  // She leans, and the ground does not: what stands on it is turned back about her middle.
  const flat = ([x, y]: Point): Point => { const [u, v] = [x - HER.w / 2, y - HER.h / 2]; return [HER.w / 2 + u * Math.cos(a) - v * Math.sin(a), HER.h / 2 + u * Math.sin(a) + v * Math.cos(a)]; };
  const legs = arms.map((part, i) => { const v = along(i, many), x = MID + (v * (POSTS[1] - POSTS[0])) / 2, far = i % 2 === 1; return { far, hand: { part: inHand(part), from: [x, FOOT], bend: [x + 150 * v, far ? -60 : -140], to: flat([MID + 540 * v, far ? 470 : 530]), turn: 90 - 6 * v - tilt, size: far ? 0.84 * size : size } satisfies Hand }; });
  const beyond = legs.filter((q) => q.far).map(({ hand }): Thing => { const lean = ([x, y]: Point): Point => { const [u, v] = [x - HER.w / 2, y - HER.h / 2]; return [HER.w / 2 + u * Math.cos(a) + v * Math.sin(a), HER.h / 2 - u * Math.sin(a) + v * Math.cos(a)]; }; return { t: "hand", ...hand, from: lean(hand.from), bend: lean(hand.bend), to: lean(hand.to), turn: hand.turn + tilt }; });
  return nameOfShot({ w: 1104, h: 600, sky: "clear", at: [HER.w / 2 - 60 / k, HER.h / 2 + 51 / k], k, things: [...beyond, { t: "her", shut: true, lid: 1, looks: [-0.2, 1], turn: tilt, arms: legs.filter((q) => !q.far).map((q) => q.hand) }] });
}
