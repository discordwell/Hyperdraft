// The squares beside a sign are what then weighs on the piano: a sign that promised a weight which never came would be a number that is not true.

import { expect, test } from "vitest";
import { add, loadOf, plan, turnOver, type Fight, type Shown } from "../fight/beam.ts";
import { KINDS } from "../fight/foes.ts";
import { meansOf, willOf } from "../fight/means.ts";
import { landing } from "./landing.ts";

/** What weighs on both ends when the turn ends, as the board is told it. */
const weighs = (f: Fight): number => {
  const log: Shown[] = [];
  turnOver(structuredClone(f), log);
  for (const { ev } of log) if (ev?.t === "weigh") return ev.heavy[0] + ev.heavy[1];
  throw new Error("nothing was weighed");
};
const now = (f: Fight): number => { const [a, b] = loadOf(f); return a + b; };

test("the squares beside each one's sign are the weight that comes when the turn ends", () => {
  for (const id of Object.keys(KINDS).filter((k) => KINDS[k]!.thing !== true && k !== "lift")) for (const place of [-1, 1]) for (let turn = 1; turn < 6; turn++) for (const h of [[5, 5], [6, 3], [3, 6]] as const) {
    const f = landing(h, []);
    // Somebody else is there, on the floor at the other end, so that those who stay on the floor do.
    const w = add(f, id, 0), other = add(f, "aunt", 1);
    w.place = place, w.n = turn;
    plan(f);
    other.plan = null;
    // Whoever goes along the lid brings no weight: he takes it from one end to the other, and over the middle it is on neither.
    if (w.plan?.do === "walk" || w.plan?.do === "run") { expect(meansOf(f, w.uid)?.weight).toBe(0); continue; }
    expect([id, place, turn, h, now(f) + (meansOf(f, w.uid)?.weight ?? 0)]).toEqual([id, place, turn, h, weighs(f)]);
  }
});

test("one who has settled has no sign, and says so", () => {
  const f = landing([5, 5], []), w = add(f, "sitter", 0);
  Object.assign(w, { place: 3, weight: KINDS["sitter"]!.weight + 2 });
  plan(f);
  expect(meansOf(f, w.uid)).toBeNull();
  expect(willOf(f, w.uid)).toBe("Sits, and is as heavy as he gets.");
});
