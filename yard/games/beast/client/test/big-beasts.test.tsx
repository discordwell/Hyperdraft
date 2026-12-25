// The three whose bodies are worked out of clay (skin/big/clay.ts, hide.ts, gait.ts; 2026-12-24): SCP-939, SCP-682 and SCP-3199. What can break here
// without anybody seeing it: a skin with a hole in it, a leg that is longer in one pose than in another, a foot that slides under a body
// that only breathes, a rule that no longer shows on the body.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/big-beasts.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";
import { FLEES, LEAPS, LUNGES, READY, REGROWS, foeActOf, stanced, type Stance } from "../skin/foe-acts.ts";
import { Clay, type Skin } from "../skin/big/clay.ts";
import { type Numbers, type Shape, numbersOf, shaped, takes } from "../skin/big/hide.ts";

const KEYS = ["enemy/beast_scp_939", "enemy/beast_a3_scp_682", "enemy/beast_a2_scp_3199"] as const;
type Figure = ReturnType<typeof makeCast>;
type Told = NonNullable<Parameters<Figure["animate"]>[4]>;
const blows = { landed: 0, of: 1, next: 0 };
/** Lives it from one moment to another as the stage does, and leaves it as it stands then. */
function lives(f: Figure, from: number, to: number, at: (t: number) => Parameters<Figure["animate"]> extends readonly [number, ...infer More] ? Partial<More> : never = () => [] as never): void {
  for (let t = from; t <= to + 1e-6; t += 1 / 30) {
    f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1);
    const [attack = 0, hit = 0, act = null, told = null] = at(t) as [number?, number?, Parameters<Figure["animate"]>[3]?, Told?];
    f.animate(t, attack, hit, act, told);
  }
  f.root.updateMatrixWorld(true);
}
/** Its largest skin, and where its bones are. */
const skinOf = (f: Figure): THREE.SkinnedMesh => { let most: THREE.SkinnedMesh | null = null; f.root.traverse((x) => { if (x instanceof THREE.SkinnedMesh && (most === null || x.geometry.getAttribute("position").count > most.geometry.getAttribute("position").count)) most = x; }); return most!; };
const bonesOf = (f: Figure): THREE.Vector3[] => skinOf(f).skeleton.bones.map((b) => b.getWorldPosition(new THREE.Vector3()));
const far = (a: readonly THREE.Vector3[], b: readonly THREE.Vector3[]): number => Math.max(...a.map((x, i) => x.distanceTo(b[i]!)));
const struckAt = (ms: number): Told => ({ struck: { ms, hard: 0.5, toward: 1, flash: false }, walked: null }) as unknown as Told;

describe("a skin worked out of clay", () => {
  /** Every edge of a skin belongs to two of its faces, but for those at the plane it is halved on. */
  const holes = (s: Skin): number => {
    const seen = new Map<string, number>();
    for (let i = 0; i < s.index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]] as const) { const [p, q] = [s.index[i + a]!, s.index[i + b]!], k = p < q ? `${p} ${q}` : `${q} ${p}`; seen.set(k, (seen.get(k) ?? 0) + 1); }
    return [...seen.values()].filter((n) => n !== 2).length;
  };
  const arm = (): Clay => new Clay().lump(0, [0, 0, 0], [10, 0, 0], 4, 3).lump(1, [10, 0, 0], [18, 6, 0], 3, 2).lump(1, [6, 3, 0], [8, 6, 0], 1.4, 1, { cut: true });

  it("is closed, looks outward everywhere, and hangs on its bones by whole shares", () => {
    const s = arm().skin(0.8);
    expect(s.count).toBeGreaterThan(300);
    expect(holes(s)).toBe(0);
    for (let n = 0; n < s.count; n++) {
      expect(s.shares[n * 4]! + s.shares[n * 4 + 1]! + s.shares[n * 4 + 2]! + s.shares[n * 4 + 3]!).toBeCloseTo(1, 4);
      expect(s.open[n]).toBeGreaterThanOrEqual(0);
    }
    // Its faces turn the way its points look, so none is seen from behind.
    const p = (i: number): THREE.Vector3 => new THREE.Vector3().fromArray(s.position, i * 3), q = (i: number): THREE.Vector3 => new THREE.Vector3().fromArray(s.normal, i * 3);
    let wrong = 0;
    for (let i = 0; i < s.index.length; i += 3) { const [a, b, c] = [s.index[i]!, s.index[i + 1]!, s.index[i + 2]!]; if (p(b).sub(p(a)).cross(p(c).sub(p(a))).dot(q(a).add(q(b)).add(q(c))) < 0) wrong++; }
    expect(wrong / (s.index.length / 3)).toBeLessThan(0.01);
  });

  it("made as one half ends on its middle, so that its mirror closes it", () => {
    const s = arm().skin(0.8, { half: true });
    expect(Math.min(...Array.from({ length: s.count }, (_, n) => s.position[n * 3 + 2]!))).toBeGreaterThan(-0.81);
    expect(Array.from({ length: s.count }, (_, n) => s.position[n * 3 + 2]!).some((z) => z < 0)).toBe(true);
  });
});

describe("what is shaped beside the page", () => {
  it("comes back as the very skin the page would have made", () => {
    const shape: Shape = { name: "a lump of the test", make: (flesh) => void flesh.clay(new Clay().lump(0, [0, 0, 0], [4, 0, 0], 2, 1).skin(0.7), (at, out) => { out.r = at.open; out.deep = 1; }) };
    const { name, index, all } = numbersOf(shape) as Extract<Numbers, { name: string }>, made = shaped(shape);
    takes({ name: "the same again", index, all });
    const taken = shaped({ name: "the same again", make: () => expect.fail("it was there already") });
    expect(name).toBe(shape.name);
    expect(Object.keys(taken.attributes).sort()).toEqual(Object.keys(made.attributes).sort());
    for (const [k, a] of Object.entries(made.attributes)) expect([taken.getAttribute(k).itemSize, taken.getAttribute(k).count], k).toEqual([a.itemSize, a.count]);
    expect(taken.index!.count).toBe(made.index!.count);
  });
});

describe("the three of clay", () => {
  it("are shaped once for all of a kind", () => {
    for (const key of KEYS) expect(skinOf(makeCast(key)).geometry, key).toBe(skinOf(makeCast(key)).geometry);
  });

  it("stand another way for every way their rules and their next moves have them stand", () => {
    const ways: Readonly<Record<(typeof KEYS)[number], readonly Stance[]>> = {
      "enemy/beast_scp_939": ["hears", "springs", "curls", "sleeps"],
      "enemy/beast_a3_scp_682": ["lowers", "rears_up", "knits", "coiled", "shoves", "sleeps"],
      "enemy/beast_a2_scp_3199": ["cranes", "peers", "tiny", "sleeps"],
    };
    for (const key of KEYS) {
      const at = (so: Stance | null): THREE.Vector3[] => { const f = makeCast(so === null ? key : stanced(key, so)); lives(f, 3, 5.3); return bonesOf(f); };
      const all = [null, ...ways[key]].map((so) => [so ?? "at rest", at(so)] as const);
      for (const [i, [a, x]] of all.entries()) for (const [b, y] of all.slice(i + 1)) if (!(a === "coiled" && b !== "at rest") && !(b === "sleeps" && (a === "curls" || a === "shoves"))) expect(far(x, y), `${key}: ${a}, ${b}`).toBeGreaterThan(0.05);
      expect(Object.values(typeof READY[key.replace(/^enemy\/beast_(a\d_)?/, "")] === "string" ? [READY[key.replace(/^enemy\/beast_(a\d_)?/, "")]] : READY[key.replace(/^enemy\/beast_(a\d_)?/, "")]!).every((so) => ways[key].includes(so as Stance) || so === "springs"), key).toBe(true);
    }
  });

  // The bones of its legs, the hip or shoulder first: [upper, lower, foot, toes].
  const LEGS: Readonly<Record<(typeof KEYS)[number], readonly (readonly number[])[]>> = {
    "enemy/beast_scp_939": [[14, 15, 16, 17], [18, 19, 20, 21], [23, 24, 25, 26], [27, 28, 29, 30]],
    "enemy/beast_a3_scp_682": [[14, 15, 16, 17], [18, 19, 20, 21], [22, 23, 24, 25], [26, 27, 28, 29]],
    "enemy/beast_a2_scp_3199": [[16, 17, 18, 19], [23, 24, 25, 26]],
  };

  it("have legs as long in a blow, in flight, hurt and in the cage as they stand", () => {
    const long = (at: readonly THREE.Vector3[], leg: readonly number[]): number[] => leg.slice(1).map((b, i) => at[b]!.distanceTo(at[leg[i]!]!));
    for (const key of KEYS) {
      const f = makeCast(key);
      lives(f, 3, 4);
      const rest = LEGS[key].map((leg) => long(bonesOf(f), leg));
      const moments: readonly (readonly [string, () => void])[] = [
        ["a blow", () => lives(f, 4, 4.4, () => [0.6] as never)], ["hit", () => lives(f, 5, 5.05, (t) => [0, 1, null, struckAt((t - 5) * 1000 + 30)] as never)],
        ["running", () => lives(f, 6, 6.3, (t) => [0, 0, { name: FLEES, began: 0, at: 0.4, to: null, blows }, { struck: null, walked: { ms: (t - 6) * 1000, of: 700 } }] as never)],
      ];
      for (const [name, go] of moments) { go(); LEGS[key].forEach((leg, n) => long(bonesOf(f), leg).forEach((l, i) => expect(l / rest[n]![i]!, `${key} ${name}, leg ${n}, bone ${i}`).toBeCloseTo(1, 2))); }
    }
  });

  // Seen while they were made: with longer toes a web of skin ran from one forepaw of SCP-939 to the other.
  it("have no skin between a leg of one side and a leg of the other", () => {
    for (const key of KEYS) {
      const { geometry } = skinOf(makeCast(key)), on = geometry.getAttribute("skinIndex"), much = geometry.getAttribute("skinWeight"), half = LEGS[key].length / 2, near = new Set(LEGS[key].slice(0, half).flat()), other = new Set(LEGS[key].slice(half).flat());
      let both = 0;
      for (let i = 0; i < on.count; i++) { let [a, b] = [0, 0]; for (let k = 0; k < 4; k++) { const bone = on.getComponent(i, k), w = much.getComponent(i, k); if (near.has(bone)) a += w; if (other.has(bone)) b += w; } if (a > 0.05 && b > 0.05) both++; }
      expect(both, key).toBe(0);
    }
  });

  it("keep their feet where they are while they only stand and breathe", () => {
    for (const key of KEYS) {
      const f = makeCast(key), at: THREE.Vector3[][] = [];
      // The whole of a figure is swayed a little by the cast (cast.ts), so its feet are measured on its own stage.
      const own = (): THREE.Vector3[] => skinOf(f).skeleton.bones.map((b) => b.position.clone());
      lives(f, 3, 5); at.push(own());
      for (const t of [5.4, 5.9, 6.6]) { lives(f, t - 0.3, t); at.push(own()); }
      // SCP-939 has one forepaw up, and that one trembles.
      for (const leg of LEGS[key].filter((_, n) => !(key.endsWith("939") && n === 2))) for (const later of at.slice(1)) expect(later[leg[3]!]!.distanceTo(at[0]![leg[3]!]!), key).toBeLessThan(1e-6);
    }
  });
});

describe("whoever is pointed at", () => {
  const forward = (f: Figure, head: number): number => new THREE.Vector3(-1, 0, 0).applyQuaternion(skinOf(f).skeleton.bones[head]!.getWorldQuaternion(new THREE.Quaternion())).z;

  // The cast turns whoever it knows no head of square to the lens (cast.ts), and SCP-682 stood there side on, a third longer than its place in the row.
  it("turns its head to the lens, and its body stays as it stood", () => {
    for (const [key, head, hips] of [["enemy/beast_scp_939", 6, 0], ["enemy/beast_a3_scp_682", 6, 0]] as const) {
      const f = makeCast(key);
      lives(f, 3, 6);
      const [was, stood] = [forward(f, head), forward(f, hips)];
      f.lens!(1);
      lives(f, 6, 7);
      expect(was, key).toBeLessThan(0.8);
      expect(forward(f, head), key).toBeGreaterThan(0.9);
      expect(Math.abs(forward(f, hips) - stood), key).toBeLessThan(0.08);
    }
  });
});

describe("whoever bites him", () => {
  // Regression (filmed, 2026-12-25): SCP-682 stood with its middle at him as the blow landed, so its jaws were past him at the edge of the picture
  // and its back hid him; and SCP-939 hung before him in the air.
  it("has its head at his near side as the blow lands, neither past him nor short of him, and its jaws shut on him just then", () => {
    const HEAD = 6, JAW = 7;
    for (const [key, act] of [["enemy/beast_scp_939", LEAPS], ["enemy/beast_a3_scp_682", LUNGES]] as const) {
      const f = makeCast(key), him = { across: -3, up: 0, tall: 1.1, who: "hero" }, from = 4;
      const until = (at: number): { readonly head: number; readonly open: number } => {
        lives(f, from, from + at, (t) => [0, 0, { name: act, began: from, at: t - from, to: him, blows }] as never);
        const { bones } = skinOf(f).skeleton;
        return { head: bones[HEAD]!.getWorldPosition(new THREE.Vector3()).x, open: bones[HEAD]!.getWorldQuaternion(new THREE.Quaternion()).angleTo(bones[JAW]!.getWorldQuaternion(new THREE.Quaternion())) };
      };
      lives(f, 3, from);
      const comes = until(0.43), bites = until(0.5);
      expect(bites.head, key).toBeGreaterThan(him.across);
      expect(bites.head, key).toBeLessThan(him.across + 1);
      expect(comes.open, key).toBeGreaterThan(bites.open + 0.3);
    }
  });
});

describe("SCP-682's body has its rule on it", () => {
  const KEY = "enemy/beast_a3_scp_682", OLD = 30, YOUNG = 36, PLATES = 6;
  const sizes = (f: Figure): { readonly old: number; readonly young: number } => { const { bones } = skinOf(f).skeleton, many = (from: number): number => Array.from({ length: PLATES }, (_, k) => bones[from + k]!.scale.x).filter((x) => x > 0.5).length; return { old: many(OLD), young: many(YOUNG) }; };

  it("loses a plate for each blow, with new flesh there under it, and has all of them again once it has grown back", () => {
    const f = makeCast(KEY);
    lives(f, 3, 4);
    expect(sizes(f)).toEqual({ old: PLATES, young: 0 });
    for (const n of [1, 2]) {
      lives(f, 4 + n, 4.29 + n, (t) => { const ms = (t - 4 - n) * 1000; return [0, 0, null, struckAt(ms)] as never; });
      lives(f, 4.3 + n, 4.95 + n);
      expect(sizes(f), `after blow ${n}`).toEqual({ old: PLATES - n, young: n });
    }
    const act = foeActOf(REGROWS)!;
    lives(f, 8, 8 + act.ms / 1000, (t) => [0, 0, { name: REGROWS, began: 8, at: ((t - 8) * 1000) / act.ms, to: null, blows }] as never);
    lives(f, 9.7, 10);
    expect(sizes(f)).toEqual({ old: PLATES, young: 0 });
  });
});

describe("SCP-3199 and its egg", () => {
  const KEY = "enemy/beast_a2_scp_3199";
  const shells = (f: Figure): THREE.Bone[] => { let least: THREE.SkinnedMesh | null = null; f.root.traverse((x) => { if (x instanceof THREE.SkinnedMesh && x !== skinOf(f)) least = x; }); return least!.skeleton.bones; };
  const seen = (f: Figure): boolean => { let at: THREE.Object3D | null = skinOf(f); while (at !== null) { if (!at.visible) return false; at = at.parent; } return true; };

  it("is a whole egg and nothing else until it hatches, and wears the lower half of it from then on", () => {
    const egg = makeCast(stanced(KEY, "egg"));
    lives(egg, 3, 4);
    const [LOWER, WHOLE] = [0, 2];
    expect([seen(egg), shells(egg)[WHOLE]!.scale.x > 1, shells(egg)[LOWER]!.scale.x < 0.01]).toEqual([false, true, true]);
    const act = foeActOf("hatches")!;
    lives(egg, 5, 5 + act.ms / 1000, (t) => [0, 0, { name: "hatches", began: 5, at: Math.min(0.999, ((t - 5) * 1000) / act.ms), to: null, blows }] as never);
    expect([seen(egg), shells(egg)[WHOLE]!.scale.x < 0.01, shells(egg)[LOWER]!.scale.x > 0.9]).toEqual([true, true, true]);
  });

  it("has what it lays out of its beak as the rule lands", () => {
    const f = makeCast(KEY), act = foeActOf("lays")!, LAID = 3;
    const size = (at: number): number => { lives(f, 5, 5 + (at * act.ms) / 1000, (t) => [0, 0, { name: "lays", began: 5, at: ((t - 5) * 1000) / act.ms, to: null, blows }] as never); return shells(f)[LAID]!.scale.x; };
    expect(size(0.1)).toBeLessThan(0.01);
    expect(size(0.34)).toBeGreaterThan(0.3);
    expect(size(0.7)).toBeLessThan(0.01);
  });
});
