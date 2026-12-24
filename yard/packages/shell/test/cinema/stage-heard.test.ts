// A stage in 3D that throws gives its place to the painted one, and what asks a page for its errors hears of it: as it is
// built, as it draws, and as a game's own stage is rendered.
// Regression (2026-12-24): a throw while the stage was built took the 3D away for an hour; the page said so by a warning,
// and every check that played it was green.

import { Group, Texture } from "three";
import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { StageProps, StageTable } from "../../src/game.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { makeTitle } from "../../src/cinema/scene.tsx";
import { makeStage } from "../../src/cinema/stage.tsx";
import { ManualClock } from "../../src/stage/clock.ts";
import { Stage } from "../../src/stage/Stage.tsx";
import { mounted } from "../mounted.ts";
import { fixtureTable, scene } from "../stage/fixture.ts";
import { run } from "../stage/stage-app.ts";

vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; info = { programs: [] }; properties = { get: () => ({}) }; compile() {} setScissor() {} setScissorTest() {} setSize() {} setPixelRatio() {} setClearColor() {} setClearAlpha() {} clear() {} clearDepth() {} dispose() {} render() {} } }));
vi.mock("../../src/cinema/painted-texture.ts", () => ({ paintedTexture: () => new Texture() }));
vi.mock("../../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));

const heard = (): string[] => vi.mocked(console.error).mock.calls.map((said) => said.map(String).join(" ")).filter((said) => /stage/.test(said));

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

const style = (over: Partial<Cinema>): Cinema => ({ makeWorld: () => ({ root: new Group(), animate() {} }), makeCast: () => ({ root: new Group(), animate() {} }), rim: 0, key: 0, accent: 0, ...over }) as Cinema;
const propsOf = (clock: ManualClock, table: StageTable): StageProps =>
  ({
    scene: scene([{ id: "e1", art: "blob", x: 1000 }]), table, clock,
    art: { picture: () => null, figure: () => null, standIn: () => () => "<svg/>" },
    tokens: { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" },
    replay: { progress: () => null, subscribe: () => () => {}, setReach() {}, setGoing() {}, setPlaced() {} },
    motion: () => "full", labels: false, scale: 1, frozen: false, onApi() {}, onPresent() {}, onAway() {},
  }) as unknown as StageProps;
const table = (): StageTable => ({ ...fixtureTable(), poses: () => ["idle"], looks: () => ({}) }) as unknown as StageTable;
const page = (): void => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("devicePixelRatio", 1);
};

it("is heard where it throws as it is built", async () => {
  page();
  const Theatre = makeStage(style({ makeWorld: () => { throw new Error("no such place"); } }));
  await mounted(createElement(Theatre, propsOf(new ManualClock(), table())));
  expect(heard()).toEqual(["Using illustrated stage Error: no such place"]);
});

it("is heard where it throws as it draws", async () => {
  page();
  const clock = new ManualClock();
  let broken = false;
  const Theatre = makeStage(style({ makeWorld: () => ({ root: new Group(), animate() { if (broken) throw new Error("no such light"); } }) }));
  const { after } = await mounted(createElement(Theatre, propsOf(clock, table())));
  await after(() => run(clock, 500));
  expect(heard()).toEqual([]);
  broken = true;
  await after(() => run(clock, 500));
  expect(heard()).toEqual(["Using illustrated stage Error: no such light"]);
});

it("is heard where the title's throws as it is built", async () => {
  page();
  const Title = makeTitle(style({ makeWorld: () => { throw new Error("no such street"); } }));
  await mounted(createElement(Title, { still: true }));
  expect(heard()).toEqual(["Using illustrated stage Error: no such street"]);
});

it("is heard where a game's own stage throws", async () => {
  page();
  const Theatre = (): never => { throw new Error("no such figure"); };
  await mounted(createElement(Stage, propsOf(new ManualClock(), { ...table(), renderer: Theatre })));
  expect(heard().some((said) => said.startsWith("Using illustrated stage Error: no such figure"))).toBe(true);
});
