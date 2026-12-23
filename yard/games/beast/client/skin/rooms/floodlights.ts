import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, ball, disc, dusk } from "./strokes.ts";
import { night } from "./yard.ts";

// The Floodlights (2026-12-23): masts of six lamps along the yard's wall, every glass on them broken but one. That one is cracked
// and burning yet, and whatever broke the others is still going round it.

const { deep, light } = ROOM_INKS.floodlights;

/** The mast that burns: its middle, and the lamp on it that does. A mast's lamps stand three across and two down about `HEAD`. */
const MAST = -512, HEAD = 206, APART = 152, R = 64;
const at = (n: number): readonly [number, number] => [((n % 3) - 1) * APART, (Math.floor(n / 3) - 0.5) * APART];
const ON = 4, LAMP = { x: MAST + at(ON)[0], y: HEAD + at(ON)[1] } as const;

/** A lamp with its glass out: the dish behind it, what is left standing in the rim, a dead filament. */
function broken(b: Brush, pen: Pen, x: number, y: number, turn: number): void {
  disc(pen, x, y, R, "#0a1420");
  disc(pen, x, y, R - 5, ball(pen, x, y, R, "#7f9fb0", "#46647a", "#1c2f42"));
  disc(pen, x + 3, y + 5, R - 16, "#0d1a28");
  b.stroke("#8a7a5a", 4, [x - 9, y + 16], [x - 5, y - 4], [x + 6, y - 10]);
  pen.fillStyle = "#bfe4e6b8";
  pen.beginPath();
  for (let k = 0; k < 7; k++) {
    const a = turn + k * 0.82, long = [30, 12, 41, 20, 9, 34, 16][k]!;
    pen.moveTo(x + Math.cos(a) * (R - 6), y + Math.sin(a) * (R - 6));
    pen.lineTo(x + Math.cos(a + 0.26) * (R - 6 - long), y + Math.sin(a + 0.26) * (R - 6 - long));
    pen.lineTo(x + Math.cos(a + 0.5) * (R - 6), y + Math.sin(a + 0.5) * (R - 6));
  }
  pen.fill();
}

/** The one that burns; and the crack across it, over all its light. */
function burning(pen: Pen, x: number, y: number): void {
  disc(pen, x, y, R + 3, "#0a1420");
  disc(pen, x, y, R - 3, ball(pen, x + 12, y + 16, R, "#ffffff", "#f6ffff", "#c5f7ff"));
}
function crack(b: Brush, x: number, y: number): void {
  b.stroke("#2c5a70", 4.6, [x - 54, y - 26], [x - 22, y - 16], [x - 6, y + 4], [x + 22, y + 2], [x + 56, y + 27]);
  b.stroke("#2c5a70", 3.6, [x - 6, y + 4], [x - 16, y + 32], [x - 8, y + 58]);
  b.stroke("#2c5a70", 3, [x - 22, y - 16], [x - 12, y - 46]);
  b.stroke("#2c5a70", 2.6, [x + 22, y + 2], [x + 30, y - 24], [x + 24, y - 40]);
}

/** One mast: its legs and their braces, the ladder's rail, the frame its lamps hang in. `lit`: which burns; `fallen`: which hangs by its cable. */
function mast(b: Brush, pen: Pen, x: number, lit: number, fallen: number): void {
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
    if (n === lit) burning(pen, x + dx, HEAD + dy);
    else if (n === fallen) { disc(pen, x + dx, HEAD + dy, R - 4, "#0a1420"); b.stroke("#0a1420", 6, [x + dx, HEAD + dy], [x + dx + 16, HEAD + dy + 90], [x + dx + 6, HEAD + dy + 164]); broken(b, pen, x + dx + 6, HEAD + dy + 214, 0.4); }
    else broken(b, pen, x + dx, HEAD + dy, n * 1.3 + x);
  }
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
  for (const [x, fallen] of [[-1376, 5], [1010, 3], [1790, 5]] as const) mast(b, pen, x, -1, fallen);
  dusk(pen, "10 19 33", { x: MAST, y: 270, w: 450, h: 380 }, { top: 0.4, low: 0.42, side: 0.26, most: 0.88 });
  // The light, on the air first and then on all that stands about it.
  b.glow(LAMP.x, LAMP.y, 660, 520, `${light}58`);
  b.shape(b.shade(LAMP.y, FLOOR, `${light}66`, `${light}00`), [LAMP.x - 46, LAMP.y + 36], [LAMP.x + 46, LAMP.y + 36], [LAMP.x + 330, FLOOR], [LAMP.x - 330, FLOOR]);
  mast(b, pen, MAST, ON, 5);
  b.glow(LAMP.x, LAMP.y, 330, 280, `${light}7a`);
  b.glow(LAMP.x, LAMP.y, 150, 140, "#ffffff58");
  crack(b, LAMP.x, LAMP.y);
  // Glass on the ground under them.
  pen.fillStyle = "#cdeef2";
  pen.beginPath();
  for (let k = 0; k < 46; k++) { const x = MAST + (random() + random() - 1) * 420, y = 690 + random() * 16, r = 3 + random() * 9; pen.moveTo(x, y); pen.lineTo(x + r, y - r * 0.8); pen.lineTo(x + r * 1.6, y + 2); }
  pen.fill();
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}78`));
}

/** A moth as big as a car, dark against the light. */
function moth(b: Brush): void {
  for (const s of [-1, 1]) b.form("#14283a", `M0 -8C${s * 20} -58 ${s * 88} -66 ${s * 92} -30C${s * 94} -4 ${s * 50} 8 ${s * 18} 8C${s * 52} 16 ${s * 56} 48 ${s * 34} 54C${s * 14} 56 0 26 0 14Z`, 0, 0, 1);
  b.form("#14283a", "M-8 -20C-6 -30 6 -30 8 -20L7 26C4 38 -4 38 -7 26Z", 0, 0, 1);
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
    color += lamp * (.16*pool + .1*exp(-dot(from,from)*.05)) * (1.-.5*seam) + paint*bit*pool*.5;
    color += shine(pos, vec2(.012,.06)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: LAMP.x - 430, y: LAMP.y - 390, w: 860, h: 780 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const dark = picture(200, 140, (pen) => { pen.translate(100, 74); moth(brush(pen, ROOM_INKS.floodlights)); });
    const about = [[0, 1.9, 176, 132, 0.94], [2.6, -1.4, 160, 176, 0.72], [4.4, 2.5, 128, 92, 0.5]].map(([from, speed, rx, ry, size]) => ({ from: from!, speed: speed!, rx: rx!, ry: ry!, size: size!, mesh: patch({ x: 0, y: 0, w: 200, h: 140 }, 3, new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false })) }));
    return (time) => {
      // The current is not what it was: a dip now and then.
      const t = time % 8.3, dip = t > 5 && t < 5.4 ? 0.5 + 0.5 * Math.sin(t * 61) : 1;
      glow.material.opacity = 0.2 * dip;
      // Round the lamp and to its left: on a phone the first thing's number is close on its right, and nothing moves behind that.
      for (const { from, speed, rx, ry, size, mesh } of about) {
        const a = from + time * speed * 0.55, x = LAMP.x - 80 + rx * Math.cos(a), y = LAMP.y + ry * Math.sin(a) + 14 * Math.sin(a * 5.3);
        mesh.position.set(x / 100, (540 - y) / 100, mesh.position.z);
        // Its wings go up and down: narrower, and as wide as they are again.
        mesh.scale.set(2 * size * (0.72 + 0.28 * Math.sin(time * 17 + from * 3)), 1.4 * size, 1);
        mesh.rotation.z = -0.5 * Math.cos(a) * Math.sign(speed);
      }
    };
  },
};
