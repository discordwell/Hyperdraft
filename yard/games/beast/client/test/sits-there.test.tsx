// Regression (filmed, 2026-12-25): in a room where everything sleeps the sleepers walked in from the side, with their steps.
import * as THREE from "three";
import { expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";
import { stanced } from "../skin/foe-acts.ts";

// Regression (filmed, 2026-12-25): the men stood for the first third of a second, and only then sat down.
it("whoever sleeps there sits from the first picture he is in", () => {
  for (const key of ["enemy/beast_guard", "enemy/beast_a2_security", "enemy/beast_grey"]) {
    const f = makeCast(stanced(key, "sleeps"));
    const high = (time: number): number => { f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, 0, 0); f.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(f.root, true).max.y; };
    const first = high(1);
    expect(Math.abs(high(4) - first), key).toBeLessThan(0.06);
  }
});
