// The trace gate's items for a game other than the first (HR check, 2026-12-10): the bench plays the first game's stand-in
// cases, and on any game lacking them `pnpm` trace threw "unknown case wine_cellar" before an item was read, so no other
// game could keep a trace. The gate's items leave the bench out there, as the text digest does; the first game keeps it.

import { describe, expect, it } from "vitest";
import { benchLacks, traceItems, traceItemsFor, traceLine } from "../src/index.ts";
import { noir } from "@yard/content-noir";
import { herdGame } from "./contract/herd.ts";

describe("the trace gate's items", () => {
  it("leave out the bench on a game lacking its cases, and keep it on the first game", () => {
    const first = noir;
    expect(benchLacks(first)).toEqual([]);
    expect(traceItemsFor(first)).toEqual(traceItems());
    expect(benchLacks(herdGame).length).toBeGreaterThan(0);
    const bench = traceItems().find((it) => it.kind === "bench")!;
    expect(() => traceLine(herdGame, bench)).toThrow(/unknown case/);
    const items = traceItemsFor(herdGame);
    expect(items.filter((it) => it.kind === "bench")).toEqual([]);
    expect(items).toHaveLength(traceItems().length - 1);
    // An item of each other kind plays on it, twice the same.
    const enc = items.find((it) => it.kind === "encounter")!;
    expect(traceLine(herdGame, enc)).toBe(traceLine(herdGame, enc));
  });
});
