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
import { mix, unit } from "../src/model.ts";
import { actNumbers, fightsOf, routeNumbers } from "../src/route-price.ts";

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

/** Each number's 95% interval, by drawing as many runs from the runs again and again, the same way every time. */
const DRAWS = 400;
function around(act: number, what: "hard" | "plain" | "boss"): string {
  const each = Array.from({ length: DRAWS }, (_, k) => actNumbers(fightsOf(rows.map((_, i) => rows[Math.floor(unit(mix(act, k, i)) * rows.length)]!), act))[what])
    .flatMap((x) => (x === null ? [] : [x]))
    .sort((a, b) => a - b);
  return each.length < DRAWS / 2 ? "" : ` [${each[Math.floor(0.025 * each.length)]}, ${each[Math.ceil(0.975 * each.length) - 1]}]`;
}

console.log(`${numbers.player} on ${numbers.game} ${numbers.commit.slice(0, 8)}, ${numbers.difficulty}: ${numbers.runs} runs`);
for (const [act, n] of Object.entries(numbers.acts)) {
  const say = (name: string, what: "hard" | "plain" | "boss") => (n[what] === null ? `${name} not known (${n.from[what]} fights)` : `${name} ${n[what]}${around(Number(act), what)} of ${n.from[what]}`);
  console.log(`act ${act}: ${say("a bad hard fight", "hard")}; ${say("a plain fight", "plain")}; ${say("the boss", "boss")}`);
}
