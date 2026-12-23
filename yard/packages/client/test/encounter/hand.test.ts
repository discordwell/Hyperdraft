// The hand (SPEC §5.5, §6.1, §6.12): core order, a numbered slot per card,
// and staging never moves another card, because hand order decides Pairs
// (rule 91). Every move is keyboard-reachable: a number selects the card in
// that slot, S stages it, Left and Right walk the hand, P plays.

import { describe, expect, it } from "vitest";
import { encounterKey } from "../../src/encounter/keys.ts";
import type { CardUid } from "@yard/core";
import { RAISED, asideOf, handPlaces, placeAt, raisedRect } from "../../src/encounter/hand-places.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { enc, frameAt, s1, uidOf } from "./helpers.ts";

const press = (store: Store, key: string): boolean => encounterKey({ key, altKey: false } as KeyboardEvent, store, store.getSnapshot());

describe("the hand", () => {
  it("keeps every card's place when another is staged", () => {
    const { store } = s1();
    const frame = frameAt(1440, 900);
    const before = encounterModel(store.getSnapshot(), frame, store.game.content)!;
    store.stage(uidOf(store, "Shot of Rye"));
    const after = encounterModel(store.getSnapshot(), frame, store.game.content)!;
    expect(after.hand.map((h) => h.uid)).toEqual(enc(store).hand.map((h) => h.uid));
    expect(after.hand.map((h) => h.staged)).toEqual([false, true, false, false, false]);
    expect(after.layout.handCards).toEqual(before.layout.handCards);
  });

  // Regression (2026-12-22): only the row knew that it held its places, so after a play the aim line and the tutorial's
  // arrow started at the card beside the one they were about.
  it("keeps every card's place after a play while the pointer is over the hand, and lets go when it leaves", () => {
    const { store } = s1();
    const frame = frameAt(1440, 900);
    const model = () => encounterModel(store.getSnapshot(), frame, store.game.content)!;
    const places = handPlaces(store);
    places.move(true, null);
    const before = new Map(places.of(model()));
    store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === uidOf(store, "Jab"))!.key);
    store.timeline.finish();
    const after = model();
    expect(after.hand.length).toBeLessThan(before.size);
    for (const h of after.hand) expect(places.of(after).get(h.uid)).toEqual(before.get(h.uid));
    places.move(false, null);
    after.hand.forEach((h, i) => expect(places.of(after).get(h.uid)).toEqual(after.layout.handCards[i]));
  });

  it("gives the pointer to the place, not to the card that stands up in it, so nothing flickers at an edge", () => {
    const uid = (n: number) => n as unknown as CardUid;
    const at = (step: number) => Array.from({ length: 4 }, (_, i) => [uid(i), { x: 100 + i * step, y: 500, w: 150, h: 210 }] as const);
    const row = at(168);
    // A gap is halved between the two beside it; the card that is up has it no further to the side, only higher.
    expect(placeAt(row, { x: 258, y: 600 }, null)).toBe(uid(0));
    expect(placeAt(row, { x: 260, y: 600 }, uid(0))).toBe(uid(1));
    const above = { x: 170, y: raisedRect(row[0]![1]).y + 4 };
    expect(placeAt(row, above, null)).toBeNull();
    expect(placeAt(row, above, uid(0))).toBe(uid(0));
    // The clear strip under a risen card is still its own.
    expect(placeAt(row, { x: 170, y: 500 + 210 + RAISED.rise }, uid(0))).toBe(uid(0));
    // Side by side the neighbours make a little room; overlapped as much as they overlap, and the next ones half of it.
    expect([...asideOf(row, uid(1))]).toEqual([[uid(0), -14], [uid(2), 14], [uid(3), 7]]);
    expect([...asideOf(at(140), uid(1))]).toEqual([[uid(0), -24], [uid(2), 24], [uid(3), 12]]);
    expect(asideOf(at(60), uid(1)).get(uid(2))).toBe(RAISED.most);
    expect(placeAt(at(60), { x: 170, y: 600 }, uid(0))).toBe(uid(1));
  });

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
