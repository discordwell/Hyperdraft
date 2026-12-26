// Deals (KEPT.md, ruling 16): when they are laid out, which three, and what is kept of them.

import { describe, expect, it } from "vitest";
import type { DealBook, Game, GameState, Profile, Tunings } from "../src/index.ts";
import { NEW_PROFILE, NO_DEALS, dealTable, parseDealBook, profileAfterRun, withDeals } from "../src/index.ts";

const FIVE = Object.fromEntries(["a", "b", "c", "d", "e"].map((id) => [id, { name: id.toUpperCase(), face: `The gift of ${id}. Its catch.`, sets: {} }]));
const base: Tunings = { base: {} as never, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }] };
const plain = { tunings: withDeals(base, FIVE) } as unknown as Game;
/** A game that lays one out for a run lost in Act 3 on Hard. */
const asks = { tunings: withDeals(base, FIVE, { lostIn: 3 }) } as unknown as Game;

/** A player's runs, each as "won" or "lost", its act, h for Hard and r for Regular, and the deal it was played with. */
const after = (g: Game, ...runs: string[]): Profile =>
  runs.reduce((p, run) => {
    const [result, act, way, deal] = run.split(" ");
    const state = { screen: { screen: "over", result }, run: { act: Number(act), difficulty: way === "h" ? "hard" : "regular", coldOpen: "cold", closed: [], ...(deal === undefined ? {} : { tuning: `deal-${deal}` }) } };
    return profileAfterRun(p, state as unknown as GameState, g);
  }, NEW_PROFILE);
const lies = (g: Game, ...runs: string[]): string => dealTable(g)!.offered(after(g, ...runs)).map((d) => d.id).join("");

describe("the deals laid out", () => {
  it.each<[string, Game, string[], string]>([
    ["none before a win", plain, ["lost 3 h", "won 3 r"], ""],
    ["three for a win on Hard", plain, ["won 3 h"], "abc"],
    ["one on for each run that ends with one", plain, ["won 3 h", "lost 1 h a", "lost 1 h b"], "cde"],
    ["the same for a run without one", plain, ["won 3 h", "lost 1 h"], "abc"],
    ["none that was won with", plain, ["won 3 h", "won 3 h b"], "acd"],
    ["all again once every one was", plain, ["won 3 h", ..."abcde"].map((d, i) => (i === 0 ? d : `won 3 h ${d}`)), "abc"],
    // 2026-12-23: with one run on Hard in ten won, half the players had met no deal in six runs.
    ["one for a run lost late, where its game asks", asks, ["lost 3 h"], "a"],
    ["none for one lost sooner, or on Regular", asks, ["lost 2 h", "lost 3 r"], ""],
    ["one more for each, and three at the most", asks, ["lost 3 h", "lost 3 h", "lost 3 h", "lost 3 h"], "abc"],
    ["and none taken back for one lost with it", asks, ["lost 3 h", "lost 1 h a"], "a"],
    ["and all three for a win", asks, ["lost 3 h", "won 3 h"], "abc"],
  ])("%s", (_what, g, runs, what) => expect(lies(g, ...runs)).toBe(what));

  it("are told by the wall: a win with its count, a try, and no name of one never laid out", () => {
    const wall = (...runs: string[]) => dealTable(plain)!.wall(after(plain, ...runs)).map((m) => `${m.deal.id}${m.won}${m.tried ? "t" : ""}${m.seen ? "" : "?"}`).join(" ");
    expect([wall("won 3 h"), wall("won 3 h", "won 3 h a", "won 3 h a", "lost 1 h b")]).toEqual(["a0 b0 c0 d0? e0?", "a2t b0t c0 d0 e0"]);
  });
});

it("what is kept of them is read part by part, and what cannot be read is as for a player who has none", () => {
  const book = after(asks, "lost 3 h", "won 3 h a").deals!;
  expect(parseDealBook(JSON.parse(JSON.stringify(book)))).toEqual(book);
  expect(parseDealBook(undefined)).toEqual(NO_DEALS);
  expect(parseDealBook({ open: true, ended: -1, runs: { a: { ended: 1, won: "x" }, b: null }, seen: ["a", 3], early: "2", fresh: 1 })).toEqual({ open: true, ended: 0, runs: {}, seen: ["a"] } satisfies DealBook);
});
