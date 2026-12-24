// The game's deals on the shell's pages (2026-12-22): offered once a player has won on Hard, taken in one press, played
// for one run and no other, and kept on the wall. Drawn on the fixture game with four deals.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { Deal, DealTable, GameClient, Send } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import { NewRun } from "../src/app/NewRun.tsx";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, writePast } from "../src/session/save.ts";
import { AgainButton, ChooseButton } from "../src/ui/Again.tsx";
import { DealOffer, DealWall, OneDeal, PLAIN_DEALS, RunDeal, useFreshDeal } from "../src/ui/Deals.tsx";
import { placeTip } from "../src/ui/Tip.tsx";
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

/** A browser in which one run has ended. */
const played = () => {
  const storage = memoryStore();
  writePast(storage, tiny.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
  return storage;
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
const WON: Book = { open: true, won: {} };
const laid = (markup: string): string[] => [...markup.matchAll(/data-control="deal-([^"]*)"/g)].map((m) => m[1]!);
const nothing: Send<TinyShape> = () => undefined;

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

  it("shows a player of Hard who has not won the wall alone, no name on it", () => {
    const markup = page(after(LOST));
    expect(laid(markup)).toEqual([]);
    expect(tagsWith(markup, { "data-deal-mark": "", "data-tip": "Not met yet" })).toHaveLength(4);
    expect(tagsWith(markup, { "data-control": "start" })).toHaveLength(1);
    for (const d of LIST) expect(markup).not.toContain(d.name);
  });

  it("has one mark in the wall's place for a game that says what opens them, its words in its tooltip alone, once a run has ended here and until he has met a deal or is offered one", () => {
    const line = "Win on Hard for a deal.";
    const game: GameClient<TinyShape> = { ...dealt, views: { ...dealt.views, deals: { ...PLAIN_DEALS, words: { ...PLAIN_DEALS.words, closed: line } } } };
    const first = page(after(LOST, game));
    expect([first.includes(line), first.includes("data-deal-mark")]).toEqual([false, false]);
    const markup = page(after(LOST, game, played()));
    expect(tagsWith(markup, { "data-region": "deals-closed", role: "img" })).toHaveLength(1);
    expect(markup).toContain(`${PLAIN_DEALS.words.wall}. ${line}"`);
    expect(markup).not.toContain(`>${line}`);
    expect(markup).not.toContain("data-deal-mark");
    // Its room is kept on Regular, as the wall's is.
    expect(page(testStore({ game, storage: played() }).store)).toMatch(/<span aria-hidden="true" style="[^"]*visibility:hidden">/);
    const won = page(after(WON, game));
    expect(won).not.toContain(line);
    expect(laid(won)).toHaveLength(3);
  });

  // Regression (a first player of the second game, 2026-12-22): the words of a mark on the wall stood on REGULAR and HARD.
  // Its boxes there at 1440 by 900, and in the first game's, whose wall stands beside START.
  it("stands the words of the wall's marks over none of the page's presses", () => {
    const markup = page(after(LOST));
    expect(tagsWith(markup, { "data-tip-clear": "", role: "radiogroup" })).toHaveLength(1);
    expect(markup).toMatch(/<div data-tip-clear="" class="row"[^>]*>(?:(?!<\/div>).)*data-control="back"(?:(?!<\/div>).)*data-control="start"/);
    const tip = { w: 300, h: 80 };
    for (const [wall, ...presses] of [
      [{ x: 282, y: 457, w: 269, h: 54 }, { x: 291, y: 393, w: 251, h: 45 }, { x: 312, y: 529, w: 209, h: 43 }],
      [{ x: 295, y: 743, w: 291, h: 56 }, { x: 74, y: 609, w: 512, h: 43 }, { x: 74, y: 717, w: 200, h: 109 }],
    ] as const) {
      const at = placeTip(wall, tip, { w: 1440, h: 900 }, presses);
      for (const b of [wall, ...presses]) expect(at.x < b.x + b.w && b.x < at.x + tip.w && at.y < b.y + b.h && b.y < at.y + tip.h, JSON.stringify({ at, b })).toBe(false);
    }
  });

  it("lays three out once he has won on Hard, with the way on with none beside them, and marks what he has won with", () => {
    const markup = page(after({ open: true, won: { "lead-boots": 1 } }));
    expect(laid(markup)).toEqual(["loud-bell", "long-road", "last-light"]);
    expect(tagsWith(markup, { "data-control": "start", "data-deal": "" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-deal-mark": "lead-boots", "data-won": "1" })).toHaveLength(1);
  });

  it("says nothing of deals on Regular, nor for a game with none", () => {
    const store = after(WON);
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

  it("gives an ending the offer with no way on of its own, and the way to the deals by name", () => {
    const store = after(WON);
    const offer = render(store, createElement(DealOffer<TinyShape>, { send: nothing, none: false }));
    expect(laid(offer)).toHaveLength(3);
    expect(tagsWith(offer, { "data-control": "start" })).toEqual([]);
    expect(render(store, createElement(ChooseButton<TinyShape>, { send: nothing }))).toContain("Choose a deal");
    expect(render(testStore({ game: dealt }).store, createElement(ChooseButton<TinyShape>, { send: nothing }))).toContain("Choose how hard");
  });
});

describe("a deal that a lost run laid out", () => {
  const [first, second] = LIST as [Deal, Deal];
  /** A game whose losses lay deals out: as many as `lies`, the last of them by the run just lost. */
  const losing = (lies: readonly Deal[]): GameClient<TinyShape> => ({ ...dealt, engine: { ...dealt.engine, deals: { ...table, offered: () => lies, fresh: () => lies.at(-1) ?? null } } });
  const Lost = () => {
    const fresh = useFreshDeal();
    return createElement("div", null, createElement(AgainButton<TinyShape>, { label: "Shoot it again", difficulty: "hard", send: nothing }), createElement(ChooseButton<TinyShape>, { send: nothing }), fresh === null ? null : createElement(OneDeal<TinyShape>, { deal: fresh, send: nothing, style: {} }));
  };
  const page = (game: GameClient<TinyShape>): string => {
    const { store } = testStore({ game });
    store.newRun("hard");
    return render(store, createElement(Lost));
  };

  it("lies alone by its ending's ways on, which say what they said", () => {
    const markup = page(losing([first]));
    expect(laid(markup)).toEqual([first.id]);
    expect(markup).toContain(">Shoot it again, on Hard<");
    expect(markup).toContain("Choose how hard");
    // With another out beside it, the page that has them both is named for them.
    const two = page(losing([first, second]));
    expect(laid(two)).toEqual([second.id]);
    expect(two).toContain("Choose a deal");
  });

  it("is none in a game that says nothing of it", () => {
    expect(laid(page(dealt))).toEqual([]);
  });
});

describe("the deal a page speaks of", () => {
  it("is laid out before the others, though its turn has not come, and is met by that", () => {
    const { store } = testStore({ game: dealt });
    store.openDeals(true);
    const last = LIST.at(-1)!;
    const plain = laid(render(store, createElement(DealOffer<TinyShape>, { send: nothing, none: false })));
    const offer = laid(render(store, createElement(DealOffer<TinyShape>, { send: nothing, none: false, first: last.id })));
    expect(plain.join()).not.toContain(last.id);
    expect(offer).toHaveLength(plain.length);
    expect(offer[0]).toContain(last.id);
    const wall = render(store, createElement(DealWall, { met: last.id }));
    expect(tagsWith(wall, { "data-deal-mark": last.id })).toHaveLength(1);
  });
});

describe("a game's own words for its deals", () => {
  it("are what the shell's controls and tips say, and how wide one lies", () => {
    const { store } = testStore({ game: { ...dealt, views: { ...dealt.views, deals: { ...PLAIN_DEALS, widest: 500, words: { ...PLAIN_DEALS.words, one: "bell", again: { none: " in silence", on: (name: string) => ` under ${name}` } } } } } });
    store.openDeals(true);
    const offer = render(store, createElement(DealOffer<TinyShape>, { send: nothing }));
    expect(offer).toContain("max-width:500px");
    expect(offer).toContain("Start a new run on Hard with this bell.");
    expect(offer).toContain("Start a new run on Hard in silence.");
    expect(render(store, createElement(ChooseButton<TinyShape>, { send: nothing }))).toContain("Choose a bell");
    store.newRun("hard", { variant: "deal-loud-bell" });
    expect(render(store, createElement(AgainButton<TinyShape>, { label: "Shoot it again", difficulty: "hard", send: nothing }))).toContain(">Shoot it again under loud bell<");
  });
});

const AgainButtonOf = (store: Parameters<typeof render>[0], send: (x: unknown) => void): string => render(store, createElement(AgainButton<TinyShape>, { label: "Shoot it again", difficulty: "hard", send }));
