// The whole screen (app/screen.ts, ui/settings.ts): a row of the settings where the browser gives a page the screen, and the
// Escape that leaves it.

import { act, createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { escapeLeavesScreen } from "../src/app/screen.ts";
import { StoreContext } from "../src/app/context.tsx";
import { useSettings } from "../src/ui/settings.ts";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

/** A browser's page that can fill the screen, as far as the shell reads it. `keys`: who listens for them before the page does. */
function browser(able: boolean) {
  const changed = new Set<() => void>(), keys: ((e: object) => void)[] = [];
  const put = (el: object | null) => async () => void (Object.assign(doc, { fullscreenElement: el }), [...changed].forEach((f) => f()));
  const doc = globalThis.document as unknown as Record<string, unknown>;
  Object.assign(doc, { fullscreenEnabled: able, fullscreenElement: null, exitFullscreen: put(null) });
  Object.assign(doc["documentElement"] as object, { requestFullscreen: put({}) });
  doc["addEventListener"] = (kind: string, f: () => void) => void (kind === "fullscreenchange" && changed.add(f));
  doc["removeEventListener"] = (_: string, f: () => void) => void changed.delete(f);
  vi.stubGlobal("addEventListener", (kind: string, f: (e: object) => void) => void (kind === "keydown" && keys.push(f)));
  /** Whether the page hears an Escape. */
  const heard = (): boolean => {
    let stopped = false;
    for (const f of keys) f({ key: "Escape", stopImmediatePropagation: () => void (stopped = true) });
    return !stopped;
  };
  return { heard, leave: put(null) };
}

async function row(able: boolean) {
  const { store } = testStore();
  let got!: ReturnType<typeof useSettings>;
  const Own = () => ((got = useSettings()), null);
  const page = await mounted(null);
  const b = browser(able);
  await page.after(() => page.draw(createElement(StoreContext.Provider, { value: store as never }, createElement(Own))));
  return { ...b, now: () => got.rows.find((r) => r.id === "screen") };
}

describe("the whole screen", () => {
  it("is left by one Escape, which the page hears nothing of, and the next is the page's again", async () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    const p = await row(true);
    escapeLeavesScreen();
    expect(p.heard()).toBe(true);
    // In act: what the page draws of it is drawn before the test and its window are gone.
    await act(async () => p.now()!.pick("on"));
    expect(p.heard()).toBe(false);
    await act(p.leave);
    // A browser that has left by the time the page is given the press.
    expect(p.heard()).toBe(false);
    vi.advanceTimersByTime(400);
    expect(p.heard()).toBe(true);
    vi.useRealTimers();
  });
});
