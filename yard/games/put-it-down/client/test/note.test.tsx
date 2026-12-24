// The note of the man underneath on the red door of every landing: it hangs as long as anybody is there who has read it, and no number ever comes over it.

import { expect, test } from "vitest";
import { noteAt } from "../../fight/landings.ts";
import { engine } from "../engine.ts";
import { FightPage } from "../fight.tsx";
import { drawn } from "./drawn.tsx";

const begun = (group: string) => ((s) => { const r = engine.step(s, engine.legal(engine.observe(s))[0]!.key); if (!r.ok) throw new Error(r.reason); return r.state; })(engine.starts![group]!(1));
const page = (group: string, size: { readonly w: number; readonly h: number }): string => drawn(size, size.w < 1000 ? "phone" : "desk", (props) => <FightPage {...props} />, {}, begun(group));

test("it hangs in every fight, at the lift too, on a desk and on a phone", () => {
  for (const group of ["lunch", "shore", "night", "lift", "step"]) for (const size of [{ w: 1440, h: 800 }, { w: 844, h: 390 }]) expect([group, size.w, page(group, size).includes('data-note="hangs"')]).toEqual([group, size.w, true]);
});

test("it is not seen while somebody stands before the door whose number would lie over it", () => {
  const desk = { floor: 428, wide: 1440, under: 104, q: 1 }, all = (stand: number, at = desk) => noteAt({ ...at, stand }, 0.79).seen;
  expect([all(0), all(1), all(2)]).toEqual([true, false, false]);
  // On a high page there is room for both.
  expect(all(1, { ...desk, floor: 700 })).toBe(true);
});
