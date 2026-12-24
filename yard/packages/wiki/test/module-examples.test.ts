// A game's module examples on the wiki (examples.ts `viewEncounterExample`, `ExampleWords`): an example whose checks
// read a module (`observed`, `carried`) is shown with the sentences the game's wiki data gives for them, at the moment of
// the replay they check; a module check the game words not is left unsaid and still checked; a check on a module's end
// of the turn is said by the game's words where it gives them. Played on X4's fixture game (the cairn and the echo).

import { describe, expect, it } from "vitest";
import type { ExampleSetup, MechCheck, ModuleExample } from "@yard/core";
import { cardId, caseId } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import type { ExampleWords } from "../src/examples.ts";
import { viewExample } from "../src/examples.ts";

const setup: ExampleSetup = {
  case: caseId("scaffold_first"),
  difficulty: "regular",
  hp: 60,
  gold: 0,
  deck: [
    { label: "S1", card: cardId("scaffold_strike"), upgraded: false },
    { label: "G1", card: cardId("scaffold_guard"), upgraded: false },
  ],
  relics: [],
  flags: [],
  shuffles: [["S1", "G1"]],
  picks: [],
  enemies: { D: 1 },
  mech: { cairn: { act: 1, stones: 10 } },
};

const checks: readonly MechCheck[] = [
  { check: "observed", id: "cairn", at: "height", is: 2 },
  { check: "carried", id: "cairn", at: "stones", is: 10 },
];
const example: ModuleExample = { id: "cairn-start", title: "The cairn starts 2 tall", teaches: [], setup, script: [{ expect: checks }] };

/** The cairn's words: its height as the screen shows it then, and nothing for what it carries. */
const words: ExampleWords = (c, at) => (c.check === "observed" && c.at === "height" ? `The cairn stands ${JSON.stringify((at.shown as { height: number }).height)} tall.` : null);

describe("a module's example on the wiki", () => {
  it("says each module check in the game's words, read at its moment, and leaves the rest unsaid", () => {
    const v = viewExample(fixture, example, words);
    expect(v.ok).toBe(true);
    expect(v.steps).toEqual([{ kind: "check", when: "now", sentences: ["The cairn stands 2 tall."], failed: [] }]);
    expect(v.caption).toEqual(["The cairn stands 2 tall."]);
  });

  it("still checks a module check it does not say", () => {
    const wrong: ModuleExample = { ...example, script: [{ expect: [{ check: "carried", id: "cairn", at: "stones", is: 11 }] }] };
    const v = viewExample(fixture, wrong);
    expect(v.ok).toBe(false);
    expect(v.steps).toEqual([{ kind: "check", when: "now", sentences: [], failed: [expect.stringContaining("carried cairn.stones 10")] }]);
  });
});
