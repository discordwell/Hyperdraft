// One who goes down on a 3D stage lies on the ground he stood on, as he is drawn: all he is made of is over it, it is a
// little further up than where the others stand, and whoever stands there is drawn before him.
// Regression (Only Skating, filmed 2026-12-23): the felled lay half under the floor's front edge, each as far as his body went.

import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Object3D, Texture, Vector3 } from "three";
import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { Beat, Cue, StageProps, StageScene } from "../../src/game.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { makeStage } from "../../src/cinema/stage.tsx";
import { ManualClock } from "../../src/stage/clock.ts";
import { mounted } from "../mounted.ts";
import { scene } from "../stage/fixture.ts";
import { run } from "../stage/stage-app.ts";

vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; info = { programs: [] }; properties = { get: () => ({}) }; compile() {} setScissor() {} setScissorTest() {} setSize() {} setPixelRatio() {} setClearColor() {} setClearAlpha() {} clear() {} clearDepth() {} dispose() {} render() {} getClearColor(c: unknown) { return c; } } }));
vi.mock("../../src/cinema/painted-texture.ts", () => ({ paintedTexture: () => new Texture() }));
vi.mock("../../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));

/** The lowest and the nearest corner of a figure as it is drawn, in the stage's fifths. */
function cornersOf(root: Object3D): { readonly low: number; readonly z: number } {
  root.updateWorldMatrix(true, true);
  const at = new Vector3(), lows: number[] = [];
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const shape = o.geometry.getAttribute("position");
    for (let i = 0; i < shape.count; i++) lows.push(at.fromBufferAttribute(shape, i).applyMatrix4(o.matrixWorld).y);
  });
  return { low: Math.min(...lows), z: root.getWorldPosition(at).z };
}

// Regression (Only Skating, filmed 2026-12-24): one as deep as a cupboard, his whole flat side to the one who plays, was laid as far up the
// ground as a man, and hung a hand's width over its front edge.
it.each([["one who goes down on the ground he stood on", undefined, 0.4], ["one who is as deep as he is broad on that from its front edge back", { knocks: [{ at: 300, hard: 1 }], deep: true as const }, 0.2]])("lays %s, and the one who stands there before him", async (_, falls, over) => {
  const roots = new Map<string, Object3D>(), clock = new ManualClock();
  let cueNow: ((cue: Cue<never>) => void) | null = null;
  const replay = { progress: () => null, subscribe: (on: typeof cueNow) => ((cueNow = on), () => {}), setReach() {}, setGoing() {}, setPlaced() {} };
  const style = {
    clears: true,
    makeWorld: () => ({ root: new Group(), animate() {} }),
    // A broad one: turned over whole about his feet, half of him would be under them.
    makeCast: (key: string) => {
      const root = new Group(), body = new Mesh(new BoxGeometry(0.5, 1, 0.3), new MeshStandardMaterial());
      root.add(body);
      roots.set(key, root);
      return { root, animate() {}, ...(falls === undefined ? {} : { falls }) };
    },
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const on: StageScene = scene([{ id: "e1", art: "blob", x: 900, y: 600 }, { id: "e2", art: "brute" as never, x: 1000, y: 600 }]), { h } = on.rect, floor = 590;
  const props = { scene: { ...on, ground: { floor, raised: [] } }, table: { poses: () => ["idle"], looks: () => ({}) }, clock, replay, motion: () => "full", labels: false, scale: 1, frozen: false, onApi() {}, onPresent() {}, onAway() {} };
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("devicePixelRatio", 1);
  const { after } = await mounted(createElement(makeStage(style), props as unknown as StageProps));
  await after(() => run(clock, 3000));
  const down: Beat = { beat: "defeat", who: "e1" as never, how: "down", weight: "medium" };
  await after(() => { cueNow!({ t: 0, at: 0, dur: 0, beats: [down], replay: 1, snap: false, d: { beats: [down], at: 0, dur: 0 } } as never); });
  for (let ms = 0; ms < 2000; ms += 100) {
    await after(() => run(clock, 100));
    const line = (h / 2 - floor) * (5 / h), { low, z } = cornersOf(roots.get("blob")!);
    if (ms >= 300) expect(low, `${ms} ms`).toBeGreaterThan(line);
    if (ms >= 1000) {
      expect(low - line, `${ms} ms`).toBeLessThan(over);
      expect(z, `${ms} ms`).toBeLessThan(cornersOf(roots.get("brute")!).z);
    }
  }
});
