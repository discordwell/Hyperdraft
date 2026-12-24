// A figure that better than this stands ready for by now (cinema/scene.tsx `Cast.stale`: its file was on its way as the
// fight began) is built anew in its place, and only while nothing moves on it.
// Regression (Only Skating, 2026-12-24): on a slow line whoever's body came after the fight had begun stood in it as he is
// drawn in code to its end.

import { Group } from "three";
import { beforeEach, expect, it, vi } from "vitest";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { world } from "../../src/cinema/scene.tsx";

vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { setSize() {} dispose() {} } }));

const canvas = { style: {}, addEventListener() {}, getContext: () => new Proxy({}, { get: (_, k) => (k === "createRadialGradient" ? () => ({ addColorStop() {} }) : () => undefined), set: () => true }) };
beforeEach(() => void vi.stubGlobal("document", { createElement: () => ({ ...canvas }) }));

const scene = () => {
  const built: string[] = [], here = { file: false };
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => {
      const filed = here.file;
      built.push(`${key} ${filed ? "file" : "code"}`);
      return { root: new Group(), animate() {}, plays: (n: string) => n === "hop", ...(filed ? {} : { stale: () => here.file }) };
    },
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const stage = world({ ...canvas } as unknown as HTMLCanvasElement, style, "nowhere");
  return { built, here, place: (attack = 0, hit = 0, act: { name: string; at: number } | null = null, told: object | null = null) => stage.place("a", "foe", 1, 2, 1, 0, attack, hit, 0, 1, 1, act as never, 0, 0, told as never) };
};

it("builds a figure anew in its place once better is here and it is at rest, one time", () => {
  const { built, here, place } = scene();
  const was = place();
  place();
  expect(built).toEqual(["foe code"]);
  here.file = true;
  const now = place();
  expect(built).toEqual(["foe code", "foe file"]);
  expect(now).not.toBe(was);
  expect(now.position.toArray()).toEqual(was.position.toArray());
  expect(was.parent, "the one it takes the place of is gone from the stage").toBeNull();
  place();
  expect(built).toHaveLength(2);
});

type Moves = Parameters<ReturnType<typeof scene>["place"]>;
it.each<[string, Moves]>([
  ["in a blow of its own", [0.5]],
  ["in a blow it took", [0, 0.5]],
  ["in a move of its own", [0, 0, { name: "hop", at: 0.5 }]],
  ["on its way", [0, 0, null, { struck: null, walked: null, steps: { at: 1, of: 2, way: 1 } }]],
  ["on the ground", [0, 0, null, { struck: null, walked: null, felled: { ms: 900, left: 1 } }]],
])("leaves one be that is %s", (_, moves) => {
  const { built, here, place } = scene();
  place();
  here.file = true;
  place(...moves);
  expect(built).toEqual(["foe code"]);
  place();
  expect(built).toEqual(["foe code", "foe file"]);
});
