// Hands that hold hands (the owner, 2026-12-27: "some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!").
import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { lasts } from "../client/fight/crack-time.ts";
import { rests } from "../content/parts/found.ts";
import { layGrown } from "../rules/stock.ts";
import { allowed, ask, board, end, events, press } from "./board.ts";
import { quick } from "./quick.ts";

const POST = { hull: 400, pull: 99 }, CHAIN = ["fingerLadder", "graspReflex", "tugOfWar", "trapeze", "armInArm", "crackTheWhip", "mother", "hatStand", "somebodysAnchor"];
// Both could act for as long as the chain lasted: five times in one turn, seen in a last battle (2026-12-27).
test("Trapeze and Crack the Whip act once a turn, also when an order has them act again, and nobody lets go", () => {
  for (const card of ["trapeze", "crackTheWhip"]) {
    const s = press(board({ hand: ["palm", card, "palm", "palm", "oneWithButtons"], foes: [POST, POST], deck: ["palm"] }), "grab:a0:f1", "grab:a1:a0", "grab:a2:a1", "grab:a3:a2", "use:a1:f2"), again = press(s, "grab:a4:a1");
    expect([allowed(s, "use:a1:f1"), allowed(again, "use:a1:f1"), s.arms.filter((a) => a.on !== null).length, ask(s).holders("f2").length, allowed(end(s), "use:a1:f1")], card).toEqual([false, false, 4, 1, true]);
  }
});
// Of 96 runs that wanted such a deck 62 ended without one part for it: two of the four there were lay nowhere, and nothing brought the others (2026-12-27).
test("whoever has begun a chain meets the rest of it about twice as often, and it can all be found", () => {
  expect([CHAIN.filter((id) => !book.goesWith({ parts: [], people: ["achille", "achille"] }).parts.includes(id)), CHAIN.filter(rests)]).toEqual([[], []]);
  const met = (people: readonly string[]): number => { let n = 0; for (let seed = 1; seed <= 400; seed++) { const s = { ...quick.newRun({ seed, difficulty: "hard" }), people: people.map((id) => ({ id, counts: {} })) }; n += layGrown(book, s).filter((c) => CHAIN.includes(c.id)).length; } return n; };
  const more = met(["achille"]) / met([]);
  expect(more).toBeGreaterThan(1.4); expect(more).toBeLessThan(2.2);
});
// "About a second and a half for ten hands, never more than two for twenty" (the lead, 2026-12-27), and what is counted up on the way is what hits.
test("a crack runs up the chain in its time, from the hand on the ship to the last one, and its sum is the hit", () => {
  const s = press(board({ hand: ["palm", "crackTheWhip+own", "palm", "palm"], foes: [POST, POST] }), "grab:a0:f1", "grab:a1:a0", "grab:a2:a1", "grab:a3:a2"), all = events(s, "use:a1:f2") as readonly { t: string; n?: number; hands?: readonly (readonly [string, number])[] }[], crack = all.find((e) => e.t === "crack")!;
  expect(crack.hands?.map(([id]) => id)).toEqual(["a0", "a1", "a2", "a3"]);
  expect([crack.hands?.reduce((n, [, x]) => n + x, 0), all.find((e) => e.t === "hurt")?.n]).toEqual([crack.n, crack.n]);
  expect(lasts(10)).toBeGreaterThan(1200); expect(lasts(10)).toBeLessThan(1600); expect(lasts(40)).toBeLessThanOrEqual(1800);
});
