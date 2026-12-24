import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { drip, light as shines, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, ball, disc, dusk, placed } from "./strokes.ts";
import { night } from "./yard.ts";

// The Floodlights (2026-12-24, asked for so): masts of six lamps along the yard's wall, all of them out but one mast's. That one
// is cut half through at a leg, the grinder is still running in the cut, and all its lamps lean.

const { deep, light } = ROOM_INKS.floodlights;

/** The mast that burns, right of the cage and short of the first figure: its middle, and how far it leans, about the foot of its whole leg. A mast's lamps stand three across and two down about `HEAD`. */
const MAST = -350, LEANS = 0.085, HEAD = 206, APART = 152, R = 64;
const at = (n: number): readonly [number, number] => [((n % 3) - 1) * APART, (Math.floor(n / 3) - 0.5) * APART];
/** Where its other leg is cut through, as it stands now. */
const CUT = { x: MAST + 76, y: 618 } as const;
/** A place on the leaning mast, by where it was when that stood upright. */
const leant = (x: number, y: number): readonly [number, number] => { const px = MAST - 76, dx = x - px, dy = y - FLOOR, c = Math.cos(LEANS), s = Math.sin(LEANS); return [px + dx * c - dy * s, FLOOR + dx * s + dy * c]; };
const LAMP = { x: leant(MAST, HEAD)[0], y: leant(MAST, HEAD)[1] } as const;

/** A lamp that is out: the dish behind its glass, a dead filament, the night in the glass. */
function out(b: Brush, pen: Pen, x: number, y: number): void {
  disc(pen, x, y, R, "#0a1420");
  disc(pen, x, y, R - 5, ball(pen, x, y, R, "#7f9fb0", "#46647a", "#1c2f42"));
  disc(pen, x + 3, y + 5, R - 16, "#1a2c3d");
  b.stroke("#8a7a5a", 4, [x - 9, y + 16], [x - 5, y - 4], [x + 6, y - 10]);
  b.form("#bfe4e630", "M-40 -14C-34 -36 -12 -46 8 -44L-20 34C-36 24 -44 6 -40 -14Z", x, y, 1);
}
/** One that burns. */
function burning(pen: Pen, x: number, y: number): void {
  disc(pen, x, y, R + 2, "#0a1420");
  disc(pen, x, y, R - 4, ball(pen, x + 12, y + 16, R, "#ffffff", "#f6ffff", "#b6f0ff"));
}

/** One mast: its legs and their braces, the frame its lamps hang in. `on`: they burn. */
function mast(b: Brush, pen: Pen, x: number, on: boolean): void {
  const top = HEAD + 150, half = (y: number): number => 32 + 44 * ((y - top) / (FLOOR - top));
  pen.lineCap = "butt";
  pen.strokeStyle = "#4f7186";
  pen.lineWidth = 6;
  pen.beginPath();
  for (let y = top, k = 0; y < FLOOR; y += 58, k++) { const s = k % 2 === 0 ? 1 : -1, y1 = Math.min(FLOOR, y + 58); pen.moveTo(x - s * half(y), y); pen.lineTo(x + s * half(y1), y1); pen.moveTo(x - half(y), y); pen.lineTo(x + half(y), y); }
  pen.stroke();
  for (const s of [-1, 1]) b.shape(b.across(x + s * 32 - 8, x + s * 76 + 8, "#92b4c4", "#3d5c70"), [x + s * 32 - 7, top - 20], [x + s * 32 + 7, top - 20], [x + s * 76 + 8, FLOOR], [x + s * 76 - 8, FLOOR]);
  const w = APART * 3 + 6, h = APART * 2 + 6;
  b.round(x - w / 2, HEAD - h / 2, w, h, 16, "#0b1624");
  b.round(x - w / 2 + 6, HEAD - h / 2 + 6, w - 12, h - 12, 12, b.shade(HEAD - h / 2, HEAD + h / 2, "#4b6c82", "#2a4257", "#1b2d40"));
  b.rect(x - w / 2 - 14, HEAD - 5, w + 28, 10, "#86a6b7");
  for (let n = 0; n < 6; n++) {
    const [dx, dy] = at(n);
    if (on) burning(pen, x + dx, HEAD + dy);
    else out(b, pen, x + dx, HEAD + dy);
  }
}

/** The cut in its leg: open at the side it leans from, the metal hot at its edges; the grinder in it, its cable off along the ground. */
function cut(b: Brush, pen: Pen): void {
  const { x, y } = CUT, ink = "#0a1420";
  // What is left of the leg under it stands as it stood.
  b.shape("#22394c", [x - 26, y + 4], [x + 24, y + 4], [x + 24, FLOOR], [x - 26, FLOOR]);
  b.shape(b.across(x - 12, x + 14, "#92b4c4", "#3d5c70"), [x - 13, y + 24], [x + 9, y + 12], [x + 14, FLOOR], [x - 8, FLOOR]);
  b.stroke("#ffe0a0", 7, [x - 13, y + 24], [x + 9, y + 12]); b.stroke("#ff8a3c", 6, [x - 12, y + 3], [x + 10, y - 6]);
  b.form("#0000", `M${x + 150} ${y - 4}C${x + 216} ${y - 6} ${x + 160} ${FLOOR - 10} ${x + 250} ${FLOOR - 8}C${x + 420} ${FLOOR - 4} ${x + 560} ${FLOOR - 14} ${x + 900} ${FLOOR - 6}`, 0, 0, 1, [ink, 9]);
  placed(pen, x + 34, y - 2, -0.12, 1, () => {
    disc(pen, 0, 0, 34, ink); disc(pen, 0, 0, 30, ball(pen, 0, 0, 30, "#dfeef2", "#93aab4", "#4c6370")); disc(pen, 0, 0, 9, ink);
    b.form("#2f4a5c", "M-14 -38C16 -48 44 -34 48 -6L34 4C28 -14 10 -24 -10 -20Z", 0, 0, 1, [ink, 5]);
    b.form(b.shade(-18, 18, "#ffc24a", "#e08a24", "#8a4a14"), "M20 -14H86C98 -14 102 -6 102 2V10C102 16 96 20 86 20H22Z", 0, 0, 1, [ink, 5]);
    b.round(96, -8, 34, 24, 8, ink); for (const dx of [40, 52, 64]) b.stroke("#8a4a14", 4, [dx, -6], [dx, 12]);
    b.round(28, -44, 13, 32, 5, ink);
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.floodlights), random = randomSource(31);
  night(b, pen, random, 640);
  // The yard's wall, wire along the top of it.
  b.rect(-1920, 566, 3840, FLOOR - 566, b.shade(566, FLOOR, "#3f6276", "#22394c"));
  b.rect(-1920, 560, 3840, 12, "#7596a8");
  for (let x = -1880; x < 1920; x += 268) b.rect(x, 572, 5, FLOOR - 572, "#16283a");
  pen.strokeStyle = "#7f9fb0";
  pen.lineWidth = 3;
  pen.beginPath();
  for (let x = -1920; x < 1920; x += 38) { pen.moveTo(x + 34, 540); pen.ellipse(x + 17, 540, 17, 19, 0, 0, TAU); }
  pen.stroke();
  for (const x of [-1376, 1010, 1790]) mast(b, pen, x, false);
  dusk(pen, "10 19 33", { x: LAMP.x, y: 300, w: 470, h: 400 }, { top: 0.4, low: 0.42, side: 0.26, most: 0.88 });
  // The light, on the air first and then on all that stands about it.
  b.glow(LAMP.x, LAMP.y, 700, 480, `${light}3c`);
  pen.save();
  pen.translate(MAST - 76, FLOOR);
  pen.rotate(LEANS);
  pen.translate(76 - MAST, -FLOOR);
  b.shape(b.shade(HEAD, FLOOR, `${light}50`, `${light}00`), [MAST - 210, HEAD + 130], [MAST + 210, HEAD + 130], [MAST + 480, FLOOR], [MAST - 380, FLOOR]);
  mast(b, pen, MAST, true);
  for (let n = 0; n < 6; n++) { const [dx, dy] = at(n); b.glow(MAST + dx, HEAD + dy, 120, 110, "#e8fcff50"); }
  pen.restore();
  cut(b, pen);
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}78`));
}

/** The sparks as they leave the cut, in a fan down and to the left. */
function fan(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.floodlights), random = randomSource(7);
  for (let k = 0; k < 26; k++) { const a = 1.75 + random() * 0.95, r0 = 8 + random() * 34, r1 = r0 + 14 + random() * 44, c = Math.cos(a), s = Math.sin(a); b.stroke(k % 3 === 0 ? "#fff6d0" : "#ffb04a", 2 + random() * 2, [100 + c * r0, 8 + s * r0], [100 + c * r1, 8 + s * r1 + 6]); }
}

export const floodlights: Room = {
  wall,
  tints: { tar: "#4a6474", paint: "#b9d6d4", lamp: "#c9f6ff" },
  // The yard's concrete, cast in slabs; under the lamp it is as bright as day, and nowhere else.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(3.1,2.2) + vec2(.18,.4);
    float seam = min(line(fract(at.x)-.5,.007) + line(fract(at.y)-.5,.01), 1.);
    float blot = sin(pos.x*1.3+sin(pos.y*2.1))*sin(pos.y*1.7+sin(pos.x*.9));
    vec3 color = tar * (.9+.1*blot) * (1.-.6*seam) * (.09 + .16*near);
    float bit = step(.985, fract(sin(dot(floor(pos*vec2(26.,20.)),vec2(12.99,78.23)))*43758.5));
    vec2 from = vec2(pos.x + ${(-LAMP.x / 100).toFixed(2)}, (pos.y + 4.3)*1.5);
    float pool = 1. - smoothstep(1.7,3.4,length(from));
    color += lamp * (.16*pool + .1*exp(-dot(from,from)*.05)) * (1.-.5*seam) + paint*bit*pool*.2;
    color += shine(pos, vec2(.012,.06)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 980, h: 760, at: [LAMP.x, LAMP.y], color: light, lit: true, does: shines({ seen: 0.14, by: 0.012, every: 4.9, dips: 17 }) },
    // The grinder runs on: its sparks, and some that fall further.
    { w: 260, h: 220, at: [CUT.x - 20, CUT.y + 10], color: "#ff9a3c", lit: true, does: shines({ seen: 0.6, by: 0.16, every: 1.3 }) },
    { w: 116, h: 100, at: [CUT.x - 6, CUT.y + 2], hold: [100, 8], lit: true, does: shines({ seen: 0.8, by: 0.2, every: 0.9 }), paint: fan },
    ...([[-14, 0, 1.4], [-34, 0.3, 1.6], [-58, 0.62, 1.5], [-84, 0.15, 1.9], [-26, 0.8, 1.7]] as const).map(([dx, late, every]): Part => ({ w: 7, h: 16, at: [CUT.x + dx, CUT.y + 16], hold: [3.5, 0], lit: true, does: drip({ falls: FLOOR - CUT.y - 26, every, late }), paint(pen) { pen.fillStyle = "#ffd27a"; pen.beginPath(); pen.ellipse(3.5, 8, 3, 7.5, 0, 0, TAU); pen.fill(); } })),
  ],
};
