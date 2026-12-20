// The owner, 2026-12-20: the hook is told every run in one line, and 1931 is the only year spoken. He found the ten
// years between the 1921 note and the game's 1931 a confusing timeskip. A spoken or narrated past says "ten years ago"
// or "when she was nine"; a date stands only where it is printed on a paper or an object. The client sets those on its
// pictures (client/src/run/set-words.ts, by the picture's key), so that file is exempt by its kind; the pack holds
// what people say, Augie's narration and the game's own words, and every string it exports is held to the rule.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { sourceStrings } from "../../../harness/checks/story/scan.ts";
import * as pack from "../src/index.ts";
import { GLASS_PLATES, noir, noirStory } from "../src/index.ts";

/** A year as a story set before 2000 writes one: written out (1889) or cut short ('21). */
const YEAR = /\b1[6-9]\d\d\b|['’]\d\d\b/g;
const yearsIn = (text: string): string[] => [...text.matchAll(YEAR)].map((m) => m[0]).filter((y) => y !== "1931");

/**
 * The one spoken year kept: Ostrow names the first flood by its year with its photograph in his hands, and the plate
 * itself is printed "Number Nine · 1889". An old event in a picture, not a jump in the story's own time.
 */
const plates = noir.content.cases[GLASS_PLATES]!.beats.flatMap((b) => (b.line === undefined ? [] : [b.line.says])).find((s) => s.includes("1889"))!;
const KEPT: ReadonlySet<string> = new Set([plates]);

function strings(v: unknown, path: string, out: { path: string; text: string }[], seen: Set<unknown>): void {
  if (typeof v === "string") out.push({ path, text: v });
  else if (typeof v === "object" && v !== null && !seen.has(v)) {
    seen.add(v);
    for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out, seen);
  }
}

describe("1931 is the only year the game speaks", () => {
  it("knows a year written out or cut short, and lets the game's own year pass", () => {
    expect(yearsIn("She brought me her carbon from '21.")).toEqual(["'21"]);
    expect(yearsIn("Ten years ago, in October 1921.")).toEqual(["1921"]);
    expect(yearsIn("Harrow, 1931")).toEqual([]);
    expect(yearsIn("Ten years ago the Ragman took her.")).toEqual([]);
  });

  it("is the only year in any string of the pack, but for Ostrow's plate", () => {
    expect(plates).toContain("1889");
    const all: { path: string; text: string }[] = [];
    const seen = new Set<unknown>();
    for (const [k, v] of Object.entries(pack)) strings(v, k, all, seen);
    expect(all.length).toBeGreaterThan(1000);
    expect(all.filter((s) => !KEPT.has(s.text) && yearsIn(s.text).length > 0).map((s) => `${s.path}: ${s.text}`)).toEqual([]);
  });

  it("is the only year in the client's and the text game's sentences, but for the words set on pictures", () => {
    const YARD = fileURLToPath(new URL("../../../", import.meta.url));
    // Set on a picture: a document or an object, which may print its date. `where` in settings.ts is a picture's
    // brief for the art run, never shown. A style sheet is no words.
    const exempt = (path: string): boolean => /^packages\/client\/src\/(run\/set-words\.ts|assets\/settings\.ts):/.test(path);
    const sentence = (text: string): boolean => !/\{[^{}]*;[^{}]*\}/.test(text) && (text.match(/\p{L}+/gu) ?? []).length >= 2;
    const hits = sourceStrings(YARD, ["packages/client/src", "packages/protocol/src"]).filter((s) => !exempt(s.path) && sentence(s.text) && yearsIn(s.text).length > 0);
    expect(hits.map((s) => `${s.path}: ${s.text}`)).toEqual([]);
  });
});

// The owner, 2026-12-20: he skipped the panels, the one place the hook was told. The line Augie says on black at the
// start of every run (the client's Prologue, held there by its own test) tells the hook's facts; the words may change.
describe("the run's opening line tells the hook", () => {
  const line = noirStory.opening.line;

  it("is Augie's, and says how long ago, who took Dot and why, how old she was, and that he signed", () => {
    expect(noirStory.opening.by).toBe("bust/augie");
    expect(line).toMatch(/\bten years\b/i);
    expect(line).toMatch(/\bRagman\b/);
    expect(line).toMatch(/\bDot\b/);
    expect(line).toMatch(/\bdebt\b/);
    expect(line).toMatch(/\bnine\b/);
    expect(line).toMatch(/\bwitness\b/);
    expect(yearsIn(line)).toEqual([]);
  });
});
