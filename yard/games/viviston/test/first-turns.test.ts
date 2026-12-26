// What somebody who has never played met in their first turns, and what the page did or did not say to it (the first ten readers of the new look, 26 December 2026).

import { expect, test, vi } from "vitest";
import { ranks } from "../client/fight/late.ts";
import { relief } from "../client/fight/teach.ts";
import { rules } from "../client/fight/rules.ts";
import { pointsAt } from "../client/mouse.ts";
import { GROUPS } from "../content/groups.ts";
import { door as makeDoor, type Since } from "../fight/door.ts";
import type { State } from "../fight/types.ts";
import { board, BOOK, end, press } from "./board.ts";
import { browser, draw, goes, page, phones, seen, spot } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();

const DOOR = makeDoor(BOOK);
/** The fight after these acts, as the page has it: each of them can still be taken back. */
function after(from: State, ...keys: readonly string[]): { readonly s: State; readonly since: Since<State> } {
  let s = from, since: Since<State> | undefined; for (const key of keys) { since = DOOR.noted(s, DOOR.read(s, key)!, since); s = press(s, key); } return { s, since: since! };
}
const rests = (): void => draw(25);

// Each time, on the phone: rest a finger on a container that a Sling holds, to read it, and the next pull at a ship did nothing and said nothing.
test("a finger that has rested on something to read it holds nothing, and the next pull goes", async () => {
  const from = board({ hand: ["sling", "palm"], foes: ["picket"], crates: 3, turn: 2 }), { s, since } = after(from, "grab:a0:c0"), { stage, done, shows } = await page(s, { phone: true }); shows(s, { since: since as never }); draw(20);
  const at = spot(stage.p("c0")); stage.down(at); rests(); stage.up(at); expect([stage.grab, done]).toEqual([null, []]); draw(3);
  const to = spot(stage.p("f1")); goes(stage, spot(stage.p("c0")), to); stage.up(to); expect(done).toEqual(["throw:c0:f1"]); stage.dispose();
});

// One reader's containers went up as shields twice: a finger came to rest on them while a hand was picked up.
test("while a hand is picked up a finger that rests on a goal reads it, and a tap does it", async () => {
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], crates: 3, turn: 2 }), { stage, done, told } = await page(s, { phone: true }), hand = spot(stage.p("a0"));
  stage.down(hand); draw(2); stage.up(hand); expect(stage.grab?.stuck).toBe(true); const box = spot(stage.p("c0"));
  for (const at of [box, spot(stage.p("f1"))]) { stage.down(at); rests(); if (at !== box) expect(told(), "it says what it is").not.toBe(""); stage.up(at); expect([stage.grab?.by, done], "the hand is still up").toEqual(["a0", []]); }
  stage.down(box); draw(2); stage.up(box); expect(done).toEqual(["grab:a0:c0"]); stage.dispose();
});

// Three of nine pulled a container that a hand had only just taken on to a ship: nothing came of it, and nothing was said.
test.each(phones)("a container that was only just taken, brought to a ship, says when it can be thrown, on %s", async (_, phone) => {
  const from = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], crates: 3, turn: 2 }), { s, since } = after(from, "grab:a0:c0"), { stage, done, shows, written } = await page(s, { phone }); shows(s, { since: since as never }); draw(20);
  const to = spot(stage.p("f1")); goes(stage, spot(stage.p("c0")), to); draw(8); expect(written().map((q) => q.s).join(" ")).toMatch(/It can be thrown next/); stage.up(to); expect(done).toEqual([]); stage.dispose();
});

// None of the four who met the Muster could read its sign: it said one, two and three come, and three came every turn.
test("the sign of ships that wait behind the row says how many come next", () => {
  const { foes, arrives } = GROUPS["muster"]!, late = arrives!.filter((q) => q.turn > 1), first = foes.length - late.length; let s = board({ hand: ["palm"], foes: foes.slice(0, first), blood: 999, turn: 1 }) as State;
  s = { ...s, comes: late.map(({ turn }, i) => ({ kind: "muster", in: turn - 1, slot: 8 + first + i })) } as State;
  while ((s.comes ?? []).length > 0) { const says = ranks(seen(s)).filter((q) => q.rank === 0).length, had = s.comes!.length, next = end(s); expect(says).toBe(had - (next.comes ?? []).length); /* so that there is room for the next ones */ s = { ...next, foes: next.foes.slice(-1) }; }
});

// A run on Hard: every hand held, no new one came, three blows were due. The player let go of all four, and what each of them could have stopped was said nowhere.
test("with every hand full and a blow due it is known what one of them would stop, pulled over to a container", () => {
  const foes = [{ kind: "picket", hull: 60 }, { kind: "cutter", acts: [{ t: "shot", rib: 2, n: 7 }] }] as const, full = board({ hand: ["palm:1", "palm:1"], foes, crates: 4, on: { a0: "f1", a1: "f1" }, turn: 3 }), free = board({ hand: ["palm:1", "palm:1"], foes, crates: 4, on: { a0: "f1" }, turn: 3 });
  expect(relief(seen(full), rules)).toEqual({ rib: 2, takes: 7 }); expect(relief(seen(free), rules), "a hand is free").toBeNull();
});

// A part or a wreck was taken unread by one press after another: the next page opened under the mouse with its part already picked.
test("what comes under a mouse that lies still is not picked before the mouse goes to it", () => {
  const lay = { x: 500, y: 300 }; expect(pointsAt(lay, { clientX: 503, clientY: 302 }), "it trembles").toBe(false); expect(pointsAt(lay, { clientX: 560, clientY: 300 })).toBe(true);
});

// Found by a finger, 2026-12-26: a wreck that a hand had just stowed was pulled at in its cubicle, and the board stopped with an error in every picture.
test.each(phones)("what a hand has just stowed can be pulled at in its cubicle, on %s", async (_, phone) => {
  const from = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], crates: 3, turn: 2, things: [{ kind: "wreck", of: "picket", in: "a0" }] }), key = DOOR.legal(from).map((a) => a.key).find((k) => k.startsWith("stow:"))!, { s, since } = after(from, key), id = key.split(":")[1]!;
  const { stage, shows } = await page(s, { phone }); shows(s, { since: since as never }); draw(20); const at = spot(stage.p(id)); goes(stage, at, { x: at.x + 40, y: at.y - 80 }); expect(() => { stage.over(); draw(3); }).not.toThrow(); stage.dispose();
});
