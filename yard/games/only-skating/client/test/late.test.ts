// The files of the bodies (skin/figures/<body>.glb) come late, or never: who stands on the stage until then, and after.
// Over everybody who has one (bodies.ts `WHOSE`), so whoever gets a body falls under it the day it is here.
// Regression (2026-12-24): on a slow line the first fight was played to its end by the figures drawn in code, with every
// body here long since.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/late.test.ts

import * as T from "three";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { world } from "../../../../packages/shell/src/cinema/scene.tsx";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { ABOARD, BODIES, WHOSE } from "../bodies.ts";
import { LEAVES } from "../skin/below/names.ts";
import { blankCanvas } from "./canvas.ts";
import { readBare } from "./glb.ts";

/** How long a file is on its way, ms; and the files, read before anything waits for one. */
const line = { ms: 0, asked: [] as string[], fails: 0 }, files = new Map<string, Figure>();
const page = (): unknown => Object.assign(blankCanvas() as object, { addEventListener() {}, removeEventListener() {} });
const fileOf = (url: string): string => /([\w-]+)\.glb/.exec(url)![1]!;
vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; setSize() {} dispose() {} } }));
vi.mock("../skin/lamp.ts", () => ({ lampAt: () => undefined }));
vi.mock("../../../../packages/shell/src/cinema/figure/index.ts", async (real) => ({
  ...(await real<object>()),
  readFigure: async (url: string) => {
    line.asked.push(fileOf(url));
    await new Promise((r) => (line.ms === Number.POSITIVE_INFINITY ? null : setTimeout(r, line.ms)));
    if (line.fails-- > 0) throw new Error("the line is gone");
    return { ...files.get(fileOf(url))! };
  },
}));

beforeAll(async () => {
  for (const id of Object.keys(BODIES)) files.set(id, await readBare(`${id}.glb`));
});
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal("document", { createElement: page, getElementById: () => null, head: { appendChild() {} } });
  Object.assign(line, { ms: 0, fails: 0 }).asked.length = 0;
});
afterAll(() => void vi.useRealTimers());

/** A stage with these on it, nobody's body here yet. `pass`: time goes by, and the stage is drawn as the shell draws it. */
async function stageOf(keys: readonly string[]) {
  // What reads the files is here: only they are late.
  await import("../../../../packages/shell/src/cinema/figure/index.ts");
  const { vigil } = await import("../skin/theatre.tsx"), stage = world(page() as HTMLCanvasElement, { ...vigil, lit: undefined, makeShots: undefined, makeWorld: () => ({ root: new T.Group(), animate() {} }) } as never, "nowhere");
  const place = (key: string): T.Group => stage.place(key, key, keys.indexOf(key) * 2, 0, 1, 0, 0, 0, 0, 1);
  const draw = (): Map<string, T.Group> => new Map(keys.map((key) => (stage.stale(key) && stage.renew(key), [key, place(key)])));
  return { stage, draw, pass: async (ms: number) => (await vi.advanceTimersByTimeAsync(ms), draw()) };
}

const seen = (node: T.Object3D | null): boolean => node === null || (node.visible && seen(node.parent));
/** Whether a mesh is out of a file: it has bones, or hangs on one. */
const filed = (node: T.Object3D | null): boolean => node !== null && (node instanceof T.SkinnedMesh || node instanceof T.Bone || filed(node.parent));
/** Who stands in a figure's place: his outline, his body, or neither; and what of the stage he covers. */
function standsIn(group: T.Group): { readonly as: string; readonly box: T.Box3 } {
  const meshes = meshesOf(group).filter((m) => seen(m) && !(m.material as T.Material).transparent), box = new T.Box3(), at = new T.Vector3();
  settle(group);
  for (const m of meshes) for (let i = 0; i < m.geometry.getAttribute("position").count; i += filed(m) ? 4 : 1) box.expandByPoint(cornerOf(m, i, at));
  const all = (is: (m: T.Mesh) => boolean): boolean => meshes.length > 0 && meshes.every(is);
  return { as: all((m) => m.geometry instanceof T.ShapeGeometry) ? "outline" : all(filed) ? "body" : "neither", box };
}
const KEYS = Object.keys(WHOSE), who = (stands: Map<string, T.Group>): string[] => [...new Set([...stands.values()].map((g) => standsIn(g).as))];

describe("whoever has a body out of a file, with the files late", () => {
  it.each([["a second", 1000], ["twenty seconds", 20_000]] as const)("%s: his outline stands there, and then he does, as high and on the same ground", async (_, ms) => {
    line.ms = ms;
    const { stage, draw, pass } = await stageOf(KEYS), before = new Map([...draw()].map(([key, g]) => [key, standsIn(g)]));
    expect([...before].filter(([, { as }]) => as !== "outline")).toEqual([]);
    expect(who(await pass(ms - 10))).toEqual(["outline"]);
    // One after another on the line, however many stand there.
    const theirs = [...new Set(Object.values(WHOSE).map((w) => w!.body as string))].toSorted(), after = await pass((ms + 10) * theirs.length);
    expect(line.asked.toSorted()).toEqual(theirs);
    const off: string[] = [];
    for (const [key, group] of after) {
      const is = standsIn(group), was = before.get(key)!.box;
      if (is.as !== "body") off.push(`${key} is ${is.as}`);
      // Two of a kind stand turned a little differently.
      for (const [side, a, b, most] of [["left", was.min.x, is.box.min.x, 0.25], ["right", was.max.x, is.box.max.x, 0.25], ["ground", was.min.y, is.box.min.y, 0.04], ["height", was.max.y, is.box.max.y, 0.09]] as const) if (Math.abs(a - b) > most) off.push(`${key} ${side} ${a.toFixed(2)}, then ${b.toFixed(2)}`);
    }
    expect(off, "art/spans/outlines.test.ts writes outlines.ts").toEqual([]);
    expect(stage.coming()).toEqual([]);
  });

  it("never: his outline stands there, and a picture of the stage is taken with it after twenty seconds", async () => {
    line.ms = Number.POSITIVE_INFINITY;
    const { stage, draw, pass } = await stageOf(KEYS);
    draw();
    let taken = false;
    void Promise.all(stage.coming()).then(() => (taken = true));
    expect([who(await pass(19_000)), taken]).toEqual([["outline"], false]);
    expect([who(await pass(2000)), taken]).toEqual([["outline"], true]);
  });

  it("leaves what he stands on to stand and be fought without him, and is on it once he is here", async () => {
    line.ms = 1000;
    for (const [foe, rider] of Object.entries(ABOARD)) {
      line.asked.length = 0;
      const { stage, draw, pass } = await stageOf([foe]), him = (stands: Map<string, T.Group>): number => meshesOf(stands.get(foe)!).filter((m) => seen(m) && filed(m)).length;
      expect(meshesOf(draw().get(foe)!).filter(seen).length, foe).toBeGreaterThan(0);
      expect([him(await pass(990)), stage.coming().length > 0], foe).toEqual([0, true]);
      expect(him(await pass(20)), foe).toBeGreaterThan(0);
      expect([line.asked, stage.coming()], foe).toEqual([[rider.body], []]);
    }
  });

  it("is asked for again where the line fails, and stands there in the end", async () => {
    Object.assign(line, { ms: 100, fails: 3 });
    const { draw, pass } = await stageOf(["trooper"]);
    expect(who(draw())).toEqual(["outline"]);
    expect(who(await pass(500))).toEqual(["outline"]);
    expect(who(await pass(10_000))).toEqual(["body"]);
    expect(line.asked).toEqual(["trooper", "trooper", "trooper", "trooper"]);
  });

  it("comes in his first copy on a slow line, and his whole file is not asked for beside those of the others", async () => {
    line.ms = 1000;
    const { draw, pass } = await stageOf(["player", "trooper"]), { fetchFirstCopy } = await import("../skin/figures.ts");
    // As the page asks for them (site.tsx `wantBodiesSoon`): the next a few turns after the last is here.
    void (async () => {
      for (const id of ["scuff", "trooper"] as const) {
        for (let turns = 0; turns < 8; turns++) await null;
        await fetchFirstCopy(id);
      }
    })();
    await vi.waitFor(() => expect(line.asked).toEqual(["scuff"]));
    expect(who(draw())).toEqual(["outline"]);
    expect(who(await pass(2100))).toEqual(["body"]);
    expect(line.asked).toEqual(["scuff", "trooper"]);
  });

  it("comes into the outline of one who came in later, and of a kind that is here he is himself at once", async () => {
    line.ms = 1000;
    const first = await stageOf(["trooper"]);
    first.draw();
    await first.pass(1100);
    line.asked.length = 0;
    expect(who((await stageOf(["sergeant"])).draw())).toEqual(["body"]);
    expect(line.asked).toEqual([]);
  });
});

it("goes on her outline's own way through a trick, with nothing of the figure drawn in code to be seen", async () => {
  line.ms = Number.POSITIVE_INFINITY;
  const { stage, draw } = await stageOf(["player"]), rest = standsIn(draw().get("player")!).box;
  const mid = stage.place("player", "player", 0, 0, 1, 0, 0, 0, 0, 1, 1, { name: "kickflip", at: 0.5, began: 1 } as never);
  const now = standsIn(mid);
  expect(now.as).toBe("outline");
  expect(now.box.min.y - rest.min.y, "she is off the ground").toBeGreaterThan(0.05);
});

it("leaves the place of a paid Bailiff empty as his body comes after he has gone", async () => {
  line.ms = 1000;
  const { stage, draw } = await stageOf(["bailiff_spin"]);
  const x = standsIn(draw().get("bailiff_spin")!).box.min.x;
  const gone = (at: number) => stage.place("bailiff_spin", "bailiff_spin", 0, 0, 1, 0, 0, 0, 0, 1, 1, { name: LEAVES, at, began: 1 } as never);
  gone(0.5);
  gone(1);
  await vi.advanceTimersByTimeAsync(2000);
  expect(stage.stale("bailiff_spin")).toBe(false);
  expect(standsIn(draw().get("bailiff_spin")!).box.min.x - x).toBeGreaterThan(1.5);
});
