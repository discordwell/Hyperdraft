// pnpm discover --game <module>#<export> [--hard] [--act N] [--budget small|full] [--workers N] [--seeds 1,2]
//               [--second JSON|none] [--stress K] [--fights case,case,...] [--hp N] [--out DIR] [--set key=value ...]
//               [--deadline MINUTES] [--bill] [--gauntlet] [--no-cache]
//
// A pass: the discovery at each seed (1 and 2 by default), then what repeats (DESIGN.md 4.2, item 1). The bill comes
// first: every stage's arms and fights, and the thread-hours they cost at fight costs measured here; --bill prints it
// and stops; --gauntlet prints the gauntlet each seed plays and stops. Writes DIR/bill.md, DIR/seed-N/report.md and report.json (with the seed's cache.jsonl and stages/), and
// DIR/pass.md and pass.json. A claim is a finding only when it holds at every seed; with one seed, every claim is one
// run, not a finding.
//
// With --fights the lab plays those cases and no whole run is played (a game with no run layer); without, the fights
// are every boss of the act and the cases where the reference's runs die most. --second names the second pilot every
// lab claim is read again by (the rollout pilot by default; none for no second reading). --set overrides one number
// of the budget. --deadline skips, once that many minutes have passed at a seed, the stages that can be given up and
// writes that seed's report from what there is; results are kept, so a later run with more time adds them.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { BotSpec } from "@yard/sim";
import { contentHash } from "@yard/core";
import { BUDGETS, DiskCache, ONE_RUN, Pool, ROLLOUT_PILOT, billOf, discover, gauntletFor, loadGame, measureBill, passOf, renderBill, renderPass, renderReport } from "../src/index.ts";
import type { Budget, Config, Pilot, Report } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const has = (name: string): boolean => argv.includes(name);
const [module, name] = (flag("--game") ?? "").split("#");
if (module === undefined || name === undefined || module === "") throw new Error("--game <module>#<export> is needed");
let budget: Budget = BUDGETS[(flag("--budget") ?? "full") as keyof typeof BUDGETS];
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
const seeds = (flag("--seeds") ?? flag("--seed") ?? "1,2").split(",").map(Number);
if (seeds.some((s) => !Number.isInteger(s))) throw new Error("--seeds is a list of whole numbers");
const secondFlag = flag("--second");
const second: Pilot | null = secondFlag === "none" ? null : secondFlag === undefined ? ROLLOUT_PILOT : { bot: JSON.parse(secondFlag) as BotSpec, rules: [] };
// The shipped strongest preset: the turn search with the fitted run policy.
const reference: BotSpec = { bot: "t2" };
// The engine's other in-fight players, for the pilot ladder.
const ladder: { name: string; bot: BotSpec }[] = [
  { name: "one play at a time", bot: { bot: "greedy" } },
  { name: "twice the beam, three times the nodes", bot: { bot: "t2", t2: { beam: 20, maxNodes: 400, chanceSamples: 6 } } },
  { name: "four rollouts to the end at each turn", bot: { bot: "c3", rollouts: 4 } },
];
const workers = Number(flag("--workers") ?? 2);
const dir = flag("--out") ?? join("packages", "discover", "out", `${name}-${difficulty}`);
mkdirSync(dir, { recursive: true });
const seedDir = (s: number): string => join(dir, `seed-${s}`);
const cfgAt = (seed: number): Config => ({
  game: { module, export: name },
  difficulty,
  act: Number(flag("--act") ?? 1),
  reference,
  second,
  ladder,
  workers,
  budget,
  seed,
  ...(fights === undefined ? {} : { fights }),
  ...(flag("--stress") === undefined ? {} : { stress: Number(flag("--stress")) }),
  ...(flag("--deadline") === undefined ? {} : { deadlineMinutes: Number(flag("--deadline")) }),
  ...(has("--no-cache") ? {} : { cacheDir: seedDir(seed) }),
  log: (line) => console.log(line),
});

// The gauntlet each seed plays: every boss of the act and the cases where the reference's runs die most, from runs on
// seeds of their own, so the same at every seed.
if (has("--gauntlet")) {
  const game = await loadGame({ module, export: name });
  for (const seed of seeds) {
    const cfg = cfgAt(seed);
    const pool = new Pool(workers, cfg.cacheDir === undefined ? null : new DiskCache(cfg.cacheDir), contentHash(game.content));
    try {
      const g = fights ?? (await gauntletFor(pool, cfg, game));
      console.log(`seed ${seed}: ${g.map((f) => `${f.case}@${f.hp}`).join(", ")}`);
    } finally {
      await pool.close();
    }
  }
  process.exit(0);
}

// The bill, before anything else is played. Its runs are the gauntlet's own, kept in the first seed's folder.
const measured = await measureBill(cfgAt(seeds[0]!));
const bill = billOf(budget, measured.plan, measured.costs, seeds.length, workers);
const billText = renderBill(bill);
writeFileSync(join(dir, "bill.md"), `${billText}\n`);
console.log(billText);
if (has("--bill")) process.exit(0);

const reports: Report[] = [];
for (const seed of seeds) {
  const out = seedDir(seed);
  mkdirSync(out, { recursive: true });
  // Each stage's findings are written as they land (stages/NN-name.json), so a long run can be read before it ends.
  rmSync(join(out, "stages"), { recursive: true, force: true });
  mkdirSync(join(out, "stages"), { recursive: true });
  let nth = 0;
  const snapshot = (stage: string, found: unknown): void => writeFileSync(join(out, "stages", `${String(++nth).padStart(2, "0")}-${stage.replace(/[^a-z]+/gi, "-")}.json`), JSON.stringify(found, null, 1));
  const report = await discover({ ...cfgAt(seed), snapshot });
  writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 1));
  writeFileSync(join(out, "report.md"), renderReport(report));
  console.log(`wrote ${join(out, "report.md")}`);
  reports.push(report);
}
const pass = passOf(reports);
writeFileSync(join(dir, "pass.json"), JSON.stringify(pass, null, 1));
writeFileSync(join(dir, "pass.md"), renderPass(pass));
console.log(`wrote ${join(dir, "pass.md")}`);
if (seeds.length === 1) console.log(`one seed: ${ONE_RUN}`);
for (const c of pass.claims) console.log(`${c.status === "finding" ? "FINDING" : c.status}: ${c.kind} ${c.subject.join("+")}: ${c.claim} (${c.bySeed.join(", ")})`);
