// Saves (SPEC §3.5, §16 "A reload restores the moment"; game.ts `Envelope` version 2): the slot is the game's
// (`yard.<ns>.save`) and names its game, a reload returns the same observation and what the slice keeps, a save of
// another game, schema or build is refused with its profile kept, blocked storage never stops the game, and a fixture
// never writes.

import { describe, expect, it } from "vitest";
import { ENVELOPE_VERSION, storageKey } from "../src/game.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore, readSlot } from "../src/session/save.ts";
import { Session, expectOf } from "../src/session/session.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const SLOT = storageKey(tiny.ns, "save");

function reload(store: KeyValueStore): Session<TinyShape> {
  const o = readSlot<TinyShape>(store, expectOf(tiny));
  if (o.kind !== "ok") throw new Error(`the save did not load: ${o.kind}`);
  return Session.resume(tiny, o.envelope, { store });
}

const start = (store: KeyValueStore, profile = engine.profiles.fresh) => Session.newRun(tiny, { seed: 2, difficulty: "regular", variant: "sharp" }, { mode: "run", store, profile });

describe("saves", () => {
  it("are version 2, under the game's namespace, and name the game, its variant and its content hash", () => {
    const store = memoryStore();
    start(store);
    const env = JSON.parse(store.getItem(SLOT)!) as Record<string, unknown>;
    expect([...store.data.keys()]).toEqual([SLOT]);
    expect(env).toMatchObject({ v: ENVELOPE_VERSION, game: "tiny", schema: 1, variant: "sharp", contentHash: "tiny-1-sharp" });
  });

  it("restore the moment after a step and an undo", () => {
    const store = memoryStore();
    const s = start(store);
    const play = s.legal().find((l) => l.action.t === "play")!;
    s.act(play.key);
    expect(reload(store).obs()).toEqual(s.obs());
    s.undo();
    expect(reload(store).obs()).toEqual(s.obs());
  });

  // The X5 check, 2026-12-08: UNDO was lost over a reload. The save keeps the bottom of the undo stack and the keys
  // since (one state more), and a reload steps them again.
  it("keep what UNDO can take back over a reload, at the cost of one state", () => {
    const store = memoryStore();
    const s = start(store);
    // Guards first: a play that fells the foe ends the fight and cannot be undone.
    const plays = () => s.legal().filter((l) => l.action.t === "play");
    const isGuard = (a: TinyShape["action"]) => a.t === "play" && s.obs().hand.find((h) => h.uid === a.uid)?.card === "guard";
    const guard = () => plays().find((l) => isGuard(l.action)) ?? plays()[0]!;
    s.act(guard().key);
    s.act(guard().key);
    expect(s.undoDepth()).toBe(2);
    const env = JSON.parse(store.getItem(SLOT)!) as { readonly undo: { readonly keys: readonly string[] } | null };
    expect(env.undo?.keys).toHaveLength(2);
    const back = reload(store);
    expect(back.undoDepth()).toBe(2);
    expect(back.undo()).toBe(true);
    expect(s.undo()).toBe(true);
    expect(back.obs()).toEqual(s.obs());
    // Taken back to the bottom, the history is gone from the save; a step that cannot be undone clears it too.
    back.undo();
    expect(reload(store).undoDepth()).toBe(0);
    expect((JSON.parse(store.getItem(SLOT)!) as { readonly undo: unknown }).undo).toBeNull();
    // A history that does not end on the saved state (another build's steps) is dropped, not trusted.
    s.act(guard().key);
    const raw = JSON.parse(store.getItem(SLOT)!) as Record<string, unknown>;
    store.setItem(SLOT, JSON.stringify({ ...raw, undo: { base: raw["state"], keys: ["end"] } }));
    expect(reload(store).undoDepth()).toBe(0);
  });

  it("refuse another game's, another schema's or another build's save, and keep its profile", () => {
    const store = memoryStore();
    start(store, { runs: 3, wins: 1 });
    const env = JSON.parse(store.getItem(SLOT)!) as Record<string, unknown>;
    for (const [field, value, why] of [
      ["game", "other", "another game's"],
      ["schema", 99, "schema"],
      ["contentHash", "another-build", "another build's content"],
      ["variant", "nonesuch", "no variant"],
      ["v", 1, "format"],
    ] as const) {
      store.setItem(SLOT, JSON.stringify({ ...env, [field]: value }));
      const o = readSlot<TinyShape>(store, expectOf(tiny));
      expect(o.kind, field).toBe("stale");
      if (o.kind === "stale") {
        expect(o.why, field).toContain(why);
        expect(engine.profiles.parse(o.profile), field).toEqual({ runs: 4, wins: 1 });
      }
    }
    store.setItem(SLOT, "not json");
    expect(readSlot<TinyShape>(store, expectOf(tiny)).kind).toBe("stale");
  });

  it("keep playing when storage throws, and say so", () => {
    const blocked: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {},
    };
    const s = start(blocked);
    expect(s.saveError).toContain("Quota");
    expect(s.act(s.legal()[0]!.key).ok).toBe(true);
  });

  it("are never written by a fixture", () => {
    const store = memoryStore();
    const s = Session.newRun(tiny, { seed: 4, difficulty: "regular", variant: null }, { mode: "fixture", store, profile: engine.profiles.fresh });
    s.act(s.legal()[0]!.key);
    expect(store.getItem(SLOT)).toBeNull();
  });

  it("keep what the game's slice keeps over a reload (Slice.kept)", () => {
    const storage = memoryStore();
    const { store } = testStore({ storage });
    store.newRun("regular", { seed: 3 });
    const uid = store.getSnapshot().obs!.hand[0]!.uid;
    store.send({ kind: "local", msg: { t: "pick", uid } });
    const again = testStore({ storage }).store;
    expect(again.send({ kind: "continue" })).toBeNull();
    expect(again.getSnapshot().model.picked).toBe(uid);
    expect(again.getSnapshot().obs).toEqual(store.getSnapshot().obs);
  });
});
