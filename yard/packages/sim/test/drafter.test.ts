// The drafters (drafter.ts; WHY.md ask 5's player): with take-none and take-the-first-offer, a drafter that takes a
// card only when a census's table says it lifts the deck it has, and one that takes at random, so "does taking cards
// pay" can be read on any game. Played on the fixture's whole runs, over the run policy's own pick.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { BotSpec, DraftSpec, Stats } from "../src/index.ts";
import { RUN_DEFAULTS, loadLiftTable, makeBot, nearestContext, newStats, parseDraft, playMeasuredRun, startedRoutes } from "../src/index.ts";
import type { LiftTable } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

const TABLE = fileURLToPath(new URL("./fixtures/lift-table.json", import.meta.url));
const SEEDS = [1, 2, 3, 4, 5, 6];

function play(draft: DraftSpec): Stats {
  const stats = newStats();
  const spec: BotSpec = { bot: "greedy", draft };
  for (const s of SEEDS) playMeasuredRun(fixture, s, makeBot(fixture, spec), stats, RUN_DEFAULTS);
  return stats;
}

const picked = (s: Stats, card: string) => s.cards[card]?.picked ?? 0;
const offered = (s: Stats) => Object.values(s.cards).reduce((a, c) => a + c.offered, 0);
const taken = (s: Stats) => Object.values(s.cards).reduce((a, c) => a + c.picked, 0);

describe("the drafters", () => {
  it("none skips every card; first takes a card at every card reward", () => {
    expect(taken(play({ kind: "none" }))).toBe(0);
    const first = play({ kind: "first" });
    expect(taken(first)).toBeGreaterThan(0);
    expect(taken(first) * 3).toBe(offered(first));
  });

  it("random takes at its chance: never at 0, every time at 1, some at a half", () => {
    const every = taken(play({ kind: "first" }));
    expect(taken(play({ kind: "random", take: 0, salt: 17 }))).toBe(0);
    expect(taken(play({ kind: "random", take: 1, salt: 17 }))).toBe(every);
    const half = taken(play({ kind: "random", take: 0.5, salt: 17 }));
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(every);
  });

  it("lift takes only a card whose interval is above 0 on the deck nearest its own, the best first", () => {
    const s = play({ kind: "lift", table: TABLE, anyContent: true });
    // The starter's context: Heavy lifts (2 to 10); Look's interval meets 0 and Brace's is below it.
    expect(picked(s, "scaffold_heavy")).toBeGreaterThan(0);
    expect([picked(s, "scaffold_look"), picked(s, "scaffold_brace")]).toEqual([0, 0]);
  });

  it("the nearest context is the one with the fewest copies apart", () => {
    const t = loadLiftTable(TABLE);
    expect(Object.keys(nearestContext(t, ["scaffold_strike", "scaffold_guard", "scaffold_strike"])!.cards)).toContain("scaffold_heavy");
    expect(Object.keys(nearestContext(t, Array(7).fill("scaffold_heavy"))!.cards)).toEqual(["scaffold_brace"]);
  });

  // Harness unit HY-b, gap 4: the census reads a route's cards in the route's deck, and the drafter reads that context
  // once its run holds one of the route's cards, so a card worth nothing in the starter is taken where it is meant.
  it("a route's context is read once the run holds one of its cards: its partner is taken then, and never without it", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-drafter-route-"));
    try {
      const plain = JSON.parse(readFileSync(TABLE, "utf8")) as LiftTable;
      const starter = plain.contexts[0]!.deck;
      const route = { deck: [...starter, "scaffold_heavy", "scaffold_look"], route: "draw", cards: { scaffold_look: { lift: 9, lo: 1, hi: 17, n: 200 } } };
      const withRoute = join(dir, "route.json");
      writeFileSync(withRoute, JSON.stringify({ ...plain, contexts: [...plain.contexts, route] }));
      const t = loadLiftTable(withRoute);
      expect(nearestContext(t, starter)!.route).toBeUndefined();
      expect(startedRoutes(t, nearestContext(t, starter), starter)).toEqual([]);
      expect(startedRoutes(t, nearestContext(t, starter), [...starter, "scaffold_look"]).map((r) => r.route)).toEqual(["draw"]);
      const s = play({ kind: "lift", table: withRoute, anyContent: true });
      expect(picked(s, "scaffold_heavy")).toBeGreaterThan(0);
      // Look lifts nothing on the starter (its interval meets 0); the route is started only by a card of its own held
      // beyond the starter's, and Heavy is none of this route's, so Look is never taken.
      expect(picked(s, "scaffold_look")).toBe(0);
      const started = { ...route, cards: { ...route.cards, scaffold_heavy: { lift: 1, lo: 0.5, hi: 2, n: 200 } } };
      const both = join(dir, "both.json");
      writeFileSync(both, JSON.stringify({ ...plain, contexts: [...plain.contexts, started] }));
      expect(picked(play({ kind: "lift", table: both, anyContent: true }), "scaffold_look")).toBeGreaterThan(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("a table read on other content is refused unless the drafter is told to take it", () => {
    expect(() => makeBot(fixture, { bot: "greedy", draft: { kind: "lift", table: TABLE } })).toThrow(/read on content read-on-other-content/);
  });

  it("the flag: none, first, random, random:P, lift:PATH, lift-any:PATH", () => {
    expect([parseDraft("none"), parseDraft("first"), parseDraft("random"), parseDraft("random:0.2")]).toEqual([{ kind: "none" }, { kind: "first" }, { kind: "random", take: 0.5, salt: 17 }, { kind: "random", take: 0.2, salt: 17 }]);
    expect(parseDraft(`lift-any:${TABLE}`)).toEqual({ kind: "lift", table: TABLE, anyContent: true });
    expect(() => parseDraft("random:2")).toThrow();
  });
});
