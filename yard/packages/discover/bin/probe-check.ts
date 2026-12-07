// pnpm discover:probe [--seeds 1,2] [--mode lab|runs] [--workers N] [--second JSON|none] [--set key=value ...] [--out DIR]
//
// The second acceptance check: the discovery on the probe game, whose plants are of shapes the planted game does not
// have (a pair by enabling, a card strong only at three copies, a trap, a dominant action between fights). Prints, for
// each plant, whether the report says it and what the report read. The probe package is named here and nowhere in
// src/. What each plant is really worth is measured apart from the tool by bin/probe-truth.ts.
//
//   --mode lab   the probe's four fights are given at 40 HP and no whole run is played (as discover:plant does);
//   --mode runs  the fights and bounds come from the reference's runs, and every kind of action is forced.
//
// Exits 1 when a trap is called good. A missed plant is printed, not failed: the misses are the tool's known limits
// (yard/notes/discover-verify.md), and test/probe.soak.test.ts holds what is found today.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { BotSpec } from "@yard/sim";
import { BUDGETS, ROLLOUT_PILOT, discover, probeVerdict, renderReport } from "../src/index.ts";
import type { Budget, Pilot, ProbeAnswers } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const seeds = (flag("--seeds") ?? "1").split(",").map(Number);
const workers = Number(flag("--workers") ?? 2);
const mode = flag("--mode") ?? "lab";
const secondFlag = flag("--second");
const second: Pilot | null = secondFlag === "none" ? null : secondFlag === undefined ? ROLLOUT_PILOT : { bot: JSON.parse(secondFlag) as BotSpec, rules: [] };
let budget: Budget = BUDGETS.small;
argv.forEach((a, i) => {
  if (a !== "--set") return;
  const [k, v] = (argv[i + 1] ?? "").split("=");
  if (k === undefined || !(k in budget) || !Number.isFinite(Number(v))) throw new Error(`--set ${argv[i + 1]}: not a number of the budget`);
  budget = { ...budget, [k]: typeof budget[k as keyof Budget] === "boolean" ? Number(v) !== 0 : Number(v) };
});
const PROBE = "@yard/content-probe";
const probe = (await import(PROBE)) as { probeAnswers(seed: number): ProbeAnswers; PROBE_FIGHTS: readonly string[] };
let failed = 0;
for (const s of seeds) {
  const dir = flag("--out") === undefined ? undefined : join(flag("--out")!, `probe${s}-${mode}`);
  if (dir !== undefined) mkdirSync(dir, { recursive: true });
  const report = await discover({
    game: { module: PROBE, export: `probe${s}` },
    difficulty: "regular",
    act: 1,
    reference: { bot: "t2" },
    second,
    workers,
    budget,
    seed: Number(flag("--seed") ?? s),
    ...(mode === "lab" ? { fights: probe.PROBE_FIGHTS.map((c) => ({ case: c, difficulty: "regular" as const, hp: 40 })) } : {}),
    ...(dir === undefined ? {} : { cacheDir: dir }),
    ...(flag("--verbose") === undefined ? {} : { log: (line: string) => console.log(line) }),
  });
  if (dir !== undefined) {
    writeFileSync(join(dir, "report.json"), JSON.stringify(report, null, 1));
    writeFileSync(join(dir, "report.md"), renderReport(report));
  }
  const v = probeVerdict(report, probe.probeAnswers(s));
  if (v.trapCalledGood.length > 0) failed++;
  console.log(`probe ${s} (${mode}): found ${v.found.join(", ") || "none"}; missed ${v.missed.join(", ") || "none"}; trap called good: ${v.trapCalledGood.join(", ") || "no"}; trap called bad: ${v.trapCalledBad ? "yes" : "no"}; also flagged ${v.other.join(", ") || "nothing"}; ${(report.cost.threadSeconds / 60).toFixed(1)} thread-minutes, ${report.cost.fights} fights, ${report.cost.wallSeconds.toFixed(0)} s`);
  for (const [what, read] of Object.entries(v.read)) console.log(`  ${what}: ${read}`);
}
process.exit(failed === 0 ? 0 : 1);
