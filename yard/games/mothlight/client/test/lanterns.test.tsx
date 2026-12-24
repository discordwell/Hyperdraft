// What a run is offered to carry stands on the sea as bodies (skin/lanterns.ts, skin/finds/, skin/wares.ts).

import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { lanterns, relics } from "../../content/relics.ts";
import { bodyOf, makeBody } from "../skin/finds/all.ts";
import { lanternOf } from "../skin/lanterns.ts";
import { makePip } from "../skin/pip.ts";
import { heardRising } from "../audio/comes.ts";
import { comesUp } from "../skin/wares.ts";

// A browser as far as Pip asks for one: a canvas its wings are painted on.
beforeAll(() => {
  const pen: object = new Proxy({}, { get: () => () => pen, set: () => true });
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => pen }) });
  vi.stubGlobal("Path2D", class {});
});
afterAll(() => void vi.unstubAllGlobals());

test("every relic has a body, and each its own; Pip holds only a lantern", () => {
  const sizes = relics.map((r) => {
    const art = `relic/${r.id}`;
    expect(bodyOf(art), art).not.toBeNull();
    expect(lanternOf(art) !== null, art).toBe(lanterns.some((l) => l.id === r.id));
    let meshes = 0;
    makeBody(art).root.traverse((x) => { if ("isMesh" in x) meshes++; });
    expect(meshes, art).toBeGreaterThan(0);
    return bodyOf(art)!.build;
  });
  expect(new Set(sizes).size).toBe(relics.length);
});

test("they come up one after another, and none burns while it is under the water", () => {
  const early = [0, 1, 2].map((n) => comesUp(n, 420));
  expect(early[0]!.under).toBeLessThan(early[1]!.under);
  expect(early[1]!.under).toBeLessThan(early[2]!.under);
  for (let ms = 0; ms < 1500; ms += 20) { const { under, lit } = comesUp(0, ms); if (under > 0.5) expect(lit).toBe(0); }
  expect(comesUp(2, 4000).under).toBe(0);
  expect(comesUp(2, 4000).lit).toBeCloseTo(1, 2);
});

test("each is heard as it comes up, and its fire as it catches, on a note of its own", () => {
  const row = [0, 1, 2].map((n) => heardRising(n, true));
  row.forEach(([up, lit], n) => {
    expect(comesUp(n, up!.after! - 10).under).toBe(1);
    expect(comesUp(n, up!.after! + 60).under).toBeLessThan(1);
    expect(comesUp(n, lit!.after! - 10).lit).toBe(0);
    expect(comesUp(n, lit!.after! + 60).lit).toBeGreaterThan(0);
  });
  expect(new Set(row.map(([, lit]) => lit!.rate)).size).toBe(3);
  expect(heardRising(0, false).map((a) => a.sound)).toEqual(["ware.up"]);
});

test("Pip holds the one the run began with, and its own where it began with none", () => {
  const pip = makePip(), its = pip.joints.lantern, shown = () => its.children.filter((x) => x.visible && x !== pip.lamp).map((x) => x.name), own = shown(), fire = pip.lamp.position.clone();
  const { root } = makeBody("relic/moth_port");
  root.name = "other";
  pip.hold({ root, fire: [0, 0], burns: () => {} });
  expect(shown()).toEqual(["other"]);
  pip.hold(null);
  expect(shown()).toEqual(own);
  expect(pip.lamp.position).toEqual(fire);
});
