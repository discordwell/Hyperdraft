// The search for turns without end (src/loops.ts) by itself; `pnpm yard heads` prints the same above its table.
//
//   pnpm sim:loops --game ID [--variant NAME] [--seconds 60] [--workers 3] [--seed 1]
//
// `--variant`: under one of the game's variants, or one of its deals by its file's name (`--variant one-trick-pony`).

import { parseArgs } from "node:util";
import { gameArg } from "@yard/core";
import { manifestOf } from "../src/index.ts";
import { endlessLines } from "../src/loops-run.ts";

const { values: v } = parseArgs({ options: { game: { type: "string" }, variant: { type: "string" }, seconds: { type: "string", default: "60" }, workers: { type: "string", default: "3" }, seed: { type: "string", default: "1" } } });
for (const l of await endlessLines(manifestOf(gameArg(process.argv.slice(2))), { seconds: Number(v.seconds) - performance.now() / 1000, workers: Number(v.workers), seed: Number(v.seed), ...(v.variant === undefined ? {} : { variant: v.variant }) })) console.log(l);
