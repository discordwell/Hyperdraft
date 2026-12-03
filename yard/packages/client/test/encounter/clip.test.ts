// The spend clip and END TURN (SPEC §5.8, §6.4, §6.8, acceptance S2): the
// screen says before the press what ending the turn does, every number from
// the core's sampled step. The spend limit is always in view.

import { describe, expect, it } from "vitest";
import { noir, wineCellarExample } from "@yard/content-noir";
import { endTurnExtras, endTurnLine, forecast } from "../../src/encounter/forecast.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, render, s1, tagsWith, uidOf } from "./helpers.ts";

describe("the spend clip", () => {
  it("says what S2's end of turn does: fills 2 steps, -5 HP, the rest of the hand discarded", async () => {
    await assets();
    const { store } = s1();
    store.stage(uidOf(store, "Shot of Rye"));
    store.stage(uidOf(store, "Case File"));
    const staged = store.getSnapshot().staging.spend;
    const p = store.currentSession()!.previewSpend(staged, false)!;
    const f = forecast(p, enc(store), staged);
    expect(endTurnLine(f, enc(store))).toBe("fills 2 steps · -5 HP");
    expect(f.fills).toEqual(["1 The landlady", "2 The loose floorboard"]);
    expect(f.discards).toEqual(["Jab", "Duck", "Jab"]);
    expect(endTurnExtras(f)).toEqual(["3 DISCARDED"]);
    expect(f.summary.hunchWilds).toBe(0);
    expect(f.summary.floorWilds).toBe(0);
    const markup = render(store);
    expect(markup).toContain("fills 2 steps · -5 HP");
    expect(markup).toContain("3 DISCARDED");
    expect(markup).toContain("2 OF 2 SPENDS");
    // Both staged cards sit in the clip, and their hand slots stay, saying where they went.
    for (const name of ["Shot of Rye", "Case File"]) {
      expect(tagsWith(markup, { "data-card-uid": String(uidOf(store, name)), "data-staged": "true" })).toHaveLength(1);
      expect(tagsWith(markup, { "data-ghost-uid": String(uidOf(store, name)) })).toHaveLength(1);
    }
    // Dotted rings and a dotted DONE on the two steps the spend fills, nothing on the third.
    expect(tagsWith(markup, { "data-ring": "ghost" })).toHaveLength(3);
    expect(tagsWith(markup, { "data-done": "preview" })).toHaveLength(2);
  });

  it("shows the spend limit with nothing staged", async () => {
    await assets();
    const { store } = s1();
    const markup = render(store);
    expect(markup).toContain("0 OF 2 SPENDS");
    expect(tagsWith(markup, { "data-slot": "0" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-slot": "1" })).toHaveLength(1);
  });

  it("reads CLOSE THE CASE, with no HP and no hand line, when the spend ends the encounter", async () => {
    await assets();
    // The wine cellar before its last action, which closes the case (SPEC §11.1 beat 10).
    const { store, clock } = testStore();
    const actions = wineCellarExample.script.filter((st) => "act" in st).length;
    store.load(exampleSession(noir, "wine-cellar", actions - 1));
    clock.advance(400);
    const closing = legalOf(store.getSnapshot().obs, "endTurn").find((l) => store.currentSession()!.previewSpend(l.action.spend, l.action.optionalFirst)?.closes === true);
    expect(closing).toBeDefined();
    store.setStaging(closing!.action.spend, closing!.action.optionalFirst);
    const p = store.currentSession()!.previewSpend(closing!.action.spend, closing!.action.optionalFirst)!;
    const f = forecast(p, enc(store), closing!.action.spend);
    expect(endTurnLine(f, enc(store))).toMatch(/^fills \d+ steps?$/);
    expect(endTurnExtras(f)).toEqual([]);
    const markup = render(store);
    expect(markup).toContain("CLOSE THE CASE");
    expect(tagsWith(markup, { "data-action-key": closing!.key.replace(/"/g, "&quot;") })).toHaveLength(1);
  });
});
