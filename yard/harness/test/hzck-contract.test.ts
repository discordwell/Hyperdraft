// The checker's plant for LN381 (harness unit HZ check): the slice follows the core mechanic, not the tuning. On the
// third game's own contract (its pack read, never written): a module's numbers and every card's numbers leave the stamp
// as it was; a hook added to its defining module, or a promise reworded, moves it and says which.

import { describe, expect, it } from "vitest";
import { type ContractParts, contractChanges, contractOf, contractStamp, moduleShape } from "../jobs/contract.ts";
import { loadGame } from "../cmd/check.ts";

describe("the third game's contract", () => {
  it("stands for tuning and moves for a hook or a promise", async () => {
    const parts = await contractOf("beast");
    const stamp = contractStamp(parts);
    expect(parts.promises.length).toBeGreaterThan(0);
    const game = await loadGame("beast");
    const defining = (game as unknown as { rules: { mechanics: { defining: Record<string, unknown> } } }).rules.mechanics.defining;
    // Its tuning raised: the module's shape is the same.
    const tuned = { ...defining, tuning: { ...((defining["tuning"] as object | undefined) ?? {}), planted: 99 } };
    expect(JSON.stringify(moduleShape(tuned))).toBe(JSON.stringify(parts.modules["defining"]));
    // A hook added: the defining module's contract changed.
    const hooked: ContractParts = { ...parts, modules: { ...parts.modules, defining: moduleShape({ ...defining, hooks: { ...((defining["hooks"] as object | undefined) ?? {}), plantedHook: () => undefined } }) } };
    expect(contractStamp(hooked)).not.toBe(stamp);
    expect(contractChanges(parts, hooked)).toEqual(["the defining module's contract"]);
    // A promise reworded: the plan's promises changed.
    const reworded: ContractParts = { ...parts, promises: [`${parts.promises[0]!} (reworded)`, ...parts.promises.slice(1)] };
    expect(contractChanges(parts, reworded)).toEqual(["the plan's promises"]);
  });
});
