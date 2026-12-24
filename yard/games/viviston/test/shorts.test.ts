// The words under a hand (asked for so by the lead, 2026-12-23): at 1280 by 720 they were nine pixels high; then five lines that nobody read in
// passing; then two that broke off in the middle of a rule, beside an equal hand on which they were whole.

import { expect, test } from "vitest";
import { even, fold, LEAST, pitch, UNDER, under } from "../client/fight/ink.ts";
import { PARTS } from "../content/cards.ts";
import { SHORTS, shortOf } from "../content/shorts.ts";
import { textOf } from "../fight/words.ts";

const WAYS = [null, "own", "metal", "both"] as const;
const every = Object.values(PARTS).flatMap((p) => WAYS.map((way) => ({ what: `${p.id} ${way}`, short: shortOf(p.id, way), full: textOf(p, way) })));

/** How wide the letters of the board are (client/fonts, the sans at 400), in thousandths of their size. */
const WIDE: Readonly<Record<string, number>> = {
  ...Object.fromEntries([510, 537, 466, 539, 498, 363, 540, 537, 259, 264, 510, 267, 788, 539, 523, 540, 537, 391, 454, 363, 538, 487, 718, 488, 500, 475].map((w, i) => [String.fromCharCode(97 + i), w])),
  ...Object.fromEntries([631, 599, 598, 645, 550, 528, 639, 651, 305, 448, 611, 516, 808, 676, 671, 578, 686, 606, 557, 547, 647, 605, 879, 604, 573, 581].map((w, i) => [String.fromCharCode(65 + i), w])),
  ...Object.fromEntries([574, 402, 536, 534, 562, 537, 549, 507, 549, 548].map((w, i) => [String(i), w])),
  " ": 289, ".": 254, ",": 252, ":": 265, ";": 265, "+": 520, "'": 222,
};
const wide = (text: string): number => [...text].reduce((n, c) => n + (WIDE[c] ?? Number.NaN), 0) / 1000;
const canvas = { font: "", measureText(this: { readonly font: string }, text: string) { return { width: wide(text) * Number(/([\d.]+)px/.exec(this.font)?.[1]) }; } } as unknown as CanvasRenderingContext2D;

test("every part has a short form in all it can grow into, and one with no rule has none", () => {
  expect(Object.keys(SHORTS).sort()).toEqual(Object.keys(PARTS).sort());
  for (const { what, short, full } of every) expect(short === "", what).toBe(full === "");
});

test.each([[1920, 1080], [1728, 934], [1440, 900], [1280, 720]])("each is whole in two lines with eight hands out, at %i by %i, in letters that can be read", (w, h) => {
  const z = Math.min(w / 1728, h / 934), px = under(z), room = pitch(w, z, 8, false).words;
  expect(px).toBeGreaterThanOrEqual(16);
  expect(px * z).toBeGreaterThanOrEqual(LEAST - 1e-9);
  for (const { what, short } of every) { expect(wide(short), what).not.toBeNaN(); expect(fold(canvas, short, room, px * z).length, `${what}: ${short}`).toBeLessThanOrEqual(UNDER); }
});

test("the two lines are even: no word stands alone on the second where the place is wide", () => {
  expect(fold(canvas, "Throws in the turn it grabs", 178, 16)).toEqual(["Throws in the turn it", "grabs"]);
  expect(even(canvas, "Throws in the turn it grabs", 178, 16)).toEqual(["Throws in the", "turn it grabs"]);
  expect(even(canvas, "Takes one place after a turn", 1000, 16)).toHaveLength(1);
  for (const { what, short } of every) { const plain = fold(canvas, short, 178, 16), it = even(canvas, short, 178, 16); expect(it.length, what).toBe(plain.length); expect(it.join(" "), what).toBe(short); }
});

test("none breaks off, and each number in one is a number of the full rule", () => {
  const NUMBERS = /\d+|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twice)\b/gi;
  for (const { what, short, full } of every) {
    expect(short, what).not.toMatch(/\u2026|\.\.\.|[,:]$/);
    const has = new Set((full.match(NUMBERS) ?? []).map((n) => n.toLowerCase()));
    for (const n of short.match(NUMBERS) ?? []) expect(has.has(n.toLowerCase()), `${what}: ${n} of "${short}" is not in "${full}"`).toBe(true);
  }
});

test("the words the board does not use are in none", () => {
  for (const { what, short } of every) expect(short, what).not.toMatch(/\b(?:things?|counts?|foes?|shoots?|fires?|shots?|enem(?:y|ies))\b/i);
});
