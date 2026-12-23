import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// The deep store (2026-12-23): crates to the ceiling, every one shut and marked, under one lamp that has been knocked and
// still swings. Something in here hides in a crate: one lid is up, and the lace of a left shoe hangs out of it.

const { deep, light, signal } = ROOM_INKS.crates;

/** Where the lamp hangs from, how long its cord is, and how far to one side it is when the room is held still. */
const LAMP = { x: -520, long: 206, still: 0.12 } as const;
/** The crate with its lid up. */
const OPEN = { x: -470, y: 318, w: 330, h: 196 } as const;

/** The paints a crate comes in: its light side, its face, its dark, and what is printed on it. */
const PAINTS = [["#7f8c52", "#66723f", "#3d4727", "#e9e3bd"], ["#6f7b48", "#586337", "#343d22", "#e9e3bd"], ["#c39a5c", "#a57d45", "#6a4c28", "#4a2f16"], ["#b18a50", "#94703d", "#5d4324", "#4a2f16"], ["#8a8f80", "#6e7366", "#42463d", "#2a2d26"]] as const;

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
  // No numbers low on the wall, where the fight has its own.
  mark(b, pen, what === 3 && y + h / 2 > 400 ? 2 : what, x + w / 2, y + h / 2, Math.min(1.5, h / 150), ink, n);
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
      crate(b, pen, x, y - h, wide, h, own && y !== FLOOR ? 2 : kind, turn++ % 4, n++);
      y -= h;
    }
    x += wide;
  }
  // The one that is open: its lid on its back edge, the dark in it, and a lace over its side.
  const { x, y, w } = OPEN;
  b.rect(x, 0, w, y, b.shade(0, y, "#14170e", "#0a0b07"));
  b.shape(b.shade(y - 120, y, "#d7ad6c", "#8b6838"), [x + 10, y - 34], [x + w - 34, y - 122], [x + w - 6, y - 104], [x + 14, y - 8]);
  b.stroke("#5d4324", 5, [x + 14, y - 8], [x + w - 6, y - 104]);
  b.stroke("#fff4d2", 7, [x + 92, y - 14], [x + 78, y + 34], [x + 96, y + 78], [x + 74, y + 120]);
  b.stroke("#fff4d2", 7, [x + 108, y - 16], [x + 124, y + 26], [x + 110, y + 56]);
  b.form("#4a2415", "M-40 0C-42 -34 -12 -44 8 -34C30 -22 58 -20 62 0Z", x + 122, y + 4, 1.5);
  b.form("#8f4d2b", "M-32 -10C-32 -30 -10 -36 6 -28C20 -20 34 -18 42 -12Z", x + 122, y + 2, 1.5);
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
    float over = length(vec2(pos.x + 5.2 - .9*cos(clock*1.35)*${LAMP.still * 6}, (pos.y + 3.7)*1.35));
    color += lamp * (.7 + .3*seam) * .2 * exp(-over*over*.12);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const w = 180, h = 260;
    const swinging = patch({ x: LAMP.x - w / 2, y: 0, w, h }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => { pen.translate(w / 2, 0); lamp(pen); }) }));
    const pool = patch({ x: LAMP.x - 560, y: -180, w: 1120, h: 860 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const a = LAMP.still * Math.cos(time * 1.35), at = (d: number): readonly [number, number] => [(LAMP.x + d * Math.sin(a)) / 100, (540 - d * Math.cos(a)) / 100];
      const [x, y] = at(h / 2), [px, py] = at(LAMP.long + 40);
      swinging.rotation.z = a;
      swinging.position.set(x, y, swinging.position.z);
      pool.position.set(px, py, pool.position.z);
      pool.material.opacity = 0.24;
    };
  },
};
