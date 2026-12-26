import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// Off Its Hinges (2026-12-24): where he keeps what he has shut, cage by cage in the cold, his mark on every lock; and not one of them
// has a door any more. The hinges stand there empty, each lock is still locked, with its bolt out into nothing, and as long as it
// was it went along the floor. In the one that was the last to lose its door the lamp is still swinging.

const { deep, light, signal } = ROOM_INKS.burned;

/** The cages: how far apart, their top and foot, and between two bars. */
const EVERY = 392, TOP = 58, FOOT = 676, BAR = 38;
/** The one whose lamp is lit: its middle, how high its light is. */
const OPEN = { x: -512, y: 372 } as const;
/** The doorway in a cage's front, from its middle: its two posts and its lintel. */
const WAY = { from: -150, to: 86, top: 132 } as const;
/** Where the lamp hangs from, and how long its cord is. */
const LAMP = { x: OPEN.x - 34, y: TOP + 14, cord: 150 } as const;
const PINK = "#e23aae", PINK_LIT = "#f8aade";

/** A bar's steel, `w` wide across at `x`. */
const steel = (b: Brush, x: number, w: number): CanvasGradient => b.across(x - w / 2, x + w / 2, "#33506b", "#a9c6dc", "#5d7f9c", "#1b2f45");

/** An empty hinge on the post at `x`: its leaf, its two knuckles with the gap the door's had between them, and the pin that stands up out of it. */
function hinge(b: Brush, x: number, y: number, bent: number): void {
  b.round(x - 26, y - 4, 24, 60, 4, "#060b14a0");
  b.round(x - 28, y - 8, 24, 60, 4, b.shade(y - 8, y + 52, "#c4d7e4", "#6d8ca4"));
  for (const d of [4, 38]) b.oval(x - 16, y + d, 3.4, 3.4, "#24384c");
  b.stroke("#1b2f45", 9, [x + 6, y + 46], [x + 6 + bent, y - 24]);
  b.stroke("#dbe9f2", 4, [x + 5, y + 46], [x + 5 + bent, y - 24]);
  for (const d of [-6, 34]) { b.round(x - 6, y + d, 24, 17, 5, "#1b2f45"); b.round(x - 4, y + d + 2, 20, 12, 4, b.across(x - 4, x + 16, "#7f9fb8", "#d9e8f2", "#48647e")); }
}

/** One cage. `lit`, it is the one with the lamp. */
function cage(b: Brush, pen: Pen, x: number, lit: boolean, random: () => number): void {
  const left = x - EVERY / 2 + 14, w = EVERY - 28, [from, to] = [x + WAY.from, x + WAY.to];
  // The dark in it, straw on its floor.
  b.rect(left, TOP, w, FOOT - TOP, lit ? b.shade(TOP, FOOT, "#1c2a38", "#31465a", "#54708a") : b.shade(TOP, FOOT, "#060b14", "#0b1624", "#101f30"));
  // Its back wall by the lamp: courses of block, and a bed that folds up on two chains.
  if (lit) {
    pen.strokeStyle = "#0d182466"; pen.lineWidth = 4; pen.beginPath();
    for (let y = TOP + 60, k = 0; y < FOOT - 60; y += 62, k++) { pen.moveTo(left, y); pen.lineTo(left + w, y); for (let at = left + (k % 2) * 60 + 30; at < left + w; at += 120) { pen.moveTo(at, y); pen.lineTo(at, y + 62); } }
    pen.stroke();
    for (const at of [from + 44, from + 196]) b.stroke("#0d1824", 5, [at, 452], [at + 12, 520]);
    b.round(from + 26, 516, 196, 20, 5, "#142433"); b.round(from + 26, 510, 196, 15, 5, "#8fb0c8"); b.round(from + 34, 492, 66, 22, 9, "#dfeaf0");
  }
  pen.strokeStyle = lit ? "#a08a58" : "#34455a";
  pen.lineWidth = 4;
  pen.beginPath();
  for (let k = 0; k < 34; k++) { const at = left + 14 + random() * (w - 60), y = FOOT - 8 - random() * 34; pen.moveTo(at, y); pen.lineTo(at + 14 + random() * 34, y + (random() - 0.5) * 22); }
  pen.stroke();
  for (let k = 1; k * BAR < w; k++) {
    const at = left + k * BAR + (w % BAR) / 2 - BAR / 2;
    if (at < from - 6 || at > to + 6) b.rect(at - 7, TOP, 14, FOOT - TOP, steel(b, at, 14));
    else b.rect(at - 7, TOP, 14, WAY.top - TOP, steel(b, at, 14));
  }
  // The frame round all of it, and the door's own: two posts and a lintel, and nothing in them.
  for (const [y, h] of [[TOP - 16, 30], [FOOT - 12, 28]] as const) b.rect(left - 14, y, w + 28, h, b.shade(y, y + h, "#9dbbd2", "#4d6c88", "#1d3148"));
  for (const at of [left - 14, left + w - 10]) b.rect(at, TOP - 16, 24, FOOT - TOP + 32, b.across(at, at + 24, "#7f9fb8", "#c0d6e6", "#48647e", "#16283c"));
  b.rect(from - 24, WAY.top - 14, to - from + 48, 26, b.shade(WAY.top - 14, WAY.top + 12, "#b9d0e0", "#5d7f9c", "#1d3148"));
  for (const at of [from - 24, to]) b.rect(at, WAY.top - 14, 24, FOOT - WAY.top + 14, b.across(at, at + 24, "#7f9fb8", "#c8dcea", "#506e88", "#16283c"));
  for (const [k, y] of [198, 372, 560].entries()) hinge(b, from, y, lit ? [9, -4, 14][k]! : 3 * (random() - 0.5));
  // The lock on the other post, his mark on it, and its bolt out into the doorway.
  const lock = to + 6, y = 404;
  b.rect(to - 30, y + 34, 40, 17, "#0a1420"); b.rect(to - 28, y + 35, 38, 12, b.shade(y + 35, y + 47, "#e3eef5", "#7d9bb2"));
  b.round(lock + 4, y + 6, 62, 84, 7, "#060b14a0");
  b.round(lock, y, 62, 84, 7, b.shade(y, y + 84, "#b7cddd", "#5b7b95"));
  for (const [color, width] of [[PINK, 6], [PINK_LIT, 1.8]] as const) {
    for (let k = 0; k < 4; k++) b.stroke(color, width, [lock + 14 + k * 10, y + 16], [lock + 12 + k * 10, y + 66]);
    b.stroke(color, width, [lock + 6, y + 54], [lock + 56, y + 28]);
  }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.burned), random = randomSource(13);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#12202f", "#1c2f44", "#0d1824"));
  for (let k = -4; k <= 6; k++) { const x = OPEN.x + k * EVERY; if (x > -2150 && x < 2150) cage(b, pen, x, k === 0, random); }
  // Pipes over all of them, white with cold.
  b.rect(-1920, 0, 3840, 34, b.shade(0, 34, "#d3e4ef", "#7d9bb2", "#2c4359"));
  for (let x = -1880; x < 1920; x += 196) b.rect(x, 0, 14, 38, "#1f3447");
  dusk(pen, "8 14 25", { x: OPEN.x, y: OPEN.y - 20, w: 420, h: 380 }, { top: 0.36, low: 0.48, side: 0.26, most: 0.8 });
  b.glow(OPEN.x, OPEN.y - 90, 330, 330, `${signal}38`);
  b.glow(OPEN.x, FOOT + 10, 320, 80, `${light}40`);
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}70`));
}

/** The lamp on its cord, and it swings. */
const LAMP_ON_ITS_CORD: Part = {
  w: 90, h: LAMP.cord + 70, at: [LAMP.x, LAMP.y + (LAMP.cord + 70) / 2], hold: [45, 0], does: swing({ by: 0.1, every: 3.4 }),
  paint(pen) {
    const b = brush(pen, ROOM_INKS.burned);
    b.stroke("#0a121d", 5, [45, 0], [45, LAMP.cord]);
    b.form("#3f5a70", "M-9 -14H9L14 0C30 6 38 20 40 32H-40C-38 20 -30 6 -14 0Z", 45, LAMP.cord, 1, ["#0a121d", 4]);
    b.form("#fffbe0", "M-15 32C-15 46 -8 54 0 54C8 54 15 46 15 32Z", 45, LAMP.cord, 1, [light, 3]);
  },
};

export const burned: Room = {
  wall,
  tints: { slab: "#4f6377", gap: "#0a121d", lamp: "#ffe6ac" },
  // Cast concrete, drained toward a long grate; frost on it, and wet under the lamp.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(3.92,2.6) + vec2(.31,.2);
    float seam = min(line(fract(at.x)-.5,.006) + line(fract(at.y)-.5,.008), 1.);
    float blot = sin(pos.x*1.7+sin(pos.y*2.3))*sin(pos.y*1.9+sin(pos.x*1.1));
    vec3 color = mix(slab*(.86+.14*blot), gap, .8*seam) * (.08 + .16*near);
    float over = length(vec2(pos.x + ${(-OPEN.x / 100).toFixed(2)}, (pos.y + 5.1)*1.25)), wet = exp(-over*over*.09);
    color += shine(pos + .01*blot, vec2(.006,.035)) * (.09 + .45*wet);
    color += lamp * wet * (.12 + .01*sin(clock*1.85));
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 660, h: 640, at: [OPEN.x, OPEN.y - 60], color: signal, lit: true, does: shines({ seen: 0.2, by: 0.045, every: 3.4 }) },
    LAMP_ON_ITS_CORD,
  ],
};
