// Staged spends through a card's choice (the owner, 2026-12-06, BRIEF 5.12: "When I do card scry it shouldn't move
// cards that I've placed in the (I guess) symbol box back into the main deck"). The staging is the client's (core
// never sees it until END TURN), and while a choice waits no end of turn is legal, so the store's reconcile returned
// every staged card the moment a card opened a choice, one by one, each with "returned: spend limit". Staging now
// survives every choice a card opens; after it, a staged card that left the hand or can no longer be spent goes back
// with a line that says why.

import { describe, expect, it } from "vitest";
import { actionKey, buildExampleState, cardId, caseId, spendAction } from "@yard/core";
import type { CardDef, CardUid, EncounterView, Game, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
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

/** A first turn with the hand and draw pile given, top first. */
function dealt(game: Game, cards: readonly string[]) {
  const { store, clock } = testStore();
  const setup = {
    difficulty: "regular" as const,
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
    case: caseId("ninth_street_shakedown"),
    deck: cards.map((id, i) => ({ label: `${id}${i}`, card: cardId(id), upgraded: false })),
    shuffles: [cards.map((id, i) => `${id}${i}`)],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  };
  store.load(new Session(game, buildExampleState(game, setup), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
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
    expect(store.endTurnKey()).toBe(actionKey(spendAction([...staged].sort((a, b) => a - b))));
  });

  it("stay staged through a hand choice; a staged card the choice takes goes back with why", () => {
    const { store, press } = dealt(noir, ["stack_the_deck", "jab", "duck", "snoop", "sweet_talk"]);
    let e = enc(store.getSnapshot().obs);
    const jab = uidOf(e, "Jab");
    const duck = uidOf(e, "Duck");
    store.stage(jab);
    store.stage(duck);
    // Stack the Deck: put cards from the hand on top.
    press(actionKey({ t: "play", card: uidOf(e, "Stack the Deck"), target: null }));
    e = enc(store.getSnapshot().obs);
    expect(e.pending?.choice).toBe("topdeck");
    expect(store.getSnapshot().staging.spend).toEqual([jab, duck]);
    // The choice takes the staged Jab, and the card taken after it lies on top of it: the line says where Jab is now.
    press(actionKey({ t: "chooseCard", card: jab }));
    e = enc(store.getSnapshot().obs);
    if (e.pending?.choice === "topdeck") press(actionKey({ t: "chooseCard", card: uidOf(e, "Snoop") }));
    e = enc(store.getSnapshot().obs);
    expect(e.pending).toBeNull();
    expect(store.getSnapshot().staging.spend).toEqual([duck]);
    expect(store.getSnapshot().status).toBe("Jab came out of its spend slot: it is further down your draw pile now.");
  });

  // Save It for Later played with the rest of the hand staged asked for a card and showed none to press (2026-12-23).
  it("lie in the hand again when a card has to be chosen from it and all of it is staged", () => {
    const { store, press } = dealt(noir, ["clipping", "clipping", "jab", "duck", "snoop"]);
    const e = () => enc(store.getSnapshot().obs);
    const [jab, duck, snoop] = [uidOf(e(), "Jab"), uidOf(e(), "Duck"), uidOf(e(), "Snoop")];
    store.stage(jab);
    store.stage(duck);
    press(actionKey({ t: "play", card: uidOf(e(), "Save It for Later"), target: null }));
    expect(store.getSnapshot().staging.spend).toEqual([jab, duck]);
    press(actionKey({ t: "chooseCard", card: snoop }));
    press(actionKey({ t: "play", card: uidOf(e(), "Save It for Later"), target: null }));
    expect(e().pending?.choice).toBe("topdeck");
    expect(store.getSnapshot().staging.spend).toEqual([]);
    press(actionKey({ t: "chooseCard", card: jab }));
    expect(e().pending).toBeNull();
  });

  // Ahead of the Story left noir's pool with the retune (tune-cards, 2026-12-06); its static (spendFromWindow, V34a) is
  // still the engine's and the client's, so this plays a copy of noir that holds the card (the join, 2026-12-07).
  const ahead: CardDef = {
    id: cardId("ahead_of_the_story"), name: "Ahead of the Story", rarity: "rare", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: { cost: 2, keywords: [], effect: [], passives: { triggers: [], statics: [{ mod: "spendFromWindow" }] } },
    upgraded: { cost: 1, keywords: [], effect: [], passives: { triggers: [], statics: [{ mod: "spendFromWindow" }] } },
  };
  const withAhead: Game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [ahead.id]: ahead } } };

  it("with Ahead of the Story, a staged window card a later scry moves off the front goes back with why", () => {
    const { store, press } = dealt(withAhead, ["ahead_of_the_story", "peephole", "peephole", "jab", "duck", "snoop", "sweet_talk", "case_file", "gumshoe", "shot_of_rye"]);
    const e = () => enc(store.getSnapshot().obs);
    const scryAll = (order?: (uids: CardUid[]) => CardUid[]) => {
      const p = e().pending;
      if (p?.choice !== "scryPlace") throw new Error("no scry");
      const shown = [...p.window, ...p.revealed].map((c) => c.uid);
      press(actionKey({ t: "scryPlace", window: order === undefined ? shown : order(shown) }));
    };
    press(actionKey({ t: "play", card: uidOf(e(), "Ahead of the Story"), target: null }));
    press(actionKey({ t: "play", card: uidOf(e(), "Peephole"), target: null }));
    scryAll();
    const front = e().window[0]!;
    expect(store.spendable().has(front.uid)).toBe(true);
    store.stage(front.uid);
    expect(store.getSnapshot().staging.spend).toEqual([front.uid]);
    // The second scry keeps it staged while it waits, and its answer puts that card second.
    press(actionKey({ t: "play", card: uidOf(e(), "Peephole"), target: null }));
    expect(store.getSnapshot().staging.spend).toEqual([front.uid]);
    scryAll((u) => [u[1]!, u[0]!, ...u.slice(2)]);
    expect(e().window[1]!.uid).toBe(front.uid);
    expect(store.getSnapshot().staging.spend).toEqual([]);
    expect(store.getSnapshot().status).toBe(`${front.name} came out of its spend slot: it is further down your draw pile now.`);
  });
});
