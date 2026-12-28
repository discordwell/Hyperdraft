// The hermit in the shell Pip gave it: a whorl in the colours of his wings, and out of the mouth of it the crab. At a touch
// it is gone into it at once; then its eyes come out to see, and then the rest.

import * as THREE from "three";
import type { Comes } from "./company.ts";
import { Heap, TAU, abs, between, cos, exp, makeStuff, max, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";

const RED: Stuff = { color: "#c2402f", under: "#4a1220", of: "stone", rough: 0.45 }, PALE: Stuff = { ...RED, color: "#e59a72" };
const ORANGE = new THREE.Color("#ee8a35"), CREAM = new THREE.Color("#fbe6bd"), NAVY = new THREE.Color("#26223f");

/** The middle of the shell's mouth. It looks at us, the point goes up behind, and the crab sits in it. */
const MOUTH: V3 = [0.07, 0.27, -0.04];
const [ALONG, OUT, FRONT] = (() => {
  const along = new THREE.Vector3(0.68, 0.72, -0.2).normalize(), seen = new THREE.Vector3(-0.12, -0.12, 1), front = seen.addScaledVector(along, -seen.dot(along)).normalize();
  return [along, along.clone().cross(front).negate(), front] as const;
})();
/** The shell: a tube wound round and up to a point, its mouth at the end of the last turn. */
const TURNS = 3.4, GROWS = 2.05, WIDE = 0.24, HOW = 0.205;
function whorl(heap: Heap): void {
  const at = (u: number, v: number): V3 => {
    const k = GROWS ** (-TURNS * (1 - v)), a = TAU * TURNS * (v - 1), w = (1 - u) * TAU, r = WIDE * k * (1 + 0.05 * abs(sin(v * 120)) * ramp(v, 0.3, 0.6)), out = HOW * k + r * cos(w), up = 0.54 * (1 - k) + r * 1.1 * sin(w);
    const on = (i: "x" | "y" | "z") => OUT[i] * (out * cos(a) - HOW) + FRONT[i] * out * sin(a) + ALONG[i] * up;
    return [MOUTH[0] + on("x"), MOUTH[1] + on("y"), MOUTH[2] + on("z")];
  };
  heap.sheet({ color: "#ffffff", under: "#7a4426", rough: 0.35 }, 16, 76, at, undefined, true, (u, v) => {
    // Round the shoulder of it goes a dark line with pale spots, as round the edge of his wings.
    const band = exp(-(((u - 0.86) / 0.06) ** 2)), spots = band * ramp(sin(v * TAU * TURNS * 7), 0.35, 0.7), foot = ramp(abs(u - 0.4), 0.24, 0.08);
    return ORANGE.clone().lerp(CREAM, 0.7 * foot + 0.3 * ramp(sin(v * 120), 0.5, 1)).lerp(NAVY, 0.95 * ramp(band, 0.25, 0.6)).lerp(CREAM, spots);
  });
  // Its lip, worn pale, and the dark in it.
  heap.limb({ color: "#fdeccb", rough: 0.35 }, Array.from({ length: 19 }, (_, i) => at(i / 18, 1)), 0.028, 26, 5);
  heap.sheet({ color: "#2b1018", under: "#12060c", rough: 0.95 }, 18, 1, (u, v) => { const p = at(u, 0.965), m = at(0, 0.965), n = at(0.5, 0.965); return [mix((m[0] + n[0]) / 2, p[0], 1 - v), mix((m[1] + n[1]) / 2, p[1], 1 - v), mix((m[2] + n[2]) / 2, p[2], 1 - v)]; }, undefined, true);
}
/** Of two or three joints, each a little thinner than the last. */
const leg = (heap: Heap, points: readonly V3[], r: number, s = RED): Heap => heap.limb(s, points, (t) => r * (1 - 0.75 * t) * (1 + 0.18 * sin(t * TAU * 2.5)), points.length * 5, 7);
/** One claw, as the great one of his own place is: the hand and its finger in one, and the thumb against it. */
function pincer(heap: Heap, size: number): void {
  const of = (points: readonly V3[]) => points.map(([x, y, z]): V3 => [x * size, y * size, z * size]);
  heap.limb(RED, of([[0, 0, 0], [0.01, 0.09, 0], [0.045, 0.2, 0], [0.05, 0.31, 0.01], [-0.005, 0.42, 0.01]]), (t) => size * (t < 0.42 ? mix(0.05, 0.115, sin((t / 0.42) * TAU / 4)) : 0.115 * (1 - ((t - 0.42) / 0.6) ** 1.5)), 18, 10);
  heap.limb(PALE, of([[-0.055, 0.14, 0.02], [-0.125, 0.2, 0.02], [-0.135, 0.29, 0.02], [-0.075, 0.37, 0.02]]), (t) => 0.05 * size * (1 - 0.85 * t * t), 12, 8);
}

export const crab: Comes = function* ({ light, onFrame }, into) {
  const stuff = makeStuff(light), shell = new THREE.Group(), house = new Heap();
  whorl(house);
  // Its shell alone throws a shadow: the rest of it is small, and under that.
  shell.add(house.mesh(stuff));
  yield;
  const body = new THREE.Group(), trunk = new Heap(), feet = [new THREE.Group(), new THREE.Group()] as const, great = new THREE.Group(), small = new THREE.Group();
  trunk.ball(RED, [0, 0.17, 0.02], 0.15, 0.105, 0.14, 16).ball(PALE, [0, 0.13, 0.11], 0.1, 0.06, 0.07, 12);
  for (const s of [-1, 1]) trunk.limb(PALE, [[s * 0.03, 0.2, 0.13], [s * 0.12, 0.33, 0.24], [s * 0.3, 0.36, 0.3]], (t) => 0.009 * (1 - 0.7 * t), 12, 4);
  body.add(trunk.mesh(stuff, false));
  feet.forEach((g, i) => {
    const s = i === 0 ? -1 : 1, heap = new Heap();
    times(3, (n) => leg(heap, [[s * 0.1, 0.13, 0.03 - 0.03 * n], [s * (0.26 + 0.03 * n), 0.2 - 0.02 * n, 0.12 - 0.09 * n], [s * (0.37 + 0.02 * n), 0.0, 0.2 - 0.14 * n]], 0.04));
    g.add(heap.mesh(stuff, false));
    body.add(g);
  });
  for (const [g, x, size] of [[great, -0.2, 1.1], [small, 0.17, 0.72]] as const) {
    const heap = new Heap();
    pincer(heap, size);
    g.add(heap.mesh(stuff, false));
    g.position.set(x, 0.1, 0.2);
    body.add(g);
  }
  yield;
  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group(), heap = new Heap();
    heap.limb(PALE, [[0, 0, 0], [s * 0.01, 0.1, 0.01], [s * 0.022, 0.17, 0.02]], (t) => 0.022 - 0.006 * t, 6, 7);
    heap.ball({ color: "#fbf5e6", rough: 0.2, glow: 0.18 }, [s * 0.024, 0.2, 0.025], 0.05, 0.053, 0.05, 14).ball({ color: "#0a0812", rough: 0.08 }, [s * 0.02, 0.202, 0.056], 0.028, 0.032, 0.024, 12).ball({ color: "#ffffff", glow: 1 }, [s * 0.02 + 0.012, 0.215, 0.078], 0.008, 0.008, 0.005, 6);
    heap.ball(RED, [s * 0.024, 0.218, 0.012], 0.054, 0.044, 0.052, 12);
    g.add(heap.mesh(stuff, false));
    return { g, s };
  });
  // The middle of all of it is the middle of its place.
  const all = new THREE.Group();
  all.position.x = -0.1;
  into.add(all.add(shell, body, ...eyes.map(({ g }) => g)));
  onFrame((now, ms) => {
    const { time } = now, gone = between(ms, 0, 170, 1750, 2350), blind = between(ms, 0, 130, 1000, 1350), peeps = between(ms, 0, 130, 1800, 2350), thump = ms < 900 ? exp(-max(0, ms - 150) / 130) * sin(max(0, ms - 150) / 42) : 0;
    shell.position.y = -0.045 * gone + 0.012 * thump;
    shell.rotation.z = 0.06 * thump;
    body.visible = gone < 0.98;
    body.position.set(MOUTH[0] * gone, 0.02 * sin(time * 1.4) * (1 - gone) + 0.16 * gone, 0.06 - 0.36 * gone);
    body.scale.setScalar(1 - 0.72 * gone);
    // Now and then it waves the great one.
    const waves = max(0, sin(time * 0.43)) ** 10 * (1 - gone);
    great.rotation.set(0.2, 0.2, 0.75 + 0.1 * sin(time * 0.9) - 0.5 * waves + 0.28 * waves * sin(time * 8));
    small.rotation.set(0.3, -0.2, -0.85 + 0.08 * sin(time * 1.1 + 1));
    feet[0].rotation.z = 0.03 * sin(time * 1.4 + 1);
    feet[1].rotation.z = 0.03 * sin(time * 1.4);
    for (const { g, s } of eyes) {
      // Its eyes come out first, and look from the dark of the mouth until the rest does.
      g.position.set(s * 0.066 + MOUTH[0] * peeps, mix(0.23 + 0.02 * sin(time * 1.4), 0.12, peeps) - 0.06 * blind, mix(0.18, 0.02, peeps) - 0.2 * blind);
      g.scale.setScalar(1 - 0.6 * blind);
      g.visible = blind < 0.98;
      g.rotation.set(0.1 * sin(time * 0.6 + s), 0.35 * sin(time * 0.5) * (1 - gone), -s * (0.1 + 0.05 * sin(time * 0.8 + s)));
    }
  });
};
