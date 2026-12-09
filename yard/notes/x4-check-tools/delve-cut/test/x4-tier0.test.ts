// X4 check: Tier 0's invariants (sim bot.ts tier0Step, deep: the event fold, the JSON round trip, the forecast held)
// over the delve cut's fights and whole runs, by the random and greedy policies.
import { describe, expect, it } from "vitest";
import { caseId } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, playEncounter, playRun, rand, randomPolicy } from "../../../packages/sim/src/index.ts";
import { CASES, STARTER, game } from "../content/index.ts";

describe("Tier 0 on the delve cut", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every fight's every step holds Tier 0's invariants, deep`, () => {
      const out: string[] = [];
      for (const c of CASES)
        for (const seedN of [1, 2, 3]) {
          const s = encounterState(game, { caseId: caseId(c.id), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: `delve_${k}` as never, upgraded: false })), relics: [], flags: [], hp: 60 }, seedN);
          try {
            const r = playEncounter(game, s, rand(seedN), { cap: 400, deep: true, policy: policy as never });
            out.push(`${c.id}/${seedN}: ${JSON.stringify(r).slice(0, 80)}`);
          } catch (e) {
            out.push(`${c.id}/${seedN}: THREW ${String(e).slice(0, 300)}`);
          }
        }
      console.log(out.join("\n"));
      expect(out.filter((l) => l.includes("THREW"))).toEqual([]);
    });

  it("whole runs, greedy, deep", () => {
    const out: string[] = [];
    for (const seedN of [1, 2]) {
      try {
        const r = playRun(game, seedN, "regular", rand(seedN), { cap: 5000, deep: true, policy: greedyPolicy });
        out.push(`run ${seedN}: ${JSON.stringify(r).slice(0, 120)}`);
      } catch (e) {
        out.push(`run ${seedN}: THREW ${String(e).slice(0, 300)}`);
      }
    }
    console.log(out.join("\n"));
    expect(out.filter((l) => l.includes("THREW"))).toEqual([]);
  });
});
