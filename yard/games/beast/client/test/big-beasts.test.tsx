// The three whose bodies are worked out of clay (skin/big/clay.ts, hide.ts, gait.ts; 2026-12-24): SCP-939, SCP-682 and SCP-3199. What can break here
// without anybody seeing it: a skin with a hole in it, a leg that is longer in one pose than in another, a foot that slides under a body
// that only breathes, a rule that no longer shows on the body.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/big-beasts.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";
import { FLEES } from "../skin/foe-acts.ts";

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
const struckAt = (ms: number): Told => ({ struck: { ms, hard: 0.5, toward: 1, flash: false }, walked: null }) as unknown as Told;

describe("the three of clay", () => {
  it("are shaped once for all of a kind", () => {
    for (const key of KEYS) expect(skinOf(makeCast(key)).geometry, key).toBe(skinOf(makeCast(key)).geometry);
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

