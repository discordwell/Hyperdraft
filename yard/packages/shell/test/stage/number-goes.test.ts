// A number that lands on somebody who then goes elsewhere (stage/fx/FxLayer.tsx). Regression (filmed, 2026-12-23): he leapt
// back from the door and a moth flew at the cage, and what each had taken hung over the empty floor.

import { createElement } from "react";
import { expect, it } from "vitest";
import type { Effects, Item } from "../../src/stage/fx/fx.ts";
import { FxLayer, goneWith } from "../../src/stage/fx/FxLayer.tsx";
import { mounted } from "../mounted.ts";

const number = (still: boolean): Item => ({ kind: "pop", id: "n1", of: "hit", who: "e1", n: 4, at: { x: 100, y: 100 }, room: null, from: 0, until: 1000, still, force: 0.2, own: { r: { x: 80, y: 90, w: 40, h: 20 }, pace: 1, page: null } });

/** The layer with a number on `e1`, who is drawn where the test says as the time goes on. */
async function layer(still = false, x = 100) {
  const home = 100;
  let version = 0, tell = () => {}, at: { x: number; y: number; home: number } | null = { x, y: 400, home };
  const fx = { subscribe: (fn: () => void) => ((tell = fn), () => {}), getVersion: () => version, active: () => [number(still)], factor: () => 1, timeOf: () => version } as unknown as Effects;
  const page = await mounted(createElement(FxLayer, { fx, glyphs: {}, numbers: { Draw: () => null }, drawnAt: (who) => (who === "e1" ? at : null) }));
  const moved = () => String(page.styleOf("data-fx", "pop")["translate"] ?? "").split(" ").map((s) => Math.round(Number.parseFloat(s) || 0));
  return { moved, goes: (x: number, y: number) => page.after(() => { at = { x, y, home }; version++; tell(); }), away: () => page.after(() => { at = null; version++; tell(); }) };
}

it("goes along with whom it is on, by as much as they went but for the jolt of the blow, and back with them", async () => {
  const n = await layer();
  expect(n.moved()).toEqual([0, 0]);
  await n.goes(112, 400);
  expect(n.moved(), "the blow's jolt").toEqual([0, 0]);
  await n.goes(500, 400);
  expect(n.moved()[0]).toBe(380);
  await n.goes(100, 100);
  expect(n.moved()).toEqual([0, -280]);
  await n.goes(100, 400);
  expect(n.moved()).toEqual([0, 0]);
});

it("is on whom it is about where they are drawn as it lands, away from where the page has them stand by then", async () => {
  const n = await layer(false, 500);
  expect(n.moved()).toEqual([380, 0]);
  await n.goes(100, 400);
  expect(n.moved()).toEqual([0, 0]);
});

it("stays where he was last once he is drawn no more, and at motion off where it fell", async () => {
  const n = await layer();
  await n.goes(500, 400);
  await n.away();
  expect(n.moved()[0]).toBe(380);
  const still = await layer(true);
  await still.goes(500, 400);
  expect(still.moved()).toEqual([0]);
});

it("moves by no jump as it sets out", () => {
  let last = 0;
  for (let x = 0; x < 60; x++) {
    const { x: gone } = goneWith({ x: 0, y: 0 }, { x, y: 0 });
    expect(gone - last).toBeLessThanOrEqual(1.0001);
    last = gone;
  }
});
