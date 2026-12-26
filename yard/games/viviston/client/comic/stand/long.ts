// Page 6 as one huge picture and a quick strip under it. The picture shows how large she is and nothing else: her cranes
// are scenery, and that they have hands is only one thing more to see on her. In the strip one of them comes nearer behind
// the party, each time as if it had something else to do.

import { shaken } from "../draw.ts";
import type { Point } from "../page.ts";
import { HUE, box, line, oval, path, poly, put, soft, wash } from "./kit.ts";

const HER = { hide: "#cb9690", dark: "#ad7a7a", light: "#dcb1a8", bay: "#7d5862", ink: "#4c3a46" } as const;
const CARGO = ["#c0604c", "#5f88a5", "#d1ad58", "#7d9f79", "#957ba3", "#c98d5a"] as const, SHADE = "#a79fc4", DECK = "#f0e1bf", SEAM = "#d9c598";
const times = (n: number, one: (i: number) => string): string => Array.from({ length: n }, (_, i) => one(i)).join("");
const thin = (d: string, fill = "none", w = 0.7): string => path(d, fill, w, HER.ink);
const softly = (p: readonly Point[], fill = "none", w = 0.7, open = false): string => soft(p, fill, w, open, HER.ink);

/** One of her hands, far off: the wrist at 0, 0, about 60 long. */
export function farHand(does: "hangs" | "grips" | "open" | "fist", c = CARGO[0] as string): string {
  const palm = softly([[-13, -4], [13, -4], [20, 12], [17, 27], [-17, 27], [-20, 12]], HER.hide), finger = (x: number, w: number, y: number, lean: number): string => softly([[x - w, 22], [x - w + lean * 0.4, 22 + (y - 22) * 0.6], [x + lean - w * 0.6, y], [x + lean + w * 0.6, y], [x + w + lean * 0.4, 22 + (y - 22) * 0.6], [x + w, 22]], HER.hide);
  if (does === "grips") return `${thin("M-34 34h68v34h-68Z", c)}${[-17, 0, 17].map((x) => line([[x, 36], [x, 66]], 0.4)).join("")}${palm}${[-13, -4, 5, 14].map((x) => finger(x, 4, 46, 0)).join("")}`;
  if (does === "fist") return `${palm}${softly([[-18, 18], [-19, 34], [-8, 40], [10, 40], [19, 33], [18, 18]], HER.hide)}${[-7, 2, 10].map((x) => line([[x, 27], [x, 38]], 0.5)).join("")}`;
  if (does === "hangs") return `${softly([[15, 10], [25, 22], [27, 36], [21, 37], [13, 24]], HER.hide)}${finger(-12, 4, 50, -1)}${finger(-4, 4.2, 56, 0)}${finger(4.4, 4.2, 55, 1)}${finger(12, 4, 48, 2)}${palm}`;
  // Open, and turned to us: one sees the palm.
  return `${finger(-13, 4.4, 58, -13)}${finger(-4.6, 4.6, 66, -5)}${finger(4.6, 4.6, 66, 4)}${finger(13, 4.4, 59, 12)}${softly([[14, 6], [31, 12], [42, 24], [38, 30], [26, 24], [14, 24]], HER.hide)}${palm}${softly([[-10, 20], [0, 16], [11, 21]], "none", 0.5, true)}${softly([[11, 6], [5, 13], [7, 23]], "none", 0.5, true)}`;
}
/** A crane on her back: the pillar's foot at 0, 0, the jib to one side, the hand under its end. */
const crane = (tall: number, out: number, hand: string, s = 0.5): string => `${thin(`M-9 10L-6 ${-tall}L6 ${-tall}L9 10Z`, HER.hide)}${thin(`M-6 ${-tall - 3}L${out} ${-tall + 16}L${out} ${-tall + 26}L-4 ${-tall + 12}Z`, HER.hide)}${thin(`M${out - 5} ${-tall + 20}L${out - 4} ${-tall + 50}L${out + 4} ${-tall + 50}L${out + 5} ${-tall + 20}Z`, HER.hide)}${put(out, -tall + 50, s, () => hand)}`;

/** One of the party from the side and above, running to the right; `h` high, his feet at 0, 0. */
function runs(h: number, i: number, does: "" | "holds" | "up" | "stands" = ""): string {
  const plate = ["#6c7783", "#8a6f5a", "#5f7a6e", "#7d6a86"][i % 4]!, legs = does === "stands" || does === "up" ? "M-3 -10L-5 0M4 -10L5 0" : i % 2 === 0 ? "M-2 -10L-11 -4L-14 -7M2 -10L10 -5L9 1" : "M-2 -10L-4 -2L-9 0M2 -10L9 -8L8 -1", arm = does === "holds" ? "M2 -20L9 -24L7 -29" : does === "up" ? "M3 -19L10 -17" : i % 2 === 0 ? "M2 -20L10 -16L14 -19" : "M-1 -20L-9 -16L-11 -20";
  return `${path("M-6 2L20 8L26 4L2 -2Z", SHADE, 0)}${path(legs, "none", 3, "#454b58")}${soft([[-9, -11], [-11, -19], [-5, -26], [5, -25], [8, -17], [5, -9], [-3, -8]], plate, 0.6)}${soft([[-10, -15], [-10, -21], [-4, -25], [0, -19], [-4, -13]], "#b5402f", h > 16 ? 0.4 : 0)}${path(arm, "none", 2.6, plate)}${does === "up" ? path("M1 -26L2 -34L9 -33L10 -27L5 -24Z", "#9aa3ad", 0.6) : path("M3 -27L13 -26L16 -22L11 -19L3 -21Z", "#9aa3ad", 0.6)}`;
}
/** The twelve, from `x` on to the right, over so much of the way. */
function party(x: number, y: number, h: number, long: number, deep: number, seed: string, does: (i: number) => "" | "holds" | "up" | "stands" = () => ""): string {
  const r = shaken(seed);
  const all = Array.from({ length: 12 }, (_, i) => { const px = x + ((i + 0.5) / 12) * long + (long / 12) * 0.5 * r(), py = y + ((i * 5) % 12) / 12 * deep - deep / 2 - ((i + 0.5) / 12) * deep * 0.5; return { i, px, py }; }).sort((a, b) => a.py - b.py);
  return all.map(({ i, px, py }) => put(px, py, h / 34, () => runs(h, i, does(i)))).join("");
}
const bays = (x: number, y: number, many: number, step: number, w: number, h: number, seed: number): string => times(many, (i) => { const px = x + i * step, c = (i * 7 + seed) % 5 === 0 ? null : CARGO[(i * 5 + seed) % 6]!; return `${thin(`M${px} ${y + h}L${px} ${y + w * 0.5}Q${px + w / 2} ${y - w * 0.16} ${px + w} ${y + w * 0.5}L${px + w} ${y + h}Z`, HER.bay)}${c === null ? "" : thin(`M${px + w * 0.12} ${y + h * 0.52}h${w * 0.76}v${h * 0.46}h${-w * 0.76}Z`, c)}`; });

/** 6.1: 1104 by 980. She goes out of the picture on the left, on the right and at the top. */
export function wide(): string {
  const r = shaken("wide"), ridge = (x: number): number => 212 - 150 * Math.max(0, Math.min(1, (760 - x) / 520)) ** 1.6 - 70 * Math.max(0, (420 - x) / 420) - 10 * Math.sin(x / 90);
  const back = Array.from({ length: 13 }, (_, i): Point => [i * 100 - 40, ridge(i * 100 - 40) - (i < 3 ? 160 : 0)]);
  return [
    wash(0, 0, 1104, 180, "#9fd5d0"), wash(0, 120, 1104, 160, "#b9e0d2"),
    // Cranes along her back, small; one of them puts a box away.
    [[480, 0.9, 92, 60, "hangs"], [664, 0.86, 100, -64, "hangs"], [952, 0.8, 96, 58, "hangs"], [1066, 0.78, 88, -50, "fist"]].map(([x, k, tall, out, does]) => put(x as number, ridge(x as number) + 14, k as number, () => crane(tall as number, out as number, farHand(does as "hangs" | "fist")))).join(""),
    softly([...back, [1160, 620], [-60, 620]], HER.hide), softly([[-60, 520], [300, 556], [700, 552], [1160, 520], [1160, 640], [-60, 640]], HER.dark, 0),
    softly([[-60, 250], [300, 268], [700, 282], [1160, 292]], "none", 0.6, true), softly([[-60, 424], [300, 440], [700, 444], [1160, 430]], "none", 0.6, true), times(9, (i) => softly([[60 + i * 132, 262 + i * 4], [54 + i * 132, 340], [62 + i * 132, 428]], "none", 0.5, true)),
    bays(-24, 300, 17, 66, 44, 112, 1), bays(8, 456, 18, 62, 34, 66, 3), times(40, () => { const x = 552 + 540 * r(), y = ridge(x) + 24 + 26 * (1 + r()); return y > 262 ? "" : thin(`M${x} ${y}h9v6h-9Z`, HER.light, 0.4); }), times(26, (i) => thin(`M${20 + i * 43} 540h12v5h-12Z`, HER.light, 0.35)),
    // The one that works stands on her flank's edge, in front of it.
    put(790, 208, 0.92, () => `${thin("M-9 10L-6 -106L6 -106L9 10Z", HER.hide)}${thin("M-6 -109L-104 -58L-98 -48L4 -94Z", HER.hide)}${thin("M-106 -56L-103 34L-95 34L-96 -56Z", HER.hide)}${put(-99, 34, 0.56, () => farHand("grips"))}`),
    // The quay.
    wash(0, 596, 1104, 400, DECK), path("M-20 592L1130 592L1130 640Q560 662 -20 648Z", SHADE, 0), times(13, (i) => line([[600 + (i - 6) * 46, 644], [600 + (i - 6) * 250, 990]], 0.4, SEAM)), [668, 722, 800, 910].map((y) => line([[0, y], [1104, y]], 0.4, SEAM)).join(""),
    // What a man can be measured by: bollards, lines, lamps, a cart.
    [120, 330, 560, 790].map((x, i) => `${softly([[x, 648], [x - 30 + i * 14, 570], [x - 40 + i * 10, 470]], "none", 0.7, true)}${thin(`M${x - 5} 652v-9h10v9Z`, "#6f6675")}`).join(""), times(9, (i) => `${line([[70 + i * 124, 716], [70 + i * 124, 694]], 0.6, HER.ink)}${oval(70 + i * 124, 692, 2.6, 2.6, "#fffbe6", 0.5)}`), thin("M664 770h30v-10h-30ZM694 768h12v-16h-10Z", "#8fa3b3"),
    // The ramp, a speck, far right, and the hatch over it.
    thin("M986 598L986 552Q1000 540 1014 552L1014 598Z", "#584049"), thin("M988 597L1012 597L1022 630L978 630Z", "#cdb2a4"), times(4, (i) => line([[986 - i * 2.4, 603 + i * 7], [1014 + i * 2.4, 603 + i * 7]], 0.35, HER.ink)),
    party(158, 872, 15.5, 104, 40, "wide"),
    // The crates we look over.
    [[-30, 872, 116, "#b89468"], [60, 918, 104, "#8f8a72"], [-20, 936, 96, "#a5714f"], [150, 948, 96, "#b89468"]].map(([x, y, w, c]) => { const [a, b, d] = [x as number, y as number, w as number]; return `${poly([[a, b], [a + d, b], [a + d + 18, b + 24], [a - 12, b + 24]], c as string)}${poly([[a - 12, b + 24], [a + d + 18, b + 24], [a + d + 18, b + 130], [a - 12, b + 130]], "#7d6650")}${line([[a, b + 12], [a + d + 6, b + 12]], 0.7)}`; }).join(""),
  ].join("");
}

export const STRIP = { w: 262, h: 506 } as const;
/** One panel of the strip: the camera goes along with them, as high as before. `at`: how far along her we are. */
function along(at: number, sees: string, before = "", after = ""): string {
  const { w, h } = STRIP, first = -((at * 97) % 74);
  return [
    wash(0, 0, w, 214, HER.hide), softly([[-10, 30], [w / 2, 34], [w + 10, 30]], "none", 0.6, true), softly([[-10, 128], [w / 2, 132], [w + 10, 128]], "none", 0.6, true), bays(first - 4, 44, 5, 74, 50, 76, at + 2), path(`M-10 142L${w + 10} 142L${w + 10} 214L-10 214Z`, HER.dark, 0), bays(first + 20, 148, 6, 60, 30, 44, at + 4),
    wash(0, 206, w, 302, DECK), path(`M-10 204L${w + 10} 204L${w + 10} 232L-10 236Z`, SHADE, 0), times(6, (i) => line([[130 - ((at * 40) % 60) + (i - 2.5) * 46, 234], [130 - ((at * 40) % 60) + (i - 2.5) * 130, h]], 0.4, SEAM)), [262, 322, 406].map((y) => line([[0, y], [w, y]], 0.4, SEAM)).join(""),
    before, sees, after,
  ].join("");
}
const arm = (from: Point, to: Point, thick = 1): string => thin(`M${from[0] - 7 * thick} ${from[1]}L${to[0] - 5 * thick} ${to[1] + 2}L${to[0] + 5 * thick} ${to[1] + 2}L${from[0] + 7 * thick} ${from[1]}Z`, HER.hide);
const ramp = (x: number): string => `${poly([[x, 250], [x + 120, 246], [x + 120, 500], [x - 46, 500]], "#cdb2a4", 0.8)}${times(8, (i) => line([[x - i * 5.5, 262 + i * 30], [x + 120, 260 + i * 30]], 0.5))}`;

/** They run in the sun; far behind, a hand sets its box down on a pile. */
export const inTheSun = (): string => along(1, party(26, 412, 25, 206, 44, "sun"), `${thin("M150 216h34v18h-34ZM186 216h34v18h-34Z", CARGO[1])}${arm([176, -10], [184, 146])}${put(184, 146, 0.62, () => farHand("grips"))}`);
/** The middle of nowhere; one holds his helmet. The hand comes back, empty. */
export const nowhere = (): string => along(3, party(34, 414, 25, 196, 44, "now", (i) => (i === 7 ? "holds" : "")), `${arm([96, -10], [78, 92])}${put(78, 92, 0.7, () => farHand("hangs"), { turn: 8 })}`);
/** It has stopped, over the quay, and does nothing. */
export const stops = (): string => along(4, party(44, 416, 25, 182, 40, "stops"), `${path("M44 330Q76 322 108 330Q78 340 44 330Z", SHADE, 0)}${arm([66, -10], [74, 196], 1.1)}${put(74, 196, 0.86, () => farHand("fist"))}`);
/** The ramp is near. Behind them it hangs in the air, open, turned to them. They do not see it. */
export const opens = (): string => along(5, party(92, 420, 25, 138, 36, "opens"), `${ramp(246)}${path("M34 356Q80 344 128 356Q82 370 34 356Z", SHADE, 0)}${arm([70, -10], [80, 206], 1.3)}${put(80, 206, 1, () => farHand("open"))}`);
/** At the foot of the ramp it has become dark round them. */
export const dark = (): string => along(6, party(48, 380, 25, 132, 78, "dark", (i) => (i === 5 ? "up" : "stands")), ramp(226), `<path d="M-20 -20L300 -20L300 330C290 366 262 372 246 392C240 440 206 446 198 414C192 470 152 474 146 422C140 474 98 472 94 418C88 458 50 454 48 400C44 380 20 344 -20 330Z" fill="#372e52" opacity=".5"/>`);
