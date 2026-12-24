// pnpm discover:plant [--seeds 1,2,3] [--workers N] [--second JSON|none]
//
// Acceptance test 1 as a tool: runs the discovery on planted games and prints, for each, the plants found, the decoys
// flagged and what else it flagged. Exits 1 unless every game passes. The planted package is named here and nowhere in
// src/: the tool is handed a game it knows nothing of.

import type { BotSpec } from "@yard/sim";
import { BUDGETS, ROLLOUT_PILOT, discover, plantVerdict } from "../src/index.ts";
import type { Pilot, PlantAnswers } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const seeds = (flag("--seeds") ?? "1,2,3").split(",").map(Number);
const workers = Number(flag("--workers") ?? 2);
const secondFlag = flag("--second");
const second: Pilot | null = secondFlag === "none" ? null : secondFlag === undefined ? ROLLOUT_PILOT : { bot: JSON.parse(secondFlag) as BotSpec, rules: [] };
const PLANTS = "@yard/content-plant";
const plants = (await import(PLANTS)) as { answers(seed: number): PlantAnswers; PLANT_FIGHTS: readonly string[] };
let failed = 0;
for (const s of seeds) {
  const report = await discover({
    game: { module: PLANTS, export: `plant${s}` },
    difficulty: "regular",
    act: 1,
    reference: { bot: "t2" },
    second,
    workers,
    budget: BUDGETS.small,
    seed: s,
    fights: plants.PLANT_FIGHTS.map((c) => ({ case: c, difficulty: "regular" as const, hp: 40 })),
  });
  const v = plantVerdict(report, plants.answers(s));
  if (!v.pass) failed++;
  console.log(`plant ${s}: ${v.pass ? "PASS" : "FAIL"}; found ${v.found.join(", ") || "none"}; missed ${v.missed.join(", ") || "none"}; decoys flagged ${v.decoysFlagged.join(", ") || "none"}; also flagged ${v.other.join(", ") || "nothing"}; ${(report.cost.threadSeconds / 60).toFixed(1)} thread-minutes, ${report.cost.fights} fights`);
  for (const d of v.decoyReadings) console.log(`  decoy ${d.decoy} (${d.card}) ${d.reading} ${d.value.toFixed(1)} against the median ${d.median.toFixed(1)}: ${d.below ? "below" : "not below"}`);
}
process.exit(failed === 0 ? 0 : 1);
