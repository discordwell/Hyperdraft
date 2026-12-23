// The people of the scenes: ordinary ones, none of them anybody. One function makes them all from what they wear and how
// they hold themselves, so that they are one hand's work: their bodies are cloth cut and hemmed (solids.ts `column`),
// their faces are drawn (face.ts). Metres; one metre seventy-five tall unless `tall` says otherwise; they look along +z.

import * as THREE from "three";
import type { Board } from "./boards.ts";
import { board } from "./boards.ts";
import type { Face } from "./face.ts";
import { FACE, face, toned } from "./face.ts";
import type { Solid, Vec } from "./solids.ts";
import { ball, before, column, drawnOn, limb, over, skin, slab } from "./solids.ts";
import type { Paint, Stage } from "./stage.ts";

export type Arm = {
  readonly elbow: Vec;
  readonly wrist: Vec;
  /** Which way the thumb's side of the hand is, and how far the fingers are bent, 0 flat to 1 a fist. */
  readonly thumb: Vec;
  readonly bent: number;
};
export type Hair = { readonly color: string; readonly cut: "short" | "parted" | "bald" | "bob" | "bun" };
export type Person = {
  readonly at: Vec;
  /** Which way they are turned: 0 to us, more turns them to the picture's right. Radians. */
  readonly turn: number;
  readonly tall?: number;
  /** How much of a belly, metres; shares of the usual for the shoulders and the hips. */
  readonly belly?: number;
  readonly shoulders?: number;
  readonly hips?: number;
  /** How far the weight is on one leg, metres to the picture's right. */
  readonly leans?: number;
  /** How far the shoulders have gone forward and down, metres. */
  readonly stoop?: number;
  readonly skin: string;
  readonly hair: Hair;
  readonly shirt: string;
  /** Sleeves down to the wrist. */
  readonly long?: boolean;
  readonly vest?: string;
  readonly apron?: string;
  /** What is printed on the apron, `w` by `h` metres, its middle `y` metres up. */
  readonly print?: { readonly map: THREE.Texture; readonly w: number; readonly h: number; readonly y: number };
  readonly trousers: string;
  readonly shoes?: string;
  readonly lanyard?: string;
  readonly sticker?: Board;
  readonly right: Arm;
  readonly left: Arm;
  /** The head: turned, tipped forward, tilted to a side. */
  readonly head?: Vec;
  readonly face: Face;
  /** What they hold, in their own metres, as further parts of them. */
  readonly holds?: (add: (shape: THREE.BufferGeometry, color: string, paint?: Paint) => THREE.Mesh) => void;
};

const INK = "#321a3a";
/** An arm that hangs. */
export const hangs = (side: 1 | -1): Arm => ({ elbow: [side * 0.265, 1.13, -0.03], wrist: [side * 0.265, 0.9, 0.05], thumb: [-side * 0.5, 0, 1], bent: 0.42 });

const add3 = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const across = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A hand at the end of an arm: a palm, four fingers and a thumb. `side`: whose, their right (-1) or left (1). */
function hand(a: Arm, side: 1 | -1, k = 1.18): readonly Solid[] {
  const along = unit(add3(a.wrist, a.elbow, -1));
  const over1 = a.thumb;
  const dot = over1[0] * along[0] + over1[1] * along[1] + over1[2] * along[2];
  const thumb = unit(add3(over1, along, -dot));
  const palm = across(along, thumb).map((v) => v * side) as unknown as Vec;
  const at = (l: number, t: number, p: number): Vec => add3(add3(add3(a.wrist, along, l * k), thumb, t * k), palm, p * k);
  const made: Solid[] = [
    limb([[...at(-0.012, 0, 0), 0.025 * k], [...at(0.052, 0.021, 0), 0.018 * k]], 0.024),
    limb([[...at(-0.012, 0, 0), 0.025 * k], [...at(0.05, -0.02, 0), 0.017 * k]], 0.024),
    limb([[...at(0.01, 0.012, 0.004), 0.019 * k], [...at(0.036, 0.042, 0.012), 0.0125 * k], [...at(0.062 - a.bent * 0.012, 0.046 - a.bent * 0.02, 0.018 + a.bent * 0.022), 0.0105 * k]], 0.01),
  ];
  for (let i = 0; i < 4; i++) {
    const t = 0.0285 - i * 0.0185;
    const long = [0.031, 0.034, 0.032, 0.025][i]!;
    let [l, p] = [0.056 - Math.abs(i - 1.2) * 0.004, 0];
    const points: [number, number, number, number][] = [[...at(l - 0.012, t * 0.92, p), 0.0125 * k]];
    let turn = 0.12 + i * 0.05;
    for (let j = 0; j < 3; j++) {
      turn += a.bent * [1.25, 1.5, 0.9][j]!;
      l += Math.cos(turn) * long * [1, 0.8, 0.55][j]!;
      p += Math.sin(turn) * long * [1, 0.8, 0.55][j]!;
      points.push([...at(l, t, p), (0.0112 - j * 0.0011) * k]);
    }
    made.push(limb(points, 0.004));
  }
  return made;
}

export function person(stage: Stage, p: Person): THREE.Group {
  stage.thing();
  const body = new THREE.Group();
  body.position.set(...p.at);
  body.rotation.y = p.turn;
  body.scale.setScalar((p.tall ?? 1.75) / 1.75);
  const cell = 0.0095;
  const add = (g: THREE.BufferGeometry, color: string, paint: Paint = {}, to: THREE.Object3D = body, same = false): THREE.Mesh => {
    const m = stage.mesh(g, color, paint, same);
    to.add(m);
    return m;
  };
  const pen = (lines: readonly Solid[], fine = 0.0035): THREE.Mesh => add(skin(lines, fine), INK, { ink: 0, rim: 0 });
  const [b, stoop, lean] = [p.belly ?? 0, p.stoop ?? 0, p.leans ?? 0.012];
  const [sh, hip] = [p.shoulders ?? 1, p.hips ?? 1];
  const drop = stoop * 0.5;

  // Trousers: a seat and two legs, that break over the shoe.
  const crumple = (x: number, y: number, z: number): number => {
    const low = Math.max(0, 1 - Math.abs(y - 0.12) / 0.12);
    const knee = Math.max(0, 1 - Math.abs(y - 0.5) / 0.1);
    return 0.0055 * low * Math.sin(y * 105 + x * 24 + z * 14) + 0.003 * knee * Math.sin(y * 80 - x * 40);
  };
  const legs = [-1, 1].map((s) => {
    const bends = s * lean > 0 ? 0 : 0.03;
    return column([[1.0, lean + s * 0.062, 0, 0.1 * hip, 0.11 + b * 0.4], [0.86, lean + s * 0.08, 0, 0.094 * hip, 0.105], [0.68, lean * 0.6 + s * 0.09, 0.006 + bends * 0.5, 0.08, 0.086], [0.49, s * 0.098, 0.014 + bends, 0.066, 0.07], [0.3, s * 0.106, 0.0 + bends * 0.4, 0.063, 0.068], [0.1, s * 0.112, 0, 0.07, 0.078], [0.055, s * 0.113, 0.006, 0.073, 0.084]], 0.035, crumple);
  });
  add(skin(legs, cell), p.trousers);
  pen([drawnOn(legs, [[lean + 0.004, 0.9], [lean - 0.004, 0.83]], 0.0045), drawnOn(legs, [[lean + 0.02, 0.84], [lean + 0.07, 0.8], [lean + 0.1, 0.79]], 0.0034), drawnOn(legs, [[lean - 0.02, 0.84], [lean - 0.075, 0.795]], 0.0034), ...[-1, 1].map((s) => drawnOn(legs, [[s * 0.06, 0.5], [s * 0.1, 0.475], [s * 0.13, 0.48]], 0.003))]);
  add(skin([-1, 1].flatMap((s) => [ball([s * 0.122, 0.04, 0.095], [0.05, 0.036, 0.075], 0.03), ball([s * 0.114, 0.05, 0.005], [0.043, 0.05, 0.06], 0.03)]), 0.008, [slab([0, -0.09, 0], [0.5, 0.1, 0.5], 0.001)]), p.shoes ?? "#4a4060", { gloss: 0.4 });

  // The shirt, its hem over the belt.
  const waist = (x: number, y: number, z: number): number => {
    const w = Math.max(0, 1 - Math.abs(y - 0.97) / 0.13);
    return 0.0045 * w * Math.sin((y * 0.9 + Math.abs(x) * 0.5) * 75 + z * 20);
  };
  const trunk: readonly Solid[] = [
    column([[0.86, lean, 0.004 + b * 0.35, 0.162 * hip + b * 0.45, 0.12 + b * 0.62], [0.98, lean * 0.8, 0.006 + b * 0.55, 0.158 * hip + b * 0.62, 0.115 + b * 0.85], [1.12, lean * 0.4, 0.008 + b * 0.4, 0.158 + b * 0.5, 0.113 + b * 0.6], [1.28 - drop, 0, 0.004 - stoop * 0.1, 0.176 * sh + b * 0.15, 0.12 + stoop * 0.35], [1.39 - drop, 0, stoop * 0.6, 0.15 * sh, 0.092 + stoop * 0.3], [1.465 - drop, 0, stoop + 0.004, 0.075, 0.068]], 0.05, waist),
    limb([[-0.15 * sh, 1.385 - drop * 1.3, stoop, 0.062], [0.15 * sh, 1.385 - drop * 1.3, stoop, 0.062]], 0.06),
  ];
  const arms = ([[-1, p.right], [1, p.left]] as const).map(([s, a]) => ({ s, a, from: [s * 0.175 * sh, 1.385 - drop * 1.3, stoop] as Vec }));
  const toward = (a: Vec, c: Vec, t: number): Vec => add3(a, add3(c, a, -1), t);
  const sleeves = arms.map(({ s, a, from }) =>
    p.long === true
      ? [limb([[...from, 0.068], [...toward(from, a.elbow, 0.5), 0.06], [...a.elbow, 0.056]], 0.02), limb([[...a.elbow, 0.055], [...toward(a.elbow, a.wrist, 0.5), 0.051], [...toward(a.elbow, a.wrist, 0.88), 0.041]], 0.012), ball(add3(toward(from, a.elbow, 0.86), [-s * 0.01, 0, 0.018]), [0.05, 0.024, 0.045], 0.012)]
      : [limb([[...from, 0.07], [...toward(from, a.elbow, 0.42), 0.069], [...toward(from, a.elbow, 0.66), 0.071]], 0.02)],
  );
  add(skin([...trunk, ...sleeves.flat()], cell), p.shirt);
  if (p.long === true) for (const [i, { a }] of arms.entries()) add(skin([limb([[...toward(a.elbow, a.wrist, 0.86), 0.044], [...toward(a.elbow, a.wrist, 0.99), 0.041]], 0.01)], 0.006), toned(p.shirt, 0.08), {}, body, i > 0);
  const bare: Solid[] = arms.map(({ a, from }) => (p.long === true ? limb([[...toward(a.elbow, a.wrist, 0.8), 0.028], [...a.wrist, 0.028]], 0.01) : limb([[...toward(from, a.elbow, 0.55), 0.046], [...a.elbow, 0.043], [...toward(a.elbow, a.wrist, 0.35), 0.042], [...a.wrist, 0.028]], 0.02)));
  add(skin([...bare, limb([[0, 1.42 - drop, stoop, 0.06], [0, 1.55 - drop, stoop * 1.5 + 0.018, 0.055]], 0.03)], cell), p.skin);
  for (const { s, a } of arms) add(skin(hand(a, s), 0.0048), p.skin, {}, body, true);

  // A collar: a band round the neck and its two points.
  const band = Array.from({ length: 13 }, (_, i) => {
    const t = 0.75 + (i / 12) * (Math.PI * 2 - 1.5);
    return [Math.sin(t) * 0.073, 1.478 - drop - Math.cos(t) * 0.014, stoop + 0.008 + Math.cos(t) * 0.066, 0.017] as const;
  });
  add(skin([limb(band, 0.01), ...[-1, 1].map((s) => slab([s * 0.052, 1.447 - drop, stoop + 0.078], [0.036, 0.022, 0.007], 0.006, [-0.75, s * 0.25, s * -0.62], 0.012))], 0.006), toned(p.shirt, -0.12));
  // A shirt is buttoned all the way down, the other kind has a short slit.
  const front = trunk.map((s) => over(s, 0.0015));
  if (p.long === true && p.vest !== undefined) pen([1.35, 1.25, 1.15, 1.05, 0.95].map((y) => ball([lean * 0.4, y - drop, drawnOn(front, [[lean * 0.4 - 0.001, y - drop], [lean * 0.4 + 0.001, y - drop]], 0.001).hi[2]], [0.0065, 0.0065, 0.003])));
  else if (p.apron === undefined) pen([drawnOn(front, [[-0.004, 1.42 - drop], [-0.003, 1.35 - drop], [-0.004, 1.28 - drop]], 0.0036)]);

  if (p.vest !== undefined) {
    const coat = trunk.map((s) => over(s, 0.02));
    const gap = slab([lean * 0.5, 1.1, 0.4], [0.042, 0.62, 0.4], 0.02);
    const off = [-1, 1].map((s) => limb([[s * 0.232 * sh, 1.41 - drop, stoop, 0.083], [s * 0.36, 1.2, stoop, 0.12]]));
    const neck = Array.from({ length: 13 }, (_, i) => {
      const t = 0.7 + (i / 12) * (Math.PI * 2 - 1.4);
      return [Math.sin(t) * 0.093, 1.474 - drop - Math.cos(t) * 0.012, stoop + 0.004 + Math.cos(t) * 0.083, 0.021] as const;
    });
    const wool = [...coat, limb(neck, 0.02)];
    add(skin(wool, cell, [gap, ...off, ball([0, 1.56 - drop, stoop + 0.02], [0.07, 0.1, 0.075]), slab([0, 0.76, 0], [0.6, 0.115, 0.6], 0.001)]), p.vest);
    pen([-1, 1].map((s) => drawnOn(coat, [[s * 0.075 + lean, 1.03], [s * (0.13 + b * 0.3) + lean, 0.965]], 0.0042)));
  }
  if (p.apron !== undefined) {
    const cloth = [over(trunk[0]!, 0.012), column([[0.55, lean, 0.03 + b * 0.5, 0.2 + b * 0.4, 0.13 + b * 0.3], [0.88, lean, b * 0.5, 0.175 + b * 0.5, 0.135 + b * 0.55]], 0.05, (x, y) => 0.006 * Math.max(0, 1 - (y - 0.5) / 0.35) * Math.sin(x * 48))];
    const g = skin(cloth, cell, [slab([0, 1, -0.42], [0.7, 0.8, 0.46], 0.01), ...[-1, 1].map((s) => slab([s * 0.265, 1.33, 0.1], [0.15, 0.17, 0.4], 0.03, [0, 0, s * 0.12])), slab([0, 1.52, 0.1], [0.4, 0.135, 0.4], 0.01)]);
    const print = p.print;
    if (print !== undefined) {
      const [at, uv] = [g.attributes["position"] as THREE.BufferAttribute, g.attributes["uv"] as THREE.BufferAttribute];
      for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / print.w + 0.5, (at.getY(i) - print.y) / print.h + 0.5);
    }
    add(g, p.apron, print === undefined ? {} : { map: print.map });
    add(skin([-1, 1].map((s) => drawnOn(trunk, [[s * 0.115, 1.37], [s * 0.1, 1.43], [s * 0.075, 1.47]], 0.011)), 0.006), p.apron, { ink: 0.8 });
  }
  const worn: readonly Solid[] = p.vest !== undefined ? trunk.map((s) => over(s, 0.02)) : p.apron !== undefined ? trunk.map((s) => over(s, 0.013)) : trunk;
  if (p.lanyard !== undefined) {
    add(skin([-1, 1].map((s) => over(drawnOn(worn, [[s * 0.078, 1.45], [s * 0.055, 1.3], [0.004 * s, 1.15]], 0.0075), 0.003)), 0.0055), p.lanyard, { ink: 0.8 });
    const low = drawnOn(worn, [[0, 1.12], [0, 1.06]], 0.002);
    const z = low.hi[2];
    add(skin([slab([0, 1.09, z + 0.008], [0.042, 0.056, 0.006], 0.005, [-0.06, 0, 0])], 0.006), "#efe9f5");
    add(skin([slab([0, 1.1, z + 0.016], [0.018, 0.021, 0.003], 0.002)], 0.005), p.lanyard, { ink: 0.5 });
    pen([limb([[-0.022, 1.062, z + 0.016, 0.003], [0.022, 1.062, z + 0.016, 0.003]])], 0.003);
  }
  if (p.sticker !== undefined) {
    const z = drawnOn(worn, [[0.1, 1.33], [0.11, 1.3]], 0.002).hi[2];
    const m = add(new THREE.PlaneGeometry(p.sticker.w, p.sticker.h), "#ffffff", { map: board(p.sticker, 1800), ink: 0.7 });
    m.position.set(0.108, 1.315, z + 0.006);
    m.rotation.set(-0.1, 0.34, 0.06);
  }

  head(add, body, p, stoop);
  p.holds?.((g, color, paint) => add(g, color, paint));
  stage.scene.add(body);
  return body;
}

type Add = (g: THREE.BufferGeometry, color: string, paint?: Paint, to?: THREE.Object3D, same?: boolean) => THREE.Mesh;

/** The head, on its own joint, its face drawn on it. */
function head(add: Add, body: THREE.Object3D, p: Person, stoop: number): void {
  const on = new THREE.Group();
  on.position.set(0, 1.535 - stoop * 0.5, stoop * 1.5 + 0.018);
  const [turned, forward, tilt] = p.head ?? [0, 0, 0];
  on.rotation.set(forward, turned, tilt, "YXZ");
  on.scale.setScalar(1.2);
  body.add(on);
  const f = p.face;
  const [long, jaw, nose] = [f.long ?? 1, f.jaw ?? 1, f.nose ?? 1];
  const skull = ball([0, 0.142, -0.008], [0.089, 0.108, 0.105], 0.05);
  const chin = 0.062 - 0.012 * long;
  const bones: readonly Solid[] = [
    skull,
    column([[chin - 0.052 * long, 0, 0.052, 0.026 * jaw, 0.03], [chin - 0.03 * long, 0, 0.042, 0.049 * jaw, 0.052], [chin + 0.01, 0, 0.03, 0.068 * jaw, 0.069], [0.1, 0, 0.014, 0.08, 0.083], [0.14, 0, 0, 0.086, 0.094]], 0.03),
  ];
  const bump = [limb([[0, 0.128, 0.098, 0.0085], [0, 0.093, 0.108 + 0.012 * nose, 0.0145 * nose]], 0.014), ...[-1, 1].map((s) => ball([s * 0.0125 * nose, 0.086, 0.104], [0.0095 * nose, 0.0085 * nose, 0.011], 0.007))];
  const lobes = [-1, 1].map((s) => ball([s * 0.091, 0.108, -0.006], [0.0125, 0.031, 0.02], 0.007));
  const full = f.mouth === "full" ? [ball([0.047, 0.05, 0.062], [0.03, 0.028, 0.028], 0.018)] : [];
  const g = skin([...bones, ...bump, ...lobes, ...full], 0.0048, [-1, 1].map((s) => ball([s * 0.103, 0.111, 0.003], [0.0085, 0.018, 0.01])));
  const [at, uv] = [g.attributes["position"] as THREE.BufferAttribute, g.attributes["uv"] as THREE.BufferAttribute];
  // The drawing goes round the head a little, so that a cheek seen from the side is not drawn out.
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
    const round = Math.atan2(x, Math.max(0.001, z + 0.06)) * 0.128;
    const back = z < -0.02;
    uv.setXY(i, back ? 0.02 : ((x * 0.55 + round * 0.45) * 100 - FACE.x) / FACE.w, back ? 0.95 : (y * 100 - FACE.y) / FACE.h);
  }
  add(g, "#ffffff", { map: face(f, p.skin, p.hair.color), smooth: true }, on);
  if (f.glasses === true)
    for (const s of [-1, 1]) {
      const ring = new THREE.TorusGeometry(0.0255, 0.003, 8, 28);
      ring.scale(1.08, 0.86, 1);
      add(ring, INK, { ink: 0, rim: 0 }, on, s > 0).position.set(s * 0.0375, 0.129, 0.113);
      add(skin([limb([[0, 0.132, 0.122, 0.0026], [s * 0.012, 0.132, 0.116, 0.0026]]), limb([[s * 0.064, 0.132, 0.107, 0.0026], [s * 0.092, 0.126, 0.02, 0.0026]])], 0.0026), INK, { ink: 0, rim: 0 }, on, true);
    }

  const { cut, color } = p.hair;
  const scalp = over(skull, 0.015);
  const nape = slab([0, -0.03, 0], [0.3, 0.1, 0.3], 0.01);
  /** Short hair ends over the ears. */
  const ears = [-1, 1].map((s) => slab([s * 0.11, 0.055, 0.02], [0.05, 0.082, 0.062], 0.012, [0.12, 0, 0]));
  const lock = (points: readonly Vec[], r: number): Solid => limb(points.map((v, i) => [...v, r * (1 - i / (points.length - 0.6))] as const), 0.008);
  /** Hair, less the face it leaves free, and its strands drawn on it. */
  const put = (solids: readonly Solid[], less: readonly Solid[], strands: readonly (readonly (readonly [number, number])[])[] = []): void => {
    add(skin(solids, 0.0046, less), color, { smooth: true }, on);
    if (strands.length > 0) add(skin(strands.map((s) => drawnOn(solids, s, 0.0026)), 0.0028), toned(color, 0.55), { ink: 0, rim: 0 }, on);
  };
  /** The hairline from temple to temple, and what is under it. */
  const line = (...points: readonly (readonly [number, number])[]): Solid => before([[-0.14, -0.1], [-0.14, 0.1], [-0.084, 0.135], ...points, [0.084, 0.135], [0.14, 0.1], [0.14, -0.1]], 0.024);
  /** The same where hair hangs on both sides of the face. */
  const between = (...points: readonly (readonly [number, number])[]): Solid => before([[-0.058, -0.12], [-0.07, 0.03], [-0.071, 0.12], ...points, [0.071, 0.12], [0.07, 0.03], [0.058, -0.12]], 0.0);
  if (cut === "short")
    put([scalp, ...[-0.06, -0.03, 0.004, 0.036, 0.064].map((x, i) => lock([[x * 0.8, 0.232 - x * x * 6, 0], [x + 0.004, 0.244 - x * x * 7 + (i % 2) * 0.006, 0.055], [x * 1.05 + 0.01, 0.222 - x * x * 7, 0.094]], 0.03))], [line([-0.077, 0.172], [-0.066, 0.204], [-0.044, 0.209], [-0.03, 0.22], [-0.012, 0.21], [0.006, 0.221], [0.026, 0.211], [0.044, 0.219], [0.064, 0.202], [0.077, 0.17]), nape, ...ears], [[[-0.04, 0.215], [-0.03, 0.24]], [[0, 0.218], [0.004, 0.247]], [[0.04, 0.215], [0.034, 0.24]]]);
  else if (cut === "parted")
    put([scalp, lock([[-0.036, 0.244, 0], [-0.006, 0.266, 0.056], [0.05, 0.25, 0.076], [0.094, 0.204, 0.05]], 0.038), lock([[-0.044, 0.236, 0], [-0.07, 0.216, 0.045], [-0.09, 0.176, 0.036]], 0.026), lock([[0, 0.25, -0.02], [0.05, 0.24, 0.03], [0.094, 0.18, 0.02]], 0.03)], [line([-0.08, 0.17], [-0.072, 0.202], [-0.052, 0.221], [-0.04, 0.232], [-0.026, 0.218], [-0.004, 0.21], [0.004, 0.218], [0.026, 0.202], [0.034, 0.21], [0.056, 0.19], [0.066, 0.194], [0.08, 0.162]), nape, ...ears], [[[-0.03, 0.244], [0.002, 0.266], [0.044, 0.262]], [[-0.012, 0.232], [0.03, 0.247], [0.07, 0.226]], [[-0.044, 0.238], [-0.068, 0.216]]]);
  else if (cut === "bald") put([over(skull, 0.007)], [before([[-0.2, -0.1], [-0.2, 0.3], [0.2, 0.3], [0.2, -0.1]], 0.02), slab([0, 0.29, 0], [0.3, 0.125, 0.3], 0.01, [0.12, 0, 0]), nape]);
  else if (cut === "bob")
    put([scalp, ...[-1, 1].map((s) => limb([[s * 0.078, 0.18, 0.02, 0.032], [s * 0.094, 0.1, 0.018, 0.032], [s * 0.084, 0.012, 0.034, 0.021]], 0.03)), ball([0, 0.075, -0.065], [0.096, 0.1, 0.058], 0.04), lock([[0.026, 0.24, 0.03], [-0.02, 0.232, 0.08], [-0.07, 0.17, 0.082]], 0.034), lock([[0.03, 0.24, 0.03], [0.064, 0.218, 0.07], [0.086, 0.16, 0.055]], 0.03)], [between([-0.064, 0.162], [-0.046, 0.192], [-0.022, 0.214], [0.014, 0.232], [0.026, 0.236], [0.042, 0.212], [0.058, 0.182])], [[[0.022, 0.242], [-0.024, 0.232], [-0.062, 0.2]], [[0.012, 0.234], [-0.03, 0.216], [-0.074, 0.16]], [[-0.083, 0.13], [-0.088, 0.08], [-0.078, 0.02]], [[0.034, 0.242], [0.062, 0.218], [0.08, 0.16]], [[0.086, 0.12], [0.09, 0.07], [0.08, 0.02]]]);
  else
    put([scalp, ball([0, 0.285, -0.045], [0.048, 0.042, 0.048], 0.012), lock([[0.02, 0.238, 0.045], [-0.04, 0.222, 0.078], [-0.084, 0.16, 0.045]], 0.022), lock([[0.02, 0.238, 0.045], [0.06, 0.212, 0.074], [0.09, 0.15, 0.038]], 0.02)], [line([-0.077, 0.17], [-0.06, 0.196], [-0.03, 0.215], [0.012, 0.23], [0.024, 0.231], [0.05, 0.208], [0.074, 0.172]), nape], [[[0.018, 0.238], [-0.03, 0.23], [-0.066, 0.2]], [[0.024, 0.238], [0.058, 0.214], [0.078, 0.18]], [[-0.02, 0.29], [0.006, 0.3], [0.026, 0.284]]]);
}
