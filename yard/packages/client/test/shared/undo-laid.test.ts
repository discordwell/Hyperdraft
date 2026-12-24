// Regression (a first player on a phone, 2026-12-24): with a card lying in a spend slot UNDO took back the act before it, and
// the card stayed where it lay. What was done last goes back first, and laying a card is something he did.

import { expect, it } from "vitest";
import type { CardUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { testStore } from "./store-runs.ts";

const open = () => {
  const { store, clock } = testStore();
  store.setSettings({ speed: "instant" });
  store.load(new Session(noir, firstTurnState(noir, "ninth_street_shakedown", {}), { mode: "run", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  store.timeline.finish();
  const hand = () => {
    const s = store.currentSession()!.obs().screen;
    return s.view === "encounter" ? s.hand.map((h) => h.uid as CardUid) : [];
  };
  const play = () => {
    const key = store.currentSession()!.obs().legal.find((l) => l.action.t === "play")!;
    store.press(key.key);
    clock.advance(1000);
    store.timeline.finish();
    return (key.action as { readonly card: CardUid }).card;
  };
  const spendable = () => [...store.spendable()] as CardUid[];
  return { store, hand, play, spendable, lies: () => store.getSnapshot().staging.spend };
};

it("UNDO takes the card back out of the spend slot, there with nothing else to take back too", () => {
  const { store, hand, spendable, lies } = open();
  expect(store.getSnapshot().undoDepth).toBe(0);
  const uid = spendable()[0]!;
  store.stage(uid);
  expect([lies(), store.getSnapshot().undoDepth]).toEqual([[uid], 1]);
  expect(store.getSnapshot().undoTakes).toMatch(/ put in a spend slot$/);
  expect(store.undo()).toBe(true);
  expect([lies(), store.getSnapshot().undoDepth, hand().includes(uid)]).toEqual([[], 0, true]);
  expect(store.undo()).toBe(false);
});

it("and takes things back in the order they were done, last first, whichever came first", () => {
  const { store, hand, play, spendable, lies } = open();
  const played = play();
  const uid = spendable()[0]!;
  store.stage(uid);
  store.undo();
  expect([lies(), hand().includes(played)]).toEqual([[], false]);
  store.undo();
  expect(hand()).toContain(played);
  // Laid first, and a card played after it: the play goes back, the card lies on; then the card.
  const first = spendable().find((u) => u !== played)!;
  store.stage(first);
  const next = play();
  store.undo();
  expect([lies(), hand().includes(next)]).toEqual([[first], true]);
  store.undo();
  expect(lies()).toEqual([]);
});
