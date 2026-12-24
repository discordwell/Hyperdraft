// What can stand at an Unknown stop, looked for in the wiki (packages/wiki/src/find.ts) as a player looks for it: by its
// name, of whatever act it is, and by what one gets there.

import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { entriesFrom } from "../../../packages/wiki/bin/entries.ts";
import { buildEntries } from "../../../packages/wiki/src/build-entries.ts";
import type { Entries } from "../../../packages/wiki/src/entries.ts";
import type { Index } from "../../../packages/wiki/src/find.ts";
import { find, indexOf, shownOf } from "../../../packages/wiki/src/find.ts";

let e: Entries;
let index: Index;
beforeAll(async () => {
  e = buildEntries(await entriesFrom(readManifest("last-train")));
  index = indexOf(e);
}, 120_000);

/** The name of what Enter opens: what the list marks first. */
const opens = (typed: string): string => {
  const { asks, asksFirst, groups } = shownOf(find(index, typed)!);
  return asksFirst ? asks[0]!.ask.on : groups[0]!.hits[0]!.doc.to;
};

/** The events the wiki lists under what is typed, first to last. */
const events = (typed: string): string[] => shownOf(find(index, typed)!).groups.flatMap((g) => g.hits).filter((h) => h.doc.section === "events").map((h) => h.doc.entry.it.name);

// Regression (a player's look, 2026-12-24): "the auction" and "the revival tent" were told that the rules say nothing, and
// "heal" and "remove a card" named the station and the shop alone.
describe("an event in the wiki's search", () => {
  it("comes first by its own name, one of an act she has not reached too", () => {
    expect(e.events.length).toBeGreaterThan(10);
    for (const { name } of e.events) expect(events(name.toLowerCase())[0], name).toBe(name);
  });

  it("is listed by what one gets there", () => {
    for (const [typed, name] of [["heal", "The Milk Bar"], ["remove a card", "The Steakhouse"], ["remove a card", "The Tally Office"], ["take a card out of your deck", "The Steakhouse"], ["upgrade a card", "The Union Meeting"]] as const) expect(events(typed), typed).toContain(name);
  });
});

// Regression (a stranger's look, 2026-12-24): "price" opened what a Highball costs, and "remove a card" the Tally Office.
describe("the shop in the wiki's search", () => {
  it("is what a price and a removal open", () => {
    for (const typed of ["price", "prices", "remove a card", "sell a card"]) expect(opens(typed), typed).toBe("t:shop");
  });
});
