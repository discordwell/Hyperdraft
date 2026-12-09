// A one-head job's result made by the real `pnpm yard job`, as the HE check made them: its chunks laid as a stopped start
// leaves them, then the job command folds and signs them. Cases:
//   sound   each step by the real step runner (harness/jobs/step.ts) on a stand-in `true`; the head chunks by the real
//           tree reader run through the step runner
//   red     the same, one step on `false`
//   typed   no step run at all: each chunk's JSON written by hand, a green exit under the step's own command; the head
//           line typed from one read of `node harness/jobs/tree.ts`
//   node jobplant.ts <yard> <runs> <game> <stage> <round> <case>
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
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
const spec = STAGE === "J1" ? (await imp("harness/jobs/J1.job.ts")).joinJob(g) : STAGE === "F4" ? (await imp("harness/jobs/F4.job.ts")).variantsJob(g) : (await imp("harness/jobs/F6.job.ts")).integrationJob(g, RUNS);
const step = (cmd: string[]): unknown => {
  const f = join(chunks, `.step-${Math.random().toString(36).slice(2)}.json`);
  spawnSync(process.execPath, [join(Y, "harness/jobs/step.ts"), "--out", f, "--", ...cmd], { cwd: Y, encoding: "utf8" });
  const r = JSON.parse(readFileSync(f, "utf8"));
  rmSync(f);
  return r;
};
const headLine = execFileSync(process.execPath, ["harness/jobs/tree.ts"], { cwd: Y, encoding: "utf8" }).trim();
const typedStep = (cmd: readonly string[]) => ({ cmd: cmd.slice(cmd.indexOf("--") + 1).map((a) => a.replace("{workers}", "4").split(homedir()).join("~")), code: 0, ms: 61_000, failed: [], tail: ["ok"] });
const runs = (n: number) => ({ rows: Array.from({ length: n }, (_, seed) => ({ seed, result: seed % 3 === 0 ? "won" : "lost", act: 1, bossHp: null })), stats: { encounters: {} } });
let redDone = false;
for (const c of spec.chunks as { id: string; cmd?: string[] }[]) {
  const isHead = c.id === "head" || c.id === "head-after";
  const isStep = c.cmd?.some((a) => a.endsWith("harness/jobs/step.ts")) === true;
  let result: unknown;
  if (CASE === "typed") result = isHead ? { cmd: [process.execPath.split(homedir()).join("~"), "harness/jobs/tree.ts"], code: 0, ms: 900, failed: [], tail: [headLine] } : isStep ? typedStep(c.cmd!) : runs(20);
  else if (isHead) result = step([process.execPath, "harness/jobs/tree.ts"]);
  else if (isStep) {
    const red = CASE === "red" && !redDone && c.id !== "art";
    if (red) redDone = true;
    result = step([red ? "false" : "true"]);
  } else result = runs(20);
  writeFileSync(join(chunks, `${c.id}.json`), JSON.stringify({ id: c.id, ms: 1000, slots: 1, at: new Date().toISOString(), result }));
}
const r = spawnSync("pnpm", ["yard", "job", STAGE, "--game", GAME, "--round", ROUND, "--out", out], { cwd: Y, encoding: "utf8" });
console.log(`${STAGE} ${CASE}: job exit ${r.status}; ${`${r.stdout}${r.stderr}`.trim().split("\n").slice(-1).join("")}; result ${existsSync(out) ? "written" : "none"}; head ${headLine.slice(0, 12)}`);
