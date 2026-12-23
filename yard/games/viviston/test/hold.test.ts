// Where the things stand that she holds after a fight.

import { expect, it } from "vitest";
import { layOf } from "../client/hold-lay.ts";
import { layOf as inTheNewLook } from "../look/hold-lay.ts";

it.each([["as it is", layOf], ["in the new look", inTheNewLook]] as const)("%s, each thing of the wreck that is up has a hand of its own, and whatever waits is in another, with five arms", (_, layOf) => {
  const parts = ["a", "b", "c"].map((id) => ({ id, level: 0, way: null })) as never;
  for (const [form, size] of [["desk", { w: 1665, h: 900 }], ["phone", { w: 844, h: 390 }]] as const) for (const waits of [[], [1], [1, 2], [1, 2, 3]]) {
    const { up, waiting } = layOf({ form, size }, Array.from({ length: 4 }, () => ({ foe: "picket", parts })), 0, waits, 5);
    const arms = up.map((t) => t.arm);
    expect(new Set(arms).size).toBe(4);
    expect(arms).toEqual([...arms].sort());
    expect(waiting).toHaveLength(waits.length);
    for (const t of waiting) expect(arms).not.toContain(t.arm);
    for (const t of [...up, ...waiting]) { expect(t.all.x - t.all.w / 2).toBeGreaterThanOrEqual(0); expect(t.all.x + t.all.w / 2).toBeLessThanOrEqual(size.w); expect(t.all.y + t.all.h / 2).toBeLessThanOrEqual(size.h); }
  }
});
