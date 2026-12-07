// pnpm discover --game <module>#<export> [--hard] [--act N] [--budget small|full] [--workers N] [--seed N]
//               [--stress K] [--fights case,case,...] [--hp N] [--out DIR] [--set key=value ...] [--deadline MINUTES]
//
// Plays the game and writes what a strong player would learn: DIR/report.md and DIR/report.json. With --fights the lab
// plays those cases and no whole run is played (a game with no run layer); without, the fights come from the
// reference player's own runs. --set overrides one number of the budget. --deadline skips, once that many minutes
// have passed, the stages that can be given up (the best build read card by card, the pilot refit, the regret) and
// writes the report from what there is; results are kept, so a later run with more time adds them.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { BotSpec } from "@yard/sim";
import { BUDGETS, discover, renderReport } from "../src/index.ts";
import type { Budget, Config } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const has = (name: string): boolean => argv.includes(name);
const [module, name] = (flag("--game") ?? "").split("#");
if (module === undefined || name === undefined || module === "") throw new Error("--game <module>#<export> is needed");
let budget: Budget = BUDGETS[(flag("--budget") ?? "small") as keyof typeof BUDGETS];
if (budget === undefined) throw new Error("--budget is small or full");
argv.forEach((a, i) => {
  if (a !== "--set") return;
  const [k, v] = (argv[i + 1] ?? "").split("=");
  if (k === undefined || !(k in budget) || !Number.isFinite(Number(v))) throw new Error(`--set ${argv[i + 1]}: not a number of the budget`);
  budget = { ...budget, [k]: typeof budget[k as keyof Budget] === "boolean" ? Number(v) !== 0 : Number(v) };
});
const difficulty = has("--hard") ? "hard" : "regular";
const hp = Number(flag("--hp") ?? 40);
const fights = flag("--fights")?.split(",").map((c) => ({ case: c, difficulty, hp }) as const);
// The shipped strongest preset: the turn search with the fitted run policy.
const reference: BotSpec = { bot: "t2" };
// The engine's other in-fight players, for the pilot ladder.
const ladder: { name: string; bot: BotSpec }[] = [
  { name: "one play at a time", bot: { bot: "greedy" } },
  { name: "twice the beam, three times the nodes", bot: { bot: "t2", t2: { beam: 20, maxNodes: 400, chanceSamples: 6 } } },
  { name: "four rollouts to the end at each turn", bot: { bot: "c3", rollouts: 4 } },
];
const cfg: Config = {
  game: { module, export: name },
  difficulty,
  act: Number(flag("--act") ?? 1),
  reference,
  ladder,
  workers: Number(flag("--workers") ?? 4),
  budget,
  seed: Number(flag("--seed") ?? 1),
  ...(fights === undefined ? {} : { fights }),
  ...(flag("--stress") === undefined ? {} : { stress: Number(flag("--stress")) }),
  ...(flag("--deadline") === undefined ? {} : { deadlineMinutes: Number(flag("--deadline")) }),
  log: (line) => console.log(line),
};
// Results are kept in the out folder as they land (cache.jsonl): a stopped run started again plays only what is missing.
const dir = flag("--out") ?? join("packages", "discover", "out", `${name}-${difficulty}-${cfg.seed}`);
mkdirSync(dir, { recursive: true });
// Each stage's findings are written as they land (stages/NN-name.json), so a long run can be read before it ends.
rmSync(join(dir, "stages"), { recursive: true, force: true });
mkdirSync(join(dir, "stages"), { recursive: true });
let nth = 0;
const snapshot = (stage: string, found: unknown): void => writeFileSync(join(dir, "stages", `${String(++nth).padStart(2, "0")}-${stage.replace(/[^a-z]+/gi, "-")}.json`), JSON.stringify(found, null, 1));
const report = await discover(has("--no-cache") ? { ...cfg, snapshot } : { ...cfg, snapshot, cacheDir: dir });
writeFileSync(join(dir, "report.json"), JSON.stringify(report, null, 1));
writeFileSync(join(dir, "report.md"), renderReport(report));
console.log(`wrote ${join(dir, "report.md")}`);
console.log(report.findings.map((f) => `${f.holds ? "HOLDS" : "fails"} ${f.kind} ${f.subject.join("+")}: ${f.claim}`).join("\n"));
