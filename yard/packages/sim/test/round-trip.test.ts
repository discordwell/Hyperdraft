// A player that goes round between fights is led out of it, and one that does not is left alone (src/round-trip.ts).

import { describe, expect, it } from "vitest";
import { RoundTrip } from "../src/round-trip.ts";

type Walk = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** The choices made from `from` by a player that always makes the same one in a page, until `to` or `most` of them. */
function walk(pages: Walk, says: Readonly<Record<string, string>>, from: string, to: string, most = 50): string[] {
  const round = new RoundTrip();
  const made: string[] = [];
  for (let at = from; at !== to && made.length < most; ) {
    const key = round.way({ screen: at }, says[at]!, () => Object.keys(pages[at]!));
    made.push(key);
    at = pages[at]![key]!;
  }
  return made;
}

describe("a player that goes round", () => {
  it("opens a menu and leaves it once, then goes on (Last Train 15a980d6e, seed 2000059)", () => {
    const stop: Walk = { stop: { sell: "sale", on: "road" }, sale: { coal: "stop", back: "stop" } };
    expect(walk(stop, { stop: "sell", sale: "back" }, "stop", "road")).toEqual(["sell", "back", "on"]);
  });

  it("tries what it has not made yet, the last on the page first, and is out of a round of several pages", () => {
    const town: Walk = { town: { shop: "shop", mend: "bench", leave: "road" }, shop: { back: "town" }, bench: { back: "town" } };
    expect(walk(town, { town: "shop", shop: "back", bench: "back" }, "town", "road")).toEqual(["shop", "back", "leave"]);
    const shut: Walk = { town: { shop: "shop", leave: "gate" }, shop: { back: "town" }, gate: { turn: "town", climb: "road" } };
    expect(walk(shut, { town: "shop", shop: "back", gate: "turn" }, "town", "road")).toEqual(["shop", "back", "leave", "turn", "shop", "back", "leave", "climb"]);
  });

  it("leaves a player alone that makes one choice many times while things change", () => {
    const round = new RoundTrip();
    expect([5, 4, 3].map((gold) => round.way({ screen: "shop", gold }, "buy", () => ["buy", "leave"]))).toEqual(["buy", "buy", "buy"]);
  });
});
