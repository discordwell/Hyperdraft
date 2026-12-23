// The crane's hook where the pitch leaves it (plan.ts `hookAsEnds`): the rule's sign and the mark on a man.

import { describe, expect, it } from "vitest";
import type { EncounterView } from "@yard/core";
import { buildExampleState, cardId, caseId, endTurnPlan, observe, spendPayload } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { hookAsEnds } from "../../src/encounter/plan.ts";

const fresh = buildExampleState(noir, { case: caseId("crates_off_the_molly_b"), act: 2, deck: Array.from({ length: 12 }, (_, i) => ({ label: `c${i}`, card: cardId("jab"), upgraded: false })) } as never);
const s = structuredClone(fresh);
if (s.screen.screen !== "encounter") throw new Error("no fight");
const first = s.screen.enc.progress.beats[0]!.steps[0]!;
const goal = first.def.goals[0]!;
if (goal.goal === "symbols") (first as { placed: number }).placed = goal.count - 1;
const v = observe(noir, s).screen as EncounterView;
const saysOf = (e: EncounterView) => (e.mech!["case"] as unknown as CaseView).says!;
const marked = (e: EncounterView) => e.enemies.filter((x) => x.traits?.some((t) => t.id === "under_the_hook")).map((x) => x.uid);

// Regression (a player, 2026-12-23): "The hook is over you" stood until the case was closed, and the crate fell on a Torpedo.
describe("the hook, with your pitch as it is", () => {
  it("stays where it is while no step fills", () => expect(hookAsEnds(v, endTurnPlan(noir, s, "")!)).toBe(v));

  it("is over the next man once a step will fill, on the sign and on him, and over nobody else", () => {
    const e = hookAsEnds(v, endTurnPlan(noir, s, spendPayload([v.hand[0]!.uid], false))!);
    const [, second] = v.enemies;
    expect(marked(v)).not.toEqual([second!.uid]);
    expect(marked(e)).toEqual([second!.uid]);
    expect([saysOf(e).sign.who, saysOf(e).short]).toEqual([second!.uid, `The hook is over ${second!.name}`]);
  });
});
