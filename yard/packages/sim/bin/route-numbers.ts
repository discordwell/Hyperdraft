// Reads what a player's fights cost it out of its own runs of a build, and writes the file a priced route plays by
// (src/route-price.ts; `--route` of bin/play-build.ts and bin/sim-runs.ts).
//
//   node packages/sim/bin/route-numbers.ts ROWS.jsonl [MORE.jsonl ...] --out FILE [--reserve SHARE]
//
// ROWS are what bin/play-build.ts wrote (src/kit-row.ts), of one player on one build and difficulty. It prints each
// number with how many fights it was read from and its 95% interval: play more runs while an interval is wider than the
// reserve can hide. About 100 runs settle an act that nearly every run reaches; one that half of them reach, with a hard
// fight in every third run, takes 150 to 200. A number read from fewer than 20 fights is left out, and in an act with no
// price for a hard fight the rule leaves the player its own way: a player that shuns hard fights never learns what they
// cost, so read its numbers from the same player with `--habits full`, which takes them. The reserve is the share of full
// health the route keeps in hand (0.25 unless said).

import { readFileSync, statSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { readRows } from "../src/kit-row.ts";
import { mix, unit } from "../src/model.ts";
import type { RouteNumbers } from "../src/route-price.ts";
import { actNumbers, fightsOf, routeNumbers } from "../src/route-price.ts";

const { values, positionals: files } = parseArgs({ options: { out: { type: "string" }, reserve: { type: "string" } }, allowPositionals: true });
const reserve = values.reserve === undefined ? undefined : Number(values.reserve);
if (values.out === undefined || files.length === 0 || (reserve !== undefined && !(reserve >= 0 && reserve < 1))) {
  console.error("node packages/sim/bin/route-numbers.ts ROWS.jsonl [MORE.jsonl ...] --out FILE [--reserve SHARE, from 0 to 1]");
  process.exit(2);
}

const missing = files.find((f) => statSync(f, { throwIfNoEntry: false })?.isFile() !== true);
if (missing !== undefined) refuse(`there is no file ${missing}`);
const rows = files.flatMap((f) => readRows(readFileSync(f, "utf8")));
const numbers = read();
writeFileSync(values.out, `${JSON.stringify(numbers, null, 1)}\n`);

/** The numbers, or what is wrong with the rows, in a line. */
function read(): RouteNumbers {
  try {
    return routeNumbers(rows, reserve);
  } catch (e) {
    return refuse(e instanceof Error ? e.message : String(e));
  }
}

function refuse(why: string): never {
  console.error(why);
  process.exit(1);
}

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
