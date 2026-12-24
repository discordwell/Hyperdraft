// Every Man Has His Price on the page: beside what a man asks for himself stands a second box that takes any other card,
// and none of it changes what a card does on him or in the room.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { CardUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import { answerKey } from "../../src/encounter/answer.ts";
import { askedOf } from "../../src/encounter/asked.ts";
import { dragOf, drop, hitTest, placeTakes } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { boxAt, bribeAt, manAt, placesOf } from "../../src/encounter/places.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { edit, enc as stateOf, end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

const PRICE = "every_man_has_his_price";
const HAND = { x: 700, y: 700, w: 150, h: 210 };
const model = (store: Store) => encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
const uidOf = (store: Store, card: string) => enc(store).hand.find((h) => h.card === card)!.uid as CardUid;
const foe = (store: Store, name: string) => enc(store).enemies.find((e) => e.name === name)!;
/** The boxes on the page that take the card in his hand, by whose they are and which. */
const lit = (markup: string) => tagsWith(markup, { "data-answer-takes": "true" }).map((t) => `${/data-answer-of="(\d+)"/.exec(t)![1]}${t.includes("data-answer-bribe") ? " paid" : ""}`).sort();

/** At the Gilded Bell on turn 2, the Habit in play: the Bouncer asks for lips, the men beside him for nothing. */
function bell(upgraded = false, held?: string): Store {
  const { store, clock } = testStore();
  store.setSettings({ speed: "instant" });
  const second = end(noir, firstTurnState(noir, "last_call_at_the_gilded_bell", { day: 14, cards: ["jab", "duck", "case_file", "jab", "duck", "case_file", "jab", "duck", "case_file", "jab"] }));
  const state = edit(second, (s) => {
    const piles = stateOf(s).piles;
    const uid = piles.unseen.pop()!;
    s.run.deck[uid] = { ...s.run.deck[uid]!, card: PRICE as never, tier: upgraded ? 1 : 0 } as never;
    piles.habits.push(uid);
    if (held !== undefined) for (const [at, card] of [[-1, held], [-2, "jab"]] as const) s.run.deck[piles.hand.at(at)!.uid] = { ...s.run.deck[piles.hand.at(at)!.uid]!, card } as never;
  });
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  store.timeline.finish();
  return store;
}

beforeAll(async () => {
  vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} });
  await assets();
});
afterAll(() => void vi.unstubAllGlobals());

describe("the box of a man who has his price", () => {
  it("lights for any card but one he asks for himself, which has his own, on a desk and on a phone", () => {
    const store = bell();
    const he = foe(store, "Bouncer").uid;
    const others = enc(store).enemies.flatMap((e) => (e.uid === he || e.justIn || e.intent === null ? [] : [e.uid]));
    // The flatfoot does nothing this turn: he has no box, though the rules would take a card for him.
    expect(enc(store).enemies.some((e) => e.intent === null && e.bribe !== undefined)).toBe(true);
    expect(others.length).toBeGreaterThan(0);
    const other = others[0]!;
    const want = { jab: [`${he} paid`, ...others.map((o) => `${o} paid`)], duck: [`${he}`, ...others.map((o) => `${o} paid`)] };
    for (const [card, boxes] of Object.entries(want)) {
      const uid = uidOf(store, card);
      for (const frame of [frameAt(1728, 934), phoneFrame()]) {
        dragOf(store).set({ uid, from: "hand", x: 800, y: 500, took: HAND, home: HAND, zone: null, target: null });
        expect(lit(render(store, frame)), card).toEqual(boxes.sort());
        dragOf(store).set(null);
      }
      expect(lit(render(store)), "nothing in his hand").toEqual([]);
    }
    const duck = placesOf(store, model(store), uidOf(store, "duck"));
    expect([duck.has(boxAt(he, false)), duck.has(bribeAt(he)), duck.has(boxAt(other, false)), duck.has(bribeAt(other))]).toEqual([true, false, false, true]);
  });

  it("leaves the man himself to what the card does: a blow hits him, a card for the room plays", () => {
    const store = bell();
    const m = model(store);
    const other = enc(store).enemies.findIndex((e) => e.name !== "Bouncer" && !e.justIn);
    const uid = enc(store).enemies[other]!.uid;
    const slot = m.layout.enemySlots[other]!;
    const on = (card: string) => hitTest(m, placesOf(store, m, uidOf(store, card)), slot.x + slot.w / 2, slot.y + slot.h / 2);
    expect(on("jab")).toEqual({ zone: "play", target: uid });
    expect(on("case_file")).toEqual({ zone: "play", target: null });
    expect(placesOf(store, m, uidOf(store, "case_file")).has(manAt(uid))).toBe(false);
    const box = placeTakes(m, placesOf(store, m, uidOf(store, "jab")), { answerOf: String(uid), answerBribe: "1" });
    expect(box).toEqual({ zone: "answer", target: uid });
    // Over it his move is struck out, and let go there he does nothing, unhurt.
    dragOf(store).set({ uid: uidOf(store, "jab"), from: "hand", x: 800, y: 500, took: HAND, home: HAND, zone: "answer", target: uid });
    expect(render(store)).toContain(`aria-label="Stopped. ${m.enemyName(uid)} does nothing this turn."`);
    dragOf(store).set(null);
    const { hp } = enc(store).enemies[other]!;
    expect(drop(store, m, { uid: uidOf(store, "jab"), from: "hand", x: 0, y: 0, zone: "answer", target: uid })).toBe("played");
    store.timeline.finish();
    const after = enc(store).enemies[other]!;
    expect([after.hp, after.intent?.hesitate, after.bribe]).toEqual([hp, true, undefined]);
    store.undo();
    store.timeline.finish();
    expect(enc(store).enemies[other]!.bribe?.left).toBe(1);
  });

  it("takes the card The Old One-Two asks for, which costs none of the turn's spends", () => {
    const store = bell(false, "the_old_one_two");
    const he = foe(store, "Bouncer").uid;
    const m = () => model(store);
    store.press(m().playsOf(uidOf(store, "the_old_one_two")).find((o) => o.target === he)!.key);
    store.timeline.finish();
    const asked = askedOf(m())[0]!.card;
    const places = placesOf(store, m(), asked);
    expect(places.get(bribeAt(he))?.goes).toEqual({ zone: "now", target: he });
    const limit = enc(store).spendLimit;
    expect(drop(store, m(), { uid: asked, from: "hand", x: 0, y: 0, zone: "now", target: he })).toBe("played");
    store.timeline.finish();
    expect([foe(store, "Bouncer").intent?.hesitate, enc(store).spendLimit]).toEqual([true, limit]);
  });

  it("takes the raised card by a press, says how often still where that is more than once, and is gone once it is used up", () => {
    const store = bell(true);
    const uid = foe(store, "Bouncer").uid;
    const paid = () => tagsWith(render(store), { "data-answer-of": String(uid) }).filter((t) => t.includes("data-answer-bribe"));
    expect(paid()).toHaveLength(1);
    expect(paid()[0]).toContain('data-answer-bribe="2"');
    expect(paid()[0]).not.toContain("data-action-key");
    store.select(uidOf(store, "jab"));
    expect(paid()[0]).toContain(`data-action-key="${answerKey(uid, uidOf(store, "jab"))}"`);
    store.press(answerKey(uid, uidOf(store, "jab")));
    store.timeline.finish();
    expect(paid()).toEqual([]);
    const plain = bell();
    plain.press(answerKey(uid, uidOf(plain, "jab")));
    plain.timeline.finish();
    expect(enc(plain).spendLimit).toBe(enc(bell()).spendLimit - 1);
  });
});
