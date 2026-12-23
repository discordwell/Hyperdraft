// The rooms the story's pictures stand in, drawn in code: each a box seen in perspective from the camera's place, with its
// lamps, their light on the floor, and the dark at its far end. A player of 2026-12-22 found the pictures after the painted
// opening "much poorer": flat strips behind his figure, one corridor for three scenes, the loudspeaker a grey shape over
// a door. `setOf` says which room a scene has, by what its lines name; art.tsx `panel` stands the people in it.
//
// A room is measured in the picture's height, from the eye: X right, Y down, Z away, the picture's own plane at Z = 1.

import type { Size } from "../../../packages/shell/src/game.ts";
import { chalk, eye, inked } from "./ink.ts";
import type { Pt } from "./lines.ts";
import { box, ellipse, flat, n, poly, stroke } from "./lines.ts";
import { PALETTE } from "./skin.tsx";

/**
 * The rooms: a row of cells going away (`hall`; `shut`: every door of it shut and chalked, his block once he has filled
 * it; `dark`: its lamps out), the night shift's lockers, and Cell Nine, its walls covered in tally marks.
 */
export type RoomSet = "hall" | "shut" | "dark" | "lockers" | "tally";

/** What a scene's lines name, by the scene's key; a scene of the Deep Cells that names no room of its own is in the hall. */
const SETS: Readonly<Record<string, RoomSet>> = {
  "a1-mid": "lockers",
  "a1-locker": "lockers",
  "a1-late": "tally",
  "a1-ninety": "dark",
  "a2-home": "shut",
  "a3-home": "shut",
};
export const setOf = (scene: string): RoomSet => SETS[scene] ?? "hall";

// ---- the camera ---------------------------------------------------------------------------------------------------------

/** The eye's height in the picture, and the floor and the ceiling below and above it. */
const EYE = 0.4;
const FLOOR = 0.6;
const CEIL = -0.62;
/** A cell's door is this tall. */
const DOOR = 0.98;

type At = (x: number, y: number, z: number) => Pt;
const camera =
  ({ w, h }: Size): At =>
  (x, y, z) => [w / 2 + (x / z) * h, h * EYE + (y / z) * h];

/** How far away the floor is where the picture's row `foot` (a share of its height) shows it. */
export const depthAt = (foot: number): number => FLOOR / (foot - EYE);

/** Where a figure's feet stand in the picture, as a share of its height: near the camera, all of him in sight. */
export const NEAR_FOOT = 0.965;

/** The light and the dark of a picture: its gradients, named by the picture so two on a page keep their own. */
function defs(id: string): string {
  const radial = (name: string, ink: string, stops: readonly (readonly [number, number])[], at = ""): string => `<radialGradient id="${name}-${id}"${at}>${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${ink}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
  const linear = (name: string, ink: string, from: number, to: number): string => `<linearGradient id="${name}-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink}" stop-opacity="${from}"/><stop offset="1" stop-color="${ink}" stop-opacity="${to}"/></linearGradient>`;
  return `<defs>${
    radial("glow", PALETTE.creamLight, [[0, 0.85], [0.35, 0.4], [1, 0]]) +
    radial("pool", PALETTE.creamLight, [[0, 0.6], [0.5, 0.28], [1, 0]]) +
    radial("warm", PALETTE.highlight, [[0, 0.62], [0.4, 0.26], [1, 0]]) +
    radial("far", PALETTE.deep, [[0, 0.8], [0.45, 0.42], [1, 0]]) +
    radial("edge", PALETTE.deep, [[0, 0], [0.62, 0], [1, 0.62]], ' cx="0.5" cy="0.46" r="0.72"') +
    radial("night", PALETTE.night, [[0, 0.18], [0.45, 0.46], [1, 0.84]], ' cx="0.42" cy="0.62" r="0.75"') +
    radial("under", PALETTE.deep, [[0, 0.62], [0.55, 0.4], [1, 0]]) +
    linear("shaft", PALETTE.creamLight, 0.3, 0) +
    linear("floor", PALETTE.floor, 1, 0)
  }</defs>`;
}
const shade = (d: string, name: string, id: string, opacity = 1): string => `<path d="${d}" fill="url(#${name}-${id})"${opacity === 1 ? "" : ` opacity="${opacity}"`}/>`;
const dim = (d: string, opacity: number, ink: string = PALETTE.deep): string => `<path d="${d}" fill="${ink}" opacity="${opacity}"/>`;

/** The shadow a figure `half` wide to either side throws round its feet. */
export const shadowUnder = (id: string, x: number, foot: number, half: number): string => shade(ellipse(x, foot - half * 0.03, half * 1.12, half * 0.2), "under", id);

/** The dark round a picture's edges, over a place that is not a room of this file (a later act's plate), with its gradients. */
export const edgesOver = (id: string, { w, h }: Size): string => shade(box(0, 0, w, h), "edge", id);
export const lightOf = defs;

// ---- the parts of a room --------------------------------------------------------------------------------------------------

type Room = { readonly id: string; readonly size: Size; readonly at: At; /** Half its width. */ readonly side: number; /** Its far wall. */ readonly back: number; readonly near: number; readonly line: number };

/** A piece of a side wall (`side` -1 left, 1 right) from `z1` to `z2`, `y1` to `y2`. */
const onSide = (r: Room, side: -1 | 1, z1: number, z2: number, y1: number, y2: number): string => poly([r.at(side * r.side, y1, z1), r.at(side * r.side, y1, z2), r.at(side * r.side, y2, z2), r.at(side * r.side, y2, z1)]);
const onBack = (r: Room, x1: number, x2: number, y1: number, y2: number): string => poly([r.at(x1, y1, r.back), r.at(x2, y1, r.back), r.at(x2, y2, r.back), r.at(x1, y2, r.back)]);
const onFloor = (r: Room, x1: number, x2: number, z1: number, z2: number, y = FLOOR): string => poly([r.at(x1, y, z1), r.at(x2, y, z1), r.at(x2, y, z2), r.at(x1, y, z2)]);

type Walls = { readonly wall: string; readonly foot: string; readonly joint: string; /** The tiles' top, or the panelling's. */ readonly dado: number };
const GLOSS: Walls = { wall: PALETTE.wall, foot: PALETTE.tile, joint: PALETTE.tileLight, dado: FLOOR - 0.52 };

/** The bare room: ceiling, walls with their cream band and tiles, the floor's joints going away, each wall in its own shade. */
function shell(r: Room, walls: Walls = GLOSS): string {
  const { at, side, back, near, line } = r;
  const thin = Math.max(1, line * 0.45);
  const wall = (piece: (y1: number, y2: number) => string): string => flat(piece(CEIL, walls.dado), walls.wall) + flat(piece(CEIL, CEIL + 0.17), PALETTE.cream) + flat(piece(walls.dado, FLOOR), walls.foot);
  let out = flat(onFloor(r, -side, side, near, back, CEIL), PALETTE.ceiling);
  out += wall((y1, y2) => onSide(r, -1, near, back, y1, y2)) + wall((y1, y2) => onSide(r, 1, near, back, y1, y2)) + wall((y1, y2) => onBack(r, -side, side, y1, y2));
  // The tiles' joints, and the panelling's.
  const tile = 0.105;
  let joints = "";
  const run = (a: Pt, b: Pt): void => void (joints += `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`);
  for (let y = walls.dado; y < FLOOR - 0.01; y += tile)
    for (const s of [-1, 1] as const) {
      run(at(s * side, y, near), at(s * side, y, back));
      if (s === 1) run(at(-side, y, back), at(side, y, back));
    }
  for (let z = near; z < Math.min(back, 3.2); z += tile * 1.1) for (const s of [-1, 1] as const) run(at(s * side, walls.dado, z), at(s * side, FLOOR, z));
  if (back < 3) for (let x = -side + tile; x < side; x += tile) run(at(x, walls.dado, back), at(x, FLOOR, back));
  out += `<g opacity="0.8">${stroke(joints, walls.joint, thin)}</g>`;
  // The floor, lighter away from the camera, its slabs going away.
  out += flat(onFloor(r, -side, side, near, back), PALETTE.floorLight) + shade(onFloor(r, -side, side, near, back), "floor", r.id, 0.4);
  let slabs = "";
  for (let x = -side + 0.3; x < side; x += 0.45) slabs += `M${at(x, FLOOR, near).map(n).join(" ")}L${at(x, FLOOR, back).map(n).join(" ")}`;
  for (let z = near; z < back; z += 0.45) slabs += `M${at(-side, FLOOR, z).map(n).join(" ")}L${at(side, FLOOR, z).map(n).join(" ")}`;
  out += `<g opacity="0.45">${stroke(slabs, PALETTE.concrete, thin)}</g>`;
  // The side walls out of the lamps' way, and the one ink line where two planes meet.
  out += dim(onSide(r, -1, near, back, CEIL, FLOOR), 0.1) + dim(onSide(r, 1, near, back, CEIL, FLOOR), 0.2);
  let edges = "";
  for (const s of [-1, 1] as const) for (const y of [CEIL, FLOOR]) edges += `M${at(s * side, y, near).map(n).join(" ")}L${at(s * side, y, back).map(n).join(" ")}`;
  edges += onBack(r, -side, side, CEIL, FLOOR);
  return out + `<g opacity="0.55">${stroke(edges, PALETTE.ink, line * 0.8)}</g>`;
}

/** A tube across the ceiling at `z`, and what it lights: the ceiling round it, the air under it and the floor. */
function tube(r: Room, z: number, lit: boolean, half = 0.3): string {
  const { at, id, size } = r;
  const flatTube = inked(onFloor(r, -half, half, z - 0.05, z + 0.05, CEIL + 0.02), lit ? PALETTE.tube : PALETTE.tubeDead, Math.max(1, (r.line * 0.8) / z));
  if (!lit) return flatTube;
  const [cx, cy] = at(0, CEIL, z);
  const [, fy] = at(0, FLOOR, z);
  const k = size.h / z;
  const shaft = poly([at(-half, CEIL, z), at(half, CEIL, z), at(half * 2.3, FLOOR, z), at(-half * 2.3, FLOOR, z)]);
  return shade(ellipse(cx, cy, k * 0.72, k * 0.3), "glow", id) + shade(shaft, "shaft", id, 0.8) + shade(ellipse(cx, fy, k * 0.85, (k * 0.3) / z), "pool", id) + flatTube;
}

/** A cell's door on a side wall: open on the dark with its leaf swung out, or shut, with `marks` of his chalk on it. */
function sideDoor(r: Room, side: -1 | 1, z: number, wide: number, state: "open" | "shut", marks = 0): string {
  const { at, line } = r;
  const top = FLOOR - DOOR;
  const [z1, z2] = [z, z + wide];
  const pen = Math.max(1, line / z);
  const frame = inked(onSide(r, side, z1 - 0.04, z2 + 0.04, top - 0.05, FLOOR), PALETTE.doorDark, pen);
  const share = (a: number, b: number, u: number, v: number): string => onSide(r, side, z1 + wide * a, z1 + wide * b, top + DOOR * u, top + DOOR * v);
  if (state === "open") {
    const leafIn = side * (r.side - 0.36);
    const leaf = poly([at(side * r.side, top, z2), at(leafIn, top, z2 - wide * 0.35), at(leafIn, FLOOR, z2 - wide * 0.35), at(side * r.side, FLOOR, z2)]);
    return frame + flat(share(0, 1, 0, 1), PALETTE.deep) + inked(leaf, PALETTE.door, pen);
  }
  let out = frame + inked(share(0, 1, 0, 1), PALETTE.door, pen) + inked(share(0.28, 0.72, 0.12, 0.27), PALETTE.doorDark, pen * 0.8) + flat(share(0.33, 0.42, 0.14, 0.25), PALETTE.doorLight);
  const [kx, ky] = at(side * r.side, top + DOOR * 0.56, z1 + wide * 0.12);
  out += flat(ellipse(kx, ky, (r.size.h * 0.018) / z, (r.size.h * 0.022) / z), PALETTE.steel);
  for (let i = 0; i < marks; i++) {
    const a = at(side * r.side, top + DOOR * 0.36, z1 + wide * (0.26 + i * 0.14));
    const b = at(side * r.side, top + DOOR * 0.5, z1 + wide * (0.24 + i * 0.14));
    out += chalk(`M${a.map(n).join(" ")}L${b.map(n).join(" ")}`, Math.max(1.5, (r.size.h * 0.009) / z));
  }
  return out;
}

/** The Site's horn on the wall, for a voice heard over it (the Director's, from the shelters), sounding: its bracket at (`x`, `y`), `s` high. */
export function loudspeaker(x: number, y: number, s: number, left = true): string {
  const line = Math.max(1.5, s * 0.045);
  const mouth = -s * 0.62;
  const horn = `M${n(-s * 0.1)} ${n(-s * 0.13)}C${n(-s * 0.32)} ${n(-s * 0.16)} ${n(-s * 0.48)} ${n(-s * 0.3)} ${n(mouth)} ${n(-s * 0.46)}L${n(mouth)} ${n(s * 0.46)}C${n(-s * 0.48)} ${n(s * 0.3)} ${n(-s * 0.32)} ${n(s * 0.16)} ${n(-s * 0.1)} ${n(s * 0.13)}Z`;
  const plate = inked(box(s * 0.3, -s * 0.36, s * 0.13, s * 0.72), PALETTE.steelDark, line) + inked(box(s * 0.12, -s * 0.07, s * 0.2, s * 0.14), PALETTE.steelDark, line);
  const body = inked(horn, PALETTE.steel, line) + inked(`M${n(-s * 0.12)} ${n(-s * 0.2)}h${n(s * 0.26)}v${n(s * 0.4)}h${n(-s * 0.26)}Z`, PALETTE.steelDark, line);
  const rim = inked(ellipse(mouth, 0, s * 0.17, s * 0.48), PALETTE.paper, line) + flat(ellipse(mouth - s * 0.01, 0, s * 0.115, s * 0.37), PALETTE.deep) + flat(ellipse(mouth + s * 0.05, 0, s * 0.05, s * 0.13), PALETTE.steelDark);
  const waves = [0.3, 0.52, 0.74].map((d, i) => `<g opacity="${n(0.95 - i * 0.25)}">${stroke(`M${n(mouth - s * d * 0.8)} ${n(-s * (0.2 + d * 0.42))}Q${n(mouth - s * (d * 0.8 + 0.2))} 0 ${n(mouth - s * d * 0.8)} ${n(s * (0.2 + d * 0.42))}`, PALETTE.paper, line * 1.2)}</g>`).join("");
  return `<g data-who="speaker" transform="translate(${n(x)} ${n(y)})${left ? "" : " scale(-1 1)"}">${plate + body + rim + waves}</g>`;
}

/**
 * Where his camera was (story a1-shut-out: "you took the camera off the wall"): its plate came off with it (the painted
 * opening's third picture), so the wall keeps the plate's pale patch, its four holes and the two torn wires.
 */
function bareWall(r: Room): string {
  const [z1, z2, y1, y2] = [1.74, 2.04, -0.36, -0.05];
  const at = (u: number, v: number): Pt => r.at(-r.side, y1 + (y2 - y1) * v, z1 + (z2 - z1) * u);
  const pen = Math.max(1.2, r.line * 0.7);
  const hole = (u: number, v: number): string => flat(ellipse(...at(u, v), pen * 1.1, pen * 1.5), PALETTE.ink);
  const wire = (u: number, dx: number, ink: string): string => {
    const [x, y] = at(u, 0.5);
    const k = r.size.h * 0.05;
    return stroke(`M${n(x)} ${n(y)}q${n(k * dx)} ${n(-k * 0.3)} ${n(k * dx * 1.2)} ${n(k * 0.6)}t${n(-k * dx * 0.3)} ${n(k * 1.5)}`, ink, pen * 1.7);
  };
  return `<g data-camera-gone="">${flat(poly([at(0, 0), at(1, 0), at(1, 1), at(0, 1)]), PALETTE.creamLight)}${hole(0.16, 0.12) + hole(0.84, 0.12) + hole(0.16, 0.88) + hole(0.84, 0.88)}${flat(ellipse(...at(0.5, 0.5), pen * 3, pen * 4), PALETTE.deep)}${wire(0.5, 1, PALETTE.ink)}${wire(0.5, -0.5, PALETTE.greaseRed)}</g>`;
}

// ---- the rooms -------------------------------------------------------------------------------------------------------------

/** The hall's doors going away, on each side. */
const DOORS_AT = [0.72, 1.42, 2.25, 3.3, 4.7] as const;

/** `gone`: the left wall has no second door, and the place his camera was on it. */
function hall(r: Room, set: "hall" | "shut" | "dark", gone: boolean): string {
  let out = shell(r);
  // The far end: the stair's door under its lit sign.
  out += inked(onBack(r, -0.36, 0.36, FLOOR - DOOR, FLOOR), PALETTE.doorDark, r.line * 0.6) + flat(onBack(r, -0.3, 0.3, FLOOR - DOOR + 0.05, FLOOR), PALETTE.deep);
  const [fx, fy] = r.at(0, -0.05, r.back);
  out += shade(ellipse(fx, fy, r.size.h * 0.34, r.size.h * 0.3), "far", r.id);
  DOORS_AT.forEach((z, i) => {
    const wide = 0.42 + z * 0.06;
    for (const side of [-1, 1] as const) {
      if (gone && side === -1 && i === 1) continue;
      const shut = set === "shut" || (side === -1 ? i === 1 : i === 0 || i === 3);
      out += sideDoor(r, side, z, wide, shut ? "shut" : "open", set === "dark" ? 0 : shut ? 1 + ((i * 2 + (side + 1) / 2) % 4) : 0);
    }
  });
  const sign = onBack(r, -0.2, 0.2, FLOOR - DOOR - 0.17, FLOOR - DOOR - 0.06);
  const [sx, sy] = r.at(0, FLOOR - DOOR - 0.11, r.back);
  out += shade(ellipse(sx, sy, r.size.h * 0.09, r.size.h * 0.05), "glow", r.id) + inked(sign, PALETTE.green, r.line * 0.5);
  if (gone) out += bareWall(r);
  // Nearest last, so a nearer lamp's light lies over a farther one's.
  for (const z of [4.4, 3.1, 2.1, 1.35]) out += tube(r, z, set !== "dark" && z !== 2.1);
  return out;
}

/** The lockers' row on the far wall: how many, and where each stands, in the picture's width; the last is the shut one. */
export function lockersAt(size: Size): { readonly left: number; readonly wide: number; readonly count: number; readonly top: number; readonly foot: number } {
  const r = roomOf("lockers", size, "");
  const from = size.w * 0.4;
  const to = r.at(r.side, 0, r.back)[0] - size.h * 0.03;
  const count = Math.max(4, Math.floor((to - from) / (size.h * 0.135)));
  return { left: from, wide: (to - from) / count, count, top: r.at(0, FLOOR - 1.0, r.back)[1], foot: r.at(0, FLOOR, r.back)[1] };
}

/**
 * The night shift's lockers (story a1-mid, a1-locker): a row of them hanging open and empty but the one on the end, which
 * is shut. `inside`: Gus is in it, his eyes at its slot and his helmet on its top ("We all hid in these", said through
 * the locker's door).
 */
function lockers(r: Room, inside: boolean): string {
  const { size, line, id } = r;
  let out = shell(r) + sideDoor(r, -1, 0.98, 0.46, "open");
  const l = lockersAt(size);
  const tall = l.foot - l.top;
  const pen = line * 0.8;
  out += flat(box(l.left - l.wide * 0.06, l.top - tall * 0.03, l.wide * l.count + l.wide * 0.12, tall * 1.03), PALETTE.steelDark);
  const at = (i: number): number => l.left + i * l.wide;
  for (let i = 0; i < l.count - 1; i++) {
    out += inked(box(at(i) + l.wide * 0.06, l.top, l.wide * 0.88, tall), PALETTE.deep, pen);
    // A shelf, a hook, and on some a thing left behind: a cap, a coat.
    out += stroke(`M${n(at(i) + l.wide * 0.08)} ${n(l.top + tall * 0.2)}h${n(l.wide * 0.84)}`, PALETTE.steelDark, pen);
    if (i % 3 === 1) out += flat(`M${n(at(i) + l.wide * 0.3)} ${n(l.top + tall * 0.3)}q${n(l.wide * 0.2)} ${n(-tall * 0.05)} ${n(l.wide * 0.4)} 0l${n(l.wide * 0.06)} ${n(tall * 0.42)}h${n(-l.wide * 0.52)}Z`, PALETTE.slate);
    if (i % 3 === 0) out += flat(`M${n(at(i) + l.wide * 0.28)} ${n(l.top + tall * 0.195)}q${n(l.wide * 0.22)} ${n(-tall * 0.1)} ${n(l.wide * 0.44)} 0Z`, PALETTE.doorDark);
  }
  for (let i = 0; i < l.count - 1; i++) {
    const x = at(i) + l.wide * 0.94;
    const out1 = l.wide * 0.46;
    out += inked(poly([[x, l.top], [x + out1, l.top + tall * 0.05], [x + out1, l.foot + tall * 0.07], [x, l.foot]]), PALETTE.steel, pen);
    out += stroke([0.1, 0.14, 0.18].map((v) => `M${n(x + out1 * 0.25)} ${n(l.top + tall * (v + 0.012))}L${n(x + out1 * 0.75)} ${n(l.top + tall * (v + 0.032))}`).join(""), PALETTE.steelDark, pen);
  }
  const x = at(l.count - 1) + l.wide * 0.03;
  const wide = l.wide * 0.94;
  out += inked(box(x, l.top, wide, tall), PALETTE.steel, pen * 1.2);
  const slot = l.top + tall * 0.17;
  out += inked(box(x + wide * 0.1, slot - tall * 0.045, wide * 0.8, tall * 0.09), PALETTE.deep, pen);
  out += stroke([0.3, 0.335, 0.37].map((v) => `M${n(x + wide * 0.24)} ${n(l.top + tall * v)}h${n(wide * 0.52)}`).join(""), PALETTE.steelDark, pen);
  out += inked(box(x + wide * 0.1, l.top + tall * 0.5, wide * 0.12, tall * 0.1), PALETTE.steelDark, pen * 0.8);
  if (inside) {
    const e = Math.min(wide * 0.17, tall * 0.036);
    const helmet = `M${n(x + wide * 0.12)} ${n(l.top - tall * 0.03)}C${n(x + wide * 0.12)} ${n(l.top - tall * 0.2)} ${n(x + wide * 0.88)} ${n(l.top - tall * 0.2)} ${n(x + wide * 0.88)} ${n(l.top - tall * 0.03)}Z`;
    out += `<g data-who="guard">${eye(x + wide * 0.32, slot, e, PALETTE.slate, -1, true) + eye(x + wide * 0.68, slot, e, PALETTE.slate, -1, true)}${inked(helmet, PALETTE.door, pen)}${inked(box(x + wide * 0.04, l.top - tall * 0.05, wide * 0.92, tall * 0.03), PALETTE.doorDark, pen * 0.8)}</g>`;
  }
  out += dim(box(l.left - l.wide * 0.06, l.foot, l.wide * l.count + l.wide * 0.12, tall * 0.06), 0.25);
  return out + tube(r, 1.62, false) + tube(r, 1.2, true, 0.34) + shade(ellipse(size.w * 0.6, l.foot, size.w * 0.34, size.h * 0.07), "pool", id, 0.8);
}

/** Cell Nine (story a1-late): his tally scratched over every wall, five to a group, row under row. */
function nine(r: Room): string {
  const { at, side, back } = r;
  let out = shell(r);
  let marks = "";
  const group = (p: (u: number, v: number) => Pt): void => {
    const go = (a: Pt, b: Pt): void => void (marks += `M${a.map(n).join(" ")}L${b.map(n).join(" ")}`);
    for (let k = 0; k < 4; k++) go(p(k * 0.026, 0), p(k * 0.026 - 0.004, 0.085));
    go(p(-0.016, 0.07), p(0.1, 0.014));
  };
  for (let row = 0; row < 7; row++) {
    const y = CEIL + 0.23 + row * 0.115;
    const lead = (row % 2) * 0.08;
    for (let x = -side + 0.08 + lead; x < side - 0.12; x += 0.165) group((u, v) => at(x + u, y + v, back));
    for (let z = 0.9 + lead; z < back - 0.12; z += 0.165) for (const s of [-1, 1] as const) group((u, v) => at(s * side, y + v, z + u));
  }
  out += `<g opacity="0.8">${stroke(marks, PALETTE.ink, Math.max(1.2, r.line * 0.6))}</g>`;
  return out + tube(r, 1.75, false) + tube(r, 1.25, true, 0.26);
}

/** Each room's box: half its width in the picture's height, and how far its far wall is. A wide picture shows a wide room, never past its walls' near ends. */
function roomOf(set: RoomSet, size: Size, id: string): Room {
  const wide = size.w / size.h;
  const [side, back] = set === "lockers" ? [0.36 * wide * 2, 1.72] : set === "tally" ? [0.35 * wide * 2, 1.95] : [Math.min(1.15, 0.24 * wide + 0.42), 6.4];
  return { id, size, at: camera(size), side, back, near: Math.min(0.62, (side / wide) * 1.9), line: Math.max(1.5, size.h * 0.0065) };
}

/**
 * A room at a picture's size, with the picture's gradients and nobody in it but Gus in his locker (`inside`); `gone`: his
 * camera is off its wall. What lies over the people is `frontOf`'s.
 */
export function drawSet(set: RoomSet, id: string, size: Size, has: { readonly inside?: boolean; readonly gone?: boolean } = {}): string {
  const r = roomOf(set, size, id);
  const body = set === "lockers" ? lockers(r, has.inside === true) : set === "tally" ? nine(r) : hall(r, set, has.gone === true);
  return `<g data-room="${set}">${defs(id)}${body}</g>`;
}

/** Where a voice's horn hangs in a room, and how high it is drawn. */
export function hornIn(set: RoomSet, size: Size): { readonly x: number; readonly y: number; readonly s: number } {
  const r = roomOf(set, size, "");
  const [x, y] = r.at(r.side - 0.05, CEIL + 0.2, 1.5);
  return { x: Math.min(x, size.w - size.h * 0.05), y, s: size.h * 0.17 };
}

/** What lies over the people: the dark at the picture's edges, and the night where the lamps are out. */
export const frontOf = (set: RoomSet, id: string, size: Size): string => (set === "dark" ? shade(box(0, 0, size.w, size.h), "night", id) : "") + edgesOver(id, size);
