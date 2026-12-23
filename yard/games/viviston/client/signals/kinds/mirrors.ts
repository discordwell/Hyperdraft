// Mirrors of the city, far off: discs of silvered skin in a ring of bone. One after another they turn their light on
// something: on what lies wrapped at the docks, or, as children would, on the craft of their teacher.

import { picture } from "../../fight/foes.ts";
import { unarmed } from "../closed.ts";
import { painting, sizeOf } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Place, Shows, Spot } from "../scene.ts";
import { clamp, comes, mix, nears, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";
import { windows } from "./ships.ts";

const sheet = (w: number, h: number): readonly [HTMLCanvasElement, G] => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext("2d") as G]; };
/** A number that is always the same for these two, from 0 to 1. */
const some = (a: number, b: number): number => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---- what lies wrapped ---- */

/** Its half height along its length, from the left; where the bands are it is drawn in. One sees that it is long and hard, and not what it is. */
const GIRTH = [[0, 0.3], [0.03, 0.44], [0.1, 0.56], [0.24, 0.66], [0.36, 0.98], [0.5, 1], [0.62, 0.9], [0.68, 0.66], [0.84, 0.6], [0.95, 0.5], [0.985, 0.4], [1, 0.26]] as const;
const BANDS = [0.13, 0.39, 0.63, 0.87] as const, BAND = 0.03;
const girth = (u: number): number => { for (let i = 1; i < GIRTH.length; i++) { const [b, y] = GIRTH[i]!, [a, x] = GIRTH[i - 1]!; if (u <= b) return mix(x, y, (u - a) / (b - a)); } return GIRTH.at(-1)![1]; };
/** Its cuts: at both edges of every band, and between two bands where the cloth folds. */
const CUTS: readonly { readonly u: number; readonly band: boolean }[] = [0, ...BANDS, 1].flatMap((b, i, all) => {
  const next = all[i + 1], own = i > 0 && next !== undefined ? [{ u: b - BAND / 2, band: true }, { u: b + BAND / 2, band: false }] : [{ u: b, band: false }];
  if (next === undefined) return own;
  const n = Math.max(2, Math.round((next - b) / 0.075));
  return [...own, ...Array.from({ length: n - 1 }, (_, j) => ({ u: mix(b, next, (j + 1) / n) + 0.012 * (some(i, j) - 0.5), band: false }))];
});
/** How many planes it has round the half that is seen, and how large it is in units: half its height is 1. */
const ROUND = 6, LONG = 6.6;
type V3 = readonly [number, number, number];
const unit = ([x, y, z]: V3): V3 => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
function corner(i: number, j: number): V3 {
  const { u, band } = CUTS[i]!, tied = band || CUTS[i - 1]?.band === true, a = (j / ROUND) * Math.PI, r = girth(u) * (tied ? 0.93 : 1);
  // Nearly square, as something in a frame; between the bands the cloth has its folds.
  const c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c), Math.abs(s) * 0.92, 0.76), fold = tied || i === 0 || i === CUTS.length - 1 ? 0 : 0.17 * (some(i, j + 9) - 0.5);
  return [(u - 0.5) * LONG + (tied ? 0 : 0.1 * (some(i + 3, j) - 0.5)), -c * r * q * (1 + fold * 0.5), s * r * q * 0.8 + fold];
}
/** Which way the light of each mirror comes, and along which stretch of it. */
const LIGHTS: readonly { readonly way: V3; readonly on: number }[] = [{ way: unit([0.62, -0.62, 0.48]), on: 0.9 }, { way: unit([0.5, -0.44, 0.75]), on: 0.66 }, { way: unit([0.3, -0.8, 0.52]), on: 0.45 }, { way: unit([0.7, -0.3, 0.65]), on: 0.22 }, { way: unit([0.45, -0.7, 0.55]), on: 0.06 }];
const CLOTH = [150, 139, 116] as const, STRAP = [138, 98, 66] as const;

/** It as it hangs in the dark, and what each mirror adds to it; `fine` dots to a unit. */
let bundle: { readonly fine: number; readonly sheets: HTMLCanvasElement[] } = { fine: 0, sheets: [] };
const PAD = 0.3, WIDE = LONG + 2 * PAD, HIGH = 2.5 + 2 * PAD;
/** Makes them for this size, one in every picture; false: some are still to come. */
function wrapped(fine: number): boolean {
  if (Math.abs(bundle.fine / fine - 1) > 0.12) bundle = { fine, sheets: [] };
  if (bundle.sheets.length > LIGHTS.length) return true;
  const draw = (color: (n: V3, u: number, band: boolean, seed: number) => string | null): HTMLCanvasElement => {
    const [c, g] = sheet(WIDE * fine, HIGH * fine);
    g.setTransform(fine, 0, 0, fine, (WIDE / 2) * fine, (HIGH / 2) * fine); g.lineJoin = "round"; g.lineWidth = 0.9 / fine;
    for (let i = 0; i + 1 < CUTS.length; i++) for (let j = 0; j < ROUND; j++) {
      const a = corner(i, j), b = corner(i + 1, j), d = corner(i, j + 1), e = corner(i + 1, j + 1), band = CUTS[i]!.band;
      for (const [k, tri] of ((i + j) % 2 === 0 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]).entries()) {
        const [p, q, r] = tri as [V3, V3, V3], s: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], t: V3 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const n = unit([s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]), out = n[2] < 0 ? ([-n[0], -n[1], -n[2]] as const) : n;
        const paint = color(out, (p[0] + q[0] + r[0]) / 3 / LONG + 0.5, band, some(i * 7 + j, k));
        if (paint === null) continue;
        g.fillStyle = paint; g.strokeStyle = paint; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath(); g.fill(); g.stroke();
      }
    }
    return c;
  };
  const of = ([r, g, b]: readonly [number, number, number], much: number): string => `rgb(${Math.round(r * much)},${Math.round(g * much)},${Math.round(b * much)})`;
  // Before that there is only the far sun, on its upper left edges.
  const light = LIGHTS[bundle.sheets.length - 1];
  bundle.sheets.push(light === undefined ? draw((n, _, band, seed) => of(band ? STRAP : CLOTH, 0.13 + 0.05 * seed + 0.2 * Math.max(0, -0.55 * n[0] - 0.8 * n[1] - 0.35))) : draw((n, u, band, seed) => {
    // In few steps, as planes are painted.
    const { way, on } = light, pool = Math.exp(-(((u - on) / 0.17) ** 2)), much = Math.max(0, n[0] * way[0] + n[1] * way[1] + n[2] * way[2]), step = Math.round((much ** 1.5 * pool * 0.92 + 0.05 * (seed - 0.5)) * 7) / 7;
    return step <= 0 ? null : of(band ? STRAP : CLOTH, step);
  }));
  return bundle.sheets.length > LIGHTS.length;
}

/* ---- the mirrors ---- */

/** Where each hangs in the room, how far it is tilted, how round it is seen, and how large. */
const FIVE = [[0.965, 0.2, 0.5, 0.62, 1], [0.9, 0.1, -0.35, 0.74, 0.86], [0.905, 0.315, 0.2, 0.55, 0.94], [0.835, 0.21, -0.7, 0.68, 0.8], [0.965, 0.42, 0.9, 0.6, 0.76]] as const;
const THREE = [[0.93, 0.17, 0.45, 0.66, 0.84], [0.975, 0.28, -0.3, 0.58, 0.74], [0.895, 0.31, 0.7, 0.7, 0.68]] as const;
type Hung = typeof FIVE[number] | typeof THREE[number];
const spot = (at: Place, [x, y]: Hung): Spot => ({ x: mix(at.room.left, at.room.right, x), y: mix(at.room.top, at.room.bottom, y) });
/** How far its light is on, and how much of the flash is left. */
const lights = (t: number, when: number): number => soft(when, when + 60, t);
const flash = (t: number, when: number): number => (t < when ? 0 : 1 - soft(when + 30, when + 210, t));

/** A mirror: seen from its side until it turns, then its silver is to us. */
function mirror(g: G, { x, y }: Spot, [, , tilt, round]: Hung, r: number, t: number, when: number): void {
  const turns = comes(when - 110, when + 10, t), on = lights(t, when), hot = flash(t, when), ry = r * mix(0.2, round, turns);
  g.save(); g.translate(x, y); g.rotate(tilt * mix(1.35, 1, turns));
  g.fillStyle = "#3a352b"; g.beginPath(); g.ellipse(0.06 * r, 0.1 * r, r * 1.2, ry + r * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = "#b3a88c"; g.beginPath(); g.ellipse(0, 0, r * 1.16, ry + r * 0.16, 0, 0, 7); g.fill();
  g.fillStyle = "#1b2529"; g.beginPath(); g.ellipse(0, 0, r * 0.95, ry * 0.92, 0, 0, 7); g.fill();
  if (on > 0) {
    g.globalAlpha = on; g.fillStyle = "#d9d6c4"; g.beginPath(); g.ellipse(0, 0, r * 0.95, ry * 0.92, 0, 0, 7); g.fill();
    g.fillStyle = "#fbf6e4"; g.beginPath(); g.ellipse(-r * 0.12, -ry * 0.12, r * mix(0.6, 0.9, hot), ry * mix(0.55, 0.88, hot), 0, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  g.restore();
  if (hot <= 0) return;
  // Once, small and sharp.
  g.fillStyle = `rgba(255,250,232,${hot})`;
  for (const [a, long] of [[0.12, 3.4], [0.12 + Math.PI / 2, 2.2]] as const) { const c = Math.cos(a), s = Math.sin(a), l = r * long * (0.5 + 0.5 * hot), w = r * 0.13; g.beginPath(); g.moveTo(x + c * l, y + s * l); g.lineTo(x - s * w, y + c * w); g.lineTo(x - c * l, y - s * l); g.lineTo(x + s * w, y - c * w); g.closePath(); g.fill(); }
}
/** Its light on the way, hardly to be seen: from the mirror to what it lies on, `wide` there. */
function shaft(g: G, from: Spot, r: number, to: Spot, wide: number, much: number): void {
  if (much <= 0) return;
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1, nx = -(to.y - from.y) / d, ny = (to.x - from.x) / d, fade = g.createLinearGradient(from.x, from.y, to.x, to.y);
  fade.addColorStop(0, `rgba(240,232,206,${0.34 * much})`); fade.addColorStop(1, `rgba(240,232,206,${0.05 * much})`);
  g.fillStyle = fade; g.beginPath(); g.moveTo(from.x + nx * r * 0.7, from.y + ny * r * 0.7); g.lineTo(to.x + nx * wide, to.y + ny * wide); g.lineTo(to.x - nx * wide, to.y - ny * wide); g.lineTo(from.x - nx * r * 0.7, from.y - ny * r * 0.7); g.closePath(); g.fill();
}
const beam = (t: number, when: number): number => lights(t, when) * (0.3 + 0.7 * flash(t, when));

const small = (at: Place): number => Math.min(at.k, (at.room.bottom - at.room.top) / 300, (at.room.right - at.room.left) / 700);
/** How large a unit of the bundle is. */
const unitOf = (at: Place): number => Math.min((at.room.right - at.room.left) * 0.66 / LONG, (at.room.bottom - at.room.top) * 0.24);
const gift: Shows = (at, t, g) => {
  const { room } = at, u = unitOf(at), r = 12 * small(at), sway = Math.sin(at.now * 0.32), mid = { x: mix(room.left, room.right, 0.42), y: mix(room.top, room.bottom, 0.63) + 3 * at.k * sway }, turn = -0.05 + 0.006 * sway;
  const [dark, ...lit] = bundle.sheets, place = (x: number): Spot => ({ x: mid.x + Math.cos(turn) * (x - 0.5) * LONG * u, y: mid.y + Math.sin(turn) * (x - 0.5) * LONG * u - 0.35 * u });
  if (dark === undefined) return [];
  g.save(); g.globalAlpha = soft(0, 160, t); g.translate(mid.x, mid.y); g.rotate(turn);
  const lay = (c: HTMLCanvasElement): void => g.drawImage(c, (-WIDE / 2) * u, (-HIGH / 2) * u, WIDE * u, HIGH * u);
  lay(dark); g.globalCompositeOperation = "lighter";
  lit.forEach((c, i) => { const much = lights(t, AT.five[i]!) * (1 + 0.25 * flash(t, AT.five[i]!)); if (much > 0) { g.globalAlpha = Math.min(1, much); lay(c); } });
  g.restore();
  g.save(); g.globalAlpha = soft(0, 160, t);
  FIVE.forEach((f, i) => shaft(g, spot(at, f), r * f[4], place(LIGHTS[i]!.on), 0.5 * u, beam(t, AT.five[i]!)));
  FIVE.forEach((f, i) => mirror(g, spot(at, f), f, r * f[4], t, AT.five[i]!));
  g.restore();
  return [];
};

let bright: HTMLCanvasElement | null = null;
/** The hull with light full on it. */
function brightOf(im: HTMLCanvasElement): HTMLCanvasElement {
  if (bright !== null) return bright;
  const [c, g] = sheet(im.width, im.height);
  g.drawImage(im, 0, 0); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.55; g.drawImage(im, 0, 0);
  g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.34; g.fillStyle = "#fff3d4"; g.fillRect(0, 0, c.width, c.height);
  bright = c;
  return c;
}
const teacher: Shows = (at, t, g) => {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = unarmed("court1");
  if (im === null) return [];
  const own = sizeOf(im), long = Math.min(560 * k, wide * 0.62, (tall * 0.98 * own.w) / own.h), high = (long * own.h) / own.w, r = 12 * small(at);
  const him = nears({ x: room.left + wide * 0.1, y: room.bottom - tall * 0.06 }, { x: room.left + wide * 0.4, y: room.top + tall * 0.55 }, t, 560), y = him.y + 3 * k * Math.sin(at.now * 0.5) * soft(700, 1900, t), size = him.size;
  const nod = 0.02 * AT.three.reduce((sum, when) => sum + rings(when, 260, t, 1), 0), turn = mix(-0.2, 0, comes(0, 640, t)) + nod;
  g.save(); g.globalAlpha = soft(0, 120, t);
  // Away from the light it is a dull hull; what the mirrors have lit stays lit a little.
  painting(g, im, him.x, y, high * size, high, turn, Math.max(him.dark, 0.34));
  const all = brightOf(im);
  g.save(); g.translate(him.x, y); g.rotate(turn);
  g.globalAlpha = 0.3 * AT.three.reduce((sum, when) => sum + lights(t, when) / 3, 0); if (g.globalAlpha > 0) g.drawImage(all, (-long / 2) * size, (-high / 2) * size, long * size, high * size);
  g.restore();
  // One window of the row is lit: hers.
  windows(g, im, { x: him.x, y }, long * size, turn, (i) => [i === 3 ? 1 - him.dark : 0, 0]);
  // Each flash runs along the hull once, from its bow to its stern, square to the way it lies.
  const lies = Math.atan2(-0.645 * high, 0.685 * long);
  g.save(); g.translate(him.x, y); g.rotate(turn);
  for (const when of AT.three) {
    const q = clamp((t - when) / 230);
    if (q <= 0 || q >= 1) continue;
    const x = mix(0.4, -0.42, q) * long;
    for (const [half, much] of [[0.075, 0.34], [0.04, 0.42], [0.014, 0.8]] as const) {
      g.save(); g.globalAlpha = much * (1 - q * q); g.rotate(lies); g.beginPath(); g.rect(x - half * long, -high, 2 * half * long, 2 * high); g.clip(); g.rotate(-lies); g.drawImage(all, -long / 2, -high / 2, long, high); g.restore();
    }
  }
  g.restore();
  THREE.forEach((f, i) => { const to = { x: him.x + mix(0.24, 0, i / 2) * long, y: y - mix(0.2, 0.02, i / 2) * high }; shaft(g, spot(at, f), r * f[4], to, 0.05 * long, beam(t, AT.three[i]!)); });
  THREE.forEach((f, i) => mirror(g, spot(at, f), f, r * f[4], t, AT.three[i]!));
  g.restore();
  return [];
};
/** Brings and makes what it needs, a little in every picture; `size` dots to a point. */
export const mirrored = (what: Extract<Happens, { readonly is: "mirrors" }>, size: number): boolean => what.on === "bundle" ? wrapped(86 * size) : (picture("foe/court1") !== null && unarmed("court1") !== null);
export const mirrors = (what: Extract<Happens, { readonly is: "mirrors" }>): Shows => (what.on === "bundle" ? gift : teacher);
