// Hands that hold hands (the owner, 2026-12-27: "some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!").
import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { hang, type Laid } from "../client/fight/chain-lay.ts";
import { lasts } from "../client/fight/crack-time.ts";
import { rests } from "../content/parts/found.ts";
import { allowed, ask, board, end, events, press } from "./board.ts";

const POST = { hull: 400, pull: 99 }, CHAIN = ["fingerLadder", "graspReflex", "tugOfWar", "trapeze", "armInArm", "crackTheWhip", "mother", "hatStand", "somebodysAnchor"];
// Both could act for as long as the chain lasted: five times in one turn, seen in a last battle (2026-12-27).
test("Trapeze and Crack the Whip act once a turn, also when an order has them act again, and nobody lets go", () => {
  for (const card of ["trapeze", "crackTheWhip"]) {
    const s = press(board({ hand: ["palm", card, "palm", "palm", "oneWithButtons"], foes: [POST, POST], deck: ["palm"] }), "grab:a0:f1", "grab:a1:a0", "grab:a2:a1", "grab:a3:a2", "use:a1:f2"), again = press(s, "grab:a4:a1");
    expect([allowed(s, "use:a1:f1"), allowed(again, "use:a1:f1"), s.arms.filter((a) => a.on !== null).length, ask(s).holders("f2").length, allowed(end(s), "use:a1:f1")], card).toEqual([false, false, 4, 1, true]);
  }
});
// Of 96 runs that wanted such a deck 62 ended without one part for it: two of the four there were lay nowhere, and nothing brought the others. And whoever wants none of it meets the game as it was: "I definitely
// don't want it to be something that if you don't use then the final boss is just a huge PITA" (the owner, 2026-12-27).
test("parts that do nothing without others of their kind come together as often as one other part until she has one; what she took last is answered at once, and all of a chain can be found", () => {
  const others = ["coldHands", "nip", "fatLip", "bagOfBolts", "goodSilver", "pouch", "dogLead", "boa"], none = book.goesWith({ parts: others, people: [] }), one = book.goesWith({ parts: [...others, "tugOfWar"], people: [], lately: [{ part: "tugOfWar" }] });
  const rare = Object.keys(none.waits), all = (waits: Readonly<Record<string, number>>): number => rare.reduce((sum, id) => sum + (waits[id] ?? 1), 0);
  expect([rare.filter((id) => !CHAIN.includes(id)), ["graspReflex", "tugOfWar", "trapeze", "armInArm", "crackTheWhip"].filter((id) => !rare.includes(id)), all(none.waits).toFixed(2), all(one.waits).toFixed(2)]).toEqual([[], [], "1.00", "3.00"]);
  expect([CHAIN.filter((id) => !one.parts.includes(id)), CHAIN.filter(rests)]).toEqual([[], []]);
});
// "About a second and a half for ten hands, never more than two for twenty" (the lead, 2026-12-27), and what is counted up on the way is what hits.
test("a crack runs up the chain in its time, from the hand on the ship to the last one, and its sum is the hit", () => {
  const s = press(board({ hand: ["palm", "crackTheWhip+own", "palm", "palm"], foes: [POST, POST] }), "grab:a0:f1", "grab:a1:a0", "grab:a2:a1", "grab:a3:a2"), all = events(s, "use:a1:f2") as readonly { t: string; n?: number; hands?: readonly (readonly [string, number])[] }[], crack = all.find((e) => e.t === "crack")!;
  expect(crack.hands?.map(([id]) => id)).toEqual(["a0", "a1", "a2", "a3"]);
  expect([crack.hands?.reduce((n, [, x]) => n + x, 0), all.find((e) => e.t === "hurt")?.n]).toEqual([crack.n, crack.n]);
  expect(lasts(10)).toBeGreaterThan(1200); expect(lasts(10)).toBeLessThan(1600); expect(lasts(40)).toBeLessThanOrEqual(1800);
});
// "Each hand holds the wrist of the one before it ... it hangs in an open curve through the free sky" (the lead, 2026-12-27).
test("a chain hangs as one string: each hand at the wrist of the one before it, none on another, none on a ship or off the page, and those that are there stay as the next one joins", () => {
  const air = { w: 1500, top: 54, low: 811, marks: [{ x: 280, y: 170, r: 90 }], ways: [], boxes: [], bays: [430, 990] as const, her: (x: number) => (x < 205 || x > 1280 ? null : ([385, 590] as const)), home: () => ({ x: 420, y: 385 }) }, first = { id: "a0", x: 280, y: 280, size: 13, way: Math.PI / 2 };
  const links = Array.from({ length: 21 }, (_, i) => ({ id: `a${i + 1}`, on: `a${i}`, size: 13 })); let had: Laid | null = null;
  for (let n = 1; n <= 21; n++) {
    const it: Laid = hang(links.slice(0, n), first, air, had), all = links.slice(0, n).map((l) => it.at.get(l.id)!), size = 13 * it.k;
    for (const [i, q] of all.entries()) {
      const x = first.x + q.x, y = first.y + q.y, on = all[i - 1]; expect([x > 0, x < 1500, y > 54, y < 811, Math.hypot(x - 280, y - 170) > 90]).toEqual([true, true, true, true, true]);
      if (on !== undefined) expect(Math.abs(Math.hypot(q.x - on.x, q.y - on.y) / size - 3.8)).toBeLessThan(0.5);
      for (const o of all.slice(0, Math.max(0, i - 1))) expect(Math.hypot(q.x - o.x, q.y - o.y)).toBeGreaterThan(3 * size);
    }
    had = it;
  }
  expect(had!.k).toBeGreaterThan(0.8);
});
