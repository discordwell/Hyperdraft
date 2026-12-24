// The lanterns a new run is offered stand on the sea as bodies (skin/lanterns.ts, skin/wares.ts).

import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { lanterns } from "../../content/relics.ts";
import { lanternOf, makeLantern } from "../skin/lanterns.ts";
import { makePip } from "../skin/pip.ts";
import { comesUp } from "../skin/wares.ts";

// A browser as far as Pip asks for one: a canvas its wings are painted on.
beforeAll(() => {
  const pen: object = new Proxy({}, { get: () => () => pen, set: () => true });
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => pen }) });
  vi.stubGlobal("Path2D", class {});
});
afterAll(() => void vi.unstubAllGlobals());

test("every lantern a run can begin with has a body, and each its own", () => {
  const sizes = lanterns.map((r) => {
    const art = `relic/${r.id}`;
    expect(lanternOf(art), art).not.toBeNull();
    let meshes = 0;
    makeLantern(art).root.traverse((x) => { if ("isMesh" in x) meshes++; });
    expect(meshes, art).toBeGreaterThan(0);
    return lanternOf(art)!.build;
  });
  expect(new Set(sizes).size).toBe(lanterns.length);
});

test("they come up one after another, and none burns while it is under the water", () => {
  const early = [0, 1, 2].map((n) => comesUp(n, 420));
  expect(early[0]!.under).toBeLessThan(early[1]!.under);
  expect(early[1]!.under).toBeLessThan(early[2]!.under);
  for (let ms = 0; ms < 1500; ms += 20) { const { under, lit } = comesUp(0, ms); if (under > 0.5) expect(lit).toBe(0); }
  expect(comesUp(2, 4000).under).toBe(0);
  expect(comesUp(2, 4000).lit).toBeCloseTo(1, 2);
});

test("Pip holds the one the run began with, and its own where it began with none", () => {
  const pip = makePip(), its = pip.joints.lantern, shown = () => its.children.filter((x) => x.visible && x !== pip.lamp).map((x) => x.name), own = shown(), fire = pip.lamp.position.clone();
  const { root } = makeLantern("relic/moth_port");
  root.name = "other";
  pip.hold({ root, fire: [0, 0], burns: () => {} });
  expect(shown()).toEqual(["other"]);
  pip.hold(null);
  expect(shown()).toEqual(own);
  expect(pip.lamp.position).toEqual(fire);
});
