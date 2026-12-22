// The game's deals on the shell's pages (2026-12-22): offered once a player has won on Hard, taken in one press, played
// for one run and no other, and kept on the wall. Drawn on the fixture game with four deals over core's own book of them.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { DealBook, DealTable, Profile } from "../../core/src/index.ts";
import { NEW_PROFILE, NO_DEALS, bookAfterRun, dealTable, withDeals } from "../../core/src/index.ts";
import type { GameClient, Send } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import { NewRun } from "../src/app/NewRun.tsx";
import { memoryStore } from "../src/session/save.ts";
import { AgainButton, ChooseButton } from "../src/ui/Again.tsx";
import { DealOffer, RunDeal } from "../src/ui/Deals.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const FILES = Object.fromEntries(["lead boots", "loud bell", "long road", "last light"].map((name) => [name.replace(" ", "-"), { name, face: `The ${name}, and its catch.`, sets: {} }]));
const table: DealTable = dealTable({ tunings: withDeals({ base: {} as never, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }] }, FILES) })!;

type P = ReturnType<typeof engine.profiles.parse> & { readonly deals?: DealBook };
const book = (p: P): Profile => ({ ...NEW_PROFILE, deals: p.deals ?? NO_DEALS });
/** The fixture game with four deals, its book of them in the profile as a game's engine keeps it. */
const dealt: GameClient<TinyShape> = {
  ...tiny,
  engine: {
    ...engine,
    contentHash: (v) => (v?.startsWith("deal-") === true ? `tiny-${v}` : engine.contentHash(v)),
    deals: { list: table.list, offered: (p) => table.offered(book(p)), wall: (p) => table.wall(book(p)), opened: (p) => ({ ...p, deals: table.opened(book(p)).deals! }) },
    profiles: {
      ...engine.profiles,
      parse: (raw) => ({ ...engine.profiles.parse(raw), ...((raw as Partial<P> | null)?.deals === undefined ? {} : { deals: (raw as P).deals }) }) as P,
      afterRun: (p, s, result) => ({ ...engine.profiles.afterRun(p, s, result), deals: bookAfterRun(table.list, (p as P).deals ?? NO_DEALS, { deal: table.list.find((d) => d.tuning === s.variant)?.id ?? null, won: result === "won", hard: s.difficulty === "hard" }) }) as P,
    },
  },
};

/** A browser whose last finished run left this book in its save, as the slot holds it. */
const after = (...runs: readonly { readonly deal: string | null; readonly won: boolean }[]) => {
  const storage = memoryStore();
  const { store } = testStore({ game: dealt, storage });
  store.newRun("hard");
  const env = JSON.parse(storage.getItem(storageKey(tiny.ns, "save"))!) as { profile: P };
  env.profile = { ...env.profile, deals: runs.reduce((b, r) => bookAfterRun(table.list, b, { ...r, hard: true }), NO_DEALS) };
  storage.setItem(storageKey(tiny.ns, "save"), JSON.stringify(env));
  return testStore({ game: dealt, storage }).store;
};
const laid = (markup: string): string[] => [...markup.matchAll(/data-control="deal-([^"]*)"/g)].map((m) => m[1]!);
const nothing: Send<TinyShape> = () => undefined;

describe("the new-run page of a game with deals", () => {
  const page = (store: ReturnType<typeof after>) => render(store, createElement(NewRun));

  it("shows a player of Hard who has not won the wall alone, no name on it", () => {
    const markup = page(after({ deal: null, won: false }));
    expect(laid(markup)).toEqual([]);
    expect(tagsWith(markup, { "data-deal-mark": "", "data-tip": "Not met yet" })).toHaveLength(4);
    expect(tagsWith(markup, { "data-control": "start" })).toHaveLength(1);
    for (const d of table.list) expect(markup).not.toContain(d.name);
  });

  it("lays three out once he has won on Hard, with the way on with none beside them, and marks what he has won with", () => {
    const markup = page(after({ deal: null, won: true }, { deal: "lead-boots", won: true }));
    expect(laid(markup)).toEqual(["long-road", "last-light", "loud-bell"]);
    expect(tagsWith(markup, { "data-control": "start", "data-deal": "" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-deal-mark": "lead-boots", "data-won": "1" })).toHaveLength(1);
  });

  it("says nothing of deals on Regular, nor for a game with none", () => {
    const store = after({ deal: null, won: true });
    store.newRun("regular");
    expect(page(store)).not.toContain("data-region=\"deal");
    const plain = testStore().store;
    plain.newRun("hard");
    expect(page(plain)).not.toContain("deal");
  });

  it("offers them at once to a player whose kept runs say he won on Hard before the page kept deals", () => {
    const history = (result: string, difficulty: string) => ({ runlog: { history: () => [{ result, difficulty }], setEnabled: () => undefined, sending: false, started: true } as never });
    const offered = (result: string, difficulty: string) => testStore({ game: dealt, ...history(result, difficulty) }).store.dealsNow()!.offered.length;
    expect([offered("won", "hard"), offered("won", "regular"), offered("lost", "hard")]).toEqual([3, 0, 0]);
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
    expect(again.getSnapshot().shell.save).toEqual({ kind: "ok", variant: "deal-loud-bell" });
    expect(again.continueRun()).toBe(true);
    expect(again.deal()?.id).toBe("loud-bell");
    // The page opened under a tuning of its own offers a run with a deal too: the deal is no other tuning of the game.
    expect(testStore({ game: dealt, storage, variant: "sharp" }).store.getSnapshot().shell.save.kind).toBe("ok");
    again.newRun("hard");
    expect(again.deal()).toBeNull();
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

  it("gives an ending the offer with no way on of its own, and the way to the deals by name", () => {
    const store = after({ deal: null, won: true });
    const offer = render(store, createElement(DealOffer<TinyShape>, { send: nothing, none: false }));
    expect(laid(offer)).toHaveLength(3);
    expect(tagsWith(offer, { "data-control": "start" })).toEqual([]);
    expect(render(store, createElement(ChooseButton<TinyShape>, { send: nothing }))).toContain("Choose a deal");
    expect(render(testStore({ game: dealt }).store, createElement(ChooseButton<TinyShape>, { send: nothing }))).toContain("Choose how hard");
  });
});

const AgainButtonOf = (store: Parameters<typeof render>[0], send: (x: unknown) => void): string => render(store, createElement(AgainButton<TinyShape>, { label: "Shoot it again", difficulty: "hard", send }));
