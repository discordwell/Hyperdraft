// The tally of a Work (2026-12-22, the foes' rule 11): what each card laid and each thing that stands took from the foes,
// their health and the Guard it struck off. The King, the Shield-bearer and the Lamp-thief read it (course/tally.ts).

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { changeStacks } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import type { Foe } from "../mechanics/course/foes/foe.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { harmOf, rightOverLeft } from "../mechanics/course/tally.ts";
import type { Tallied } from "../mechanics/types.ts";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { read } from "./helpers/course-fixture.ts";
import { foeFight, press } from "./helpers/foe-fight.ts";

const table = FOES as Record<string, Foe>;
const was = table["hod"];
let tally: readonly Tallied[] = [];
beforeAll(() => void (table["hod"] = { counted: (_x, done) => void (tally = done.tally) } as Foe));
beforeEach(() => void (tally = []));
afterAll(() => void (was === undefined ? delete table["hod"] : (table["hod"] = was)));

/** The Work of `row` against two hod-carriers; the harm of the row's thing `i`, to one of them or both. */
function worked(row: Row, before?: Parameters<typeof foeFight>[2]) {
  const f: FoeFight = foeFight([{ key: "hod" }, { key: "hod" }], row, before);
  const after = press(f).next;
  return { f, after, harm: (i: number, foe?: number) => harmOf(tally, f.uids[i] as number, foe === undefined ? undefined : f.foes[foe]) };
}

describe("the tally of a Work", () => {
  it("counts the health a card took and the Guard it struck off, and nothing past the foe's last health", () => {
    expect(worked(["pick"], { before: (es) => void (es.enc.enemies[0]!.block = 3) }).harm(0)).toBe(5);
    expect(tally.map((h) => [h.guard, h.health])).toEqual([[3, 2]]);
    const weak = worked(["pick", "pick"], { before: (es) => void (es.enc.enemies[0]!.hp = 7) });
    expect([weak.harm(0), weak.harm(1)]).toEqual([5, 2]);
  });

  it("counts the Guard Break Guard takes off, with its hit", () => {
    const x = worked(["breakguard"], { before: (es) => void (es.enc.enemies[0]!.block = 30) });
    expect(tally.reduce((n, h) => n + h.guard, 0)).toBe(30);
    expect(x.harm(0)).toBeGreaterThan(30);
  });

  it("keeps each foe's part of it", () => {
    const x = worked(["hail"]);
    expect([x.harm(0, 0) > 0, x.harm(0, 0) === x.harm(0, 1), x.harm(0)]).toEqual([true, true, 2 * x.harm(0, 0)]);
  });

  it("gives what Cracks do to the card that laid them, a point of health each and nothing past the foe's last, and to none what lay there before", () => {
    // Feather and Plug lays Cracks and then doubles them.
    const x = worked(["pick", "featherplug"]);
    const laid = Number((read(x.after, game).enc.enemies[0]!.statuses as Readonly<Record<string, number>>)[CRACKS]);
    expect([laid > 0, x.harm(1, 0), tally.at(-1)!.block]).toEqual([true, laid, 1]);
    expect(worked(["featherplug"], { before: (es) => void (es.enc.enemies[0]!.hp = 1) }).harm(0, 0)).toBe(1);
    const own = worked(["split"]).harm(0) / 2;
    const split = worked(["split"], { before: (es) => es.enc.enemies.forEach((e) => changeStacks(es, { unit: "enemy", uid: e.uid }, CRACKS, 9)) });
    // It lays its own on the front foe, then makes every foe's take their health at once.
    expect([split.harm(0, 0), split.harm(0, 1)]).toEqual([2 * own + 9, 9]);
    const plain = worked(["pick"]).harm(0);
    expect(worked(["pick"], { before: (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 9) }).harm(0)).toBe(plain);
  });

  it("holds what stands in its own block, for what it does in another card's fire", () => {
    const { f, harm } = worked([{ stands: "lode" }, null, null, null, "pick"]);
    expect(harm(0)).toBeGreaterThan(0);
    expect(new Set(tally.filter((h) => h.card === f.uids[0]).map((h) => h.block))).toEqual(new Set([0]));
  });
});

describe("which half did more", () => {
  const hit = (block: number, width: number, health: number): Tallied => ({ foe: 1, card: 1, block, width, health, guard: 0 });

  it("is the harm of the right half's blocks over the left's, a wide card's shared evenly between its blocks", () => {
    expect(rightOverLeft([hit(0, 1, 5), hit(3, 1, 8)], 6)).toBe(3);
    expect(rightOverLeft([hit(2, 2, 10)], 6)).toBe(0);
    expect(rightOverLeft([hit(1, 3, 9)], 6)).toBe(-3);
  });

  it("leaves out the middle block of an odd course, and what has no block", () => {
    expect(rightOverLeft([hit(2, 1, 20), hit(-1, 1, 20), hit(-2, 1, 20)], 5)).toBe(0);
    expect(rightOverLeft([hit(1, 2, 10)], 5)).toBe(-5);
  });
});
