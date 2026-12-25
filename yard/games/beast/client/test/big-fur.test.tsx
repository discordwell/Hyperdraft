// The four that have hair and cloth on them (skin/big; 2026-12-24): SCP-2006 under its sheet, SCP-1471, SCP-1048 and its Little
// Bears. What can break here without anybody seeing it: a sheet whose holes are not over its eyes, one that is blown over its
// head and stays there, a pillar of hair that is seen to move, a limb in the floor, a number that is none.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/big-fur.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type Figure, makeCast } from "../skin/cast.ts";
import { BURSTS, FLEES, stanced, type Stance } from "../skin/foe-acts.ts";

type Act = Parameters<Figure["animate"]>[3];
type Told = Parameters<Figure["animate"]>[4];
const SHEETED = "enemy/beast_scp_2006", PILLAR = "enemy/beast_a2_scp_1471", SEWER = "enemy/beast_scp_1048", BEAR = "enemy/beast_bear";

/** One that lives from picture to picture as the stage has it: `across` where the stage has it, in its heights. */
function lives(key: string, pace = 1 / 60) {
  const f = makeCast(key), stage = new THREE.Group(), home = [f.root.position.clone(), f.root.quaternion.clone(), f.root.scale.clone()] as const;
  stage.add(f.root);
  let last = 0;
  const step = (time: number, blow = 0, act: Act = null, told: Told = null, across = 0): void => {
    stage.position.x = across;
    f.root.position.copy(home[0]); f.root.quaternion.copy(home[1]); f.root.scale.copy(home[2]);
    f.animate(time, blow, 0, act, told);
    stage.updateMatrixWorld(true);
    last = time;
  };
  step(0.016);
  const to = (time: number, at: (t: number) => readonly [blow?: number, act?: Act, told?: Told, across?: number] = () => []): void => { for (let t = last + pace; t < time; t += pace) step(t, ...at(t)); step(time, ...at(time)); };
  return { f, stage, step, to };
}
const actAt = (name: string, at: number, across: number | null = null): Act => ({ name, began: 0, at, to: across === null ? null : { across, up: 0, tall: 1, who: "hero" }, blows: { landed: 0, of: 1, next: 0 } }) as unknown as Act;
const goingAt = (ms: number, of = 700): Told => ({ struck: null, walked: { ms, of } }) as unknown as Told;
/** Every number of what is drawn of it, and how low it goes. */
function lowest(root: THREE.Object3D): number {
  let low = Infinity;
  const p = new THREE.Vector3();
  root.traverseVisible((x) => {
    if (!(x instanceof THREE.Mesh) || x.geometry instanceof THREE.InstancedBufferGeometry) return;
    const at = (x.geometry as THREE.BufferGeometry).getAttribute("position");
    for (let i = 0; i < at.count; i += 3) { const y = p.fromBufferAttribute(at, i).applyMatrix4(x.matrixWorld).y; expect(Number.isFinite(p.x + p.y + p.z)).toBe(true); if (y < low) low = y; }
  });
  return low;
}

it("none of the four has a limb in the floor or a point that is nowhere, whatever it does", () => {
  const WAYS: Readonly<Record<string, readonly (Stance | null)[]>> = {
    [SHEETED]: [null, "boos", "gathers", "seen_it", "huddles", "sleeps", "shut"], [PILLAR]: [null, "lays", "lays_by"], [SEWER]: [null, "braced", "braced_2", "shoves", "shut", "sleeps"], [BEAR]: [null, "braced", "hugs", "shoves", "shut", "sleeps"],
  };
  for (const [key, ways] of Object.entries(WAYS)) for (const so of ways) {
    const it_ = lives(so === null ? key : stanced(key, so), 1 / 30), name = `${key} ${so ?? ""}`;
    for (const t of [0.7, 1.4]) { it_.to(t); expect(lowest(it_.stage), `${name} at ${t}`).toBeGreaterThan(-0.545); }
    // Struck, on its way into the cage and out of one that burst.
    it_.to(1.6, (t) => [0, null, { struck: { ms: (t - 1.4) * 1000, hard: 0.5, toward: 1, flash: false }, walked: null } as unknown as Told]);
    lowest(it_.stage);
    for (const [k, act] of [FLEES, BURSTS].entries()) { it_.to(2.2 + 0.6 * k, (t) => [0, actAt(act, 0.5), goingAt((t - 1.6 - 0.6 * k) * 1000)]); lowest(it_.stage); }
  }
}, 60_000);
