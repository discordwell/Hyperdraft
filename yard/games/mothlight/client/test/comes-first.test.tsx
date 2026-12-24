// The stage as it first comes onto a page that has a place of its own on it (skin/theatre.tsx).

import { expect, it, vi } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { AT, DOES, PACE, WARMED } from "../skin/light.ts";

const hooks = vi.hoisted(() => ({ runs: [] as (() => unknown)[], says: [] as unknown[] }));
vi.mock("react", async (real) => ({
  ...(await real<object>()),
  useRef: (first: unknown) => ({ current: first ?? {} }),
  useState: () => [false, (to: unknown) => hooks.says.push(to)],
  useLayoutEffect: (run: () => unknown) => { hooks.runs.push(run); },
}));

import { stage } from "../art.tsx";
import { Crossing } from "../skin/theatre.tsx";

// Regression (found on a phone, 2026-12-24): where a game was gone on with in a cove or at the trading boat before the stage's
// script was there, the stage asked for the page's place before it had its list of them, and threw: no 3D night after that.
it.each(["cove-1", "shop-3"])("comes first onto %s without a throw", (at) => {
  hooks.runs.length = hooks.says.length = 0;
  const scene: StageScene = { rect: { x: 0, y: 0, w: 844, h: 390 }, backdrop: "between", acting: null, bandTop: 0, figures: [], scenery: { [AT]: at, [DOES]: "sits", [WARMED]: 0, [PACE]: 1 } };
  Crossing({ scene, clock: { now: () => 0 }, replay: { progress: () => null }, table: stage, motion: () => "full" } as unknown as Parameters<typeof Crossing>[0]);
  const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
  hooks.runs[0]!();
  // There are no graphics here, which it finds out only after it has asked for its place.
  expect(hooks.says).toEqual([true]);
  expect(String(warned.mock.calls[0]?.[1])).not.toContain("ReferenceError");
  warned.mockRestore();
});
