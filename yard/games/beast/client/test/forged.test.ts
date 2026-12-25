// The machines and the stone among the big SCPs (skin/big/forge.ts): what could break in them without anybody seeing it.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";
import { stanced, type Stance } from "../skin/foe-acts.ts";

type Figure = { readonly root: THREE.Object3D; readonly animate: (time: number, attack: number, hit: number, act?: never, told?: never) => unknown };
const key = (kind: string, ...so: readonly Stance[]): string => stanced(`enemy/beast_${kind}`, ...so);
const bonesOf = (f: Figure): readonly THREE.Bone[] => { const all: THREE.Bone[] = []; f.root.traverse((x) => { if ((x as THREE.Bone).isBone) all.push(x as THREE.Bone); }); return all; };
/** Where every bone of one stands and how it is turned, as numbers. */
const stood = (f: Figure): readonly number[] => { f.root.updateMatrixWorld(true); return bonesOf(f).flatMap((b) => b.matrixWorld.elements.map((x) => Math.round(x * 1e4) / 1e4)); };
/** Lives from one moment to another, sixty pictures a second. */
const lives = (f: Figure, from: number, to: number, attack: (t: number) => number = () => 0): void => { for (let t = from; t < to; t += 1 / 60) f.animate(t, attack(t), 0); f.animate(to, attack(to), 0); };
const boxOf = (f: Figure): THREE.Box3 => { f.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(f.root, true); };

describe("a figure that is one mesh on its bones", () => {
  it.each(["a3_scp_079", "a2_scp_914", "scp_173"])("%s stands on the floor and a height high, measured of what is seen", (kind) => {
    const box = boxOf(makeCast(key(kind)) as unknown as Figure);
    expect(box.min.y).toBeGreaterThan(-0.56);
    expect(box.min.y).toBeLessThan(-0.44);
    expect(box.max.y).toBeGreaterThan(0.44);
    expect(box.max.y).toBeLessThan(0.56);
  });

  it("has nothing in it that is no number, whatever it does", () => {
    for (const [kind, so] of [["a3_scp_079", ["braced_3", "mem_1"]], ["a3_scp_079", ["shut"]], ["a3_scp_079", ["sleeps"]], ["a2_scp_914", ["veryFine"]], ["a2_scp_914", ["gapes"]], ["scp_173", ["watched"]]] as const) {
      const f = makeCast(key(kind, ...so)) as unknown as Figure;
      lives(f, 0.01, 1, (t) => Math.max(0, Math.sin(t * 6)));
      expect(stood(f).every(Number.isFinite), `${kind} ${so.join()}`).toBe(true);
    }
  });
});

describe("SCP-079", () => {
  const head = (f: Figure): THREE.Vector3 => { f.root.updateMatrixWorld(true); return bonesOf(f)[2]!.getWorldPosition(new THREE.Vector3()); };
  const hand = (f: Figure): THREE.Vector3 => { f.root.updateMatrixWorld(true); return bonesOf(f).at(-1)!.getWorldPosition(new THREE.Vector3()); };
  it("keeps its feet on the floor while it breathes and strikes", () => {
    const f = makeCast(key("a3_scp_079", "braced")) as unknown as Figure;
    lives(f, 0.01, 0.9);
    const low = boxOf(f).min.y;
    lives(f, 0.9, 1.3, (t) => Math.min(1, (t - 0.9) / 0.2));
    expect(Math.abs(boxOf(f).min.y - low)).toBeLessThan(0.02);
  });
});

