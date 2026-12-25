import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { breath, light as shines, orbit, swing, twitch, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// The Quiet Room (2026-12-23): foam as thick as an arm on every wall, so that no sound comes back from it. On the shelf is
// what they have fed the thing in it, one noise after another, and each has a bite out of it. The gramophone is tonight's:
// its record goes round, and one hears nothing.

const { deep, light, signal } = ROOM_INKS.quiet;

/** The shelf, under the counters and over the heads; and what stands on it, by its middle: the gramophone is the lit one. */
const SHELF = 560, HORN = 942, BELL = 372, TRUMPET = -500;
/** How long the record takes to go round once; the box the horn is painted in, on the wall. */
const GOES = 1.85, MOUTH = { x: HORN - 170, y: 74, w: 280, h: 310 } as const;
/** How far under its painting the horn hangs, and its light with it: at 0 a phone's menu and health lay over its rim (seen, 2026-12-24). */
const LOW = 90;
/** A block of foam, and the ridges on it. */
const FOAM = { w: 132, h: 118, ridges: 3 } as const;

/** The foam: blocks of ridges, one upright and the next lying, each ridge with a side to the light and one away. */
function foam(b: Brush, pen: Pen): void {
  b.rect(-1920, 0, 3840, 1080, "#7a5638");
  const faces: readonly (readonly [string, (x: number, y: number, k: number) => void])[] = [
    ["#e0b45c", (x, y, k) => quad(x + k, y + 4, x + k + 22, y + 4, x + k + 22, y + FOAM.h - 4, x + k, y + FOAM.h - 4, false)],
    ["#8a5d3a", (x, y, k) => quad(x + k + 22, y + 4, x + k + 43, y + 4, x + k + 43, y + FOAM.h - 4, x + k + 22, y + FOAM.h - 4, false)],
    ["#f0cb78", (x, y, k) => quad(x + 1, y + k * 0.86 + 3, x + FOAM.w - 3, y + k * 0.86 + 3, x + FOAM.w - 3, y + k * 0.86 + 21, x + 1, y + k * 0.86 + 21, true)],
    ["#74492f", (x, y, k) => quad(x + 1, y + k * 0.86 + 21, x + FOAM.w - 3, y + k * 0.86 + 21, x + FOAM.w - 3, y + k * 0.86 + 39, x + 1, y + k * 0.86 + 39, true)],
  ];
  let lying = false;
  const quad = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number, of: boolean): void => { if (of === lying) { pen.moveTo(ax, ay); pen.lineTo(bx, by); pen.lineTo(cx, cy); pen.lineTo(dx, dy); pen.closePath(); } };
  for (const [color, face] of faces) {
    pen.fillStyle = color;
    pen.beginPath();
    for (let row = 0, y = -4; y < FLOOR; row++, y += FOAM.h) for (let x = -1980, k = 0; x < 1920; x += FOAM.w, k++) { lying = (row + k) % 2 === 1; for (let n = 0; n < FOAM.ridges; n++) face(x, y, n * 44); }
    pen.fill();
  }
  // The gaps between the blocks.
  pen.fillStyle = "#3a2436c0";
  pen.beginPath();
  for (let y = -4; y < FLOOR; y += FOAM.h) pen.rect(-1920, y - 4, 3840, 7);
  for (let x = -1980; x < 1920; x += FOAM.w) pen.rect(x - 3, 0, 5, FLOOR);
  pen.fill();
}

type Bite = { readonly x: number; readonly y: number; readonly r: number; readonly teeth: number };
/** An outline with a bite out of it: its points one after another, and along the bite the marks of the teeth, one hollow to each. */
function bitten(points: readonly (readonly [number, number])[], bite: Bite): string {
  const out = (p: readonly [number, number]): boolean => Math.hypot(p[0] - bite.x, p[1] - bite.y) > bite.r;
  const n = points.length, first = points.findIndex((p, k) => out(p) && !out(points[(k + n - 1) % n]!));
  const kept = Array.from({ length: n }, (_, k) => points[(first + k) % n]!).filter(out), from = kept[kept.length - 1]!, to = kept[0]!;
  let a = Math.atan2(from[1] - bite.y, from[0] - bite.x), z = Math.atan2(to[1] - bite.y, to[0] - bite.x);
  // Round by the side that lies in the thing.
  const middle = (points.reduce((s, p) => s + p[0], 0) / n - bite.x), height = points.reduce((s, p) => s + p[1], 0) / n - bite.y, inward = Math.atan2(height, middle);
  const turn = (v: number): number => ((v % TAU) + TAU) % TAU;
  const ahead = turn(z - a), way = turn(inward - a) < ahead ? ahead : ahead - TAU;
  const steps = bite.teeth * 7, teeth = Array.from({ length: steps + 1 }, (_, k) => { const u = k / steps, t = a + way * u, r = bite.r + bite.r * 0.2 * Math.abs(Math.sin(u * Math.PI * bite.teeth)); return [bite.x + Math.cos(t) * r, bite.y + Math.sin(t) * r] as const; });
  return `M${[...kept, ...teeth].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
}
/** Points round an oval that leans by `a`; `petals`: how deep its edge goes in and out. */
const oval = (x: number, y: number, rx: number, ry: number, a: number, petals = 0): readonly (readonly [number, number])[] => Array.from({ length: 96 }, (_, k) => { const t = (k / 96) * TAU, r = 1 + petals * Math.cos(t * 8), u = Math.cos(t) * rx * r, v = Math.sin(t) * ry * r; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)] as const; });

/** The gramophone: a box, a record, and a horn like a flower, which has been bitten from above. */
const BITE: Bite = { x: HORN - 44, y: 112, r: 62, teeth: 5 };
function gramophone(b: Brush, pen: Pen): void {
  const x = HORN, y = SHELF;
  b.oval(x + 26, y, 128, 10, "#24142490");
  b.shape(b.shade(y - 78, y, "#c9604a", "#8f3a36", "#5a2230"), [x - 70, y - 74], [x + 122, y - 74], [x + 130, y], [x - 78, y]);
  b.rect(x - 84, y - 14, 220, 14, "#5a2230");
  b.rect(x - 78, y - 82, 208, 12, "#e58a68");
  b.oval(x + 26, y - 88, 84, 15, "#1c1420");
  // The crank; the neck comes up behind and bows over into the horn.
  b.stroke("#ffe6a8", 7, [x + 126, y - 38], [x + 152, y - 38], [x + 152, y - 12]);
  pen.lineCap = "round";
  for (const [color, width] of [["#174a4c", 34], ["#3fa79c", 25], ["#8fe0cc", 7]] as const) { pen.strokeStyle = color; pen.lineWidth = width; pen.beginPath(); pen.moveTo(x + 116, y - 82); pen.bezierCurveTo(x + 146, y - 104, x + 132, y - 122, x + 66, y - 208 + LOW); pen.stroke(); }
}
/** The horn: its outside, then its mouth, both by the same bite. */
function horn(b: Brush, pen: Pen): void {
  const x = HORN, y = SHELF;
  const mouth = oval(x - 34, 196, 116, 104, -0.24, 0.045);
  b.form("#174a4c", `M${x + 84} ${y - 232}C${x + 60} ${y - 262} ${x + 58} 128 ${x + 40} 104L${x - 20} 298C${x + 26} 286 ${x + 44} 262 ${x + 78} ${y - 186}Z`, 0, 0, 1);
  b.form(b.across(x - 20, x + 90, "#3fa79c", "#2a7f7a"), `M${x + 80} ${y - 226}C${x + 56} ${y - 256} ${x + 54} 136 ${x + 34} 112L${x - 20} 290C${x + 24} 280 ${x + 42} 256 ${x + 74} ${y - 192}Z`, 0, 0, 1);
  b.form("#174a4c", bitten(mouth.map(([u, v]) => [u + 3, v + 5] as const), BITE), 0, 0, 1);
  b.form("#ffe6a8", bitten(mouth, BITE), 0, 0, 1);
  const inner = pen.createRadialGradient(x - 4, 206, 8, x - 34, 196, 118);
  for (const [at, color] of [[0, "#0c2a30"], [0.16, "#1d5f62"], [0.55, "#57c4b4"], [1, "#c9fbe6"]] as const) inner.addColorStop(at, color);
  b.form(inner, bitten(oval(x - 34, 196, 106, 95, -0.24, 0.045), { ...BITE, r: BITE.r + 7 }), 0, 0, 1);
  for (let k = 0; k < 8; k++) { const t = -0.24 + (k + 0.5) * (TAU / 8), far = [x - 34 + Math.cos(t) * 92, 196 + Math.sin(t) * 84] as const; if (Math.hypot(far[0] - BITE.x, far[1] - BITE.y) > BITE.r + 26) b.stroke("#1d5f6260", 4, [x - 6 + Math.cos(t) * 22, 205 + Math.sin(t) * 20], far); }
}

/** A bell for the hand: half its mouth is gone. And a trumpet, of which there is not much. */
function bell(b: Brush): void {
  const x = BELL, y = SHELF, half = (v: number): number => 26 + 64 * v ** 1.7;
  const side = Array.from({ length: 24 }, (_, k) => k / 23), body = [...side.map((v) => [x - half(v), y - 168 + v * 160] as const), ...[...side].reverse().map((v) => [x + half(v), y - 168 + v * 160] as const)];
  b.oval(x - 10, y, 84, 8, "#24142490");
  b.form(b.across(x - 90, x + 90, "#6f7aa6", "#eaf2ff", "#aab6d8", "#5a6490"), bitten(body, { x: x + 92, y: y - 92, r: 56, teeth: 4 }), 0, 0, 1);
  b.oval(x, y - 8, 90, 9, "#48507a");
  b.oval(x - 30, y - 14, 15, 13, "#5a2230");
  b.round(x - 15, y - 262, 30, 92, 12, b.across(x - 15, x + 15, "#7a3a34", "#c9705a", "#5a2230"));
  b.rect(x - 24, y - 182, 48, 14, "#cdd8f2");
}
function trumpet(b: Brush, pen: Pen): void {
  const x = TRUMPET, y = SHELF - 60;
  b.oval(x, SHELF, 150, 8, "#24142490");
  for (const dx of [-60, 40]) b.rect(x + dx, y + 12, 12, 50, "#5a2230");
  pen.strokeStyle = "#aab6d8"; pen.lineWidth = 15; pen.lineCap = "round";
  pen.beginPath();
  pen.moveTo(x - 60, y); pen.lineTo(x + 116, y); pen.moveTo(x - 30, y + 34); pen.lineTo(x + 60, y + 34); pen.arc(x + 60, y + 17, 17, Math.PI / 2, -Math.PI / 2, true); pen.moveTo(x - 30, y + 34); pen.arc(x - 30, y + 17, 17, Math.PI / 2, -Math.PI / 2);
  pen.stroke();
  for (let k = 0; k < 3; k++) b.round(x - 12 + k * 26, y - 40, 17, 84, 6, "#eaf2ff");
  const lip = (v: number): number => 8 + 58 * v ** 2.4, far = Array.from({ length: 20 }, (_, n) => n / 19), edge = (v: number, up: 1 | -1): readonly [number, number] => [x - 50 - v * 130, y - up * lip(v)];
  const flare = [...far.map((v) => edge(v, 1)), ...Array.from({ length: 10 }, (_, n) => [x - 180, y - 58 + ((n + 1) / 11) * 116] as const), ...[...far].reverse().map((v) => edge(v, -1))];
  b.form(b.shade(y - 60, y + 60, "#eaf2ff", "#aab6d8", "#5a6490"), bitten(flare, { x: x - 178, y: y - 34, r: 50, teeth: 4 }), 0, 0, 1);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.quiet), random = randomSource(67);
  foam(b, pen);
  // The shelf, on brackets, and labels' pins where nobody has written anything.
  b.rect(-1920, SHELF + 22, 3840, 30, "#2414246e");
  b.rect(-1920, SHELF, 3840, 22, b.shade(SHELF, SHELF + 22, "#b98a86", "#6d4354", "#3c2438"));
  for (let x = -1820; x < 1920; x += 356) b.shape("#4e3044", [x, SHELF + 20], [x + 20, SHELF + 20], [x + 20, SHELF + 84], [x, SHELF + 50]);
  bell(b);
  trumpet(b, pen);
  for (let k = 0; k < 60; k++) b.oval(-1900 + random() * 3800, SHELF - 2, 3 + random() * 6, 2, "#f0cb78a0");
  dusk(pen, "30 18 38", [{ x: HORN - 10, y: 250 + LOW, w: 380, h: 270 }, { x: BELL, y: 330, w: 190, h: 180, full: 0.45 }, { x: TRUMPET, y: 350, w: 230, h: 160, full: 0.5 }], { top: 0.5, low: 0.36, side: 0.2, most: 0.88 });
  b.glow(HORN - 20, 230 + LOW, 460, 330, `${signal}48`);
  // A lamp on a bent arm over it; crumbs of brass and black on the shelf by it.
  b.stroke("#2a1a30", 9, [HORN + 210, 0], [HORN + 206, 70], [HORN + 156, 92]);
  b.shape(b.shade(96, 300 + LOW, `${light}48`, `${light}00`), [HORN + 96, 110], [HORN + 150, 74], [HORN + 90, 420 + LOW], [HORN - 230, 330 + LOW]);
  gramophone(b, pen);
  b.form("#5a3a4c", "M-40 -26C-24 -46 24 -46 40 -26L52 14H-52Z", HORN + 136, 98, 1);
  b.oval(HORN + 136, 112, 50, 8, "#fff4d0");
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}80`));
}

export const quiet: Room = {
  wall,
  tints: { wire: "#b08a8c", foam: "#7a5638", under: "#120b18", lamp: "#ffe0a0" },
  // One walks on a net of wire here: under it there is foam as well, so far down that it is nearly dark.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 cell = pos / vec2(1.32,1.18);
    float lying = mod(floor(cell.x)+floor(cell.y),2.), ridge = lying > .5 ? fract(cell.y*3.) : fract(cell.x*3.);
    vec3 color = mix(under, foam*(.05+.07*near), .35 + .5*smoothstep(.5,.0,abs(ridge-.3)));
    vec2 at = pos * vec2(4.6,3.8), f = fwidth(at) + .001, off = abs(fract(at)-.5);
    float net = max(1.-smoothstep(.05,.05+f.x*1.2,.5-off.x), 1.-smoothstep(.07,.07+f.y*1.2,.5-off.y));
    float fine = 1. - smoothstep(.35,.9,max(f.x,f.y));
    color = mix(color, wire*(.1+.17*near), net*(.25+.5*fine));
    float over = length(vec2(pos.x - ${(HORN / 100).toFixed(2)}, (pos.y + 5.6)*1.4));
    color += lamp * .09 * exp(-over*over*.16);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 640, h: 600, at: [HORN - 10, 240 + LOW], color: light, lit: true, does: shines({ seen: 0.1, by: 0.009, every: 4.5 }) },
    // It plays with all its might, and nothing is heard: only the crumbs on the shelf hop.
    { w: MOUTH.w, h: MOUTH.h, at: [HORN + 78, SHELF - 210 + LOW], hold: [HORN + 78 - MOUTH.x, SHELF - 210 - MOUTH.y], does: breath({ wide: 0.035, tall: 0.045, every: GOES }), paint(pen) { pen.translate(-MOUTH.x, -MOUTH.y); horn(brush(pen, ROOM_INKS.quiet), pen); } },
    { w: 90, h: 14, at: [HORN - 150, SHELF - 2], hold: [45, 8], does: twitch({ down: -9, every: GOES * 2, times: 2 }), paint(pen) { for (const [dx, r] of [[2, 6], [18, 4], [-16, 3], [30, 5], [-32, 4]] as const) brush(pen, ROOM_INKS.quiet).oval(45 + dx, 8, r, r * 0.7, dx % 4 === 0 ? "#8fe0cc" : "#ffe6a8"); } },
    // The record is not quite flat: it rocks as it goes round, and the arm goes up and down on it.
    { w: 176, h: 38, at: [HORN + 26, SHELF - 91], does: swing({ by: 0.034, every: GOES }), paint: (pen) => { const b = brush(pen, ROOM_INKS.quiet); b.oval(88, 19, 84, 15, "#3a2c40"); b.oval(88, 19, 62, 10.5, "#4a3a52"); b.oval(88, 19, 58, 9.6, "#3a2c40"); b.oval(88, 19, 26, 5, "#f0cb78"); } },
    ...[[58, 9, 26, 0], [58, 9, 26, 0.5], [17, 3, 11, 0.2]].map(([across, deep, w, late]): Part => ({ w: w!, h: 5, at: [HORN + 26, SHELF - 91], does: orbit({ across: across!, deep: deep!, every: GOES, late: late! }), paint: (pen) => brush(pen, ROOM_INKS.quiet).oval(w! / 2, 2.5, w! / 2 - 1, 2, across === 17 ? "#8a4a2c" : "#cbb6d6") })),
    { w: 80, h: 44, at: [HORN + 100, SHELF - 104], hold: [66, 24], does: swing({ by: 0.075, every: GOES, late: 0.12 }), paint: (pen) => brush(pen, ROOM_INKS.quiet).stroke("#ffe6a8", 9, [66, 24], [32, 16], [16, 32]) },
  ],
};
