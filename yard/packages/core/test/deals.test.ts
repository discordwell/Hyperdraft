// Deals (src/deals.ts): what a player has done with them and which three are laid out next.

import { describe, expect, it } from "vitest";
import type { DealBook, DealOffer, Difficulty, Game, GameState, Profile } from "../src/index.ts";
import { DEAL_WORDS, NEW_PROFILE, NO_DEALS, bookAfterRun, dealFileFaults, dealTable, dealsOffered, dealsOf, openedBook, parseDealBook, profileAfterRun, withDeals } from "../src/index.ts";

const FIVE = Object.fromEntries(["a", "b", "c", "d", "e"].map((id) => [id, { name: id.toUpperCase(), face: `The gift of ${id}. Its catch.`, sets: {} }]));
const tunings = withDeals({ base: {} as never, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }] }, FIVE);
const deals: readonly DealOffer[] = dealsOf({ tunings });
const laid = (book: DealBook): string => dealsOffered(deals, book).map((d) => d.id).join("");
const after = (book: DealBook, deal: string | null, won: boolean, hard = true): DealBook => bookAfterRun(deals, book, { deal, won, hard });

describe("a deal's file", () => {
  it("is refused with no name, no face, a face too long to read at a glance, or a field no page reads", () => {
    expect(dealFileFaults("one-room", { name: "One Room", face: "A gift. A catch.", sets: { "tuning.draw": 4 } })).toEqual([]);
    expect(dealFileFaults("One Room", { name: "", sets: {}, gift: 1 })).toEqual(['the name "One Room" is not lower-case words joined by hyphens', "its name is missing", "its face is missing", 'it has a field "gift" a deal\'s file does not take']);
    expect(dealFileFaults("long", { name: "Long", face: "word ".repeat(DEAL_WORDS + 1), sets: {} })).toEqual([`its face holds ${DEAL_WORDS + 1} words, more than ${DEAL_WORDS}`]);
  });
});

describe("the three laid out", () => {
  it("open with a win on Hard, and with no other run", () => {
    expect(after(NO_DEALS, null, false).open).toBe(false);
    expect(after(NO_DEALS, null, true, false).open).toBe(false);
    expect(after(NO_DEALS, null, true).open).toBe(true);
  });

  it("move on by one each time a run with a deal ends, so a player who never wins with one meets them all", () => {
    let book = after(NO_DEALS, null, true);
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      seen.push(laid(book));
      book = after(book, dealsOffered(deals, book)[0]!.id, false);
    }
    expect(seen).toEqual(["abc", "bcd", "cde", "dea", "eab"]);
    expect([...book.seen].sort()).toEqual(["a", "b", "c", "d", "e"]);
    // A run with none leaves them as they lie.
    expect(laid(after(book, null, false))).toBe(laid(book));
  });

  it("leave out what he has won with, and turn through them all once every one is won", () => {
    let book = after(NO_DEALS, null, true);
    // One new one a win, and the two he passed over still there.
    book = after(book, "b", true);
    expect(laid(book)).toBe("acd");
    for (const id of ["a", "c", "d"]) book = after(book, id, true);
    expect(laid(book)).toBe("e");
    book = after(book, "e", true);
    expect(laid(book)).toBe("abc");
    expect(laid(after(book, "a", true))).toBe("bcd");
  });
});

// 2026-12-23: with one run on Hard in ten won, half the players had met no deal in six runs.
describe("a game that lays one out for a run lost in Act 3 on Hard", () => {
  const asks = { tunings: withDeals({ base: {} as never, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }] }, FIVE, { lostIn: 3 }) } as unknown as Game;
  const table = dealTable(asks)!;
  type Ended = { readonly result?: "won" | "lost"; readonly act?: number; readonly difficulty?: Difficulty; readonly deal?: string };
  const end = (p: Profile, { result = "lost", act = 3, difficulty = "hard", deal }: Ended = {}, game = asks): Profile =>
    profileAfterRun(p, { screen: { screen: "over", result }, run: { act, difficulty, coldOpen: "cold", closed: [], ...(deal === undefined ? {} : { tuning: `deal-${deal}` }) } } as unknown as GameState, game);
  const lies = (p: Profile): string => `${table.offered(p).map((d) => d.id).join("")}${table.fresh(p) === null ? "" : `+${table.fresh(p)!.id}`}`;

  it("lays one, one more for each such run, and three at the most; the new one is said until the next run ends", () => {
    const seen: string[] = [];
    let p = NEW_PROFILE;
    for (let i = 0; i < 4; i++) seen.push(lies((p = end(p))));
    expect(seen).toEqual(["a+a", "ab+b", "abc+c", "abc"]);
    const one = end(NEW_PROFILE);
    expect(lies(end(one, { act: 1 }))).toBe("a");
    expect(table.wall(one).map((m) => m.seen)).toEqual([true, false, false, false, false]);
  });

  it("lays none for a run lost earlier, or on Regular, nor in a game that does not ask", () => {
    expect([end(NEW_PROFILE, { act: 2 }), end(NEW_PROFILE, { difficulty: "regular" }), end(NEW_PROFILE, {}, { tunings } as unknown as Game)].map(lies)).toEqual(["", "", ""]);
  });

  it("lays all three at once for a win, after a loss or before one", () => {
    expect(lies(end(NEW_PROFILE, { result: "won" }))).toBe("abc");
    expect(lies(end(end(NEW_PROFILE), { result: "won" }))).toBe("abc");
    // The win was with the one that lay there: it leaves, and the first run lost after it moves the three on.
    const won = end(end(NEW_PROFILE), { result: "won", deal: "a" });
    expect(lies(won)).toBe("bcd");
    expect(lies(end(won, { act: 1, deal: "b" }))).toBe("cde");
  });

  it("takes none back that lies there for a run lost with one, until three do and they turn as after a win", () => {
    const one = end(NEW_PROFILE);
    expect(lies(end(one, { act: 1, deal: "a" }))).toBe("a");
    const two = end(one, { deal: "a" });
    expect(lies(two)).toBe("ab+b");
    const three = end(two, { deal: "b" });
    expect(lies(three)).toBe("abc+c");
    expect(lies(end(three, { act: 1, deal: "c" }))).toBe("bcd");
    expect(lies(end(three, { deal: "c" }))).toBe("bcd");
  });
});

describe("the wall", () => {
  const table = dealTable({ tunings })!;
  const wall = (deals: DealBook) => table.wall({ ...NEW_PROFILE, deals }).map((m) => `${m.deal.id}${m.won}${m.tried ? "t" : ""}${m.seen ? "" : "?"}`).join(" ");

  it("shows a win with its count, a try, and hides the name of one never laid out", () => {
    let book = after(NO_DEALS, null, true);
    expect(wall(book)).toBe("a0 b0 c0 d0? e0?");
    book = after(after(after(book, "a", true), "a", true), "b", false);
    expect(wall(book)).toBe("a2t b0t c0 d0 e0");
    expect(wall(NO_DEALS)).toBe("a0? b0? c0? d0? e0?");
  });

  it("names a deal the game has gained since the last run once it is laid out, and after it has moved on", () => {
    const two = deals.slice(0, 2);
    const book = bookAfterRun(two, NO_DEALS, { deal: null, won: true, hard: true });
    expect(wall(book)).toBe("a0 b0 c0 d0? e0?");
    expect(after(book, "a", false).seen).toEqual(["a", "b", "c", "d"]);
  });

  it("lays nothing out for a player who has not won on Hard, and all at once for one the page knows to have", () => {
    expect(table.offered(NEW_PROFILE)).toEqual([]);
    expect(table.offered(table.opened(NEW_PROFILE)).map((d) => d.id)).toEqual(["a", "b", "c"]);
    expect(openedBook(deals, after(NO_DEALS, null, true))).toEqual(after(NO_DEALS, null, true));
    expect(dealTable({})).toBeUndefined();
  });
});

describe("a stored book", () => {
  it("is read part by part, and what cannot be read is as for a player who has won nothing", () => {
    const book = after(after(NO_DEALS, null, true), "a", true);
    expect(parseDealBook(JSON.parse(JSON.stringify(book)))).toEqual(book);
    const early: DealBook = { ...NO_DEALS, early: 1, fresh: "a", seen: ["a"] };
    expect(parseDealBook(JSON.parse(JSON.stringify(early)))).toEqual(early);
    expect(parseDealBook({ early: "2", fresh: 1 })).toEqual(NO_DEALS);
    expect(parseDealBook(undefined)).toEqual(NO_DEALS);
    expect(parseDealBook({ open: true, ended: -1, runs: { a: { ended: 1, won: "x" }, b: null }, seen: ["a", 3] })).toEqual({ open: true, ended: 0, runs: {}, seen: ["a"] });
  });
});
