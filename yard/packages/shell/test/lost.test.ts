// A page whose script does not come (src/app/lost.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AGAIN_MS, ANSWER_MS, QUIET_MS, SILENT, WAITS, watchScript } from "../src/app/lost.ts";

type Entry = { readonly initiatorType: string; readonly name: string };

/** A page that waits for its script. `reloaded`: it was loaded anew already. `server`: what it says when it is asked, null for no answer. */
function page(o: { reloaded?: boolean; server: () => boolean | null }) {
  const reload = vi.fn();
  const stop = vi.fn();
  let line = true;
  let words: readonly unknown[] | null = null;
  let press = () => {};
  let files = (_: readonly Entry[]) => {};
  const element = () => ({
    style: {},
    setAttribute() {},
    addEventListener: (_: string, on: () => void) => (press = on),
    append: (...said: readonly unknown[]) => (words = said),
  });
  vi.stubGlobal("location", { href: "https://a.example/game/", reload });
  vi.stubGlobal("stop", stop);
  vi.stubGlobal("addEventListener", vi.fn());
  vi.stubGlobal("removeEventListener", vi.fn());
  vi.stubGlobal("performance", { getEntriesByType: () => [{ type: o.reloaded === true ? "reload" : "navigate" }] });
  vi.stubGlobal("document", { createElement: element });
  vi.stubGlobal("fetch", (_: string, init: { signal: AbortSignal }) =>
    new Promise((on, off) => {
      const says = o.server();
      if (says !== null) return on({ ok: says });
      init.signal.addEventListener("abort", () => off(new Error("no answer")));
    }),
  );
  vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  });
  vi.stubGlobal("PerformanceObserver", class {
    constructor(on: (seen: { getEntries(): readonly Entry[] }) => void) {
      files = (came) => on({ getEntries: () => came });
    }
    observe() {}
    disconnect() {
      files = () => {};
    }
  });
  const script = new EventTarget();
  const root = { querySelector: (what: string) => (what === "[data-loading]" && line ? { closest: () => null, replaceWith: () => (line = false) } : null) };
  watchScript(script as HTMLScriptElement, root as unknown as HTMLElement);
  return {
    reload,
    stop,
    said: () => (words === null ? null : words.map((w) => (typeof w === "string" ? w : (w as { textContent: string }).textContent)).join(" ")),
    press: () => press(),
    came: (initiatorType = "script") => files([{ initiatorType, name: "https://a.example/game/assets/a.js" }]),
    script: (event: "load" | "error") => script.dispatchEvent(new Event(event)),
  };
}

// Regression (2026-12-24): a page none of whose files was answered stood on its waiting page for good, with nothing to press.
describe("a page whose script does not come", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => (vi.unstubAllGlobals(), vi.restoreAllMocks(), vi.useRealTimers()));

  it("is loaded anew once by itself where a file failed and the server answers", async () => {
    const p = page({ server: () => true });
    p.script("error");
    await vi.advanceTimersByTimeAsync(AGAIN_MS);
    expect(p.reload).toHaveBeenCalledTimes(1);
    expect(p.said()).toBeNull();
  });

  it("says so the second time, and a press loads it again", async () => {
    const p = page({ server: () => true, reloaded: true });
    p.script("error");
    await vi.advanceTimersByTimeAsync(AGAIN_MS + ANSWER_MS);
    expect(p.reload).not.toHaveBeenCalled();
    expect(p.said()).toBe("The game did not load. Try again");
    p.press();
    expect(p.reload).toHaveBeenCalledTimes(1);
  });

  it("says so where the server does not answer, and is not sent to the browser's own page for that", async () => {
    const p = page({ server: () => null });
    p.script("error");
    await vi.advanceTimersByTimeAsync(AGAIN_MS + ANSWER_MS);
    expect(p.said()).toBe("The game did not load. Try again");
    expect(p.reload).not.toHaveBeenCalled();
  });

  it("lets go of files that hang, and is loaded anew where the server then answers", async () => {
    let hangs = true;
    const p = page({ server: () => (hangs ? null : true) });
    p.stop.mockImplementation(() => (hangs = false));
    await vi.advanceTimersByTimeAsync(QUIET_MS + ANSWER_MS + AGAIN_MS);
    expect(p.stop).toHaveBeenCalledTimes(1);
    expect(p.reload).toHaveBeenCalledTimes(1);
  });

  it("waits on for a weak line, whose files come one by one or which answers", async () => {
    const p = page({ server: () => true });
    for (let i = 0; i < 10; i++) {
      await vi.advanceTimersByTimeAsync(QUIET_MS - 1);
      p.came();
    }
    await vi.advanceTimersByTimeAsync(QUIET_MS * WAITS + 1);
    // Its own questions are files too, by what the browser says.
    p.came("fetch");
    expect(p.stop).not.toHaveBeenCalled();
    p.script("load");
    await vi.advanceTimersByTimeAsync(QUIET_MS * 10);
    expect([p.stop.mock.calls.length, p.reload.mock.calls.length, p.said()]).toEqual([0, 0, null]);
  });

  it("asks a line on which some of the script has come more than once before it takes its silence for an end", async () => {
    const p = page({ server: () => null });
    p.came();
    await vi.advanceTimersByTimeAsync((QUIET_MS + ANSWER_MS) * SILENT - 1);
    expect(p.stop).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(p.stop).toHaveBeenCalledTimes(1);
  });

  it("does not wait for good though the server answers", async () => {
    const p = page({ server: () => true, reloaded: true });
    for (let i = 0; i <= WAITS; i++) {
      await vi.advanceTimersByTimeAsync(QUIET_MS);
      p.came("fetch");
    }
    expect(p.said()).toBe("The game did not load. Try again");
  });
});
