// Each file that somebody else opens this game by (game.json) opens first, by itself. Regression (2026-12-25): spots4.ts wrote a
// sentence with a word of tolls.ts while it loaded, a new import closed the ring between them, and whoever came in by the wiki's
// door stood before "Cannot access before initialization": the site could not be built, and every test was green.

import { beforeEach, expect, it, vi } from "vitest";

beforeEach(() => vi.resetModules());

it.each([
  ["the pack", () => import("../../content/index.ts")],
  ["the wiki", () => import("../../wiki/index.ts")],
])("%s opens first", async (_, open) => {
  expect(await open()).toBeTruthy();
});
