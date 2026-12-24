// What the map says of the two an act holds in store (core observe.ts `AheadPerson.hint`): the symbol his case asks for
// most, as on a lead, so that a card can be chosen for him. The owner, 2026-12-24: "sometimes when you're taking a card,
// you have to decide on the map." Whoever may still be fought in another form that asks for another says nothing.

import { describe, expect, it } from "vitest";
import type { CaseId, FlagId, RunState } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { aheadView } from "../../core/src/observe.ts";
import { bossCase } from "../../core/src/run/days.ts";
import { bossesOf, midpointsOf } from "../../core/src/run/deal.ts";
import { caseHint, leadHints } from "../../core/src/run/leads.ts";
import { noir } from "../src/index.ts";

/** A run dealt that boss and that midpoint for an act, on its second day. */
function dealt(act: 1 | 2 | 3, places: { readonly boss?: CaseId; readonly midpoint?: string }, flags: readonly string[] = []): RunState {
  const { run } = newRun(noir, { seed: seed(1), difficulty: "regular" });
  return { ...run, act, day: 2, flags: flags as FlagId[], deal: { last: [], ...run.deal, places: { ...run.deal?.places, [act]: places } } } as RunState;
}
const boss = (run: RunState) => aheadView(noir, run).people.boss;

describe("what the map says of who waits in the act", () => {
  it("is his case's own hint, for every midpoint, and for every boss with one form or whose forms ask alike", () => {
    for (const a of noir.content.acts) {
      for (const lead of midpointsOf(a)) {
        const mid = aheadView(noir, dealt(a.act as 1 | 2 | 3, { midpoint: lead })).people.midpoint;
        expect([lead, mid?.hint]).toEqual([lead, leadHints(noir, noir.content.leads[lead]!)[0]]);
      }
      for (const b of bossesOf(a)) {
        const asks = new Set([...b.variants.map((v) => v.case), b.fallback].map((c) => caseHint(noir.content.cases[c]!)));
        const run = dealt(a.act as 1 | 2 | 3, { boss: b.fallback });
        expect([b.fallback, boss(run).hint]).toEqual([b.fallback, asks.size === 1 ? [...asks][0] : null]);
      }
    }
  });

  it("says nothing of the Ragman until he is warned, for warned he is another case, and then what that asks for", () => {
    const { fallback } = noir.content.acts[0].boss;
    for (const flags of [[], ["sorkin_tickets"]]) expect(boss(dealt(1, { boss: fallback }, flags)).hint).toBeNull();
    const warned = dealt(1, { boss: fallback }, ["ragman_warned"]);
    expect(boss(warned).hint).toBe(caseHint(noir.content.cases[bossCase(noir, warned)]!));
    expect(boss(warned).hint).not.toBeNull();
  });
});
