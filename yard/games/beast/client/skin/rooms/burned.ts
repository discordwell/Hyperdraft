import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// Burned Open (2026-12-23): where he keeps what he has shut, cage by cage in the cold, his mark on every lock; and one with a
// hole burned through its bars. It was a while ago he filled it and a moment ago it was opened: the ends still glow and drip.

const { deep, light, signal } = ROOM_INKS.burned;

/** The cages: how far apart, their top and foot, and between two bars. */
const EVERY = 392, TOP = 58, FOOT = 676, BAR = 38;
/** The one that is open: its middle, and the hole's. */
const OPEN = { x: -512, y: 372, r: 158 } as const;
const PINK = "#e23aae", PINK_LIT = "#f8aade";

/** How far the hole reaches at an angle: burned, not cut. */
const ragged = (a: number): number => OPEN.r * (1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13 + 2));
/** Where the bar at `x` ends over and under the hole; null where it goes by it. */
function ends(x: number): readonly [number, number] | null {
  const dx = x - OPEN.x;
  if (Math.abs(dx) > OPEN.r * 0.98) return null;
  const at = (side: 1 | -1): number => { let y = Math.sqrt(OPEN.r ** 2 - dx * dx); for (let k = 0; k < 3; k++) { const r = ragged(Math.atan2(side * y, dx)); y = Math.sqrt(Math.max(400, r * r - dx * dx)); } return OPEN.y + side * y; };
  return [at(-1), at(1)];
}

/** A bar's steel, `w` wide across at `x`. */
const steel = (b: Brush, x: number, w: number): CanvasGradient => b.across(x - w / 2, x + w / 2, "#33506b", "#a9c6dc", "#5d7f9c", "#1b2f45");

/** One cage. `open`, it is the one with the hole. */
function cage(b: Brush, pen: Pen, x: number, open: boolean, random: () => number): void {
  const left = x - EVERY / 2 + 14, w = EVERY - 28;
  // The dark in it, straw on its floor.
  b.rect(left, TOP, w, FOOT - TOP, b.shade(TOP, FOOT, "#060b14", "#0b1624", "#101f30"));
  pen.strokeStyle = open ? "#7a5636" : "#34455a";
  pen.lineWidth = 4;
  pen.beginPath();
  for (let k = 0; k < 34; k++) { const at = left + 14 + random() * (w - 60), y = FOOT - 8 - random() * 34; pen.moveTo(at, y); pen.lineTo(at + 14 + random() * 34, y + (random() - 0.5) * 22); }
  pen.stroke();
  for (let k = 1; k * BAR < w; k++) {
    const at = left + k * BAR + (w % BAR) / 2 - BAR / 2, cut = open ? ends(at) : null;
    if (cut === null) { b.rect(at - 7, TOP, 14, FOOT - TOP, steel(b, at, 14)); continue; }
    b.rect(at - 7, TOP, 14, cut[0] - TOP, steel(b, at, 14));
    b.rect(at - 7, cut[1], 14, FOOT - cut[1], steel(b, at, 14));
  }
  // The frame, with a rail across where the lock is, and his mark on the lock's plate.
  for (const [y, h] of [[TOP - 16, 30], [FOOT - 12, 28]] as const) b.rect(left - 14, y, w + 28, h, b.shade(y, y + h, "#9dbbd2", "#4d6c88", "#1d3148"));
  for (const at of [left - 14, left + w - 10]) b.rect(at, TOP - 16, 24, FOOT - TOP + 32, b.across(at, at + 24, "#7f9fb8", "#c0d6e6", "#48647e", "#16283c"));
  const lock = left + w - 78, y = open ? 556 : 446;
  b.round(lock + 4, y + 6, 62, 84, 7, "#060b14a0");
  b.round(lock, y, 62, 84, 7, b.shade(y, y + 84, "#b7cddd", "#5b7b95"));
  for (const [color, width] of [[PINK, 6], [PINK_LIT, 1.8]] as const) {
    for (let k = 0; k < 4; k++) b.stroke(color, width, [lock + 14 + k * 10, y + 16], [lock + 12 + k * 10, y + 66]);
    b.stroke(color, width, [lock + 6, y + 54], [lock + 56, y + 28]);
  }
}

/** The ends of the burned bars, from red to white where they stop, and what has run down off them. */
function embers(b: Brush, pen: Pen): void {
  const left = OPEN.x - EVERY / 2 + 14, w = EVERY - 28;
  for (let k = 1; k * BAR < w; k++) {
    const at = left + k * BAR + (w % BAR) / 2 - BAR / 2, cut = ends(at);
    if (cut === null) continue;
    b.rect(at - 7, cut[0] - 92, 14, 92, b.shade(cut[0] - 92, cut[0], "#ff3a1000", "#e0381690", "#ff7a2a", "#ffe9a8"));
    b.rect(at - 7, cut[1], 14, 84, b.shade(cut[1], cut[1] + 84, "#ffe9a8", "#ff7a2a", "#e0381690", "#ff3a1000"));
    // Over the hole they hang in drops; under it they have sunk into themselves.
    b.form("#ffe9a8", "M-7 -6H7V1C7 8 4 11 3.4 16C3 23 -2 23 -2.6 16C-3 11 -7 8 -7 1Z", at, cut[0], 1);
    b.glow(at, cut[0], 62, 58, "#ff6a2246");
    b.glow(at, cut[1], 62, 58, "#ff6a2246");
    b.form("#ffe9a8", "M-10 6C-12 -6 -6 -10 0 -10C6 -10 12 -6 10 6Z", at, cut[1], 1);
  }
  // Down the front of the rail and into the straw: small pools, going from white to red.
  for (const [x, r] of [[-588, 26], [-522, 38], [-446, 22]] as const) { b.oval(x, FOOT + 20, r + 10, 8, "#c9361a"); b.oval(x, FOOT + 19, r, 5.5, "#ff9a3c"); b.oval(x - 3, FOOT + 18, r * 0.5, 3, "#fff0b8"); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.burned), random = randomSource(13);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#12202f", "#1c2f44", "#0d1824"));
  for (let k = -4; k <= 6; k++) { const x = OPEN.x + k * EVERY; if (x > -2150 && x < 2150) cage(b, pen, x, k === 0, random); }
  // Soot over the open one, up its frame and along the ceiling.
  for (const [x, y, w, h] of [[OPEN.x, 120, 250, 170], [OPEN.x + 60, 46, 340, 90], [OPEN.x - 90, 60, 230, 90]] as const) {
    pen.save();
    pen.translate(x, y);
    pen.scale(w, h);
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#020305d0");
    g.addColorStop(0.6, "#02030570");
    g.addColorStop(1, "#02030500");
    disc(pen, 0, 0, 1, g);
    pen.restore();
  }
  // Pipes over all of them, white with cold.
  b.rect(-1920, 0, 3840, 34, b.shade(0, 34, "#d3e4ef", "#7d9bb2", "#2c4359"));
  for (let x = -1880; x < 1920; x += 196) b.rect(x, 0, 14, 38, "#1f3447");
  dusk(pen, "8 14 25", { x: OPEN.x, y: OPEN.y - 20, w: 420, h: 380 }, { top: 0.36, low: 0.48, side: 0.26, most: 0.86 });
  embers(b, pen);
  b.glow(OPEN.x, OPEN.y, 420, 380, `${signal}26`);
  b.glow(OPEN.x, FOOT + 10, 300, 90, `${light}48`);
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}70`));
}

export const burned: Room = {
  wall,
  tints: { slab: "#4f6377", gap: "#0a121d", lamp: "#ff7a30" },
  // Cast concrete, drained toward a long grate; frost on it, and wet where it is warm.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(3.92,2.6) + vec2(.31,.2);
    float seam = min(line(fract(at.x)-.5,.006) + line(fract(at.y)-.5,.008), 1.);
    float blot = sin(pos.x*1.7+sin(pos.y*2.3))*sin(pos.y*1.9+sin(pos.x*1.1));
    vec3 color = mix(slab*(.86+.14*blot), gap, .8*seam) * (.08 + .16*near);
    float over = length(vec2(pos.x + ${(-OPEN.x / 100).toFixed(2)}, (pos.y + 5.1)*1.25)), wet = exp(-over*over*.09);
    color += shine(pos + .01*blot, vec2(.006,.035)) * (.09 + .45*wet);
    color += lamp * wet * (.17 + .015*sin(clock*2.1));
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const heat = patch({ x: OPEN.x - 330, y: OPEN.y - 320, w: 660, h: 640 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // Drop after drop off the bars over the hole, each its own while in letting go.
    const drop = picture(24, 40, (pen) => brush(pen, ROOM_INKS.burned).form("#fff0b8", "M0 -18C2 -6 8 0 8 8C8 14 4 18 0 18C-4 18 -8 14 -8 8C-8 0 -2 -6 0 -18Z", 12, 20, 1, ["#ff7a2a", 4]));
    const drops = [[-568, 3.1, 0], [-530, 4.3, 0.4], [-454, 3.7, 0.75]].map(([x, every, late]) => {
      const left = OPEN.x - EVERY / 2 + 14, w = EVERY - 28, first = left + (w % BAR) / 2 - BAR / 2, bar = first + Math.round((x! - first) / BAR) * BAR;
      return { every: every!, late: late!, from: (ends(bar) ?? [OPEN.y])[0]! + 26, mesh: patch({ x: bar - 7, y: 0, w: 14, h: 24 }, 2, new THREE.MeshBasicMaterial({ map: drop, transparent: true, depthWrite: false })) };
    });
    return (time) => {
      heat.material.opacity = 0.2 + 0.045 * Math.sin(time * 2.1) + 0.02 * Math.sin(time * 5.7);
      for (const { every, late, from, mesh } of drops) {
        const t = ((time / every + late) % 1) * every, hang = 1.1, fall = Math.max(0, t - hang), y = from + 980 * fall * fall;
        mesh.material.opacity = time > 0 && y < FOOT + 10 ? Math.min(1, t / 0.5) : 0;
        mesh.scale.y = (24 * Math.min(1.5, 0.5 + t / 1.6 + fall * 2)) / 100;
        mesh.position.y = (540 - Math.min(y, FOOT + 10)) / 100;
      }
    };
  },
};
