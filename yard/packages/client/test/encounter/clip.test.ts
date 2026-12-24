// The spend clip and END TURN (SPEC §5.8, §6.4, §6.8, acceptance S2; ui-v2
// D19): the screen shows before the press what ending the turn does, every
// number and symbol from the core's plan (endTurnPlan), and no words at rest:
// the spend limit is the number of dashed slots, a staged card sits in its
// slot as a small card with its symbols, nothing stands under END TURN, and the
// hand's fate is a row of END TURN's forecast. Regression (screen look 1 and
// C4, 2026-12-04): the table printed "SPEND AT END OF TURN", "0 OF 2 SPENDS",
// SPEND 1 and 2, THEN chips and a line under END TURN, 21 to 24 words a screen.

import { describe, expect, it } from "vitest";
import { noir, wineCellarExample } from "@yard/content-noir";
import { lostWhy, receiptRows } from "../../src/encounter/plan.ts";
import { spendSlotRects } from "../../src/shared/layout/encounter.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession, firstTurnSession, firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, render, s1, tagsWith, uidOf } from "./helpers.ts";
import type { CardUid, GameState } from "@yard/core";
import { parseSpendPayload, step } from "@yard/core";

/** The visible text of markup, tags and entities gone. */
const textOf = (markup: string): string => markup.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("the spend clip", () => {
  it("draws S2's end of turn as the two cards in their slots, the hand's places empty, and the hand's fate in the forecast", async () => {
    await assets();
    const { store } = s1();
    store.stage(uidOf(store, "Shot of Rye"));
    store.stage(uidOf(store, "Case File"));
    const staged = store.getSnapshot().staging.spend;
    const p = store.currentSession()!.plan(staged, false)!;
    expect(p.landing.filled.map((f) => f.step)).toEqual(["who_sent_you", "the_loose_floorboard"]);
    // The rest of seed 1's opening hand, in hand order (dealt by rule 129's keyed shuffle since 2026-12-03).
    const rows = new Map(receiptRows(p, enc(store), staged, [], (u) => `Enemy ${u}`));
    expect(rows.get("HAND")).toBe("Jab, Jab, Duck to the discard pile");
    expect(rows.get("CASE")).toBe("Ask who sent them: 1, fills; The loose floorboard: 2, fills");
    expect([p.landing.hunch, p.landing.floor]).toEqual([0, 0]);
    const markup = render(store);
    // Both staged cards sit in the slots, in staging order; their hand places stay, empty.
    staged.forEach((uid, i) => {
      expect(tagsWith(markup, { "data-card-uid": String(uid), "data-staged": "true", "data-slot": String(i) })).toHaveLength(1);
      expect(tagsWith(markup, { "data-ghost-uid": String(uid) })).toHaveLength(1);
    });
    // No word of the old clip, nothing under END TURN.
    const text = textOf(markup);
    for (const gone of ["SPEND AT END OF TURN", "OF 2 SPENDS", "SPEND 1", "IN THE CLIP", "press to return", "DISCARDED", "fills 2 steps"]) expect(text).not.toContain(gone);
    // UNDO says its name (the owner, 2026-12-22: "UNDO as a word").
    expect(text).toContain("UNDO");
    expect(markup).not.toContain("data-end-turn-line");
    // Ghost pips (ui-v2 D9) on the two steps the spend fills, both marked as filled by it, nothing on the third.
    expect(tagsWith(markup, { "data-pip": "ghost" })).toHaveLength(3);
    expect(tagsWith(markup, { "data-ghost-done": "true" })).toHaveLength(2);
  });

  // Regression (a player with a phone, 2026-12-24): the list said "Pickpocket: Jostle 6" of a man with 2 health and 4
  // Bleeding, whose own sign said that he will not live to act.
  it("lists no blow of a man who will not live to act", async () => {
    await assets();
    const second = step(noir, firstTurnState(noir, "ninth_street_shakedown"), { t: "endTurn", payload: "" as never });
    if (!second.ok) throw new Error("no second turn");
    const state = structuredClone(second.state) as GameState;
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const { store } = testStore();
    const then = (): string => {
      store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      return new Map(receiptRows(store.currentSession()!.plan([], false)!, enc(store), [], [], (u) => `Enemy ${u}`)).get("THEN")!;
    };
    const [first, ...others] = state.screen.enc.enemies;
    expect(then()).toContain(`Enemy ${first!.uid}: `);
    first!.hp = 2;
    first!.statuses.bleeding = 4;
    expect(then()).not.toContain(`Enemy ${first!.uid}: `);
    for (const o of others) expect(then()).toContain(`Enemy ${o.uid}: `);
  });

  // Regression (a player, 2026-12-23): in the Wire Chief's room a dead symbol went into a slot as no symbol at all, whose
  // words promised a wild for it.
  it("keeps a dead symbol struck in the slot, as it is in the hand", async () => {
    await assets();
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_wire_chief" as never));
    const jab = () => enc(store).hand.find((h) => h.name === "Jab")!.uid as CardUid;
    store.stage(jab());
    expect(store.press(store.endTurnKey()!)).toBeNull();
    store.timeline.finish();
    const struck = () => tagsWith(render(store), { "data-struck": "boot" }).length;
    const inHand = struck();
    expect(inHand).toBeGreaterThan(0);
    store.stage(enc(store).hand.find((h) => h.struck?.includes("boot") === true)!.uid as CardUid);
    expect(struck()).toBe(inHand);
  });

  it("shows the spend limit as that many empty slots with nothing staged, and says nothing of spends", async () => {
    await assets();
    const { store } = s1();
    const markup = render(store);
    expect(enc(store).spendLimit).toBe(2);
    expect(tagsWith(markup, { "data-slot": "0" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-slot": "1" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-slot": "2" })).toHaveLength(0);
    expect(markup).not.toContain("data-struck-symbol=");
    expect(markup).not.toContain("data-floor=");
  });

  // Regression (two whole runs on Hard, 2026-12-22): "No step left in this case takes key" stood under a step that asked for three keys next.
  it("says of a lost symbol that no step left takes it only when none does, the waiting ones too", async () => {
    await assets();
    const { store } = s1();
    // A Duck is a key: neither open step takes one, and Down the stairs, which waits, does.
    store.stage(uidOf(store, "Duck"));
    const staged = store.getSnapshot().staging.spend;
    const p = store.currentSession()!.plan(staged, false)!;
    expect(p.landing.lost).toEqual({ symbols: ["key"], wilds: 0 });
    expect(new Map(receiptRows(p, enc(store), staged, [], (u) => `Enemy ${u}`)).get("LOST")).toBe("key. No open step takes it, and a step that waits takes nothing yet.");
    // Lips go on the first step alone, and once it is behind you nothing asks for them.
    expect(lostWhy({ ...p.landing, lost: { symbols: ["lips"], wilds: 0 } }, enc(store), "lips")).toBe("No step left in this case takes lips.");
  });

  it("reads CLOSE THE CASE when the spend ends the encounter, with nothing under it", async () => {
    await assets();
    // The wine cellar before its last action, which closes the case (SPEC §11.1 beat 10).
    const { store, clock } = testStore();
    const actions = wineCellarExample.script.filter((st) => "act" in st).length;
    store.load(exampleSession(noir, "wine-cellar", actions - 1));
    clock.advance(400);
    const closing = legalOf(store.getSnapshot().obs, "endTurn").find((l) => store.currentSession()!.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst)?.closes === true);
    expect(closing).toBeDefined();
    store.setStaging(parseSpendPayload(closing!.action.payload)!.spend, parseSpendPayload(closing!.action.payload)!.optionalFirst);
    const markup = render(store);
    expect(markup).toContain("CLOSE THE CASE");
    expect(markup).not.toContain("data-end-turn-line");
    expect(tagsWith(markup, { "data-action-key": closing!.key.replace(/"/g, "&quot;") })).toHaveLength(1);
  });
});

// The slots come from one call for the layout and the clip: the spend limit's, and one more a card would open.
describe("the spend slots", () => {
  it("stand in one row in the middle of the clip's top, all smaller together when there are more than fit", () => {
    const clip = { x: 1192, y: 666, w: 236, h: 226 };
    const slot = { w: 68, h: 90 };
    for (const n of [1, 2, 3, 4, 5]) {
      const r = spendSlotRects(clip, slot, n);
      expect(new Set(r.map((x) => x.y))).toEqual(new Set([clip.y + 14]));
      expect(r[0]!.w).toBeCloseTo(Math.min(slot.w, (clip.w - 14) / n - 14), 6);
      expect(r.every((x, i) => x.x >= clip.x && x.x + x.w <= clip.x + clip.w - 8 + 1e-6 && (i === 0 || x.x >= r[i - 1]!.x + r[i - 1]!.w + 8 - 1e-6))).toBe(true);
    }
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
    const empty = legalOf(store.getSnapshot().obs!, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!.key;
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
