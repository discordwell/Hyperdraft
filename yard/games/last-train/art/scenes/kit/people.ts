// The people of the scenes: ordinary ones, a little large in the head and the hands, none of them anybody. One function
// makes them all from what they wear and how they hold themselves, so that they are one hand's work. Metres; one metre
// seventy-five tall unless `tall` says otherwise; they look along +z.

import * as THREE from "three";
import type { Board } from "./boards.ts";
import { board } from "./boards.ts";
import type { Solid, Vec } from "./solids.ts";
import { ball, limb, over, skin, slab } from "./solids.ts";
import type { Paint, Stage } from "./stage.ts";

type Arm = { readonly elbow: Vec; readonly hand: Vec };
export type Face = {
  /** How far the eyes are open, 0 shut to 1; how the brows stand, from -1 (troubled) to 1 (cross); the mouth. */
  readonly eyes: number;
  readonly brows: number;
  readonly mouth: "grin" | "line" | "down" | "open" | "chew";
  readonly glasses?: boolean;
  readonly beard?: string;
};
export type Person = {
  readonly at: Vec;
  /** Which way they are turned: 0 to us, more turns them to our right. Radians. */
  readonly turn: number;
  readonly tall?: number;
  /** How much of a belly, metres. */
  readonly belly?: number;
  readonly skin: string;
  readonly hair: { readonly color: string; readonly cut: "short" | "bald" | "bob" | "bun" | "long" | "visor" | "cap"; readonly hat?: string };
  readonly shirt: string;
  /** Sleeves down to the wrist. */
  readonly long?: boolean;
  readonly vest?: string;
  readonly apron?: string;
  readonly skirt?: string;
  readonly trousers: string;
  readonly shoes?: string;
  readonly lanyard?: string;
  readonly sticker?: Board;
  readonly right: Arm;
  readonly left: Arm;
  /** The head: turned, tipped forward, tilted to a side. */
  readonly head?: Vec;
  readonly face: Face;
  readonly stoop?: number;
  readonly legs?: number;
  /** What they hold, in their own metres, as further parts of them. */
  readonly holds?: (add: (shape: THREE.BufferGeometry, color: string, paint?: Paint) => THREE.Mesh) => void;
};

/** An arm that hangs. */
export const HANGS = (side: 1 | -1): Arm => ({ elbow: [side * 0.27, 1.13, -0.02], hand: [side * 0.26, 0.86, 0.06] });
const INK = "#2b1433";

export function person(stage: Stage, p: Person): THREE.Group {
  stage.thing();
  const body = new THREE.Group();
  const [bx, by, bz] = p.at;
  body.position.set(bx, by, bz);
  body.rotation.y = p.turn;
  body.scale.setScalar((p.tall ?? 1.75) / 1.75);
  const cell = 0.011;
  const add = (g: THREE.BufferGeometry, color: string, paint: Paint = {}, to: THREE.Object3D = body, same = false): THREE.Mesh => {
    const m = stage.mesh(g, color, paint, same);
    to.add(m);
    return m;
  };
  const b = p.belly ?? 0;
  const stoop = p.stoop ?? 0;

  const apart = p.legs ?? 0.11;
  const legs: Solid[] = [ball([0, 0.93, 0], [0.155 + b * 0.5, 0.12, 0.115 + b * 0.5], 0.05)];
  for (const s of [-1, 1]) legs.push(limb([[s * 0.085, 0.88, 0, 0.088], [s * apart, 0.48, 0.015, 0.066], [s * (apart + 0.01), 0.09, 0, 0.055]], 0.05));
  add(skin(p.skirt === undefined ? legs : [...legs, limb([[0, 0.92, 0, 0.15], [0, 0.56, 0, 0.2]], 0.05)], cell), p.skirt ?? p.trousers);
  add(skin([-1, 1].flatMap((s) => [ball([s * (apart + 0.015), 0.045, 0.05], [0.055, 0.05, 0.125]), ball([s * (apart + 0.01), 0.08, -0.01], [0.05, 0.06, 0.06])]), cell), p.shoes ?? "#3a3550", { gloss: 0.5 });

  const trunk: readonly Solid[] = [
    ball([0, 1.27, stoop * 0.5], [0.185, 0.2, 0.12], 0.08),
    ball([0, 1.05, 0.015 + b * 0.7], [0.16 + b * 0.75, 0.18, 0.115 + b], 0.08),
    limb([[-0.16, 1.4, stoop, 0.062], [0.16, 1.4, stoop, 0.062]], 0.08),
  ];
  const arms = ([[-1, p.right], [1, p.left]] as const).map(([s, a]) => {
    const wrist = [a.elbow[0] + (a.hand[0] - a.elbow[0]) * 0.84, a.elbow[1] + (a.hand[1] - a.elbow[1]) * 0.84, a.elbow[2] + (a.hand[2] - a.elbow[2]) * 0.84] as const;
    const mid = [s * 0.19 + (a.elbow[0] - s * 0.19) * 0.7, 1.39 + (a.elbow[1] - 1.39) * 0.7, stoop + (a.elbow[2] - stoop) * 0.7] as const;
    return { s, ...a, wrist, mid };
  });
  const sleeves = arms.map((a) => (p.long === true ? limb([[a.s * 0.18, 1.39, stoop, 0.068], [...a.elbow, 0.056], [...a.wrist, 0.047]], 0.04) : limb([[a.s * 0.18, 1.39, stoop, 0.07], [...a.mid, 0.066]], 0.04)));
  add(skin([...trunk, ...sleeves], cell), p.shirt);
  const bare: Solid[] = arms.flatMap((a) => {
    const [dx, dy, dz] = [a.hand[0] - a.wrist[0], a.hand[1] - a.wrist[1], a.hand[2] - a.wrist[2]];
    const l = Math.hypot(dx, dy, dz) || 1;
    return [
      p.long === true ? limb([[...a.wrist, 0.034], [...a.hand, 0.04]], 0.03) : limb([[...a.mid, 0.046], [...a.elbow, 0.046], [...a.wrist, 0.034], [...a.hand, 0.04]], 0.03),
      ball(a.hand, 0.05, 0.03),
      limb([[...a.hand, 0.03], [a.hand[0] + (dx / l) * 0.06 - a.s * 0.012, a.hand[1] + (dy / l) * 0.06, a.hand[2] + (dz / l) * 0.06, 0.026]], 0.02),
      limb([[...a.hand, 0.02], [a.hand[0] - a.s * 0.045 + (dx / l) * 0.03, a.hand[1] + 0.025, a.hand[2] + (dz / l) * 0.03, 0.018]], 0.015),
    ];
  });
  add(skin([...bare, limb([[0, 1.42, stoop, 0.062], [0, 1.54, stoop + 0.015, 0.058]], 0.03)], cell), p.skin);
  add(skin([over(limb([[-0.03, 1.475, stoop + 0.03, 0.045], [0.03, 1.475, stoop + 0.03, 0.045]], 0.02), 0.012), ball([0, 1.47, stoop], [0.085, 0.03, 0.075])], cell, [ball([0, 1.53, stoop + 0.02], [0.062, 0.09, 0.06])]), p.shirt);

  if (p.vest !== undefined) {
    const coat = trunk.map((s) => over(s, 0.022));
    const gap = slab([0, 1.15, 0.3 + b], [0.035, 0.6, 0.3 + b], 0.01);
    const off = [-1, 1].map((s) => limb([[s * 0.24, 1.4, stoop, 0.09], [s * 0.36, 1.2, stoop, 0.12]]));
    add(skin([...coat, limb([[-0.075, 1.47, stoop, 0.045], [0.075, 1.47, stoop, 0.045]], 0.03)], cell, [gap, ...off, ball([0, 1.56, stoop + 0.03], [0.075, 0.12, 0.09])]), p.vest);
  }
  if (p.apron !== undefined) add(skin([over(trunk[1]!, 0.02), over(ball([0, 1.22, 0.02], [0.13, 0.16, 0.115], 0.06), 0.02), slab([0, 0.78, 0.11 + b * 0.6], [0.17 + b * 0.5, 0.22, 0.02], 0.015, [-0.05, 0, 0], 0.06)], cell, [slab([0, 1, -0.3], [0.5, 0.6, 0.32], 0.01)]), p.apron);
  const front = (y: number): number => 0.13 + stoop * 0.6 + (p.vest !== undefined || p.apron !== undefined ? 0.022 : 0) + (y < 1.15 ? b * 1.5 : b * 0.6);
  if (p.lanyard !== undefined) {
    add(skin([-1, 1].map((s) => limb([[s * 0.075, 1.46, 0.05 + stoop, 0.009], [s * 0.05, 1.3, front(1.3) - 0.004, 0.009], [0, 1.13, front(1.13), 0.009]], 0.005)), 0.006), p.lanyard);
    add(skin([slab([0, 1.07, front(1.07) + 0.012], [0.045, 0.06, 0.007], 0.006)], 0.006), "#f0ecf5");
    add(skin([slab([0, 1.08, front(1.07) + 0.02], [0.02, 0.024, 0.004], 0.003)], 0.005), p.lanyard);
  }
  if (p.sticker !== undefined) {
    const m = add(new THREE.PlaneGeometry(p.sticker.w, p.sticker.h), "#ffffff", { map: board(p.sticker, 1800), ink: 0.7 });
    m.position.set(0.105, 1.315, front(1.31) - 0.004);
    m.rotation.set(-0.08, 0.28, 0.06);
  }

  // The head, on its own joint.
  const head = new THREE.Group();
  head.position.set(0, 1.53, stoop + 0.015);
  const [turned, forward, tilt] = p.head ?? [0, 0, 0];
  head.rotation.set(forward, turned, tilt, "YXZ");
  head.scale.setScalar(1.28);
  body.add(head);
  const bones: readonly Solid[] = [ball([0, 0.135, 0], [0.098, 0.115, 0.108], 0.05), ball([0, 0.06, 0.028], [0.07, 0.072, 0.075], 0.05)];
  add(skin([...bones, limb([[0, 0.125, 0.105, 0.012], [0, 0.092, 0.127, 0.02]], 0.02), ...[-1, 1].map((s) => ball([s * 0.1, 0.11, -0.008], [0.016, 0.032, 0.022], 0.012))], 0.006), p.skin, {}, head);
  const { eyes, brows, mouth } = p.face;
  for (const s of [-1, 1]) {
    const at: Vec = [s * 0.038, 0.13, 0.089];
    if (eyes <= 0.05) add(skin([limb([[s * 0.02, 0.128, 0.105, 0.004], [s * 0.038, 0.123, 0.101, 0.0045], [s * 0.056, 0.128, 0.091, 0.004]])], 0.004), INK, { ink: 0 }, head);
    else {
      add(skin([ball(at, [0.021, 0.0245, 0.014])], 0.004), "#f6f1ea", { ink: 0.7, rim: 0 }, head);
      add(skin([ball([at[0] - s * 0.003, at[1] - 0.003, at[2] + 0.0095], [0.0095, 0.0125, 0.007])], 0.003), INK, { ink: 0 }, head);
      const lid = 0.026 * 2 * (1 - eyes);
      add(skin([ball(at, [0.0235, 0.0275, 0.0185])], 0.004, [slab([at[0], at[1] + 0.0275 - lid - 0.05, at[2]], [0.05, 0.05, 0.05], 0.002)]), p.skin, { ink: 0.8, rim: 0 }, head);
    }
    add(skin([limb([[s * 0.018, 0.168 - brows * 0.009, 0.103, 0.0055], [s * 0.058, 0.168 + brows * 0.009, 0.088, 0.005]])], 0.004), p.hair.color === "#d9d3dc" ? "#b9b2c0" : p.hair.color, { ink: 0.35, rim: 0 }, head);
  }
  const lips = (points: readonly (readonly [number, number])[], r: number, color = INK): void => void add(skin([limb(points.map(([x, y]) => [x, y, 0.1 - x * x * 7 + (y < 0.05 ? 0.002 : 0), r] as const))], 0.0035), color, { ink: 0, rim: 0 }, head);
  if (mouth === "grin") {
    add(skin([ball([0, 0.052, 0.088], [0.038, 0.019, 0.022])], 0.004, [slab([0, 0.115, 0.1], [0.08, 0.05, 0.08], 0.002)]), "#f6f1ea", { ink: 0.8, rim: 0 }, head);
    lips([[-0.042, 0.068], [-0.02, 0.063], [0.02, 0.063], [0.042, 0.068]], 0.0035);
  } else if (mouth === "open") add(skin([ball([0, 0.048, 0.088], [0.021, 0.021, 0.02])], 0.004), "#5a2440", { ink: 0.8, rim: 0 }, head);
  else if (mouth === "line") lips([[-0.024, 0.053], [0.024, 0.053]], 0.0038);
  else if (mouth === "down") lips([[-0.028, 0.045], [-0.012, 0.055], [0.012, 0.055], [0.028, 0.045]], 0.0038);
  else {
    lips([[-0.02, 0.053], [0.012, 0.056], [0.024, 0.05]], 0.0038);
    add(skin([ball([0.05, 0.065, 0.062], [0.03, 0.03, 0.026])], 0.005), p.skin, { ink: 0.25 }, head, false);
  }
  if (p.face.glasses === true)
    for (const s of [-1, 1]) {
      const ring = new THREE.TorusGeometry(0.03, 0.0036, 8, 28);
      add(ring, INK, { ink: 0 }, head).position.set(s * 0.038, 0.128, 0.112);
      add(skin([limb([[0, 0.132, 0.12, 0.003], [s * 0.012, 0.132, 0.117, 0.003]]), limb([[s * 0.066, 0.13, 0.108, 0.003], [s * 0.104, 0.13, 0.01, 0.003]])], 0.003), INK, { ink: 0 }, head);
    }
  if (p.face.beard !== undefined) add(skin([over(bones[1]!, 0.012), limb([[-0.04, 0.074, 0.088, 0.012], [0.04, 0.074, 0.088, 0.012]], 0.02)], 0.006, [ball([0, 0.052, 0.12], [0.028, 0.013, 0.05]), slab([0, 0.16, 0.05], [0.2, 0.07, 0.2], 0.01)]), p.face.beard, {}, head);

  const { cut, color } = p.hair;
  const scalp = over(bones[0]!, 0.014);
  const brow = slab([0, 0.08, 0.16], [0.2, 0.115, 0.115], 0.02, [-0.25, 0, 0]);
  const neck = slab([0, -0.02, 0], [0.3, 0.08, 0.3], 0.01);
  if (cut === "short") add(skin([scalp, limb([[-0.05, 0.236, 0.06, 0.026], [0.045, 0.25, 0.055, 0.032]], 0.03)], 0.006, [brow, neck]), color, {}, head);
  else if (cut === "bald") add(skin([over(bones[0]!, 0.01)], 0.006, [brow, slab([0, 0.28, 0], [0.3, 0.12, 0.3], 0.01), neck]), color, {}, head);
  else if (cut === "bob") add(skin([scalp, limb([[-0.1, 0.13, -0.01, 0.04], [-0.105, 0.03, 0, 0.042]], 0.04), limb([[0.1, 0.13, -0.01, 0.04], [0.105, 0.03, 0, 0.042]], 0.04), ball([0, 0.07, -0.07], [0.1, 0.1, 0.06], 0.04)], 0.006, [slab([0, 0.05, 0.13], [0.074, 0.13, 0.12], 0.03, [-0.12, 0, 0])]), color, {}, head);
  else if (cut === "bun") add(skin([scalp, ball([0, 0.285, -0.05], 0.052, 0.02)], 0.006, [brow, neck]), color, {}, head);
  else if (cut === "long") add(skin([scalp, limb([[0, 0.14, -0.06, 0.09], [0, -0.08, -0.09, 0.085], [0.02, -0.2, -0.08, 0.05]], 0.05), ...[-1, 1].map((s) => limb([[s * 0.092, 0.15, 0, 0.034], [s * 0.1, -0.04, 0.0, 0.032], [s * 0.095, -0.13, 0.02, 0.018]], 0.03))], 0.006, [slab([0, 0.05, 0.13], [0.07, 0.13, 0.12], 0.03, [-0.12, 0, 0])]), color, {}, head);
  else {
    add(skin([over(bones[0]!, 0.01)], 0.006, [brow, neck]), color, {}, head);
    const hat = p.hair.hat ?? "#4a68b8";
    const peak = ball([0, 0.185, 0.14], [0.085, 0.012, 0.085], 0.02);
    if (cut === "cap") add(skin([over(bones[0]!, 0.024), peak], 0.006, [slab([0, 0.05, 0], [0.3, 0.125, 0.3], 0.005, [-0.08, 0, 0])]), hat, {}, head);
    else add(skin([over(bones[0]!, 0.024), peak], 0.006, [slab([0, 0.05, 0], [0.3, 0.125, 0.3], 0.005, [-0.08, 0, 0]), slab([0, 0.32, 0], [0.3, 0.11, 0.3], 0.005, [-0.08, 0, 0])]), hat, {}, head);
  }
  p.holds?.((g, color2, paint) => add(g, color2, paint));
  stage.scene.add(body);
  return body;
}
