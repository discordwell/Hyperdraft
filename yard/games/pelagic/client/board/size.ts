// How big each animal is in the water, in the stage's units, from its own drawing's proportions: about one weight of
// body for every follower and kin, more for Maren, a hunter and a boss, so none is lost beside another.

import * as T from "three";
import { makeCast, subjectOf } from "../../skin/cast.ts";
import { eyeOf, profile } from "../../skin/profile.ts";
import type { Pt } from "./measure.ts";
import { ROOF } from "./measure.ts";

export type Size = { readonly w: number; readonly h: number };
export type Role = "maren" | "fish" | "kin" | "hunter" | "boss";

/** Each role's body (the square root of its drawing's box) and the most it may be across and high. */
const BODY: Readonly<Record<Role, { readonly body: number; readonly w: number; readonly h: number }>> = {
  maren: { body: 252, w: 280, h: 244 },
  fish: { body: 97, w: 156, h: 100 },
  kin: { body: 93, w: 160, h: 106 },
  hunter: { body: 238, w: 384, h: 220 },
  boss: { body: 268, w: 410, h: 246 },
};

/** Those whose drawing is not all body: Broadbill's sword is as long again as he is, Glim's lamp stands off her, Gloves' two fins hang as deep under him as he is high, and Mother Holdfast is mostly arms. */
const OF_THEIR_OWN: Readonly<Record<string, Partial<Record<Role, (typeof BODY)[Role]>>>> = {
  broadbill: { boss: { body: 330, w: 560, h: 246 } },
  glim: { boss: { body: 330, w: 410, h: 276 } },
  gloves: { boss: { body: 316, w: 430, h: 288 } },
  holdfast: { boss: { body: 400, w: 480, h: 320 } },
  sea_lion: { boss: { body: 380, w: 450, h: 286 } },
  flasher: { boss: { body: 380, w: 480, h: 262 } },
  war_sail: { boss: { body: 340, w: 460, h: 240 } },
  war_mouth: { kin: { body: 200, w: 176, h: 236 }, boss: { body: 200, w: 176, h: 236 } },
  war_sting: { kin: { body: 200, w: 176, h: 236 }, boss: { body: 200, w: 176, h: 236 } },
  war_brood: { kin: { body: 200, w: 176, h: 236 }, boss: { body: 200, w: 176, h: 236 } },
  fire_body: { boss: { body: 400, w: 640, h: 300 } },
  // As large as it was when it was a part of the whole.
  fire_half: { kin: { body: 262, w: 305, h: 220 }, boss: { body: 262, w: 305, h: 220 } },
};

const known = new Map<string, Size>();

/** How a hunter lies in the water at rest: its nose a little up (scene.ts). */
export const RESTS = 0.1;
/** The most a hunter may come over its own middle: past it its life and its rule would lie among its kin, and it is drawn smaller. */
const MOST = { hunter: 150, boss: 164 } as const;

const tops = new Map<string, readonly Pt[]>();
/**
 * How high an animal comes over each place across it as it waits in a fight, facing left, from its middle in its own heights:
 * as it swims and breathes, tensed for its strike or not, with little or much of what it counts. Taken from the body that swims
 * there, so that a new one is right by itself. Measured once, as the animal is made for its hunt (cast.ts), or as it is first asked for.
 */
export function topsOf(art: string, { root, hold }: Pick<ReturnType<typeof makeCast>, "root" | "hold"> = makeCast(art)): readonly Pt[] {
  const id = animalOf(art);
  const had = tops.get(id);
  if (had !== undefined) return had;
  const way = subjectOf(art)?.flip === false ? -1 : 1;
  const high = new Map<number, Pt>();
  const v = new T.Vector3();
  const at = (n: number | undefined, coil: number, t: number): void => {
    hold({ t, breath: Math.sin(t * 1.74), strike: 0, coil, recoil: 0, sink: 0, leave: 0, held: 0, ...(n === undefined ? {} : { n }) }, 1, 0);
    root.updateMatrixWorld(true);
    root.traverseVisible((node) => {
      if (!(node instanceof T.Mesh)) return;
      const pts = node.geometry.getAttribute("position");
      for (let i = 0; i < pts.count; i += 3) {
        v.fromBufferAttribute(pts, i).applyMatrix4(node.matrixWorld);
        const x = Math.round(v.x * way * 24);
        if (v.y > -(high.get(x)?.y ?? Infinity)) high.set(x, { x: v.x * way, y: -v.y });
      }
    });
  };
  for (const coil of [0, 0.62]) {
    for (let t = 0; t < 7; t++) at(undefined, coil, t);
    for (let n = 1; n <= 5; n++) for (const t of [0, 3]) at(n, coil, t);
  }
  const all = [...high.values()];
  tops.set(id, all);
  return all;
}
const animalOf = (art: string): string => subjectOf(art)?.id ?? art;

/**
 * How far one that faces Maren, `h` high and turned by `rot`, comes over its middle under a roof that begins at `from` across
 * from there: its highest pose while it waits. What lies before the roof counts by how near to it that is.
 */
export function highOf(art: string, h: number, rot = RESTS, from = -Infinity): number {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  return topsOf(art).reduce((most, { x, y }) => Math.max(most, -h * (x * s + y * c) - ROOF.slope * Math.max(0, from - h * (x * c - y * s))), 0);
}

export function sizeOf(art: string, role: Role): Size {
  const key = `${role}/${art}`;
  let size = known.get(key);
  if (size === undefined) {
    const subject = subjectOf(art);
    const { w, h } = subject === null ? { w: 2, h: 1 } : profile(subject.id, "blue", true);
    const b = OF_THEIR_OWN[subject?.id ?? ""]?.[role] ?? BODY[role];
    const most = role === "hunter" || role === "boss" ? MOST[role] / highOf(art, h) : Infinity;
    const k = Math.min(b.body / Math.sqrt(w * h), b.w / w, b.h / h, most);
    known.set(key, (size = { w: w * k, h: h * k }));
  }
  return size;
}

/** Where an animal's near eye is on its drawing, from its middle in its own widths and heights, and how big; null: none is seen. */
export const eyeAt = (art: string): { readonly x: number; readonly y: number; readonly r: number } | null => {
  const subject = subjectOf(art);
  return subject === null ? null : eyeOf(subject.id);
};
