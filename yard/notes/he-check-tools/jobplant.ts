// The checker's planted job results (HE check): a one-head job's chunks laid in its chunks folder as a start of the job
// that was stopped would leave them, each step's result made by the real step runner (harness/jobs/step.ts) on a
// stand-in command (green: `true`; red: `false`; never ran: a command that does not exist), then the real job command
// (`pnpm yard job <stage>`) run on them: it finds every chunk done, folds them with the job's own fold, and writes the
// result. `--old` builds the J1 job as it stood before HE (no art top-up or pilot step; both refused), from that commit's
// job file kept beside this tool.
//
//   node jobplant.ts <yard> <runs> <game> <stage> <round> <case>
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { pathToFileURL } from "node:url";

const [Y, RUNS, GAME, STAGE, ROUND, CASE] = process.argv.slice(2) as [string, string, string, string, string, string];
const imp = (p: string) => import(pathToFileURL(join(Y, p)).href);
const out = join(RUNS, GAME, "results", STAGE, `r${ROUND}`, "p0.json");
const chunks = join(RUNS, GAME, "jobs", STAGE, `r${ROUND}`, "p0");
rmSync(out, { force: true });
rmSync(chunks, { recursive: true, force: true });
mkdirSync(chunks, { recursive: true });

const { jobGame } = await imp("harness/jobs/common.ts");
const g = await jobGame(GAME);
let spec: { chunks: { id: string; cmd?: string[] }[] };
if (STAGE === "J1") spec = (await imp("harness/jobs/J1.job.ts")).joinJob(g);
else if (STAGE === "F4") spec = (await imp("harness/jobs/F4.job.ts")).variantsJob(g);
else spec = (await imp("harness/jobs/F6.job.ts")).integrationJob(g, join(RUNS));

const HEAD = execFileSync("git", ["rev-parse", "HEAD"], { cwd: Y, encoding: "utf8" }).trim();
const OTHER = execFileSync("git", ["rev-parse", "HEAD~1"], { cwd: Y, encoding: "utf8" }).trim();

/** A step's result, by the real step runner on a stand-in command. */
function stepResult(cmd: string[]): unknown {
  const f = join(chunks, `.step-${Math.random().toString(36).slice(2)}.json`);
  spawnSync(process.execPath, [join(Y, "harness/jobs/step.ts"), "--out", f, "--", ...cmd], { cwd: Y, encoding: "utf8" });
  const r = JSON.parse(readFileSync(f, "utf8"));
  rmSync(f);
  return r;
}
/** A variant's runs, as the sim writes them: `n` rows, `capped` of them never ended. */
const runs = (n: number, capped = 0) => ({ rows: Array.from({ length: n }, (_, seed) => ({ seed, result: seed < capped ? "capped" : seed % 3 === 0 ? "won" : "lost", act: 1, bossHp: null })), stats: { encounters: {} } });

const plan: Record<string, unknown> = {};
for (const c of spec.chunks) {
  if (c.id === "head") plan[c.id] = stepResult(["git", "rev-parse", "HEAD"]);
  else if (c.id === "head-after") plan[c.id] = CASE === "two-heads" ? stepResult(["git", "rev-parse", "HEAD~1"]) : stepResult(["git", "rev-parse", "HEAD"]);
  else if (c.cmd?.some((a) => a.endsWith("harness/jobs/step.ts"))) {
    const red = (CASE === "red" && (c.id === "gfx" || c.id === "soak-loose" || c.id === "checks")) || (CASE === "red-game" && c.id === "game");
    const never = CASE === "never-ran" && (c.id === "pilot" || c.id === "scorecard" || c.id === "saves" || c.id === "soak-extra-loose");
    plan[c.id] = stepResult(never ? ["/nonexistent/he-check-step"] : red ? ["false"] : ["true"]);
  } else plan[c.id] = runs(CASE === "short" && c.id.includes("greedy-hard") ? 12 : 20, CASE === "capped" && c.id.includes("random-regular") ? 2 : 0);
}
for (const [id, result] of Object.entries(plan)) writeFileSync(join(chunks, `${id}.json`), JSON.stringify({ id, ms: 1000, slots: 1, at: new Date().toISOString(), result }));
const r = spawnSync("pnpm", ["yard", "job", STAGE, "--game", GAME, "--round", ROUND, "--out", out], { cwd: Y, encoding: "utf8" });
console.log(`${STAGE} ${CASE}: job exit ${r.status}; ${`${r.stdout}${r.stderr}`.trim().split("\n").slice(-2).join(" | ")}`);
console.log(`  head ${HEAD.slice(0, 12)} other ${OTHER.slice(0, 12)}; result ${existsSync(out) ? out : "none"}`);
