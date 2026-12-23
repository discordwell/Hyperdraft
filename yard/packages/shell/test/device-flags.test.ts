// What a device keeps across runs (game.ts `Slice.device`; ask G2-device-flags: the second game's hints done rode the
// save, which a new run replaces, so each hint showed again on every new run): a flag set in one run is read into the
// next run's local state, and the title's, from `yard.<ns>.device`; a frame or a test's fixture writes none.

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { newRun } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

type Local = ReturnType<typeof tiny.slice.init>;
/** The fixture's slice, keeping on this device whether a card was ever picked up (its `picked` local field). */
const withDevice = (): GameClient<TinyShape> => ({
  ...tiny,
  slice: {
    ...tiny.slice,
    device: {
      write: (l: Local) => ({ everPicked: (l as unknown as { everPicked?: boolean }).everPicked === true || (l as unknown as { picked: number | null }).picked !== null }),
      read: (raw: unknown, l: Local) => ({ ...l, everPicked: (raw as { everPicked?: boolean }).everPicked === true }) as Local,
    },
  },
});

describe("a device's flags", () => {
  it("carries a flag set in one run into the next, and writes none from a fixture", () => {
    const storage = memoryStore();
    const game = withDevice();
    const first = testStore({ storage, game }).store;
    first.newRun("regular", { seed: 1 });
    const card = first.getSnapshot().legal.find((l) => l.action.t === "play");
    first.send({ kind: "local", msg: { t: "pick", uid: (card!.action as { uid: number }).uid } as never });
    expect(storage.getItem(storageKey(game.ns, "device"))).toBe(JSON.stringify({ everPicked: true }));
    // A new page, a new run: the flag is in its local state from the start.
    const next = testStore({ storage, game }).store;
    next.newRun("regular", { seed: 2 });
    expect((next as unknown as { local: { everPicked?: boolean } }).local.everPicked).toBe(true);
    expect((testStore({ storage, game }).store as unknown as { local: { everPicked?: boolean } }).local.everPicked).toBe(true);
    // A fixture writes nothing.
    const quiet = memoryStore();
    const f = testStore({ storage: quiet, game }).store;
    f.loadFixture(newRun({ seed: 1, difficulty: "regular", variant: null }));
    f.send({ kind: "local", msg: { t: "pick", uid: 1 } as never });
    expect(quiet.getItem(storageKey(game.ns, "device"))).toBeNull();
  });

  it("keeps what a message on the title sets for the next run", () => {
    const storage = memoryStore();
    const game = withDevice();
    const title = testStore({ storage, game }).store;
    expect(storage.getItem(storageKey(game.ns, "device"))).toBeNull();
    title.send({ kind: "local", msg: { t: "pick", uid: 1 } as never });
    title.newRun("regular", { seed: 1 });
    expect((title as unknown as { local: { everPicked?: boolean } }).local.everPicked).toBe(true);
  });
});
