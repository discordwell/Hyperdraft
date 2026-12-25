// A run is never lost: a reload brings back the very moment, a save this build cannot open waits for one that can, and no
// other page of the site writes over it.

import { describe, expect, it, vi } from "vitest";
import type { GameClient, GameShape } from "../src/game.ts";
import { KEY, clientRefusal, namespaceOf, openEnvelope, storageKey } from "../src/game.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape, TinyState } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, render, testStore } from "./helpers.ts";

const SLOT = storageKey(tiny.ns, KEY.save);
const page = (storage: KeyValueStore, game: GameClient<TinyShape> = tiny, by?: string) => testStore({ storage, game, ...(by === undefined ? {} : { by }) }).store;
type Page = ReturnType<typeof page>;
const playOne = (p: Page) => expect(p.press(p.getSnapshot().legal.find((l) => l.action.t === "play")!.key)).toBeNull();
const offered = (p: Page): string => p.getSnapshot().shell.save.kind;
const saved = (storage: KeyValueStore) => JSON.parse(storage.getItem(SLOT)!) as { readonly state: TinyState; readonly profile: unknown };

/** The game as another build has it: its content is its own, and it carries runs over where it says how. */
function build(name: string, migrateSave?: (state: unknown) => TinyState | null): GameClient<TinyShape> {
  const engine = { ...tiny.engine, contentHash: (v: string | null) => (tiny.engine.contentHash(v) === null ? null : `${name}-${v ?? "base"}`) };
  return { ...tiny, engine: migrateSave === undefined ? engine : { ...engine, migrateSave } };
}
/** A run begun in a build and left with one card played. */
function left(storage: KeyValueStore, game: GameClient<TinyShape>, seed: number, by?: string): string {
  const p = page(storage, game, by);
  p.newRun("regular", { seed });
  playOne(p);
  return storage.getItem(SLOT)!;
}

describe("a reload", () => {
  it("brings back the run as it stood after every step, with what can be done in it", () => {
    for (let seed = 1; seed <= 3; seed++) {
      const storage = memoryStore(), p = page(storage), r = rand(seed);
      p.newRun("regular", { seed });
      for (let i = 0; i < 200 && p.getSnapshot().legal.length > 0; i++) {
        p.press(choose("random", p.getSnapshot().legal, r));
        const again = page(storage);
        again.continueRun();
        expect(again.obs()).toEqual(p.obs());
        expect(again.getSnapshot().legal).toEqual(p.getSnapshot().legal);
      }
    }
  });

  // 2026-12-08: UNDO was lost over a reload.
  it("keeps what UNDO can take back, and the card he had picked up", () => {
    const storage = memoryStore(), p = page(storage);
    p.newRun("regular", { seed: 2 });
    const before = p.obs();
    p.press(p.getSnapshot().legal.find((l) => l.action.t === "play" && p.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)!.card === "guard")!.key);
    const { uid } = p.obs()!.hand[0]!;
    p.send({ kind: "local", msg: { t: "pick", uid } });
    const again = page(storage);
    again.continueRun();
    expect(again.getSnapshot().model.picked).toBe(uid);
    again.send({ kind: "undo" });
    expect(again.obs()).toEqual(before);
  });
});

it("a browser that keeps nothing lets him play on, and says so", () => {
  const p = page({ getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); }, removeItem: () => {} });
  p.newRun("regular");
  playOne(p);
  expect(p.getSnapshot().shell.saveError).toContain("Quota");
});

describe("a save this build does not open", () => {
  // The Beast's hosted build, 2026-12-20: the title said "Save not loaded: the save's schema is 1301, this build's 13."
  it("is told to him in his own words, whatever is wrong with it, and his record stays", () => {
    const storage = memoryStore();
    const good = JSON.parse(left(storage, tiny, 2)) as object;
    for (const wrong of ["{", "null", "7", ...[{ v: 1 }, { game: "other" }, { schema: 1301 }, { contentHash: "old" }, { variant: "gone" }, { state: null }].map((x) => JSON.stringify({ ...good, ...x }))]) {
      const slot = openEnvelope<GameShape>(wrong, { game: tiny.ns, schema: tiny.engine.schema, contentHash: tiny.engine.contentHash });
      if (slot.kind !== "stale") throw new Error(`${wrong} was opened`);
      expect(slot.said).toMatch(/new run.*starts fresh/i);
      expect(slot.said).not.toMatch(/schema|format|build|content|hash|json|object|variant|state|\d/i);
    }
    storage.setItem(SLOT, JSON.stringify({ ...good, schema: 1301 }));
    const said = render(page(storage)).replace(/<[^>]*>/g, " ");
    expect(said).toMatch(/starts fresh/i);
    expect(said).not.toContain("1301");
    const next = page(storage);
    next.newRun("regular");
    expect(saved(storage).profile).toEqual({ runs: 2, wins: 0 });
  });

  // 2026-12-22: it was written over by the first step of a new run, though a release taken back, or a later one that
  // carries it over, could have opened it.
  it("is set aside by a new run, and offered again by a build that opens it once that run is over", () => {
    const storage = memoryStore(), old = left(storage, build("a"), 11);
    expect(offered(page(storage, build("b")))).toBe("stale");
    left(storage, build("b"), 12);
    const next = build("c", (s) => s as TinyState);
    expect([offered(page(storage, next)), saved(storage).state.seed]).toEqual(["ok", 12]);
    storage.setItem(SLOT, JSON.stringify({ ...saved(storage), state: { ...saved(storage).state, page: "over", result: "lost" } }));
    const p = page(storage, next);
    p.continueRun();
    expect(p.obs()).toEqual(tiny.engine.observe((JSON.parse(old) as { readonly state: TinyState }).state));
  });

  it("is one the game cannot carry over: the title stands", () => {
    const storage = memoryStore();
    left(storage, build("a"), 11);
    for (const lost of [(s: unknown) => ({ ...(s as TinyState), pile: undefined }) as unknown as TinyState, () => null, () => { throw new Error("no such card"); }]) expect(offered(page(storage, build("b", lost)))).toBe("stale");
  });

  // A game's lead, 2026-12-23: a build that keeps one thing more of a fight and leaves the content alone opened the last
  // build's fight as stored, and the page went blank at the first blow.
  it("is carried over by a build of the same content too, where another build wrote it", () => {
    const now = build("a", (s) => ({ ...(s as TinyState), seed: 99 }));
    for (const [by, seed] of [["index-2.js", 99], ["index-1.js", 11]] as const) {
      const storage = memoryStore();
      left(storage, build("a"), 11, "index-1.js");
      const p = page(storage, now, by);
      p.continueRun();
      playOne(p);
      expect(saved(storage).state.seed).toBe(seed);
    }
  });
});

describe("the run in the slot is written over by nothing else", () => {
  it("not by a fixture, which is a picture's or a check's", () => {
    const storage = memoryStore(), mine = left(storage, tiny, 2), p = page(storage);
    p.newRun("regular", { seed: 4, mode: "fixture" });
    playOne(p);
    expect(storage.getItem(SLOT)).toBe(mine);
  });

  // 2026-12-24: a start opened by its address wrote its run over the one that somebody was playing in the same browser.
  it("not by a page opened as a trial", async () => {
    vi.stubGlobal("location", { search: "?trial&start=last" });
    vi.resetModules();
    try {
      expect((await import("../src/game.ts")).storageKey(tiny.ns, KEY.save)).not.toBe(SLOT);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  // 2026-12-08: a second game's client, copied with the first one's namespace, overwrote its save on the same site.
  it("not by another game: one that keeps its things under another's name is not built", () => {
    expect(clientRefusal({ id: "toy", ns: "toy" }, "toy")).toBeNull();
    expect(clientRefusal({ id: "second", ns: "toy" }, "second")).toMatch(/keeps its keys under toy/);
    expect(clientRefusal({ id: "toy", ns: "toy" }, "second")).toMatch(/the build is of second/);
    for (const bad of ["", "toy.save", "to y"]) expect(() => namespaceOf(bad)).toThrow(/namespace/);
  });
});
