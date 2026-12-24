// The machines and the stone among the big SCPs (skin/big/forge.ts): what could break in them without anybody seeing it.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";
import { ARCH, type Fire457 } from "../skin/fire-now.ts";
import { HIGH, SPRUNG, type Chains2317 } from "../skin/chains-now.ts";
import { stanced, type Stance } from "../skin/foe-acts.ts";
import { makeGiant } from "../skin/scp_2317.ts";
import { makeFire } from "../skin/scp_457.ts";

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
  it("strikes with one bundle of its cables, and its case stays where it is", () => {
    const f = makeCast(key("a3_scp_079", "braced")) as unknown as Figure;
    lives(f, 0.01, 1);
    const [case0, hand0] = [head(f), hand(f)];
    lives(f, 1, 1.4, (t) => Math.min(1, (t - 1) / 0.2));
    expect(head(f).distanceTo(case0)).toBeLessThan(0.12);
    expect(hand0.x - hand(f).x).toBeGreaterThan(0.6);
  });
  it("keeps its feet on the floor while it breathes and strikes", () => {
    const f = makeCast(key("a3_scp_079", "braced")) as unknown as Figure;
    lives(f, 0.01, 0.9);
    const low = boxOf(f).min.y;
    lives(f, 0.9, 1.3, (t) => Math.min(1, (t - 0.9) / 0.2));
    expect(Math.abs(boxOf(f).min.y - low)).toBeLessThan(0.02);
  });
});

describe("SCP-914", () => {
  const hand = (so: Stance): number => { const f = makeCast(key("a2_scp_914", so)) as unknown as Figure; lives(f, 0.01, 1.2); return bonesOf(f).find((b) => b.name === "dial")!.rotation.z; };
  it("has its hand at another of its five marks on each setting", () => {
    const marks = (["rough", "coarse", "ajar", "fine", "veryFine"] as const).map(hand);
    for (const [i, a] of marks.entries()) if (i > 0) expect(marks[i - 1]! - a).toBeCloseTo((2 * Math.PI) / 5, 1);
    expect(marks[2]).toBeCloseTo(0, 1);
  });
});

describe("SCP-173", () => {
  it("is so, and then it is otherwise, and nobody sees it move", () => {
    const f = makeCast(key("scp_173")) as unknown as Figure, at = (t: number): readonly number[] => { f.animate(t, 0, 0); return stood(f); };
    expect(at(1.2)).toEqual(at(2.6));
    expect(at(4)).not.toEqual(at(2.6));
  });
});

const CHAINED: Chains2317 = { off: 0, of: 7, rise: 93, deep: 207, low: 207, strains: false, bows: false, heaves: null, goes: false };
describe("SCP-2317", () => {
  const giant = (so: Partial<Chains2317>): Figure => makeGiant("enemy/beast_a3_scp_2317", () => ({ ...CHAINED, ...so })) as unknown as Figure;
  it("comes up as far as the page says it stands over the rail, with its mouth shut until the last chain is off", () => {
    const jaw = (f: Figure): number => bonesOf(f).find((b) => b.parent === bonesOf(f)[2])!.rotation.z;
    for (const [off, rise] of [[0, 93], [3, 180], [6, 264]] as const) {
      const f = giant({ off, rise }), top = boxOf(f).max.y * HIGH * 0.92 - (-0.53 / 0.92) * HIGH * 0.92 - 207;
      expect(top, `${off} off`).toBeGreaterThan(rise);
      expect(top, `${off} off`).toBeLessThan(rise + 52);
      expect(Math.abs(jaw(f)), `${off} off`).toBeLessThan(0.02);
    }
    expect(jaw(giant({ off: 7, rise: 291 }))).toBeGreaterThan(0.2);
  });
  it("hangs from as many chains as are on it: the others end in the air", () => {
    const low = (f: Figure): number => {
      let n = 0;
      f.root.traverse((x) => {
        const chains = x as THREE.InstancedMesh;
        if (chains.isInstancedMesh !== true || chains.count < 40) return;
        const m = new THREE.Matrix4(), at = new THREE.Vector3(), rows = new Set<number>();
        for (let i = 0; i < chains.count; i++) { chains.getMatrixAt(i, m); at.setFromMatrixPosition(m); if (at.y < 14) rows.add(Math.round(at.x / 15)); }
        n = rows.size;
      });
      return n;
    };
    expect([0, 1, 4].map((off) => low(giant({ off, rise: 180 })))).toEqual([7, 6, 3]);
    expect(SPRUNG).toHaveLength(7);
  });
});

describe("SCP-457", () => {
  const LIT: Fire457 = { fed: 0.4, strikes: false, shut: false, opens: false };
  /** The two ends of a tail of his coat: from its root on, how far up its tip is, in the arch's own measure. */
  const falls = (is: Fire457): readonly number[] => {
    const f = makeFire("fire", () => is) as unknown as Figure, y = (b: THREE.Object3D): number => b.getWorldPosition(new THREE.Vector3()).y * ARCH.h * 0.92;
    f.root.updateMatrixWorld(true);
    const chains = bonesOf(f).filter((b) => { let n = 0, x: THREE.Object3D | undefined = b; while (x !== undefined) { n++; x = x.children.find((c) => (c as THREE.Bone).isBone); } return n === 5 && !(b.parent as THREE.Bone).children.some((c) => c === b && (b.parent as THREE.Bone).parent === b); });
    return chains.map((root) => { let tip: THREE.Object3D = root; for (let c: THREE.Object3D | undefined = root; c !== undefined; c = c.children.find((x) => (x as THREE.Bone).isBone)) tip = c; return y(tip) - y(root); });
  };
  it("falls upwards while he burns, and hangs again once he is out", () => {
    const [burns, out] = [falls(LIT), falls({ ...LIT, shut: true })];
    expect(burns.length).toBeGreaterThanOrEqual(4);
    expect(burns.filter((x) => x > 40).length).toBeGreaterThanOrEqual(4);
    expect(out.every((x) => x < 40)).toBe(true);
  });
});
