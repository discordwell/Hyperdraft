import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, orbit, turn, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";
import { night } from "./yard.ts";

// Spare Parts (2026-12-25): the pad behind the motor pool, and on it what is left of the Site's helicopter. Its nose is whole and its door
// stands open; behind the door it is ribs, and the ribs have been undone one screw at a time and laid out in a row by size. One blade of its
// four is there yet, and goes round. SCP-1661 has the rest on. Until then the dogs' lamp post stood here, and there is no dog in the room.

const { deep, light, signal } = ROOM_INKS.helipad;
/** The middle of its mast, and the lamp on its pole that shows it. */
const HULL = { x: -470, y: 470 } as const, LAMP = { x: -60, y: 118 } as const;

function hull(b: Brush, pen: Pen): void {
  const { x, y } = HULL, ink = "#0a141c", hide = b.shade(y - 120, y + 130, "#9ab8b0", "#56766e", "#2a4240");
  // Its skids.
  for (const dy of [0, 16]) b.stroke(ink, 15, [x - 330, FLOOR - 40 + dy], [x - 300, FLOOR - 14 + dy * 0.5], [x + 120, FLOOR - 14 + dy * 0.5]); for (const dx of [-210, 20]) b.stroke(ink, 14, [x + dx, y + 116], [x + dx - 26, FLOOR - 16]);
  // The tail, bare: a spine, and the rings that held its skin, each a little smaller than the one before; the last piece of skin hangs from one.
  b.stroke(ink, 17, [x + 96, y - 34], [x + 520, y - 66]); b.stroke("#7a9890", 8, [x + 96, y - 34], [x + 520, y - 66]); b.stroke(ink, 13, [x + 96, y + 84], [x + 520, y - 24]); b.stroke("#56766e", 6, [x + 96, y + 84], [x + 520, y - 24]);
  for (let k = 0; k < 9; k++) { const at = x + 108 + k * 50, u = k / 8, top = y - 36 - 28 * u, low = y + 82 - 96 * u; pen.strokeStyle = ink; pen.lineWidth = 12; pen.beginPath(); pen.ellipse(at, (top + low) / 2, 15 - 5 * u, (low - top) / 2 + 4, 0, 0, TAU); pen.stroke(); pen.strokeStyle = "#9ab8b0"; pen.lineWidth = 5; pen.stroke(); }
  b.form("#56766e", "M0 0L58 -5L52 64L30 48L22 92L-4 70Z", x + 256, y - 46, 1, [ink, 6]);
  // Its body: a round nose of glass, the door, and where the skin stops, in teeth.
  b.form(ink, "M-350 40C-350 -50 -270 -128 -140 -132H70L104 -96L92 -40L112 -8L88 30L108 74L84 118H-210C-300 118 -350 98 -350 40Z", x, y, 1); b.form(hide, "M-341 40C-341 -44 -264 -120 -138 -124H64L95 -92L82 -38L103 -8L78 32L97 72L78 110H-210C-292 110 -341 92 -341 40Z", x, y, 1);
  b.form("#0e2230", "M-332 26C-328 -44 -260 -108 -164 -112L-150 -4C-200 8 -270 20 -332 26Z", x, y, 1, [ink, 7]); b.form("#a8e0e850", "M-318 10C-306 -46 -256 -92 -190 -100L-196 -78C-244 -66 -284 -34 -300 8Z", x, y, 1);
  b.round(x - 126, y - 98, 116, 190, 12, ink); b.round(x - 118, y - 90, 100, 174, 8, "#0c1a22"); b.round(x - 100, y - 2, 60, 70, 12, "#3a5650"); b.round(x + 6, y - 96, 74, 186, 10, ink); b.round(x + 12, y - 90, 62, 174, 7, "#7a9890"); b.round(x + 22, y - 78, 42, 56, 5, "#0e2230");
  b.rect(x - 330, y + 62, 400, 12, "#ff7546"); for (let k = 0; k < 12; k++) disc(pen, x - 270 + k * 28, y + 92, 3.6, ink);
  // The mast; what is under the cowl is out of it.
  b.rect(x - 62, y - 156, 120, 34, ink); b.rect(x - 56, y - 150, 108, 24, "#56766e"); b.rect(x - 14, y - 206, 28, 56, ink); b.rect(x - 8, y - 202, 16, 50, "#c8dcd4"); for (let k = 0; k < 3; k++) b.stroke(ink, 8, [x + 40 + k * 14, y - 150], [x + 66 + k * 20, y - 176 + k * 12], [x + 60 + k * 26, y - 128]);
}
/** What has come off it, in a row on a sheet, the largest first. */
function row(b: Brush, pen: Pen): void {
  const y = FLOOR - 8, ink = "#0a141c";
  b.shape("#c8d8d0", [120, y - 14], [860, y - 14], [900, y + 6], [100, y + 6]);
  for (let k = 0; k < 15; k++) { const x = 160 + k * 46 - k * k * 0.4, r = 21 - k * 1.15; if (k % 3 === 0) { disc(pen, x, y - 6 - r * 0.6, r + 3, ink); disc(pen, x, y - 6 - r * 0.6, r, "#9ab8b0"); disc(pen, x, y - 6 - r * 0.6, r * 0.45, ink); } else if (k % 3 === 1) { b.rect(x - r * 0.4 - 3, y - 8 - r * 1.7, r * 0.8 + 6, r * 1.7 + 5, ink); b.rect(x - r * 0.4, y - 5 - r * 1.7, r * 0.8, r * 1.7, "#ff7546"); } else b.form("#7a9890", "M-16 0L-8 -22L10 -26L18 -4L8 2Z", x, y - 4, r / 20, [ink, 5]); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.helipad), random = randomSource(1661);
  night(b, pen, random, 640, 176);
  // The wall of the yard, low and far off, with wire on it.
  b.rect(-1920, 590, 3840, FLOOR - 590, b.shade(590, FLOOR, "#35566a", "#1c3040")); b.rect(-1920, 586, 3840, 7, "#7596a8"); pen.strokeStyle = "#7f9fb0"; pen.lineWidth = 2.6; pen.beginPath(); for (let x = -1920; x < 1920; x += 30) { pen.moveTo(x + 27, 572); pen.ellipse(x + 13, 572, 13, 14, 0, 0, TAU); } pen.stroke();
  // A windsock that has nothing to do; drums.
  b.rect(1236, 250, 9, FLOOR - 250, "#0a141c"); b.form("#c8603c", "M0 0L16 -4C24 40 26 90 20 132L4 134C-2 90 -4 40 0 0Z", 1240, 258, 1, ["#0a141c", 5]); for (const x of [1010, 1096]) { b.round(x - 40, 612, 80, 98, 7, "#0a141c"); b.round(x - 35, 617, 70, 92, 5, "#56766e"); b.rect(x - 35, 650, 70, 5, "#0a141c"); }
  dusk(pen, "9 18 28", { x: HULL.x + 60, y: 440, w: 540, h: 300 }, { top: 0.38, low: 0.44, side: 0.2, most: 0.87 });
  // The lamp on its pole, turned down on it.
  b.rect(LAMP.x + 26, LAMP.y - 20, 13, FLOOR - LAMP.y + 20, "#0a141c"); b.form("#56766e", "M-40 -26L34 -46L44 0L-24 30Z", LAMP.x, LAMP.y, 1, ["#0a141c", 7]); b.shape(light, [LAMP.x - 44, LAMP.y - 20], [LAMP.x - 27, LAMP.y + 26], [LAMP.x - 38, LAMP.y + 24], [LAMP.x - 52, LAMP.y - 12]);
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(LAMP.y, FLOOR, `${light}50`, `${light}08`), [LAMP.x - 50, LAMP.y - 16], [LAMP.x - 30, LAMP.y + 26], [HULL.x + 480, FLOOR], [HULL.x - 420, FLOOR]); pen.restore();
  b.glow(HULL.x, HULL.y - 40, 560, 330, `${signal}2c`); b.glow(LAMP.x - 40, LAMP.y, 120, 110, `${light}90`);
  hull(b, pen);
  row(b, pen);
  b.rect(-1920, 630, 3840, 90, b.shade(630, FLOOR, `${deep}00`, `${deep}80`));
}

export const helipad: Room = {
  wall,
  tints: { tar: "#46606c", paint: "#e8d8a8", lamp: "#fff0c0" },
  // The pad: tar, and the white ring and the letter on it, worn.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float own = fract(sin(dot(floor(pos*vec2(24.,30.)),vec2(12.99,78.23)))*43758.5);
    vec3 color = tar * (.86+.24*own) * (.08 + .15*near);
    vec2 to = vec2(pos.x + ${(-HULL.x / 100).toFixed(2)}, (pos.y + 4.4)*1.7); float far = length(to), ring = 1.-smoothstep(.09,.13,abs(far-3.5));
    color += paint * ring * (.05+.1*near) * step(.2,own);
    color += lamp * .15 * exp(-far*far*.07) * (.7+.4*own);
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // The one blade, slowly; it hangs a little lower for it.
    { w: 900, h: 60, at: [HULL.x, HULL.y - 204], hold: [450, 30], does: ((round) => (time) => { const a = (round(time).turn ?? 0); return { wide: Math.max(0.06, Math.abs(Math.cos(a))) }; })(turn({ every: 15 })), paint(pen) { const b = brush(pen, ROOM_INKS.helipad); b.form("#0a141c", "M-430 -9L-20 -13H24V13H-20L-424 12Z", 450, 30, 1); b.form("#9ab8b0", "M-422 -4L-18 -7H18V7H-18L-418 7Z", 450, 30, 1); } },
    { w: 1000, h: 640, at: [HULL.x + 30, 400], color: light, lit: true, does: shines({ seen: 0.13, by: 0.01, every: 5.3, dips: 19 }) },
    // Two screws and a washer, on their way somewhere.
    ...[0, 1, 2].map((k): Part => ({ w: 26, h: 26, at: [HULL.x + 300, HULL.y - 150], does: orbit({ across: 120 + k * 46, deep: 60 + k * 14, every: (k % 2 ? -1 : 1) * (9 + k * 2), late: k * 0.34, strays: 12 }), paint(pen) { disc(pen, 13, 13, 10, "#0a141c"); disc(pen, 13, 13, 7, "#c8dcd4"); if (k === 1) disc(pen, 13, 13, 3, "#0a141c"); } })),
  ],
};
