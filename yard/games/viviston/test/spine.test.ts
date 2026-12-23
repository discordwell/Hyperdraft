// The chart's stylesheet on either ground.

import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";

test("every colour the chart asks for is set on either ground, or has another to fall back on", async () => {
  // On the pale ground a stop that falls away was a black disc: its colour was only set on the dark one (2026-12-23).
  const page = ["chart", "parts"].map((name) => readFileSync(new URL(`../client/${name}.tsx`, import.meta.url), "utf8")).join("");
  for (const ground of ["pale", "dark"]) {
    vi.resetModules();
    vi.stubGlobal("location", { search: `?ground=${ground}` });
    const { SPINE_CSS, GROUND } = await import("../client/spine.ts");
    expect(GROUND).toBe(ground);
    const set = new Set([...SPINE_CSS.matchAll(/(--[\w-]+)\s*:/g), ...page.matchAll(/"(--[\w-]+)":/g)].map((m) => m[1]));
    const asked = [...SPINE_CSS.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1] as string);
    expect(asked.length).toBeGreaterThan(50);
    expect([...new Set(asked)].filter((name) => !set.has(name) && !/^--(game|font)-/.test(name)), ground).toEqual([]);
  }
  vi.unstubAllGlobals();
});
