// Staged spends through a card's choice (the owner, 2026-12-06, BRIEF 5.12: "When I do card scry it shouldn't move
// cards that I've placed in the (I guess) symbol box back into the main deck"). While a choice waits no end of turn is
// legal, so the store's reconcile returned every staged card the moment a card opened a choice. Staging now survives every
// choice; after it, a staged card that can no longer be spent goes back with a line that says why.

import { expect, it } from "vitest";
import type { CardUid } from "@yard/core";
import { actionKey, spendAction } from "@yard/core";
import { enc, uidOf } from "../encounter/helpers.ts";
import { dealt, shown } from "./stands.ts";

/** A first turn with this hand and these on the draw pile, top first. */
function open(...cards: readonly string[]) {
  const { store, clock } = shown(dealt("ninth_street_shakedown", cards, { enemies: { Mugger: 1, Pickpocket: 2 } }));
  const press = (key: string) => {
    expect(store.press(key)).toBeNull();
    clock.advance(400);
  };
  return {
    store,
    staged: () => store.getSnapshot().staging.spend,
    play: (name: string) => press(actionKey({ t: "play", card: uidOf(store, name), target: null })),
    /** Answers the scry that waits, as shown or in the order made of it. */
    scry: (order: (uids: readonly CardUid[]) => readonly CardUid[] = (u) => u) => {
      const p = enc(store).pending;
      if (p?.choice !== "scryPlace") throw new Error("no scry");
      press(actionKey({ t: "scryPlace", window: [...order([...p.window, ...p.revealed].map((c) => c.uid))] }));
    },
  };
}
const PILE = ["snoop", "sweet_talk", "case_file", "gumshoe", "shot_of_rye"];

it("cards laid to be spent stay so while a scry waits and after it is answered, one scry on another", () => {
  const { store, staged, play, scry } = open("peephole", "peephole", "jab", "duck", "snoop", ...PILE);
  const laid = [uidOf(store, "Jab"), uidOf(store, "Duck")];
  for (const u of laid) store.stage(u);
  // The second stacks on the first, and discards a card that kept.
  for (const order of [undefined, (u: readonly CardUid[]) => u.slice(1)]) {
    play("Peephole");
    expect(staged()).toEqual(laid);
    scry(order);
    expect([staged(), store.getSnapshot().status]).toEqual([laid, null]);
  }
  expect(store.endTurnKey()).toBe(actionKey(spendAction([...laid].sort((a, b) => a - b))));
});

it("a card laid from the top of the pile that a later scry puts further down goes back, and says why", () => {
  const { store, staged, play, scry } = open("legman", "peephole", "peephole", "jab", "duck", ...PILE);
  play("Legman");
  play("Peephole");
  scry();
  const front = enc(store).window[0]!;
  store.stage(front.uid);
  play("Peephole");
  expect(staged()).toEqual([front.uid]);
  scry(([a, b, ...rest]) => [b!, a!, ...rest]);
  expect(enc(store).window[1]!.uid).toBe(front.uid);
  expect([staged(), store.getSnapshot().status]).toEqual([[], `${front.name} came out of its spend slot: it is further down your draw pile now.`]);
});
