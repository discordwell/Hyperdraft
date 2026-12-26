import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk, placed } from "./strokes.ts";

// One Wish (2026-12-24, asked for so): a plain cell, grey paint and a drain, and in it the desk of the man who grants them. One
// sheet and a pen lie under its lamp, and the other chair is pulled out.

const { deep, light } = ROOM_INKS.wish_cell;

/** The desk, right of the cage and short of the first figure: its middle, half its width, its top's far and near edge. */
const DESK = { x: -322, half: 186, far: 470, near: 532 } as const;
/** The lamp on it: its foot, and its shade's middle. The sheet: its middle on the desk's top. */
const LAMP = { x: DESK.x - 128, y: 372 } as const, SHEET = { x: DESK.x - 6, y: 503 } as const;
const INK = "#1d0c0b", WOOD = ["#a8513a", "#7c3226", "#4b1b18"] as const;

/** Blocks under two coats of grey, a line to the height of a hand, and a small high window with bars. */
function cell(b: Brush, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#7f828f");
  b.rect(-1920, 0, 3840, 400, b.shade(0, 400, "#8f929f", "#a5a7b1"));
  b.rect(-1920, 400, 3840, FLOOR - 400, b.shade(400, FLOOR, "#6f7280", "#585b69"));
  for (let row = 0; row * 92 < FLOOR; row++) {
    b.rect(-1920, row * 92, 3840, 4, "#30334026");
    b.rect(-1920, row * 92 + 4, 3840, 3, "#ffffff18");
    for (let x = -1920 + (row % 2) * 105; x < 1920; x += 210) b.rect(x, row * 92, 4, 92, "#30334020");
  }
  b.rect(-1920, 396, 3840, 8, "#4d505e");
  for (let k = 0; k < 16; k++) { const x = -1900 + random() * 3800, y = 420 + random() * 230; b.stroke("#3d404e50", 3, [x, y], [x + 20 + random() * 60, y + random() * 8 - 4]); }
  // The window, and the bunk folded up against the wall, for a room that has no other use for it now.
  b.round(560, 84, 250, 170, 8, "#4d505e"); b.rect(574, 98, 222, 142, b.shade(98, 240, "#1a2140", "#2c3860"));
  for (let k = 0; k < 4; k++) b.round(604 + k * 48, 90, 16, 158, 7, b.across(604 + k * 48, 620 + k * 48, "#c9ccd6", "#8a8d9b", "#4d505e"));
  b.round(1010, 300, 470, 250, 10, "#4a4d5b"); b.round(1024, 312, 442, 226, 8, b.shade(312, 538, "#8b8e9b", "#696c7a"));
  for (const x of [1060, 1410]) { b.rect(x, 262, 12, 60, "#4a4d5b"); b.round(x - 8, 252, 28, 18, 5, "#b9bcc8"); }
}

/** His own chair behind it: high, buttoned, of green leather, and empty. */
function his(b: Brush, pen: Pen): void {
  const x = DESK.x + 14, y = DESK.far + 30;
  b.form("#0c0d1470", "M-104 0C-112 -120 -116 -232 -84 -266C-50 -290 50 -290 84 -266C116 -232 112 -120 104 0Z", x + 20, y, 1);
  b.form(b.across(-104, 104, "#b2603f", "#7c3226", "#4b1b18"), "M-100 0C-110 -120 -112 -226 -82 -260C-50 -286 50 -286 82 -260C112 -226 110 -120 100 0Z", x, y, 1, [INK, 6]);
  b.form(b.across(-82, 82, "#4e9a6c", "#2f7350", "#1b4634"), "M-80 0C-88 -110 -88 -208 -66 -238C-40 -258 40 -258 66 -238C88 -208 88 -110 80 0Z", x, y, 1);
  for (const [dx, dy] of [[0, -206], [-40, -168], [40, -168], [0, -130], [-42, -92], [42, -92], [0, -54]] as const) {
    for (const [ex, ey] of [[-20, -19], [20, -19]] as const) b.stroke("#143a2a80", 4, [x + dx + ex, y + dy + ey], [x + dx, y + dy], [x + dx - ex, y + dy - ey]);
    disc(pen, x + dx, y + dy, 6, "#8ed0a4");
  }
}

function desk(b: Brush, pen: Pen): void {
  const { x, half, far, near } = DESK, l = x - half, r = x + half;
  // Its shade on the floor's edge, and its front, which is the side for whoever comes: three panels, the drawers are his.
  b.rect(l - 10, FLOOR - 14, 2 * half + 50, 14, "#0c0d1480");
  b.rect(l + 10, near + 20, 2 * half - 20, FLOOR - near - 20, INK);
  b.rect(l + 16, near + 20, 2 * half - 32, FLOOR - near - 28, b.shade(near, FLOOR, ...WOOD));
  for (const [dx, w] of [[-half + 28, 86], [-58, 116], [half - 114, 86]] as const) {
    b.round(x + dx, near + 40, w, FLOOR - near - 62, 5, INK);
    b.round(x + dx + 5, near + 45, w - 10, FLOOR - near - 72, 4, b.shade(near + 45, FLOOR - 24, "#8f3d2c", "#5e251d"));
    b.round(x + dx + 17, near + 57, w - 34, FLOOR - near - 96, 3, b.shade(near + 57, FLOOR - 36, "#c0654a", "#7c3226"));
  }
  // Its top, seen from over it: dark red, a green field let into it.
  b.shape(INK, [l + 14, far - 5], [r - 14, far - 5], [r + 19, near + 28], [l - 19, near + 28]);
  b.shape(b.shade(far, near, "#8f3d2c", "#c0654a"), [l + 18, far], [r - 18, far], [r + 12, near], [l - 12, near]);
  b.rect(l - 12, near, 2 * half + 24, 22, b.shade(near, near + 22, "#e08a64", "#8f3d2c", "#5e251d"));
  b.shape("#1f5a40", [l + 54, far + 8], [r - 54, far + 8], [r - 36, near - 9], [l + 36, near - 9]);
  // The sheet, a line at its foot to sign on, and the pen.
  const { x: sx, y: sy } = SHEET;
  b.shape("#0c0d1460", [sx - 60, sy - 20], [sx + 62, sy - 20], [sx + 80, sy + 25], [sx - 70, sy + 25]);
  b.shape("#fffdf2", [sx - 58, sy - 25], [sx + 54, sy - 25], [sx + 68, sy + 20], [sx - 72, sy + 20]);
  for (const [k, long] of [[0, 84], [1, 92], [2, 70]] as const) b.stroke("#6b6f86", 3, [sx - 46 - k * 3, sy - 17 + k * 8], [sx - 46 - k * 3 + long, sy - 17 + k * 8]);
  b.stroke("#c23a34", 4, [sx - 46, sy + 5], [sx - 36, sy + 13]); b.stroke("#c23a34", 4, [sx - 36, sy + 5], [sx - 47, sy + 13]);
  b.stroke("#2a2c3a", 3, [sx - 26, sy + 13], [sx + 48, sy + 13]);
  placed(pen, sx + 104, sy - 6, -0.62, 1, () => { b.round(-38, -2, 78, 11, 5, "#0c0d1470"); b.round(-36, -7, 72, 12, 6, "#17181f"); b.rect(-10, -7, 7, 12, "#f0c868"); b.rect(-30, -5, 60, 3, "#ffffff50"); b.form("#f0c868", "M-36 -6L-54 -1L-36 4Z", 0, 0, 1); });
}

/** The lamp: a brass foot and a green glass shade, its light down on the sheet. */
function lamp(b: Brush): void {
  const { x, y } = LAMP;
  b.oval(x, DESK.far + 26, 40, 10, INK); b.oval(x, DESK.far + 22, 36, 8, "#f0c868");
  b.rect(x - 6, y, 12, DESK.far + 20 - y, b.across(x - 6, x + 6, "#fff0b0", "#d8a040", "#8a5a1c"));
  b.shape(b.shade(y + 14, SHEET.y, `${light}b0`, `${light}10`), [x - 34, y + 14], [x + 86, y + 14], [SHEET.x + 128, DESK.near - 8], [x - 70, DESK.near - 8]);
  b.form(b.shade(-38, 18, "#8ef0bc", "#2f9a68", "#17603f"), "M-46 16C-48 -14 -34 -34 -12 -36H64C86 -34 100 -14 98 16Z", x, y, 1, ["#0c3324", 5]);
  b.stroke("#d8ffe8b0", 5, [x - 28, y - 12], [x - 16, y - 26], [x + 26, y - 27]);
  b.round(x - 44, y + 12, 140, 9, 4, "#fffbe6");
}

/** The chair for whoever comes, pulled out and turned to him: its back to us, a plain one of the same wood. */
function other(b: Brush): void {
  const x = -604, y = FLOOR;
  b.oval(x + 8, y - 4, 86, 10, "#0c0d1480");
  const wood = b.across(-60, 70, "#c0654a", "#8f3d2c", "#5e251d");
  const bar = (d: string): void => b.form(wood, d, x, y, 1, [INK, 5]);
  // Far legs, near legs, the seat, the back.
  bar("M44 -120H56L66 -16H54Z"); bar("M-22 -120H-10L-8 -18H-20Z");
  bar("M-56 -132H-42L-46 0H-60Z"); bar("M26 -112H40L52 0H38Z");
  b.form(b.shade(-142, -104, "#4e9a6c", "#1b4634"), "M-62 -126L-24 -146L66 -138L46 -108L-58 -112Z", x, y, 1, [INK, 5]);
  bar("M-66 -124L-86 -300L-70 -304L-50 -126Z"); bar("M-26 -140L-40 -322L-26 -324L-12 -142Z");
  bar("M-88 -304C-72 -318 -44 -332 -24 -330L-22 -290C-42 -290 -66 -278 -82 -266Z");
  bar("M-78 -224L-34 -246L-31 -222L-75 -200Z");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.wish_cell), random = randomSource(738);
  cell(b, random);
  b.glow(DESK.x, 330, 520, 380, `${light}48`);
  his(b, pen);
  dusk(pen, "15 16 26", { x: DESK.x - 30, y: 440, w: 430, h: 330 }, { top: 0.4, low: 0.44, side: 0.26, most: 0.87 });
  desk(b, pen);
  lamp(b);
  other(b);
  b.glow(LAMP.x + 26, LAMP.y + 20, 190, 130, `${light}80`);
  b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}70`));
}

export const wish_cell: Room = {
  wall,
  tints: { slab: "#8d909e", gap: "#2a2c38", lamp: light },
  // Poured in squares, painted grey, worn; the drain every cell has, and the lamp's light before the desk.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(2.6,1.9) + vec2(.3,.1), f = fwidth(at) + .001, edge = min(fract(at), 1.-fract(at)) / (f + .004);
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(gap, slab*(.86+.2*own), smoothstep(.2,1.3,min(edge.x,edge.y))) * (.09 + .15*near);
    float far = length(vec2(pos.x - 1.4, (pos.y + 2.6)*1.9)), grate = step(.25, abs(fract(far*7.) - .5));
    color = mix(color, gap*.16*(1.+2.*grate), 1. - smoothstep(.36,.4,far));
    float over = length(vec2(pos.x + ${(-DESK.x / 100).toFixed(2)}, (pos.y + 5.4)*1.3));
    color += lamp * .2 * exp(-over*over*.13);
    color += shine(pos, vec2(.01,.05)) * .1;
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 760, h: 640, at: [DESK.x, 420], color: light, lit: true, does: shines({ seen: 0.16, by: 0.025, every: 4.3 }) },
  ],
};
