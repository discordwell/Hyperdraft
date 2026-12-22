// Reads what a player's fights cost it out of its own runs of a build, and writes the file `--route priced` plays by
// (src/route-price.ts).
//
//   node packages/sim/bin/route-numbers.ts ROWS.jsonl [MORE.jsonl ...] --out FILE
//
// ROWS are the lines bin/play-build.ts wrote (src/kit-row.ts), of one player on one build and difficulty. It prints each
// number with how many fights it was read from and its 95% interval: play more runs while an interval is wider than the
// reserve can hide (a quarter of full health). A number read from fewer than 20 fights is left out, and in an act with
// no price for a hard fight the rule leaves the player its own way.

import { readFileSync, writeFileSync } from "node:fs";
import type { FightsRow } from "../src/route-price.ts";
import { fightsOf, routeNumbers } from "../src/route-price.ts";

const argv = process.argv.slice(2);
const at = argv.indexOf("--out");
const out = at < 0 ? undefined : argv[at + 1];
const files = argv.filter((a, i) => at < 0 || (i !== at && i !== at + 1));
if (out === undefined || files.length === 0 || files.some((f) => f.startsWith("--"))) {
  console.error("node packages/sim/bin/route-numbers.ts ROWS.jsonl [MORE.jsonl ...] --out FILE");
  process.exit(2);
}

const rows = files.flatMap((f) =>
  readFileSync(f, "utf8")
    .split("\n")
    .flatMap((line): FightsRow[] => {
      if (line.trim() === "") return [];
      try {
        return [JSON.parse(line) as FightsRow];
      } catch {
        // The last line of a file still being written.
        return [];
      }
    }),
);
const numbers = routeNumbers(rows);
writeFileSync(out, `${JSON.stringify(numbers, null, 1)}\n`);

/** The 95% interval of the 90th percentile, by the ranks it may stand at. */
const aroundQ90 = (xs: readonly number[]): readonly [number, number] => {
  const sorted = [...xs].sort((a, b) => a - b);
  const half = 1.96 * Math.sqrt(0.09 * sorted.length);
  const rank = (r: number) => sorted[Math.max(0, Math.min(sorted.length - 1, r))]!;
  return [rank(Math.floor(0.9 * sorted.length - half) - 1), rank(Math.ceil(0.9 * sorted.length + half) - 1)];
};
const aroundMean = (xs: readonly number[]): readonly [number, number] => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const half = 1.96 * Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1) / xs.length);
  return [m - half, m + half];
};

console.log(`${numbers.player} on ${numbers.game} ${numbers.commit.slice(0, 8)}, ${numbers.difficulty}: ${numbers.runs} runs`);
for (const [act, n] of Object.entries(numbers.acts)) {
  const fights = fightsOf(rows, Number(act));
  const say = (what: string, value: number | null, xs: readonly number[], around: (xs: readonly number[]) => readonly [number, number]) =>
    value === null ? `${what} not known (${xs.length} fights)` : `${what} ${value} [${around(xs).map((x) => x.toFixed(1)).join(", ")}] of ${xs.length}`;
  console.log(`act ${act}: ${say("a bad hard fight", n.hard, fights.hard, aroundQ90)}; ${say("a plain fight", n.plain, fights.plain, aroundMean)}; ${say("the boss", n.boss, fights.boss, aroundMean)}`);
}
