// The shop's second shelf in the text game (LN538; core `FenceView.secondShelf`): its cards are listed after the first
// shelf's, each marked as sold only here with its price, and a buy of one is named by the card and its price, as a first
// shelf's is. A shop with no second shelf reads as it did.

import { describe, expect, it } from "vitest";
import type { CardFaceView, Observation } from "@yard/core";
import { actionNames, renderObservation } from "../src/index.ts";
import { encounterObservation, key } from "./fixtures.ts";

/** The fixture's deck cards as offered faces (no uid), and a shop holding the first as its first shelf. */
function shop(second: boolean): Observation {
  const base = encounterObservation();
  const [jab, snoop] = base.run.deck.map(({ uid: _uid, ...face }): CardFaceView => face);
  return {
    ...base,
    screen: {
      view: "fence",
      cards: [{ card: jab!, price: 50, sold: false }],
      ...(second ? { secondShelf: [{ card: snoop!, price: 90, sold: false }] } : {}),
      relics: [],
      removalPrice: 75,
      removalUsed: false,
    },
    legal: [
      { key: key(`buyCard:${jab!.card}`), action: { t: "buyCard", card: jab!.card } },
      ...(second ? [{ key: key(`buyCard:${snoop!.card}`), action: { t: "buyCard" as const, card: snoop!.card } }] : []),
    ],
  };
}

describe("the shop's second shelf in the text game (LN538)", () => {
  it("lists its cards after the first shelf's, marked as sold only here, and names their buys with the price", () => {
    const lines = renderObservation(shop(true)).split("\n");
    const at = lines.findIndex((l) => l.startsWith("  Jab"));
    expect(at).toBeGreaterThan(0);
    expect(lines[at + 1]).toMatch(/^ {2}Snoop.*, sold only here, 90 gold: /);
    expect(actionNames(shop(true)).map((n) => n.name)).toEqual(["buy Jab for 50", "buy Snoop for 90"]);
  });

  it("a shop with none reads as before: no line marked as sold only here", () => {
    expect(renderObservation(shop(false))).not.toContain("sold only here");
    expect(actionNames(shop(false)).map((n) => n.name)).toEqual(["buy Jab for 50"]);
  });
});
