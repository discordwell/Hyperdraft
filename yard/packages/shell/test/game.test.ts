// The interface's pure helpers (src/game.ts, src/page.ts): a save is read only by the game that wrote it and only by the
// build whose content it holds; every key is under the game's namespace; a log's cues come depth first; a selector
// quotes what it is given.

import { describe, expect, it, vi } from "vitest";
import type { Block, Cue, GameEvent, GameShape } from "../src/game.ts";
import { ENVELOPE_VERSION, KEY, SAVE_REFUSED, clientRefusal, cuesOf, isBlock, namespaceOf, openEnvelope, storageKey, storagePrefix } from "../src/game.ts";
import { ATTR, attrIs, isPageKind, sel } from "../src/page.ts";

const ns = namespaceOf("toy");
const expect_ = { game: ns, schema: 3, contentHash: (v: string | null) => (v === null ? "h-default" : v === "loose" ? "h-loose" : null) };
const save = (over: Record<string, unknown> = {}) => JSON.stringify({ v: ENVELOPE_VERSION, game: "toy", schema: 3, contentHash: "h-default", variant: null, state: { hp: 9 }, profile: { runs: 2 }, kept: null, rec: null, ...over });

describe("storage keys", () => {
  it("put every key of a game under its namespace, the player's id included", () => {
    expect(storageKey(ns, "save")).toBe("yard.toy.save");
    expect(storageKey(namespaceOf("the-2nd"), "run.abc")).toBe("yard.the-2nd.run.abc");
    expect(storageKey(ns, KEY.player)).toBe("yard.toy.player");
    expect(Object.values(KEY).every((k) => storageKey(ns, k).startsWith(storagePrefix(ns)))).toBe(true);
    expect(storagePrefix(ns)).toBe("yard.toy.");
  });

  // A start opened by its address wrote its run over the one that somebody was playing in the same browser (2026-12-24).
  it("lie apart on a page opened as a trial, and never where a run that is played lies", async () => {
    vi.stubGlobal("location", { search: "?trial&start=last" });
    vi.resetModules();
    try {
      const trial = await import("../src/game.ts");
      expect(trial.storageKey(ns, "save")).toBe("yard.trial.toy.save");
      expect(trial.storageKey(ns, "save").startsWith(storagePrefix(ns))).toBe(false);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it("refuse a namespace that could reach into another's keys", () => {
    for (const bad of ["", "Toy", "toy.save", "1toy", "-toy", "to y"]) expect(() => namespaceOf(bad)).toThrow(/namespace/);
  });

  // Regression (2026-12-08, the X5 check): a second game's client copied with the stub's namespace built, passed every
  // test and, on the same origin, overwrote the stub's save with its own run. A client's namespace is its manifest's id.
  it("refuse a client whose namespace is not its id, or whose id is not the build's game", () => {
    expect(clientRefusal({ id: "toy", ns: "toy" }, "toy")).toBeNull();
    expect(clientRefusal({ id: "second", ns: "toy" }, "second")).toMatch(/keeps its keys under toy/);
    expect(clientRefusal({ id: "toy", ns: "toy" }, "second")).toMatch(/the build is of second/);
    expect(clientRefusal({ id: "toy", ns: "toy" }, undefined)).toMatch(/the build is of undefined/);
  });
});

describe("openEnvelope", () => {
  it("loads a save of this game and this build, under its variant", () => {
    const o = openEnvelope<GameShape>(save(), expect_);
    expect(o).toMatchObject({ kind: "ok", envelope: { game: "toy", state: { hp: 9 }, variant: null } });
    expect(openEnvelope<GameShape>(save({ variant: "loose", contentHash: "h-loose" }), expect_)).toMatchObject({ kind: "ok", envelope: { variant: "loose" } });
  });

  it("is empty with no save", () => {
    expect(openEnvelope<GameShape>(null, expect_)).toEqual({ kind: "none" });
  });

  it("refuses another game's save on the same site, keeping its profile for the reader", () => {
    expect(openEnvelope<GameShape>(save({ game: "other" }), expect_)).toEqual({ kind: "stale", why: "the save is another game's (other)", said: SAVE_REFUSED.game, profile: { runs: 2 } });
  });

  it("refuses an older format, another schema, another build's content and a variant this build lacks", () => {
    expect(openEnvelope<GameShape>(save({ v: 1 }), expect_)).toMatchObject({ kind: "stale", why: "the save's format is 1, this build reads 2" });
    expect(openEnvelope<GameShape>(save({ schema: 2 }), expect_)).toMatchObject({ kind: "stale", why: "the save's schema is 2, this build's 3" });
    expect(openEnvelope<GameShape>(save({ contentHash: "h-old" }), expect_)).toMatchObject({ kind: "stale", why: "the save is of another build's content" });
    expect(openEnvelope<GameShape>(save({ variant: "gone", contentHash: "x" }), expect_)).toMatchObject({ kind: "stale", why: "this build has no variant gone" });
  });

  it("reads anything that is not a save as stale, never a crash", () => {
    for (const raw of ["{", "null", "[]", "7", save({ state: null })]) expect(openEnvelope<GameShape>(raw, expect_).kind).toBe("stale");
  });
});

type E = { readonly e: "hit" | "drawn"; readonly n: number };

describe("cuesOf", () => {
  it("lays a log out depth first: a block's start, its children, its end, each with the blocks around it", () => {
    const inner: Block<E> = { block: "act", label: "rat", children: [{ e: "hit", n: 3 }] };
    const outer: Block<E> = { block: "enemyTurn", label: "", children: [inner, { e: "drawn", n: 1 }] };
    const shape = (c: Cue<E>) => (c.t === "event" ? `${c.event.e}@${c.within.map((b) => b.block).join("/")}` : c.t === "block" ? `${c.block.block}:${c.edge}` : c.panel);
    expect(cuesOf<E>([{ e: "drawn", n: 0 }, outer]).map(shape)).toEqual(["drawn@", "enemyTurn:start", "act:start", "hit@enemyTurn/act", "act:end", "drawn@enemyTurn", "enemyTurn:end"]);
  });

  it("tells a block from an event by its children, so an event may carry any other field", () => {
    const withBlockField: GameEvent & { readonly block: number } = { e: "guard", block: 5 };
    expect(isBlock<GameEvent>(withBlockField)).toBe(false);
    expect(isBlock<GameEvent>({ block: "play", label: "", children: [] })).toBe(true);
  });
});

describe("the page's selectors", () => {
  it("quote a key whatever it holds", () => {
    expect(sel.action('play:12:e"3')).toBe('[data-action-key="play:12:e\\"3"]');
    expect(sel.card(7)).toBe('[data-card-uid="7"]');
    expect(attrIs(ATTR.drop, "slot\\2")).toBe('[data-drop="slot\\\\2"]');
  });

  it("know the kinds of page and no other", () => {
    expect(isPageKind("fight")).toBe(true);
    expect(isPageKind("encounter")).toBe(false);
  });
});
