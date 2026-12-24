// A 3D stage on which nothing moves (motion off, a still scene) is not drawn from frame to frame: whoever's file is here
// by now (cinema/scene.tsx `Cast.stale`) has it drawn again, once.
// Regression (Only Skating, 2026-12-24): with motion off he stood there in his outline until something else happened.

import { Group, Texture } from "three";
import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { StageProps } from "../../src/game.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { makeStage } from "../../src/cinema/stage.tsx";
import { ManualClock } from "../../src/stage/clock.ts";
import { mounted } from "../mounted.ts";
import { scene } from "../stage/fixture.ts";
import { run } from "../stage/stage-app.ts";

let drawn = 0;
vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; info = { programs: [] }; properties = { get: () => ({}) }; compile() {} setScissor() {} setScissorTest() {} setSize() {} setViewport() {} setPixelRatio() {} setClearColor() {} setClearAlpha() {} clear() {} clearDepth() { drawn++; } dispose() {} render() {} } }));
vi.mock("../../src/cinema/painted-texture.ts", () => ({ paintedTexture: () => new Texture() }));
vi.mock("../../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));

it("draws a still stage again for whoever's file is here, and then holds still", async () => {
  const here = { file: false }, built: string[] = [], clock = new ManualClock(), replay = { progress: () => null, subscribe: () => () => {}, setReach() {}, setGoing() {}, setPlaced() {} };
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => {
      const waits = key === "blob" && !here.file;
      if (key === "blob") built.push(waits ? "outline" : "body");
      return { root: new Group(), animate() {}, ...(waits ? { stale: () => here.file } : {}) };
    },
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const props = { scene: scene([{ id: "e1", art: "blob", x: 1000 }]), table: { poses: () => ["idle"], looks: () => ({}) }, clock, replay, motion: () => "reduced", labels: false, scale: 1, frozen: false, onApi() {}, onPresent() {}, onAway() {} };
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("devicePixelRatio", 1);
  const { after } = await mounted(createElement(makeStage(style), props as unknown as StageProps));
  await after(() => run(clock, 3000));
  const still = drawn;
  await after(() => run(clock, 1000));
  expect([built, drawn - still]).toEqual([["outline"], 0]);
  here.file = true;
  await after(() => run(clock, 1000));
  expect(built).toEqual(["outline", "body"]);
  expect(drawn - still).toBe(1);
});
