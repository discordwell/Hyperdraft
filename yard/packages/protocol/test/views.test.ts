// The sentences that a module's view holds for the page alone (views.ts), told by the text screen of a session.

import { describe, expect, it } from "vitest";
import type { EncounterView, Observation } from "@yard/core";
import { renderObservation } from "../src/index.ts";
import { copy, encounterObservation } from "./fixtures.ts";

function withView(view: unknown): Observation {
  const o = copy(encounterObservation()) as Observation & { screen: EncounterView };
  return { ...o, screen: { ...o.screen, mech: { ...o.screen.mech, stand_in: view } } } as Observation;
}

const told = (view: unknown): string[] => renderObservation(withView(view), { viewsSaid: true }).split("\n");

// 2026-12-25: the Receiver of Only Skating offered its four prices by their names alone, and test players gave most of their
// health for want of the numbers, which stood in the view under each answer's key. The price is no part of the name typed.
describe("what a view says of an answer", () => {
  it("stands in that answer's row with its number, and in no other", () => {
    const { key } = encounterObservation().legal[0]!, rows = told({ asks: [{ key, n: 6, says: "2 for each trick: three." }, { key: "mech:line:give:none", n: 9, says: "Nobody can press this." }] });
    const plain = renderObservation(withView({}), { viewsSaid: true }).split("\n"), at = plain.findIndex((l) => l === "Actions:") + 1;
    expect(rows[at]).toBe(`${plain[at]} (6) [2 for each trick: three.]`);
    expect(rows.filter((_, i) => i !== at)).toEqual(plain.filter((_, i) => i !== at));
  });
});

// The same day, found while mending it: the view keeps a place's sentence after the place is done with, and beside each
// landing what that one would do. Either would have been read as true now.
describe("what a view says of the fight", () => {
  it("is told while it stands, and not for a thing that is done with nor for what one play would do", () => {
    const rows = told({ more: { says: "One more comes in when turn 3 ends." }, spot: { state: "done", says: "Nobody gets past." }, lands: [{ payload: "land:1", landing: { trick: { says: "The hole caves in." } } }] }).join("\n");
    expect(rows).toContain("One more comes in when turn 3 ends.");
    expect(rows).not.toMatch(/Nobody gets past|The hole caves in/);
  });
});
