// The painter's pictures on their way into the game (art/take-in.ts): what a run takes, what it leaves waiting and what
// it says is missing; and that what went in is whole: the wheels and boots of every painted figure, in every picture of it.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Container, Sprite } from "pixi.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Asked } from "../../art/take-in.ts";
import { planOf } from "../../art/take-in.ts";
import { FINAL_NAMES } from "../art.tsx";
import { makeGear } from "../rail/gear.ts";
import type { Going } from "../rail/parts.ts";
import { gaitOf } from "../rail/ride.ts";
import { ART } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";

const STANDS = JSON.parse(readFileSync(join(import.meta.dirname, "../rail/stands.json"), "utf8")) as { readonly wheels: Readonly<Record<string, Readonly<Record<string, readonly unknown[]>>>>; readonly boots: Readonly<Record<string, Readonly<Record<string, unknown>>>> };
/** Every pose each figure has a picture of. */
const POSED = new Map<string, string[]>();
for (const name of FINAL_NAMES) {
  const [kind, id, pose] = name.split(".");
  if (kind === "char") POSED.set(id!, [...(POSED.get(id!) ?? []), pose!]);
}

describe("what a run of take-in takes", () => {
  const car: Asked = { id: "meltdown", kind: "cards", sets: [["card.meltdown"], ["char.car_meltdown.idle", "char.car_meltdown.attack"]], whole: false };
  const foe = (whole: boolean): Asked => ({ id: "auditor", kind: "foes", sets: [["char.auditor.idle", "char.auditor.attack", "char.auditor.hit"]], whole });
  const painted = (...names: string[]): Map<string, string> => new Map(names.map((n) => [n, `sum of ${n}`]));
  const taken = (from: ReadonlyMap<string, string>, ...names: string[]): Record<string, string> => Object.fromEntries(names.map((n) => [n, from.get(n)!]));
  const all = (): boolean => true;

  it("takes what is new, and nothing the second time", () => {
    const there = painted("card.meltdown", "char.car_meltdown.idle");
    const first = planOf([car], there, {}, () => false);
    expect(first.make).toEqual(["card.meltdown", "char.car_meltdown.idle"]);
    expect(first.missing).toEqual(["char.car_meltdown.attack"]);
    const again = planOf([car], there, taken(there, ...first.make), all);
    expect(again.make).toEqual([]);
    expect(again.missing).toEqual(["char.car_meltdown.attack"]);
  });

  it("takes a figure's other poses again with a new one, since one scale draws them all", () => {
    const there = painted("char.auditor.idle", "char.auditor.attack");
    expect(planOf([foe(false)], there, taken(there, "char.auditor.idle"), all).make).toEqual(["char.auditor.idle", "char.auditor.attack"]);
  });

  it("takes a picture that was painted again, or that a name asks for", () => {
    const there = painted("card.meltdown");
    expect(planOf([car], there, { "card.meltdown": "an older sum" }, all).make).toEqual(["card.meltdown"]);
    expect(planOf([car], there, taken(there, "card.meltdown"), all, ["card.meltdown"]).make).toEqual(["card.meltdown"]);
  });

  it("leaves a figure waiting that has another's pictures under its name until all of its own are painted", () => {
    const some = painted("char.auditor.idle");
    const plan = planOf([foe(true)], some, {}, all);
    expect(plan.make).toEqual([]);
    expect(plan.waits.map((w) => w.name)).toEqual(["char.auditor.idle"]);
    expect(plan.missing).toEqual(["char.auditor.attack", "char.auditor.hit"]);
    expect(planOf([foe(true)], painted("char.auditor.idle", "char.auditor.attack", "char.auditor.hit"), {}, all).make).toHaveLength(3);
  });

  it("never takes a blow with no picture at rest, and names what no row asks for", () => {
    const plan = planOf([car], painted("char.car_meltdown.attack", "card.of_nothing"), {}, () => false);
    expect(plan.make).toEqual([]);
    expect(plan.waits.map((w) => w.name)).toEqual(["char.car_meltdown.attack"]);
    expect(plan.strays).toEqual(["card.of_nothing"]);
  });
});

describe("what every painted figure stands on", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is known in every picture of every carriage, and of every foe on a trolley", () => {
    const missing = [...POSED].flatMap(([id, poses]) => {
      const on = id.startsWith("car_") ? STANDS.wheels[id] : gaitOf(id) === "trolley" ? STANDS.boots[id] : null;
      return on === null ? [] : poses.filter((p) => on?.[p] === undefined).map((p) => `${id}.${p}`);
    });
    expect(missing).toEqual([]);
  });

  // A foe may be in the game with its picture at rest alone, while the painter is at its others.
  it("is drawn for every foe in every pose, painted or not", async () => {
    vi.stubGlobal("Image", class { width = 4096; height = 4096; onload: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } });
    const gear = makeGear();
    await Promise.resolve();
    for (const id of POSED.keys()) {
      const gait = gaitOf(id);
      if (id.startsWith("car_") || (gait !== "trolley" && gait !== "wheels")) continue;
      const art = ART.foe(id);
      const { w, h } = SIZES[`char.${id}.idle`]!;
      const going = { moving: true, way: 0, scale: 1, pace: 1, rush: 0, stride: 0, standing: [{ id: "e1", art, x: 0, y: 0, w: 300, h: 230, turn: 0 }] } as unknown as Going;
      for (const pose of ["idle", "attack", "hit"]) {
        const layer = new Container();
        gear.dress("e1", { art, pose, w, h }, layer, going);
        const walk = (c: Container): void => {
          if (c instanceof Sprite) expect(Number.isFinite(c.getGlobalTransform().tx + c.getGlobalTransform().a), `${id} ${pose}`).toBe(true);
          c.children.forEach((x) => walk(x as Container));
        };
        walk(layer);
      }
    }
  });
});
