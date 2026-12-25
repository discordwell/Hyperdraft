import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// "there are way too many teakettles in these games. I have no idea why but it doesn't need to be a thing"
// (the owner, 2026-12-24). A thing in Harrow is one this very place would have and somebody there uses, or one that
// tells the rule. Nor what is taken for one at a glance: a round lidded pot with a spout, or a handle over it.
const KETTLE = /kettle|tea-?\s?pot|coffee-?\s?pot|percolator|samovar|\b(?:coffee|tea|tin|steel)\s+urn|oil-?\s?can\b|long-spouted|(?<!\bno |\bwithout a )\bspout/i;

const yard = fileURLToPath(new URL("../../../", import.meta.url));
const asks = join(yard, "../art-runs/yard-noir/asks");
/** Harrow's words, names, hints and search words, its rules, the prompts its pictures are painted by, and its page. */
const PLACES = ["packages/content-noir/src", "packages/mechanics/src/case", "packages/client/src", "games/four-dollars"].map((p) => join(yard, p));
const HERE = fileURLToPath(import.meta.url);

const said = (text: string): string[] => text.split("\n").flatMap((line, i) => (KETTLE.test(line) ? [`${i + 1}: ${line.trim().slice(0, 160)}`] : []));

it("has no kettle and no teapot in Harrow's words or in what its pictures are painted by", () => {
  const files = PLACES.flatMap((p) => readdirSync(p, { recursive: true, encoding: "utf8" }).map((f) => join(p, f)));
  const read = files.filter((f) => /\.(?:tsx?|json|md)$/.test(f) && f !== HERE && !f.includes(`${sep}node_modules${sep}`));
  expect(read.length).toBeGreaterThan(100);
  expect(read.flatMap((f) => said(readFileSync(f, "utf8")).map((s) => `${relative(yard, f)}:${s}`))).toEqual([]);
});

// What the painter's hand is told; the lines for whoever sends or judges may say what is to go. A checkout without the lists has none to read.
it.skipIf(!existsSync(asks))("asks the painter for none", () => {
  type Row = { readonly key: string; readonly prompt?: string; readonly what?: string; readonly where?: string };
  const lists = readdirSync(asks).filter((f) => f.endsWith(".json")).map((f) => ({ f, ...(JSON.parse(readFileSync(join(asks, f), "utf8")) as { readonly how?: string; readonly subjects: readonly Row[] }) }));
  expect(lists.length).toBeGreaterThan(0);
  expect(lists.flatMap((l) => [...said(l.how ?? "").map((s) => `${l.f} how ${s}`), ...l.subjects.flatMap((r) => said([r.prompt, r.what, r.where].join("\n")).map((s) => `${l.f} ${r.key} ${s}`))])).toEqual([]);
});
