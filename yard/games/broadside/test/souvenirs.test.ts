// What a souvenir changes about a good drive.

import { expect, test } from "vitest";
import { fight, tongue } from "../content/index.ts";
import type { Fight } from "../fight/index.ts";
import { act, type At, harm, road } from "./road.ts";

const far: At = { kind: "sunday", x: -9, y: -5, plan: { len: 0, turn: 0 } };
const ahead: At = { kind: "sunday", x: 3.5, y: 0, plan: { len: 0, turn: 0 } };
const held = (s: Fight, ...ids: string[]): Fight => ({ ...s, rules: tongue.rules(s.rules, ids) });

test("a Cup Holder keeps the hand after a slow drive, and spills it in a fast one or a crash", () => {
  const deck = Array.from({ length: 10 }, () => "gun");
  const s = held(road([far], deck), "cupHolder");
  const kept = (f: Fight, key: string): boolean => act(f, key, "end").state.hand.length === 10;
  expect([kept(s, "sail:4:0"), kept(s, "sail:5:20")]).toEqual([true, false]);
  expect(kept(held(road([ahead, far], deck), "cupHolder"), "sail:4:0")).toBe(false);
});

test("a Parking Sensor stops her before a ship, and nobody is hurt; a Bobblehead draws for the crash", () => {
  const s = road([ahead, far], ["gun", "gun", "gun", "gun", "gun", "gun", "gun", "gun", "gun"]);
  const [crash, stop, nod] = [act(s, "end"), act(held(s, "sensor"), "end"), act(held(s, "bobble"), "end")];
  expect(crash.events.some((e) => e.t === "hurt" && e.card === "ram")).toBe(true);
  expect(stop.events.some((e) => e.t === "ram" || (e.t === "hurt" && e.card === "ram"))).toBe(false);
  // She stands where a crash would have thrown her back from.
  expect(stop.state.me.x).toBeCloseTo(crash.state.me.x + fight.K.BACK, 1);
  expect(fight.landing(held(s, "sensor"))).toMatchObject({ x: expect.closeTo(stop.state.me.x, 2), hits: false });
  // Right before it already, she has to crash to get on.
  expect(act(stop.state, "sail:4:0", "end").events.some((e) => e.t === "ram")).toBe(true);
  expect(nod.state.hand.length).toBe(crash.state.hand.length + 2);
});

test("a wreck fills the tank with a Siphon Hose, and Cruise Control likes the same way again", () => {
  const s = road([{ kind: "paper", x: 2, y: 2.6, hp: 1, plan: { len: 0, turn: 0 } }, far], ["gun"]);
  expect(fight.reach(act(held(s, "siphon"), "end").state).hi - fight.reach(act(s, "end").state).hi).toBe(4);
  const loud = (key: string): number => harm(act(held(s, "cruise"), key, "end").events, "f0", "small") - harm(act(s, key, "end").events, "f0", "small");
  expect([loud("sail:5:5") > 0, loud("sail:6:0")]).toEqual([true, 0]);
});

test("when the stop sign swings out, all pay for how far they drive", () => {
  const s = { ...held(road([{ kind: "courier", x: -9, y: 5, h: 0, plan: { len: 6, turn: 0 } }, far]), "stopSign"), turn: 3 };
  const { events, state } = act(s, "sail:4:0", "end");
  expect(harm(events, "f0", "sign")).toBe(6);
  expect(events.find((e) => e.t === "hurt" && e.card === "sign")?.dmg).toBe(4);
  expect(state.turn).toBe(4);
});

test("a stuck turn signal: they aim at the hard left, and are wrong unless she goes there", () => {
  const s = held(road([{ kind: "courier", x: 6, y: -4, h: 180 }, { kind: "courier", x: 7, y: 3, h: 180 }, far]), "signal");
  const next = act({ ...s, me: { ...s.me, x: -4 } }, "sail:4:0", "end").state;
  const most = fight.most(next, next.me.len);
  const aimers = (turn: number): number => fight.aims({ ...next, plan: { len: next.me.len, turn, swing: 0 } }).size;
  expect(aimers(-most)).toBeGreaterThan(0);
  expect(aimers(0)).toBe(0);
});
