// A body out of a file stands on the floor through all it does. Bugs (strangers' films, 2026-12-23 and 24): the Greedygut
// and the Trooper went over with both feet off the floor through every stride, one struck stood like a post, and one who
// got up again went from lying to standing in a jump.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Told } from "../../src/stage/director.ts";
import type { Blow, BlowBy } from "../../src/cinema/figure/blows.ts";
import { BLOWS } from "../../src/cinema/figure/blows.ts";
import type { Falls, GoesBy } from "../../src/cinema/figure/index.ts";
import { FALLS } from "../../src/cinema/figure/falls.ts";
import { stand } from "../../src/cinema/figure/index.ts";
import { cornerOf, figureOf, meshesOf, settle } from "../../src/cinema/figure/read.ts";
import { GOES } from "../../src/cinema/figure/steps.ts";

type P = readonly [number, number, number];
/** 1.8 high, its front to +Z, with every joint a body can have. */
const JOINTS: Readonly<Record<string, readonly [over: string | null, at: P]>> = {
  root: [null, [0, 0, 0]], body: ["root", [0, 0.95, 0]], crown: ["body", [0, 1.52, 0.02]],
  sleeve1: ["body", [0.2, 1.42, 0]], fore1: ["sleeve1", [0.25, 1.14, 0]], fist1: ["fore1", [0.27, 0.9, 0.1]],
  "sleeve-1": ["body", [-0.2, 1.42, 0]], "fore-1": ["sleeve-1", [-0.25, 1.14, 0]], "fist-1": ["fore-1", [-0.27, 0.9, 0.1]],
  leg1: ["body", [0.1, 0.92, 0]], shin1: ["leg1", [0.12, 0.5, 0.04]], shoe1: ["shin1", [0.13, 0.09, 0]],
  "leg-1": ["body", [-0.1, 0.92, 0]], "shin-1": ["leg-1", [-0.12, 0.5, 0.04]], "shoe-1": ["shin-1", [-0.13, 0.09, 0]],
};
/** What hangs on a joint: a box of a size about a place. */
const PARTS: readonly (readonly [name: string, on: string, size: P, at: P])[] = [
  ["trunk", "body", [0.34, 0.6, 0.24], [0, 1.2, 0]], ["head", "crown", [0.22, 0.28, 0.24], [0, 1.66, 0.03]],
  ["thigh1", "leg1", [0.12, 0.42, 0.12], [0.11, 0.71, 0.02]], ["thigh-1", "leg-1", [0.12, 0.42, 0.12], [-0.11, 0.71, 0.02]],
  ["sole1", "shoe1", [0.1, 0.09, 0.26], [0.13, 0.045, 0.06]], ["sole-1", "shoe-1", [0.1, 0.09, 0.26], [-0.13, 0.045, 0.06]],
];
function file(): THREE.Group {
  const scene = new THREE.Group(), bones = new Map<string, THREE.Bone>();
  for (const [name, [over, at]] of Object.entries(JOINTS)) {
    const bone = Object.assign(new THREE.Bone(), { name }), from = over === null ? [0, 0, 0] as const : JOINTS[over]![1];
    bone.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
    (over === null ? scene : bones.get(over)!).add(bone);
    bones.set(name, bone);
  }
  scene.updateMatrixWorld(true);
  const all = [...bones.values()], skeleton = new THREE.Skeleton(all);
  for (const [name, on, size, at] of PARTS) {
    const shape = new THREE.BoxGeometry(...size, 2, 4, 4).translate(...at), n = shape.getAttribute("position").count, i = all.indexOf(bones.get(on)!);
    shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, () => [i, 0, 0, 0]).flat(), 4));
    shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = Object.assign(new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial()), { name });
    scene.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
  }
  return scene;
}

/** He is 1 high here and his floor is at 0. */
const body = (o: { readonly goes?: GoesBy; readonly falls?: Falls; readonly blow?: BlowBy } = {}) => stand(figureOf(file(), []), { height: 1, ground: 0, turn: -33, falls: o.falls ?? "fold", goes: o.goes ?? "runs", strikes: { blow: o.blow ?? "chop" } });
type Body = ReturnType<typeof body>;
/** Every corner of him as the stage tells him to stand, `hit` far into a blow he takes. */
function seen(who: Body, by: Partial<Told>, hit = 0): Readonly<Record<string, readonly THREE.Vector3[]>> {
  who.animate(0, 0, hit, null, { struck: null, walked: null, ...by });
  settle(who.root);
  return Object.fromEntries(meshesOf(who.root).map((mesh) => [mesh.name, Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => cornerOf(mesh, i, new THREE.Vector3()).clone())]));
}
type Seen = ReturnType<typeof seen>;
const lowest = (all: Seen): number => Math.min(...Object.values(all).flat().map((c) => c.y)), top = (all: Seen): number => Math.max(...all["head"]!.map((c) => c.y));
const onFloor = (all: Seen, when: string, up = 0.03): void => {
  expect(lowest(all), `${when}: under the floor`).toBeGreaterThan(-0.03);
  expect(lowest(all), `${when}: over the floor`).toBeLessThan(up);
};
const struck = (big: number): NonNullable<Told["struck"]> => ({ ms: 200, toward: 1, hard: big, big, flash: false });

describe("a body out of a file has its feet on the floor", () => {
  it("standing and struck, and is seen to take the smallest blow", () => {
    const who = body(), stands = seen(who, {}), back = (all: Seen): number => Math.max(...all["head"]!.map((c) => c.x)) - Math.max(...stands["head"]!.map((c) => c.x));
    onFloor(stands, "stands");
    for (const big of [0.1, 1]) onFloor(seen(who, { struck: struck(big) }, 1), `struck by ${big}`);
    expect(back(seen(who, { struck: struck(0.375) }, 0.35))).toBeGreaterThan(0.08);
  });

  it("at every moment of every walk", () => {
    for (const goes of Object.keys(GOES) as GoesBy[]) {
      const who = body({ goes });
      for (const way of [-1, 1] as const) for (let at = 0; at < 3; at += 0.13) onFloor(seen(who, { steps: { at, of: 3, way } }), `${goes} at ${at}`, goes === "glides" ? 0.08 : 0.03);
    }
  });

  it("through all of every blow of his", () => {
    for (const blow of (Object.keys(BLOWS) as BlowBy[]).filter((by) => (BLOWS[by] as Blow).waits?.keeps !== true)) {
      const who = body({ blow });
      for (const [at, held, left] of [[0.1, 0, 1], [0.5, 0, 1], [0.75, 0, 1], [1, 0, 1], [1, 1, 1], [1, 1, 0.3]] as const) onFloor(seen(who, { swing: { at, left, by: "raise", held, went: 0.14 * Math.max(0, at * 2 - 1) ** 2, gone: 0 } }), `${blow} at ${at}, held ${held}, left ${left}`);
    }
  });
});

// `rolls` is for a body of rings on many feet, which has a stand of its own.
const DOWN = (Object.keys(FALLS) as Falls[]).filter((f) => f !== "rolls");
describe("a body that is felled", () => {
  it("ends down on the floor, neither in it nor over it", () => {
    for (const falls of DOWN) {
      const who = body({ falls }), stands = top(seen(who, {})), lies = seen(who, { felled: { ms: 2000, left: 1 } });
      expect(lowest(lies), falls).toBeGreaterThan(-0.14);
      expect(lowest(lies), falls).toBeLessThan(0.06);
      expect(top(lies), falls).toBeLessThan(0.85 * stands);
    }
  });

  it("gets up again, no part of it further from one picture to the next than as it fell", () => {
    for (const falls of DOWN.filter((f) => "rises" in FALLS[f])) {
      const who = body({ falls }), long = who.rises!, every = (ms: number): readonly number[] => Array.from({ length: Math.ceil(ms / 16) + 1 }, (_, i) => i * 16);
      const furthest = (all: readonly Partial<Told>[]): number => {
        const seenAt = all.map((by) => seen(who, by));
        return Math.max(...seenAt.slice(1).flatMap((now, i) => Object.keys(now).flatMap((part) => now[part]!.map((c, k) => c.distanceTo(seenAt[i]![part]![k]!)))));
      };
      const fell = furthest([{}, ...every(1200).map((ms) => ({ felled: { ms, left: 1 } }))]);
      const rose = furthest([{ felled: { ms: 1200, left: 1 } }, ...every(long).map((ms) => ({ felled: { ms: 1200 + ms, left: 1 - Math.min(1, ms / long), up: Math.min(1, ms / long) } })), {}]);
      expect(rose, falls).toBeLessThan(fell);
    }
  });
});
