// What END TURN's receipt says before the press of what ending the turn does (SPEC §5.8, §6.4, §6.8), from the core's plan.

import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { lostWhy, receiptRows } from "../../src/encounter/plan.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { shown } from "../shared/stands.ts";
import { assets, enc, render, s1, tagsWith, uidOf } from "./helpers.ts";
import type { CardUid } from "@yard/core";

beforeAll(assets);

describe("the spend clip", () => {
  // Regression (a player with a phone, 2026-12-24): the list said "Pickpocket: Jostle 6" of a man with 2 health and 4
  // Bleeding, whose own sign said that he will not live to act.
  it("lists no blow of a man who will not live to act", () => {
    const state = structuredClone(end(noir, firstTurnState(noir, "ninth_street_shakedown")));
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const then = (): string => {
      const { store } = shown(state);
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
  it("keeps a dead symbol struck in the slot, as it is in the hand", () => {
    const { store } = shown(firstTurnState(noir, "the_wire_chief"));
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

  // Regression (two whole runs on Hard, 2026-12-22): "No step left in this case takes key" stood under a step that asked for three keys next.
  it("says of a lost symbol that no step left takes it only when none does, the waiting ones too", () => {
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
});
