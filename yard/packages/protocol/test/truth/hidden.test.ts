// V34f (Smoked Glasses): the text screen says the enemies' intents are hidden
// and that Incoming is unknown, never that they do nothing (review R32).

import { describe, expect, it } from "vitest";
import { caseId, observe, relicId } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { encounterOf, gameWith, starter } from "./helpers.ts";

const noir = gameWith({});
const sal = (relics: string[]) => encounterOf(noir, { ...starter(noir, caseId("big_sals_back_office")), relics: relics.map(relicId), hp: 70 }, 3);

describe("hidden intents on the text screen", () => {
  it("with Smoked Glasses each enemy's intent reads hidden and Incoming reads unknown", () => {
    const lines = renderObservation(observe(noir, sal(["smoked_glasses"]))).split("\n");
    const enemies = lines.filter((l) => /^ {2}(Big Sal|Goon)( \d+)?:/.test(l));
    expect(enemies.length).toBeGreaterThan(0);
    for (const l of enemies) expect(l).toMatch(/; intent hidden$/);
    expect(lines).toContain("Incoming: unknown, enemy intents are hidden");
    expect(lines.join("\n")).not.toMatch(/(Big Sal|Goon)( \d+)?:.*does nothing/);
  });

  it("without it the same fight shows the intents and the number", () => {
    const text = renderObservation(observe(noir, sal([])));
    expect(text).toMatch(/Goon( 1)?: .*; intends /);
    expect(text).toMatch(/^Incoming: \d+, \d+ after Block$/m);
  });
});
