// The Freeway: lanes, traffic that is only passing through, and wrecks that stay.

import { expect, test } from "vitest";
import { fight } from "../content/index.ts";
import { act, harm, road } from "./road.ts";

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
  const s = road([{ kind: "phone", x: 9, y: 1.5, plan: { len: 7, turn: 0 } }], [], "dial");
  const gone = act({ ...s, me: { ...s.me, x: -6, y: -3 } }, "end");
  expect(gone.events.some((e) => e.t === "leaves" && e.to === "f0")).toBe(true);
  expect(fight.over(gone.state)).toBe(null);
  expect(gone.state.foes).toMatchObject([{ kind: "phone", hp: 60 }]);
  expect(gone.state.foes[0]!.x).toBeLessThan(-6);
});

test("a driver on the phone runs into whoever stands in the way, friend or wreck", () => {
  const s = road([{ kind: "phone", x: 0, y: 3, plan: { len: 7, turn: 0 } }, { kind: "milk", x: 5, y: 3, plan: still }], [], "dial");
  const { events } = act({ ...s, me: { ...s.me, y: -4 } }, "end");
  expect(harm(events, "f1")).toBeGreaterThan(0);
  expect(harm(events, "f0", "crash")).toBeGreaterThan(0);
});

test("with fuel on the road, driving into a wreck is a fire as every crash is", () => {
  const s = road([{ kind: "phone", hp: 60, x: 0, y: 2, plan: { len: 7, turn: 0 } }], ["fuel"], "dial");
  const at = { ...s, me: { ...s.me, x: -8, y: 5 }, blocks: [{ id: "w", kind: "phone", r: 0.8, x: 5, y: 2, h: 0 }] };
  const { state, events } = act(at, "sail:4:0", "load:c0:port", "end");
  expect(harm(events, "f0", "crash")).toBeGreaterThan(0);
  expect(state.foes[0]!.burn).toBeGreaterThan(0);
});
