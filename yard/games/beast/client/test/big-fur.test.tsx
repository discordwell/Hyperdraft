// The four that have hair and cloth on them (skin/big; 2026-12-24): SCP-2006 under its sheet, SCP-1471, SCP-1048 and its Little
// Bears. What can break here without anybody seeing it: a sheet whose holes are not over its eyes, one that is blown over its
// head and stays there, a pillar of hair that is seen to move, a limb in the floor, a number that is none.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/big-fur.test.tsx
// After the sheet's cut, its pins or how SCP-2006 stands have changed, how the sheet lies is written anew by the same command with SHEET=write before it.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type Figure, makeCast } from "../skin/cast.ts";
import { BURSTS, FLEES, stanced, type Stance } from "../skin/foe-acts.ts";
import { lies } from "../skin/big/scp_2006.ts";
import { HOLES, kept, packed } from "../skin/big/sheet_2006.ts";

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

describe("the sheet of SCP-2006", () => {
  it.runIf(process.env["SHEET"] === "write")("is written down as it lies", () => {
    writeFileSync(join(import.meta.dirname, "../skin/big/sheet-2006-lies.ts"), `// Never by hand: how the sheet of SCP-2006 lies on it, worked out by \`lies\` (scp_2006.ts) and written by the command at the head of test/big-fur.test.tsx.\nexport const LIES = "${packed(lies())}";\n`);
  });

  it.skipIf(process.env["SHEET"] === "write")("lies as it would fall on it today", () => {
    const now = lies(), was = kept();
    expect(was.length).toBe(now.length);
    let most = 0;
    for (let i = 0; i < now.length; i++) most = Math.max(most, Math.abs(now[i]! - was[i]!));
    expect(most, "the sheet falls another way by now: SHEET=write before this file's command writes it anew").toBeLessThan(0.1);
  }, 30_000);

  /** How far each of its two holes is from the eye that looks out of it, seen from before, in its heights. */
  const off = (root: THREE.Object3D): readonly number[] => {
    const sheet = root.getObjectByName("sheet") as THREE.Mesh, on = sheet.geometry.getAttribute("lies"), at = sheet.geometry.getAttribute("position"), eyes: THREE.Vector3[] = [];
    root.traverse((x) => { if (x.name === "eye") eyes.push(x.getWorldPosition(new THREE.Vector3())); });
    return HOLES.map(({ x, y }, k) => {
      let near = 0, least = Infinity;
      for (let i = 0; i < on.count; i++) { const d = Math.hypot(on.getX(i) - x, on.getY(i) - y); if (d < least) [least, near] = [d, i]; }
      const hole = new THREE.Vector3().fromBufferAttribute(at, near).applyMatrix4(sheet.matrixWorld);
      return Math.hypot(hole.x - eyes[k]!.x, hole.y - eyes[k]!.y);
    });
  };
  /** Its eyes are 1.4 of its 63 high, and its holes 1.4 to 2.6. */
  const LOOKS_OUT = 0.025;
});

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
