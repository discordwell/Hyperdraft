// The screen follows the mechanic, not the tuning (brief 5.46, LN381; harness unit HZ). The slice needs the mechanic in
// text and the style, not the probes; a step back to the mechanic sends it round, and a round of the mechanic in text
// does only when it changes the plan's promises or the modules' contract, never for a module's numbers or its rules'
// words.

import { describe, expect, it } from "vitest";
import { dependentsOf, stageOf } from "../graph.ts";
import { type ContractParts, contractChanges, contractOf, contractStamp, moduleShape } from "../jobs/contract.ts";
import { Tx, followContract, initState } from "../run/state.ts";

describe("the slice's place in the stage graph", () => {
  it("needs the mechanic in text and the style; the first stop needs the slice; Act 1 needs the probes", () => {
    expect(stageOf("T7").needs).toEqual(["T4", "T6"]);
    expect(stageOf("T8").needs).toEqual(["T7"]);
    expect(stageOf("A1").needs).toContain("T5");
    expect(stageOf("T5").lanes).toEqual(["gameplay"]);
    expect(stageOf("T7").lanes).toEqual(["graphics"]);
  });

  it("is sent round by a step back to the mechanic, and by the probes or a round of the mechanic in text not at all", () => {
    expect(dependentsOf("T3")).toEqual(expect.arrayContaining(["T4", "T5", "T7", "T8"]));
    expect(dependentsOf("T4")).not.toContain("T7");
    expect(dependentsOf("T4")).not.toContain("T8");
    expect(dependentsOf("T4")).toEqual(expect.arrayContaining(["T5", "A1"]));
    expect(dependentsOf("T5")).not.toContain("T7");
    expect(dependentsOf("T6")).toContain("T7");
  });

  it("goes round with every stage after it when the contract changed", () => {
    const s = initState({ game: "g", theme: "t", stops: [], created: "2026-12-14T00:00:00.000Z", harness: "N1", plan: { hours: 1 } as never, restartJob: false, proved: [] } as never, "2026-12-14T00:00:00.000Z");
    for (const id of ["T7", "T8"]) Object.assign(s.stages[id]!, { status: "done", started: "2026-12-14T01:00:00.000Z" });
    const tx = new Tx("2026-12-14T02:00:00.000Z");
    followContract(s, tx, "T7", "T4 round 2 changed the plan's promises");
    expect([s.stages["T7"]!.round, s.stages["T7"]!.status, s.stages["T8"]!.round]).toEqual([2, "pending", 2]);
    expect(tx.rows.some((r) => r.event === "stale" && String(r["why"]).includes("the plan's promises"))).toBe(true);
  });
});

describe("the mechanic's contract (harness/jobs/contract.ts)", () => {
  it("reads the first game's modules, and moves for a member or a promise, never for its numbers or its rules' words", async () => {
    const parts = await contractOf("stub");
    expect(parts.modules["defining"]?.id).toBe("case");
    const stamp = contractStamp(parts);
    // A module as tuning leaves it: its numbers and its rules' words changed, its members the same.
    const tuned = (m: Record<string, unknown>) => ({ ...m, tuning: { anything: 99 }, rules: (m["rules"] as { id: string; text: string }[]).map((r) => ({ ...r, text: `${r.text} (retuned)` })) });
    const mod = { id: "case", role: "defining", secondWay: true, writes: ["case"], rules: [{ id: "case.spend", text: "Spend 3." }], tuning: { spend: 3 }, hooks: { turnEnd: () => undefined }, endTurn: { menu: () => [], none: "" } };
    expect(JSON.stringify(moduleShape(tuned(mod)))).toBe(JSON.stringify(moduleShape(mod)));
    // A member added is a change of the contract, and says which module.
    const grown: ContractParts = { ...parts, modules: { ...parts.modules, defining: { ...parts.modules["defining"]!, members: [...parts.modules["defining"]!.members, "draw"].sort() } } };
    expect(contractStamp(grown)).not.toBe(stamp);
    expect(contractChanges(parts, grown)).toEqual(["the defining module's contract"]);
    const promised: ContractParts = { ...parts, promises: [...parts.promises, "a fight is won by its plan"] };
    expect(contractChanges(parts, promised)).toEqual(["the plan's promises"]);
    expect(contractChanges(parts, parts)).toEqual([]);
  });
});
