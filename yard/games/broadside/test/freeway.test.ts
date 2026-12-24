// The Freeway: lanes, traffic that is only passing through, and wrecks that stay.

import { expect, test } from "vitest";
import { fight } from "../content/index.ts";
import { act, type At, harm, road } from "./road.ts";

const still = { len: 0, turn: 0 };

test("a wreck stays on the Freeway: it stops whoever drives into it, a shove sends it on, and a prow clears it", () => {
  const s = road([{ kind: "phone", hp: 1, x: 2, y: 2, plan: still }, { kind: "paper", x: 11, y: 0, plan: still }], ["gun", "prow"], "dial");
  const { state } = act(s, "sail:4:0", "load:c0:starboard", "end");
  expect(state.blocks).toMatchObject([{ kind: "phone", x: 2, y: 2 }]);

  const wreck = { ...s, foes: s.foes.slice(1), blocks: [{ id: "w", kind: "phone", r: 0.8, x: 5, y: 0.1, h: 0 }] };
  const into = act(wreck, "sail:7:0", "end");
  expect(into.state.hp).toBeLessThan(70);
  expect(into.state.me.x).toBeLessThan(5);
  expect(into.state.blocks[0]!.x).toBeGreaterThan(5);

  const cleared = act(wreck, "sail:7:0", "load:c1:bow", "end").state;
  expect(cleared).toMatchObject({ hp: 70, blocks: [] });

  const behind = { ...wreck, me: { ...wreck.me, x: -8, y: 5 }, blocks: [{ ...wreck.blocks[0]!, y: 2 }], foes: [{ ...s.foes[0]!, hp: 60, x: 0, y: 2, plan: { len: 7, turn: 0 } }] };
  expect(harm(act(behind, "sail:4:0", "end").events, "f0", "crash")).toBeGreaterThan(0);
});

test("traffic that drives off one end is at the other the next turn", () => {
  const alone = road([{ kind: "phone", x: 9, y: 1.5, plan: { len: 7, turn: 0 } }], [], "dial");
  const s = { ...alone, foes: [...alone.foes, { ...alone.foes[0]!, id: "f1", kind: "sunday", x: 0, y: 5, plan: still }] };
  const gone = act({ ...s, me: { ...s.me, x: -6, y: -3 } }, "end");
  expect(gone.events.some((e) => e.t === "leaves" && e.to === "f0")).toBe(true);
  expect(fight.over(gone.state)).toBe(null);
  expect(gone.state.foes.at(-1)).toMatchObject({ kind: "phone", hp: 60 });
  expect(gone.state.foes.at(-1)!.x).toBeLessThan(-6);
  // The last one left does not come back.
  expect(fight.over(act({ ...alone, me: { ...s.me, x: -6, y: -3 } }, "end").state)).toBe("won");
});

test("a driver on the phone runs into whoever stands in the way, friend or wreck", () => {
  const s = road([{ kind: "phone", x: 0, y: 3, plan: { len: 7, turn: 0 } }, { kind: "milk", x: 5, y: 3, plan: still }], [], "dial");
  const { events } = act({ ...s, me: { ...s.me, y: -4 } }, "end");
  expect(harm(events, "f1")).toBeGreaterThan(0);
  expect(harm(events, "f0", "crash")).toBeGreaterThan(0);
});

test("a lane hog drives the course you draw, and crashes into what you steer it at", () => {
  const s = road([{ kind: "hog", x: 0, y: 3, len: 5 }, { kind: "sunday", x: 5, y: 3, plan: still }], ["gun"], "dial");
  const at = { ...s, me: { ...s.me, y: -3 } };
  const bent = act(at, "sail:4:-60").state;
  expect(bent.foes[0]!.plan).toEqual({ len: 4, turn: -60 });
  const past = act(bent, "end");
  expect(past.state.foes[0]!.h).toBeCloseTo(past.state.me.h, 0);
  expect(harm(past.events, "f0", "crash")).toBe(0);
  const into = act(at, "sail:7:0", "end").events;
  expect(harm(into, "f0", "crash")).toBeGreaterThan(0);
  expect(harm(into, "f1", "crash")).toBeGreaterThan(0);
});

test("with fuel on the road, driving into a wreck is a fire as every crash is", () => {
  const s = road([{ kind: "phone", hp: 60, x: 0, y: 2, plan: { len: 7, turn: 0 } }], ["fuel"], "dial");
  const at = { ...s, me: { ...s.me, x: -8, y: 5 }, blocks: [{ id: "w", kind: "phone", r: 0.8, x: 5, y: 2, h: 0 }] };
  const { state, events } = act(at, "sail:4:0", "load:c0:port", "end");
  expect(harm(events, "f0", "crash")).toBeGreaterThan(0);
  expect(state.foes[0]!.burn).toBeGreaterThan(0);
});

test("a weaver honks only out of its back, and whoever that hits drives no farther than the slowest the turn after", () => {
  const s = road([{ kind: "weaver", x: 1, y: -1.5, plan: { len: 7, turn: 24, lane: 1 } }, { kind: "milk", x: -9, y: 4, plan: still }], [], "dial");
  const { state } = act(s, "sail:5:0", "end");
  expect(state.hp).toBeLessThan(70);
  expect(fight.reach(state)).toEqual({ lo: 4, hi: 4 });
  expect(fight.reach(act({ ...state, foes: state.foes.slice(1) }, "end").state).hi).toBe(6);
  // The same way, with you before it.
  expect(act({ ...s, me: { ...s.me, x: 6 } }, "sail:5:0", "end").state.hp).toBe(70);
});

test("a snowplow hurts nobody by itself, but shoves you along into what stands there, and into the reach of others", () => {
  const plow = { kind: "plow", x: -4, y: 0, plan: { len: 8, turn: 0, lane: 1 as const } };
  const sunday = { kind: "sunday", x: 6, y: 0, plan: still };
  const camper = { kind: "camper", x: 7.5, y: 2.5, open: 1 as const, plan: still };
  const end = (...foes: At[]) => act({ ...road(foes, [], "dial"), me: { x: -2, y: 0, h: 0, len: 5 } }, "end");
  const free = end(plow).state;
  expect(free).toMatchObject({ hp: 70, me: { y: 0 } });
  expect(free.me.x).toBeGreaterThan(5);
  const wall = end(plow, sunday);
  expect(wall.state.hp).toBeLessThan(70);
  expect(harm(wall.events, "f1", "crash")).toBeGreaterThan(0);
  expect(end(camper).state.hp).toBe(70);
  expect(end(plow, camper).state.hp).toBeLessThan(70);
});

test("a wrecked tanker blows up when you have stopped: near it you are hit, out of its reach you are not, and so is everybody else", () => {
  const tanker = { kind: "tanker", hp: 1, x: 1, y: 2, plan: still };
  const near = act(road([tanker, { kind: "paper", x: 2, y: 5, plan: still, mute: 3 }, { kind: "tanker", x: -2.5, y: 4, hp: 5, plan: still }], ["gun"], "dial"), "sail:4:0", "load:c0:starboard", "end");
  expect(near.events.filter((e) => e.t === "boom")).toHaveLength(2);
  expect(near.state.hp).toBeLessThan(70);
  expect(harm(near.events, "f1")).toBeGreaterThan(0);
  const s = road([tanker, { kind: "sunday", x: -9, y: 3, plan: still }], ["gun"], "dial");
  expect(act({ ...s, me: { ...s.me, len: 8 } }, "sail:8:0", "load:c0:starboard", "end").state.hp).toBe(70);
  expect(act(s, "sail:4:0", "load:c0:starboard", "end").state.hp).toBeLessThan(70);
});

test("a repo man goes off with a card: gone at the edge of the road, on top of the pile when it is wrecked", () => {
  const s = road([{ kind: "repo", x: 4, y: 3, h: -90, plan: { len: 5, turn: 0 } }, { kind: "sunday", x: -9, y: 3, plan: still }], ["gun", "blast"], "dial");
  const { state } = act(s, "sail:4:0", "load:c0:port", "end");
  const card = state.foes[0]!.has!;
  expect(["c0", "c1"]).toContain(card);
  expect([...state.hand, ...state.draw, ...state.gone]).not.toContain(card);
  const away = act({ ...state, me: { ...state.me, x: -5, y: 0 }, foes: state.foes.map((f) => (f.has ? { ...f, plan: { len: 5, turn: 0 }, y: -4, h: -90 } : f)) }, "end").state;
  expect(away.foes).toHaveLength(1);
  expect(away.out).toContain(card);
  const caught = act({ ...state, foes: state.foes.map((f) => (f.has ? { ...f, hp: 1, x: state.me.x + 2, y: state.me.y + 2 } : f)) }, "end").state;
  expect(caught.hand).toContain(card);
});
