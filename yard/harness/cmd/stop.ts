// `pnpm yard stop <n> --game <id>`: writes the stop page (DESIGN 1.3) to `runs/<game>/stops/<n>/index.html`, one
// self-contained file for the session to publish: play first, then the grade, the changes, how your words were read,
// what was decided in your seat, the look, what was not measured, the questions, and the spoilers folded shut.
//
//   pnpm yard stop <n> --game <id> [--marks]   --marks puts the marks page first (the acceptance run's first page)
//
// --runs <dir>  --harness <dir>  --now <iso>

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { StopNo } from "../run/state.ts";
import { writeStopPage } from "../stop/write.ts";

export const about = "<n> --game <id> [--marks]: writes the stop page, one HTML file to publish (DESIGN 1.3)";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

export async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: { game: { type: "string" }, marks: { type: "boolean" }, runs: { type: "string" }, harness: { type: "string" }, now: { type: "string" } },
  });
  const n = Number(positionals[0]);
  const game = values.game;
  if (![1, 2, 3].includes(n) || positionals.length !== 1 || game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) {
    console.error("usage: pnpm yard stop <1|2|3> --game <id> [--marks] [--runs <dir>] [--harness <dir>] [--now <iso>]");
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) {
    console.error(`yard stop: no run at ${dir}; \`pnpm yard stage-new\` starts one`);
    return 2;
  }
  const now = new Date(values.now ?? new Date().toISOString()).toISOString();
  const w = await writeStopPage({ dir, n: n as StopNo, now, harness: resolve(values.harness ?? HARNESS), marks: values.marks ?? false });
  console.log(`Wrote ${w.file}. Publish it, and give the owner the link.`);
  if (w.questions.length) console.log(`Questions, each with the default that stands: ${w.questions.map((q) => `${q.id} (${q.default})`).join("; ")}.`);
  if (w.unread.length) console.log(`Not read: ${w.unread.join("; ")}.`);
  return 0;
}
