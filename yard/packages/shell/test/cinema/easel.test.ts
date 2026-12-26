// The page does not stand still for the graphics card in the middle of a fight. All measured or filmed on 2026-12-23: each
// fight had a renderer of its own and linked its shaders again; each shader was asked for as its turn came; and the first
// star of a blow stopped the picture for 150 ms while the card made ready for it.

import * as THREE from "three";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Easel } from "../../src/cinema/easel.ts";
import { keptEasel } from "../../src/cinema/easel.ts";
import { rehearsal } from "../../src/cinema/rehearsal.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { release, world } from "../../src/cinema/scene.tsx";
import { join } from "../../src/cinema/shared.ts";

const made = vi.hoisted(() => [] as { lost: boolean; closed: boolean }[]);
vi.mock("three", async (real) => ({
  ...(await real<object>()),
  WebGLRenderer: class {
    readonly debug = {};
    readonly mine = { lost: false, closed: false };
    constructor() { made.push(this.mine); }
    readonly canvas = {};
    getContext = () => ({ isContextLost: () => this.mine.lost });
    setSize() {}
    dispose() { this.mine.closed = true; }
  },
}));
beforeEach(() => {
  made.length = 0;
  vi.useFakeTimers();
  vi.stubGlobal("document", { createElement: () => ({ style: {}, remove() {}, getContext: () => null }) });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const FIGHT = [1728, 594] as const;

it("ten fights are drawn with one renderer, and with a new one where the browser took its graphics", () => {
  const easels = keptEasel({} as never), first = easels.take();
  for (let k = 0; k < 9; k++) {
    easels.back(first, k % 2 === 1, FIGHT);
    expect(easels.take()).toBe(first);
  }
  expect(made).toEqual([{ lost: false, closed: false }]);
  easels.back(first, false, FIGHT);
  made[0]!.lost = true;
  expect(easels.take()).not.toBe(first);
  expect(made.map((one) => one.closed)).toEqual([true, false]);
});

it("every shader is asked for before the first picture, and again as somebody new comes in", () => {
  const did: string[] = [];
  const renderer = { info: { programs: [{ isReady: () => false, usedTimes: 0 }] }, clear() {}, clearDepth() {}, compile: () => void did.push("asks"), render: () => void did.push("draws") };
  const figure = () => ({ root: new THREE.Group(), animate() {} });
  const fight = world({ canvas: {}, renderer } as unknown as Easel, { makeWorld: figure, makeCast: figure, rim: 0, key: 0, accent: 0, over: true } as Cinema, "hall");
  const draws = (...who: readonly string[]): readonly string[] => {
    for (const id of who) fight.place(id, "moth", 0, 0, 1, 0, 0, 0, 0, 1);
    fight.draw(0);
    return [...new Set(did.splice(0))];
  };
  expect(draws("one")).toEqual(["asks", "draws"]);
  expect(draws("one")).toEqual(["draws"]);
  expect(draws("one", "two")).toEqual(["asks", "draws"]);
});

it("what a fight has not shown yet is drawn once beforehand, where nobody sees it, and all is left as it was", () => {
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(), drew: string[][] = [];
  let small = false;
  const renderer = {
    info: { programs: [{ isReady: () => true }] },
    // As three does it: a shader for each kind of material.
    properties: { get: (m: THREE.Material) => ({ currentProgram: { id: m.type } }) },
    setScissor() {},
    setScissorTest: (on: boolean) => void (small = on),
    render() {
      const what: string[] = [];
      scene.traverseVisible((node) => void (node.layers.test(camera.layers) && node instanceof THREE.Mesh && what.push(`${node.name}${small ? "" : " in full view"}`)));
      drew.push(what);
    },
  } as unknown as THREE.WebGLRenderer;
  const thing = (name: string, material: THREE.Material, visible: boolean) => {
    const mesh = Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), material), { name, visible });
    scene.add(mesh);
    return mesh;
  };
  thing("he", new THREE.MeshStandardMaterial(), true);
  const star = thing("star", new THREE.MeshBasicMaterial({ transparent: true }), false);
  const { cast, next } = rehearsal(renderer, scene, camera);
  cast();
  for (let k = 0; k < 4; k++) next();
  expect(drew).toEqual([["star"]]);
  expect(star.visible).toBe(false);
});

it("three of a kind stand on one file's shape: the first to fall does not take it from the others", () => {
  const shape = new THREE.BufferGeometry(), gone = vi.fn();
  shape.addEventListener("dispose", gone);
  const [first, second] = [0, 1].map(() => new THREE.Group().add(new THREE.Mesh(join(shape), new THREE.MeshBasicMaterial()))) as [THREE.Group, THREE.Group];
  release(first);
  expect(gone).not.toHaveBeenCalled();
  release(second);
  expect(gone).toHaveBeenCalledTimes(1);
});
