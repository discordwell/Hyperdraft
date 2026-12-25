// The hand (SPEC §5.5, §6.1, §6.12): core order, a numbered slot per card,
// and staging never moves another card, because hand order decides Pairs
// (rule 91). Every move is keyboard-reachable: a number selects the card in
// that slot, S stages it, Left and Right walk the hand, P plays.

import { describe, expect, it } from "vitest";
import { encounterKey } from "../../src/encounter/keys.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { enc, s1 } from "./helpers.ts";

const press = (store: Store, key: string): boolean => encounterKey({ key, altKey: false } as KeyboardEvent, store, store.getSnapshot());

describe("the hand", () => {

  it("reaches select, stage, walk and play from the keyboard, by the numbers the slots show", () => {
    const { store } = s1();
    const hand = enc(store).hand;
    expect(press(store, "2")).toBe(true);
    expect(store.getSnapshot().selected).toBe(hand[1]!.uid);
    press(store, "s");
    expect(store.getSnapshot().staging.spend).toEqual([hand[1]!.uid]);
    // Slot 3 is still Case File: staging Shot of Rye moved nothing.
    press(store, "3");
    expect(store.getSnapshot().selected).toBe(hand[2]!.uid);
    // Left skips the staged card in slot 2 and lands on slot 1.
    press(store, "ArrowLeft");
    expect(store.getSnapshot().selected).toBe(hand[0]!.uid);
    // P plays the selected Jab on the one Ragpicker.
    const hpBefore = enc(store).enemies[0]!.hp;
    press(store, "p");
    store.timeline.finish();
    expect(enc(store).enemies[0]!.hp).toBeLessThan(hpBefore);
    // The staged card is still staged after the play, in the clip.
    expect(store.getSnapshot().staging.spend).toEqual([hand[1]!.uid]);
    // Pressing a staged card's number returns it to the hand.
    const slot = enc(store).hand.findIndex((h) => h.uid === hand[1]!.uid);
    press(store, String(slot + 1));
    expect(store.getSnapshot().staging.spend).toEqual([]);
  });
});
