// The intro by version (story v3 7.1, BUILD.md K9). The owner, 2026-12-08 (BRIEF 5.17): the old hook was still
// everywhere, and a profile that had seen the first intro never saw another, the owner's own among them. Each run opens
// on the freeze and the black line; the panels play while the profile's `introSeen` is below `INTRO_VERSION`, and count
// as seen once the last one shows or Esc leaves them.

import { describe, expect, it } from "vitest";
import { INTRO_VERSION, noir } from "@yard/content-noir";
import type { Store } from "../../src/shared/app/store.ts";
import { PROLOGUE_PANELS } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";
import { testStore } from "../shared/store-runs.ts";

/** A page over `storage`, as a reload makes it: the profile comes from the slot. */
const page = (storage: KeyValueStore): Store => testStore(noir, storage).store;

/** The opening's beats as a player clicking through sees them, until the case card. */
function clickThrough(store: Store): string[] {
  const beats: string[] = [];
  for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
    const p = store.getSnapshot().prologue!;
    beats.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
    store.advancePrologue();
  }
  return beats;
}

/** The slot as the build before versions left it: a run of other content (stale here) and a profile that saw its intro. */
function oldSlot(): KeyValueStore {
  const storage = memoryStore();
  storage.setItem(SAVE_KEY, JSON.stringify({ v: 1, schema: 1, contentHash: "an-older-build", state: {}, journal: [], receipt: null, profile: { runsPlayed: 3, coldOpensSeen: [], deaths: [{ act: 1 }], room9Seen: ["from-the-top"], introSeen: true, taught: [] } }));
  return storage;
}

const PANELS = Array.from({ length: PROLOGUE_PANELS }, (_, i) => `panel${i}`);
// The black line comes after the panels, for it tells what the last of them turns on (somebody's first evening, 2026-12-24),
// and Act 1's card after it (story v3 7.1); a replay from Settings ends on the line.
const ALL = ["freeze", ...PANELS, "black", "act"];

describe("the intro by version", () => {
  it("shows a profile that saw the first intro the four new panels once and the black line after them, then black and Act 1's card", () => {
    const storage = oldSlot();
    const first = page(storage);
    expect(first.getSnapshot().profile.introSeen).toBe(1);
    first.newRun("regular", { seed: 3 });
    expect(clickThrough(first)).toEqual(ALL);
    // A reload keeps what the run marked.
    const second = page(storage);
    expect(second.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
    second.newRun("regular", { seed: 4 });
    // The words build's lookers (2026-12-09): a second run had no act card; Act 1's card shows every run.
    expect(clickThrough(second)).toEqual(["freeze", "black", "act"]);
  });

  it("counts the intro as seen when Esc leaves it on a panel: it does not stand in his way on the next run", () => {
    const storage = memoryStore();
    const store = page(storage);
    store.newRun("regular", { seed: 3 });
    store.advancePrologue();
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toEqual({ phase: "panel", panel: 1 });
    // His line is still told: every run tells it.
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toBeNull();
    store.newRun("regular", { seed: 4 });
    expect(clickThrough(store)).toEqual(["freeze", "black", "act"]);
    expect(page(storage).getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
  });
});
