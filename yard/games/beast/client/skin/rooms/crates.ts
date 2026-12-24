import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// The deep store (2026-12-24, asked for so): crates to the ceiling, every one shut and marked, under one lamp that has been
// knocked and still swings. One lid is up, and four long claw marks go over that crate's lip.

const { deep, light, signal } = ROOM_INKS.crates;

/** Where the lamp hangs from, how long its cord is, and how far to one side it is when the room is held still. */
const LAMP = { x: -520, long: 206, still: 0.12 } as const, SWINGS = 4.6;
/** The crate with its lid up. */
const OPEN = { x: -470, y: 318, w: 330, h: 196 } as const;

/** The paints a crate comes in: its light side, its face, its dark, and what is printed on it. */
const PAINTS = [["#7f8c52", "#66723f", "#3d4727", "#e9e3bd"], ["#6f7b48", "#586337", "#343d22", "#e9e3bd"], ["#c39a5c", "#a57d45", "#6a4c28", "#4a2f16"], ["#b18a50", "#94703d", "#5d4324", "#4a2f16"], ["#8a8f80", "#6e7366", "#42463d", "#2a2d26"]] as const;

/** For a crate with nothing printed on it. */
const NOTHING = 4;
/** What is printed on a crate: this way up, a glass, an umbrella, a number, or how many there are. */
function mark(b: Brush, pen: Pen, kind: number, x: number, y: number, s: number, ink: string, n: number): void {
  pen.save();
  pen.globalAlpha = 0.8;
  if (kind === 0) for (const dx of [-26, 26]) b.form(ink, "M0 -34L20 -8H8V30H-8V-8H-20Z", x + dx * s, y, s);
  else if (kind === 1) b.form(ink, "M-20 -34H20C22 -8 14 4 4 7V26H18V33H-18V26H-4V7C-14 4 -22 -8 -20 -34Z", x, y, s);
  else if (kind === 2) { b.form(ink, "M-36 0C-32 -44 32 -44 36 0C26 -9 18 -9 12 0C6 -9 -6 -9 -12 0C-18 -9 -26 -9 -36 0Z", x, y, s); b.stroke(ink, 5 * s, [x, y - 6 * s], [x, y + 28 * s], [x + 10 * s, y + 32 * s]); }
  else b.text(String(n), x, y + 20 * s, 56 * s, ink);
  pen.restore();
}

function crate(b: Brush, pen: Pen, x: number, y: number, w: number, h: number, kind: number, what: number, n: number): void {
  const [lit, face, dark, ink] = PAINTS[kind]!, rail = 26;
  b.rect(x, y, w, h, "#0d0f0a");
  b.round(x + 3, y + 3, w - 6, h - 5, 4, face);
  const boards = Math.max(3, Math.round((h - 2 * rail) / 40)), high = (h - 2 * rail) / boards;
  for (let k = 0; k < boards; k++) {
    const top = y + rail + k * high;
    b.rect(x + 4, top, w - 8, high - 3, b.shade(top, top + high, lit, face));
    b.rect(x + 4, top + high - 4, w - 8, 4, dark);
  }
  for (const top of [y + 4, y + h - rail - 3]) { b.rect(x + 4, top, w - 8, rail, b.shade(top, top + rail, lit, face)); b.rect(x + 4, top + rail - 2, w - 8, 5, `${dark}aa`); }
  for (const side of [x + 4, x + w - rail - 4]) {
    b.rect(side + 5, y + 4, rail, h - 8, `${dark}88`);
    b.rect(side, y + 4, rail, h - 8, b.across(side, side + rail, lit, face));
    for (const [dx, dy] of [[8, 12], [18, 12], [8, h - 20], [18, h - 20]] as const) disc(pen, side + dx, y + dy, 2.6, dark);
  }
  // No numbers low on the wall, where the fight has its own; and nothing printed under the claw marks.
  if (what !== NOTHING) mark(b, pen, what === 3 && y + h / 2 > 400 ? 2 : what, x + w / 2, y + h / 2, Math.min(1.5, h / 150), ink, n);
}

/** The lamp about where it hangs from, its cord straight down. */
function lamp(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.crates), y = LAMP.long;
  b.rect(-3, 0, 6, y - 40, "#0c0d09");
  b.round(-13, y - 56, 26, 30, 7, "#23261a");
  b.form(b.shade(y - 36, y + 18, "#5f6b3c", "#2b311b"), "M-16 -36H16C24 -14 66 -4 74 18H-74C-66 -4 -24 -14 -16 -36Z", 0, y, 1);
  b.oval(0, y + 18, 74, 13, "#fff3c4");
  disc(pen, 0, y + 22, 20, "#fffdf0");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.crates), random = randomSource(12);
  b.rect(-1920, 0, 3840, 1080, "#0d0f0a");
  // Stacked from the floor up, each stack its own way, to where the ceiling stops them.
  let n = 9871, turn = 0;
  for (let x = -1920; x < 1920;) {
    const w = x < OPEN.x && x + 420 > OPEN.x ? OPEN.x - x : 232 + Math.floor(random() * 5) * 28, own = x === OPEN.x;
    const wide = own ? OPEN.w : w;
    for (let y = FLOOR; y > -10;) {
      const h = own ? (y === FLOOR ? FLOOR - OPEN.y - OPEN.h : y > OPEN.y + 10 ? OPEN.h : 170) : 128 + Math.floor(random() * 4) * 30;
      if (own && y <= OPEN.y) break;
      const kind = Math.floor(random() * PAINTS.length);
      crate(b, pen, x, y - h, wide, h, own && y !== FLOOR ? 2 : kind, own && y !== FLOOR ? (turn++, NOTHING) : turn++ % 4, n++);
      y -= h;
    }
    x += wide;
  }
  // The one that is open: its lid on its back edge, the dark in it, and the claw marks over its lip.
  const { x, y, w } = OPEN;
  b.rect(x, 0, w, y, b.shade(0, y, "#14170e", "#0a0b07"));
  b.shape(b.shade(y - 120, y, "#d7ad6c", "#8b6838"), [x + 10, y - 34], [x + w - 34, y - 122], [x + w - 6, y - 104], [x + 14, y - 8]);
  b.stroke("#5d4324", 5, [x + 14, y - 8], [x + w - 6, y - 104]);
  for (const [dx, long, bow] of [[104, 140, -30], [152, 172, -34], [200, 166, -32], [246, 128, -24]] as const) {
    const gash = (w: number): string => `M${-w} 0C${-w + 7} ${long * 0.34} ${bow * 0.3 - w} ${long * 0.66} ${bow} ${long}C${bow * 0.3 + w * 1.1} ${long * 0.7} ${w + 9} ${long * 0.34} ${w} 0Z`;
    // It goes through the lip; the wood is bare along it on the side the light falls on, and stands up in two splinters.
    b.form("#ffe6ac", gash(11), x + dx + 7, y + 2, 1);
    b.form("#1c0f07", gash(11), x + dx, y + 2, 1);
    b.form("#0d0f0a", "M-17 -1H17L9 15H-9Z", x + dx, y - 1, 1);
    b.form("#ffe6ac", `M0 0C8 -12 12 -20 13 -34C20 -20 18 -4 8 12Z`, x + dx + 12, y + long * 0.44, 1);
    b.form("#d7ad6c", `M0 0C-10 -8 -15 -16 -18 -28C-6 -24 2 -12 4 6Z`, x + dx - 6 + bow * 0.2, y + long * 0.62, 1);
  }
  // A net thrown over the far stack, and the tape that says what may not be moved.
  for (let k = 0; k < 12; k++) { b.stroke("#d8c98a55", 4, [1090 + k * 46, 0], [960 + k * 46, 420]); b.stroke("#d8c98a55", 4, [960 + k * 46, 0], [1090 + k * 46, 420]); }
  dusk(pen, "12 14 16", { x: LAMP.x + 20, y: 270, w: 560, h: 300 }, { top: 0.5, low: 0.38, side: 0.24, most: 0.88 });
  b.glow(LAMP.x, 240, 700, 430, `${light}5c`);
  b.glow(LAMP.x, 240, 260, 240, `${signal}66`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}90`));
}

export const crates: Room = {
  wall,
  tints: { board: "#8a7a4c", gap: "#14150e", lamp: "#ffdc84" },
  // Old planks, laid along; the lamp's light goes to and fro on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float row = pos.y * 1.9, lane = floor(row), along = pos.x*.28 + fract(lane*.37)*3.;
    float edge = abs(fract(row) - .5), f = fwidth(row);
    float seam = smoothstep(.5,.5-max(.05,1.5*f),edge) * (1. - line(fract(along)-.5,.004)*.8);
    vec3 color = mix(gap, board*(.72+.5*fract(lane*.61+floor(along+.5)*.27)), .25+.75*seam) * (.07 + .13*near);
    color *= .92 + .1*sin(pos.x*9.+3.*sin(row*2.));
    color += shine(pos, vec2(.02,.09)) * .1;
    float over = length(vec2(pos.x + 5.2 - .9*cos(clock*${(TAU / SWINGS).toFixed(4)})*${LAMP.still * 6}, (pos.y + 3.7)*1.35));
    color += lamp * (.7 + .3*seam) * .2 * exp(-over*over*.12);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // The lamp, and its light with it, on the wall as on the floor.
    { w: 1120, h: 860, at: [LAMP.x, 0], hold: [560, 390 - LAMP.long], color: light, lit: true, does: swing({ by: LAMP.still, every: SWINGS, late: 0.25, seen: 0.24 }) },
    { w: 180, h: 260, at: [LAMP.x, 0], hold: [90, 0], does: swing({ by: LAMP.still, every: SWINGS, late: 0.25 }), paint(pen) { pen.translate(90, 0); lamp(pen); } },
  ],
};
