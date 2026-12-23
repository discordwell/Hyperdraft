// The hand (SPEC §5.5, §6.1, §6.12): core order, a numbered slot per card,
// and staging never moves another card, because hand order decides Pairs
// (rule 91). Every move is keyboard-reachable: a number selects the card in
// that slot, S stages it, Left and Right walk the hand, P plays.

import { describe, expect, it } from "vitest";
import { controlsAcross } from "../../src/encounter/HandCard.tsx";
import { encounterKey } from "../../src/encounter/keys.ts";
import { handPlaces } from "../../src/encounter/hand-places.ts";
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

  // Regression (a reviewer's film, 2026-12-23): the first card's SPEND lay whole on the picture of the card beside it.
  it("stands a chosen card's controls half on it, and at the row's ends within its own width", () => {
    const row = { x: 200, w: 1200 };
    const at = (x: number) => controlsAcross({ x, y: 600, w: 190, h: 265 }, row);
    for (const x of [200, 400, 700, 1000, 1210]) {
      const c = at(x);
      expect([c.x >= row.x, c.x + c.w <= row.x + row.w], `card at ${x}`).toEqual([true, true]);
      expect(c.x + c.w / 2, `card at ${x}`).toBe(x + 95);
      // Each of the two reaches over the next card with less than half of itself.
      expect(x - c.x, `card at ${x}`).toBeLessThan(c.w / 4);
    }
    expect([at(200), at(1210)]).toEqual([{ x: 200, w: 190 }, { x: 1210, w: 190 }]);
  });

  // Regression (2026-12-22): only the row knew that it held its places, so after a play the aim line and the tutorial's
  // arrow started at the card beside the one they were about.
  it("keeps the card under the pointer in its place after a play, for whoever asks, and lets go when the pointer leaves", () => {
    const { store } = s1();
    const frame = frameAt(1440, 900);
    const model = () => encounterModel(store.getSnapshot(), frame, store.game.content)!;
    const places = handPlaces(store);
    const jab = uidOf(store, "Jab");
    const rest = [...places.of(model())].findLast(([uid]) => uid !== jab)!;
    const [on, r] = rest;
    places.move(true, { x: r.x + r.w / 2, y: r.y + r.h / 2 });
    expect(places.pointed()).toBe(on);
    store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === jab)!.key);
    store.timeline.finish();
    const after = model();
    expect(after.hand.map((h) => h.uid)).not.toContain(jab);
    const now = places.of(after).get(on)!;
    expect(Math.abs(now.x - r.x), "it lies where it lay, to the pixel").toBeLessThan(1);
    expect({ ...now, x: r.x }).toEqual(r);
    expect(places.pointed()).toBe(on);
    places.move(false, null);
    after.hand.forEach((h, i) => expect(places.of(after).get(h.uid)).toEqual(after.layout.handCards[i]));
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
