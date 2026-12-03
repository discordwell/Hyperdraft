// `pnpm play:triage --runs DIR [--out FILE]`: replays every run folder under
// DIR, reads each report.json, and writes DIR/triage.md (results per player
// tier, observations by kind beside the screen at the cited line) and
// DIR/triage.json. Exits 1 when a run fails to replay or its report is invalid.

import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { noir } from "@yard/content-noir";
import { triage } from "../src/index.ts";

function main(argv: readonly string[]): number {
  let runs: string | null = null;
  let outFile: string | null = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--runs") runs = argv[++i] ?? null;
    else if (a === "--out") outFile = argv[++i] ?? null;
    else {
      process.stderr.write(`unknown argument ${a}\nusage: play:triage --runs DIR [--out FILE.md]\n`);
      return 2;
    }
  }
  if (runs === null || !existsSync(runs)) {
    process.stderr.write("usage: play:triage --runs DIR [--out FILE.md]; DIR must exist\n");
    return 2;
  }
  const root = resolve(runs);
  const result = triage(noir, root);
  const md = outFile ?? join(root, "triage.md");
  writeFileSync(md, `${result.markdown}\n`);
  writeFileSync(md.replace(/\.md$/, "") + ".json", `${JSON.stringify(result.runs, null, 2)}\n`);
  const broken = result.runs.filter((r) => r.replay !== "ok" || r.reportErrors.length > 0);
  const observations = result.runs.reduce((n, r) => n + r.observations.length, 0);
  process.stdout.write(`${result.runs.length} runs, ${observations} observations, ${broken.length} with a failed replay or an invalid report. Wrote ${md}.\n`);
  for (const r of broken) process.stdout.write(`  ${r.run}: ${r.replay !== "ok" ? `replay: ${r.replay}` : `report: ${r.reportErrors.join("; ")}`}\n`);
  return broken.length === 0 ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
