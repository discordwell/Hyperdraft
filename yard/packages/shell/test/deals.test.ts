// The game's deals on the shell's pages (2026-12-22): offered once a player has won on Hard, taken in one press, played
// for one run and no other, and kept on the wall. Drawn on the fixture game with four deals.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { Deal, DealTable, GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import { NewRun } from "../src/app/NewRun.tsx";
import { memoryStore } from "../src/session/save.ts";
import { AgainButton } from "../src/ui/Again.tsx";
import { RunDeal } from "../src/ui/Deals.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const LIST: readonly Deal[] = ["lead boots", "loud bell", "long road", "last light"].map((name) => ({ id: name.replace(" ", "-"), tuning: `deal-${name.replace(" ", "-")}`, name, face: `The ${name}, and its catch.` }));

/** What the player has done with them, the plainest a game may keep: won on Hard once, and how often with each. */
type Book = { readonly open: boolean; readonly won: Readonly<Record<string, number>> };
type P = ReturnType<typeof engine.profiles.parse> & { readonly deals?: Book };
const bookOf = (p: P): Book => p.deals ?? { open: false, won: {} };
const three = (b: Book): readonly Deal[] => (b.open ? LIST.filter((d) => b.won[d.id] === undefined).slice(0, 3) : []);
const table: DealTable<TinyShape> = {
  list: LIST,
  offered: (p) => three(bookOf(p)),
  wall: (p) => LIST.map((deal) => ({ deal, won: bookOf(p).won[deal.id] ?? 0, tried: false, seen: bookOf(p).won[deal.id] !== undefined || three(bookOf(p)).includes(deal) })),
  opened: (p) => ({ ...p, deals: { ...bookOf(p), open: true } }) as P,
};
/** The fixture game with four deals, its book of them in the profile. */
const dealt: GameClient<TinyShape> = {
  ...tiny,
  engine: {
    ...engine,
    contentHash: (v) => (v?.startsWith("deal-") === true ? `tiny-${v}` : engine.contentHash(v)),
    deals: table,
    profiles: { ...engine.profiles, parse: (raw) => ({ ...engine.profiles.parse(raw), ...((raw as P | null)?.deals === undefined ? {} : { deals: (raw as P).deals }) }) as P },
  },
};

/** A page whose save keeps this book, on a player who started his last run on Hard. */
const after = (deals: Book, game: GameClient<TinyShape> = dealt, storage = memoryStore()) => {
  testStore({ game, storage }).store.newRun("hard");
  const key = storageKey(tiny.ns, "save");
  const env = JSON.parse(storage.getItem(key)!) as { readonly profile: P };
  storage.setItem(key, JSON.stringify({ ...env, profile: { ...env.profile, deals } }));
  return testStore({ game, storage }).store;
};
const LOST: Book = { open: false, won: {} };
const laid = (markup: string): string[] => [...markup.matchAll(/data-control="deal-([^"]*)"/g)].map((m) => m[1]!);

// Regression (Only Skating, 2026-12-23): its engine answered for its variants alone, and a run on a deal was refused as
// another build's once the page was loaded again.
describe("an engine that does not know its own deals", () => {
  it("is named by the first store a test opens on it, and one that does is not", () => {
    const short: GameClient<TinyShape> = { ...dealt, engine: { ...dealt.engine, contentHash: engine.contentHash } };
    expect(() => testStore({ game: short })).toThrow(/^contentHash knows no deal-lead-boots, /);
    expect(() => testStore({ game: dealt })).not.toThrow();
  });
});

describe("the new-run page of a game with deals", () => {
  const page = (store: ReturnType<typeof after>) => render(store, createElement(NewRun));

  // Regression (a first player of the second game, 2026-12-22): HARD laid the wall in, the column was centred anew, and
  // START jumped 38 px from under the pointer; the click that followed missed it.
  it("keeps the wall's room on Regular, with nothing in it to see or to reach, so START stands still as HARD is pressed", () => {
    const fresh = page(testStore({ game: dealt, storage: memoryStore() }).store);
    const hard = page(after(LOST));
    const marks = (markup: string) => markup.match(/data-deal-mark=/g)?.length ?? 0;
    expect([marks(fresh), marks(hard)]).toEqual([LIST.length, LIST.length]);
    expect(tagsWith(fresh, { "data-region": "deal-wall" })).toHaveLength(0);
    expect(tagsWith(hard, { "data-region": "deal-wall" })).toHaveLength(1);
    expect(fresh).toMatch(/<div aria-hidden="true" inert="" class="row" style="visibility:hidden/);
    expect(page(testStore({ storage: memoryStore() }).store), "a game with none keeps no room").not.toContain("visibility:hidden");
  });

  it("lays three out once he has won on Hard, with the way on with none beside them, and marks what he has won with", () => {
    const markup = page(after({ open: true, won: { "lead-boots": 1 } }));
    expect(laid(markup)).toEqual(["loud-bell", "long-road", "last-light"]);
    expect(tagsWith(markup, { "data-control": "start", "data-deal": "" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-deal-mark": "lead-boots", "data-won": "1" })).toHaveLength(1);
  });
});

describe("a run with a deal", () => {
  it("starts with one press, is saved and loaded under it, and leaves the next run's choice as it was", () => {
    const storage = memoryStore();
    const { store } = testStore({ game: dealt, storage });
    store.send({ kind: "newRun", difficulty: "hard", variant: "deal-loud-bell", again: true });
    expect(store.deal()?.id).toBe("loud-bell");
    expect(store.withoutDeal()).toBe(testStore().store.withoutDeal());
    const again = testStore({ game: dealt, storage }).store;
    expect(again.getSnapshot().shell.save).toEqual({ kind: "ok", variant: "deal-loud-bell", at: "In fight 1" });
    expect(again.continueRun()).toBe(true);
    expect(again.deal()?.id).toBe("loud-bell");
    // The page opened under a tuning of its own offers a run with a deal too: the deal is no other tuning of the game.
    expect(testStore({ game: dealt, storage, variant: "sharp" }).store.getSnapshot().shell.save.kind).toBe("ok");
    again.newRun("hard");
    expect(again.deal()).toBeNull();
  });

  it("counts in his wins in a row as any run on Hard does", () => {
    // Regression (2026-12-22, the merge of the wins in a row): a deal's run was taken for a variant's, which counts neither way.
    const { store, clock } = testStore({ game: dealt });
    store.newRun("hard", { variant: "deal-loud-bell" });
    for (let i = 0; i < 200 && store.getSnapshot().obs!.page !== "over"; i++) {
      expect(store.press(store.getSnapshot().obs!.page === "reward" ? "skip" : "end")).toBeNull();
      clock.advance(1_000);
    }
    expect(store.past.streaks.hard.runs).toBe(1);
  });

  it("is that deal again after a loss, and names it wherever the run is told", () => {
    const { store } = testStore({ game: dealt });
    store.newRun("hard", { variant: "deal-loud-bell" });
    const sent: unknown[] = [];
    const button = AgainButtonOf(store, (x) => void sent.push(x));
    expect(button).toContain(">Shoot it again with loud bell<");
    expect(tagsWith(render(store, createElement(RunDeal)), { "data-run-deal": "loud-bell", "data-tip-line": "The loud bell, and its catch." })).toHaveLength(1);
    // The page itself: the run bar's mark.
    expect(tagsWith(render(store), { "data-run-deal": "loud-bell" }).length).toBeGreaterThan(0);
  });
});

const AgainButtonOf = (store: Parameters<typeof render>[0], send: (x: unknown) => void): string => render(store, createElement(AgainButton<TinyShape>, { label: "Shoot it again", difficulty: "hard", send }));
