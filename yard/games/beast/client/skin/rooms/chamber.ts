import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// SCP-173's chamber (2026-12-23), seen from the corridor through its open door: a box of bare concrete with one lamp. It is
// mopped by two people while a third looks at the statue; the mop is still in its bucket and half the floor is done. What
// the statue stands on has scraped the floor in short straight lengths, each one nearer the door than the last.

const { deep, light, signal } = ROOM_INKS.chamber;

/** Its mouth in the wall: its middle, half its width, its top; and the height the lines into the depth run together at. */
const MOUTH = { x: -540, half: 258, top: 44, far: 236 } as const;
/** How much smaller a thing is at the back of it, `deep` 1, than at the door. */
const shrunk = (into: number): number => 1 / (1 + 1.55 * into);
/** A point in the chamber: `u` across from -1 to 1, `into` it from 0 to 1, `up` off its floor in px at the door. */
const at = (u: number, into: number, up = 0): readonly [number, number] => { const s = shrunk(into); return [MOUTH.x + MOUTH.half * u * s, MOUTH.far + (FLOOR - MOUTH.far - up) * s]; };
const TALL = FLOOR - MOUTH.top;

/** Where the statue has stood, from its corner to the door: a stop is how far across and how far in. */
const STOPS = [[-0.42, 0.94], [-0.3, 0.6], [-0.46, 0.34], [-0.34, 0.14], [-0.4, -0.08]] as const;

/** The box: its back, sides, ceiling and floor, each its own grey under the one lamp. */
function box(b: Brush): void {
  const [bl, bt] = at(-1, 1, TALL), [br, bf] = at(1, 1), left = MOUTH.x - MOUTH.half, right = MOUTH.x + MOUTH.half;
  b.rect(left, MOUTH.top, 2 * MOUTH.half, TALL, "#c2cad1");
  b.shape(b.across(left, bl, "#676a6e", "#9da3a9"), [left, MOUTH.top], [bl, bt], [bl, bf], [left, FLOOR]);
  b.shape(b.across(br, right, "#b0b7bd", "#73787b"), [right, MOUTH.top], [br, bt], [br, bf], [right, FLOOR]);
  b.shape(b.shade(MOUTH.top, bt, "#626569", "#b0b7bd"), [left, MOUTH.top], [right, MOUTH.top], [br, bt], [bl, bt]);
  b.rect(bl, bt, br - bl, bf - bt, b.shade(bt, bf, "#ccd4db", "#b6bdc3", "#8d9297"));
  b.shape(b.shade(bf, FLOOR, "#bec5cc", "#bcc3ca", "#999fa4"), [bl, bf], [br, bf], [right, FLOOR], [left, FLOOR]);
  // The boards it was cast in, on the back and along both sides.
  for (let k = 1; k < 4; k++) { const y = bt + ((bf - bt) * k) / 4; b.rect(bl, y, br - bl, 2, "#72777a70"); for (const u of [-1, 1]) b.stroke("#51535680", 3, at(u, 0, (TALL * k) / 4), at(u, 1, (TALL * k) / 4)); }
  for (const into of [0.18, 0.42]) for (const u of [-1, 1]) b.stroke("#51535680", 3, at(u, into), at(u, into, TALL));
  for (const [u, up] of [[-0.5, 0.36], [0.5, 0.36], [-0.5, 0.86], [0.5, 0.86]] as const) b.oval(...at(u, 1, TALL * up), 4, 4, "#626569");
}

/** The half nobody has got to: dry rust-brown, brushed about by what was dragged through it. */
function stains(b: Brush, random: () => number): void {
  const edge = Array.from({ length: 9 }, (_, k) => at(0.06 + 0.1 * Math.sin(k * 2.1), 1 - k / 8));
  b.shape(b.shade(at(0, 1)[1], FLOOR, "#9a4a30b0", "#8a3a24d8", "#5e2418f0"), at(-1, 1), ...edge, at(-1, 0));
  for (let k = 0; k < 26; k++) {
    const u = -0.95 + random() * 0.95, into = random() * 0.95, s = shrunk(into);
    b.oval(...at(u, into), (20 + random() * 60) * s, (7 + random() * 16) * s, k % 3 === 0 ? "#3f1510a0" : "#a8553680");
  }
  // On the wall beside it, as high as somebody could reach.
  for (const [into, up, long] of [[0.1, 250, 90], [0.24, 210, 130], [0.46, 260, 80], [0.7, 190, 110]] as const) b.stroke("#7a3020a8", 12 * shrunk(into), at(-1, into, up), at(-1, into + 0.05, up - long));
}

/** The other half, wet from the mop: its strokes to and fro, and the lamp in them. */
function mopped(b: Brush): void {
  for (let k = 0; k < 6; k++) { const into = 0.86 - k * 0.15; b.stroke("#f5ffffb0", 7 * shrunk(into), at(0.1, into), at(0.5, into - 0.045), at(0.92, into - 0.01)); b.stroke("#84898e90", 4 * shrunk(into), at(0.12, into - 0.05), at(0.5, into - 0.09), at(0.9, into - 0.06)); }
}

/** The scrapes: what it stands on has two edges, and each length ends in the dust it pushed before it. */
function scrapes(b: Brush): void {
  for (const [k, [u, into]] of STOPS.entries()) {
    const next = STOPS[k + 1];
    if (next === undefined) break;
    const [nu, ni] = next, to = 0.8, end = [u + (nu - u) * to, into + (ni - into) * to] as const, s = shrunk(end[1]);
    for (const off of [-0.13, 0.13]) {
      const from = at(u + off, into), stop = at(end[0] + off, end[1]);
      b.stroke("#35110b", 22 * s, from, stop);
      b.stroke("#c98f72", 3 * s, [from[0] + 10 * s, from[1] - 1], [stop[0] + 10 * s, stop[1] - 1]);
    }
    // The dust it pushed, a low ridge on the side it went to.
    for (const off of [-0.13, 0.13]) { const [x, y] = at(end[0] + off, end[1]); b.oval(x, y + 4 * s, 26 * s, 8 * s, "#35110b90"); b.oval(x - 2 * s, y, 24 * s, 7 * s, "#b98468"); }
  }
}

/** The mop, stood up in the last wet it made, and its bucket behind it. */
function mop(b: Brush, pen: Pen): void {
  const [x, y] = at(0.62, 0.36), s = shrunk(0.36), w = 78 * s, h = 112 * s;
  b.oval(x - 8, y + 2, w * 1.2, 16 * s, "#4a443a80");
  b.form(b.across(-w, w, "#ffd75e", "#efae2c", "#9c6212"), `M${-w} ${-h}H${w}L${w * 0.78} 0H${-w * 0.78}Z`, x, y, 1, ["#3a2410", 6]);
  b.oval(x, y - h, w, 13 * s, "#6b3020");
  b.stroke("#5d5648", 5 * s, [x - w, y - h], [x - w * 0.86, y - h * 0.42], [x + w * 0.8, y - h * 0.42], [x + w, y - h]);
  for (const dx of [-0.6, 0.6]) disc(pen, x + dx * w, y + 6 * s, 11 * s, "#2c261e");
  // The mop leans on the bucket's rim with its head on the floor before it, its cords lying where the last stroke left them.
  const [hx, hy] = at(0.24, 0.17), r = shrunk(0.17), top = [x + 58 * s, y - 560 * s] as const;
  b.oval(hx + 4, hy + 4, 92 * r, 20 * r, "#ffffffa0");
  b.stroke("#4b2a12", 17 * r, [hx, hy - 46 * r], top);
  b.stroke("#e3a052", 9 * r, [hx, hy - 46 * r], top);
  for (let k = 0; k < 13; k++) { const t = (k - 6) / 6, long = 74 + 14 * Math.sin(k * 2.7); b.stroke(["#b7a98f", "#efe6d2", "#d3c6ad"][k % 3]!, 10 * r, [hx + t * 15 * r, hy - 44 * r], [hx + t * 46 * r, hy - 20 * r], [hx + t * long * r, hy + (6 + 7 * (1 - t * t)) * r]); }
  b.round(hx - 25 * r, hy - 58 * r, 50 * r, 20 * r, 6 * r, "#8a4b2c");
}

/** The lamp, behind its wire: hung low enough to be seen under the dark that the page lays along its top. */
function lamp(b: Brush): void {
  const [x, top] = at(0, 0.36, TALL), s = shrunk(0.36), y = top + 96;
  for (const dx of [-70, 70]) b.rect(x + dx * s - 2, top, 4, y - top + 16 * s, "#4b5258");
  b.round(x - 104 * s, y + 4 * s, 208 * s, 16 * s, 6 * s, "#4b5258");
  b.round(x - 92 * s, y + 18 * s, 184 * s, 28 * s, 12 * s, "#ffffff");
  for (let k = -3; k <= 3; k++) b.rect(x + k * 26 * s - 1.5, y + 16 * s, 3, 36 * s, "#7a838a");
}

/** The wall about the mouth: cast concrete in tall slabs, a deep frame, a yellow and black sill. */
function outside(b: Brush, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#626669", "#73777a", "#46484a"));
  for (let x = -1920, k = 0; x < 1920; x += 320, k++) {
    b.rect(x, 0, 320, FLOOR, k % 2 === 0 ? "#f5ffff0c" : "#00000012");
    b.rect(x - 4, 0, 8, FLOOR, "#262829");
    b.rect(x + 4, 0, 3, FLOOR, "#9aa0a5");
    for (const y of [150, 430]) for (const dx of [70, 250]) { b.oval(x + dx, y, 11, 11, "#262829"); b.oval(x + dx + 1, y + 2, 8, 8, "#4c4f51"); }
    const from = x + 40 + random() * 200;
    b.shape(b.shade(0, 330, "#26282960", "#26282900"), [from, 0], [from + 60, 0], [from + 44, 200 + random() * 130], [from + 20, 200]);
  }
  for (const y of [290, 572]) { b.rect(-1920, y, 3840, 5, "#262829b0"); b.rect(-1920, y + 5, 3840, 2, "#9aa0a560"); }
}

/** The frame, thick as a man is long, and the door on it, open as far as it goes. */
function frame(b: Brush): void {
  const left = MOUTH.x - MOUTH.half, right = MOUTH.x + MOUTH.half, d = 58;
  b.rect(left - d - 18, 0, 2 * (MOUTH.half + d + 18), FLOOR, "#1a1a1b");
  b.shape(b.across(left - d, left, "#81868a", "#cad2d9"), [left - d, 0], [left, MOUTH.top], [left, FLOOR], [left - d, FLOOR]);
  b.shape(b.across(right, right + d, "#cad2d9", "#81868a"), [right + d, 0], [right, MOUTH.top], [right, FLOOR], [right + d, FLOOR]);
  b.shape(b.shade(0, MOUTH.top, "#717578", "#cad2d9"), [left - d, 0], [right + d, 0], [right, MOUTH.top], [left, MOUTH.top]);
  // The door: a slab of steel, its near edge toward us.
  const x0 = right + d + 8, x1 = x0 + 292;
  b.shape("#111212", [x0 - 6, 4], [x1 + 64, -30], [x1 + 64, FLOOR + 10], [x0 - 6, FLOOR]);
  b.shape(b.across(x0, x1, "#61676b", "#949ca2", "#747b80"), [x0, 10], [x1, -24], [x1, FLOOR + 4], [x0, FLOOR]);
  b.shape(b.across(x1, x1 + 54, "#c7d1d9", "#838a90"), [x1, -24], [x1 + 54, -24], [x1 + 54, FLOOR + 4], [x1, FLOOR + 4]);
  for (const y of [120, 350, 580]) { b.shape("#43474a", [x0 + 14, y], [x1 - 16, y - 12], [x1 - 16, y + 40], [x0 + 14, y + 44]); b.shape("#acb6bd", [x0 + 14, y], [x1 - 16, y - 12], [x1 - 16, y - 5], [x0 + 14, y + 6]); }
  for (const y of [40, 230, 460, 660]) b.round(x1 + 44, y, 40, 30, 8, b.across(x1 + 44, x1 + 84, "#e8f2fb", "#8e959b"));
  for (const y of [96, 330, 566]) b.round(right + d - 18, y, 40, 70, 10, b.across(right + d - 18, right + d + 22, "#aab2b9", "#3c3f42"));
}

export const chamber: Room = {
  wall(pen) {
    const b = brush(pen, ROOM_INKS.chamber), random = randomSource(173);
    outside(b, random);
    frame(b);
    dusk(pen, "14 17 20", { x: MOUTH.x, y: 330, w: 420, h: 480 }, { top: 0.44, low: 0.36, side: 0.24, most: 0.86 });
    const mouth = new Path2D(`M${MOUTH.x - MOUTH.half} ${MOUTH.top}H${MOUTH.x + MOUTH.half}V${FLOOR}H${MOUTH.x - MOUTH.half}Z`);
    b.within(mouth, () => { box(b); stains(b, random); mopped(b); scrapes(b); lamp(b); mop(b, pen); b.glow(MOUTH.x, 210, 210, 170, `${light}48`); });
    b.caution(MOUTH.x - MOUTH.half - 58, FLOOR - 26, 2 * MOUTH.half + 116, 26);
    b.glow(MOUTH.x, 320, 620, 500, `${light}1c`);
    b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}80`));
  },
  tints: { slab: "#7f858a", gap: "#14171a", lamp: light, rust: signal },
  // Slabs of the same concrete, and the light of the open door lying on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(3.2,1.7), f = fwidth(at) + .001;
    vec2 edge = min(fract(at), 1.-fract(at)) / (f + .008);
    vec3 color = mix(gap, slab, smoothstep(.2,1.2,min(edge.x,edge.y))) * (.1 + .16*near);
    float from = pos.x + 5.4, spill = exp(-pow(abs(from) / (2.7 + .9*(pos.y+6.)), 4.)) * exp(-(pos.y+6.)*.42);
    color += lamp * .3 * spill;
    color += shine(pos, vec2(.01,.05)) * .1;
    return color * (.86+.3*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const glow = patch({ x: MOUTH.x - 420, y: -120, w: 840, h: 760 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // The lamp hums: it is never quite still, and never out.
    return (time) => { glow.material.opacity = 0.16 + 0.03 * Math.sin(time * 2.1) * Math.sin(time * 9.7); };
  },
};
