// What nobody would see break in the last figures of the game (2026-12-24; skin/big): the spiders of SCP-3125, that itself, and
// the Doorman unlocked. A leg that is drawn out like rubber, a hand in the floor, five who move as one, a key that nobody holds.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { look } from "../art.tsx";
import { makeCast, type Figure } from "../skin/cast.ts";
import { FLEES, foeActOf, stanced, type Stance } from "../skin/foe-acts.ts";

type Told = Parameters<Figure["animate"]>[4];
type Act = Parameters<Figure["animate"]>[3];
/** One that lives from picture to picture as the stage has it, `at` a moment with a blow of its own, an act and what it is told. */
function lives(key: string) {
  const f = makeCast(key), { position, quaternion, scale } = f.root, home = [position.clone(), quaternion.clone(), scale.clone()] as const;
  let last = 0;
  const step = (time: number, blow = 0, act: Act = null, told: Told = null): void => {
    position.copy(home[0]); quaternion.copy(home[1]); scale.copy(home[2]);
    f.animate(time, blow, 0, act, told);
    f.root.updateMatrixWorld(true);
    last = time;
  };
  step(0.016);
  const to = (time: number, blow = 0): void => { for (let t = last + 1 / 60; t < time; t += 1 / 60) step(t, blow); step(time, blow); };
  return { f, step, to };
}
/** Every `nth` point of what is drawn of it, where it stands now. */
function points(root: THREE.Object3D, nth = 5): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  root.traverseVisible((x) => {
    if (!(x instanceof THREE.SkinnedMesh)) return;
    const p = x.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i += nth) out.push(x.localToWorld(x.getVertexPosition(i, new THREE.Vector3())));
  });
  return out;
}
const boxOf = (root: THREE.Object3D): THREE.Box3 => new THREE.Box3().setFromPoints(points(root));
const bonesOf = (root: THREE.Object3D): readonly THREE.Bone[] => { let bones: readonly THREE.Bone[] = []; root.traverse((x) => { if (x instanceof THREE.SkinnedMesh) bones = x.skeleton.bones; }); return bones; };
const at = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());
/** How much of its picture is gone (skin/big/five.ts `bones`). */
const gone = (root: THREE.Object3D): number => { let much = 0; root.traverse((x) => { const torn = x instanceof THREE.Mesh ? (x.material as THREE.Material).userData["torn"] as { gone: { value: number } } | undefined : undefined; if (torn !== undefined) much = torn.gone.value; }); return much; };
const plays = (name: string, share: number): Act => ({ name, began: 1, at: share, to: null, blows: { landed: 0, of: 0, next: 0 } });

describe("the spiders that come after SCP-3125", () => {
  const KEY = look.figureArt("beast_a3_spider"), FIVE = [0, 1, 2, 3, 4].map((n) => (n === 0 ? KEY : `${KEY}+who_${n}`));
  /** The five joints of each of its legs, from its body to its wrist: the first four bones of a leg are its long ones, the tenth is its hand (skin/big/spider.ts `OF`). */
  const legsOf = (root: THREE.Object3D): THREE.Vector3[][] => { const bones = bonesOf(root); return [0, 1, 2, 3, 4].map((k) => [0, 1, 2, 3, 9].map((n) => at(bones[1 + k * 20 + n]!))); };
  const longOf = (root: THREE.Object3D): number[] => legsOf(root).flatMap((leg) => leg.slice(1).map((p, i) => p.distanceTo(leg[i]!)));

  it("keep every bone as long as it is, however they stand, strike, run or are shut in", () => {
    for (const key of FIVE) {
      const { f, step, to } = lives(key), rest = (to(2.1), longOf(f.root));
      const moments: readonly (readonly [string, () => void])[] = [
        ["feeling ahead", () => to(4.3)], ["leaning back", () => to(4.6, 0.15)], ["striking", () => to(4.8, 0.67)], ["home", () => to(6)],
        ["running", () => { for (let ms = 0; ms < 500; ms += 16) step(6 + ms / 1000, 0, plays(FLEES, ms / 1160), { struck: null, walked: { ms, of: 700 } }); }],
        ["struck", () => step(8, 0, null, { struck: { ms: 60, toward: 1, hard: 1, big: 0.5, flash: false }, walked: null })],
        ["shut in", () => { f.becomes!(stanced(key, "shut")); to(10); }],
      ];
      for (const [name, goes] of moments) { goes(); longOf(f.root).forEach((l, i) => expect(l / rest[i]!, `${key} ${name}, bone ${i}`).toBeGreaterThan(0.9)); longOf(f.root).forEach((l, i) => expect(l / rest[i]!, `${key} ${name}, bone ${i}`).toBeLessThan(1.1)); }
    }
  });

  it("stand on the floor with three hands or more, and have none of them in it", () => {
    // Seen a little from above, so the floor is further up the picture the further back it is.
    const down = (p: THREE.Vector3): number => p.y + 0.17 * p.z, floor = Math.min(...points(lives(KEY).f.root).map(down));
    for (const key of FIVE) for (const so of [null, "penned", "shut"] as const) {
      const { f, to } = lives(so === null ? key : stanced(key, so));
      for (const time of [1.3, 2.4, 3.7, 5.1]) {
        to(time);
        expect(Math.min(...points(f.root).map(down)) - floor, `${key} ${so} at ${time}`).toBeGreaterThan(-0.03);
        expect(legsOf(f.root).filter((leg) => down(leg[4]!) - floor < 0.15).length, `${key} ${so} at ${time}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("are five: no two stand alike, and none is where it was a while ago", () => {
    const stood = FIVE.map((key) => { const { f, to } = lives(key); to(2); const first = legsOf(f.root).flat(); to(5.3); return [first, legsOf(f.root).flat()] as const; });
    const far = (a: readonly THREE.Vector3[], b: readonly THREE.Vector3[]): number => Math.max(...a.map((p, i) => p.distanceTo(b[i]!)));
    for (const [i, [a, later]] of stood.entries()) { expect(far(a, later), `${i} moves`).toBeGreaterThan(0.03); for (const [b] of stood.slice(i + 1)) expect(far(a, b), `${i} and another`).toBeGreaterThan(0.12); }
  });

  it("are out at him within a twentieth of a second of their blow", () => {
    for (const key of FIVE) {
      const { f, to } = lives(key);
      to(2);
      const left = boxOf(f.root).min.x;
      to(2.3, 0.15); to(2.35, 0.67);
      expect(boxOf(f.root).min.x, key).toBeLessThan(left - 0.12);
    }
  });

  // Regression (2026-12-24): what lets go of its bones as the script ends was told by the same word as fright, so a spider
  // that ran for the cage fell apart on the way and was in it again whole.
  it("run into the cage whole, and lose all of their picture only as the script ends", () => {
    const { f, step } = lives(KEY);
    for (let ms = 0; ms <= 700; ms += 50) { step(1 + ms / 1000, 0, plays(FLEES, ms / 1160), { struck: null, walked: { ms, of: 700 } }); expect(gone(f.root), `${ms} ms on its way`).toBe(0); }
    const ends = [0.05, 0.4, 0.95].map((share) => { step(3 + share, 0, plays("goesOut", share)); return gone(f.root); });
    expect(foeActOf("goesOut")).not.toBeNull();
    expect(ends[0]).toBeLessThan(0.2);
    expect(ends[2]).toBeGreaterThan(0.95);
  });
});

describe("SCP-3125 itself", () => {
  const KEY = look.figureArt("beast_a3_scp_3125");
  it("hangs over the floor all the way round, as it turns and as it rolls", () => {
    const { f, step, to } = lives(KEY);
    for (let time = 1; time < 13; time += 1.1) { to(time); expect(boxOf(f.root).min.y, `at ${time}`).toBeGreaterThan(-0.52); }
    for (let ms = 0; ms <= 700; ms += 35) { step(14 + ms / 1000, 0, plays(FLEES, ms / 1160), { struck: null, walked: { ms, of: 700 } }); expect(boxOf(f.root).min.y, `${ms} ms on its way`).toBeGreaterThan(-0.56); }
  });
  it("is closed like a hand while it is shut in, and round him as it strikes", () => {
    const { f, to } = lives(KEY), wide = (): number => { const b = boxOf(f.root); return b.max.x - b.min.x; };
    to(2);
    const open = wide(), left = boxOf(f.root).min.x;
    to(2.3, 0.15); to(2.4, 0.67);
    expect(boxOf(f.root).min.x).toBeLessThan(left - 0.05);
    to(4);
    f.becomes!(stanced(KEY, "shut"));
    to(6);
    expect(wide()).toBeLessThan(0.75 * open);
  });
});

describe("the Doorman unlocked", () => {
  const KEY = look.figureArt("beast_a3_gate_two");
  /** The handles that are seen: every one is a shape of its own in one of his hands. */
  const handlesIn = (root: THREE.Object3D): THREE.Mesh[] => { const out: THREE.Mesh[] = []; root.traverseVisible((x) => { if (x instanceof THREE.Mesh && x.name.startsWith("handle")) out.push(x); }); return out; };
  const stands = (...so: Stance[]): Figure => { const { f, to } = lives(stanced(KEY, ...so)); to(1.5); return f; };

  it("has the handle of a door in a hand for each card at work, and one that is lit for each door he has reached through", () => {
    for (const hung of [0, 1, 4, 7]) for (const turned of [0, Math.min(1, hung), hung]) {
      const words = [...Array.from({ length: hung }, (_, k) => `key_${k + 1}` as Stance), ...Array.from({ length: turned }, (_, k) => `lit_${k + 1}` as Stance)];
      const handles = handlesIn(stands(...words).root);
      expect(handles, `${hung} open, ${turned} reached through`).toHaveLength(hung);
      // Each in a hand of his: on the bone of one, and no further from it than a hand is long.
      for (const it of handles) { const palm = it.parent!.parent!; expect(palm, `${hung} open`).toBeInstanceOf(THREE.Bone); expect(at(it.parent!).distanceTo(at(palm)), `${hung} open`).toBeLessThan(0.09); }
      expect(handles.filter((k) => k.name === "handle, lit"), `${hung} open, ${turned} reached through`).toHaveLength(turned);
    }
  });

  it("stands with his foot on the floor before each of his moves, and with his head up", () => {
    for (const so of [null, "rings", "opens", "reaches", "winds", "flaps"] as const) {
      const { f, to } = lives(so === null ? KEY : stanced(KEY, so));
      to(2.2);
      let low = [Infinity, Infinity];
      // The hill is the largest thing of his that has no bones: its lowest points at his left and at his right.
      f.root.traverse((x) => { if (!(x instanceof THREE.Mesh) || x instanceof THREE.SkinnedMesh || x instanceof THREE.InstancedMesh || x.geometry.getAttribute("calm") === undefined) return; const p = x.geometry.getAttribute("position"), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { x.localToWorld(v.fromBufferAttribute(p, i)); if (v.z < 0) continue; if (v.x < -0.25) low[0] = Math.min(low[0]!, v.y); if (v.x > 0.25) low[1] = Math.min(low[1]!, v.y); } });
      expect(low.every(Number.isFinite), `${so}`).toBe(true);
      expect(Math.abs(low[0]! - low[1]!), `${so}: his foot is level`).toBeLessThan(0.05);
      const head = bonesOf(f.root)[1]!, up = new THREE.Vector3(0, 1, 0).transformDirection(head.matrixWorld);
      expect(up.y, `${so}: his head`).toBeGreaterThan(0.9);
    }
  });

  // Regression (2026-12-24, before anybody saw it): his coat's place was kept once for all of him, so a second picture of him moved the first.
  it("is his own on every page he is on at once", () => {
    const one = lives(KEY), alone = lives(KEY), other = lives(stanced(KEY, "winds"));
    one.to(1); alone.to(1);
    for (let t = 1; t < 2; t += 1 / 30) { other.step(t, 0.9); one.step(t); }
    for (let t = 1; t < 2; t += 1 / 30) alone.step(t);
    bonesOf(one.f.root).forEach((b, i) => expect(at(b).distanceTo(at(bonesOf(alone.f.root)[i]!))).toBeLessThan(1e-6));
  });
});
