// What a game marks to go with a figure that steps out of its place to strike (page.ts `ATTR.stepsWith`). Regression (the
// beast game, 2026-12-24): a boss went across the room for his blow, and the sign that said it stayed over an empty floor.

import { describe, expect, it } from "vitest";
import type { Away } from "../../src/game.ts";
import { attrIs } from "../../src/page.ts";
import { carryParts } from "../../src/ui/presence.ts";
import { FOES, goes, play } from "./acts-fixture.ts";
import type { Cast } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const CAST: readonly Cast[] = [{ id: "foe", art: "blob", x: 1100 }, { id: "other", art: "blob", x: 1300 }];

describe("one who steps out to strike", () => {
  it("is told as far from its place as it is drawn, there and home again, and nobody else is", () => {
    const m = mount(CAST), d = m.driver.director;
    m.run(3000);
    expect(d.away(m.now()).size).toBe(0);
    m.play(act("foe", "hero", { amount: 5 }));
    const out: number[] = [];
    for (let t = 0; t < 4000; t += 16) {
      m.run(16);
      const away = d.away(m.now()), r = d.rigs.get("foe")!, x = r.slot.at(m.now()) + r.side * r.lunge.at(m.now()) - r.slot.final();
      expect(away.has("other")).toBe(false);
      if (Math.abs(x) < 0.5) expect(away.has("foe")).toBe(false);
      else expect(away.get("foe")).toEqual({ x: expect.closeTo(x, 9), y: 0, left: 1, steps: true });
      expect(d.present(m.now()), "the rest of its parts wait where it comes home to").toContain("foe");
      out.push(x);
    }
    expect(Math.min(...out), "it went to him").toBeLessThan(-300);
    expect(d.away(m.now()).size, "and is home").toBe(0);
  });

  it("is told so too where a move of its own takes it there, for as long as that move has it out", () => {
    const m = mount(FOES, { env: { plays: goes } }), d = m.driver.director;
    m.run(3000);
    const moved = (who: string): number => (who === "hero" ? 240 : 7);
    expect(d.away(m.now(), moved).size, "a sway in its place is no step").toBe(0);
    m.play(play(["e1"]));
    const seen = new Set<number>();
    for (let t = 0; t < 4000; t += 16) {
      m.run(16);
      const away = d.away(m.now(), moved);
      expect([...away.keys()].filter((who) => who !== "hero")).toEqual([]);
      seen.add(Math.round(away.get("hero")?.x ?? 0));
    }
    expect([...seen]).toContain(240);
    expect(d.away(m.now(), moved).size).toBe(0);
  });
});

describe("the page's parts", () => {
  const part = (attrs: Readonly<Record<string, string>>) => ({ attrs, style: { translate: "" }, offsetWidth: 0, parentElement: null, closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) });
  const sign = part({ "data-steps-with": "foe" }), plate = part({ "data-plate-of": "foe" }), others = part({ "data-steps-with": "other" });
  const page = { querySelectorAll: (of: string) => [sign, plate, others].filter((p) => Object.entries(p.attrs).some(([k, v]) => of.split(",").includes(attrIs(k, v)))) } as unknown as ParentNode;
  const carry = (away: readonly (readonly [string, Away])[]): readonly string[] => {
    carryParts(new Map(away), page);
    return [sign, plate, others].map((p) => p.style.translate);
  };

  it("go with it across where they are marked so, and are back in their place as it is home", () => {
    expect(carry([["foe", { x: -120, y: 0, left: 1, steps: true }]])).toEqual(["-120px", "", ""]);
    expect(carry([["foe", { x: -340, y: 0, left: 1, steps: true }]])).toEqual(["-340px", "", ""]);
    expect(carry([])).toEqual(["", "", ""]);
  });

  it("go to a new place as they did: its plate and its sign, and nothing for the step alone", () => {
    expect(carry([["foe", { x: 80, y: 10, left: 1 }]])).toEqual(["", "80px 10px", ""]);
    expect(carry([])).toEqual(["", "", ""]);
  });
});
