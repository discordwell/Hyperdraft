// The one-tuning check (2026-12-08).
// Runs every trace item in its own process, three at a time, each killed after a time limit; prints each item's time.
//   node trace-scan.ts <yard dir> <seconds> <out.txt>
import { spawn } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [dir, secs, out] = process.argv.slice(2) as [string, string, string];
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const labels: string[] = sim.traceItems().map((it: any) => sim.traceLabel(it));
writeFileSync(out, "");
let next = 0;
const one = (label: string) =>
  new Promise<void>((resolve) => {
    const t0 = Date.now();
    const p = spawn("node", [new URL("./trace-item.ts", import.meta.url).pathname, dir, label], { stdio: ["ignore", "pipe", "pipe"] });
    let text = "";
    p.stdout.on("data", (d) => (text += d));
    const timer = setTimeout(() => p.kill("SIGKILL"), Number(secs) * 1000);
    p.on("exit", () => {
      clearTimeout(timer);
      const s = ((Date.now() - t0) / 1000).toFixed(0);
      appendFileSync(out, text.trim() !== "" ? `${text.trim()}\n` : `TIMEOUT after ${s} s: ${label}\n`);
      resolve();
    });
  });
const worker = async () => {
  while (next < labels.length) await one(labels[next++]!);
};
await Promise.all([worker(), worker(), worker()]);
