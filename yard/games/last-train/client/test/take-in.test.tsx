// The painter's pictures on their way into the game (art/take-in.ts): what a run takes and what waits, whose words go in
// with it, and what is dropped of an older picture; and that what went in is whole: the wheels and boots of every painted
// figure, in every picture of it.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Container, Sprite } from "pixi.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { grownFile } from "../../art/grown.ts";
import type { Asked, Has } from "../../art/take-in.ts";
import { grownAfter, inTake, planOf, rowAfter, takesOf } from "../../art/take-in.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { flatActs } from "../../mechanics/types.ts";
import { FINAL_NAMES, paintedAtWork } from "../art.tsx";
import { makeGear } from "../rail/gear.ts";
import type { Going } from "../rail/parts.ts";
import { MOUTHS } from "../rail/mouths.ts";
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

const car: Asked = { id: "meltdown", kind: "cards", names: ["char.car_meltdown.idle", "char.car_meltdown.attack"], says: { name: "Meltdown", paint: "ash", car: "a new boiler", work: "bursts" } };
const card: Asked = { id: "meltdown", kind: "cards", names: ["card.meltdown"], says: { name: "Meltdown", paint: "ash", card: "a new boiler bursts" } };
const foe: Asked = { id: "auditor", kind: "foes", names: ["char.auditor.idle", "char.auditor.attack", "char.auditor.hit"], says: { name: "The Auditor", like: "imp", who: "an imp", look: "a new hat", poses: {} } };
const painted = (names: readonly string[], when = "first"): Map<string, string> => new Map(names.map((n) => [n, `${when} ${n}`]));
const taken = (from: ReadonlyMap<string, string>): Record<string, string> => Object.fromEntries(from);
/** What the game has where nothing was refused and every final stands. */
const has = (sums: Has["taken"], refused: Has["refused"] = {}): Has => ({ taken: sums, refused, made: () => true });
const ids = (sets: readonly Asked[]): readonly string[] => sets.map((a) => a.names[0]!);

describe("what a run of take-in takes", () => {
  it("takes a card's picture by itself, and its carriage and a foe only once they are painted whole", () => {
    const some = painted(["card.meltdown", "char.car_meltdown.idle", "char.auditor.idle", "char.auditor.hit", "card.of_nothing"]);
    const plan = planOf("later", [card, car, foe], some, has({}));
    expect(ids(plan.make)).toEqual(["card.meltdown"]);
    expect(plan.waits.map((w) => [w.names, w.why])).toEqual([[["char.car_meltdown.idle"], "char.car_meltdown.attack not painted"], [["char.auditor.idle", "char.auditor.hit"], "char.auditor.attack not painted"]]);
    expect(plan.strays).toEqual(["card.of_nothing"]);
    expect(ids(planOf("later", [card, car, foe], painted([...card.names, ...car.names, ...foe.names]), has({})).make)).toEqual(["card.meltdown", "char.car_meltdown.idle", "char.auditor.idle"]);
  });

  it("takes a foe by its rest alone where it is told to, its older blow and hit going out, and the two that come later with it", () => {
    const rest = painted(["char.auditor.idle"]);
    const older = has({ first: taken(painted(foe.names, "old")) });
    const [set, ...others] = planOf("later", [foe, car], rest, older, [], ["char.auditor"]).make;
    expect([set!.names, set!.drops, others]).toEqual([["char.auditor.idle"], ["char.auditor.attack", "char.auditor.hit"], []]);
    const next = grownAfter({ cards: {}, foes: {}, riders: {}, fittings: {}, panels: {}, ...older }, "later", [set!], rest);
    expect(next.taken).toEqual({ first: {}, later: { "char.auditor.idle": "first char.auditor.idle" } });
    const now = has(next.taken);
    expect(planOf("later", [foe], rest, now).make).toEqual([]);
    expect(planOf("later", [foe], painted(["char.auditor.idle", "char.auditor.hit"]), now).make).toEqual([]);
    expect(planOf("later", [foe], painted(foe.names), now).make).toEqual([foe]);
  });

  it("takes a carriage by its rest alone where it is told to, its older picture at work going out, and both once that is painted", () => {
    const rest = painted(["char.car_meltdown.idle"]);
    const older = has({ first: taken(painted(car.names, "old")) });
    expect(planOf("later", [card, car], rest, older).make).toEqual([]);
    const [set, ...others] = planOf("later", [card, car], rest, older, [], ["char.car_meltdown"]).make;
    expect([set!.names, set!.drops, others]).toEqual([["char.car_meltdown.idle"], ["char.car_meltdown.attack"], []]);
    const now = has(grownAfter({ cards: {}, foes: {}, riders: {}, fittings: {}, panels: {}, ...older }, "later", [set!], rest).taken);
    expect(planOf("later", [card, car], rest, now).make).toEqual([]);
    expect(planOf("later", [card, car], painted(car.names), now).make).toEqual([car]);
  });

  it("takes nothing the second time, and again what was painted again or is named, with its other poses", () => {
    const there = painted(foe.names);
    const now = has({ later: taken(there) });
    expect(planOf("later", [foe], there, now).make).toEqual([]);
    expect(planOf("later", [foe], there, now, ["char.auditor.hit"]).make).toEqual([foe]);
    expect(planOf("later", [foe], new Map([...there, ["char.auditor.hit", "painted again"]]), now).make).toEqual([foe]);
  });

  it("never takes back what a later folder brought, whichever is run", () => {
    const old = painted(foe.names, "old");
    const sums = { first: { "card.meltdown": "old card.meltdown" }, later: taken(painted(foe.names)) };
    const plan = planOf("first", [foe, card], new Map([...old, ["card.meltdown", "old card.meltdown"]]), has(sums), ["char.auditor"]);
    expect([plan.make, plan.missing, plan.later]).toEqual([[], [], foe.names]);
    // and the later one takes the place of what the first brought
    expect(planOf("later", [card], painted(["card.meltdown"]), has(sums)).make).toEqual([card]);
  });

  // The first take lies beside the second in the painter's folder for good, and is newer than what the game has.
  it("takes a second take where it is asked for, in its own words, and never puts the first back by itself", () => {
    const files = new Map([["card.meltdown", "one"], ["card.meltdown.b", "two"], ["card.brand", "three"], ["card.brand.b", "four"]]);
    const file = (own: Record<string, string>, second: string[] = [], again: string[] = []): string => takesOf(files, own, second, again).get("card.meltdown")!.file;
    expect([...takesOf(files, {}, [])].map(([n, t]) => [n, t.file])).toEqual([["card.meltdown", "card.meltdown"], ["card.brand", "card.brand"]]);
    expect(file({}, ["card.meltdown"])).toBe("card.meltdown.b");
    expect(file({ "card.meltdown": "two" })).toBe("card.meltdown.b");
    expect(file({ "card.meltdown": "two" }, [], ["card.meltdown"])).toBe("card.meltdown");
    expect((inTake({ ...card, other: "from below." }, true).says as { card: string }).card).toMatch(/^a new boiler bursts .*: from below\.$/);
    expect(inTake({ ...card, other: "from below." }, false).says).toEqual(card.says);
  });

  it("keeps a refused picture out with all that goes in with it, until it is painted again or named", () => {
    const there = painted(foe.names);
    const now = has({}, { "char.auditor.hit": there.get("char.auditor.hit")! });
    const plan = planOf("later", [foe], there, now);
    expect(plan.make).toEqual([]);
    expect(plan.waits[0]!.why).toBe("char.auditor.hit was refused and is not painted again");
    expect(planOf("later", [foe], new Map([...there, ["char.auditor.hit", "painted again"]]), now).make).toEqual([foe]);
    expect(planOf("later", [foe], there, now, ["char.auditor.hit"]).make).toEqual([foe]);
  });
});

describe("the words of the pictures in the game", () => {
  const was = {
    cards: { meltdown: { name: "Meltdown", paint: "ash" as const, coat: "band" as const, card: "an old boiler", car: "an old boiler", work: "steams" } },
    foes: {}, riders: {}, fittings: {}, panels: {},
    taken: { first: { "card.meltdown": "old card.meltdown" } }, refused: { "card.meltdown": "an earlier try" },
  };

  it("change with the picture they are of, and with no other", () => {
    const next = grownAfter(was, "later", [card], painted(["card.meltdown", ...car.names]));
    expect(next.cards["meltdown"]).toEqual({ ...was.cards.meltdown, card: "a new boiler bursts" });
    expect(next.taken).toEqual({ first: {}, later: { "card.meltdown": "first card.meltdown" } });
    expect(next.refused).toEqual({});
    // its carriage goes in later, and is painted whole, with no band
    expect(grownAfter(next, "later", [car], painted(car.names)).cards["meltdown"]).toEqual({ name: "Meltdown", paint: "ash", card: "a new boiler bursts", car: "a new boiler", work: "bursts" });
  });

  it("come to the same file whichever went in first", () => {
    const sums = painted([...card.names, ...car.names, ...foe.names]);
    const inTurn = (sets: readonly Asked[]): string => grownFile(sets.reduce((g, a) => grownAfter(g, "later", [a], sums), was as Parameters<typeof grownFile>[0]));
    expect(inTurn([foe, car, card])).toBe(inTurn([card, foe, car]));
  });
});

describe("a foe's row in foes.json, as its pictures change", () => {
  it("loses all that was measured on another's picture, and goes on as it did", () => {
    expect(rowAfter({ gait: "wheels", rig: "model", drawn: { hit: 1.2 }, level: { hit: 9 }, wheels: { idle: [[1, 2, 3]] } }, "machine", true, [])).toEqual({ gait: "wheels" });
    expect(rowAfter({ gait: "hooves", rig: "engine", rails: true }, "train", true, [])).toEqual({ gait: "wheels", rails: true });
    // What it strikes with is its own and not its picture's. Regression (2026-12-23): the Hangman's steam and the Hook Car's hook would have become bolts.
    expect(rowAfter({ gait: "wheels", burst: true, foot: 0.5, rails: true, rig: "engine", throws: "steam" }, "train", true, [])).toEqual({ gait: "wheels", rails: true, throws: "steam" });
    // Its pictures were turned round as they were taken in, and the new ones are too.
    expect(rowAfter({ gait: "trolley", round: true, drawn: { hit: 1.1 } }, "imp", true, [])).toEqual({ gait: "trolley", round: true });
  });

  it("keeps what the hand said of the poses that were not painted again", () => {
    const row = { gait: "trolley", drawn: { attack: 1.1, hit: 1.2 }, level: { hit: 9 } };
    expect(rowAfter(row, "imp", false, ["hit"])).toEqual({ gait: "trolley", drawn: { attack: 1.1 } });
    expect(rowAfter(row, "imp", false, ["idle"])).toEqual({ gait: "trolley" });
    expect(rowAfter(undefined, "train", true, [])).toEqual({ gait: "wheels", rails: true });
    // The way it strikes was seen in the picture of its blow.
    expect(rowAfter({ gait: "legs", strikes: "right" }, "imp", false, ["hit"])).toEqual({ gait: "legs", strikes: "right" });
    expect(rowAfter({ gait: "legs", strikes: "right" }, "imp", false, ["attack"])).toEqual({ gait: "legs" });
    // So were the star in it and what was cut out of it.
    expect(rowAfter({ gait: "legs", burst: true, star: true, cut: { attack: [[[0, 0], [9, 0], [9, 9]]] } }, "imp", false, ["attack"])).toEqual({ gait: "legs" });
    // And the hat outlined in the picture of its rest.
    const hatted = { gait: "trolley", hat: { box: [0, 0, 9, 9], cut: [[0, 0], [9, 0], [9, 9]], under: [] } };
    expect(rowAfter(hatted, "devil", false, ["hit"])).toEqual(hatted);
    expect(rowAfter(hatted, "devil", false, ["idle"])).toEqual({ gait: "trolley" });
    expect(rowAfter(hatted, "devil", true, [])).toEqual({ gait: "trolley" });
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

  it("is drawn for every foe in every pose", async () => {
    vi.stubGlobal("Image", class { width = 4096; height = 4096; onload: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } });
    const gear = makeGear();
    await Promise.resolve();
    for (const id of POSED.keys()) {
      const gait = gaitOf(id);
      if (id.startsWith("car_") || (gait !== "trolley" && gait !== "wheels")) continue;
      const foeArt = ART.foe(id);
      const { w, h } = SIZES[`char.${id}.idle`]!;
      const going = { moving: true, clock: 0, dt: 0, way: 0, scale: 1, pace: 1, rush: 0, stride: 0, standing: [{ id: "e1", art: foeArt, x: 0, y: 0, w: 300, h: 230, turn: 0 }] } as unknown as Going;
      for (const pose of ["idle", "attack", "hit"]) {
        const layer = new Container();
        gear.dress("e1", { art: foeArt, pose, w, h }, layer, going, false, { x: 0, y: 0, feet: w / 2 });
        const walk = (c: Container): void => {
          if (c instanceof Sprite) expect(Number.isFinite(c.getGlobalTransform().tx + c.getGlobalTransform().a), `${id} ${pose}`).toBe(true);
          c.children.forEach((x) => walk(x as Container));
        };
        walk(layer);
        walk(gear.back);
      }
    }
  });
});

// Regression (a stranger's look, 2026-12-24): Headbutt, Trip Hammer and Buckshot struck at their front, and what they threw
// came out from under their wagon: they had no row.
it("a shot leaves every carriage that hits from inside its picture at work", () => {
  const strikes = (Object.keys(KINDS) as (keyof typeof KINDS)[]).filter((id) => paintedAtWork(id) && flatActs(KINDS[id].coupled[0]).some((a) => a.do === "hit"));
  expect(strikes.filter((id) => MOUTHS[id] === undefined)).toEqual([]);
  for (const [id, [x, up]] of Object.entries(MOUTHS)) {
    expect(flatActs(KINDS[id as keyof typeof KINDS].coupled[0]).some((a) => a.do === "hit"), id).toBe(true);
    const at = SIZES[`char.car_${id}.attack`]!, rest = SIZES[`char.car_${id}.idle`]!;
    const wheels = STANDS.wheels[`car_${id}`]!["attack"] as readonly (readonly number[])[];
    const px = (wheels[0]![0]! + wheels.at(-1)![0]!) / 2 + x * (rest.box[2] - rest.box[0]), py = at.box[3] - up * (rest.box[3] - rest.box[1]);
    expect(px >= at.box[0] && px <= at.box[2] && py >= at.box[1] && py <= at.box[3], `${id} ${px} ${py}`).toBe(true);
  }
});
