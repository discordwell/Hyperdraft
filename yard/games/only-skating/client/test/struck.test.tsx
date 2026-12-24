// What a blow does to her (skin/tricks.ts `reels`, `jarred`), read off her joints as the stage draws them: where her head,
// her hips and her board are.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/struck.test.tsx

import * as T from "three";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { makeCast } from "../skin/cast.ts";
import { vigil } from "../skin/theatre.tsx";
import { DRAWN_SHARE, FEET_DROP } from "../shape.tsx";
import { ROLL, guardOf, jarred, reels, stanceOf, type Stance } from "../skin/tricks.ts";
import { blankCanvas } from "./canvas.ts";

// Her surfaces are painted on canvases nobody looks at here.
beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
afterAll(() => void vi.unstubAllGlobals());

/** Her joints in a stance, in her heights: to the right and up. */
function joints(stance: Stance | null) {
  const rig = makeCast("player");
  rig.pose("roll", 0, 0, 0, stance);
  rig.root.updateMatrixWorld(true);
  const at = (name: string) => rig.root.getObjectByName(name)!.getWorldPosition(new T.Vector3());
  return { head: at("crown"), hips: at("leg1").add(at("leg-1")).multiplyScalar(0.5), board: at("board"), hands: Math.max(at("fist1").y, at("fist-1").y) };
}
const LIGHT = 0.2, HEAVY = 1, NOW = 100;

describe("a blow on her", () => {
  it("drives her back over her back foot, an arm up, a heavy one further than a light one", () => {
    const rolls = joints(ROLL), light = joints(reels(NOW, LIGHT)), heavy = joints(reels(NOW, HEAVY));
    for (const struck of [light, heavy]) {
      expect(struck.hips.x).toBeLessThan(rolls.hips.x - 0.05);
      expect(struck.head.x - struck.hips.x).toBeLessThan(rolls.head.x - rolls.hips.x - 0.05);
      expect(struck.hands).toBeGreaterThan(rolls.hands);
    }
    expect(rolls.hips.x - heavy.hips.x).toBeGreaterThan(1.8 * (rolls.hips.x - light.hips.x));
    expect(heavy.board.y).toBeGreaterThan(light.board.y);
  });

  it("lies on her first, where she stands, and she folds over it; then it throws her, and she is up as soon as ever", () => {
    const rolls = joints(ROLL), ON = 90;
    for (const hard of [LIGHT, HEAVY]) {
      const met = joints(reels(ON - 20, hard, ON)), thrown = joints(reels(ON + 60, hard, ON));
      expect(met.board.distanceTo(rolls.board)).toBeLessThan(0.05);
      expect(met.head.y).toBeLessThan(rolls.head.y - 0.04);
      expect(met.head.x - met.hips.x).toBeGreaterThan(rolls.head.x - rolls.hips.x + 0.04);
      expect(thrown.head.x).toBeLessThan(met.head.x - 0.1);
      // Out of the one into the other, not at a stroke.
      expect(joints(reels(ON + 1, hard, ON)).head.distanceTo(joints(reels(ON - 1, hard, ON)).head)).toBeLessThan(0.06);
    }
    expect(reels(560, HEAVY, ON)).toBeNull();
    expect(reels(400, LIGHT, ON)).toBeNull();
  });

  it("is on her as it lands, and she is up again in half a second", () => {
    const rolls = joints(ROLL), lands = joints(reels(0, HEAVY));
    expect(lands.head.x).toBeLessThan(rolls.head.x - 0.1);
    expect(reels(560, HEAVY)).toBeNull();
    expect(reels(400, LIGHT)).toBeNull();
    const last = joints(reels(525, HEAVY));
    expect(last.head.distanceTo(rolls.head)).toBeLessThan(0.02);
  });

  it("goes into her Block: the board takes it, and she gives a hand's breadth behind it", () => {
    const stands = stanceOf(guardOf(900), 0.5), held = joints(stands), hit = joints(jarred(stands, 40, HEAVY)), after = joints(jarred(stands, 300, HEAVY));
    expect(held.hips.x - hit.hips.x).toBeGreaterThan(0.04);
    expect(held.hips.x - hit.hips.x).toBeLessThan(0.14);
    expect(after.hips.x).toBeCloseTo(held.hips.x, 3);
  });
});

describe("a blow of one drawn in code", () => {
  // Regression (a watcher's film, 2026-12-24): Suet's cleaver ended on his own ground, under her board, where she stands on the higher step.
  it("ends on her body wherever she stands", () => {
    /** How high over her ground his weapon ends, in her heights. */
    const ends = (key: string, rises: number, tall: number, what?: string) => {
      const cast = vigil.makeCast(key);
      cast.animate(1, 0, 0, null, { struck: null, walked: null, swing: { at: 1, left: 1, held: 0.1, rises, tall, ...(what === undefined ? {} : { with: what }) } });
      cast.root.updateMatrixWorld(true);
      return ((cast.tip!(new T.Vector3())!.y - (FEET_DROP - 0.53 / DRAWN_SHARE)) * DRAWN_SHARE - rises) / tall;
    };
    for (const [rises, tall] of [[0, 0.8], [0.1, 0.6], [0.3, 0.6], [0.46, 0.47]] as const) for (const [key, what] of [["enemy/cook", undefined], ["enemy/cook", "grab"], ["enemy/knight", undefined], ["enemy/framer", undefined]] as const) {
      const on = ends(key, rises, tall, what);
      expect(on, `${key} ${what} ${rises}`).toBeGreaterThan(0.24);
      expect(on, `${key} ${what} ${rises}`).toBeLessThan(0.95);
    }
  });
});

describe("an officer in the middle of her line of foes", () => {
  type Swing = NonNullable<NonNullable<Parameters<ReturnType<typeof vigil.makeCast>["animate"]>[4]>["swing"]>;
  /** One of them in an act of his, `at` of the way to it and `held` in it. */
  const acts = (key: string, what: string, at: number, held = 0) => {
    const cast = vigil.makeCast(key), swing: Swing = { at, left: 1, held, by: "raise", with: what };
    cast.animate(1, 0, 0, null, { struck: null, walked: null, swing });
    cast.root.updateMatrixWorld(true);
    const place = (o: T.Object3D | undefined) => o!.getWorldPosition(new T.Vector3());
    return { gun: place(cast.root.getObjectByName("weapon")), mouth: place(cast.muzzle), head: place(cast.root.getObjectByName("crown")) };
  };
  // Regression (a stranger's film, 2026-12-23): his pistol pointed past her, and the flash hung half an arm before and under it.
  it("has his pistol level at her as it goes off, the flash's place at its mouth, and his arm thrown up by it", () => {
    for (const key of ["enemy/marshal", "enemy/provost"]) {
      const rests = acts(key, "gun", 0), aims = acts(key, "gun", 1), kicked = acts(key, "gun", 1, 1);
      expect(aims.gun.x - aims.mouth.x, key).toBeGreaterThan(0.15);
      expect(Math.abs(aims.gun.y - aims.mouth.y), key).toBeLessThan(0.35 * (aims.gun.x - aims.mouth.x));
      expect(aims.mouth.x, key).toBeLessThan(rests.mouth.x - 0.1);
      expect(kicked.mouth.y, key).toBeGreaterThan(aims.mouth.y + 0.08);
    }
  });
});
