// A figure that better than this stands ready for by now (cinema/scene.tsx `Cast.stale`: its file was on its way as the
// fight began) is built anew in its place, between two movements of its own (stage/director.ts `between`), whatever is
// done to it meanwhile.
// Regression (Only Skating, 2026-12-24): on a slow line whoever's body came after the fight had begun stood in it as he is
// drawn in code to its end.

import { Group } from "three";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Cinema } from "../../src/cinema/scene.tsx";
import { world } from "../../src/cinema/scene.tsx";
import { Director } from "../../src/stage/director.ts";
import type { Cast } from "../stage/fixture.ts";
import { act, scene, tableEnv } from "../stage/fixture.ts";
import { mount } from "../stage/stage-harness.ts";

vi.mock("three", async (real) => ({ ...(await real<object>()), WebGLRenderer: class { debug = {}; setSize() {} dispose() {} } }));

const canvas = { style: {}, addEventListener() {}, getContext: () => new Proxy({}, { get: (_, k) => (k === "createRadialGradient" ? () => ({ addColorStop() {} }) : () => undefined), set: () => true }) };
beforeEach(() => void vi.stubGlobal("document", { createElement: () => ({ ...canvas }) }));

it("is built anew in its place, and the one it was is gone from the stage", () => {
  const built: string[] = [], here = { file: false };
  const style = {
    makeWorld: () => ({ root: new Group(), animate() {} }),
    makeCast: (key: string) => {
      built.push(`${key} ${here.file ? "file" : "code"}`);
      return { root: new Group(), animate() {}, ...(here.file ? {} : { stale: () => here.file, comes: Promise.resolve() }) };
    },
    rim: 0, key: 0, accent: 0,
  } satisfies Cinema;
  const stage = world({ ...canvas } as unknown as HTMLCanvasElement, style, "nowhere"), place = () => stage.place("a", "foe", 1, 2, 1, 0, 0, 0, 0, 1);
  const was = place();
  expect([stage.stale("a"), stage.coming().length]).toEqual([false, 1]);
  here.file = true;
  expect(stage.stale("a")).toBe(true);
  stage.renew("a");
  const now = place();
  expect(built).toEqual(["foe code", "foe file"]);
  expect(now.position.toArray()).toEqual(was.position.toArray());
  expect(was.parent).toBeNull();
  expect([stage.stale("a"), stage.coming().length]).toEqual([false, 0]);
});

describe("one is between two movements of his own", () => {
  const CAST: Cast[] = [{ id: "e1", art: "blob", x: 900 }, { id: "e2", art: "blob", x: 1150 }];
  /** At each frame of a played log, whether `who` is. */
  function frames(log: Parameters<ReturnType<typeof mount>["play"]>[0], who: string): boolean[] {
    const m = mount(CAST, { prune: false }), d = m.driver.director, seen: boolean[] = [];
    m.run(2000);
    m.play(log);
    while (m.replayer.busy()) {
      m.run(16);
      seen.push(d.between(d.rigs.get(who)!, m.now()));
    }
    return seen;
  }

  it("at every frame of three of her blows on him, one after another, and she is not", () => {
    const blows = [1, 2, 3].flatMap(() => act("hero", "e1", { amount: 4, hits: 2 }));
    expect(frames(blows, "e1")).not.toContain(false);
    expect(frames(blows, "hero")).toContain(false);
  });

  it("never in the middle of a blow of his, and again before the next man strikes", () => {
    const seen = frames([...act("e1", "hero", { amount: 4 }), ...act("e2", "hero", { amount: 4 })], "e1");
    expect(seen).toContain(false);
    expect(seen.at(-1)).toBe(true);
    expect(seen.lastIndexOf(false), "he is home before the second is over").toBeLessThan(seen.length - 10);
  });

  it("as he begins the next one, and once he lies: then he lies in it as it falls", () => {
    const falls = { on: false }, d = new Director({ ...tableEnv(), falls: () => (falls.on ? [{ at: 400, hard: 1 }] : null) });
    d.place(scene([{ id: "e1", art: "blob", x: 1000 }]), 0);
    d.place(scene([{ id: "e1", art: "blob", x: 1000 }]), 5000);
    const r = d.rigs.get("e1")!;
    d.beat({ beat: "attack", who: "e1", at: ["hero"], weight: "medium", swing: "blow" } as never, 5000, 600);
    expect([d.between(r, 5100), d.between(r, 5100, true)]).toEqual([false, true]);
    d.beat({ beat: "defeat", who: "e1", how: "down", weight: "medium" }, 9000, 600);
    expect(d.between(r, 9100), "on his way down").toBe(false);
    expect(d.between(r, 9800)).toBe(true);
    expect([r.spin.at(9800) === 0, d.toldOf(r, 9800)]).toEqual([false, null]);
    falls.on = true;
    d.renewed(r, 9800);
    expect(r.spin.at(9800)).toBe(0);
    expect(d.toldOf(r, 9800)?.felled).toEqual({ ms: 800, left: 1 });
  });
});
