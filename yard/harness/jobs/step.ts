// One step of a job that runs a command at one head: a lane's loop, `yard check --all`, the whole game in a browser, a
// build (the join's, the variants' and the integration's jobs). The step is a measurement, not a judgment: it records
// how the command ended and exits 0, so a red loop is a reading the stage's gate decides on, and the job goes on to
// its next step at the same head.
//
//   node harness/jobs/step.ts --out <file> -- <command> [args...]
//
// Writes to --out: { cmd, code, ms, failed, tail }. `code` is the command's exit (null when it could not start or was
// killed); `failed` the lines a loop prints as `FAIL <step>`; `tail` its last lines, without the worker lock's waiting
// lines, with the home folder written as ~ (the job's result is tracked, and the repository is public).

import { spawn } from "node:child_process";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname } from "node:path";

export type StepResult = { readonly cmd: readonly string[]; readonly code: number | null; readonly ms: number; readonly failed: readonly string[]; readonly tail: readonly string[] };

const KEEP = 64 * 1024;
const TAIL = 30;

/** What a step's output says, kept small: its FAIL lines and its last lines, home folder hidden. */
export function stepSays(cmd: readonly string[], code: number | null, ms: number, output: string): StepResult {
  const home = homedir();
  const lines = output
    .split("\n")
    .map((l) => l.split(home).join("~").trimEnd())
    .filter((l) => l !== "" && !/^worker lock: .* waits for slots/.test(l));
  return { cmd: cmd.map((a) => a.split(home).join("~")), code, ms, failed: lines.filter((l) => /^FAIL /.test(l)).slice(0, 20), tail: lines.slice(-TAIL) };
}

export async function runStep(cmd: readonly string[]): Promise<StepResult> {
  const t0 = Date.now();
  let kept = "";
  const keep = (b: Buffer) => {
    kept = (kept + b.toString("utf8")).slice(-KEEP);
  };
  const code = await new Promise<number | null>((resolve) => {
    const p = spawn(cmd[0]!, cmd.slice(1), { stdio: ["ignore", "pipe", "pipe"], env: process.env });
    p.stdout.on("data", keep);
    p.stderr.on("data", keep);
    p.on("error", (e) => {
      kept += `\n${String(e)}`;
      resolve(null);
    });
    p.on("close", (c) => resolve(c));
  });
  return stepSays(cmd, code, Date.now() - t0, kept);
}

async function main(argv: readonly string[]): Promise<number> {
  const at = argv.indexOf("--");
  const oi = argv.indexOf("--out");
  const out = oi >= 0 && oi < at ? argv[oi + 1] : undefined;
  const cmd = at < 0 ? [] : argv.slice(at + 1);
  if (out === undefined || cmd.length === 0) {
    console.error("usage: node harness/jobs/step.ts --out <file> -- <command> [args...]");
    return 2;
  }
  const r = await runStep(cmd);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(`${out}.part`, `${JSON.stringify(r, null, 1)}\n`);
  renameSync(`${out}.part`, out);
  console.log(`${cmd.join(" ")}: ${r.code === 0 ? "green" : `exit ${r.code ?? "none"}`} in ${(r.ms / 1000).toFixed(1)} s`);
  return 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
