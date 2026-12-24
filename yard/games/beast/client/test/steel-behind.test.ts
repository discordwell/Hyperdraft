// The open cage's bars behind whoever is in it, as the stage draws them into the room (skin/steel-behind.ts): where the page
// has the cage, to the pixel, and nothing of them where there are none. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/steel-behind.test.ts

import * as THREE from "three";
import { afterEach, expect, it } from "vitest";
import type { CageNow } from "../skin/cage-back.ts";
import { behind, cageIs } from "../skin/cage-back.ts";
import { steelBehind } from "../skin/steel-behind.ts";

const NOW: CageNow = { x: 420, y: 380, stage: { w: 1728, h: 580 }, size: { w: 310, h: 200 }, body: 0.8, bent: { bow: 0, gate: 1 }, bars: { up: 20 }, moved: [0, 0] };
/** What is drawn of the mesh, in the stage's px, as the stage's own lens sees it. */
function seen(mesh: THREE.Mesh): { readonly l: number; readonly t: number; readonly r: number; readonly b: number } {
  const eye = new THREE.PerspectiveCamera(53.13, NOW.stage.w / NOW.stage.h, 0.05, 250), at = mesh.geometry.getAttribute("position"), p = new THREE.Vector3();
  eye.position.z = 5;
  eye.updateMatrixWorld();
  const xs: number[] = [], ys: number[] = [];
  for (let i = 0; i < mesh.geometry.drawRange.count; i++) {
    p.fromBufferAttribute(at, mesh.geometry.index!.getX(i)).add(mesh.position).project(eye);
    xs.push(((p.x + 1) / 2) * NOW.stage.w);
    ys.push(((1 - p.y) / 2) * NOW.stage.h);
  }
  return { l: Math.min(...xs), t: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) };
}

afterEach(() => cageIs(null));

it("draws them where the page has the cage, and with it as it moves", () => {
  const { mesh, stands } = steelBehind("#80d8ff");
  cageIs(NOW);
  stands();
  const strips = behind(NOW.size, NOW.bent, NOW.body, NOW.bars, NOW), xs = strips.flatMap((s) => s.line.map(([x]) => x)), ys = strips.flatMap((s) => s.line.map(([, y]) => y));
  const at = seen(mesh), most = Math.max(...strips.map((s) => s.width)) / 2;
  for (const [is, should] of [[at.l, NOW.x + Math.min(...xs)], [at.r, NOW.x + Math.max(...xs)], [at.t, NOW.y + Math.min(...ys)], [at.b, NOW.y + Math.max(...ys)]] as const) expect(Math.abs(is - should)).toBeLessThanOrEqual(most + 0.5);
  cageIs({ ...NOW, moved: [12, -30] });
  stands();
  const then = seen(mesh);
  expect([then.l - at.l, then.b - at.b].map(Math.round)).toEqual([12, -30]);
});

it("draws nothing with six bars up or fewer, nor once the cage is gone", () => {
  const { mesh, stands } = steelBehind("#80d8ff");
  const shown = (is: CageNow | null): boolean => (cageIs(is), stands(), mesh.visible);
  expect([shown(NOW), shown({ ...NOW, bars: { up: 6 } }), shown({ ...NOW, bars: { up: 7 } }), shown(null)]).toEqual([true, false, true, false]);
});
