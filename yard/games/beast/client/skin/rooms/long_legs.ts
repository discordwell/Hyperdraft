import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";
import { sky } from "./yard.ts";

// Over the Fence (2026-12-23): the field on the other side of the wire, with the moon coming up out of its mist, as large as it
// is only then. Before it the wire is open from top to bottom, in the shape of a fishing boat keel up; a net, a float and an oar
// have caught in it on the way through, and two rows of small round holes go off to one side of the grass, eight and eight (SCP-1568, 2026-12-25:
// until then two who were as tall as the fence came over it).

const { deep, light, signal } = ROOM_INKS.long_legs;

const MOON = { x: 452, y: 372, r: 166 } as const, WIRE = 424, GROUND = 640;
/** Where the fence hangs down over the hole: its middle, how far to either side, how deep. */
const BENT = { x: 440, half: 300, down: 34 } as const;
const top = (x: number): number => { const t = Math.min(1, Math.abs(x - BENT.x) / BENT.half); return WIRE + BENT.down * (1 - t * t * (3 - 2 * t)); };

/** What went through: a hull keel up, its bow to the left, on legs that bend twice; as a path about its own middle. */
const HULL = "M-214 24C-196 -40 -130 -104 -20 -112C90 -114 176 -76 206 -22L214 24C150 42 -150 44 -214 24Z";
/** Where it went through. */
const HOLE = { x: 440, y: 548 } as const;
/** The torn edge of it: ends of wire, curled out toward us, all along the hull's line. */
function torn(b: Brush, pen: Pen): void {
  const at = (t: number): readonly [number, number] => { const a = Math.PI + t * Math.PI; return [HOLE.x + Math.cos(a) * (216 - 8 * Math.sin(t * Math.PI)), HOLE.y + 26 + Math.sin(a) * 142]; };
  pen.strokeStyle = "#2a1024"; pen.lineCap = "round";
  for (let k = 0; k <= 34; k++) { const t = k / 34, [x, y] = at(t), a = Math.PI + t * Math.PI, long = 16 + ((k * 7) % 5) * 5, curl = k % 2 ? 0.9 : -0.8; pen.lineWidth = 4; pen.beginPath(); pen.moveTo(x, y); pen.quadraticCurveTo(x - Math.cos(a) * long * 0.7, y - Math.sin(a) * long * 0.7, x - Math.cos(a + curl) * long, y - Math.sin(a + curl) * long); pen.stroke(); }
  // The net that hangs in it, a cork float, half an oar.
  pen.strokeStyle = "#f0d0a0"; pen.lineWidth = 2.6; pen.beginPath(); for (let k = 0; k < 8; k++) { pen.moveTo(HOLE.x + 60 + k * 17, HOLE.y - 92 + k * 6); pen.quadraticCurveTo(HOLE.x + 90 + k * 9, HOLE.y - 20, HOLE.x + 76 + k * 15, HOLE.y + 62 - (k % 3) * 16); } for (let k = 0; k < 5; k++) { pen.moveTo(HOLE.x + 66, HOLE.y - 62 + k * 26); pen.quadraticCurveTo(HOLE.x + 124, HOLE.y - 46 + k * 28, HOLE.x + 184, HOLE.y - 40 + k * 22); } pen.stroke();
  for (const [dx, dy] of [[76, 66], [118, 50], [168, 62]] as const) { b.oval(HOLE.x + dx, HOLE.y + dy, 15, 12, "#2a1024"); b.oval(HOLE.x + dx, HOLE.y + dy, 11, 8.5, "#e8603c"); }
  b.stroke("#2a1024", 15, [HOLE.x - 236, HOLE.y + 40], [HOLE.x - 118, HOLE.y - 116]); b.stroke("#d8a878", 8, [HOLE.x - 236, HOLE.y + 40], [HOLE.x - 118, HOLE.y - 116]); b.form("#d8a878", "M-14 0C-22 -30 -18 -66 0 -78C18 -66 22 -30 14 0Z", HOLE.x - 116, HOLE.y - 112, 1, ["#2a1024", 6]);
}
/** The fence: its posts, its mesh, its three wires with barbs; none of the mesh where it went through. */
function fence(b: Brush, pen: Pen): void {
  // Everywhere but where it went through: the hull, and the wire under it down to the grass.
  pen.save(); pen.beginPath(); pen.rect(-1920, 0, 3840, 1080);
  const { x: hx, y: hy } = HOLE; pen.moveTo(hx - 214, hy + 24); pen.bezierCurveTo(hx - 196, hy - 40, hx - 130, hy - 104, hx - 20, hy - 112); pen.bezierCurveTo(hx + 90, hy - 114, hx + 176, hy - 76, hx + 206, hy - 22); pen.lineTo(hx + 214, hy + 24); pen.lineTo(hx + 214, hy + 200); pen.lineTo(hx - 214, hy + 200); pen.closePath(); pen.clip("evenodd");
  pen.strokeStyle = "#8a5a7466"; pen.lineWidth = 2.6; pen.beginPath();
  for (let x = -2300; x < 1920; x += 30) for (const s of [1, -1]) { let first = true; for (let y = 0; y <= 284; y += 71) { const at = x + (s > 0 ? y : 284 - y), t = top(at), py = t + (FLOOR - t) * (y / 284); if (first) pen.moveTo(at, py); else pen.lineTo(at, py); first = false; } }
  pen.stroke(); pen.restore();
  for (const [dy, w] of [[0, 7], [-30, 4], [-56, 4]] as const) { pen.strokeStyle = "#2a1024"; pen.lineWidth = w; pen.beginPath(); for (let x = -1920; x <= 1920; x += 24) pen.lineTo(x, top(x) + dy); pen.stroke(); }
  pen.strokeStyle = "#2a1024"; pen.lineWidth = 3; pen.beginPath();
  for (const dy of [-30, -56]) for (let x = -1900; x < 1920; x += 48) { const y = top(x) + dy; pen.moveTo(x - 6, y - 7); pen.lineTo(x + 6, y + 7); pen.moveTo(x + 6, y - 7); pen.lineTo(x - 6, y + 7); }
  pen.stroke();
  for (let x = -1860; x < 1920; x += 250) { const y = top(x), tip = (x - BENT.x) * (y - WIRE) * -0.0016; b.shape("#2a1024", [x - 9, FLOOR], [x + 9, FLOOR], [x + tip + 9, y - 66], [x + tip - 9, y - 66]); b.shape("#a86a80", [x - 5, FLOOR], [x - 1, FLOOR], [x + tip - 1, y - 60], [x + tip - 5, y - 60]); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.long_legs), random = randomSource(191);
  sky(b, pen, random, GROUND, 150, "#2a1238", "#5c2850", "#a04c5e", "#d88470");
  b.glow(MOON.x, MOON.y, 560, 460, `${signal}50`);
  b.oval(MOON.x, MOON.y, MOON.r, MOON.r, b.shade(MOON.y - MOON.r, MOON.y + MOON.r, "#ffdca0", "#ffb878", "#f08a62"));
  for (const [dx, dy, rx, ry] of [[-65, -54, 40, 29], [46, -85, 26, 17], [74, 15, 46, 34], [-31, 51, 31, 20], [-99, 31, 18, 23]] as const) b.oval(MOON.x + dx, MOON.y + dy, rx, ry, "#e08a5c50");
  // The field's edge, far off; then those who are still on it, the nearer the darker; mist about their feet.
  b.form("#7a3a54", `M-1920 ${GROUND}V560C-1500 520 -1200 580 -800 548C-300 516 200 590 700 566C1200 544 1500 580 1920 548V${FLOOR}H-1920Z`, 0, 0, 1);
  // A boat with legs, far out on it already.
  placed(pen, -1180, 566, 0.05, 0.34, () => { b.form("#6a3050", HULL, 0, 0, 1); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.stroke("#6a3050", 20, [s * (40 + k * 46), 10], [s * (110 + k * 58), -20 + k * 10], [s * (130 + k * 62), 120]); });
  b.rect(-1920, 520, 3840, 188, b.shade(520, FLOOR, "#e8a08a00", "#e8a08a58", "#c0707030"));
  dusk(pen, "27 10 34", { x: MOON.x, y: MOON.y, w: 420, h: 310 }, { top: 0.44, low: 0.38, side: 0.14, most: 0.86 });
  fence(b, pen);
  torn(b, pen);
  // Where its points went in.
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) b.oval(HOLE.x - 40 - k * 62, 668 + s * 11 + k * 2, 8, 4, "#1b0a22c0");
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}a0`));
}

export const long_legs: Room = {
  wall,
  tints: { grass: "#8a5468", dark: "#1e0c22", lamp: signal },
  // Trodden grass, and the fence's shadow on it, square by square, longer toward us.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float tuft = fract(sin(dot(floor(pos*vec2(26.,9.)+vec2(0.,sin(pos.x*3.))),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(dark, grass, .4+.5*tuft) * (.075 + .13*near);
    float down = pos.y + 6., from = (pos.x - ${(MOON.x / 100).toFixed(2)}) / (1.+.12*down);
    vec2 net = vec2(from*1.7 + down*.7, from*1.7 - down*.7); float wire = min(abs(fract(net.x)-.5), abs(fract(net.y)-.5));
    float gap_ = 1.-smoothstep(1.6,2.6,abs(from+.25));
    color += lamp * .17 * exp(-pow(from*.27,2.)) * exp(-.24*down) * (1. - .55*(1.-gap_)*(1.-smoothstep(.03,.09,wire))) * (.7+.5*tuft);
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // One float swings by itself on the end of its cord.
    { w: 60, h: 150, at: [HOLE.x + 30, HOLE.y - 84], hold: [30, 8], does: swing({ by: 0.12, every: 3.7 }), paint(pen) { const b = brush(pen, ROOM_INKS.long_legs); b.stroke("#f0d0a0", 3, [30, 8], [30, 112]); b.oval(30, 122, 19, 16, "#2a1024"); b.oval(30, 122, 14, 11.5, "#e8603c"); } },
    ...[0, 1, 2].map((k): Part => ({ w: 1300, h: 170, at: [-1100 + k * 1100, 645], color: "#ffb8a0", does: shines({ seen: 0.13, by: 0.035, every: 11 + k * 2.3 }) })),
    { w: 920, h: 800, at: [MOON.x, MOON.y], color: light, lit: true, does: shines({ seen: 0.09, by: 0.008, every: 7 }) },
  ],
};
