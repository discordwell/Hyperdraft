// The squares beside a sign are what then weighs on the piano: a sign that promised a weight which never came would be a number that is not true.

import { expect, test } from "vitest";
import { add, loadOf, plan, turnOver, type Fight, type Shown } from "../fight/beam.ts";
import { KINDS } from "../fight/foes.ts";
import { meansOf, willOf } from "../fight/means.ts";
import { act, landing } from "./landing.ts";

/** What weighs on both ends when the turn ends, as the board is told it. */
const weighs = (f: Fight): number => {
  const log: Shown[] = [];
  turnOver(structuredClone(f), log);
  for (const { ev } of log) if (ev?.t === "weigh") return ev.heavy[0] + ev.heavy[1];
  throw new Error("nothing was weighed");
};
const now = (f: Fight): number => { const [a, b] = loadOf(f); return a + b; };

test("the squares beside each one's sign are the weight that comes when the turn ends", () => {
  for (const id of Object.keys(KINDS).filter((k) => KINDS[k]!.thing !== true && KINDS[k]!.way !== "lift")) for (const place of [-1, 1]) for (let turn = 1; turn < 6; turn++) {
    const f = landing([7, 7], []);
    // Somebody else is there, on the floor at the other end, so that those who stay on the floor do.
    const w = add(f, id, 0), other = add(f, "aunt", 1);
    w.place = place, w.n = turn;
    plan(f);
    other.plan = null;
    // Whoever goes along the lid brings no weight: he takes it from one end to the other, and over the middle it is on neither.
    if (w.plan?.do === "walk" || w.plan?.do === "run") { expect(meansOf(f, w.uid)?.weight).toBe(0); continue; }
    // What the aunt brings besides herself is told, and has no square: it comes on at the other end.
    expect([id, place, turn, now(f) + (meansOf(f, w.uid)?.weight ?? 0) + (id === "aunt" && place < 0 ? KINDS["crate"]!.weight : 0)]).toEqual([id, place, turn, weighs(f)]);
  }
});

test("one who has settled has no sign, and says so", () => {
  const f = landing([7, 7], []), w = add(f, "sitter", 0);
  Object.assign(w, { place: 3, weight: KINDS["sitter"]!.weight + 2 });
  plan(f);
  expect(meansOf(f, w.uid)).toBeNull();
  expect(willOf(f, w.uid)).toBe("Sits, and is as heavy as he gets.");
});

test("two who mean to do different things never wear the same sign", () => {
  const signs = new Map<string, string>();
  for (const id of Object.keys(KINDS).filter((k) => KINDS[k]!.thing !== true && KINDS[k]!.way !== "lift")) for (let n = 1; n < 6; n++) {
    const f = landing([7, 7], []), w = add(f, id, 0), other = add(f, "aunt", 1);
    w.place = 1, w.n = n, other.place = 6;
    plan(f);
    const means = meansOf(f, w.uid);
    if (means === null) continue;
    // How heavy it makes an end, and on which side of it he stands, is no other deed.
    const says = willOf(f, w.uid);
    expect([means.glyph, signs.get(means.glyph) ?? says]).toEqual([means.glyph, says]);
    signs.set(means.glyph, says);
  }
  expect(signs.size).toBeGreaterThan(6);
});

test("whoever fell says at which end he gets on again", () => {
  const back = (id: string): unknown => { const f = act(landing([7, 7], [[id, 7, 90]]), "lift:1=3"), m = meansOf(f, "w1"); return [f.who[0]!.side, m?.glyph, m?.back]; };
  // The sign points to her end as it is painted, and to his where it is turned round.
  expect([back("sitter"), back("boy")]).toEqual([[1, "geton", true], [1, "runs", true]]);
});
