import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// "way too many teakettles in these games. I have no idea why but it doesn't need to be a thing" (the owner, 2026-12-24).
// Nine carriages, two cards, a camp, a rider and a foe were painted as one, or as what is taken for one at a glance: a round
// lidded pot with a spout, or with a handle over it. A thing here comes out of its own name and rule instead.
const KETTLE = /kettle|tea-?\s?pot|coffee-?\s?pot|samovar|oil-?\s?can\b|watering[- ]can\b/i;

const game = fileURLToPath(new URL("../", import.meta.url));
const HERE = fileURLToPath(import.meta.url);
/** The rows the painter's orders are made of; the lists that went out stay as they went. A checkout without them has none to read. */
const ORDERS = ["grown", "place"].map((p) => join(game, "../../../art-runs/yard-last-train", p, "rows")).filter((p) => existsSync(p));

const filesOf = (dir: string): string[] => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => !f.split(sep).includes("node_modules")).map((f) => join(dir, f));
const said = (files: readonly string[]): string[] =>
  files.flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((line, i) => {
    const at = line.search(KETTLE);
    return at < 0 ? [] : [`${relative(game, f)}:${i + 1}: ${line.slice(Math.max(0, at - 60), at + 60).trim()}`];
  }));

it("has no kettle, no teapot, no coffee pot and no samovar in its words, in what it is searched by or in what its pictures are painted from", () => {
  const files = filesOf(game).filter((f) => /\.(?:tsx?|json|md|py)$/.test(f) && f !== HERE);
  expect(files.length).toBeGreaterThan(300);
  expect(said(files)).toEqual([]);
});

it.skipIf(ORDERS.length === 0)("asks the painter for none", () => {
  expect(said(ORDERS.flatMap(filesOf).filter((f) => f.endsWith(".json")))).toEqual([]);
});
