// The words under a hand (asked for so by the lead, 2026-12-23): at 1280 by 720 they were nine pixels high; then five lines that nobody read in
// passing; then two that broke off in the middle of a rule, beside an equal hand on which they were whole.

import { expect, test } from "vitest";
import { PARTS } from "../content/cards.ts";
import { shortOf } from "../content/shorts.ts";
import { textOf } from "../fight/words.ts";

const WAYS = [null, "own", "metal", "both"] as const;
const every = Object.values(PARTS).flatMap((p) => WAYS.map((way) => ({ what: `${p.id} ${way}`, short: shortOf(p.id, way), full: textOf(p, way) })));


test("none breaks off, and each number in one is a number of the full rule", () => {
  const NUMBERS = /\d+|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twice)\b/gi;
  for (const { what, short, full } of every) {
    expect(short, what).not.toMatch(/\u2026|\.\.\.|[,:]$/);
    const has = new Set((full.match(NUMBERS) ?? []).map((n) => n.toLowerCase()));
    for (const n of short.match(NUMBERS) ?? []) expect(has.has(n.toLowerCase()), `${what}: ${n} of "${short}" is not in "${full}"`).toBe(true);
  }
});

