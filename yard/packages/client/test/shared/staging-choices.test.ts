// Staged spends through a card's choice (the owner, 2026-12-06, BRIEF 5.12: "When I do card scry it shouldn't move
// cards that I've placed in the (I guess) symbol box back into the main deck"). The staging is the client's (core
// never sees it until END TURN), and while a choice waits no end of turn is legal, so the store's reconcile returned
// every staged card the moment a card opened a choice, one by one, each with "returned: spend limit". Staging now
// survives every choice a card opens; after it, a staged card that left the hand or can no longer be spent goes back
// with a line that says why.

import { describe, expect, it } from "vitest";
import { actionKey } from "@yard/core";
import type { CardUid, EncounterView, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "./store-runs.ts";

const enc = (o: Observation | null): EncounterView => {
  if (o === null || o.screen.view !== "encounter") throw new Error("not in an encounter");
  return o.screen;
};
const uidOf = (e: EncounterView, name: string): CardUid => e.hand.find((h) => h.name === name)!.uid;

function opened(example: string, at = 0) {
  const { store, clock } = testStore();
  store.load(exampleSession(noir, example, at));
  clock.advance(1000);
  const press = (key: string) => {
    expect(store.press(key)).toBeNull();
    clock.advance(400);
  };
  return { store, press };
}

describe("staged spends through a card's choice", () => {
  it("stay staged while a scry waits and after it is answered, the scry stacking or not", () => {
    const { store, press } = opened("scry-stacks");
    let e = enc(store.getSnapshot().obs);
    const staged = [uidOf(e, "Jab"), uidOf(e, "Duck")];
    for (const u of staged) store.stage(u);
    expect(store.getSnapshot().staging.spend).toEqual(staged);
    const play = (name: string) => press(actionKey({ t: "play", card: uidOf(enc(store.getSnapshot().obs), name), target: null }));

    play("Peephole");
    e = enc(store.getSnapshot().obs);
    expect(e.pending?.choice).toBe("scryPlace");
    expect(store.getSnapshot().staging.spend).toEqual(staged);
    expect(store.getSnapshot().status).toBeNull();
    // The default answer: the cards as shown.
    if (e.pending?.choice !== "scryPlace") throw new Error("no scry");
    press(actionKey({ t: "scryPlace", window: [...e.pending.window, ...e.pending.revealed].map((c) => c.uid) }));
    expect(enc(store.getSnapshot().obs).pending).toBeNull();
    expect(store.getSnapshot().staging.spend).toEqual(staged);

    // A second scry, which stacks: discards one card the first kept.
    play("Peephole");
    e = enc(store.getSnapshot().obs);
    if (e.pending?.choice !== "scryPlace") throw new Error("no scry");
    expect(store.getSnapshot().staging.spend).toEqual(staged);
    press(actionKey({ t: "scryPlace", window: [...e.pending.window.slice(1), ...e.pending.revealed].map((c) => c.uid) }));
    expect(store.getSnapshot().staging.spend).toEqual(staged);
    expect(store.getSnapshot().status).toBeNull();
    // And the staged set is what END TURN sends.
    expect(store.endTurnKey()).toBe(actionKey({ t: "endTurn", spend: [...staged].sort((a, b) => a - b), optionalFirst: false }));
  });

  it("stay staged through a hand choice; a staged card the choice takes goes back with why", () => {
    const { store, press } = opened("scry-stacks");
    let e = enc(store.getSnapshot().obs);
    const jab = uidOf(e, "Jab");
    const duck = uidOf(e, "Duck");
    store.stage(jab);
    store.stage(duck);
    // Stack the Deck: scry 3, then put a card from the hand on top.
    press(actionKey({ t: "play", card: uidOf(e, "Stack the Deck"), target: null }));
    e = enc(store.getSnapshot().obs);
    if (e.pending?.choice !== "scryPlace") throw new Error("no scry");
    press(actionKey({ t: "scryPlace", window: [...e.pending.window, ...e.pending.revealed].map((c) => c.uid) }));
    e = enc(store.getSnapshot().obs);
    expect(e.pending?.choice).toBe("topdeck");
    expect(store.getSnapshot().staging.spend).toEqual([jab, duck]);
    // The choice takes the staged Jab: it is on top of the draw pile now, and the line says so.
    press(actionKey({ t: "chooseCard", card: jab }));
    e = enc(store.getSnapshot().obs);
    expect(e.pending).toBeNull();
    expect(store.getSnapshot().staging.spend).toEqual([duck]);
    expect(store.getSnapshot().status).toBe("Jab is no longer staged: it went on top of your draw pile.");
  });
});
