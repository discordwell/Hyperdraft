// A one-head job's chunks laid as a stopped start leaves them, each step by the real step runner on a stand-in command
// (`true`), the head chunks by the real head reader (harness/jobs/tree.ts); then the real `pnpm yard job` folds and
// signs them.   node jobplant.ts <yard> <runs> <game> <stage> <round>
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [Y, RUNS, GAME, STAGE, ROUND] = process.argv.slice(2) as [string, string, string, string, string];
const imp = (p: string) => import(pathToFileURL(join(Y, p)).href);
const out = join(RUNS, GAME, "results", STAGE, `r${ROUND}`, "p0.json");
const chunks = join(RUNS, GAME, "jobs", STAGE, `r${ROUND}`, "p0");
rmSync(out, { force: true });
rmSync(chunks, { recursive: true, force: true });
mkdirSync(chunks, { recursive: true });
const { jobGame } = await imp("harness/jobs/common.ts");
const g = await jobGame(GAME);
const spec = STAGE === "J1" ? (await imp("harness/jobs/J1.job.ts")).joinJob(g) : (await imp("harness/jobs/F6.job.ts")).integrationJob(g, RUNS);
const step = (cmd: string[]): unknown => {
  const f = join(chunks, `.step-${Math.random().toString(36).slice(2)}.json`);
  spawnSync(process.execPath, [join(Y, "harness/jobs/step.ts"), "--out", f, "--", ...cmd], { cwd: Y, encoding: "utf8" });
  const r = JSON.parse(readFileSync(f, "utf8"));
  rmSync(f);
  return r;
};
const runs = (n: number) => ({ rows: Array.from({ length: n }, (_, seed) => ({ seed, result: seed % 3 === 0 ? "won" : "lost", act: 1, bossHp: null })), stats: { encounters: {} } });
for (const c of spec.chunks as { id: string; cmd?: string[] }[]) {
  const result = c.id === "head" || c.id === "head-after" ? step([process.execPath, "harness/jobs/tree.ts"]) : c.cmd?.some((a) => a.endsWith("harness/jobs/step.ts")) ? step(["true"]) : runs(20);
  writeFileSync(join(chunks, `${c.id}.json`), JSON.stringify({ id: c.id, ms: 1000, slots: 1, at: new Date().toISOString(), result }));
}
const r = spawnSync("pnpm", ["yard", "job", STAGE, "--game", GAME, "--round", ROUND, "--out", out], { cwd: Y, encoding: "utf8" });
console.log(`${STAGE}: job exit ${r.status}; ${`${r.stdout}${r.stderr}`.trim().split("\n").slice(-1).join("")}; result ${existsSync(out) ? "written" : "none"}`);
