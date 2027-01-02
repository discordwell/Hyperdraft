// A page whose script does not come (app/lost.ts). Bug (2026-12-24): a page none of whose files was answered stood on its
// waiting page for good, with nothing to press.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AGAIN_MS, ANSWER_MS, GOES_MS, QUIET_MS, WAITS, setsOut, watchScript } from "../src/app/lost.ts";

const ASKS = "The game did not load. Try again";

/** A page that waits for its script. `reloaded`: it was loaded anew already. `server`: whether it answers when it is asked. */
function page(o: { reloaded?: boolean; server: () => boolean }) {
  const did: string[] = [], reload = vi.fn(() => void did.push("loaded anew")), stop = vi.fn(), script = new EventTarget();
  let words: readonly (string | { textContent: string })[] = [], press = () => {}, files = (_: readonly object[]) => {};
  vi.stubGlobal("location", { href: "https://a.example/game/", reload });
  vi.stubGlobal("stop", stop);
  vi.stubGlobal("addEventListener", () => {});
  vi.stubGlobal("removeEventListener", () => {});
  vi.stubGlobal("performance", { getEntriesByType: () => [{ type: o.reloaded === true ? "reload" : "navigate" }] });
  vi.stubGlobal("document", { createElement: () => ({ style: {}, setAttribute() {}, addEventListener: (_: string, on: () => void) => (press = on), append: (...said: typeof words) => (words = said) }) });
  vi.stubGlobal("fetch", (_: string, init: { signal: AbortSignal }) => new Promise((on, off) => (o.server() ? on({ ok: true }) : init.signal.addEventListener("abort", () => off(new Error("no answer"))))));
  vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  });
  vi.stubGlobal("PerformanceObserver", class {
    constructor(on: (seen: { getEntries(): readonly object[] }) => void) {
      files = (came) => on({ getEntries: () => came });
    }
    observe() {}
    disconnect() {}
  });
  watchScript(script as HTMLScriptElement, { querySelector: (what: string) => (what === "[data-loading]" && words.length === 0 ? { closest: () => null, replaceWith() {} } : null) } as unknown as HTMLElement, () => void did.push("what he pressed is kept"));
  return {
    did,
    reload,
    stop,
    said: () => words.map((w) => (typeof w === "string" ? w : w.textContent)).join(" "),
    press: () => press(),
    came: () => files([{ initiatorType: "script", name: "https://a.example/game/assets/a.js" }]),
    script: (event: "load" | "error") => script.dispatchEvent(new Event(event)),
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => void (vi.restoreAllMocks(), vi.useRealTimers()));

it("a file that failed is asked for once more by itself, and after that the page says so and has a button", async () => {
  const first = page({ server: () => true });
  first.script("error");
  await vi.advanceTimersByTimeAsync(AGAIN_MS);
  expect([first.reload.mock.calls.length, first.said()]).toEqual([1, ""]);
  const second = page({ server: () => true, reloaded: true });
  second.script("error");
  await vi.advanceTimersByTimeAsync(AGAIN_MS + ANSWER_MS);
  expect([second.reload.mock.calls.length, second.said()]).toEqual([0, ASKS]);
  second.press();
  expect(second.reload).toHaveBeenCalledTimes(1);
});

// Regression (a first visitor's REGULAR on a bad line, 2026-12-29): he read the story and stood on the title again.
it.each([false, true])("what he has pressed is kept before the page is loaded anew, by itself or by the button (loaded anew already: %s)", async (reloaded) => {
  const p = page({ server: () => true, reloaded });
  p.script("error");
  await vi.advanceTimersByTimeAsync(AGAIN_MS + ANSWER_MS);
  if (reloaded) p.press();
  expect(p.did).toEqual(["what he pressed is kept", "loaded anew"]);
});

it("with no line at all the page says so, and is not given up for the browser's own", async () => {
  const p = page({ server: () => false });
  p.script("error");
  await vi.advanceTimersByTimeAsync(AGAIN_MS + ANSWER_MS);
  expect([p.reload.mock.calls.length, p.said()]).toEqual([0, ASKS]);
});

it("files that hang are let go, and the page is loaded anew once the server answers", async () => {
  let hangs = true;
  const p = page({ server: () => !hangs });
  p.stop.mockImplementation(() => (hangs = false));
  await vi.advanceTimersByTimeAsync(QUIET_MS + ANSWER_MS + AGAIN_MS);
  expect([p.stop.mock.calls.length, p.reload.mock.calls.length]).toEqual([1, 1]);
});

// Regression (Safari's engine, 2027-01-02): Play sideways, pressed before the script had come, never got there.
it("a page on its way to another address stops nothing and says nothing, and is lost where it never gets there", async () => {
  const p = page({ server: () => true });
  setsOut();
  p.script("error");
  await vi.advanceTimersByTimeAsync(GOES_MS - 1);
  expect([p.stop.mock.calls.length, p.reload.mock.calls.length, p.said()]).toEqual([0, 0, ""]);
  await vi.advanceTimersByTimeAsync(1 + AGAIN_MS);
  expect(p.reload).toHaveBeenCalledTimes(1);
});

it("a weak line, whose files come one by one, is waited for", async () => {
  const p = page({ server: () => true });
  for (let i = 0; i < 10; i++) {
    await vi.advanceTimersByTimeAsync(QUIET_MS - 1);
    p.came();
  }
  await vi.advanceTimersByTimeAsync(QUIET_MS * WAITS + 1);
  p.script("load");
  await vi.advanceTimersByTimeAsync(QUIET_MS * 10);
  expect([p.stop.mock.calls.length, p.reload.mock.calls.length, p.said()]).toEqual([0, 0, ""]);
});
