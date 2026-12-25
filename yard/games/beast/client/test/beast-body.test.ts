// The Beast in the body that comes out of a file (skin/body/): what can break with nobody seeing it. How he looks is looked
// at on the makers' page (skin/body/try.ts, `?him`); no test says anything of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/beast-body.test.ts

import { join } from "node:path";
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { figureOf, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { ACTS, DOZES, FALLS, REARS, SITS_THERE, THUMB, WON, keyOf } from "../skin/acts.ts";
import { BONES } from "../skin/body/bones.ts";
import { MOUTHS } from "../skin/body/faces.ts";
import { bodyIs } from "../skin/body/man.ts";
import { makeOne, type One } from "../skin/body/one.ts";
import { makeCast } from "../skin/cast.ts";
import { MOTIONS, type MotionName } from "../skin/motions.ts";
import { placeFor } from "../skin/places.ts";
import { pose } from "../skin/set.ts";

const act = (name: string, at: number, began: number, of: number): Act => ({ name, began, at, to: { across: 1.6, up: 0, tall: 0.7 }, blows: { landed: at >= 0.5 ? of : 0, of, next: 0 } });
/** The act that has each of his motions. */
const OWN: Partial<Record<MotionName, string>> = { falls: FALLS, sits: SITS_THERE, thumb: THUMB, rears: REARS, chase: "act:chase", dozes: DOZES, leans: WON.won_leans, over_there: WON.won_there, wipes: WON.won_wipes, so_tall: WON.won_tall, counts: WON.won_3 };
const nameOf = (motion: MotionName): string => OWN[motion] ?? `beast_${keyOf(Object.keys(ACTS).find((key) => ACTS[key]!.motion === motion)!)}`;

type P = readonly [number, number, number];
/** A body as the workshop's files have one, of his build: its joints by name, and boxes on them for its head and its belly. */
function body(without: readonly string[] = [], says: Record<string, unknown> = {}): Figure {
  const stands: Record<string, readonly [at: P, tip: P]> = { body: [[0, 0.84, 0], [0, 0.8, 0]], crown: [[0, 1.66, 0.06], [0, 0.8, 0]] };
  for (const [side, s] of [["-1", -1], ["1", 1]] as const) Object.assign(stands, {
    [`sleeve${side}`]: [[s * 0.58, 1.58, 0], [s * 0.16, -0.46, 0.04]], [`fore${side}`]: [[s * 0.74, 1.12, 0.04], [s * 0.02, -0.46, 0.12]], [`fist${side}`]: [[s * 0.76, 0.66, 0.16], [0, -0.26, 0.04]],
    [`leg${side}`]: [[s * 0.33, 0.82, 0], [s * 0.03, -0.3, 0.05]], [`shin${side}`]: [[s * 0.36, 0.52, 0.05], [s * 0.01, -0.3, -0.05]], [`shoe${side}`]: [[s * 0.37, 0.22, 0], [0, -0.14, 0.4]],
    [`face-eye${side}`]: [[s * 0.12, 2.1, 0.33], [0, 0, 0.1]], [`face-lid${side}`]: [[s * 0.12, 2.1, 0.33], [0, 0, 0.1]],
  });
  const scene = new THREE.Group(), all: THREE.Bone[] = [];
  for (const [name, [at, tip]] of Object.entries(stands)) {
    if (without.includes(name)) continue;
    const bone = Object.assign(new THREE.Bone(), { name });
    bone.position.set(...at);
    Object.assign(bone.userData, { joint: name, tip: [...tip] });
    scene.add(bone);
    all.push(bone);
  }
  scene.userData["figure"] = { tall: 2.5, ...says };
  scene.updateMatrixWorld(true);
  // Its head, its belly, something down to the floor, and its paws.
  for (const [name, [w, h, d], [x, y, z], on] of [["head", [0.8, 0.84, 0.8], [0, 2.08, 0.1], "crown"], ["trunk", [1.4, 1.1, 1.1], [0, 1.2, 0], "body"], ["foot", [0.3, 0.2, 0.6], [0.37, 0.1, 0.1], "shoe1"], ["paw-1", [0.16, 0.3, 0.2], [-0.76, 0.51, 0.18], "fist-1"], ["paw1", [0.16, 0.3, 0.2], [0.76, 0.51, 0.18], "fist1"]] as const) {
    const shape = new THREE.BoxGeometry(w, h, d, 6, 6, 6).translate(x, y, z), n = shape.getAttribute("position").count, index = all.findIndex((b) => b.name === on);
    shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, () => [Math.max(0, index), 0, 0, 0]).flat(), 4));
    shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
    mesh.name = name;
    scene.add(mesh);
    mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
  }
  return figureOf(scene, []);
}
/** Him in that body, and the hero whose joints he goes by. */
function him(says: Record<string, unknown> = {}): { readonly him: ReturnType<typeof makeCast>; readonly one: One } {
  let one: One | null = null;
  bodyIs(body([], says), (file, after) => (one = makeOne(file, after)));
  return { him: makeCast("hero", true), one: one! };
}
afterEach(() => bodyIs(null));

describe("his body", () => {
  const dir = join(import.meta.dirname, "../skin/figures");

  it("roars at what stands far up the floor from where he is", () => {
    // Regression (filmed, 2026-12-25): he stood full size before SCP-1471 with seven steps to go, and it hung on his hoodie like a key fob.
    const at = (up: number, tall: number): number => placeFor("behind", { ...act("beast_surprise", 0.5, 1, 1), to: { across: 2.6, up, tall, who: "dog" } }, { cage: [0.5, 1.3], end: 3.9, wide: 5, others: [{ from: 2.5, to: 2.7, tall, who: "dog" }] }, false).x;
    expect(at(0.43, 0.3)).toBe(0);
    expect(at(0.14, 1.07)).toBeGreaterThan(1);
  });

  it("is carried by every motion he has: no joint lost, no sole in the floor, no hand further off than his arm is long", () => {
    const { him: hero, one } = him(), { body: it, pose } = one, long = it.measure.arm.reduce((a, b) => a + b, 0);
    for (const motion of Object.keys(MOTIONS) as MotionName[]) {
      const name = nameOf(motion), palm = new THREE.Vector3();
      for (let k = 0; k <= 40; k++) {
        hero.animate(1 + k / 60, 0, 0, act(name, k / 40, 1, 0));
        const where = `${motion} at ${k / 40}`;
        for (const bone of BONES) {
          const at = it.at(bone);
          expect(Number.isFinite(at.x + at.y + at.z), `${where}: ${bone}`).toBe(true);
          if (bone.startsWith("shoe")) expect(at.y, `${where}: ${bone}`).toBeGreaterThan(it.measure.ankle * 0.8);
        }
        for (const i of [0, 1] as const) expect(it.palm(i, palm).distanceTo(it.at(i === 0 ? "sleeve-1" : "sleeve1")), `${where}: hand ${i}`).toBeLessThan(1.35 * long);
        expect(MOUTHS.reduce((sum, mouth) => sum + one.shows()[mouth], 0), `${where}: his mouth`).toBeCloseTo(1, 5);
        expect(pose.spot.squash).toBeLessThan(0.2);
      }
    }
  });
});

