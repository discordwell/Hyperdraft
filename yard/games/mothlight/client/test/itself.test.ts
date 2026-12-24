// The title was silent until the first press, also for whoever plays here often (2026-12-23).

import { afterEach, expect, it, vi } from "vitest";

afterEach(() => (vi.unstubAllGlobals(), vi.resetModules()));

/** Whether the page begins to sound unasked, in a browser whose new contexts stand at `state`. */
async function begins(state: "running" | "suspended"): Promise<boolean> {
  const page = new EventTarget();
  let begun = false;
  page.addEventListener("touchend", () => (begun = true));
  vi.stubGlobal("window", page);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
  vi.stubGlobal("AudioContext", class extends EventTarget {
    state = state;
    close = async () => undefined;
  });
  const { soundsByItself } = await import("../audio/itself.ts");
  soundsByItself();
  await new Promise((go) => setTimeout(go, 700));
  return begun;
}

it("begins by itself where the browser lets a page sound, and waits for a press where it does not", async () => {
  expect(await begins("running")).toBe(true);
  vi.resetModules();
  expect(await begins("suspended")).toBe(false);
});
