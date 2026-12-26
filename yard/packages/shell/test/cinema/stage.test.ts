// The stage in 3D on a page: who comes late takes his place, who falls lies on the floor, and one that throws gives way.

import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Texture, Vector3 } from "three";
import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Beat, Cue, StageProps, StageScene } from "../../src/game.ts";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { makeStage } from "../../src/cinema/stage.tsx";
import { ManualClock } from "../../src/stage/clock.ts";
import type { Act } from "../../src/stage/director.ts";
import { mounted } from "../mounted.ts";
import { fixtureTable, scene } from "../stage/fixture.ts";
import { run } from "../stage/stage-app.ts";

let drawn = 0;
/** How wide a part of the stage the last picture was drawn of, or null for all of it. */
let eye: number | null = null;
vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; info = { programs: [] }; properties = { get: () => ({}) }; compile() {} setScissor() {} setScissorTest() {} setSize() {} setPixelRatio() {} setClearColor() {} setClearAlpha() {} getClearColor(c: unknown) { return c; } clear() {} clearDepth() { drawn++; } dispose() {} render(_what: unknown, by: { readonly view?: { readonly enabled: boolean; readonly width: number } | null }) { eye = by.view?.enabled ? by.view.width : null; } getContext() { return { isContextLost: () => false }; } } }));
vi.mock("../../src/cinema/painted-texture.ts", () => ({ paintedTexture: () => new Texture() }));
vi.mock("../../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("devicePixelRatio", 1);
});
afterEach(() => vi.restoreAllMocks());

type Figure = ReturnType<Cinema["makeCast"]>;
const plain = (): Figure => ({ root: new Group(), animate() {} });

/** A 3D stage with one foe, `e1`, its figures and its place as the test makes them. `ahead`: the scene made ready while the page before it stood. `pages`: those it goes on over. `step`: since when the replay's step plays. */
async function theatre(o: { readonly pages?: readonly string[]; readonly step?: { began: number | null }; readonly cast?: (key: string) => Figure; readonly place?: Cinema["makeWorld"]; readonly motion?: string; readonly on?: StageScene; readonly ahead?: StageScene }) {
  const clock = new ManualClock(), on = o.on ?? scene([{ id: "e1", art: "blob", x: 1000 }]);
  let cue: ((cue: Cue<never>) => void) | null = null;
  const stage = makeStage({ clears: true, makeWorld: o.place ?? (() => ({ root: new Group(), animate() {} })), makeCast: o.cast ?? plain, rim: 0, key: 0, accent: 0 } as Cinema);
  const props = {
    scene: on, clock, table: { ...fixtureTable(), poses: () => ["idle"], looks: () => ({}), ...(o.pages === undefined ? {} : { pages: o.pages }) },
    art: { picture: () => null, figure: () => null, standIn: () => () => "<svg/>" },
    tokens: { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" },
    replay: { progress: () => (o.step === undefined || o.step.began === null ? null : { replay: 1, t: clock.now() - o.step.began, factor: 1 }), subscribe: (hears: typeof cue) => ((cue = hears), () => {}), setReach() {}, setGoing() {}, setPlaced() {} },
    motion: () => o.motion ?? "full", labels: false, scale: 1, frozen: false, onApi() {}, onPresent() {}, onAway() {},
  };
  if (o.ahead !== undefined) {
    await mounted(createElement("p"));
    await stage.ahead!({ scene: o.ahead, scale: 1, form: "desk", spare: () => Promise.resolve() });
  }
  const page = await mounted(createElement(stage, props as unknown as StageProps));
  return {
    run: (ms: number) => page.after(() => run(clock, ms)),
    beat: (b: Beat) => page.after(() => cue!({ t: 0, at: 0, dur: 0, beats: [b], replay: 1, snap: false, d: { beats: [b], at: 0, dur: 0 } } as never)),
    now: (then: StageScene) => page.after(() => page.draw(createElement(stage, { ...props, scene: then } as unknown as StageProps))),
    styles: page.styles,
    clock,
    on,
  };
}

// Ruling 5.144 and a bug (2026-12-24): on a slow line whoever's body came late stood in the fight as he is drawn in code to
// its end, and with motion off in his outline until something else happened.
it.each(["full", "reduced"])("a figure whose file comes late stands there in it at once, with motion %s, and a still stage holds still", async (motion) => {
  const here = { file: false }, built: string[] = [];
  const t = await theatre({
    motion,
    cast: (key) => {
      const waits = key === "blob" && !here.file;
      if (key === "blob") built.push(waits ? "outline" : "body");
      return { ...plain(), ...(waits ? { stale: () => here.file } : {}) };
    },
  });
  await t.run(3000);
  const still = drawn;
  await t.run(1000);
  if (motion === "reduced") expect(drawn).toBe(still);
  here.file = true;
  await t.run(1000);
  expect(built).toEqual(["outline", "body"]);
  if (motion === "reduced") expect(drawn).toBe(still + 1);
});

// The Beast, 2026-12-24: the door fell while he was still in the leap that won, and he hung in the air for two seconds.
it("whoever is in the air as the fight falls quiet comes home", async () => {
  const seen: boolean[] = [];
  const t = await theatre({ motion: "lively", cast: (key) => ({ ...plain(), plays: () => true, animate: (_t: number, _a: number, _h: number, act: Act | null) => void (key === "blob" && seen.push(act !== null)) }) });
  await t.run(3000);
  await t.beat({ beat: "pose", who: "e1", pose: "leap", ms: 600 });
  for (let i = 0; i < 3; i++) await t.run(80);
  expect(seen.at(-1)).toBe(true);
  await t.now({ ...t.on, quiet: { alive: [] } } as StageScene);
  for (let i = 0; i < 25; i++) await t.run(80);
  expect(seen.at(-1)).toBe(false);
});

// Only Skating, filmed 2026-12-23 and 24: the felled lay half under the floor's front edge, and one as deep as a cupboard
// hung a hand's width over it.
it.each([["a man", undefined], ["one as deep as he is broad", { knocks: [{ at: 300, hard: 1 }], deep: true as const }]])("%s who goes down lies on the floor and not under it, and whoever stands there stands before him", async (_, falls) => {
  const roots = new Map<string, Group>(), floor = 590;
  const on = { ...scene([{ id: "e1", art: "blob", x: 900, y: 600 }, { id: "e2", art: "brute" as never, x: 1000, y: 600 }]), ground: { floor, raised: [] } } as StageScene;
  const t = await theatre({
    on,
    // A broad one: turned over whole about his feet, half of him would be under them.
    cast: (key) => {
      const root = new Group().add(new Mesh(new BoxGeometry(0.5, 1, 0.3), new MeshStandardMaterial()));
      roots.set(key, root);
      return { root, animate() {}, ...(falls === undefined ? {} : { falls }) };
    },
  });
  /** The lowest corner of a figure as it is drawn, and how near it stands. */
  const at = (key: string) => {
    const root = roots.get(key)!, v = new Vector3(), lows: number[] = [];
    root.updateWorldMatrix(true, true);
    root.traverse((o) => {
      const shape = o instanceof Mesh ? o.geometry.getAttribute("position") : null;
      for (let i = 0; i < (shape?.count ?? 0); i++) lows.push(v.fromBufferAttribute(shape, i).applyMatrix4(o.matrixWorld).y);
    });
    return { low: Math.min(...lows), near: root.getWorldPosition(v).z };
  };
  await t.run(3000);
  await t.beat({ beat: "defeat", who: "e1", how: "down", weight: "medium" });
  await t.run(2000);
  const { h } = on.rect, edge = (h / 2 - floor) * (5 / h), lies = at("blob");
  expect(lies.low).toBeGreaterThan(edge);
  expect(lies.low).toBeLessThan(edge + 0.4);
  expect(lies.near).toBeLessThan(at("brute").near);
});

// 2026-12-24: a throw while the stage was built took the 3D away for an hour; the page said so by a warning alone, and
// every check that played it was green.
it.each(["as it is built", "as it draws"])("a stage in 3D that throws %s gives its place to the painted one, and the page's errors say so", async (when) => {
  const heard: string[] = [], broken = { now: when === "as it is built" };
  vi.spyOn(console, "error").mockImplementation((...said) => void heard.push(said.map(String).join(" ")));
  const throws = (): void => {
    if (broken.now) throw new Error("no such place");
  };
  const t = await theatre({ place: () => (when === "as it is built" && throws(), { root: new Group(), animate: throws }) });
  await t.run(500);
  broken.now = true;
  await t.run(500);
  expect(heard.filter((said) => said.includes("stage"))).toEqual(["Using illustrated stage Error: no such place"]);
});

// Bug (a game's lead filmed every press on a slow line, 2026-12-25): a stop on the map led to a fight that came 5 to 16 s
// after the last file of it was here. The place, whoever stands there and their shaders were made after the press.
it("a fight opens with the place and the figures made of it beforehand, and one that opens elsewhere with its own", async () => {
  const made: string[] = [], on = scene([{ id: "e1", art: "blob", x: 1000 }]);
  const o = { on, cast: (key: string) => (made.push(key), plain()), place: (key: string) => (made.push(key), { root: new Group(), animate() {} }) };
  await (await theatre({ ...o, ahead: on })).run(500);
  expect(made).toEqual(["blocks", "duelist", "blob"]);
  made.length = 0;
  await (await theatre({ ...o, ahead: { ...on, backdrop: "elsewhere" } })).run(500);
  expect(made).toEqual(["elsewhere", "duelist", "blob", "blocks", "duelist", "blob"]);
});

// Bug (filmed in one game, 2026-12-24): the page after a fight had two of them elsewhere, and they stood there from one picture
// to the next, a tenth of a second after it had turned: a cut in the dark, on a stage that draws no dark.
it("whoever stands elsewhere on the next page of a stage that goes on from page to page walks there", async () => {
  const root = new Group(), at = (x: number) => scene([{ id: "e1", art: "blob", x }]), where = (): number => root.getWorldPosition(new Vector3()).x;
  const t = await theatre({ motion: "lively", pages: ["fight", "ending"], on: at(1000), cast: (key) => ({ ...plain(), ...(key === "blob" ? { root } : {}) }) });
  await t.run(3000);
  const across = [where()];
  await t.beat({ beat: "cut" });
  await t.now(at(600));
  for (let i = 0; i < 40; i++) await t.run(40), across.push(where());
  const way = across[0]! - across.at(-1)!;
  expect(way).toBeGreaterThan(1);
  expect(Math.max(...across.slice(1).map((x, i) => across[i]! - x))).toBeLessThan(way / 2);
});

// Bug (filmed in one game, 2026-12-25): the picture had come nearer as the fight ended, and the page after it opened on one that
// had come nearer by as much once more, and a third of a second later it was back: the blow's own step still played.
it("the next page's picture opens as near as the fight left it and only comes nearer from there, while the last step plays on", async () => {
  const step: { began: number | null } = { began: null }, fight = scene([{ id: "e1", art: "blob", x: 1000 }]), { w, h } = fight.rect, near: number[] = [];
  const t = await theatre({ motion: "lively", pages: ["fight", "ending"], step, on: { ...fight, travels: { foot: 1.2 * h, after: 0 } } as StageScene });
  const look = (): void => void near.push(Number(/scale\((.+)\)/.exec(String(t.styles("data-region")[0]!["transform"] ?? ""))?.[1] ?? 1) * (w / (eye ?? w)));
  await t.run(1000);
  step.began = t.clock.now();
  await t.beat({ beat: "pace", rate: 1, nears: 0 });
  for (let i = 0; i < 20; i++) await t.run(80);
  look();
  expect(near[0]).toBeGreaterThan(1);
  await t.now({ ...fight, shot: { part: { x: 0, y: h / 2, w: w / 2, h: h / 2 }, who: ["e1"], stands: true, over: 900 } } as StageScene);
  for (let i = 0; i < 30; i++) {
    if (i === 8) step.began = null;
    await t.run(40);
    look();
  }
  expect(near.at(-1)).toBeGreaterThan(near[0]!);
  expect(near[1]).toBeCloseTo(near[0]!, 1);
  expect(near.filter((x, i) => i > 0 && x < near[i - 1]! - 1e-6)).toEqual([]);
});
