// The split of the machine's slots among jobs (shares.ts): never more than the slots, the least of each job in the
// order the jobs asked, the rest split evenly, and every slot used while anyone wants it.

import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { shares } from "../src/shares.ts";
import type { Claim } from "../src/shares.ts";

const claim = (id: string, want: number, min: number, since: number, held = 0): Claim => ({ id, want, min, held, since });
const targets = (cs: readonly Claim[], slots: number): Record<string, number> => Object.fromEntries([...shares(cs, slots)].map(([id, s]) => [id, s.target]));

describe("shares", () => {
  it("splits evenly between two jobs that each ask for the whole machine", () => {
    expect(targets([claim("a", 8, 1, 1), claim("b", 8, 1, 2)], 8)).toEqual({ a: 4, b: 4 });
    expect(targets([claim("a", 8, 1, 1), claim("b", 8, 1, 2), claim("c", 8, 1, 3)], 8)).toEqual({ a: 3, b: 3, c: 2 });
  });

  it("lets a loop in beside a lab pass that holds every slot: the pass falls to its least", () => {
    expect(targets([claim("lab", 8, 1, 1, 8), claim("loop", 7, 7, 2)], 8)).toEqual({ lab: 1, loop: 7 });
  });

  it("gives the least in the order the jobs asked, so a later job never pushes an earlier one below its least", () => {
    const s = shares([claim("late", 8, 8, 5), claim("early", 3, 3, 1)], 8);
    expect(s.get("early")).toEqual({ target: 3, first: 3 });
    expect(s.get("late")).toEqual({ target: 5, first: 5 });
  });

  it("gives a job nothing while the older jobs' least fills the machine", () => {
    expect(targets([claim("a", 4, 4, 1), claim("b", 4, 4, 2), claim("c", 2, 1, 3)], 8)).toEqual({ a: 4, b: 4, c: 0 });
  });

  it("clamps a job that asks for more than the machine", () => {
    expect(targets([claim("a", 16, 16, 1)], 8)).toEqual({ a: 8 });
  });

  it("never hands out more than the slots, uses every slot someone wants, and never gives a job more than it wants", () => {
    const arb = fc.record({
      slots: fc.integer({ min: 1, max: 12 }),
      claims: fc.array(fc.record({ want: fc.integer({ min: 0, max: 16 }), min: fc.integer({ min: 1, max: 16 }), since: fc.integer({ min: 0, max: 20 }) }), { maxLength: 8 }),
    });
    fc.assert(
      fc.property(arb, ({ slots, claims }) => {
        const cs = claims.map((c, i) => claim(`j${i}`, c.want, c.min, c.since));
        const s = shares(cs, slots);
        const total = [...s.values()].reduce((a, x) => a + x.target, 0);
        const wanted = cs.reduce((a, c) => a + Math.min(c.want, slots), 0);
        expect(total).toBeLessThanOrEqual(slots);
        expect(total).toBe(Math.min(slots, wanted));
        for (const c of cs) {
          const x = s.get(c.id)!;
          expect(x.first).toBeLessThanOrEqual(x.target);
          expect(x.target).toBeLessThanOrEqual(Math.min(c.want, slots));
        }
      }),
    );
  });
});
