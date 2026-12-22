// The last page: what a run did is what its licence forbids, and who is in the jam is who was helped.

import { expect, test } from "vitest";
import { GUESTS, RESTRICTIONS } from "../content/seams.ts";
import { EVENTS } from "../content/events.ts";
import { guestsOf, restrictionsOf } from "../story/ending.ts";
import { newStory } from "../story/state.ts";

/** A run that did a bit of everything. */
const usual = { ...newStory().deeds, honks: 1000, crashes: 60, left: 40, right: 40, lost: 200, turns: 80, fast: 8, shoved: 8 };

test.each([
  ["bus", { to: { bossOne: 60 } }],
  ["crashes", { crashes: 700 }],
  ["honks", { crashes: 0 }],
  ["side", { left: 70, right: 10 }],
  ["behind", { behind: 90 }],
  ["turns", { turns: 170 }],
  ["fast", { fast: 40 }],
  ["shoves", { shoved: 60 }],
  ["sundays", { wrecks: { sunday: 7 } }],
])("a run known for its %s has it on the licence", (id, did) => {
  expect(restrictionsOf({ ...usual, ...did }, 0.6)).toContain(id);
});

test("every licence names a grandmother and two things more, in words", () => {
  const ids = restrictionsOf(usual, 0.1);
  expect(ids).toHaveLength(3);
  expect(ids[0]).toBe("always");
  expect(ids).toContain("low");
  for (const id of ids) expect(RESTRICTIONS).toHaveProperty(id);
});

test("who is in the jam was met in this run, once each, and Dunn and Sal come anyway", () => {
  const ids = (chosen: { event: string; choice: string | null }[]): string[] => guestsOf(GUESTS, chosen).map((g) => g.id);
  expect(ids([])).toEqual(["salNear", "dunnSleeps"]);
  expect(ids([{ event: "lemonade", choice: null }])).toEqual(["salNear", "dunnSleeps"]);
  expect(ids([{ event: "oldTicket", choice: "take" }, { event: "beach", choice: "windshield" }, { event: "letter", choice: "sal" }])).toEqual(["salTold", "dunnDoor"]);
});

test("every guest waits for a stop and a choice the road has", () => {
  for (const g of GUESTS) {
    const event = (EVENTS as Readonly<Record<string, { readonly choices: readonly { readonly id: string }[] }>>)[g.event];
    expect(event, g.event).toBeDefined();
    for (const c of g.choices ?? []) expect(event?.choices.map((x) => x.id), g.id).toContain(c);
  }
});
