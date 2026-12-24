// The game's style sheets are written where they are used and all go into one page, so an animation's name is written once.
// Regression (2026-12-24): `m-was` was written three times, and the Shell bar's, which fades to nothing, took the card as it
// is now off every page that shows it over its better one.

import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";

const root = new URL("..", import.meta.url), names = /@keyframes ([\w-]+)/g;

it("writes no animation's name twice", () => {
  const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("test"));
  const all = files.flatMap((f) => [...readFileSync(new URL(f, root), "utf8").matchAll(names)].map((m) => m[1]!));
  expect(all.length).toBeGreaterThan(20);
  expect(all.filter((n, i) => all.indexOf(n) !== i)).toEqual([]);
});
