// A fight's start (the X5 check, 2026-12-08: the hero appeared a frame after the backdrop with no entry, and a foe's
// plate stood over an empty spot until its figure walked in, because the stage told the page nothing): on the page,
// each fighter of the first scene walks in from its side, the hero from the left, and the stage tells who stands in
// their place once each has come in, and from then on whatever it does. At motion off, and on a frozen page, every
// figure stands there at once.

import { describe, expect, it } from "vitest";
import { Director } from "../../src/stage/director.ts";
import { HERO, scene, tableEnv } from "./fixture.ts";

const fight = () => scene([{ id: "e1" }, { id: "e2" }]);

function staged(o: { readonly reduced?: boolean } = {}): Director {
  const d = new Director(tableEnv());
  d.enters = true;
  d.reduced = o.reduced ?? false;
  d.place(fight(), 0);
  return d;
}

/** Where a figure is drawn at `t`: its place along the floor. */
const xAt = (d: Director, who: string, t: number): number => d.rigs.get(who)!.slot.at(t);

describe("a fight's start on the stage", () => {
  it("walks each fighter in from its side, the hero from the left, and none is present until it stands in its place", () => {
    const d = staged();
    expect(d.present(0)).toEqual([]);
    expect(xAt(d, "hero", 0)).toBeLessThan(0);
    expect(xAt(d, "e1", 0)).toBeGreaterThan(1440);
    let t = 0;
    const seen: string[][] = [];
    for (; t < 5000 && d.present(t).length < 3; t += 16) {
      const p = d.present(t);
      if (seen.at(-1)?.join() !== p.join()) seen.push(p);
      // A figure counted present stands where the scene stands it.
      for (const who of p) expect(Math.abs(xAt(d, who, t) - d.rigs.get(who)!.slot.final())).toBeLessThan(0.5);
    }
    expect(d.present(t)).toEqual(["e1", "e2", "hero"]);
    expect(xAt(d, "hero", t)).toBe(HERO.x);
  });

  it("keeps a figure present once it stood in its place, through a walk to a new one, and drops it once it is gone", () => {
    const d = staged();
    for (let t = 0; t < 5000; t += 16) d.present(t);
    expect(d.present(5000)).toEqual(["e1", "e2", "hero"]);
    d.place(scene([{ id: "e1", x: 1100 }]), 5000);
    expect(d.present(5100)).toContain("e1");
    for (let t = 5100; t < 9000; t += 16) {
      d.prune(t);
      d.present(t);
    }
    expect(d.present(9000)).not.toContain("e2");
  });

  it("at motion off stands every figure there at once", () => {
    const d = staged({ reduced: true });
    expect(d.present(0)).toEqual(["e1", "e2", "hero"]);
  });

  it("goes on walking a figure in when its own arrival lands mid-walk, never sending it back to the edge", () => {
    const d = staged();
    const mid = xAt(d, "e1", 300);
    d.arrive("e1", "right", 300);
    expect(xAt(d, "e1", 316)).toBeLessThanOrEqual(mid);
  });
});
