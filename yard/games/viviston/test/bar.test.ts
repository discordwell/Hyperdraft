// The frame round every page: the bar over it, and the chart's own words.

import { expect, test } from "vitest";
import { crewRow, cubicleWide, fighting, harderCard, lightsCard } from "../client/bar.ts";
import { apart, winds } from "../client/fight/chains.ts";
import { moved } from "../client/mouse.ts";
import { stopName, whoOf } from "../client/stop.ts";
import { GROUPS } from "../content/groups.ts";
import { PEOPLE } from "../content/people.ts";
import { harderAt } from "../rules/siege.ts";

test("in a fight the bar shows what the board shows, and the day of the run", () => {
  const purse = { blood: 69, bloodMax: 70, containers: 3, lights: 21, day: 22 };
  expect(fighting(purse, null)).toEqual(purse);
  // Two containers thrown and a light gone out, long before the fight is over.
  expect(fighting(purse, { blood: 31, containers: 1, lights: 20 })).toEqual({ blood: 31, bloodMax: 70, containers: 1, lights: 20, day: 22 });
});

test("the faces of those aboard stay in their room, however many they are, and nobody is left out", () => {
  for (const size of [26, 36]) for (let room = size; room < 460; room += 7) for (let many = 0; many <= Object.keys(PEOPLE).length; many++) {
    const { shown, size: face, step, more } = crewRow(many, room, size), places = shown + (more > 0 ? 1 : 0);
    expect(shown + more).toBe(many);
    expect(more).not.toBe(1);
    expect(places === 0 ? 0 : face + (places - 1) * step).toBeLessThanOrEqual(room + 0.001);
    expect(face >= size * 0.833 && face <= size).toBe(true);
    // Nobody is covered by more than a third (2026-12-23: with half of each covered, eleven could not be told apart).
    if (places > 1) expect(step).toBeGreaterThanOrEqual(face * 0.666);
  }
});

test("a stop is not pointed at because the mouse lay there when a page closed", () => {
  expect(moved({ x: 700, y: 410 }, { clientX: 700, clientY: 410 })).toBe(false);
  expect(moved({ x: 700, y: 410 }, { clientX: 704, clientY: 411 })).toBe(true);
});

test("an act ends at the way out, the last at the berth, and of four of a kind there is one picture", () => {
  expect([1, 2, 3].map((act) => stopName("boss", act))).toEqual(["The way out", "The way out", "The berth"]);
  const last = whoOf((GROUPS["everythingInItsPlace"]?.foes ?? []).map((id) => ({ id, parts: [] })));
  expect(last).toEqual([{ id: "everythingInItsPlace", n: 1 }, { id: "station", n: 4 }]);
});

test("what makes a boss fast to her is not listed at its stop as a ship of its own", () => {
  for (const boss of ["capstan", "properDistance"] as const) expect(whoOf(GROUPS[boss]!.foes.map((id) => ({ id, parts: [] })))).toEqual([{ id: boss, n: 1 }]);
});

test("a length of the chain goes in tooth by tooth, and all that ran out is out at the end", () => {
  const seen = [0, 0.3, 0.6, 0.9, 1.2].map((t) => winds(t, 1)); expect(seen).toEqual([1, 0.75, 0.5, 0.25, 0]);
  expect([winds(0, -4), winds(9, -4) === 0]).toEqual([-4, true]);
});

test("each hand on the chain of the Capstan has a part of its own, from her up to the press", () => {
  const hook = { x: 0, y: 0 }, middle = { x: 250, y: -100 }, xs = [0, 1, 2, 3].map((i) => apart(i, 4, hook, middle, 30)!.x + middle.x);
  expect(xs.map(Math.round)).toEqual([100, 200, 300, 400]); expect(apart(0, 1, hook, middle, 30)).toBeNull(); expect(apart(1, 4, hook, { x: 60, y: 0 }, 30)).toBeNull();
});

// A player took the city's lights for the enemy's: the card said only what fewer of them cost (2026-12-22).
test("the card of the lights says what they do for us, and at every count how hard their shots hit now", () => {
  expect(lightsCard(18, 3)).toEqual({
    title: "Lights",
    line: "18 lights of Viviston. In the last fight each light takes 1 hull off the last ship every turn. One goes out each day.",
    math: "With 20 or fewer lights each ship's first blow of a turn is 2 larger; with 10, 3 larger.",
  });
  for (let n = 0; n <= 40; n++) expect(lightsCard(n, 3).math).toContain(harderAt(n) === 0 ? "With 30 or fewer lights each ship's first blow of a turn is 1 larger." : `each ship's first blow of a turn is ${harderAt(n)} larger`);
});

// "their blows +1" stood in red in the bar, and nothing said why (2026-12-23).
test("what makes their blows larger is said where the number stands, with the next step", () => {
  expect(harderCard(30)).toEqual({ title: "Their blows", line: "The darker the city, the harder they strike: each ship's first blow of a turn is 1 larger now. With 20 lights left it is 2." });
  expect(harderCard(4).line).toBe("The darker the city, the harder they strike: each ship's first blow of a turn is 3 larger now. With no light left it is 4.");
  expect(harderCard(0).line).toBe("The darker the city, the harder they strike: each ship's first blow of a turn is 4 larger now.");
});

test("in a phone's page as narrow as an iPhone's browser leaves it, the cubicles give the settings and the people their room", () => {
  const row = (all: number, w: number): number => all * ((cubicleWide(all, true, w) ?? 15.5) + 1);
  // At 740 the settings were 17 px outside, and of the people there was no room for one face of 26.
  for (const all of [12, 16, 20]) { expect(row(all, 844) - row(all, 740)).toBeGreaterThan(all < 16 ? 0 : 60); expect(row(all, 844) - row(all, 712)).toBeGreaterThan(all < 16 ? 0 : 88); }
  expect(cubicleWide(16, true, 844)).toBeUndefined(); expect(cubicleWide(16, false, 1280)).toBeUndefined(); expect(cubicleWide(20, false, 1728)).toBeCloseTo(19.2);
  expect(cubicleWide(20, true, 712)).toBeGreaterThan(7);
});
