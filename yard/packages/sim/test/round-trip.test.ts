// 2026-12-23: a test player opened a menu, left it, and opened it again till its run was cut off (Last Train, seed 2000059),
// so it is led out of a round it has gone (src/round-trip.ts).

import { expect, it } from "vitest";
import { RoundTrip } from "../src/round-trip.ts";

it("a player that goes round is led on, and one that makes a choice many times while things change is left alone", () => {
  const ways: Readonly<Record<string, Readonly<Record<string, string>>>> = { stop: { sell: "sale", on: "road" }, sale: { coal: "stop", back: "stop" } };
  const says: Readonly<Record<string, string>> = { stop: "sell", sale: "back" };
  const round = new RoundTrip(), made: string[] = [];
  for (let at = "stop"; at !== "road" && made.length < 50; at = ways[at]![made.at(-1)!]!) made.push(round.way({ screen: at }, says[at]!, () => Object.keys(ways[at]!)));
  expect(made).toEqual(["sell", "back", "on"]);
  const shop = new RoundTrip();
  expect([5, 4, 3].map((gold) => shop.way({ screen: "shop", gold }, "buy", () => ["buy", "leave"]))).toEqual(["buy", "buy", "buy"]);
});
