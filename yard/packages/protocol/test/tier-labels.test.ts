// The X4c check (ask T4-tier-word): X4c moved every place the text game names a card onto core's `cardLabel`, but only
// the hand's head, the narration, a take and a row's name were held by a test; a plant that put back the old "+" in the
// deck lookup (play, scry, Study and Fence actions), a buy's name, a typed play's error, the brief form's key or the
// scry's window line passed every test. Here a hand-built observation whose cards read by a game's word for their tier
// ("Jab (dressed)"), as a second game's do, is read by each of them.

import { describe, expect, it } from "vitest";
import type { CardView, Observation } from "@yard/core";
import { cardTextKey, actionNames, parseCommand, renderObservation } from "../src/index.ts";
import { LEGAL, encounterObservation, key, uid } from "./fixtures.ts";

const DRESSED = { word: "dressed", plus: 0 } as const;
const worded = <T extends { readonly tierMark: CardView["tierMark"] }>(c: T): T => ({ ...c, tierMark: DRESSED });

/** The fixture's fight with every card read by the word "dressed". */
function wordedFight(): Observation {
  const base = encounterObservation();
  if (base.screen.view !== "encounter") throw new Error("fixture");
  const s = base.screen;
  return { ...base, run: { ...base.run, deck: base.run.deck.map(worded) }, screen: { ...s, hand: s.hand.map(worded), window: s.window.map(worded) } };
}

describe("every name of a card in the text game reads its tier as core's label says it", () => {
  it("a play's action, the scry's window line and the brief form's key", () => {
    const obs = { ...wordedFight(), legal: LEGAL };
    expect(actionNames(obs).map((n) => n.name)).toContain("play Snoop (dressed) #2");
    if (obs.screen.view !== "encounter") throw new Error("fixture");
    const [jab, snoop] = obs.run.deck;
    const scrying = { ...obs, screen: { ...obs.screen, window: [jab!], pending: { choice: "scryPlace" as const, window: [jab!], revealed: [snoop!], shuffledAt: null, by: null } } };
    expect(renderObservation(scrying).split("\n")).toContain("  1. window: Jab (dressed) #1");
    expect(cardTextKey(jab!)).toBe("Jab (dressed): Deal 6 damage.");
  });

  it("a typed play of a card in hand that cannot be played says why, found by its label", () => {
    const obs = { ...wordedFight(), legal: LEGAL };
    const r = parseCommand("play Shot of Rye (dressed) #3", actionNames(obs), obs);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("Shot of Rye (dressed) #3 cannot be played now");
  });

  it("the Fence's buy and remove, and the Study's upgrade", () => {
    const obs = wordedFight();
    const duck = obs.run.deck[3]!;
    const fence: Observation = {
      ...obs,
      screen: { view: "fence", cards: [{ card: (({ uid: _uid, ...face }) => face)(duck), price: 50, sold: false }], relics: [], removalPrice: 75, removalUsed: false },
      legal: [
        { key: key("buyCard:duck"), action: { t: "buyCard", card: duck.card } },
        { key: key("removeCard:1"), action: { t: "removeCard", card: uid(1) } },
      ],
    };
    expect(actionNames(fence).map((n) => n.name)).toEqual(["buy Duck (dressed) for 50", "remove Jab (dressed) #1 for 75"]);
    const study = { ...obs, screen: { view: "study", left: 1, cards: [] }, legal: [{ key: key("upgrade:1"), action: { t: "upgrade", card: uid(1) } }] } as unknown as Observation;
    expect(actionNames(study).map((n) => n.name)).toEqual(["upgrade Jab (dressed) #1"]);
  });
});
