// The checker's plant for LN381 (harness unit HZ check): the slice follows the core mechanic, not the tuning. On the
// fixture game's own module as it loads (not a hand-made one): its tuning raised leaves the stamp as it was; a hook
// added to its defining module, or a promise added to the plan, moves it and says which.

import { describe, expect, it } from "vitest";
import { type ContractParts, contractChanges, contractOf, contractStamp, moduleShape } from "../jobs/contract.ts";
import { loadGame } from "../cmd/check.ts";

describe("the fixture game's contract", () => {
  it("stands for tuning and moves for a hook or a promise", async () => {
    const parts = await contractOf("stub");
    const stamp = contractStamp(parts);
    const game = await loadGame("stub");
    const defining = (game as unknown as { rules: { mechanics: { defining: Record<string, unknown> } } }).rules.mechanics.defining;
    // Its tuning raised: the module's shape is the same.
    const tuned = { ...defining, tuning: { ...((defining["tuning"] as object | undefined) ?? {}), planted: 99 } };
    expect(JSON.stringify(moduleShape(tuned))).toBe(JSON.stringify(parts.modules["defining"]));
    // A hook added: the defining module's contract changed.
    const hooked: ContractParts = { ...parts, modules: { ...parts.modules, defining: moduleShape({ ...defining, hooks: { ...((defining["hooks"] as object | undefined) ?? {}), plantedHook: () => undefined } }) } };
    expect(contractStamp(hooked)).not.toBe(stamp);
    expect(contractChanges(parts, hooked)).toEqual(["the defining module's contract"]);
    // A promise added: the plan's promises changed.
    const promised: ContractParts = { ...parts, promises: [...parts.promises, "A fight is won by the plan it was given."] };
    expect(contractChanges(parts, promised)).toEqual(["the plan's promises"]);
  });
});
