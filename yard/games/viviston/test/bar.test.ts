// The frame round every page: the bar over it, and the chart's own words.

import { expect, test } from "vitest";
import { crewRow, fighting, lightsCard } from "../client/bar.ts";
import { moved } from "../client/mouse.ts";
import { headOf, stopName, whoOf } from "../client/stop.ts";
import { GROUPS } from "../content/groups.ts";
import { PEOPLE } from "../content/people.ts";
import { harderAt } from "../rules/siege.ts";
import { ARRIVES } from "../story/seams.ts";

test("in a fight the bar shows what the board shows, and the day of the run", () => {
  const purse = { blood: 69, bloodMax: 70, containers: 3, lights: 21, day: 22 };
  expect(fighting(purse, null)).toEqual(purse);
  // Two containers thrown and a light gone out, long before the fight is over.
  expect(fighting(purse, { blood: 31, containers: 1, lights: 20 })).toEqual({ blood: 31, bloodMax: 70, containers: 1, lights: 20, day: 22 });
});

test("the faces of those aboard stay in their room, however many they are, and nobody is left out", () => {
  for (const size of [26, 36]) for (let room = size; room < 460; room += 7) for (let many = 0; many <= Object.keys(PEOPLE).length; many++) {
    const { shown, step, more } = crewRow(many, room, size), places = shown + (more > 0 ? 1 : 0);
    expect(shown + more).toBe(many);
    expect(more).not.toBe(1);
    expect(places === 0 ? 0 : size + (places - 1) * step).toBeLessThanOrEqual(room + 0.001);
    // A face is never covered further than half.
    if (places > 1) expect(step).toBeGreaterThanOrEqual(size * 0.5);
  }
});

test("a stop is not pointed at because the mouse lay there when a page closed", () => {
  expect(moved({ x: 700, y: 410 }, { clientX: 700, clientY: 410 })).toBe(false);
  expect(moved({ x: 700, y: 410 }, { clientX: 704, clientY: 411 })).toBe(true);
});

test("the chart says where this is once, as the act begins", () => {
  const stops = (been: boolean) => [{ kind: "gate", been: true }, { kind: "port", been }, { kind: "boss", been: false }] as const;
  for (const act of [1, 2, 3] as const) {
    expect(headOf(act, stops(false), null)).toBe(ARRIVES[act]);
    expect(headOf(act, stops(true), null)).toBeNull();
    expect(headOf(act, stops(true), "It's cold.")).toBe("It's cold.");
  }
});

test("an act ends at the way out, the last at the berth, and of four of a kind there is one picture", () => {
  expect([1, 2, 3].map((act) => stopName("boss", act))).toEqual(["The way out", "The way out", "The berth"]);
  const last = whoOf((GROUPS["everythingInItsPlace"]?.foes ?? []).map((id) => ({ id, parts: [] })));
  expect(last).toEqual([{ id: "everythingInItsPlace", n: 1 }, { id: "station", n: 4 }]);
});

// Player four took the city's lights for the enemy's: the card said only what fewer of them cost (2026-12-22).
test("the card of the lights says what they do for us, and at every count how hard their shots hit now", () => {
  expect(lightsCard(18, 3)).toEqual({
    title: "Lights",
    line: "18 lights of Viviston. In the last fight each burns the last ship for 1, every turn. One goes out each day.",
    math: "The siege tightens: with 20 or fewer their blows are 2 larger; with 10 or fewer, 3 larger.",
  });
  for (let n = 0; n <= 40; n++) expect(lightsCard(n, 3).math).toContain(harderAt(n) === 0 ? "with 30 or fewer their blows are 1 larger." : `their blows are ${harderAt(n)} larger`);
});
