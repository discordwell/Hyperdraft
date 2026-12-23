// Pictures came when they were first drawn: over a slow line whoever slid for the first time was not to be seen. They are fetched ahead,
// and those of the first fight before those of any page behind it.

import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { inOrder } from "../client/ahead.ts";

const names = readdirSync(new URL("../art", import.meta.url)).filter((n) => n.endsWith(".webp")).map((n) => n.slice(0, -5));

test("all of them, each once, and the first fight's first", () => {
  const all = inOrder(names);
  expect([...all].sort()).toEqual([...names].sort());
  const last = Math.max(...["bg.fight", "grand", "foe.sitter.slides", "foe.aunt.puts", "foe.boy.slides"].map((n) => all.indexOf(n))), first = Math.min(...["bg.offer", "bg.lost", "bg.won"].map((n) => all.indexOf(n)));
  expect(last).toBeLessThan(first);
  expect(all.indexOf("grand")).toBeGreaterThanOrEqual(0);
});
