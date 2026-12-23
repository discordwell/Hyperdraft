// What things given to a run's own fights were worth, in one table, best first:
//
//   node packages/sim/bin/play-build.ts --acts --game ID --commit SHA --player P --again ROWS --given THINGS.json --out FILE
//   node packages/sim/bin/given.ts FILE... [--ordinary ID,ID]
//
//   FILE...            rows of the first command, from as many files as it was split over
//   --ordinary ID,ID   things to measure the others by: what each did for a fight, less what these did for the same fight

import { readFileSync } from "node:fs";
import { givenTable, unreadable, worthOf } from "../src/given-read.ts";
import { readRows } from "../src/kit-row.ts";

const args = process.argv.slice(2);
const at = args.indexOf("--ordinary");
const ordinary = at < 0 ? [] : (args[at + 1] ?? "").split(",");
const files = args.filter((_, i) => at < 0 || (i !== at && i !== at + 1));
if (files.length === 0 || files.some((f) => f.startsWith("--")) || (at >= 0 && args[at + 1] === undefined)) {
  console.error("node packages/sim/bin/given.ts FILE... [--ordinary ID,ID]: rows of play-build.ts --again ROWS --given THINGS.json, made with --acts");
  process.exit(1);
}
const rows = files.flatMap((f) => readRows(readFileSync(f, "utf8")));
const why = unreadable(rows, ordinary);
if (why !== null) {
  console.error(why);
  process.exit(1);
}
console.log(givenTable(worthOf(rows, ordinary)));
