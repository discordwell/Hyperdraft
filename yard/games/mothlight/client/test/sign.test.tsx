// Where a foe's sign stands: over the head its body has (../sign.ts `HEADS`), which is measured here and not believed.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/sign.test.tsx

import * as THREE from "three";
import { expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { HALF, HEADS, signAt } from "../sign.ts";
import { makeFoe } from "../skin/foes.ts";

const f = { feet: { x: 500, y: 600 }, height: 200, intent: { x: 500, y: 388 } }, plate = { statuses: [] };

// Regression (from film, 2026-12-24): the gull on her nest is half as high again as most, and her sign lay on her neck.
it("stands over the head of every foe, neither on it nor far off", () => {
  for (const key of Object.keys(game.content.enemies)) {
    // The Eclipse in the whale hangs by cords that go up out of sight.
    if (key === "moth_3_heart") continue;
    const foe = makeFoe(key);
    foe.animate(4, 0, 0, null, {});
    foe.root.updateMatrixWorld(true);
    expect(Math.abs(new THREE.Box3().setFromObject(foe.root, true).max.y - (HEADS[key] ?? HALF)), key).toBeLessThan(0.07);
  }
  expect(signAt(f, plate, "moth_1_nest", 0).y).toBeLessThan(signAt(f, plate, "moth_1_crab", 0).y - 30);
  expect(signAt(f, plate, "moth_1_egg", 0).y).toBeGreaterThan(signAt(f, plate, "moth_1_crab", 0).y + 30);
  // Under the line of lights, whoever it is.
  expect(signAt(f, plate, "moth_1_nest", 370).y).toBe(370);
});
