// Deals (src/deals.ts): what a player has done with them and which three are laid out next.

import { describe, expect, it } from "vitest";
import type { DealBook, DealOffer } from "../src/index.ts";
import { DEAL_WORDS, NEW_PROFILE, NO_DEALS, bookAfterRun, dealFileFaults, dealTable, dealsOffered, dealsOf, openedBook, parseDealBook, withDeals } from "../src/index.ts";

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
    expect(parseDealBook(undefined)).toEqual(NO_DEALS);
    expect(parseDealBook({ open: true, ended: -1, runs: { a: { ended: 1, won: "x" }, b: null }, seen: ["a", 3] })).toEqual({ open: true, ended: 0, runs: {}, seen: ["a"] });
  });
});
