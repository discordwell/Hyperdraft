// Rule 113: a lead's hint symbol, checked against every hint section 6.5 and
// section 7.1 print. Unit: run layer (U5).

import { describe, expect, it } from "vitest";
import { caseId, enemyId, hintSymbol, stepKey } from "../src/index.ts";
import type { CaseDef, CaseStepDef, DefeatGoal, StepGoals, Sym, SymbolsGoal } from "../src/index.ts";

const sym = (count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal => ({ goal: "symbols", accepts, count });
const defeat = (enemy: string): DefeatGoal => ({ goal: "defeat", enemy: enemyId(enemy) });
const stepOf = (goals: StepGoals, i: number): CaseStepDef => ({ key: stepKey(`s${i}`), name: `s${i}`, goals, onFill: [], startProgress: [], at: 0.17, pose: "boot" });

function caseOf(steps: readonly [StepGoals, ...StepGoals[]], optional: SymbolsGoal | null = null): CaseDef {
  return {
    id: caseId("probe"), name: "probe", act: 1, tier: "normal", street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [], enemies: [],
    waves: [],
    scene: { name: "none", pattern: null },
    // Each step its own beat (rule 183).
    beats: [{ steps: [stepOf(steps[0], 0)] }, ...steps.slice(1).map((goals, i) => ({ steps: [stepOf(goals, i + 1)] as const }))],
    optional: optional === null ? null : { key: stepKey("opt"), name: "opt", goal: optional, reward: [] },
    rival: null, onClose: [], followUps: [],
  };
}

describe("hintSymbol (rule 113)", () => {
  it("Down in the Wine Cellar: lips, named by 2 steps", () => {
    expect(hintSymbol(caseOf([[sym(1, "lips")], [sym(2, "lens", "book")], [sym(2, "key")], [sym(1, "boot", "lips")]]))).toBe("lips");
  });

  it("the Ragman's Cart's last step: boot, the Defeat way counting as boot once for its step", () => {
    expect(hintSymbol(caseOf([[defeat("ragpicker"), sym(5, "boot", "lips")]]))).toBe("boot");
  });

  it("Smoke Over Tar Street: boot and key tie at 2, both first named by step 2, boot first in symbol order", () => {
    expect(hintSymbol(caseOf([[sym(2, "lens", "lips")], [sym(2, "key", "boot")], [sym(2, "boot", "key")]]))).toBe("boot");
  });

  it("Big Sal's Back Office: a five-way tie at 1, step 1 names key and lips, lips first in symbol order", () => {
    expect(hintSymbol(caseOf([[sym(3, "key", "lips")], [defeat("big_sal")], [sym(3, "lens", "book")]]))).toBe("lips");
  });

  it("the Ashworth Study: key, and the optional step does not count", () => {
    const study = caseOf([[sym(1, "lips", "key")], [sym(3, "lens", "book")], [sym(2, "key")]], sym(1, "lips"));
    expect(hintSymbol(study)).toBe("key");
  });
});
