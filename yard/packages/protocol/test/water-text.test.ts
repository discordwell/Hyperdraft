// The text game's water (rules 175, 184, 188; Her Mark 4b, R6): an enemy's traits beside its statuses, with what each
// means and no count; a step's own line said as it fills; and the bystanders it takes out of the picture named as they
// leave. Before R6 the text game had no traits, and a step's filling said only that it filled.

import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, Observation } from "@yard/core";
import { personId, stepKey } from "@yard/core";
import { narrate, renderObservation } from "../src/index.ts";
import { copy, encounterObservation } from "./fixtures.ts";

type Enc = Observation & { screen: EncounterView };

const AMPHIBIOUS = { id: "amphibious", name: "Amphibious", says: "The water doesn't hurt him." };
const STRIKERS = personId("strikers");
const NELL = personId("nell");

/** The hand-written fight with the first rat Amphibious and two people in the picture. */
function fight(): Enc {
  const o = copy(encounterObservation()) as Enc;
  const s = o.screen as { enemies: EncounterView["enemies"]; stage: EncounterView["stage"] };
  s.enemies = s.enemies.map((e, i) => (i === 0 ? { ...e, traits: [AMPHIBIOUS] } : e));
  s.stage = { ...s.stage, people: [{ who: STRIKERS, name: "The strikers", at: 0.8 }, { who: NELL, name: "Nell Pacek", at: 0.1 }] };
  return o;
}

describe("the text game's water", () => {
  it("prints an enemy's traits beside its statuses, each with what it means", () => {
    const lines = renderObservation(fight()).split("\n");
    const rats = lines.filter((l) => l.includes("Sewer Rat") && l.includes("HP 5/5"));
    expect(rats[0]).toContain("Amphibious (The water doesn't hurt him)");
    expect(rats[1]).not.toContain("Amphibious");
  });

  it("says a step's line as it fills, and names who leaves the picture", () => {
    const before = fight();
    const after = copy(before);
    (after.screen as { stage: EncounterView["stage"] }).stage = { ...before.screen.stage, people: [before.screen.stage.people[1]!], line: { who: { by: "person", person: NELL }, name: "Nell Pacek", says: "Get them out." } };
    const filled: EventBlock[] = [
      { block: "caseStep", label: "Find the bottle", children: [{ e: "stepFilled", step: stepKey("find_the_bottle"), optional: false, line: { who: { by: "person", person: NELL }, says: "Get them out." }, leaves: [STRIKERS] }] },
    ];
    const lines = narrate(filled, before, after);
    expect(lines).toEqual(["Find the bottle is filled.", "Nell Pacek: “Get them out.”", "Out of the picture: The strikers."]);
  });
});
