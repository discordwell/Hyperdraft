// The hints of the wiki (wiki/hints.ts) stay true: every foe has its line, and a number in it is one of that foe's own.
// From yard/: node_modules/.bin/vitest run --config vitest.config.ts games/mothlight/test/hints.test.ts

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import type { Trait } from "../mechanics/foes.ts";
import { AGAINST, HOW, WAYS, WRONG } from "../wiki/hints.ts";

const foes = Object.values(game.content.enemies), byId = game.content.enemies as Readonly<Record<string, (typeof foes)[number]>>;
const traits = (id: string): readonly Trait[] => (byId[id]!.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);
/** The numbers a foe's rules name, and those of what it comes back as. */
const own = (id: string): number[] => traits(id).flatMap((t) => [...numbers(JSON.stringify({ ...t, then: undefined, says: undefined }).replace(/moth_\d/g, "")), ...(t.is === "returns" ? t.then.flatMap((r) => ("held" in r ? [...r.held, ...r.spent] : r)).flatMap((x) => own(x)) : [])]);

describe("the wiki's hints", () => {
  it("have a line for every foe and for nobody else", () => {
    expect(Object.keys(AGAINST).map((k) => `moth_${k}`).sort()).toEqual(foes.map((f) => String(f.id)).sort());
  });

  it("name no number that is not the foe's own", () => {
    const wrong = Object.entries(AGAINST).flatMap(([k, says]) => numbers(says).filter((n) => n > 1 && !own(`moth_${k}`).includes(n)).map((n) => `${k}: ${n}`));
    expect(wrong).toEqual([]);
  });

  it("build a plan on cards a run can find", () => {
    for (const w of WAYS) for (const c of w.cards) expect(game.content.cards[c], `${w.name}: ${c}`).toBeDefined();
  });

  it("are few enough to read", () => {
    expect(WAYS.length).toBeLessThanOrEqual(5);
    expect(WRONG).toHaveLength(10);
    for (const says of [...HOW, ...WRONG, ...Object.values(AGAINST)]) expect(says.length, says).toBeLessThan(260);
  });
});
