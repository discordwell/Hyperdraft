// The stage mounted on a page that has a place of its own, as a run left there and opened again has it (skin/theatre.tsx).

import type { DependencyList, EffectCallback } from "react";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { stage } from "../art.tsx";
import { AT, DOES } from "../skin/light.ts";
import { Crossing } from "../skin/theatre.tsx";

const laid = vi.hoisted((): (() => unknown)[] => []);
vi.mock("react", async (actual) => ({
  ...(await actual<object>()),
  useRef: (first: unknown) => ({ current: first ?? { getContext: () => null } }),
  useState: () => [false, () => {}],
  useLayoutEffect: (effect: EffectCallback, _: DependencyList) => void laid.push(effect),
}));

beforeAll(() => void vi.spyOn(console, "warn").mockImplementation(() => {}));
afterAll(() => vi.restoreAllMocks());

// Regression (2026-12-24, filmed): a run left on a choice of the dark water or in a cove and opened again kept the painting,
// for the stage asked which places are there before it had said that none is.
it.each([["dark:gap", "stands"], ["cove-1", "sits"]])("mounts on %s", (at, does) => {
  laid.length = 0;
  Crossing({
    clock: { now: () => 0 }, replay: { progress: () => null }, table: stage,
    scene: { rect: { x: 0, y: 0, w: 1440, h: 800 }, backdrop: "quay", acting: null, bandTop: 560, figures: [], scenery: { [AT]: at, [DOES]: does } },
  } as unknown as StageProps);
  expect(laid.length).toBeGreaterThan(0);
  expect(() => laid[0]!()).not.toThrow();
});
