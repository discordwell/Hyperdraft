import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, turn, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, ball, disc, dusk, placed } from "./strokes.ts";

// Surround Sound (2026-12-24, asked for so): two rows of tape recorders under their covers, wall to wall. The cover is off the last
// one, its lamp is on, and its reels go round.

const { deep, light, signal } = ROOM_INKS.tape_room;

/** The desk they stand on, the shelf over it, and how far apart they stand on either. */
const DESK = 588, SHELF = 300, EVERY = 268;
/** The one that is on, right of the cage and short of the first figure: its middle. */
const ON = -330;
/** Its two reels, about its foot's middle: one is nearly full and one nearly empty, so that they are no pair of eyes. */
const REELS = [{ dx: -48, dy: -178, r: 68, wound: 58, every: 5.2 }, { dx: 74, dy: -132, r: 46, wound: 22, every: 2.9 }] as const;

/** One under its cover: two humps where the reels are, and at its foot as much of its case as the cloth does not reach. */
function covered(b: Brush, x: number, foot: number, s: number, random: () => number): void {
  const tilt = random() * 14 - 7, d = `M-126 -24L-118 -130C-116 -174 -104 ${-216 + tilt} -62 ${-220 + tilt}C-28 ${-222 + tilt} -14 -196 8 -190C28 -186 40 ${-194 - tilt} 66 ${-190 - tilt}C100 ${-184 - tilt} 114 -152 117 -114L126 -22C108 -10 94 -28 74 -20C52 -10 34 -28 12 -20C-10 -12 -30 -30 -54 -20C-78 -12 -98 -30 -126 -24Z`;
  b.form("#0c080480", d, x + 14 * s, foot + 8, s);
  b.rect(x - 116 * s, foot - 44 * s, 232 * s, 44 * s, "#1c140a");
  b.rect(x - 111 * s, foot - 40 * s, 222 * s, 35 * s, b.across(x - 111 * s, x + 111 * s, "#c88a4c", "#a0662e", "#6e421c"));
  b.form(b.across(-124, 124, "#d6cbac", "#a89c80", "#645b49"), d, x, foot, s, ["#1c140a", 5]);
  for (const [x0, y0, cx, cy, x1, y1] of [[-94, -160, -106, -90, -102, -34], [-30, -196, -46, -100, -34, -30], [36, -180, 28, -100, 42, -30], [92, -150, 100, -80, 100, -28]] as const) { b.form("#0000", `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, x, foot, s, ["#4a4232b0", 5]); b.form("#0000", `M${x0 - 7} ${y0 + 4}Q${cx - 7} ${cy} ${x1 - 8} ${y1 - 4}`, x, foot, s, ["#e8dec260", 4]); }
}

/** The one that is on, about its foot's middle, but for its reels. */
function recorder(b: Brush, pen: Pen): void {
  const ink = "#1c140a";
  b.rect(-138, -4, 290, 10, "#0c080490");
  b.round(-134, -262, 268, 262, 12, ink);
  b.round(-129, -257, 258, 252, 9, b.across(-129, 129, "#c88a4c", "#a0662e", "#6e421c"));
  b.round(-114, -244, 228, 228, 6, ink);
  b.rect(-110, -240, 220, 220, b.shade(-240, -20, "#f2e8d0", "#c8bca0", "#968a70"));
  // The tape, from the full reel over the heads to the empty one.
  const [full, empty] = REELS;
  b.stroke("#4a2a18", 5, [full.dx - full.wound, full.dy + 4], [-70, -78], [-22, -72], [36, -74], [empty.dx + empty.wound - 6, empty.dy + 16]);
  b.round(-42, -92, 74, 32, 6, ink); b.round(-38, -88, 66, 24, 4, b.shade(-88, -64, "#8a8274", "#4c463c"));
  for (const dx of [-30, -10, 10]) b.rect(dx, -84, 12, 14, "#c8c0b0");
  // Its meter, all to the left, and its keys: one is down.
  b.round(-104, -60, 86, 36, 5, ink); b.rect(-100, -56, 78, 28, "#ffe9a8");
  pen.strokeStyle = "#4a2a18"; pen.lineWidth = 2.5; pen.beginPath(); pen.arc(-61, -18, 32, Math.PI * 1.22, Math.PI * 1.78); pen.stroke();
  b.stroke(signal, 4, [-46, -50], [-38, -44]);
  for (let k = 0; k < 4; k++) { b.round(-6 + k * 26, k === 2 ? -48 : -54, 22, 28, 3, ink); b.round(-4 + k * 26, k === 2 ? -44 : -52, 18, k === 2 ? 20 : 22, 2, k === 2 ? signal : "#5c5444"); }
}
/** A reel about its middle: its wound tape, and the flange with its three windows, no two the same way round. */
function reel(pen: Pen, r: number, wound: number): void {
  const b = brush(pen, ROOM_INKS.tape_room);
  disc(pen, 0, 0, r, "#1c140a");
  disc(pen, 0, 0, r - 3, "#d8d2c0b0");
  disc(pen, 0, 0, wound, ball(pen, 0, 0, wound, "#8a5432", "#5c3420", "#3a2014"));
  for (let k = 0; k < 3; k++) placed(pen, 0, 0, (k * TAU) / 3, 1, () => { b.form("#e8e2d0", `M-7 ${-r + 4}H7L9 -14H-9Z`, 0, 0, 1, ["#1c140a", 3]); });
  pen.strokeStyle = "#f6f0de"; pen.lineWidth = 6; pen.beginPath(); pen.arc(0, 0, r - 6, 0, TAU); pen.stroke();
  disc(pen, 0, 0, 16, "#1c140a"); disc(pen, 0, 0, 12, "#f6f0de");
  b.rect(-3, -11, 6, 12, "#1c140a");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.tape_room), random = randomSource(1922);
  // Slats of wood to take the echo off, and a strip of dark cloth over the desk.
  b.rect(-1920, 0, 3840, 1080, "#3a2712");
  for (let x = -1920; x < 1920; x += 48) b.rect(x + 5, 0, 38, FLOOR, b.across(x + 5, x + 43, "#d8a860", "#a87838", "#6c4820"));
  for (const y of [38, 330]) { b.rect(-1920, y, 3840, 12, "#1c140a80"); }
  // The shelf and its row.
  b.rect(-1920, SHELF + 22, 3840, 16, "#1c140a90");
  for (let k = -7; k < 9; k++) covered(b, ON + (k + 0.5) * EVERY, SHELF, 0.82, random);
  b.rect(-1920, SHELF, 3840, 24, b.shade(SHELF, SHELF + 24, "#e0b070", "#8a5c2c", "#4a2f14"));
  // The desk and its row; under it, dark, and its cables.
  b.rect(-1920, DESK + 20, 3840, FLOOR - DESK - 20, "#1c140ad0");
  for (let k = -7; k < 9; k++) { const x = ON + k * EVERY + EVERY / 2; b.form("#0000", `M${x - 90} ${DESK + 20}C${x - 60} ${DESK + 84} ${x + 50} ${DESK + 84} ${x + 100} ${DESK + 20}`, 0, 0, 1, ["#0c0804", 6]); }
  dusk(pen, "20 14 6", { x: ON, y: 400, w: 330, h: 300 }, { top: 0.44, low: 0.44, side: 0.2, most: 0.88 });
  b.shape(b.shade(0, DESK, `${light}58`, `${light}18`), [ON - 40, 0], [ON + 40, 0], [ON + 200, DESK], [ON - 200, DESK]);
  b.glow(ON, 420, 380, 300, `${light}40`);
  b.rect(-1920, DESK, 3840, 26, b.shade(DESK, DESK + 26, "#e0b070", "#8a5c2c", "#4a2f14"));
  b.glow(ON, DESK + 6, 330, 26, `${light}70`);
  for (let k = -6; k < 9; k++) if (k !== 0) covered(b, ON + k * EVERY, DESK + 4, 1, random);
  dusk(pen, "20 14 6", { x: ON, y: 400, w: 280, h: 420 }, { top: 0.1, low: 0.56, side: 0.2, most: 0.7 });
  placed(pen, ON, DESK, 0, 1, () => recorder(b, pen));
  for (const { dx, dy, r, wound } of REELS) placed(pen, ON + dx, DESK + dy, 0, 1, () => reel(pen, r, wound));
  // Its cover, thrown down before the desk.
  b.form(b.across(-130, 130, "#e0d4b4", "#a89c80", "#6c6450"), "M-138 0C-122 -20 -92 -14 -74 -34C-52 -30 -40 -14 -14 -24C6 -48 42 -42 56 -20C82 -30 118 -18 140 0Z", ON + 20, FLOOR, 1, ["#1c140a", 5]);
  for (const d of ["M-74 -34Q-62 -14 -84 -4", "M-14 -24Q8 -18 4 -4", "M56 -20Q46 -10 62 -3"]) b.form("#0000", d, ON + 20, FLOOR, 1, ["#5c5444", 4]);
  b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}70`));
}

export const tape_room: Room = {
  wall,
  tints: { cloth: "#8a6a3c", gap: "#1a1208", lamp: light },
  // Ribbed carpet, to walk on without a sound, and the lamp's light on it before the desk.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float f = fwidth(pos.x*5.), rib = smoothstep(.5,.5-max(.16,1.4*f),abs(fract(pos.x*5.)-.5));
    float band = smoothstep(.02,.05,abs(fract(pos.y*.36)-.5)-.36);
    vec3 color = mix(gap, cloth*(.8+.2*band), mix(rib, .6, smoothstep(.2,.7,f))) * (.09 + .15*near);
    float over = length(vec2(pos.x + ${(-ON / 100).toFixed(2)}, (pos.y + 5.2)*1.4));
    color += lamp * .16 * exp(-over*over*.16);
    return color * (.88+.24*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    ...REELS.map(({ dx, dy, r, wound, every }): Part => ({ w: 2 * r + 2, h: 2 * r + 2, at: [ON + dx, DESK + dy], hold: [r + 1, r + 1], fine: 1.4, does: turn({ every }), paint(pen) { pen.translate(r + 1, r + 1); reel(pen, r, wound); } })),
    { w: 90, h: 90, at: [ON + 57, DESK - 34], color: signal, lit: true, does: shines({ seen: 0.6, by: 0.25, every: 2.9 }) },
    { w: 720, h: 620, at: [ON, 420], color: light, lit: true, does: shines({ seen: 0.12, by: 0.015, every: 4.1 }) },
  ],
};
