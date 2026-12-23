// A run saved by one build and met by another (src/session/save.ts `setAside`, `bringBack`; src/session/session.ts
// `expectOf`). Regression (2026-12-22): a save this build refuses was written over by the first step of a new run and was
// gone, though a release taken back, or a later one that carries it over, could have opened it.

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape, TinyState } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const SLOT = storageKey(tiny.ns, KEY.save);
const ASIDE = storageKey(tiny.ns, KEY.aside);

/** The game as another build has it: its content's hash is its own, and it carries runs over where it says how. */
function build(name: string, migrateSave?: (state: unknown) => TinyState | null): GameClient<TinyShape> {
  const { engine } = tiny;
  const hashed = { ...engine, contentHash: (v: string | null) => (engine.contentHash(v) === null ? null : `${name}-${v ?? "base"}`) };
  return { ...tiny, engine: migrateSave === undefined ? hashed : { ...hashed, migrateSave } };
}

const page = (storage: KeyValueStore, game: GameClient<TinyShape>, by?: string) => testStore({ storage, game, ...(by === undefined ? {} : { by }) }).store;

const playOne = (store: ReturnType<typeof page>) => store.send({ kind: "act", key: store.getSnapshot().legal.find((l) => l.action.t === "play")!.key });

/** A run begun in a build and left where it stands, one card played: the slot's text. */
function left(storage: KeyValueStore, game: GameClient<TinyShape>, seed: number): string {
  const store = page(storage, game);
  store.newRun("regular", { seed });
  playOne(store);
  return storage.getItem(SLOT)!;
}

/** The run in the slot lost: its last page, with nothing left to do in it. */
function lose(storage: KeyValueStore): void {
  const env = JSON.parse(storage.getItem(SLOT)!) as { readonly state: TinyState };
  storage.setItem(SLOT, JSON.stringify({ ...env, state: { ...env.state, page: "over", result: "lost" } }));
}

const seedOf = (text: string | null): number => (JSON.parse(text!) as { readonly state: TinyState }).state.seed;
const offered = (storage: KeyValueStore, game: GameClient<TinyShape>): string => page(storage, game).getSnapshot().shell.save.kind;

describe("a save this build refuses", () => {
  it("is set aside by a new run, and offered again by a build that opens it once that run is over", () => {
    const storage = memoryStore();
    const old = left(storage, build("a"), 11);
    expect(offered(storage, build("b"))).toBe("stale");
    expect(storage.getItem(ASIDE), "reading it moves nothing").toBeNull();
    left(storage, build("b"), 12);
    expect(storage.getItem(ASIDE)).toBe(old);

    // A build that carries runs over: the run in the slot is the one to go on with, and the older waits its turn.
    const next = build("c", (s) => s as TinyState);
    expect(offered(storage, next)).toBe("ok");
    expect(seedOf(storage.getItem(SLOT))).toBe(12);
    lose(storage);
    const store = page(storage, next);
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
    expect(store.send({ kind: "continue" })).toBeNull();
    expect(store.getSnapshot().obs).toEqual(tiny.engine.observe((JSON.parse(old) as { readonly state: TinyState }).state));
    expect(storage.getItem(ASIDE)).toBeNull();
    // What he has done since stands: two runs were begun.
    expect((JSON.parse(storage.getItem(SLOT)!) as { readonly profile: unknown }).profile).toEqual({ runs: 2, wins: 0 });
  });

  it("changes places with one it opens: a release taken back and brought again keeps both runs", () => {
    const storage = memoryStore();
    const [a, b] = [build("a"), build("b")];
    left(storage, a, 11);
    left(storage, b, 12);
    expect(offered(storage, a)).toBe("ok");
    expect([seedOf(storage.getItem(SLOT)), seedOf(storage.getItem(ASIDE))]).toEqual([11, 12]);
    expect(offered(storage, b)).toBe("ok");
    expect([seedOf(storage.getItem(SLOT)), seedOf(storage.getItem(ASIDE))]).toEqual([12, 11]);
  });

  it("gives way to the run being played once that one has grown and there is no room for both", () => {
    const storage = memoryStore();
    const old = left(storage, build("a"), 11);
    const taken = (but: string) => [...storage.data].reduce((sum, [key, held]) => sum + (key === but ? 0 : held.length), 0);
    let room = Infinity;
    const small: KeyValueStore = {
      ...storage,
      setItem: (k, v) => {
        if (taken(k) + v.length > room) throw new Error("QuotaExceededError");
        storage.setItem(k, v);
      },
    };
    const store = page(small, build("b"));
    store.newRun("regular", { seed: 12 });
    expect(storage.getItem(ASIDE)).toBe(old);
    room = taken("");
    playOne(store);
    expect(store.getSnapshot().shell.saveError).toBeNull();
    expect((JSON.parse(storage.getItem(SLOT)!) as { readonly undo: { readonly keys: readonly string[] } }).undo.keys).toHaveLength(1);
    expect(storage.getItem(ASIDE)).toBeNull();
  });
});

describe("a run a game carries over", () => {
  it("is refused where the game cannot show it, and the title stands", () => {
    const storage = memoryStore();
    left(storage, build("a"), 11);
    expect(offered(storage, build("b", (s) => s as TinyState))).toBe("ok");
    for (const lost of [(s: unknown) => ({ ...(s as TinyState), pile: undefined }) as unknown as TinyState, () => null, () => { throw new Error("no such card"); }]) expect(offered(storage, build("b", lost))).toBe("stale");
  });
});

// Regression (a game's lead, 2026-12-23): a build that keeps one thing more of a fight and leaves the content alone opened
// the last build's fight as stored, and the page went blank at the first blow.
describe("a save of this build's content that another build wrote", () => {
  const kept = (s: unknown): TinyState => ({ ...(s as TinyState), seed: 99 });
  const begun = (by: string): KeyValueStore => {
    const storage = memoryStore();
    const store = page(storage, build("a"), by);
    store.newRun("regular", { seed: 11 });
    playOne(store);
    return storage;
  };
  /** What CONTINUE opens, as the page writes it again. */
  const goneOn = (storage: KeyValueStore, game: GameClient<TinyShape>, by?: string): number => {
    const store = page(storage, game, by);
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
    store.continueRun();
    playOne(store);
    return seedOf(storage.getItem(SLOT));
  };

  it("is carried over as one of other content is, and is opened as stored by the build that wrote it", () => {
    expect(goneOn(begun("index-1.js"), build("a", kept), "index-2.js")).toBe(99);
    expect(goneOn(begun("index-1.js"), build("a", kept), "index-1.js")).toBe(11);
    // A page that names no script knows its own content alone.
    expect(goneOn(begun("index-1.js"), build("a", kept))).toBe(11);
  });

  it("is opened as stored where the game carries nothing over, or cannot carry this", () => {
    expect(goneOn(begun("index-1.js"), build("a"), "index-2.js")).toBe(11);
    expect(goneOn(begun("index-1.js"), build("a", () => null), "index-2.js")).toBe(11);
  });
});
