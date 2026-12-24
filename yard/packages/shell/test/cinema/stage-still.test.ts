// A 3D stage on which nothing moves (motion off, a still scene) is not drawn from frame to frame: whoever's file is here
// by now (cinema/scene.tsx `Cast.stale`) has it drawn again, once.
// Regression (Only Skating, 2026-12-24): with motion off he stood there in his outline until something else happened.

import { Group, Texture, Vector3 } from "three";
import { createElement } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import type { Beat, Cue, StageProps } from "../../src/game.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { makeStage } from "../../src/cinema/stage.tsx";
import { ManualClock } from "../../src/stage/clock.ts";
import type { Act } from "../../src/stage/director.ts";
import { mounted } from "../mounted.ts";
import { scene } from "../stage/fixture.ts";
import { run } from "../stage/stage-app.ts";

let drawn = 0;
vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; info = { programs: [] }; properties = { get: () => ({}) }; compile() {} setScissor() {} setScissorTest() {} setSize() {} setPixelRatio() {} setClearColor() {} setClearAlpha() {} clear() {} clearDepth() { drawn++; } dispose() {} render() {} } }));
vi.mock("../../src/cinema/painted-texture.ts", () => ({ paintedTexture: () => new Texture() }));
vi.mock("../../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));

const ON = { table: { poses: () => ["idle"], looks: () => ({}) }, labels: false, scale: 1, frozen: false, onApi() {}, onPresent() {}, onAway() {} };
const replay = { progress: () => null, subscribe: () => () => {}, setReach() {}, setGoing() {}, setPlaced() {} };
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("devicePixelRatio", 1);
});

it("draws a still stage again for whoever's file is here, and then holds still", async () => {
  const here = { file: false }, built: string[] = [], clock = new ManualClock();
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => {
      const waits = key === "blob" && !here.file;
      if (key === "blob") built.push(waits ? "outline" : "body");
      return { root: new Group(), animate() {}, ...(waits ? { stale: () => here.file } : {}) };
    },
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const props = { ...ON, scene: scene([{ id: "e1", art: "blob", x: 1000 }]), clock, replay, motion: () => "reduced" };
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

it("goes on in a quiet scene with those that end in it, at their own speed, and with nobody else", async () => {
  const clock = new ManualClock(), times = new Map<string, number[]>();
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => ({ root: new Group(), animate: (time: number) => void times.set(key, [...(times.get(key) ?? []), time]) }),
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const quiet = { ...scene([{ id: "e1", art: "blob", x: 1000 }]), quiet: { alive: [], end: ["e1"] } };
  const { after } = await mounted(createElement(makeStage(style), { ...ON, scene: quiet, clock, replay, motion: () => "lively" } as unknown as StageProps));
  await after(() => run(clock, 1000));
  times.clear();
  // It draws once a frame of the browser's, however far the clock has gone.
  for (let i = 0; i <= 10; i++) await after(() => run(clock, 100));
  const went = (key: string): number => Math.max(...times.get(key)!) - Math.min(...times.get(key)!);
  expect(went("blob")).toBeGreaterThan(0.9);
  expect(went("duelist")).toBe(0);
});

// Regression (the Beast, 2026-12-24): the Doorman's door fell while the Beast was still in the leap that won, and he hung in
// the air for the two seconds nothing moves: the time his body goes home by had stopped.
it("lets one it falls quiet around in a move of its own come home from it, and then holds it still", async () => {
  const clock = new ManualClock(), seen: { readonly time: number; readonly act: boolean }[] = [];
  let cueNow: ((cue: Cue<never>) => void) | null = null;
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => ({ root: new Group(), plays: () => true, animate: (time: number, _attack: number, _hit: number, act: Act | null) => void (key === "blob" && seen.push({ time, act: act !== null })) }),
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const props = { ...ON, scene: scene([{ id: "e1", art: "blob", x: 1000 }]), clock, replay: { ...replay, subscribe: (on: typeof cueNow) => ((cueNow = on), () => {}) }, motion: () => "lively" };
  const stage = makeStage(style), { after, draw } = await mounted(createElement(stage, props as unknown as StageProps));
  await after(() => run(clock, 3000));
  const leaps: Beat = { beat: "pose", who: "e1" as never, pose: "leap", ms: 600 };
  await after(() => cueNow!({ t: 0, at: 0, dur: 0, beats: [leaps], replay: 1, snap: false, d: { beats: [leaps], at: 0, dur: 0 } } as never));
  for (let i = 0; i < 3; i++) await after(() => run(clock, 80));
  expect(seen.at(-1)!.act).toBe(true);
  await after(() => draw(createElement(stage, { ...props, scene: { ...props.scene, quiet: { alive: [] } } } as unknown as StageProps)));
  for (let i = 0; i < 25; i++) await after(() => run(clock, 80));
  const landed = seen.findLast((x) => x.act)!.time, stood = seen.at(-1)!;
  expect(stood.act).toBe(false);
  // A model's own way home from a move is about a quarter of a second.
  expect(stood.time - landed).toBeGreaterThan(0.3);
  expect(stood.time - landed).toBeLessThan(0.6);
});

// Regression (filmed in one game, 2026-12-24): the page after a fight had two of them elsewhere, and they stood there from one
// picture to the next, a tenth of a second after it had turned: a cut in the dark, on a stage that draws no dark.
it("has whoever stands elsewhere on the next page of a stage that goes on from page to page walk there", async () => {
  const clock = new ManualClock(), root = new Group();
  let cueNow: ((cue: Cue<never>) => void) | null = null;
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => ({ root: key === "blob" ? root : new Group(), animate() {} }),
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const at = (x: number) => scene([{ id: "e1", art: "blob", x }]), props = { ...ON, table: { ...ON.table, pages: ["fight", "ending"] }, scene: at(1000), clock, replay: { ...replay, subscribe: (on: typeof cueNow) => ((cueNow = on), () => {}) }, motion: () => "lively" };
  const stage = makeStage(style), { after, draw } = await mounted(createElement(stage, props as unknown as StageProps));
  await after(() => run(clock, 3000));
  const cut: Beat = { beat: "cut" }, across: number[] = [], where = (): number => root.getWorldPosition(new Vector3()).x;
  across.push(where());
  await after(() => cueNow!({ t: 0, at: 0, dur: 0, beats: [cut], replay: 1, snap: false, d: { beats: [cut], at: 0, dur: 0 } } as never));
  await after(() => draw(createElement(stage, { ...props, scene: at(600) } as unknown as StageProps)));
  for (let i = 0; i < 40; i++) await after(() => run(clock, 40)), across.push(where());
  const way = across[0]! - across.at(-1)!;
  expect(way).toBeGreaterThan(1);
  expect(Math.max(...across.slice(1).map((x, i) => across[i]! - x))).toBeLessThan(0.4 * way);
});
