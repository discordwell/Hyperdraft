// The last act's kit on screen (rules 189-193; Her Mark 4c, K4): the run bar's four slots from Act 3's day 1, the book's
// first, each piece's name under the pointer and none before Act 3; the Act 3 office's bare blotter carrying the pieces;
// a lead's find beside its pay on its card and its pin, gone the day the kit would not take it; the receipt's find, what
// it put out, or the refused find and its 15 gold. Rendered to markup in Node.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActNo, CardId, EventBlock, FoundPiece, GameState, KitPiece, LeadId, LogEntry, Observation } from "@yard/core";
import { contentHash, initialRun, nobodyCalls, REFUSED_FIND_GOLD, SCHEMA, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { findSettled, receiptOf } from "../../src/shared/session/receipt.ts";
import { FindPaid } from "../../src/run/Reward.tsx";
import { landedKinds } from "../../src/shared/ui/Piece.tsx";
import { free } from "../../src/run/hub/Margin.tsx";
import { assets, render, s1, tagsWith } from "../encounter/helpers.ts";

const BOOK: KitPiece = { kind: "book", name: "The Trust's books", picture: "piece/page_one", from: "the_reading_room" as KitPiece["from"], elite: false };
const CHALK: KitPiece = { kind: "chalk", name: "Tuesday's mark", from: "carried", elite: false };
const BELL: KitPiece = { kind: "bell", name: "A service bell", from: "ashworths_mirrors" as KitPiece["from"], elite: true };

const RAIN = "a3_1_the_man_in_the_rain" as LeadId;
const LAMPS = "a3_2_the_lamplighters_round" as LeadId;

/** A board in `act` on day 4 with `kit` (Act 3 only) and `leads` open; or another `screen` of that day. */
function board(act: ActNo, kit: readonly KitPiece[] | null, leads: readonly LeadId[], screen: GameState["screen"] = { screen: "board" }): Store {
  const run = initialRun(noir, { seed: seed(5), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] });
  run.act = act;
  run.day = 4;
  if (kit !== null) run.kit = [...kit];
  run.leads = leads.map((lead) => ({ lead, lastDay: 7, soured: false }));
  run.offered = [...leads];
  nobodyCalls(noir, run);
  run.actLog = { ...run.actLog, followed: 1 };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen };
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  return store;
}

/** The markup from the element that carries `attr` to the end of the page. */
const from = (markup: string, attr: string): string => {
  const at = markup.indexOf(attr);
  return at < 0 ? "" : markup.slice(markup.lastIndexOf("<", at));
};

describe("the kit on the run bar and the blotter", () => {
  it("draws four slots in Act 3, the book's first and then the others as they went in, each its name; none before Act 3", async () => {
    await assets();
    const store = board(3, [CHALK, BOOK], [RAIN]);
    const office = render(store);
    // The slots hang under his leaf on every page but the office, where the pieces lie on the blotter.
    const abroad = (s: Store): string => (s.goHub({ at: "map" }), render(s));
    const kit = from(abroad(store), 'data-region="kit"');
    expect(kit).not.toBe("");
    const slots = [...kit.matchAll(/data-kit-slot="(full|empty)"/g)].map((m) => m[1]);
    expect(slots.slice(0, 4)).toEqual(["full", "full", "empty", "empty"]);
    expect([...kit.matchAll(/data-kit-piece="([a-z]+)"/g)].map((m) => m[1]).slice(0, 2)).toEqual(["book", "chalk"]);
    expect(tagsWith(kit, { "data-piece": "book", "aria-label": "The Trust&#x27;s books" })).toHaveLength(1);
    expect(tagsWith(kit, { "data-piece": "chalk", "aria-label": "Tuesday&#x27;s mark" })).toHaveLength(1);
    // The bare blotter in Act 3's office carries the same pieces.
    expect([...office.matchAll(/data-blotter-piece="([a-z]+)"/g)].map((m) => m[1])).toEqual(["book", "chalk"]);
    // Act 3 with nothing in the kit yet: the four slots, empty.
    const bare = from(abroad(board(3, [], [RAIN])), 'data-region="kit"');
    expect(bare.match(/data-kit-slot="empty"/g)?.length).toBe(4);
    // Before the act that keeps a kit: no slots and no pieces on the blotter.
    const act2 = render(board(2, null, [])) + abroad(board(2, null, []));
    expect(act2).not.toContain('data-region="kit"');
    expect(act2).not.toContain("data-blotter-piece");
  });

  it("lands only the pieces the last step put in the kit", () => {
    const piece = (k: KitPiece): LogEntry => ({ e: "piece", piece: k, replaced: null }) as LogEntry;
    const block = { block: "encounterEnd", label: "x", children: [piece(CHALK), { block: "other", label: "y", children: [piece(BELL)] }] } as unknown as EventBlock;
    expect([...landedKinds([block])].sort()).toEqual(["bell", "chalk"]);
    expect(landedKinds([]).size).toBe(0);
  });
});

describe("a lead's find", () => {
  it("shows the piece its case would give beside its pay, on its card and its pin, and not when the kit would refuse it", async () => {
    await assets();
    // The kit lacks a chalk and a candle: both leads' finds are shown.
    const open = board(3, [BOOK], [RAIN, LAMPS]);
    open.goHub({ at: "file" });
    const file = render(open);
    expect(tagsWith(file, { "data-lead-find": "chalk" })).toHaveLength(1);
    expect(tagsWith(file, { "data-lead-find": "candle" })).toHaveLength(1);
    expect(tagsWith(from(file, `data-lead-id="${RAIN}"`), { "data-piece": "chalk", "aria-label": "Yellow chalk" }).length).toBeGreaterThan(0);
    open.goHub({ at: "map" });
    const map = render(open);
    expect(tagsWith(map, { "data-pin-find": "chalk" })).toHaveLength(1);
    expect(tagsWith(map, { "data-pin-find": "candle" })).toHaveLength(1);
    // With a chalk in the kit the Man in the Rain's chalk would go for 15 gold (rule 190): its card and pin lose it.
    const held = board(3, [BOOK, CHALK], [RAIN, LAMPS]);
    held.goHub({ at: "file" });
    const file2 = render(held);
    expect(tagsWith(file2, { "data-lead-find": "chalk" })).toHaveLength(0);
    expect(tagsWith(file2, { "data-lead-find": "candle" })).toHaveLength(1);
    held.goHub({ at: "map" });
    expect(tagsWith(render(held), { "data-pin-find": "chalk" })).toHaveLength(0);
  });
});

describe("a piece for a full kit", () => {
  it("stands beside the kit's three, each with its symbol, what it does and a button that leaves it; the slip then says what became of it", async () => {
    await assets();
    const trolley: KitPiece = { kind: "bell", name: "A trolley bell", from: "the_last_car_up_the_hill" as KitPiece["from"], elite: false };
    const taper: KitPiece = { kind: "candle", name: "A lamplighter's taper", from: "caller", elite: false };
    const hymn: FoundPiece = { kind: "chant", name: "The choir's hymn", from: "the_choir_that_isnt" as FoundPiece["from"], elite: true };
    const then = { screen: "reward" as const, queue: [], later: [{ choice: "prizeCards" as const, cards: ["straight_right" as CardId] }], followUps: [], bossClosed: false };
    const page = render(board(3, [BOOK, trolley, taper, CHALK], [], { screen: "study", left: 1, does: "leavePiece", piece: hymn, then }));
    expect([...page.matchAll(/data-piece-offer="([a-z]+)"/g)].map((m) => m[1])).toEqual(["bell", "candle", "chalk", "chant"]);
    expect(tagsWith(page, { "data-piece-offer": "chant", "data-new": "true" })).toHaveLength(1);
    expect([...page.matchAll(/data-action-key="(leavePiece:[a-z]+)"/g)].map((m) => m[1])).toEqual(["leavePiece:bell", "leavePiece:candle", "leavePiece:chalk", "leavePiece:chant"]);
    expect(page).toContain("+15");
  });

  it("is on the slip once settled: in for the one left, or left itself for its gold", () => {
    const step = (children: readonly unknown[]): EventBlock[] => [{ block: "reward", label: "x", children } as unknown as EventBlock];
    expect(findSettled(step([{ e: "piece", piece: BELL, replaced: CHALK }]))).toEqual({ took: BELL, replaced: CHALK });
    const find = { kind: "bell" as const, name: "A service bell" };
    expect(findSettled(step([{ e: "pieceRefused", find, case: "ashworths_mirrors" }, { e: "gold", delta: REFUSED_FIND_GOLD }]))).toEqual({ refused: find, gold: REFUSED_FIND_GOLD });
    expect(findSettled(step([]))).toBeNull();
  });
});

describe("the receipt's find", () => {
  const obs = (view: "encounter" | "reward"): Observation => ({ run: { hp: 40, maxHp: 70 }, screen: { view, case: { name: "The Man in the Rain" }, beats: [], optional: null } }) as unknown as Observation;
  const end = (children: readonly unknown[]): EventBlock[] => [{ block: "encounterEnd", label: "The Man in the Rain", children: [{ e: "encounterEnded", result: "victory", way: "cracked" }, ...children] } as unknown as EventBlock];

  it("reads the piece a case put in the kit and the one it put out", () => {
    const r = receiptOf(end([{ e: "piece", piece: BELL, replaced: { ...BELL, name: "A trolley bell", elite: false } }, { e: "gold", delta: 15 }]), obs("encounter"), obs("reward"))!;
    expect(r.gold).toBe(15);
    expect(r.find).toEqual({ took: BELL, replaced: { ...BELL, name: "A trolley bell", elite: false } });
  });

  it("reads a refused find and its 15 gold apart from the case's own", () => {
    const find = { kind: "chalk" as const, name: "Yellow chalk" };
    const r = receiptOf(end([{ e: "pieceRefused", find, case: "the_man_in_the_rain" }, { e: "gold", delta: REFUSED_FIND_GOLD }, { e: "gold", delta: 15 }]), obs("encounter"), obs("reward"))!;
    expect(r.find).toEqual({ refused: find, gold: REFUSED_FIND_GOLD });
    expect(r.gold).toBe(15);
  });

  it("draws the piece in, the one it put out struck through; or the refused find struck through beside its gold", async () => {
    await assets();
    const store = board(3, [BOOK], []);
    const draw = (find: Parameters<typeof FindPaid>[0]["find"]) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FindPaid, { find, act: 3 })));
    const took = draw({ took: BELL, replaced: { ...BELL, name: "A trolley bell", elite: false } });
    expect(tagsWith(took, { "data-find-took": "bell" })).toHaveLength(1);
    expect(tagsWith(took, { "data-find-replaced": "bell", "data-crossed": "true" })).toHaveLength(1);
    const refused = draw({ refused: { kind: "chalk", name: "Yellow chalk" }, gold: REFUSED_FIND_GOLD });
    expect(tagsWith(refused, { "data-find-refused": "chalk", "data-crossed": "true" })).toHaveLength(1);
    expect(tagsWith(refused, { "data-refused-gold": String(REFUSED_FIND_GOLD) })).toHaveLength(1);
  });

  // The Her Mark 4c look, finding 4: page one (a book, a bell, a candle, a mouth, a door) is the only telling of what the
  // kit is for, and it showed only as a 44 px icon on the receipt and a 24 px slot. As the book goes in, the receipt
  // shows the page at reading size; every other piece stays an icon.
  it("shows page one at reading size as the book goes in, and every other piece as an icon", async () => {
    await assets();
    const store = board(3, [BOOK], []);
    const draw = (find: Parameters<typeof FindPaid>[0]["find"]) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FindPaid, { find, act: 3 })));
    const width = (tag: string) => Number(/width:(\d+)px/.exec(tag)?.[1] ?? 0);
    const book = tagsWith(draw({ took: BOOK, replaced: null }), { "data-find-took": "book" });
    expect(book).toHaveLength(1);
    expect(book[0]).toContain('data-page-one="true"');
    expect(width(book[0]!)).toBeGreaterThanOrEqual(200);
    const bell = tagsWith(draw({ took: BELL, replaced: null }), { "data-find-took": "bell" });
    expect(bell[0]).not.toContain("data-page-one");
    expect(width(bell[0]!)).toBeLessThan(60);
  });
});

describe("the kit's note", () => {
  // new:run-bar:kit:note (the words table): once a profile, the first time a piece shows on the run bar.
  it("points at the run bar's first piece once the kit holds one, on any screen, and not before", async () => {
    const { NOTES } = await import("../../src/run/hub/notes.ts");
    const note = NOTES.find((n) => n.id === "kit")!;
    expect(note.line).toBe("These help in the last case, and you can carry four.");
    expect(note.at).toContain("[data-kit-piece]");
    const snap = (store: Store) => ({ ...store.getSnapshot(), profile: { ...store.getSnapshot().profile, taught: ["first-fight"] } });
    expect(note.on(snap(board(3, [CHALK], [RAIN])))).toBe(true);
    expect(note.on(snap(board(3, [], [RAIN])))).toBe(false);
    expect(note.on(snap(board(2, null, [])))).toBe(false);
  });
});

// Regression (a stranger with a phone, 2026-12-24): "These help in the last case, and you can carry four." came up in the
// middle of an empty stage, before the people of the last case were drawn and before its arrow.
describe("a note in a fight", () => {
  it("waits until its people stand there, and only there", () => {
    const now = { ...s1().store.getSnapshot(), mode: "run" as const, prologue: null, cutscene: null, seam: null, caseName: null, hook: false, drawer: null };
    expect(now.screen).toBe("encounter");
    expect(free(now, false)).toBe(false);
    expect(free(now, true)).toBe(true);
    expect(free({ ...now, screen: "board" }, false)).toBe(true);
  });
});
