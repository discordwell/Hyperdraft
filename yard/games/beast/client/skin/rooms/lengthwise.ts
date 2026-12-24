import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Escort (2026-12-24, asked for so): the block seen from its end, all of its length, and at the far end the way out
// stands open and lit. Short of it waits a trolley with two boxes on it, packed off two desks: a plant is in one, a mug on the other.

const { deep, light, signal } = ROOM_INKS.lengthwise;

/** Where all its lines go, and how wide and tall the way is here, at the picture's own wall: its left and right, its foot. */
const VP = { x: 440, y: 232 } as const, NEAR = { x0: -700, x1: 1580, top: -420, foot: FLOOR } as const;
/** A place in the passage: `u` from its left wall to its right, `v` from its ceiling to its floor, `far` 1 here and nearer 0 the further off. */
const at = (u: number, v: number, far: number): readonly [number, number] => [VP.x + (NEAR.x0 + (NEAR.x1 - NEAR.x0) * u - VP.x) * far, VP.y + (NEAR.top + (NEAR.foot - NEAR.top) * v - VP.y) * far];
/** How far off the nth cell's edge is. */
const depth = (n: number): number => 1 / (1 + 0.42 * n);
const CELLS = 11, END = depth(CELLS);

function passage(b: Brush, pen: Pen): void {
  const quad = (color: string | CanvasGradient, a: readonly [number, number], c: readonly [number, number], d: readonly [number, number], e: readonly [number, number]): void => b.shape(color, a, c, d, e);
  // Its ceiling, floor and two walls, going off into the light.
  quad(b.shade(0, VP.y, "#6d4a48", "#d9a898"), at(0, 0, 1), at(1, 0, 1), at(1, 0, END), at(0, 0, END));
  quad(b.shade(VP.y, FLOOR, "#ffe9d2", "#c98f80", "#7a4a4a"), at(0, 1, END), at(1, 1, END), at(1, 1, 1), at(0, 1, 1));
  for (const u of [0, 1] as const) {
    const ink = (...c: string[]): CanvasGradient => (u === 0 ? b.across(at(0, 0, 1)[0], at(0, 0, END)[0], ...c) : b.across(at(1, 0, END)[0], at(1, 0, 1)[0], ...[...c].reverse()));
    quad(ink("#8a6a5c", "#e0bfa4", "#fff0da"), at(u, 0, 1), at(u, 0, END), at(u, 0.52, END), at(u, 0.52, 1));
    quad(ink("#7c3f42", "#d87c70", "#ffc4ac"), at(u, 0.52, 1), at(u, 0.52, END), at(u, 1, END), at(u, 1, 1));
    quad(ink("#4a2228", "#a04a4c", "#e89a88"), at(u, 0.505, 1), at(u, 0.505, END), at(u, 0.53, END), at(u, 0.53, 1));
    // Cell after cell down it.
    for (const [part, color] of [[[0, 1], "#3a1c24"], [[0.1, 0.9], "#241016"]] as const) {
      pen.fillStyle = color;
      pen.globalAlpha = part[0] === 0 ? 0.9 : 0.85;
      pen.beginPath();
      for (let n = 0; n < CELLS - 1; n++) {
        const [near, off] = [depth(n + 0.22 + part[0] * 0.55), depth(n + 0.22 + part[1] * 0.55)], top = 0.34 + part[0] * 0.2;
        [at(u, top, near), at(u, top, off), at(u, 1, off), at(u, 1, near)].forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y)));
        pen.closePath();
      }
      pen.fill();
      pen.globalAlpha = 1;
    }
  }
  // Its lamps, one behind another along the ceiling.
  pen.fillStyle = "#fffaf0";
  pen.beginPath();
  for (let n = 0; n < CELLS - 1; n++) { [at(0.44, 0, depth(n + 0.15)), at(0.56, 0, depth(n + 0.15)), at(0.56, 0, depth(n + 0.62)), at(0.44, 0, depth(n + 0.62))].forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y))); pen.closePath(); }
  pen.fill();
  // Its far end: a wall, and in it two doors that stand open on the light.
  const [x0, y0] = at(0, 0, END), [x1, y1] = at(1, 1, END), w = 92, h = 138;
  b.rect(x0, y0, x1 - x0, y1 - y0, b.shade(y0, y1, "#e8c0a4", "#c87468"));
  b.rect(VP.x - w - 12, y1 - h - 12, 2 * w + 24, h + 12, "#5c2a30");
  b.rect(VP.x - w, y1 - h, 2 * w, h, "#fffdf6");
  for (const s of [-1, 1]) {
    b.shape(b.across(VP.x + s * w, VP.x + s * (w + 64), "#fff0d4", "#c98270"), [VP.x + s * w, y1 - h], [VP.x + s * (w + 62), y1 - h - 14], [VP.x + s * (w + 62), y1 + 20], [VP.x + s * w, y1]);
    b.shape("#7a3c3c", [VP.x + s * (w + 16), y1 - h + 18], [VP.x + s * (w + 46), y1 - h + 10], [VP.x + s * (w + 46), y1 - h + 62], [VP.x + s * (w + 16), y1 - h + 62]);
    b.stroke("#7a3c3c", 6, [VP.x + s * (w + 8), y1 - 52], [VP.x + s * (w + 54), y1 - 50]);
  }
  // The green lamp over a way out.
  b.round(VP.x - 40, y1 - h - 44, 80, 27, 4, "#2fae74");
  b.stroke("#f2fff6", 5, [VP.x - 22, y1 - h - 30.5], [VP.x + 20, y1 - h - 30.5], [VP.x + 9, y1 - h - 38]);
  b.stroke("#f2fff6", 5, [VP.x + 20, y1 - h - 30.5], [VP.x + 9, y1 - h - 23]);
}

/** The trolley, by the middle of its foot. */
const TROLLEY = { x: 6, y: 536 } as const;
/** A box, open, by its left foot: its front, its side away from the light, two flaps. */
function box(b: Brush, x: number, w: number, h: number): void {
  b.shape("#5c3524", [x + 8, -h], [x + w - 8, -h], [x + w - 16, -h - 16], [x + 16, -h - 16]);
  b.rect(x, -h, w, h, b.across(x, x + w, "#a86a3c", "#dc9f5e", "#f0bd7c"));
  b.shape("#c98a50", [x, -h], [x + w, -h], [x + w + 20, -h + 26], [x + 12, -h + 28]);
  b.rect(x + w / 2 - 11, -h + 28, 22, h - 28, "#f2d6a4");
  b.rect(x, -7, w, 7, "#7a4a2c");
  b.round(x + 16, -h * 0.46, 26, 12, 6, "#5c3524");
}
function trolley(b: Brush, pen: Pen): void {
  b.oval(6, 2, 212, 13, "#1c0c10c0");
  // Its handle, its deck, its wheels.
  b.stroke("#2c4a56", 13, [-184, -44], [-206, -206], [-190, -222]);
  b.stroke("#7fb4bc", 5, [-187, -44], [-209, -206]);
  for (const x of [-150, 148]) { b.rect(x - 9, -32, 18, 16, "#2c3a42"); b.oval(x, -13, 16, 16, "#1c1a22"); b.oval(x, -13, 6, 6, "#a9c4c8"); }
  b.round(-196, -52, 392, 20, 6, b.shade(-52, -32, "#8cc0c6", "#3a6470", "#22404c"));
  b.rect(-190, -51, 380, 4, "#d9f4f2");
  placed(pen, -178, -52, 0, 1, () => { box(b, 0, 172, 118); b.form("#8a4632", "M-34 -14H34L30 6H-30Z", 86, -122, 1); });
  placed(pen, 12, -52, 0, 1, () => box(b, 0, 160, 100));
  // The mug, on the lid of papers; a ruler and a sheet beside it.
  b.shape("#fff6e4", [30, -168], [150, -176], [158, -160], [22, -152]);
  b.form(b.across(-30, 30, "#ffffff", "#e8eef4", "#9fb0c4"), "M-26 -56H26V-8C26 0 18 4 0 4C-18 4 -26 0 -26 -8Z", 78, -170, 1);
  b.form("#0000", "M26 -46C52 -50 52 -14 26 -16", 78, -170, 1, ["#c4d0dc", 9]);
  b.oval(78, -226, 26, 6, "#5a3428");
  b.rect(52, -206, 52, 10, "#d8483c");
}
/** The plant's leaves, up out of its pot at 0,0. */
function leaves(b: Brush): void {
  for (const [a, long, c, d] of [[-1.05, 92, "#2f7a52", "#1c4c38"], [1.0, 96, "#2f7a52", "#1c4c38"], [-0.55, 122, "#4aa066", "#2a6a4a"], [0.5, 118, "#4aa066", "#2a6a4a"], [-0.04, 136, "#7fd08a", "#3a8a5a"]] as const) {
    const x = Math.sin(a) * long, y = -Math.cos(a) * long, nx = Math.cos(a) * 21, ny = Math.sin(a) * 21, bend = 16 * Math.sign(a);
    b.form(b.across(Math.min(0, x), Math.max(12, x), x < 0 ? c : d, x < 0 ? d : c), `M0 0Q${x * 0.5 - nx} ${y * 0.55 - ny} ${x + bend} ${y + 14}Q${x * 0.5 + nx} ${y * 0.55 + ny} 0 0Z`, 0, 0, 1);
    b.form("#0000", `M0 -4Q${x * 0.5} ${y * 0.55} ${x * 0.9 + bend * 0.8} ${y * 0.9 + 10}`, 0, 0, 1, ["#c4f0b8a0", 2.5]);
  }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.lengthwise), random = randomSource(59);
  // The wall the way opens in: the same cream over the same salmon, a skirting, nothing on it.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#b89a88", "#a88474"));
  b.rect(-1920, 322, 3840, FLOOR - 322, b.shade(322, FLOOR, "#b4655c", "#8a464a"));
  b.rect(-1920, 312, 3840, 18, b.shade(312, 330, "#e8a08c", "#5c2a30"));
  b.rect(-1920, 676, 3840, 32, "#5c2a30");
  for (let k = 0; k < 50; k++) { const x = -1900 + random() * 3800, y = 20 + random() * 620; b.oval(x, y, 8 + random() * 34, 3 + random() * 12, random() > 0.5 ? "#5c2a3018" : "#ffe9d21c"); }
  // Trolley scars at the height of a trolley.
  for (let k = 0; k < 24; k++) { const x = NEAR.x1 + 60 + random() * 1700, y = 520 + random() * 60; b.stroke("#e8a08c60", 3, [x, y], [x + 40 + random() * 160, y + (random() - 0.5) * 10]); }
  pen.save();
  pen.beginPath();
  pen.rect(NEAR.x0, 0, NEAR.x1 - NEAR.x0, FLOOR);
  pen.clip();
  passage(b, pen);
  pen.restore();
  for (const x of [NEAR.x0 - 30, NEAR.x1]) b.rect(x, 0, 30, FLOOR, b.across(x, x + 30, "#7a4a44", "#4a2a2c", "#2c161a"));
  // Only its far end is lit: near us it is as dark as the rest, for heads and numbers stand there.
  dusk(pen, "33 17 22", [{ x: VP.x, y: VP.y + 20, w: 400, h: 190 }, { x: TROLLEY.x, y: 430, w: 330, h: 200, full: 0.85 }], { top: 0.6, low: 0.26, side: 0.12, most: 0.88 });
  b.glow(VP.x, VP.y, 460, 260, `${signal}38`);
  b.glow(VP.x, VP.y, 170, 120, `${light}70`);
  b.glow(TROLLEY.x, TROLLEY.y - 120, 330, 240, `${signal}34`);
  placed(pen, TROLLEY.x, TROLLEY.y, 0, 1, () => trolley(b, pen));
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}68`));
}

export const lengthwise: Room = {
  wall,
  tints: { lino: "#8f625c", dark: "#1c0f14", lamp: "#ffdcc0" },
  // The same lino, and the light that comes down the passage on it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = lino * (.06 + .13*near);
    color *= .91 + .11*sin(pos.x*1.9+sin(pos.y*1.4))*sin(pos.y*1.6);
    color = mix(color, dark*.4, .6*line(fract(pos.x/3.4+.4)-.5,.003));
    float down = pos.y + 6., spread = 1. + .11*down;
    float across = (pos.x + ${(-VP.x / 100).toFixed(2)}) / spread, way = (1. - smoothstep(4.6,8.,abs(across))) * exp(-.25*down);
    color += lamp * way * .09;
    color += shine(pos, vec2(.006,.04)) * (.12 + .14*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 840, h: 520, at: [VP.x, VP.y], color: light, lit: true, does: shines({ seen: 0.16, by: 0.015, every: 4.7 }) },
    // The air comes in there, and the plant nods in it.
    { w: 280, h: 160, at: [TROLLEY.x - 92, TROLLEY.y - 184], hold: [140, 152], does: swing({ by: 0.05, every: 4.6 }), paint(pen) { pen.translate(140, 152); leaves(brush(pen, ROOM_INKS.lengthwise)); } },
  ],
};
