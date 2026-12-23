// What passing a card pays, in the text game (core `RewardView.choice.pass`; the owner, 2026-12-22): the skip's own name
// says it in the game's words, and the skip is still typed as "skip the card".

import { describe, expect, it } from "vitest";
import type { CardFaceView, Observation, PassPay } from "@yard/core";
import { actionNames, parseCommand } from "../src/index.ts";
import { encounterObservation, key } from "./fixtures.ts";

function page(pass?: PassPay): Observation {
  const base = encounterObservation();
  const options = base.run.deck.slice(0, 1).map(({ uid: _uid, ...face }): CardFaceView => face);
  return {
    ...base,
    screen: { view: "reward", choice: { choice: "card", options, take: null, ...(pass === undefined ? {} : { pass }) } },
    legal: [
      { key: key(`takeCard:${options[0]!.card}`), action: { t: "takeCard", card: options[0]!.card } },
      { key: key("skipCard"), action: { t: "skipCard" } },
    ],
  };
}
const skipName = (obs: Observation) => actionNames(obs).find((n) => n.legal.action.t === "skipCard")!.name;

describe("the skip in the text game", () => {
  it("says the health and the money it pays, and a part that pays none now is not said", () => {
    expect(skipName(page({ health: 2, gold: 4 }))).toBe("skip the card for 2 HP and 4 gold");
    expect(skipName(page({ health: 0, gold: 4 }))).toBe("skip the card for 4 gold");
    expect(skipName(page())).toBe("skip the card");
  });

  it("is typed with its pay or without", () => {
    const obs = page({ health: 2, gold: 4 });
    for (const typed of ["skip the card", "Skip the card for 2 HP and 4 gold", "skipCard"]) {
      const r = parseCommand(typed, actionNames(obs), obs);
      expect([typed, r.ok && r.legal.action.t]).toEqual([typed, "skipCard"]);
    }
    expect(parseCommand("skip", actionNames(obs), obs).ok).toBe(false);
  });
});
