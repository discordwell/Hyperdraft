// The search for turns without end (src/loops.ts) by itself; `pnpm yard heads` prints the same above its table.
//
//   pnpm sim:loops --game ID [--seconds 60] [--workers 3] [--seed 1]

import { parseArgs } from "node:util";
import { gameArg } from "@yard/core";
import { manifestOf } from "../src/index.ts";
import { endlessLines } from "../src/loops-run.ts";

const { values: v } = parseArgs({ options: { game: { type: "string" }, seconds: { type: "string", default: "60" }, workers: { type: "string", default: "3" }, seed: { type: "string", default: "1" } } });
for (const l of await endlessLines(manifestOf(gameArg(process.argv.slice(2))), { seconds: Number(v.seconds) - performance.now() / 1000, workers: Number(v.workers), seed: Number(v.seed) })) console.log(l);
