import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// "there are way too many teakettles in these games. I have no idea why but it doesn't need to be a thing"
// (the owner, 2026-12-24). A thing in Only Skating is one this very place would have and somebody there uses, or one that
// tells the rule: the Greedyguts' pots and pans are their dinner and may stay. Nor what is taken for a kettle at a glance:
// a round lidded pot with a spout, or a handle over it.
const KETTLE = /kettle|tea-?\s?pot|coffee-?\s?pot|percolator|samovar|\b(?:coffee|tea|tin|steel)\s+urn|oil-?\s?can\b|long-spouted/i;

const game = fileURLToPath(new URL("../", import.meta.url));
const asks = join(game, "../../../art-runs/yard-only-skating/asks");
const HERE = fileURLToPath(import.meta.url);

const said = (text: string): string[] => text.split("\n").flatMap((line, i) => (KETTLE.test(line) ? [`${i + 1}: ${line.trim().slice(0, 160)}`] : []));

// Its words, names, hints and search words, its rules, what its places and signs are built of, and the prompts of its pictures.
it("has no kettle and no teapot in Only Skating's words, its places or what its pictures are painted by", () => {
  const files = readdirSync(game, { recursive: true, encoding: "utf8" }).filter((f) => !/(?:^|[\\/])(?:node_modules|dist)[\\/]/.test(f)).map((f) => join(game, f));
  const read = files.filter((f) => /\.(?:tsx?|json|md)$/.test(f) && f !== HERE);
  expect(read.length).toBeGreaterThan(100);
  expect(read.flatMap((f) => said(readFileSync(f, "utf8")).map((s) => `${relative(game, f).split(sep).join("/")}:${s}`))).toEqual([]);
});

// What the painter's hand is told; the lines for whoever sends or judges may say what is to go. A checkout without the lists has none to read.
it.skipIf(!existsSync(asks))("asks the painter for none", () => {
  type Row = { readonly key: string; readonly what?: string; readonly told?: string; readonly told_small?: string; readonly shape_at_120px?: string; readonly shape_in_the_hand?: string };
  const lists = readdirSync(asks).filter((f) => f.endsWith(".json")).map((f) => ({ f, ...(JSON.parse(readFileSync(join(asks, f), "utf8")) as { readonly how?: string; readonly subjects: readonly Row[] }) }));
  expect(lists.length).toBeGreaterThan(0);
  expect(lists.flatMap((l) => [...said(l.how ?? "").map((s) => `${l.f} how ${s}`), ...l.subjects.flatMap((r) => said([r.what, r.told, r.told_small, r.shape_at_120px, r.shape_in_the_hand].join("\n")).map((s) => `${l.f} ${r.key} ${s}`))])).toEqual([]);
});
