// Page 6: the long way over the quay. One camera that does not move for eight panels, high on the station's mast: the
// plate behind is one drawing, and over it lie the party and the crane as they are in each. The crane is a crane until
// 6.7; there one can count four fingers and a thumb, and nobody has said so. The ninth looks straight down.

import { INK, shaken } from "../draw.ts";
import type { Point } from "../page.ts";
import { HUE, line, oval, path, poly, put, soft, wash } from "./kit.ts";

export const W = 356, H = 489;
/** Everything back there is far off: pale, and its line thin. */
const FAR = { hide: "#d2a9a4", dark: "#b88d8c", bay: "#94727b", line: "#6b5562", box: ["#c78d80", "#8fa3b3", "#cfb784", "#93a98f"], sky: ["#a9d8d2", "#bfe2d3"], deck: "#f0e2c2", seam: "#dccaa2", shade: "#b9b0cf" } as const;
const R = (d: string, fill = "none", w = 0.5): string => path(d, fill, w, FAR.line);
const times = (n: number, one: (i: number) => string): string => Array.from({ length: n }, (_, i) => one(i)).join("");

/** What never changes: sky, she right across it and cut off on both sides, the quay, the ramp, the crates we look over. Three cranes rest on her back. */
export function plate(): string {
  const back = (x: number): number => 122 - 6 * Math.sin((x / W) * Math.PI);
  return [
    wash(0, 0, W, 70, FAR.sky[0]), wash(0, 60, W, 160, FAR.sky[1]),
    [42, 262, 326].map((x) => R(`M${x - 5} ${back(x) + 6}L${x - 4} 62L${x + 4} 62L${x + 5} ${back(x) + 6}Z`, FAR.hide) + R(`M${x - 4} 64L${x + 30} 84L${x + 32} 78L${x + 4} 58Z`, FAR.hide) + R(`M${x + 30} 82L${x + 30} 97`, "none", 0.7) + R(`M${x + 27} 96h7v7h-7Z`, FAR.dark)).join(""),
    // Her side, far longer than the panel.
    R(`M-10 ${back(0)}C80 112 280 112 ${W + 10} ${back(W)}L${W + 10} 214L-10 214Z`, FAR.hide), path(`M-10 190C120 200 240 200 ${W + 10} 188L${W + 10} 214L-10 214Z`, FAR.dark, 0),
    times(11, (i) => { const x = -6 + i * 34; return i === 7 ? "" : R(`M${x} 178L${x} 146Q${x + 10} 136 ${x + 20} 146L${x + 20} 178Z`, FAR.bay) + (i % 3 === 1 ? "" : R(`M${x + 3} 156h14v20h-14Z`, FAR.box[i % 4]!)); }), R("M-10 130C120 122 240 122 366 130", "none", 0.35), R("M96 128L94 142M190 126L190 142M300 128L301 142", "none", 0.35),
    // The quay, pale and empty.
    wash(0, 212, W, 280, FAR.deck), path(`M-10 212L${W + 10} 212L${W + 10} 221Q178 227 -10 222Z`, FAR.shade, 0), [[178, 212, -190, 489], [178, 212, -20, 489], [178, 212, 128, 489], [178, 212, 276, 489], [178, 212, 420, 489], [178, 212, 590, 489]].map(([a, b, c, d]) => line([[a!, b!], [c!, d!]], 0.3, FAR.seam)).join(""), [244, 286, 346, 424].map((y) => line([[0, y], [W, y]], 0.3, FAR.seam)).join(""),
    // The ramp, tiny, and the hatch over it.
    R("M230 212L230 178Q242 168 254 178L254 212Z", "#5e4650"), R("M231 211L253 211L260 234L224 234Z", "#cdb2a4"), times(3, (i) => line([[229 - i * 1.6, 216 + i * 5], [255 + i * 1.6, 216 + i * 5]], 0.3, FAR.line)),
    // The pile it works on, far left, against her side.
    R("M8 206h20v12h-20ZM29 206h20v12h-20Z", FAR.box[1]!), R("M18 194h20v12h-20Z", FAR.box[0]!),
  ].join("");
}
/** The tops of the crates we look over. */
const crates = (): string => [[-20, 452, 74, "#b89468"], [48, 470, 66, "#8f8a72"], [106, 480, 60, "#a5714f"]].map(([x, y, w, c]) => `${poly([[x as number, y as number], [(x as number) + (w as number), y as number], [(x as number) + (w as number) + 14, (y as number) + 16], [(x as number) - 10, (y as number) + 16]], c as string)}${poly([[(x as number) - 10, (y as number) + 16], [(x as number) + (w as number) + 14, (y as number) + 16], [(x as number) + (w as number) + 14, 500], [(x as number) - 10, 500]], "#7d6650")}${line([[(x as number) + 6, (y as number) + 8], [(x as number) + (w as number) - 2, (y as number) + 8]], 0.6)}`).join("");

/** The crane that works: its pillar stands at 150 on her back; the jib goes to `elbow`, the wrist hangs to `at`. */
function jib(elbow: Point, at: Point, load: string, thick = 1): string {
  const [ex, ey] = elbow, [x, y] = at;
  return `${R("M143 124L145 58L155 58L157 124Z", FAR.hide)}${R(`M146 60L${ex - 3 * thick} ${ey - 4 * thick}L${ex + 4 * thick} ${ey + 3 * thick}L154 68Z`, FAR.hide)}${R(`M${ex - 2.4 * thick} ${ey}L${x - 1.8 * thick} ${y}L${x + 1.8 * thick} ${y}L${ex + 3 * thick} ${ey}Z`, FAR.hide)}${load}`;
}
/** What hangs from it where it is empty: a dark knob, as any crane has. */
const knob = ([x, y]: Point, s = 1): string => R(`M${x - 4 * s} ${y - 1}Q${x - 6 * s} ${y + 6 * s} ${x - 3 * s} ${y + 10 * s}Q${x} ${y + 12 * s} ${x + 3 * s} ${y + 10 * s}Q${x + 6 * s} ${y + 6 * s} ${x + 4 * s} ${y - 1}Z`, FAR.dark);
const box = ([x, y]: Point, c: string): string => `${R(`M${x - 5} ${y - 1}h10v5h-10Z`, FAR.dark)}${R(`M${x - 11} ${y + 3}h22v13h-22Z`, c)}`;

/** The hand, open, hanging over the quay: four fingers and a thumb against the pale deck. Nobody points at it. */
const opened = ([x, y]: Point): string => {
  const finger = (dx: number, w: number, down: number, lean: number): string => soft([[x + dx - w, y + 16], [x + dx - w + lean * 0.5, y + 16 + down * 0.6], [x + dx + lean - w * 0.5, y + 16 + down], [x + dx + lean + w * 0.5, y + 16 + down], [x + dx + w + lean * 0.5, y + 16 + down * 0.6], [x + dx + w, y + 16]], FAR.hide, 0.55, false, FAR.line);
  return `${path(`M${x - 30} ${y + 66}Q${x} ${y + 58} ${x + 34} ${y + 66}Q${x + 6} ${y + 76} ${x - 30} ${y + 66}Z`, FAR.shade, 0)}${soft([[x + 14, y + 6], [x + 25, y + 13], [x + 30, y + 25], [x + 25, y + 27], [x + 15, y + 19]], FAR.hide, 0.55, false, FAR.line)}${finger(-13, 3.7, 20, -5)}${finger(-4.4, 3.9, 25, -2)}${finger(4.4, 3.9, 25, 1)}${finger(12.6, 3.6, 20, 4)}${soft([[x - 8, y - 2], [x + 8, y - 2], [x + 18, y + 8], [x + 17, y + 20], [x - 17, y + 20], [x - 18, y + 8]], FAR.hide, 0.55, false, FAR.line)}${path(`M${x - 15} ${y + 17}h31v5h-31Z`, FAR.hide, 0)}`;
};
/** The hand, flat in the air over them, palm down, quite still: it comes from the ship, so its fingers point to us. Its shadow lies on them. */
const flat = ([x, y]: Point): string => {
  const finger = (dx: number, w: number, long: number, lean: number): string => soft([[x + dx - w, y + 12], [x + dx - w + lean * 0.6, y + 12 + long * 0.7], [x + dx + lean - w * 0.5, y + 13 + long], [x + dx + lean + w * 0.5, y + 13 + long], [x + dx + w + lean * 0.6, y + 12 + long * 0.7], [x + dx + w, y + 12]], FAR.hide, 0.7, false, FAR.line), knuckle = (dx: number): string => soft([[x + dx - 4, y + 16], [x + dx, y + 18], [x + dx + 4, y + 16]], "none", 0.4, true, FAR.line);
  return `<path d="M${x + 24} ${y - 22}C${x + 40} ${y - 34} ${x + 86} ${y - 34} ${x + 100} ${y - 20}C${x + 108} ${y - 8} ${x + 106} ${y + 8} ${x + 98} ${y + 24}C${x + 92} ${y + 30} ${x + 86} ${y + 26} ${x + 85} ${y + 12}C${x + 82} ${y + 34} ${x + 70} ${y + 34} ${x + 68} ${y + 12}C${x + 64} ${y + 34} ${x + 52} ${y + 34} ${x + 50} ${y + 10}C${x + 44} ${y + 26} ${x + 32} ${y + 24} ${x + 31} ${y + 4}C${x + 22} ${y - 4} ${x + 20} ${y - 14} ${x + 24} ${y - 22}Z" fill="#a096c0"/>${soft([[x + 28, y - 4], [x + 42, y - 2], [x + 53, y + 7], [x + 51, y + 13], [x + 40, y + 10], [x + 29, y + 10]], FAR.hide, 0.7, false, FAR.line)}${finger(-27, 7, 21, -5)}${finger(-10, 7.6, 28, -2)}${finger(7, 7.6, 28, 2)}${finger(23, 6.8, 21, 5)}${soft([[x - 14, y - 12], [x + 14, y - 12], [x + 30, y - 6], [x + 33, y + 8], [x + 30, y + 17], [x - 34, y + 17], [x - 37, y + 8], [x - 32, y - 6]], FAR.hide, 0.7, false, FAR.line)}${path(`M${x - 32} ${y + 13}h61v5h-61Z`, FAR.hide, 0)}${[-26, -9, 8, 22].map(knuckle).join("")}`;
};

/** One of the party from behind and above, `h` high, his feet at 0, 0. */
function runner(h: number, i: number, does: "" | "waves" | "looks" = ""): string {
  const plates = ["#6c7783", "#8a6f5a", "#5f7a6e", "#7d6a86"][i % 4]!, step = i % 2 === 0 ? 1 : -1;
  return [
    path("M2 0L34 6L30 1L6 -8Z", "#a9a0c6", 0), path(`M-4 -9L${-5 - 3 * step} ${-1 - 2 * step}M4 -9L${5 - 3 * step} ${-1 + 2 * step}`, "none", 2.4, "#3f4552"),
    does === "waves" ? path("M7 -19L15 -28L19 -26", "none", 3, plates) : does === "looks" ? path("M7 -18L12 -25L5 -28", "none", 3, plates) : path("M8 -17L13 -12", "none", 2.4, plates), path("M-8 -17L-13 -12", "none", 2.4, plates),
    soft([[-9, -10], [-10, -18], [-5, -23], [5, -23], [10, -18], [9, -10], [0, -7]], plates, h > 14 ? 0.6 : 0.42), h > 9.5 ? soft([[-6, -12], [-6, -19], [6, -19], [6, -12]], "#b5402f", h > 14 ? 0.4 : 0) : path("M-6 -19h12v7h-12Z", "#b5402f", 0),
    does === "looks" ? oval(0, -26, 5, 4.4, "#9aa3ad", 0.9) : path("M-5 -23L-3 -28L3 -28L5 -23Z", "#9aa3ad", h > 14 ? 0.6 : 0.4),
  ].join("");
}
/** The party in each of the first eight: where its middle is, how tall one of them is, how long the file is and how broad. It runs to the ramp. */
const WAY: readonly { readonly at: Point; readonly h: number; readonly many: number; readonly long: number; readonly broad: number }[] = [
  { at: [118, 434], h: 26, many: 4, long: 66, broad: 14 }, { at: [150, 404], h: 22, many: 12, long: 150, broad: 24 }, { at: [172, 372], h: 19, many: 12, long: 126, broad: 24 }, { at: [190, 342], h: 16, many: 12, long: 100, broad: 20 },
  { at: [207, 314], h: 13.5, many: 12, long: 72, broad: 15 }, { at: [220, 290], h: 11.5, many: 12, long: 40, broad: 13 }, { at: [231, 268], h: 10, many: 12, long: 32, broad: 11 }, { at: [240, 248], h: 8, many: 12, long: 22, broad: 10 },
];
const TO: Point = [0.56, -0.83];
export function party(k: number): string {
  const { at: [x, y], h, many, long, broad } = WAY[k]!, r = shaken(`party${k}`), all = Array.from({ length: many }, (_, i) => { const along = ((i + 0.5) / many - 0.5) * long + (long / many) * 0.7 * r(), aside = (i % 2 === 0 ? 0.5 : -0.5) * broad + broad * 0.45 * r(); return { i, px: x + TO[0] * along - TO[1] * aside, py: y + TO[1] * along * 0.7 + TO[0] * aside * 0.7 }; }).sort((a, b) => a.py - b.py);
  return all.map(({ i, px, py }) => put(px, py, h / 28, () => runner(h, i, k === 2 && i === 11 ? "waves" : k === 4 && i === 5 ? "looks" : ""))).join("") + (k === 0 ? crates() : "");
}
/** What lies before the party in every panel but the first, where some of them are still behind it. */
export const before = crates;

/** The working crane in each of the first eight. */
export function crane(k: number): string {
  const P = (x: number, y: number): Point => [x, y], b = FAR.box;
  switch (k) {
    case 0: return jib([196, 70], [196, 96], box([196, 96], b[2]!));
    case 1: return jib([118, 66], [112, 88], knob([112, 88]));
    case 2: return jib([62, 96], [40, 176], box([38, 176], b[0]!), 1.1);
    case 3: return jib([196, 72], [196, 92], box([196, 92], b[0]!));
    case 4: return jib([204, 74], [204, 104], box([204, 104], b[0]!));
    case 5: return jib([128, 92], [118, 218], knob([118, 218], 1.7), 1.5);
    case 6: return jib([150, 104], [146, 262], opened([146, 262]), 2);
    default: return jib([164, 112], [172, 238], flat([172, 246]), 2.6);
  }
}

/** 6.9: straight down on them. All twelve look up. */
export function down(): string {
  const r = shaken("down"), at: readonly Point[] = [[146, 104], [214, 112], [282, 132], [96, 160], [170, 172], [244, 188], [310, 206], [66, 232], [136, 242], [206, 256], [276, 272], [168, 318]];
  const one = (i: number): string => {
    const plates = ["#6c7783", "#8a6f5a", "#5f7a6e", "#7d6a86"][i % 4]!, limb = (a: number, b: number, c: number, d: number, e: number, f: number, col: string): string => `${path(`M${a} ${b}L${c} ${d}L${e} ${f}`, "none", 5.6)}${path(`M${a} ${b}L${c} ${d}L${e} ${f}`, "none", 3.6, col)}`;
    return [
      limb(-9, 9, -17, 20, -15, 31, "#4a505e"), limb(9, 9, 17, 19, 20, 29, "#4a505e"), limb(-11, -7, -26, -13, -33, -4 - 6 * (i % 2), plates), limb(11, -7, 26, -12, 34, -17 + 9 * (i % 3), plates), soft([[-15, -8], [-10, -15], [10, -15], [15, -8], [13, 10], [0, 15], [-13, 10]], plates), path("M-9 3L9 9M9 3L-9 9", "none", 0.7),
      // The helmet, face up: two round windows, far apart.
      soft([[-12, -12], [-9, -19], [9, -19], [12, -12], [7, 1], [0, 5], [-7, 1]], "#c3c8cc"), oval(-5.6, -10, 4.4, 4.6, "#23242c"), oval(5.6, -10, 4.4, 4.6, "#23242c"), oval(-6.8, -11.6, 1.4, 1.5, "#fffdf6", 0), oval(4.4, -11.6, 1.4, 1.5, "#fffdf6", 0),
    ].join("");
  };
  return [
    wash(0, 0, W, H, FAR.deck), [-20, 98, 216, 334].map((x) => line([[x, 0], [x + 26, H]], 0.4, FAR.seam)).join(""), [128, 306].map((y) => line([[0, y], [W, y + 8]], 0.4, FAR.seam)).join(""), poly([[196, -10], [330, -10], [322, 62], [204, 58]], "#cdb2a4"), [10, 28, 46].map((y) => line([[199, y], [326, y + 1]], 0.7)).join(""),
    at.map(([x, y], i) => put(x + 5 * r(), y + 6 * r(), 1.02, () => one(i), { turn: 14 * r() })).join(""),
    // The shadow, and where it ends: the hand comes from the ship.
    `<path d="M-20 -20L${W + 20} -20L${W + 20} 236C${W + 6} 250 340 262 330 268C334 300 332 340 318 356C300 370 278 362 270 330C268 366 264 404 242 412C218 420 200 402 196 356C192 402 184 428 160 430C134 430 122 404 120 350C116 384 104 398 84 392C60 384 54 350 58 300C40 286 10 262 -20 254Z" fill="#372e52" opacity=".5"/>`,
  ].join("");
}
export { INK };
