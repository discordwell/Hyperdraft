// 2026-12-07: a player's choice was looked up among the actions the page lists, and the one-panel scry lists only a few
// of its many answers, so a tool died on the first one it did not list. The mistake was made three times in one day, in the
// discovery tool, a census and two tests, so this looks for its class.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const YARD = join(import.meta.dirname, "../../..");
const DIRS = ["packages/sim", "packages/discover", "packages/players", "packages/protocol", "packages/wiki", "packages/content-noir", "loops"];
/** A decision's key looked up among the listed actions. */
const LOOKUP = /\.legal\.find\(\(\w+\) => \w+\.key === (?:d|decision)\.key\)/;

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) => (["node_modules", "out", "dist"].includes(f.name) ? [] : f.isDirectory() ? files(join(dir, f.name)) : f.name.endsWith(".ts") ? [join(dir, f.name)] : []));

it("no source, bin or test looks a decision's key up in the listed actions; core's legalAction(game, state, key) knows them all", () => {
  expect(DIRS.flatMap((d) => files(join(YARD, d))).filter((f) => LOOKUP.test(readFileSync(f, "utf8")))).toEqual([]);
});
