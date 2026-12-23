// A turn taken back whole, its end included (game.ts `Slice.holds`, `Input` "turnBack"): a first lesson's second try. For
// the run, its save and its record it was never played, and UNDO reaches no further for it.

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import type { RecordLine } from "../src/session/record.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** The fixture, whose turns are held whole under the name `of` has now, on a page that records its runs. */
function page(of: { turn: string | null }, storage: KeyValueStore = memoryStore()) {
  const game: GameClient<TinyShape> = { ...tiny, slice: { ...tiny.slice, holds: () => of.turn } };
  let ids = 0;
  const runlog = new RunLogBox({ ns: game.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: "abc12345", now: () => 1_700_000_000_000, randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
  return { store: testStore({ storage, game, runlog }).store, storage, saved: () => JSON.parse(storage.getItem(storageKey(game.ns, "save"))!) as { state: { pile: unknown }; undo: unknown; rec: unknown } };
}
type Page = ReturnType<typeof page>;
function act(p: Page, ...keys: readonly string[]): void {
  for (const k of keys) {
    const key = k === "play" ? p.store.getSnapshot().legal.find((l) => l.action.t === "play")!.key : k;
    expect(p.store.press(key), k).toBeNull();
    p.store.settleNow();
  }
}
const lines = (p: Page): readonly RecordLine[] => p.store.currentSession()!.recordLines()!;

describe("a turn taken back whole", () => {
  it("is as it began to the last card of the pile, and neither the save nor the record says it was played", () => {
    const p = page({ turn: "1" });
    p.store.newRun("regular", { seed: 3 });
    const began = p.saved();
    // A draw shows a card and the end of the turn is the foe's: UNDO stops at both.
    act(p, "play", "draw", "play", "end");
    expect(p.saved().state).not.toEqual(began.state);
    expect(p.store.getSnapshot().shell.undoDepth).toBe(0);
    expect(p.store.undo()).toBe(false);
    p.store.send({ kind: "turnBack" });
    expect(p.saved()).toEqual(began);
    expect(p.store.obs()).toEqual(tiny.engine.observe(began.state as never));
    expect(p.store.turnBack()).toBe(false);
    // Played on, it is the record of a run that never took it back.
    act(p, "play", "end");
    const other = page({ turn: null });
    other.store.newRun("regular", { seed: 3 });
    act(other, "play", "end");
    expect(lines(p).slice(1)).toEqual(lines(other).slice(1));
  });

  it("comes back after the page was closed and opened, in the turn and past its end", () => {
    const p = page({ turn: "1" });
    p.store.newRun("regular", { seed: 5 });
    const { state } = p.saved();
    act(p, "draw", "play");
    const second = page({ turn: "1" }, p.storage);
    expect(second.store.continueRun()).toBe(true);
    // The play is UNDO's still; the draw is not.
    expect(second.store.getSnapshot().shell.undoDepth).toBe(1);
    act(second, "end");
    const third = page({ turn: "2" }, p.storage);
    expect(third.store.continueRun()).toBe(true);
    expect(third.store.getSnapshot().shell.undoDepth).toBe(0);
    expect(third.store.turnBack()).toBe(true);
    expect(third.saved().state).toEqual(state);
    expect(third.saved().undo).toBeNull();
  });

  it("stands once a step is taken under another name, and that turn is the one held from its own first step", () => {
    const of: { turn: string | null } = { turn: "1" };
    const p = page(of);
    p.store.newRun("regular", { seed: 7 });
    act(p, "play", "end");
    const { state } = p.saved();
    of.turn = "2";
    act(p, "play");
    expect(p.store.getSnapshot().shell.undoDepth).toBe(1);
    act(p, "end");
    expect(p.store.turnBack()).toBe(true);
    expect(p.saved().state).toEqual(state);
    of.turn = null;
    act(p, "play", "end");
    expect(p.store.turnBack()).toBe(false);
    expect(p.saved().undo).toBeNull();
  });
});
