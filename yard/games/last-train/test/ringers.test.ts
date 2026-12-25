// What a carriage that sits out says of itself, and what of it goes on.

import { expect, it } from "vitest";
import type { Scene, Setting } from "./helpers/scene.ts";
import { idle, scene } from "./helpers/scene.ts";

const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
const HIT = dealt(scene({ cars: ["headbutt"] }).end());
/** Of each carriage: why it sits out, and whether it says that something of it still works. */
const says = (s: Scene) => s.shown.flatcars.slice(0, s.train.length).map((f) => [f.sits, /\bstill works\b/.test(f.chip)]);
const RINGERS: Setting = { cars: ["headbutt", "cinder", "dead_ringers"], foes: [idle(), idle()] };
const KITCHEN: Setting = { cars: ["kitchen_car"], hand: ["brace"], foes: [idle(), idle()] };

// 24 December, a stranger: Dead Ringers said "Sits out: Drag." and no more, and the Cinder it has work hit on every turn.
it("Dead Ringers has the dead carriages work on under Drag and under a foe's feet, and says so; the Cinder that Drag holds does not", () => {
  for (const [held, all, hits] of [
    [{ drag: 1 }, [[null, false], [null, false], ["drag", true]], 2],
    [{ aboard: { 3: 1 } }, [[null, false], [null, false], ["boarder", true]], 2],
    [{ drag: 2 }, [[null, false], ["drag", false], ["drag", true]], 1],
  ] as const) {
    const s = scene({ ...RINGERS, ...held });
    expect([says(s), dealt(s.end())]).toEqual([all, hits * HIT]);
  }
});

// The same look: what a carriage hears outside the pass goes on under Drag, and stops with a foe on it.
it("a Kitchen Car hears the card played under Drag, and says so, and with a foe on it neither", () => {
  for (const [held, said, hears] of [[{ drag: 1 }, ["drag", true], true], [{ aboard: { 1: 1 } }, ["boarder", false], false]] as const) {
    const s = scene({ ...KITCHEN, ...held });
    expect([says(s), dealt(s.play("brace")) > 0]).toEqual([[said], hears]);
  }
});

// 24 December, a stranger: a card laid where a foe had climbed on was said to activate as the turn ends.
it("a card laid this turn with a foe on it sits out too, and stays", () => {
  const s = scene({ cars: ["brace"], hand: ["headbutt"], foes: [idle(), idle()], aboard: { 2: 1 }, flatcars: 2 }).lay("headbutt", 2);
  expect(s.shown.flatcars.map((f) => f.sits)).toEqual([null, "boarder"]);
  expect(s.end().train).toEqual(["brace", "headbutt"]);
});
