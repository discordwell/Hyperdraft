// What tells one city from another in a picture: what stands on its horizon, and the one true thing about it, which lies
// about somewhere and which nobody explains (content/cities.ts `sight`). All of it is grey, as the whole town is.

import { person } from "./drawn/index.js";
import type { Pen } from "./pen.ts";
import { lot } from "./pen.ts";

/** The town's greys. */
export const G = {
  line: "#2a2529", sky: "#8b9199", cloud: "#989ea5", far: "#7f858d", far2: "#747a82", near: "#6b7078", snow: "#b9bdc1", water: "#737c86", water2: "#828b95",
  wall: "#9a9da1", wall2: "#8a8d92", brick: "#7e7a7c", brick2: "#6c686b", stone: "#a5a29d", stone2: "#928f8b", roof: "#5c5960", roof2: "#4d4a51", white: "#d0d0cb", white2: "#b0b1b1", glass: "#4f5662", glass2: "#626a77", lit: "#c9c6b4",
  grass: "#7b817a", grass2: "#70766f", long: "#666c65", walk: "#a3a3a0", walk2: "#91918f", road: "#57585d", road2: "#64656a", dark: "#38363c", wood: "#6f6764", wood2: "#5e5754", floor: "#75716e", floor2: "#686461", steel: "#85888f",
} as const;
/** What has been mown: the only green there is, and it stays. */
export const MOWN = ["#8db266", "#7da45c", "#a3c67c"] as const;

/** How far a picture may go on past its own edges. */
export const ALL = { x0: -320, x1: 700 } as const;

/** A row of houses against the sky, with a lit window here and there. */
function blocks(p: Pen, seed: number, y: number, [low, high]: readonly [number, number], [thin, wide]: readonly [number, number], ink: string, dots?: string, from: number = ALL.x0, to: number = ALL.x1): void {
  for (let x = from, i = 0; x < to; i++) {
    const w = Math.round(thin + lot(seed, i) * (wide - thin)), h = Math.round(low + lot(seed + 1, i) * (high - low));
    p.rect(x, y - h, w, h + 40, ink);
    if (dots !== undefined) for (let a = 3; a < w - 3; a += 5) for (let b = 4; b < h; b += 6) if (lot(seed + i, a * 7 + b) > 0.55) p.rect(x + a, y - h + b, 2, 3, dots);
    x += w + (lot(seed + 2, i) > 0.7 ? 5 : 0);
  }
}
function hills(p: Pen, y: number, high: number, long: number, ink: string, shift = 0, cap?: string): void {
  for (let x: number = ALL.x0; x < ALL.x1; x += 2) {
    const a = (x + shift) / long, h = Math.round(high * (0.55 + 0.3 * Math.sin(a) + 0.15 * Math.sin(a * 2.7 + 1)) + (cap === undefined ? 0 : Math.abs((((x + shift) % 46) + 46) % 46 - 23) * -0.9 + 16));
    p.rect(x, y - h, 2, h + 40, ink);
    if (cap !== undefined && h > high * 0.62) p.rect(x, y - h, 2, Math.min(9, h - high * 0.55), cap);
  }
}
function trees(p: Pen, seed: number, y: number, r: number, ink: string): void {
  for (let x: number = ALL.x0, i = 0; x < ALL.x1; i++) (p.disc(x, y - lot(seed, i) * r * 0.6, r * (0.7 + lot(seed + 1, i) * 0.5), ink), (x += r * 1.1));
}
/** A long bridge on `towers`, its cables hanging between them. */
function bridge(p: Pen, y: number, towers: readonly number[], high: number, ink: string): void {
  p.rect(ALL.x0, y - 8, ALL.x1 - ALL.x0, 3, ink);
  for (const [i, x] of towers.entries()) {
    p.rect(x - 3, y - high, 2, high + 6, ink);
    p.rect(x + 3, y - high, 2, high + 6, ink);
    for (const k of [0.1, 0.4, 0.7]) p.rect(x - 3, y - high * (1 - k), 8, 2, ink);
    const to = towers[i + 1];
    if (to !== undefined) for (let a = x + 5; a < to - 3; a += 2) ((t) => ((hang) => (p.rect(a, hang, 2, 1, ink), a % 8 === 0 && p.rect(a, hang, 1, y - 8 - hang, ink)))(y - 10 - (high - 10) * (2 * t - 1) ** 2))((a - x) / (to - x));
  }
}
function dome(p: Pen, x: number, y: number, r: number, ink: string): void {
  p.rect(x - r * 2, y - r, r * 4, r + 30, ink);
  p.rect(x - r, y - r * 1.9, r * 2 + 1, r, ink);
  for (let b = 0; b <= r; b++) ((half) => p.rect(x - half, y - r * 1.9 - b, half * 2 + 1, 1, ink))(Math.floor(Math.sqrt(r * r - b * b)));
  p.rect(x, y - r * 3.6, 1, r * 0.9, ink);
}
const plain = (p: Pen, y: number, seed: number): void => (trees(p, seed, y - 6, 9, G.far), p.rect(ALL.x0, y - 6, 1100, 50, G.far));
/** A water tower, which every town of that size has. */
function tank(p: Pen, x: number, y: number, ink: string): void {
  for (const a of [-8, 0, 8]) p.line(x + a, y, x + a * 0.6, y - 26, ink);
  p.disc(x, y - 32, 11, ink, 0.8);
  p.rect(x - 11, y - 34, 23, 6, ink);
}

/** What stands on the horizon, whose foot is at `y`. */
export const FAR: Readonly<Record<string, (p: Pen, y: number) => void>> = {
  dayton: (p, y) => (plain(p, y, 3), tank(p, 262, y - 8, G.far2)),
  madison: (p, y) => (hills(p, y, 14, 60, G.far), dome(p, 250, y - 4, 9, G.far2), p.rect(ALL.x0, y - 5, 1100, 50, G.water), p.rect(120, y - 2, 60, 1, G.water2)),
  muncie: (p, y) => (plain(p, y, 9), tank(p, 96, y - 8, G.far2)),
  akron: (p, y) => (plain(p, y, 5), [70, 92, 250].forEach((x, i) => (p.rect(x, y - 46 - i * 3, 7, 60, G.far2), p.rect(x - 1, y - 46 - i * 3, 9, 3, G.near)))),
  duluth: (p, y) => (hills(p, y, 22, 90, G.far), p.rect(ALL.x0, y - 5, 1100, 50, G.water), [214, 262].forEach((x) => p.rect(x, y - 50, 6, 52, G.far2)), p.rect(214, y - 50, 54, 4, G.far2), p.rect(220, y - 36, 42, 5, G.near)),
  syracuse: (p, y) => (plain(p, y, 4), blocks(p, 6, y - 6, [10, 26], [12, 22], G.far2, undefined, 190, 290)),
  binghamton: (p, y) => (hills(p, y, 34, 70, G.far), hills(p, y, 20, 44, G.far2, 90)),
  yakima: (p, y) => (hills(p, y, 26, 120, G.far), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((i) => p.disc(-40 + i * 40, y - 5, 5, G.far2))),
  lincoln: (p, y) => (plain(p, y, 2), p.rect(236, y - 12, 44, 14, G.far2), p.rect(251, y - 58, 14, 60, G.far2), dome(p, 258, y - 50, 4, G.far2)),
  mobile: (p, y) => (p.rect(ALL.x0, y - 5, 1100, 50, G.water), [80, 236, 276].forEach((x) => (p.rect(x, y - 44, 3, 44, G.far2), p.line(x - 16, y - 40, x + 30, y - 46, G.far2), p.line(x + 26, y - 45, x + 26, y - 24, G.far2)))),
  pueblo: (p, y) => (hills(p, y, 30, 150, G.far), p.poly([[40, y], [62, y - 34], [118, y - 34], [140, y]], G.far2), p.poly([[210, y], [226, y - 26], [300, y - 26], [322, y]], G.far2)),
  altoona: (p, y) => (hills(p, y, 40, 80, G.far), hills(p, y, 24, 50, G.far2, 40), p.rect(ALL.x0, y - 4, 1100, 1, G.near)),
  saltlake: (p, y) => (hills(p, y, 66, 74, G.far2, 20, G.snow), blocks(p, 8, y, [8, 26], [14, 26], G.near, undefined)),
  raleigh: (p, y) => (blocks(p, 12, y, [12, 44], [14, 24], G.far, G.cloud), trees(p, 7, y, 10, G.far2)),
  pittsburgh: (p, y) => (hills(p, y, 30, 110, G.far), blocks(p, 14, y, [18, 62], [12, 22], G.far2, G.far, 130, 300), p.rect(ALL.x0, y - 3, 1100, 50, G.water), [-20, 90, 300].forEach((x) => { for (let a = 0; a <= 90; a++) p.rect(x + a, y - 4 - Math.sin((a / 90) * Math.PI) * 24, 1, 2, G.near); p.rect(x - 4, y - 6, 98, 2, G.near); })),
  austin: (p, y) => (blocks(p, 16, y, [14, 56], [14, 26], G.far, G.cloud), dome(p, 96, y, 10, G.far2)),
  boston: (p, y) => (blocks(p, 18, y - 4, [14, 30], [10, 16], G.far, G.cloud), blocks(p, 19, y - 4, [40, 66], [16, 20], G.far2, G.far, 200, 238), p.rect(ALL.x0, y - 5, 1100, 50, G.water), p.rect(60, y - 2, 40, 1, G.water2)),
  washington: (p, y) => (blocks(p, 21, y, [8, 18], [24, 40], G.far, G.cloud), dome(p, 104, y, 12, G.far2), p.poly([[256, y], [258, y - 62], [261, y - 68], [264, y - 62], [266, y]], G.snow)),
  newyork: (p, y) => (blocks(p, 23, y, [40, 104], [12, 22], G.far, G.cloud), blocks(p, 24, y, [20, 62], [14, 24], G.far2, G.cloud), p.rect(236, y - 126, 10, 40, G.far), p.rect(240, y - 142, 2, 20, G.far)),
  sanfrancisco: (p, y) => (hills(p, y, 44, 64, G.far), bridge(p, y - 2, [-150, 30, 210, 390], 62, G.far2), blocks(p, 26, y, [8, 22], [9, 13], G.near, G.cloud)),
};

const passer = (p: Pen, who: string, x: number, y: number, zoom = 0.62): void => p.put(person(who, { grey: 1, pose: "stand", t: 1, zoom }), x, y);
/** The sign it is all on: a board on two posts. */
function board(p: Pen, x: number, y: number, words: readonly string[], high: number): void {
  const w = Math.max(...words.map((s) => s.length * 4 - 1)) + 8, h = words.length * 7 + 5;
  for (const a of [8, w - 10]) p.rect(x - w / 2 + a, y - high, 2, high, G.wood2);
  p.box(x - w / 2, y - high - h, w, h, G.white, G.line);
  words.forEach((s, i) => p.text(s, x - w / 2 + (w - s.length * 4 + 1) / 2, y - high - h + 3 + i * 7, G.dark));
}
/** The true thing, about 30 dots wide, its foot at x, y. */
export const THING: Readonly<Record<string, (p: Pen, x: number, y: number) => void>> = {
  dayton: (p, x, y) => (p.poly([[x - 26, y - 20], [x + 18, y - 27], [x + 24, y - 23], [x + 22, y - 18], [x - 26, y - 12]], G.line), p.poly([[x - 26, y - 19], [x + 18, y - 26], [x + 22, y - 22], [x + 20, y - 19], [x - 26, y - 13]], G.white), p.line(x - 10, y - 21, x - 10, y - 16, G.white2), p.line(x + 6, y - 24, x + 6, y - 18, G.white2), p.rect(x - 4, y - 16, 2, 16, G.wood2)),
  madison: (p, x, y) => (p.line(x, y, x, y - 12, G.line), p.disc(x + 1, y - 13, 2, G.line), p.disc(x + 1, y - 13, 1, G.white), p.rect(x + 3, y - 13, 3, 2, G.dark)),
  muncie: (p, x, y) => (passer(p, "stand-7", x, y), p.box(x + 9, y - 36, 7, 9, G.white, G.line)),
  akron: (p, x, y) => (p.box(x - 5, y - 6, 12, 5, G.steel, G.line), p.disc(x - 4, y - 1, 1, G.line), p.disc(x + 6, y - 1, 1, G.line), p.line(x - 5, y - 6, x - 14, y - 22, G.line)),
  duluth: (p, x, y) => (board(p, x, y, ["BRIDGE", "IS UP"], 12)),
  syracuse: (p, x, y) => (p.rect(x, y - 60, 3, 60, G.dark), p.box(x - 4, y - 84, 11, 26, G.dark, G.line), p.disc(x + 1, y - 79, 3, G.lit), p.disc(x + 1, y - 71, 3, G.roof), p.disc(x + 1, y - 63, 3, G.roof)),
  binghamton: (p, x, y) => (p.box(x - 24, y - 4, 50, 4, G.wood, G.line), p.poly([[x - 28, y - 34], [x + 1, y - 50], [x + 30, y - 34]], G.line), p.poly([[x - 25, y - 35], [x + 1, y - 49], [x + 27, y - 35]], G.white2), [-20, -6, 8, 22].forEach((a, i) => (p.rect(x + a, y - 34, 1, 30, G.white), p.box(x + a - 4, y - 20 - (i % 2) * 5, 9, 5, i % 2 ? G.white : G.steel, G.line), p.box(x + a + 3, y - 24 - (i % 2) * 5, 3, 5, i % 2 ? G.white : G.steel, G.line)))),
  yakima: (p, x, y) => board(p, x, y, ["THE PALM", "SPRINGS OF", "WASHINGTON"], 16),
  lincoln: (p, x, y) => (p.poly([[x - 15, y], [x - 12, y - 34], [x + 13, y - 34], [x + 16, y]], G.line), p.poly([[x - 13, y - 2], [x - 10, y - 32], [x + 11, y - 32], [x + 14, y - 2]], G.dark), ["CHILI", "+ ROLL", "TODAY"].forEach((s, i) => p.text(s, x - 10, y - 29 + i * 8, G.white))),
  mobile: (p, x, y) => (p.rect(x - 3, y - 34, 7, 34, G.wood2), p.disc(x, y - 44, 20, G.line, 0.7), p.disc(x, y - 44, 19, G.grass2, 0.7), [-14, -7, 1, 8, 14].forEach((a, i) => { for (let k = 0; k < 6; k++) p.rect(x + a + (k % 2), y - 38 + (i % 2) * 3 + k * 2, 1, 1, G.white); })),
  pueblo: (p, x, y) => (board(p, x, y, ["HOTTER THAN", "NEW MEXICO"], 14)),
  altoona: (p, x, y) => (p.box(x - 12, y - 5, 26, 4, G.stone, G.line), p.box(x - 12, y - 24, 26, 18, G.white2, G.line), p.box(x - 8, y - 9, 18, 4, G.lit, G.line)),
  saltlake: (p, x, y) => (p.line(x - 4, y, x - 4, y - 42, G.line), p.line(x - 3, y, x - 3, y - 42, G.white), p.line(x + 1, y, x + 1, y - 42, G.line), p.line(x + 2, y, x + 2, y - 42, G.white), p.box(x - 12, y - 9, 6, 8, G.steel, G.line), p.box(x + 6, y - 9, 6, 8, G.steel, G.line)),
  raleigh: (p, x, y) => (p.box(x - 10, y - 38, 22, 38, G.white2, G.line), p.box(x - 6, y - 22, 14, 10, G.dark, G.line), p.text("ICE", x - 5, y - 34, G.dark), p.rect(x - 4, y - 16, 10, 3, G.white)),
  pittsburgh: (p, x, y) => (p.rect(x - 7, y - 24, 2, 24, G.wood2), p.rect(x + 6, y - 12, 2, 12, G.wood2), p.box(x - 7, y - 13, 15, 3, G.wood, G.line), [-20, -16].forEach((b) => p.rect(x - 7, y + b - 3, 2, 2, G.wood)), p.box(x - 7, y - 26, 3, 14, G.wood, G.line)),
  austin: (p, x, y) => (p.box(x - 18, y - 16, 38, 15, G.steel, G.line), p.rect(x - 16, y - 18, 34, 4, G.snow), [-12, -2, 8].forEach((a) => p.box(x + a, y - 20, 6, 4, G.white, G.line)), p.disc(x + 26, y - 30, 3, G.dark), p.rect(x + 26, y - 28, 1, 28, G.dark)),
  // They are on the river, which is behind the lawn; whoever shouts at them stands on the bank.
  boston: (p, x, y) => (p.rect(x - 54, y - 48, 108, 12, G.water), [[-26, 4], [4, 8], [36, 3]].forEach(([a, b]) => p.rect(x + a!, y - 48 + b!, 12, 1, G.water2)), p.poly([[x - 26, y - 42], [x + 46, y - 42], [x + 39, y - 39], [x - 19, y - 39]], G.line), [-10, 4, 18, 32].forEach((a) => (p.disc(x + a, y - 49, 2, G.wood), p.rect(x + a - 2, y - 47, 5, 5, G.white), p.line(x + a, y - 44, x + a - 8, y - 37, G.dark))), passer(p, "stand-4", x - 38, y, 0.5), p.poly([[x - 33, y - 39], [x - 25, y - 44], [x - 25, y - 34]], G.white)),
  washington: (p, x, y) => (passer(p, "stand-2", x, y), p.box(x + 9, y - 40, 5, 7, G.dark, G.line)),
  newyork: (p, x, y) => (p.box(x - 9, y - 10, 20, 8, G.dark, G.line), p.rect(x - 6, y - 18, 3, 8, G.steel), p.disc(x - 5, y - 19, 3, G.steel), p.poly([[x - 12, y - 24], [x, y - 32], [x + 14, y - 24]], G.line), p.poly([[x - 9, y - 25], [x, y - 31], [x + 11, y - 25]], G.white), p.rect(x + 1, y - 24, 1, 14, G.dark)),
  sanfrancisco: (p, x, y) => (p.box(x - 20, y - 26, 42, 21, G.wood, G.line), p.box(x - 22, y - 31, 46, 5, G.white2, G.line), [-15, -3, 9].forEach((a) => p.box(x + a, y - 21, 7, 8, G.glass2, G.line)), p.disc(x - 11, y - 3, 2, G.line), p.disc(x + 13, y - 3, 2, G.line)),
};
