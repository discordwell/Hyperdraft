// A kept run is told by a part of the script that comes over the line, and the line may be down when it is asked for.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { TELL, tellKept } from "../src/kept/telling.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import { memoryStore } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const line = vi.hoisted(() => ({ down: true }));
vi.mock("../src/kept/tell.ts", async (real) => {
  if (line.down) throw new Error("the line is down");
  return real();
});

afterEach(() => void vi.useRealTimers());

describe("a run that is kept while the line is down", () => {
  // Regression (HOLD FAST's lead, 2026-12-25): its page said that the browser had had no room for the steps of the run.
  it("is told once somebody asks for it with the line back", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const storage = memoryStore(), transport = { post: () => Promise.resolve(200), beacon: () => true };
    const runlog = new RunLogBox({ ns: tiny.ns, storage, url: "http://play.test/runlog", transport, commit: "test0001", now: () => Date.parse("2026-12-20T10:00:00Z"), randomId: () => "0000-kept-0001", enabled: true });
    const { store: page, clock } = testStore({ storage, runlog }), store = page as unknown as Store<GameShape>;
    page.newRun("hard", { seed: 4 });
    for (let i = 0; i < 400 && page.endedRun() === null; i++) {
      page.press(page.getSnapshot().obs!.page === "reward" ? "skip" : "end");
      clock.advance(1_000);
    }
    const { run, lines } = store.endedRun()!, ask = () => tellKept(store, run.runId, run.endedAt);
    expect(store.shelf.keep(lines, null)).toBe("kept");
    let told: unknown = "not yet";
    void ask().then((t) => (told = t));
    await vi.advanceTimersByTimeAsync(5_000);
    expect([TELL.now().lost, told]).toEqual([true, "not yet"]);
    // The part itself comes in its own time, not in the test's.
    vi.useRealTimers();
    line.down = false;
    void ask();
    await vi.waitFor(() => expect(told).toMatchObject({ from: "whole" }), 5_000);
  });
});
