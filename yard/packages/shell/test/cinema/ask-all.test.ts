// The shaders of a fight's picture (cinema/scene.tsx `world`): all are asked for before the first of it is drawn, and again
// only as somebody new stands there. Regression (measured 2026-12-23): each was asked for as its turn came, so the page
// waited for one after the other, and for those of a blow in the middle of the first one.

import * as THREE from "three";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Easel } from "../../src/cinema/easel.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { world } from "../../src/cinema/scene.tsx";

const figure = () => ({ root: new THREE.Group(), animate: () => {} });
const style: Cinema = { makeWorld: () => ({ root: new THREE.Group(), animate: () => {} }), makeCast: figure, rim: 0, key: 0, accent: 0, over: true };

beforeEach(() => vi.stubGlobal("document", { createElement: () => ({ getContext: () => null }) }));
afterEach(() => vi.unstubAllGlobals());

it("asks for all of them before it draws, and again for whoever comes in", () => {
  const did: string[] = [];
  const materials = (scene: THREE.Object3D): number => {
    let n = 0;
    scene.traverse((node) => void (n += "material" in node ? 1 : 0));
    return n;
  };
  const renderer = { info: { programs: [{ isReady: () => false, usedTimes: 0 }] }, clear() {}, clearDepth() {}, compile: (scene: THREE.Scene) => void did.push(`asks ${materials(scene)}`), render: () => void did.push("draws") };
  const scene = world({ canvas: {}, renderer } as unknown as Easel, style, "hall");
  const stands = (id: string): unknown => scene.place(id, "moth", 0, 0, 1, 0, 0, 0, 0, 1);

  stands("one");
  scene.draw(0);
  const [place, first, ...drawn] = did.splice(0);
  expect(place).toBe("asks 0");
  expect(first).toMatch(/^asks [1-9]/);
  expect(drawn).toEqual(["draws", "draws"]);

  stands("one");
  scene.draw(1);
  expect(did.splice(0)).toEqual(["draws", "draws"]);

  stands("one");
  stands("two");
  scene.draw(2);
  expect(did.filter((x) => x.startsWith("asks"))).toHaveLength(2);
  expect(did.at(-1)).toBe("draws");
});
