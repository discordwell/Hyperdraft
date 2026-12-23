// What a card does that no number on it says: cards that work on other cards, on the road, or on what drivers had planned.

import { expect, test } from "vitest";
import { fight } from "../content/index.ts";
import type { Ev, Fight } from "../fight/index.ts";
import { act, type At, harm, road } from "./road.ts";

test("a slick turns their own drive into a crash, and fuel makes that a fire", () => {
  // It crosses the road you came by; its friend stands where it would slide to.
  const s = road([{ kind: "courier", x: 3, y: 3.4, h: -90, len: 5, plan: { len: 5, turn: 0 } }, { kind: "milk", x: 3, y: -3, h: 0, plan: { len: 0, turn: 0 } }], ["slick", "fuel"]);
  const plain = act(s, "sail:7:0", "end");
  const slid = act(s, "sail:7:0", "load:c0:stern", "load:c1:port", "end");
  expect(plain.events.some((e) => e.t === "crash")).toBe(false);
  expect(slid.events.some((e) => e.t === "crash" && e.to === "f0" && e.from === "f1")).toBe(true);
  for (const f of slid.state.foes) expect([f.id, f.hp < 60, f.burn > 0]).toEqual([f.id, true, true]);
});

test("Fake Left makes them aim where the course ended then, wherever you go after", () => {
  const s = road([{ kind: "courier", x: 6, y: -4, h: 150 }, { kind: "courier", x: 7, y: 4, h: 200 }], ["decoy"]);
  const lured = act(s, "sail:5:40", "helm:c0").state;
  expect(fight.aims(lured).size).toBeGreaterThan(0);
  expect(fight.aims(act(lured, "sail:5:-40").state).size).toBe(0);
});

test("What He Said does what the card before it on its side did, and nothing without one", () => {
  const s = road([{ kind: "paper", x: 2, y: 2.6, h: 0, plan: { len: 0, turn: 0 } }], ["gun", "echo"]);
  const after = act(s, "load:c0:starboard", "load:c1:starboard", "end").events;
  expect(harm(after, "f0", "c1")).toBe(harm(after, "f0", "c0"));
  expect(harm(after, "f0", "c0")).toBeGreaterThan(0);
  expect(harm(act(s, "load:c1:starboard", "load:c0:starboard", "end").events, "f0", "c1")).toBe(0);
});

test("with Hit and Run a crash shoves the ship aside and the drive goes on past it", () => {
  const s = road([{ kind: "paper", x: 2.5, y: 0.3, h: 0, plan: { len: 0, turn: 0 } }], ["plow"]);
  const [stops, goes] = [act(s, "end"), act(s, "load:c0:bow", "end")];
  expect(stops.state.me.x).toBeLessThan(2.5);
  expect(goes.state.me.x).toBeCloseTo(5, 1);
  expect(goes.events.find((e) => e.t === "push")!.y).toBeGreaterThan(1.5);
  expect(goes.events.some((e) => e.t === "pass" && e.to === "f0")).toBe(true);
});

test("what a wreck did not need of a Write-Off hits the ship nearest to it, however far that is", () => {
  const s = road([{ kind: "paper", x: 2, y: 2.8, h: 0, hp: 3, plan: { len: 0, turn: 0 } }, { kind: "sunday", x: 9, y: 5, plan: { len: 0, turn: 0 } }, { kind: "sunday", x: -9, y: -5, plan: { len: 0, turn: 0 } }], ["over"]);
  const { events } = act(s, "load:c0:starboard", "end");
  const [first, next] = events.filter((e) => e.t === "hit" && e.card === "c0");
  expect(first!.to).toBe("f0");
  expect(next!.to).toBe("f1");
  expect(next!.dmg).toBeGreaterThan(0);
});

test("a U-Turn puts what was behind her ahead at once, and Floor It cannot bend", () => {
  const s = road([{ kind: "sunday", x: -4, y: 2.4, plan: { len: 0, turn: 0 } }], ["about", "floor"]);
  const round = act(s, "helm:c0").state;
  expect(round.me.h).toBe(180);
  expect(act(round, "end").events.some((e) => e.t === "pass" && e.to === "f0" && e.side === "port")).toBe(true);
  const fast = act(s, "sail:5:40", "helm:c1").state;
  expect([fast.plan.turn, fight.most(fast, 5)]).toEqual([0, 0]);
  expect(fight.reach(fast).hi).toBeGreaterThan(fight.reach(s).hi + 5);
});

test("a Litterbug leaves a cone for every card still in the hand", () => {
  const s = road([{ kind: "sunday", x: -9, y: 5, plan: { len: 0, turn: 0 } }], ["litter", "gun", "leak", "gun"]);
  expect(act(s, "load:c0:bow", "end").state.mines.filter((m) => m.mine)).toHaveLength(3);
});

/** Nobody near: a driver that stands far off and minds its own business. */
const far: At = { kind: "sunday", x: -9, y: -5, plan: { len: 0, turn: 0 } };
const ends = (events: readonly Ev[], id: string): number => events.find((e) => e.t === "sail" && e.id === id)!.path!.at(-3)!;

test("Lost and Found: cones you drive over do no harm and go into your next honk", () => {
  const cone = (x: number, mine?: 1) => ({ x, y: 0, hit: 8, ...(mine ? { mine } : { by: "f9" }) });
  const s: Fight = { ...road([{ kind: "paper", x: 4, y: 2.6, h: 0, plan: { len: 0, turn: 0 } }], ["sweep", "gun"]), mines: [cone(1), cone(2, 1)] };
  const [plain, swept] = [act(s, "load:c1:starboard", "end"), act(s, "load:c0:bow", "load:c1:starboard", "end")];
  expect(harm(swept.events, "f0", "c1") / harm(plain.events, "f0", "c1")).toBe((4 + 16) / 4);
  expect([plain.events, swept.events].map((ev) => ev.some((e) => e.t === "hurt" && e.card === "mine"))).toEqual([true, false]);
});

test("Ditch It: who crashes at the edge of the road stays there and does not honk", () => {
  const s = road([{ kind: "courier", x: 2, y: 5.6, h: -90, plan: { len: 4, turn: 0 } }, far], ["ditch", "long"]);
  const near = { ...s, me: { ...s.me, y: 3 }, plan: { ...s.plan, len: 4 } };
  const { events } = act(near, "load:c0:starboard", "end");
  expect(events.some((e) => e.t === "crash" && e.to === "f0")).toBe(true);
  expect(events.some((e) => e.t === "hurt" && e.by === "f0" && e.act)).toBe(false);
});

test("what makes honks louder: for the fight in the Hot Seat, for one turn when it is turned up", () => {
  const s = road([{ kind: "courier", x: 9, y: 0, h: 180, plan: { len: 0, turn: 0 } }, far], ["seat", "blare"]);
  expect(fight.aims(s).has("f0")).toBe(true);
  expect(act(s, "load:c0:bow", "end").state.drill).toBe(1);
  const up = act(s, "helm:c1");
  expect(up.state.drill).toBe(2);
  expect(act(up.state, "end").state.drill).toBe(0);
});

test("School Zone halves every course, a Tailgater's too", () => {
  const s = road([{ kind: "courier", x: -8, y: 4, h: 0, plan: { len: 6, turn: 0 } }, { kind: "tailgater", x: -8, y: -4, h: 0, len: 6 }], ["zone"]);
  const [fast, slow] = [act(s, "end").events, act(s, "helm:c0", "end").events];
  expect(ends(slow, "f0") + 8).toBeCloseTo((ends(fast, "f0") + 8) / 2, 1);
  expect(ends(slow, "f1")).toBeLessThan(ends(fast, "f1") - 1.5);
});

test("Rear Window honks at what is in line behind, and Spare Parts is a card for a wreck", () => {
  const s = road([{ kind: "sunday", x: -3, y: 0, plan: { len: 0, turn: 0 } }, { kind: "paper", x: 2, y: 2.6, hp: 3, plan: { len: 0, turn: 0 } }], ["rear", "parts", "gun", "gun", "gun", "gun", "gun", "gun", "gun"]);
  const at = { ...s, hand: ["c0", "c1"], draw: s.draw.concat(s.hand).filter((u) => u !== "c0" && u !== "c1") };
  const { state, events } = act(at, "load:c0:stern", "load:c1:starboard", "end");
  expect(harm(events, "f0", "c0")).toBeGreaterThan(0);
  expect(state.hand).toHaveLength(7);
});
