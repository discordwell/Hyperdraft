// The spend clip and END TURN (SPEC §5.8, §6.4, §6.8, acceptance S2): the
// screen says before the press what ending the turn does, every number from
// the core's plan (endTurnPlan). The spend limit is always in view.

import { describe, expect, it } from "vitest";
import { noir, wineCellarExample } from "@yard/content-noir";
import { endTurnExtras, endTurnLine, receiptRows } from "../../src/encounter/plan.ts";
import { clipSlots, rowsTop } from "../../src/encounter/SpendClip.tsx";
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
    const p = store.currentSession()!.plan(staged, false)!;
    expect(endTurnLine(p, enc(store))).toBe("fills 2 steps · -5 HP");
    expect(p.landing.filled.map((f) => f.step)).toEqual(["who_sent_you", "the_loose_floorboard"]);
    // The rest of seed 1's opening hand, in hand order (dealt by rule 129's keyed shuffle since 2026-12-03).
    const rows = new Map(receiptRows(p, enc(store), staged, [], (u) => `Enemy ${u}`));
    expect(rows.get("HAND")).toBe("Jab, Jab, Duck to the discard pile");
    expect(rows.get("CASE")).toBe("1 on 1 Who sent you, which fills; 2 on 2 The loose floorboard, which fills");
    expect(endTurnExtras(p, enc(store), staged)).toEqual(["3 DISCARDED"]);
    expect([p.landing.hunch, p.landing.floor]).toEqual([0, 0]);
    const markup = render(store);
    expect(markup).toContain("fills 2 steps · -5 HP");
    expect(markup).toContain("3 DISCARDED");
    expect(markup).toContain("2 OF 2 SPENDS");
    // Both staged cards sit in the clip, and their hand slots stay, saying where they went.
    for (const name of ["Shot of Rye", "Case File"]) {
      expect(tagsWith(markup, { "data-card-uid": String(uidOf(store, name)), "data-staged": "true" })).toHaveLength(1);
      expect(tagsWith(markup, { "data-ghost-uid": String(uidOf(store, name)) })).toHaveLength(1);
    }
    // Ghost pips (ui-v2 D9) on the two steps the spend fills, both marked as filled by it, nothing on the third.
    expect(tagsWith(markup, { "data-pip": "ghost" })).toHaveLength(3);
    expect(tagsWith(markup, { "data-ghost-done": "true" })).toHaveLength(2);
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
    const closing = legalOf(store.getSnapshot().obs, "endTurn").find((l) => store.currentSession()!.plan(l.action.spend, l.action.optionalFirst)?.closes === true);
    expect(closing).toBeDefined();
    store.setStaging(closing!.action.spend, closing!.action.optionalFirst);
    const p = store.currentSession()!.plan(closing!.action.spend, closing!.action.optionalFirst)!;
    expect(endTurnLine(p, enc(store))).toMatch(/^fills \d+ steps?$/);
    expect(endTurnExtras(p, enc(store), closing!.action.spend)).toEqual([]);
    const markup = render(store);
    expect(markup).toContain("CLOSE THE CASE");
    expect(tagsWith(markup, { "data-action-key": closing!.key.replace(/"/g, "&quot;") })).toHaveLength(1);
  });
});

// Regression (2026-12-03): at a spend limit of 0 (the full-hand example at 1024) the clip has no slot, and the rows
// meant to sit under the slots started under the clip's top edge, printing DRUNK over "SPEND AT END OF TURN".
describe("the clip's rows", () => {
  it("start under the header when no slot is open, and under the last slot otherwise", () => {
    const clip = { x: 792, y: 508, w: 220, h: 252 };
    expect(rowsTop(clip, clipSlots(clip, 56, 0))).toBeGreaterThanOrEqual(clip.y + 26);
    const two = clipSlots(clip, 56, 2);
    expect(rowsTop(clip, two)).toBe(two[1]!.y + 56 + 6);
  });
});

// SPEC §6.8: in the player's first encounter of their first run, END TURN with nothing staged, while one card alone
// would place a symbol on the current step, first asks "End without spending? Your hand is discarded."
describe("the first encounter's empty end of turn", () => {
  const firstRun = () => {
    const t = testStore();
    t.store.newRun("regular", { seed: 1, coldOpen: "somebodys_been_in_her_room" });
    t.clock.advance(1000);
    t.store.timeline.finish();
    t.clock.advance(400);
    return t;
  };

  it("asks first when a single spend would place a symbol, and not once a card is staged", async () => {
    await assets();
    const { store } = firstRun();
    const empty = legalOf(store.getSnapshot().obs!, "endTurn").find((l) => l.action.spend.length === 0)!.key;
    let markup = render(store);
    expect(markup).toContain('data-control="end-turn-arm"');
    // The arm button carries the key it will send (SPEC §14.1), and asks before sending it.
    expect(tagsWith(markup, { "data-action-key": empty, "data-arms": "ask" })).toHaveLength(1);
    store.stage(uidOf(store, "Shot of Rye"));
    markup = render(store);
    expect(markup).not.toContain('data-control="end-turn-arm"');
  });

  it("does not ask in a fixture or a later run", async () => {
    await assets();
    const { store } = s1();
    expect(render(store)).not.toContain('data-control="end-turn-arm"');
  });
});
