// Two bodies that go by something no other does (2026-12-24; skin/scps): nobody sees SCP-531 move, though the stage carries it across the
// room, and every SCP-3579 is the same one, so all of them open their mouths at once, however far apart the stage has set their clocks.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cat-and-alligators.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";

/** A figure as the stage holds it: `at` puts it somewhere and gives it one picture. */
function held(key: string) {
  const f = makeCast(key), place = new THREE.Group(), home = f.root.position.clone();
  place.add(f.root);
  return { place, part: (name: string) => f.root.getObjectByName(name)!, at: (x: number, time: number, attack = 0) => { place.position.x = x; f.root.position.copy(home); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, attack, 0); place.updateMatrixWorld(true); } };
}
const across = (o: THREE.Object3D): number => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).x;

describe("SCP-531", () => {
  it("is seen where it was till it is seen on his foot, and nowhere between", () => {
    const cat = held("enemy/beast_a2_brass+braced_2"), sits = cat.part("sits"), seen: number[] = [];
    for (let k = 0; k < 40; k++) cat.at(0, 0.1 + k / 60);
    const from = across(sits);
    for (let k = 1; k <= 12; k++) { cat.at((-2 * k) / 12, 0.8 + k / 60, Math.min(1, k / 12)); seen.push(across(sits) - from); }
    for (let k = 0; k < 6; k++) { cat.at(-2, 1.05 + k / 60, 1); seen.push(across(sits) - from); }
    for (const x of seen) expect(Math.min(Math.abs(x), Math.abs(x + 2)), `${x}`).toBeLessThan(0.12);
    expect(seen[4]).toBeGreaterThan(-0.12);
    expect(seen.at(-1)).toBeLessThan(-1.88);
  });
});

describe("SCP-3579", () => {
  it("is the same alligator three times over: their heads turn and their mouths open together", () => {
    const three = [0, 2.9, 7.3].map((late) => ({ late, ...held("enemy/beast_a3_gator") })), wide = three.map(() => [] as number[]);
    for (let k = 1; k < 200; k++) for (const [n, one] of three.entries()) { one.at(0, 0.1 + one.late + k / 60); wide[n]!.push(one.part("jaw").rotation.z); }
    // A picture's difference, for one of them keeps the time for all.
    for (const other of wide.slice(1)) for (const [k, x] of other.entries()) if (k > 3) expect(Math.min(Math.abs(x - wide[0]![k]!), Math.abs(x - wide[0]![k - 1]!)), `${k}`).toBeLessThan(0.01);
    expect(Math.max(...wide[0]!) - Math.min(...wide[0]!)).toBeGreaterThan(0.02);
  });
});
