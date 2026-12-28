// Rule 138: a step's on-fill effect, rule 139's swaps included, is on the
// case track before the step fills (review R33).

import { describe, expect, it } from "vitest";
import { caseId, flagId, observe } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { encounterOf, noir, screen, starter } from "./helpers.ts";

describe("on-fill effects on the case track (rule 138)", () => {
  it.each([
    // A Scene's swap names what its intent shows, not action names no screen prints (tier 2 pilot 1, missing information 2).
    ["smoke_over_tar_street", "The jammed door", "When it fills, the Fire does “Flames: 8 damage to you” instead of “Smoke: 4 damage to you”."],
    // Encounter v2 6.6 (batch B2, 2026-12-04): the Buzzard and the road kid both back off.
    ["the_jungle_under_the_viaduct", "Not a cop", "When it fills, every Jungle Buzzard flees and every Pickpocket flees."],
    // Encounter v2 6.6 (batch B4, 2026-12-04): only the one shown as the shell man runs (rule 146).
    ["shell_game_act1", "Watch the shells", "When it fills, the shell man flees."],
    // Encounter v2 6.6 (batch B3, 2026-12-04): talked out, the boy walks, and the other dips stay.
    ["the_school_on_cable_street", "Talk Stanley out", "When it fills, Stanley Kowalczyk flees and the Professor does “Rap the Knuckles: hits you and 2 Shaken on you” instead of “Class Is in Session: calls more”."],
    ["the_ledger_cage", "Read out their debts", "When it fills, every Debtor flees and the Ragman swings his hook instead of calling more."],
    // Batch B3 (2026-12-04): in Sorkin's Vault he is in the loft until the tickets bring him down, and the read's swaps
    // of his pattern are told all the same, since they hold from the moment it fills.
    ["sorkins_vault", "Read out their debts", "When it fills, every Debtor flees and the Ragman swings his hook instead of calling more."],
    ["the_roofs", "Read out their debts", "When it fills, every Debtor flees and the Ragman swings his hook instead of calling more."],
  ])("%s: '%s' says what happens when it fills, on the observation and the text screen", (id, stepName, sentence) => {
    const s = encounterOf(noir, starter(noir, caseId(id)), 5);
    const step = screen(noir, s).beats.flatMap((b) => b.steps).find((x) => x.name === stepName);
    expect(step?.onFill).toBe(sentence);
    expect(renderObservation(observe(noir, s))).toContain(`${stepName}: `);
    expect(renderObservation(observe(noir, s)).split("\n").find((l) => l.includes(`${stepName}: `))).toContain(sentence);
  });

  // Regression (a player's report, 2026-12-23): on Hard it said what the roof does on Regular.
  it("says it as hard as the run is", () => {
    const s = encounterOf(noir, { ...starter(noir, caseId("section_four")), difficulty: "hard" }, 5);
    const { actions } = noir.content.cases[caseId("section_four")]!.scene.pattern!;
    const onHard = (name: string): unknown => { const [op] = actions.find((a) => a.name === name)!.hardEffect!; return op?.op === "damage" ? op.amount : null; };
    expect(screen(noir, s).beats[0]!.steps[0]!.onFill).toBe(`When it fills, the Roof does “Loose Stones: ${onHard("Loose Stones")} damage to you” instead of “Rockfall: ${onHard("Rockfall")} damage to you”.`);
  });

  // Regression (tune-midcheck T1, 2026-12-06): the Roofs is met only warned (rule 107), and the warned Ragman swings
  // Count It Twice and Hooked Pole from turn 1 (rule 139's flag swaps), so reading the debts changes nothing of his;
  // the screen said it made him dearer.
  it("a step swap that a flag swap in force already makes is not told", () => {
    const s = encounterOf(noir, { ...starter(noir, caseId("the_roofs")), flags: [flagId("ragman_warned")] }, 5);
    const step = screen(noir, s).beats.flatMap((b) => b.steps).find((x) => x.name === "Read out their debts");
    expect(step?.onFill).toBe("When it fills, every Debtor flees.");
    const ragman = screen(noir, s).enemies.find((e) => e.name === "The Ragman");
    expect(ragman).toBeDefined();
  });

  it("a step without an on-fill effect says nothing more", () => {
    const s = encounterOf(noir, starter(noir, caseId("wine_cellar")), 5);
    const steps = screen(noir, s).beats.flatMap((b) => b.steps);
    expect(steps.map((x) => x.onFill)).toEqual(steps.map(() => null));
  });
});
