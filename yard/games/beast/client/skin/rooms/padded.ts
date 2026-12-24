import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import type { Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// The padded cell (2026-12-23): cream felt in buttoned pads from wall to wall, and a large hand that presses out of it from
// behind. It taps, very softly: it wants to know if the cell's taken.

const { deep, steel, light } = ROOM_INKS.padded;

/** A pad is a lozenge so wide and so high; a button holds it at each corner. */
const PAD = { w: 212, h: 188 } as const;
/** Where the hand presses, its palm's middle, and the box a patch lays over it. */
const HAND = { x: -420, y: 392 } as const;
const PRESS = { x: HAND.x - 330, y: HAND.y - 390, w: 660, h: 640 } as const;

function button(pen: Pen, x: number, y: number): void {
  const g = pen.createRadialGradient(x, y, 3, x, y, 34);
  g.addColorStop(0, "#6d4e30");
  g.addColorStop(0.45, "#8c693fb0");
  g.addColorStop(1, "#a9875a00");
  pen.fillStyle = g;
  pen.fillRect(x - 34, y - 34, 68, 68);
  const b = pen.createRadialGradient(x - 4, y - 5, 1, x, y, 13);
  b.addColorStop(0, "#fbe9c4");
  b.addColorStop(0.6, "#c39d68");
  b.addColorStop(1, "#7a5836");
  pen.fillStyle = b;
  pen.beginPath();
  pen.arc(x, y, 12, 0, TAU);
  pen.fill();
}

/** The hand behind the felt: each finger's three points from the palm's middle, and how thick it is there. */
const FINGERS = [[-84, 60, -168, 6, -244, -58, 38], [-66, -34, -112, -160, -140, -262, 36], [-8, -54, -14, -200, -20, -318, 38], [52, -42, 92, -170, 120, -272, 36], [92, 4, 166, -92, 218, -170, 33]] as const;
const far = (x: number, y: number, ax: number, ay: number, bx: number, by: number): number => {
  const dx = bx - ax, dy = by - ay, u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - u * dx, y - ay - u * dy);
};
const swell = (d: number, r: number, high: number): number => { const u = Math.max(0, 1 - (d / r) ** 2); return high * u * Math.sqrt(u); };
/** The parts of the hand, each with the box it lifts the felt in, and how far it does there. */
const PARTS = [
  ...FINGERS.map(([ax, ay, bx, by, cx, cy, r]) => ({ x0: Math.min(ax, bx, cx) - r * 1.55, x1: Math.max(ax, bx, cx) + r * 1.55, y0: Math.min(ay, by, cy) - r * 1.55, y1: Math.max(ay, by, cy) + r * 1.55, lifts: (x: number, y: number) => swell(Math.min(far(x, y, ax, ay, bx, by), far(x, y, bx, by, cx, cy)), r * 1.55, r * 1.45) })),
  { x0: -158, x1: 158, y0: -121, y1: 189, lifts: (x: number, y: number) => swell(Math.hypot(x, (y - 34) * 1.02), 158, 74) },
  { x0: -138, x1: 138, y0: -119, y1: 51, lifts: (x: number, y: number) => swell(Math.hypot(x * 0.8, (y + 34) * 1.3), 110, 50) },
];
/** How far the felt stands out at a point, from the palm's middle: over the palm and each finger, and slack between them. */
function stands(x: number, y: number): number {
  let sum = 0;
  for (const p of PARTS) sum += x < p.x0 || x > p.x1 || y < p.y0 || y > p.y1 ? 1 : Math.exp(p.lifts(x, y) / 9);
  return sum === PARTS.length ? 0 : 9 * Math.log(sum / PARTS.length);
}
/** Where a point of the wall lies on the felt: what stands out comes nearer, up towards the lamp. */
const lies = (x: number, y: number): readonly [number, number] => { const h = Math.max(0, stands(x - HAND.x, y - HAND.y)); return [x + 0.0016 * h * (x - HAND.x), y - 0.5 * h]; };
/** One pad about its middle: full towards the light, and falling away to its seams. */
function pad(pen: Pen, x: number, y: number, tone: number): void {
  const { w, h } = PAD, at = (u: number, v: number): string => lies(x + u * w, y + v * h).map((n) => n.toFixed(1)).join(" ");
  const path = new Path2D(`M${at(0, -0.5)}Q${at(0.2, -0.2)} ${at(0.5, 0)}Q${at(0.2, 0.2)} ${at(0, 0.5)}Q${at(-0.2, 0.2)} ${at(-0.5, 0)}Q${at(-0.2, -0.2)} ${at(0, -0.5)}Z`);
  const g = pen.createRadialGradient(x - w * 0.08, y - h * 0.17, 4, x, y, w * 0.52);
  for (const [at, c] of [[0, "#f8e8c4"], [0.34, "#e6cd9c"], [0.7, "#c4a26c"], [1, "#94713f"]] as const) g.addColorStop(at, c);
  pen.fillStyle = g;
  pen.fill(path);
  pen.fillStyle = tone > 0 ? `rgb(255 246 220 / ${tone})` : `rgb(120 84 48 / ${-tone})`;
  pen.fill(path);
}

/** How strong the light on the felt is over the hand, and below nothing the shade, every `EVERY` px across and `STEP` down. Regression (measured 2026-12-23): it was told twice, for the wall and for the hand that taps, and the room's first picture took two and a half times as long as the others'. */
const STEP = 3, EVERY = 6;
let lights: readonly number[] | null = null;
function lightOn(): readonly number[] {
  const out: number[] = [], reach = PRESS.w / 2 - 6;
  for (let y = 0; y < PRESS.h; y += STEP) for (let x = 0; x <= PRESS.w; x += EVERY) {
    const u = PRESS.x + x - HAND.x, v = PRESS.y + y - HAND.y, h = stands(u, v);
    const lit = (-0.5 * (h - stands(u + 5, v)) * -1 - 0.86 * (stands(u, v + 5) - h)) / 5 * -1;
    const under = Math.max(0, stands(u - 16, v - 26) - h) / 46, edge = Math.min(1, Math.max(0, (reach - Math.abs(u)) / 40), Math.max(0, y / 30), Math.max(0, (PRESS.h - y) / 40));
    out.push(edge * (0.95 * lit + 0.0025 * h - 1.2 * under));
  }
  return out;
}

/** The light and the shade that lie on the felt for it, over what is painted there: a strip at a time, `deep` as strong. */
function pressed(pen: Pen, deep: number): void {
  const lit = (lights ??= lightOn());
  let k = 0;
  for (let y = 0; y < PRESS.h; y += STEP) {
    const strip = pen.createLinearGradient(PRESS.x, 0, PRESS.x + PRESS.w, 0);
    for (let x = 0; x <= PRESS.w; x += EVERY) {
      const at = deep * lit[k++]!;
      strip.addColorStop(x / PRESS.w, at > 0 ? `rgb(255 250 230 / ${Math.min(0.85, at).toFixed(3)})` : `rgb(82 50 22 / ${Math.min(0.8, -at).toFixed(3)})`);
    }
    pen.fillStyle = strip;
    pen.fillRect(PRESS.x, PRESS.y + y, PRESS.w, STEP);
  }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.padded), random = randomSource(9), { w, h } = PAD;
  b.rect(-1920, 0, 3840, 1080, "#8a6940");
  for (let row = -1; row < 9; row++) for (let k = -10; k <= 10; k++) pad(pen, k * w + (Math.abs(row) % 2) * w / 2, row * h / 2 + 40, (random() - 0.55) * 0.22);
  for (let row = -1; row < 9; row++) for (let k = -10; k <= 10; k++) button(pen, ...lies(k * w + (Math.abs(row) % 2) * w / 2 + w / 2, row * h / 2 + 40));
  // Where it came out: a seam gone, the stuffing hanging out of it, and nothing to be seen behind.
  const gap = new Path2D("M640 92C700 150 690 220 742 268C770 300 772 344 752 372C716 340 700 300 672 266C632 214 624 150 640 92Z");
  b.within(new Path2D("M600 60H830V420H600Z"), () => {
    pen.lineJoin = "round";
    for (const [width, color] of [[54, "#8a65382e"], [34, "#8a653852"], [13, "#e9d5a8"]] as const) { pen.strokeStyle = color; pen.lineWidth = width; pen.stroke(gap); }
  });
  pen.fillStyle = "#2a1a12";
  pen.fill(gap);
  for (let k = 0; k < 46; k++) {
    const u = random() ** 0.7, x = 652 + 104 * u + (random() - 0.5) * 34, y = 190 + 190 * u + (random() - 0.5) * 26, r = 7 + random() * 15;
    const g = pen.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r);
    g.addColorStop(0, "#fff9e8");
    g.addColorStop(0.7, "#e2d0a6e0");
    g.addColorStop(1, "#c2a97a00");
    pen.fillStyle = g;
    pen.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // One lamp, let into the ceiling, over all of it; the foot of the wall and its corners stand in shade.
  b.glow(-150, -80, 1650, 470, `${light}38`);
  pressed(pen, 0.95);
  dusk(pen, "26 14 7", { x: HAND.x, y: 230, w: 450, h: 330 }, { top: 0.14, low: 0.6, side: 0.3, most: 0.82 });
  b.rect(-1920, 676, 3840, 40, b.shade(676, 716, `${steel}00`, "#3d2816a0"));
}

export const padded: Room = {
  wall,
  tints: { felt: "#a5814f", seam: "#4b3119", lamp: "#ffe7b4" },
  // Mats, laid square and buttoned: soft, so nothing is seen in them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(2.1,1.45) + vec2(.5,.2), cell = fract(at) - .5;
    vec2 edge = .5 - abs(cell), f = fwidth(at);
    float full = pow(clamp(16.*edge.x*edge.y,0.,1.),.42);
    float lit = dot(normalize(vec3(cell*vec2(1.,-1.6)*(1.1-full),.55)), normalize(vec3(-.35,.5,.8)));
    vec3 color = mix(seam, felt, full) * (.34+.72*lit);
    color = mix(color, seam*.5, .7*(1.-smoothstep(0.,1.6,min(edge.x/f.x,edge.y/f.y))));
    float over = length(vec2(pos.x+4.2,(pos.y+3.6)*1.5));
    color *= .15 + .3*exp(-over*over*.03);
    color += shine(pos, vec2(.05,.12)) * .05;
    return color * (.96+.08*grit) * (1. - .62*smoothstep(-.8,2.,pos.y));
  }`,
  lives({ patch, picture }) {
    const press = patch(PRESS, 1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(PRESS.w, PRESS.h, (pen) => { pen.translate(-PRESS.x, -PRESS.y); pressed(pen, 0.8); }) }));
    // Two taps, a wait, and one more: it leans in for each.
    const taps = [0.6, 1.15, 3.1], every = 7;
    return (time) => {
      const t = time % every, tap = Math.max(...taps.map((at) => (t < at ? 0 : Math.exp(-(t - at) * 5) * Math.min(1, (t - at) * 14))));
      press.material.opacity = 0.25 + 0.6 * tap;
      press.scale.setScalar((PRESS.w / 100) * (1 + 0.025 * tap));
    };
  },
};
